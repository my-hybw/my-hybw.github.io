import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { DEFAULT_AVATAR } from './avatar.js';

export const online = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
let sb = null;

const blankProfile = (id, name) => ({ id, name: name || 'Atleta', avatar: DEFAULT_AVATAR, xp: 0, brand: 0, protein_days: 0 });

// ---------- modo local (sem servidor) ----------
const LKEY = 'hyb_v1';
const lget = () => { try { return JSON.parse(localStorage.getItem(LKEY)) || {}; } catch { return {}; } };
const lset = (d) => localStorage.setItem(LKEY, JSON.stringify(d));

export async function init() {
  if (!online || sb) return;
  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
  sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

export async function currentUser() {
  if (!online) { const d = lget(); return d.profile ? { id: 'local', email: '' } : null; }
  const { data } = await sb.auth.getSession();
  return data.session ? data.session.user : null;
}

export function onAuthChange(cb) { if (online) sb.auth.onAuthStateChange((ev) => setTimeout(() => cb(ev), 0)); }

export async function signIn(email, name, password) {
  if (!online) { const d = lget(); d.profile = blankProfile('local', name); d.workouts = []; d.exams = []; lset(d); return { ok: true, local: true }; }
  localStorage.setItem('hyb_pending_name', name || '');
  let { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error && /invalid login credentials/i.test(error.message)) {
    const up = await sb.auth.signUp({ email, password });
    if (up.error) {
      const m = up.error.message || '';
      if (/already registered/i.test(m)) return { ok: false, error: 'Senha errada pra esse e-mail.' };
      if (/rate limit/i.test(m)) return { ok: false, error: 'O Supabase ainda está tentando mandar e-mail de confirmação e bateu o limite grátis. Confira se "Confirm email" está DESLIGADO e salvo, ou crie a conta em Authentication > Users > Add user (marcando Auto Confirm User).' };
      return { ok: false, error: m };
    }
    if (!up.data.session) return { ok: false, error: 'Conta criada, mas o Supabase ainda pede confirmação por e-mail. Desligue "Confirm email" no painel.' };
    return { ok: true, created: true };
  }
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function verifyCode(email, code) {
  const { error } = await sb.auth.verifyOtp({ email, token: code, type: 'email' });
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function signOut() { if (!online) { localStorage.removeItem(LKEY); return; } await sb.auth.signOut(); }

export async function loadProfile(user) {
  if (!online) return lget().profile;
  const { data } = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (data) return data;
  const p = blankProfile(user.id, localStorage.getItem('hyb_pending_name') || (user.email || '').split('@')[0]);
  await sb.from('profiles').insert(p);
  return p;
}

export async function saveProfile(p) {
  if (!online) { const d = lget(); d.profile = p; lset(d); return; }
  const { id, name, avatar, xp, brand, protein_days } = p;
  await sb.from('profiles').update({ name, avatar, xp, brand, protein_days }).eq('id', id);
}

export async function listWorkouts(user) {
  if (!online) return (lget().workouts || []).slice().sort((a, b) => b.created_at.localeCompare(a.created_at));
  const { data } = await sb.from('workouts').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(300);
  return data || [];
}

export async function addWorkout(user, w) {
  const row = { created_at: new Date().toISOString(), ...w, user_id: user.id };
  if (!online) { const d = lget(); row.id = Date.now(); d.workouts = [row, ...(d.workouts || [])]; lset(d); return row; }
  const { data, error } = await sb.from('workouts').insert(row).select().single();
  if (error) throw error; return data;
}

export async function deleteWorkout(user, id) {
  if (!online) { const d = lget(); d.workouts = (d.workouts || []).filter((w) => w.id !== id); d.photos = (d.photos || []).filter((p) => p.workout_id !== id); lset(d); return; }
  await sb.from('workouts').delete().eq('id', id).eq('user_id', user.id);
}

export async function updateWorkout(user, id, patch) {
  if (!online) { const d = lget(); d.workouts = (d.workouts || []).map((w) => (w.id === id ? { ...w, ...patch } : w)); lset(d); return; }
  const { error } = await sb.from('workouts').update(patch).eq('id', id).eq('user_id', user.id);
  if (error) throw new Error(/title/.test(error.message) ? 'Falta rodar o supabase-diario.sql no Supabase.' : error.message);
}

// Fotos dos treinos: miniatura (lista) + versão grande (abre ao tocar).
export async function listPhotos(user) {
  if (!online) return (lget().photos || []).map(({ full_img, ...p }) => p);
  const { data, error } = await sb.from('workout_photos').select('id, workout_id, thumb').eq('user_id', user.id).order('created_at');
  if (error) throw new Error('Fotos ainda não ativadas: rode o supabase-diario.sql no Supabase.');
  return data || [];
}

export async function getPhoto(user, id) {
  if (!online) return ((lget().photos || []).find((p) => p.id === id) || {}).full_img;
  const { data } = await sb.from('workout_photos').select('full_img').eq('id', id).eq('user_id', user.id).maybeSingle();
  return data && data.full_img;
}

export async function addPhoto(user, workout_id, thumb, full_img) {
  if (!online) {
    const d = lget(); const row = { id: Date.now(), workout_id, thumb, full_img: thumb };
    d.photos = [...(d.photos || []), row];
    try { lset(d); } catch { throw new Error('Sem espaço no modo de teste. Entre com e-mail pra guardar mais fotos.'); }
    return row;
  }
  const { data, error } = await sb.from('workout_photos').insert({ workout_id, user_id: user.id, thumb, full_img }).select('id, workout_id, thumb').single();
  if (error) throw new Error(/workout_photos/.test(error.message) ? 'Fotos ainda não ativadas: rode o supabase-diario.sql no Supabase.' : error.message);
  return data;
}

export async function deletePhoto(user, id) {
  if (!online) { const d = lget(); d.photos = (d.photos || []).filter((p) => p.id !== id); lset(d); return; }
  await sb.from('workout_photos').delete().eq('id', id).eq('user_id', user.id);
}

export async function listExams(user) {
  if (!online) return (lget().exams || []).slice().sort((a, b) => b.taken_on.localeCompare(a.taken_on));
  const { data } = await sb.from('exams').select('*').eq('user_id', user.id).order('taken_on', { ascending: false });
  return data || [];
}

export async function addExam(user, e) {
  const row = { ...e, user_id: user.id };
  if (!online) { const d = lget(); row.id = Date.now() + Math.random(); d.exams = [row, ...(d.exams || [])]; lset(d); return row; }
  const { data, error } = await sb.from('exams').insert(row).select().single();
  if (error) throw error; return data;
}

export async function ranking(profile) {
  if (!online) return [{ name: profile.name, xp: profile.xp, avatar: profile.avatar, me: true }];
  const { data } = await sb.from('profiles').select('id,name,xp,avatar').order('xp', { ascending: false }).limit(30);
  return (data || []).map((r) => ({ ...r, me: r.id === profile.id }));
}

// Leva pro servidor o que a pessoa já tinha salvo no modo de teste (uma vez só).
export async function migrateLocal(user, profile) {
  if (!online || localStorage.getItem('hyb_migrated_' + user.id)) return false;
  const d = lget(); let moved = false;
  for (const w of d.workouts || []) { const { id, user_id, ...rest } = w; await sb.from('workouts').insert({ ...rest, user_id: user.id }); moved = true; }
  for (const e of d.exams || []) { const { id, user_id, ...rest } = e; await sb.from('exams').insert({ ...rest, user_id: user.id }); moved = true; }
  if (d.profile && !profile.xp) { profile.xp = d.profile.xp || 0; profile.avatar = d.profile.avatar || profile.avatar; profile.brand = d.profile.brand || 0; await saveProfile(profile); moved = true; }
  localStorage.setItem('hyb_migrated_' + user.id, '1');
  return moved;
}

export async function strava(action, extra = {}) {
  if (!online) return null;
  // A função pode ter sido criada como "strava" ou "Strava": tenta os dois.
  let { data, error } = await sb.functions.invoke(strava.slug || 'strava', { body: { action, ...extra } });
  if (error && !strava.slug && error.context && error.context.status === 404) {
    ({ data, error } = await sb.functions.invoke('Strava', { body: { action, ...extra } }));
    if (!error) strava.slug = 'Strava';
  } else if (!error) strava.slug = strava.slug || 'strava';
  if (error) { let msg = error.message; try { const b = await error.context.json(); if (b && b.error) msg = b.error; } catch {} throw new Error(msg); }
  return data;
}

// Plano de treino e dieta: ficam só pra própria pessoa (dados da conta), sem tabela nova.
async function getMeta(key) {
  if (!online) return lget()[key] || null;
  const { data } = await sb.auth.getUser();
  return (data && data.user && data.user.user_metadata && data.user.user_metadata[key]) || null;
}
async function setMeta(key, val) {
  if (!online) { const d = lget(); d[key] = val; lset(d); return; }
  const { data: cur } = await sb.auth.getUser();
  const meta = { ...((cur && cur.user && cur.user.user_metadata) || {}), [key]: val };
  const { error } = await sb.auth.updateUser({ data: meta });
  if (error) throw new Error(error.message);
}
export const loadPlan = () => getMeta('plan');
export const savePlan = (user, plan) => setMeta('plan', plan);
export const loadDiet = () => getMeta('diet');
export const saveDiet = (user, diet) => setMeta('diet', diet);
