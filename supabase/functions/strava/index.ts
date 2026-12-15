// Função do Supabase que conecta o Strava. Cole este código em:
// Supabase > Edge Functions > Deploy a new function > Via Editor (nome: strava)
// Segredos necessários (Edge Functions > Secrets): STRAVA_CLIENT_ID e STRAVA_CLIENT_SECRET
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const KIND: Record<string, string> = {
  Run: 'Corrida', TrailRun: 'Corrida', VirtualRun: 'Corrida',
  WeightTraining: 'Musculação', Pilates: 'Musculação',
  Crossfit: 'Hyrox', HighIntensityIntervalTraining: 'Hyrox', Workout: 'Hyrox', Rowing: 'Hyrox', VirtualRow: 'Hyrox', Elliptical: 'Hyrox', StairStepper: 'Hyrox',
  Walk: 'Caminhada', Hike: 'Caminhada',
  Ride: 'Bike', VirtualRide: 'Bike', MountainBikeRide: 'Bike', GravelRide: 'Bike', EBikeRide: 'Bike',
  Swim: 'Natação',
};
// Qualquer outro tipo do Strava (yoga, tênis, futebol...) entra como "Outro".

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const jwt = (req.headers.get('Authorization') || '').replace('Bearer ', '');
  const { data: { user } } = await admin.auth.getUser(jwt);
  if (!user) return json({ error: 'login' }, 401);
  const body = await req.json().catch(() => ({}));
  const CID = Deno.env.get('STRAVA_CLIENT_ID'), SEC = Deno.env.get('STRAVA_CLIENT_SECRET');
  const token = async (params: Record<string, unknown>) => {
    const r = await fetch('https://www.strava.com/oauth/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: CID, client_secret: SEC, ...params }) });
    if (!r.ok) { let d = ''; try { d = JSON.stringify(await r.json()); } catch { /* */ } throw new Error('Strava recusou o login (' + r.status + '). Confira o STRAVA_CLIENT_SECRET. ' + d); }
    return r.json();
  };
  try {
    if (!CID || !SEC) throw new Error('Faltam os secrets STRAVA_CLIENT_ID e/ou STRAVA_CLIENT_SECRET no Supabase (Edge Functions > Secrets).');
    if (body.action === 'status') {
      const { data, error } = await admin.from('strava_links').select('last_sync').eq('user_id', user.id).maybeSingle();
      if (error) throw new Error('Tabela strava_links não encontrada: rode o supabase-strava.sql no SQL Editor. (' + error.message + ')');
      return json({ connected: !!data, last_sync: data?.last_sync ?? null });
    }
    if (body.action === 'disconnect') {
      await admin.from('strava_links').delete().eq('user_id', user.id);
      return json({ connected: false });
    }
    if (body.action === 'connect') {
      const t = await token({ code: body.code, grant_type: 'authorization_code' });
      const { error: upErr } = await admin.from('strava_links').upsert({
        user_id: user.id, athlete_id: t.athlete?.id ?? null, access_token: t.access_token, refresh_token: t.refresh_token,
        expires_at: t.expires_at, last_sync: Math.floor(Date.now() / 1000) - 60 * 86400,
      });
      if (upErr) throw new Error('Não consegui salvar a conexão: rode o supabase-strava.sql no SQL Editor. (' + upErr.message + ')');
    }
    // sincroniza (também logo depois de conectar)
    let { data: link } = await admin.from('strava_links').select('*').eq('user_id', user.id).maybeSingle();
    if (!link) return json({ connected: false });
    if (link.expires_at < Date.now() / 1000 + 300) {
      const t = await token({ grant_type: 'refresh_token', refresh_token: link.refresh_token });
      link = { ...link, access_token: t.access_token, refresh_token: t.refresh_token, expires_at: t.expires_at };
      await admin.from('strava_links').update({ access_token: t.access_token, refresh_token: t.refresh_token, expires_at: t.expires_at }).eq('user_id', user.id);
    }
    // Sincronizar agora: olha os últimos 90 dias (sem repetir). Automático: desde a última vez, com folga de 2 dias.
    const now = Math.floor(Date.now() / 1000);
    const after = body.full || body.action === 'connect' ? now - 90 * 86400 : Math.max(0, link.last_sync - 2 * 86400);
    const r = await fetch(`https://www.strava.com/api/v3/athlete/activities?after=${after}&per_page=100`, { headers: { Authorization: 'Bearer ' + link.access_token } });
    if (!r.ok) throw new Error('Strava não liberou os treinos (' + r.status + ')');
    const acts = await r.json();
    let added = 0, xp = 0, newest = link.last_sync;
    for (const a of acts) {
      const ts = Math.floor(new Date(a.start_date).getTime() / 1000);
      if (ts > newest) newest = ts;
      const kind = KIND[a.sport_type] || KIND[a.type] || 'Outro';
      const note = 'Strava #' + a.id;
      const { data: dup } = await admin.from('workouts').select('id').eq('user_id', user.id).eq('note', note).maybeSingle();
      if (dup) continue;
      const dur = Math.max(1, Math.round((a.moving_time || 0) / 60));
      const rpe = Math.min(10, Math.max(1, a.perceived_exertion ? Math.round(a.perceived_exertion) : 6));
      const gx = 40 + rpe * 8 + Math.min(60, Math.round(dur / 2));
      const row = { user_id: user.id, kind, duration_min: dur, distance_km: a.distance ? Math.round(a.distance / 10) / 100 : null, rpe, note, xp: gx, created_at: a.start_date };
      let { error: insErr } = await admin.from('workouts').insert({ ...row, title: a.name || null });
      if (insErr && /title/.test(insErr.message)) ({ error: insErr } = await admin.from('workouts').insert(row));
      if (insErr) throw new Error('Não consegui salvar o treino: ' + insErr.message);
      added++; xp += gx;
    }
    await admin.from('strava_links').update({ last_sync: Math.max(newest, link.last_sync) }).eq('user_id', user.id);
    if (xp) {
      const { data: p } = await admin.from('profiles').select('xp').eq('id', user.id).single();
      await admin.from('profiles').update({ xp: (p?.xp || 0) + xp }).eq('id', user.id);
    }
    return json({ connected: true, added, xp, seen: acts.length });
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
