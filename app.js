import { DIET_GOALS, RESTR, MEALS_N, DEFAULT_DIET, targets as dietTargets, generateDiet, shopping } from './diet.js';
import { DAYS, MODS, GOALS, LEVELS, RUN_GOALS, DEFAULT_PLAN, generate } from './plan.js';
import * as db from './data.js';
import { STRAVA_CLIENT_ID } from './config.js';
import { BRAND_STYLES, avatarSVG, hairThumb, SKINS, HAIRS, HAIR_STYLES, OUTFITS, EYE_SHAPES, EYE_COLORS, BROWS, MOUTHS, BODY_KEYS, PRESETS, DEFAULT_AVATAR } from './avatar.js';

const $app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d = 1) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: d });
const S = { user: null, profile: null, workouts: [], exams: [], rank: [], tab: 'home', editing: false, cat: 'corpo', draft: null, kind: 'Musculação', rpe: 7, examType: 'bio', recipe: 0, msg: '', loading: true };

const KINDS = {
  'Musculação': { tint: '#5AA9FF', icon: 'M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12', dist: false },
  'Corrida': { tint: 'var(--lime)', icon: 'M13 4a2 2 0 1 0 0 .1M7 21l3-6 3 2v4M10 15l1-5 4 3h4M8 10l3-2', dist: true },
  'Hyrox': { tint: '#FF9A62', icon: 'M13 2 4 14h7l-1 8 9-12h-7z', dist: true },
  // tipos que só chegam do Strava/Apple (não aparecem no formulário)
  'Caminhada': { tint: '#7FD1AE', icon: 'M13 4a2 2 0 1 0 0 .1M9 21l2-7 3 3v4M11 14l1-5 3 3h3', dist: true, extra: true },
  'Bike': { tint: '#B69CFF', icon: 'M5 18a3 3 0 1 0 0-.1M19 18a3 3 0 1 0 0-.1M5 18l4-8h6l4 8M9 10l3 8M12 6h3', dist: true, extra: true },
  'Natação': { tint: '#5AD1FF', icon: 'M2 18c2 0 2-1.5 4-1.5S8 18 10 18s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M8 13l4-6 4 3M15 6a2 2 0 1 0 0 .1', dist: true, extra: true },
  'Outro': { tint: '#C4CAD3', icon: 'M12 3v18M3 12h18', dist: false, extra: true }
};
const kindOf = (k) => KINDS[k] || KINDS.Outro;
const BLOOD = [['Vitamina D', 'ng/mL', 30, 100], ['Vitamina B12', 'pg/mL', 200, 900], ['Ferritina', 'ng/mL', 15, 150], ['Ferro', 'µg/dL', 50, 170], ['Magnésio', 'mg/dL', 1.7, 2.4], ['Hemoglobina', 'g/dL', 12, 16]];
const BIO = [['Peso', 'kg'], ['Gordura', '%'], ['Massa muscular', 'kg'], ['Água corporal', '%']];
const BRANDS = [['Nike', 'https://www.nike.com.br'], ['Adidas', 'https://www.adidas.com.br'], ['Asics', 'https://www.asics.com.br'], ['Puma', 'https://br.puma.com'], ['Mizuno', 'https://www.mizuno.com.br'], ['Olympikus', 'https://www.olympikus.com.br']];
const LOOKS = [
  { name: 'Long Run de domingo', pieces: 'tênis de corrida com amortecimento, short com bolso, camiseta dry-fit', outfit: 0 },
  { name: 'Dia de Hyrox', pieces: 'tênis de cross training, legging, top de alta sustentação', outfit: 1 },
  { name: 'Treino pesado', pieces: 'tênis de solado reto, bermuda, regata', outfit: 2 },
  { name: 'Recovery', pieces: 'camiseta leve, legging, tênis confortável', outfit: 3 }
];
const RECIPES = [
  { tab: 'Pré-treino', name: 'Panqueca de banana e aveia', tint: '#FFD35C', meta: '15 min · 1 porção', why: 'Carboidrato fácil de digerir, ótimo 1h antes de treino forte.', steps: 'Amasse 1 banana, misture 2 ovos e 3 colheres de aveia. Doure dos dois lados em frigideira antiaderente.', items: ['Aveia em flocos', 'Banana prata', 'Ovos'] },
  { tab: 'Pós-treino', name: 'Bowl de frango, arroz e abóbora', tint: '#C6F432', meta: '25 min · 2 porções', why: 'Proteína e carboidrato pra recuperar depois de pernas ou Hyrox.', steps: 'Grelhe 250 g de frango em cubos, asse 300 g de abóbora e sirva com 1 xícara de arroz cozido.', items: ['Peito de frango', 'Arroz integral', 'Abóbora cabotiá'] },
  { tab: 'Vitamina D', name: 'Omelete com sardinha', tint: '#FF9A62', meta: '10 min · 1 porção', why: 'Sardinha e gema são fontes de vitamina D.', steps: 'Bata 2 ovos, junte meia lata de sardinha e espinafre picado. Cozinhe em fogo baixo.', items: ['Sardinha em lata', 'Ovos', 'Espinafre'] },
  { tab: 'Lanche', name: 'Iogurte com whey e frutas', tint: '#5AA9FF', meta: '3 min · 1 porção', why: 'Lanche rápido pra bater a meta de proteína.', steps: 'Misture 170 g de iogurte natural com 1 dose de whey e frutas picadas.', items: ['Iogurte natural', 'Whey protein', 'Morango'] }
];
const APPS = (() => {
  const ua = navigator.userAgent || '', A = /Android/i.test(ua), I = /iPhone|iPad|iPod/i.test(ua);
  const play = (id) => 'https://play.google.com/store/apps/details?id=' + id;
  const intent = (host, pkg) => `intent://${host}/#Intent;scheme=https;package=${pkg};S.browser_fallback_url=${encodeURIComponent(play(pkg))};end`;
  return [
    { name: 'Centauro', ini: 'C', color: '#FF9A62', desc: 'Compras e cupons', a: intent('www.centauro.com.br', 'br.com.sbf.centauro'), i: 'https://apps.apple.com/br/app/id1005641646', w: 'https://www.centauro.com.br' },
    { name: 'Nike', ini: 'N', color: '#F2F4F7', desc: 'App da Nike Brasil', a: 'https://play.google.com/store/search?q=Nike%20App%20Fisia&c=apps', i: 'https://apps.apple.com/br/app/id6447586622', w: 'https://www.nike.com.br' },
    { name: 'Spotify', ini: 'S', color: '#7EE08A', desc: 'Playlist do treino', a: intent('open.spotify.com', 'com.spotify.music'), i: 'https://apps.apple.com/br/app/spotify/id324684580', w: 'https://open.spotify.com' },
    { name: 'GymRats', ini: 'G', color: '#B69CFF', desc: 'Desafios com amigos', a: play('com.hasz.gymrats.app'), i: 'https://apps.apple.com/br/app/id1453444814', w: 'https://www.gymrats.app' },
    { name: 'Spoint', ini: 'P', color: '#C6F432', desc: 'Corridas viram pontos', a: play('br.com.centauro.crava'), i: 'https://apps.apple.com/br/app/spoint/id1596796200', w: 'https://www.centauro.com.br/arena/artigo/esportes/spoint-centauro' }
  ].map((x) => ({ ...x, href: A ? x.a : I ? x.i : x.w }));
})();

const icon = (d, color = 'currentColor', size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" style="stroke:${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const TABS = [['home', 'Início', 'M3 11l9-8 9 8M5 10v10h14V10'], ['treino', 'Treino', 'M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12'], ['saude', 'Saúde', 'M3 12h4l2-5 4 10 2-5h6'], ['dieta', 'Dieta', 'M7 3v8a2 2 0 0 0 4 0V3M9 11v10M16 3c-2 2-2 7 0 9v9'], ['looks', 'Looks', 'M8 3l4 3 4-3 5 4-3 4-2-1v11H8V10l-2 1-3-4z']];
const TITLES = { diario: ['Seus treinos', 'Meu diário'], home: ['Seu personagem', 'Início'], treino: ['Diário de treino', 'Treino'], saude: ['Seus exames', 'Saúde'], dieta: ['Plano alimentar', 'Dieta'], looks: ['Monte seu look', 'Looks'] };

const ACCENTS = [['Lima', '#C6F432'], ['Laranja', '#FF9A62'], ['Rosa', '#F28DB2'], ['Azul', '#5AA9FF'], ['Lilás', '#B69CFF'], ['Branco', '#F2F4F7']];
const applyAccent = () => {
  const c = (S.profile && S.profile.avatar && S.profile.avatar.accent) || localStorage.getItem('hyb_accent') || '#C6F432';
  document.documentElement.style.setProperty('--lime', c); localStorage.setItem('hyb_accent', c);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = '#0F1217';
};
applyAccent();
const withExtras = (av) => ({ ...av, accent: S.profile.avatar.accent }); // salvar o avatar não apaga a cor do app
const hex = (r, g, b) => '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
const stravaAuthUrl = () => 'https://www.strava.com/oauth/authorize?' + new URLSearchParams({ client_id: STRAVA_CLIENT_ID, response_type: 'code', redirect_uri: location.origin + location.pathname, approval_prompt: 'auto', scope: 'activity:read_all' });
async function stravaRun(action, extra, silent) {
  S.stravaBusy = true; S.stravaErr = ''; render();
  try {
    const r = await db.strava(action, extra); S.strava = r;
    if (action === 'connect' && !(r && r.connected)) throw new Error('o Strava autorizou, mas a conexão não ficou salva no Supabase. Rode o supabase-strava.sql no SQL Editor e atualize o código da função Strava.');
    if (r && r.xp) { S.profile = await db.loadProfile(S.user); S.profile.avatar = { ...DEFAULT_AVATAR, ...(S.profile.avatar || {}), brand: S.profile.brand || 0 }; await refresh(); }
    S.stravaBusy = false;
    if (silent && !(r && r.added)) render(); else if (action !== 'status') toast(r && r.added ? `${r.added} treinos do Strava! +${r.xp} XP` : r && r.connected ? `Strava em dia: ${r.seen ?? 0} atividades nos últimos 90 dias, nenhuma nova.` : 'Strava desconectado.');
    else render();
  } catch (err) { S.stravaBusy = false; S.stravaErr = String(err.message || err); toast('Strava: ' + S.stravaErr); }
}
const level = (xp) => Math.floor(xp / 250) + 1;
const weekStart = () => { const d = new Date(); const day = (d.getDay() + 6) % 7; d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - day); return d; };
const today = () => new Date().toISOString().slice(0, 10);
const realWorkouts = () => S.workouts.filter((w) => w.kind !== 'Proteína');

function missions() {
  const ws = S.workouts.filter((w) => new Date(w.created_at) >= weekStart());
  const forca = ws.filter((w) => w.kind === 'Musculação').length;
  const km = ws.filter((w) => w.kind === 'Corrida').reduce((s, w) => s + Number(w.distance_km || 0), 0);
  const hyrox = ws.filter((w) => w.kind === 'Hyrox').length;
  const prot = new Set(ws.filter((w) => w.kind === 'Proteína').map((w) => w.created_at.slice(0, 10))).size;
  return [
    ['3 treinos de força', forca, 3, ''], ['20 km de corrida', km, 20, ' km'], ['1 treino de Hyrox', hyrox, 1, ''], ['Bater proteína 5 dias', prot, 5, ' dias']
  ].map(([t, v, goal, u]) => ({ t, v, goal, u, done: v >= goal, pct: Math.min(100, Math.round((v / goal) * 100)) }));
}

// ---------- telas ----------
function viewLogin() {
  return `<main class="login">
  <div class="cover"><img src="img/capa-login.jpg" alt=""><div class="cover-txt">${icon('M13 2 4 14h7l-1 8 9-12h-7z', 'var(--lime)', 34)}<h1>MY-HYBW</h1><p>Força. Corrida. Hyrox.<br>Seu treino vira jogo, com o seu time.</p></div></div>
  <form class="card" data-form="login">
    <label>Como quer ser chamada(o)?<input name="name" required maxlength="30" placeholder="Seu nome"></label>
    ${db.online ? '<label>Seu e-mail<input name="email" type="email" required autocomplete="email" placeholder="voce@email.com"></label><label>Senha<input name="password" type="password" required minlength="6" autocomplete="current-password" placeholder="mínimo 6 caracteres"></label>' : ''}
    <button class="primary" type="submit">${db.online ? 'Entrar' : 'Começar'}</button>
    ${S.msg ? `<p class="msg">${esc(S.msg)}</p>` : ''}
    ${db.online ? '<p class="hint">Primeira vez? É só escolher uma senha que a conta é criada na hora.</p>' : '<p class="hint">Modo de teste: seus dados ficam salvos só neste aparelho.</p>'}
  </form></main>`;
}

const avImg = (a, w, h) => a.image && !a.useDrawn ? `<img class="aiimg" src="${a.image}" alt="Avatar" style="width:${w}px;height:${h}px">` : avatarSVG(a, { width: w, height: h });
function stage() {
  const a = S.draft || S.profile.avatar;
  if (a.image && !a.useDrawn) return S.editing ? avImg(a, 200, 260) : avImg(a, 300, 350);
  return S.editing ? avatarSVG(a, { width: 140, height: 260 }) : avatarSVG(a, { width: 180, height: 335 });
}

function viewHome() {
  const p = S.profile, lv = level(p.xp), into = p.xp - (lv - 1) * 250;
  const ms = missions();
  return `
  <div class="banner hero"><img src="img/capa-hibrida.jpg" alt=""><div class="cover-txt"><h1>MY-HYBW</h1><p>My Hybrid Workout</p></div></div>
  <section class="card">
    <div class="stage" id="stage" style="height:${S.editing ? 270 : 350}px">${stage()}<span class="pill lvl">Nível ${lv}</span></div>
    ${S.editing ? editor() : `<div class="row gap">
      <div class="grow col"><b>${esc(p.name)}</b><div class="bar"><i style="width:${Math.round(into / 2.5)}%"></i></div><small>${250 - into} XP para o nível ${lv + 1}</small></div>
      <button class="primary sm" data-a="edit">Editar avatar</button></div><div class="row"><button class="ghost grow" data-a="edit-photo">Deixar parecido comigo (foto)</button></div>`}
  </section>
  <div class="sect"><h2>Missões da semana</h2><small>${ms.filter((m) => m.done).length}/${ms.length} feitas</small></div>
  ${ms.map((m) => `<div class="item"><span class="check ${m.done ? 'on' : ''}">${icon('M5 12l5 5 9-10', '#0F1217', 14)}</span><div class="grow col"><b>${m.t}</b><div class="bar thin"><i style="width:${m.pct}%"></i></div></div><small>${fmt(m.v)}${m.u}/${m.goal}${m.u}</small></div>`).join('')}
  <div class="sect"><h2>Ranking do time</h2><small>XP total</small></div>
  <div class="card list">${S.rank.map((r, i) => `<div class="rank"><span class="pos ${i === 0 ? 'gold' : ''}">${i + 1}</span><span class="mini">${avImg(r.avatar || DEFAULT_AVATAR, 30, 56)}</span><span class="grow ${r.me ? 'me' : ''}">${esc(r.name)}${r.me ? ' (você)' : ''}</span><b>${fmt(r.xp, 0)} XP</b></div>`).join('')}
  ${db.online ? '' : '<p class="hint pad">O ranking com o time aparece quando o app estiver ligado ao servidor.</p>'}</div>
  <div class="sect"><h2>Seus apps</h2><small>abre o app ou a loja</small></div>
  <div class="grid2">${APPS.map((x) => `<div class="card app"><div class="row gap"><span class="appicon" style="background:${x.color}">${x.ini}</span><div class="col"><b>${x.name}</b><small>${x.desc}</small></div></div><a class="btn" href="${x.href}" target="_blank" rel="noopener">Abrir app</a></div>`).join('')}</div>
  <section class="card col gap"><h2>Cor do app</h2><div class="swatches">${ACCENTS.map(([n, c]) => `<button class="sw ${(p.avatar.accent || '#C6F432') === c ? 'on' : ''}" aria-label="${n}" data-a="accent" data-v="${c}"><span style="background:${c}"></span></button>`).join('')}</div></section>
  <button class="ghost" data-a="logout">Sair</button>`;
}

function editor() {
  const a = S.draft, chip = (on) => on ? 'chip on' : 'chip';
  const sw = (list, key) => `<div class="swatches">${list.map((c, i) => `<button class="sw ${a[key] === i ? 'on' : ''}" aria-label="${c[0]}" data-a="set" data-k="${key}" data-v="${i}"><span style="background:${c[1]}"></span></button>`).join('')}</div>`;
  const chips = (list, key) => `<div class="chips">${list.map((c, i) => `<button class="${chip(a[key] === i)}" data-a="set" data-k="${key}" data-v="${i}">${c[0]}</button>`).join('')}</div>`;
  let body = '';
  if (S.cat === 'corpo') body = `<small>Biotipo rápido</small><div class="chips">${PRESETS.map((p, i) => `<button class="chip" data-a="preset" data-v="${i}">${p[0]}</button>`).join('')}</div>
    <small>Ajuste fino das medidas</small>${BODY_KEYS.map(([k, l]) => `<label class="slider"><span>${l}</span><input type="range" min="0" max="100" value="${a.body[k]}" data-body="${k}"></label>`).join('')}`;
  if (S.cat === 'pele') body = `<small>Tom de pele</small>${sw(SKINS, 'skin')}${a.skinHex ? `<small>Usando o tom tirado da sua foto <span class="dot" style="background:${a.skinHex}"></span></small>` : ''}
    <div class="photo col gap"><b>Deixar o avatar parecido com você</b><small>Escolha uma foto sua. Ela fica só no seu celular, não é enviada pra lugar nenhum.</small>
    <label class="ghost filebtn">${S.photo ? 'Trocar foto' : 'Escolher foto'}<input type="file" accept="image/*" data-photo hidden></label>
    ${S.photo ? `<div class="chips"><button class="chip ${S.pick === 'skin' ? 'on' : ''}" data-a="pick" data-v="skin">Tocar na pele</button><button class="chip ${S.pick === 'hair' ? 'on' : ''}" data-a="pick" data-v="hair">Tocar no cabelo</button></div>
    <small>Já peguei as cores automaticamente. Ficou diferente? ${S.pick === 'hair' ? 'Toque no seu cabelo na foto.' : 'Toque na sua pele na foto (bochecha ou testa) e depois no cabelo.'} Depois toque em Salvar avatar.</small><img class="pickimg" src="${S.photo}" alt="Sua foto" data-pickimg>` : ''}</div>`;
  if (S.cat === 'cabelo') body = `<small>Estilo: ${HAIR_STYLES[a.hairStyle].name}</small><div class="swatches">${HAIR_STYLES.map((h, i) => `<button class="sw tall ${a.hairStyle === i ? 'on' : ''}" aria-label="${h.name}" data-a="set" data-k="hairStyle" data-v="${i}">${hairThumb(h, a)}</button>`).join('')}</div><small>Cor</small>${sw(HAIRS, 'hair')}`;
  if (S.cat === 'rosto') body = `<small>Olhos</small>${chips(EYE_SHAPES, 'eyes')}<small>Cor dos olhos</small>${sw(EYE_COLORS, 'eyeColor')}<small>Sobrancelhas</small>${chips(BROWS, 'brows')}<small>Boca</small>${chips(MOUTHS, 'mouth')}`;
  if (S.cat === 'roupa') body = `<button class="outfit ${a.brandStyle ? 'on' : ''}" data-a="brandstyle"><span class="grow col"><b>Cores da minha marca: ${BRAND_STYLES[S.profile.brand || 0].name}</b><small>${a.brandStyle ? 'Ligado. Troque a marca na aba Looks.' : 'Desligado. Toque pra ligar.'}</small></span></button>
    <div class="grid2"><label>Cor de cima<input type="color" value="${a.topHex || '#C6F432'}" data-color="topHex"></label><label>Cor de baixo<input type="color" value="${a.botHex || '#1E2229'}" data-color="botHex"></label></div>
    ${a.topHex || a.botHex ? '<button class="ghost" data-a="resetcolors">Voltar às cores do look</button>' : ''}<small>Estilo do look</small>` + OUTFITS.map((o, i) => `<button class="outfit ${a.outfit === i ? 'on' : ''}" data-a="set" data-k="outfit" data-v="${i}"><span class="grow col"><b>${o.name}</b><small>${o.desc}</small></span><i style="background:${o.top}"></i><i style="background:${o.bot}"></i><i style="background:${o.shoe}"></i></button>`).join('');
  return `<div class="col gap"><label class="primary filebtn photo-cta">${icon('M4 8h3l2-3h6l2 3h3v11H4z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'currentColor', 20)} Usar minha foto pra parecer comigo<input type="file" accept="image/*" data-photo hidden></label>
  <label class="ghost filebtn2">Tenho uma imagem de avatar feita com IA<input type="file" accept="image/*" data-aiimg hidden></label>
  ${a.image ? `<button class="ghost" data-a="toggleimg">${a.useDrawn ? 'Mostrar minha imagem de IA' : 'Voltar pro avatar desenhado'}</button>` : ''}<div class="tabs5">${[['corpo', 'Corpo'], ['pele', 'Pele'], ['cabelo', 'Cabelo'], ['rosto', 'Rosto'], ['roupa', 'Roupa']].map(([k, l]) => `<button class="${chip(S.cat === k)}" data-a="cat" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="col gap">${body}</div>
  <div class="row gap"><button class="ghost grow" data-a="cancel">Cancelar</button><button class="primary grow" data-a="save-avatar">Salvar avatar</button></div></div>`;
}

function viewTreino() {
  const k = KINDS[S.kind];
  const rpeLabel = S.rpe <= 3 ? 'leve' : S.rpe <= 6 ? 'moderado' : S.rpe <= 8 ? 'forte' : 'máximo';
  const ws = realWorkouts();
  return `<div class="banner"><img src="img/capa-corrida.jpg" alt=""><b>Cada treino conta.</b></div>
  ${planCard()}
  <form class="card col gap" data-form="workout" id="wform">
    <h2>Registrar treino</h2>
    <div class="chips">${Object.keys(KINDS).filter((n) => !KINDS[n].extra).map((n) => `<button type="button" class="chip ${S.kind === n ? 'on' : ''}" data-a="kind" data-v="${n}">${n}</button>`).join('')}</div>
    <div class="grid2"><label>Duração (min)<input name="duration" type="number" inputmode="numeric" min="1" max="600" required value="${(S.prefill && S.prefill.dur) || 60}"></label>
    ${k.dist ? '<label>Distância (km)<input name="distance" type="number" inputmode="decimal" step="0.1" min="0" max="200" placeholder="8"></label>' : '<label>Séries (opcional)<input name="sets" type="number" inputmode="numeric" min="0" placeholder="18"></label>'}</div>
    <div class="row between"><small>Esforço percebido (RPE)</small><b>${S.rpe}/10 · ${rpeLabel}</b></div>
    <div class="rpe">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button type="button" class="${n === S.rpe ? 'on' : ''}" data-a="rpe" data-v="${n}">${n}</button>`).join('')}</div>
    <label>Anotação<input name="note" maxlength="80" placeholder="Ex.: 5x5 agachamento, wall balls" value="${esc((S.prefill && S.prefill.note) || '')}"></label>
    <button class="primary" type="submit">Salvar treino</button>
  </form>
  ${db.online && STRAVA_CLIENT_ID ? `<section class="card col gap"><div class="row between"><h2>Strava</h2><small>${S.strava && S.strava.connected ? 'conectado' : 'não conectado'}</small></div>
    ${S.strava && S.strava.connected ? `<small>Seus treinos do Strava (e do Apple Watch, se ele manda pro Strava) entram sozinhos quando você abre o app.</small>
      <div class="row gap"><button class="primary grow" data-a="strava-sync">${S.stravaBusy ? 'Sincronizando…' : 'Sincronizar agora'}</button><button class="ghost" data-a="strava-off">Desconectar</button></div>`
    : `<small>Conecte uma vez e os treinos do Strava entram sozinhos. Funciona com o Apple Watch quando ele está ligado ao Strava.</small>
      <a class="btn strava" href="${stravaAuthUrl()}">Conectar com Strava</a>`}${S.stravaErr ? `<small style="color:#ff9a62">Erro: ${S.stravaErr.replace(/</g,'&lt;')}</small>` : ''}</section>` : ''}
  <section class="card col gap"><h2>Importar do Apple Watch</h2>
    <small>Os treinos do relógio ficam no app Saúde do iPhone. Pra trazer pra cá:</small>
    <ol class="steps"><li>Abra o app <b>Saúde</b> e toque na sua foto, lá em cima.</li><li>Toque em <b>Exportar Todos os Dados de Saúde</b> e salve em <b>Arquivos</b>. Pode levar alguns minutos.</li><li>Volte aqui, toque no botão abaixo e escolha o arquivo <b>exportar.zip</b>.</li></ol>
    <label class="filebtn photo-cta">${S.importing ? esc(S.importing) : 'Escolher arquivo do Saúde'}<input type="file" accept=".zip,.xml,application/zip,text/xml" data-health hidden></label>
    <small>Trazemos corridas, musculação e treinos funcionais dos últimos 60 dias, sem repetir. O arquivo é lido só no seu celular.</small></section>
  <button class="diary-cta" data-a="tab" data-v="diario"><span class="col"><b>Meu diário de treinos</b><small>${ws.length} treinos · fotos, estatísticas e mais</small></span>${icon('M9 6l6 6-6 6', 'currentColor', 22)}</button>`;
}

// ---------- Monte seu treino ----------
const MOD_TINT = { musc: '#5AA9FF', run: 'var(--lime)', hyrox: '#FF9A62' };
const KIND_MOD = { 'Musculação': 'musc', 'Corrida': 'run', 'Hyrox': 'hyrox' };
// "Como fazer": abre a busca de vídeos do YouTube (no app do YouTube, se tiver) com o nome do exercício.
const howTo = (name) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(name.replace(/\s*\(.*?\)/g, '') + ' como fazer execução correta');
function planBuilder() {
  const d = S.planEdit;
  return `<section class="card col gap planb"><div class="row between"><h2>Monte seu treino</h2><button class="linkbtn muted" data-a="plan-cancel">Cancelar</button></div>
    <small>1. Quais são seus objetivos? (pode marcar vários)</small>
    <div class="chips wrap">${GOALS.map(([k, n]) => `<button class="chip ${d.goals.includes(k) ? 'on' : ''}" data-a="pgoal" data-v="${k}">${n}</button>`).join('')}</div>
    <small>2. Seu nível</small>
    <div class="chips">${LEVELS.map((n, i) => `<button class="chip ${d.level === i ? 'on' : ''}" data-a="plevel" data-v="${i}">${n}</button>`).join('')}</div>
    <small>3. O que você faz em cada dia?</small>
    <div class="pdays"><span></span>${MODS.map(([, n]) => `<small class="c">${n.replace(' (aula)', '')}</small>`).join('')}
      ${DAYS.map((dn, i) => `<b>${dn}</b>${MODS.map(([m]) => `<button class="pd ${d.days[i].includes(m) ? 'on' : ''}" style="--t:${MOD_TINT[m]}" data-a="pday" data-v="${i}:${m}" aria-label="${dn} ${m}">${d.days[i].includes(m) ? icon('M5 12l5 5 9-10', '#0F1217', 16) : ''}</button>`).join('')}`).join('')}</div>
    <small class="hint">Hyrox fica marcado como aula, sem treino montado.</small>
    <small>4. Tempo de musculação</small>
    <div class="chips">${[45, 60, 75].map((m) => `<button class="chip ${d.dur === m ? 'on' : ''}" data-a="pdur" data-v="${m}">${m} min</button>`).join('')}</div>
    <small>5. Meta de corrida</small>
    <div class="chips">${RUN_GOALS.map(([k, n]) => `<button class="chip ${d.runGoal === k ? 'on' : ''}" data-a="prun" data-v="${k}">${n}</button>`).join('')}</div>
    <label>Seu tempo nos 5 km (opcional, ex.: 28:30)<input data-pace inputmode="numeric" placeholder="mm:ss" value="${esc(d.pace5k || '')}"></label>
    <small class="hint">Com o tempo dos 5 km eu calculo o ritmo de cada treino. Sem ele, uso o esforço (RPE).</small>
    <button class="primary" data-a="plan-save">${S.planBusy ? 'Montando…' : 'Gerar meu treino'}</button></section>`;
}
function planCard() {
  if (S.planEdit) return planBuilder();
  if (!S.plan) return `<button class="plan-cta" data-a="plan-new"><span class="plus">+</span><span class="col"><b>Monte seu treino</b><small>Escolha objetivos e dias, e o app monta sua semana de musculação e corrida.</small></span></button>`;
  const week = generate(S.plan), today = (new Date().getDay() + 6) % 7, sel = S.planDay ?? today, w = week[sel];
  return `<section class="card col gap"><div class="row between"><h2>Seu treino da semana</h2><button class="linkbtn" data-a="plan-edit">Editar</button></div>
    <div class="wstrip">${week.map((x) => `<button class="wd ${x.i === sel ? 'on' : ''} ${x.i === today ? 'today' : ''}" data-a="pday-sel" data-v="${x.i}"><small>${x.day}</small><span>${x.rest ? '<i class="rest"></i>' : x.sessions.map((s2) => `<i style="background:${MOD_TINT[KIND_MOD[s2.kind]]}"></i>`).join('')}</span></button>`).join('')}</div>
    ${w.rest ? '<p class="hint">Dia de descanso. Alongue, durma bem e coma direitinho.</p>' : ''}
    ${w.note ? `<small class="pnote">${w.note}</small>` : ''}
    ${w.sessions.map((s2, k) => `<div class="psess" style="--t:${MOD_TINT[KIND_MOD[s2.kind]]}"><div class="row between"><div class="col"><small class="kick">${s2.kind}</small><b>${esc(s2.title)}</b></div><small>~${s2.minutes} min</small></div>
      ${s2.items.length ? `<ol class="exl">${s2.items.map((e) => `<li class="${e.main ? 'main' : ''}"><span>${esc(e.name)}</span>${e.sets ? `<small>${e.sets}× ${e.reps} · descanso ${e.rest} · <a class="howto" href="${howTo(e.name)}" target="_blank" rel="noopener">▶ Como fazer</a></small>` : ''}</li>`).join('')}</ol>` : ''}
      ${s2.extra ? `<small class="pextra">${esc(s2.extra)}</small>` : ''}<small>${esc(s2.tip)}</small>
      <button class="ghost" data-a="plan-log" data-v="${sel}:${k}">Fiz esse treino</button></div>`).join('')}
    <button class="linkbtn muted" data-a="plan-shuffle">Trocar os exercícios</button></section>`;
}

// ---------- Monte sua dieta ----------
const DISCLAIMER = 'Orientação geral, calculada por fórmulas. Não substitui nutricionista, principalmente com alergia, gestação ou alguma condição de saúde.';
function planWeek() { // treinos por semana e dias de treino, vindos do "Monte seu treino"
  if (!S.plan) return null;
  const days = S.plan.days.map((d) => d.length);
  return { sessions: days.reduce((a, b) => a + b, 0), trainDays: days.filter(Boolean).length, today: days[(new Date().getDay() + 6) % 7] > 0 };
}
function dietBuilder() {
  const d = S.dietEdit, pw = planWeek();
  const inp = (k, label, ph, mode = 'decimal') => `<label>${label}<input data-dk="${k}" inputmode="${mode}" value="${esc(d[k] ?? '')}" placeholder="${ph}"></label>`;
  return `<section class="card col gap planb"><div class="row between"><h2>Monte sua dieta</h2><button class="linkbtn muted" data-a="diet-cancel">Cancelar</button></div>
    <small>1. Sobre você</small>
    <div class="chips">${[['F', 'Mulher'], ['M', 'Homem']].map(([k, n]) => `<button class="chip ${d.sex === k ? 'on' : ''}" data-a="dset" data-k="sex" data-v="${k}">${n}</button>`).join('')}</div>
    <div class="grid2">${inp('age', 'Idade', '30', 'numeric')}${inp('kg', 'Peso (kg)', '62')}${inp('cm', 'Altura (cm)', '165', 'numeric')}${inp('fat', 'Gordura % (opcional)', 'da bioimpedância')}</div>
    <small>2. Objetivo</small>
    <div class="chips wrap">${DIET_GOALS.map(([k, n]) => `<button class="chip ${d.goal === k ? 'on' : ''}" data-a="dset" data-k="goal" data-v="${k}">${n}</button>`).join('')}</div>
    <small>3. Restrições (marque o que valer pra você)</small>
    <div class="chips wrap">${RESTR.map(([k, n]) => `<button class="chip ${d.restr.includes(k) ? 'on' : ''}" data-a="drestr" data-v="${k}">${n}</button>`).join('')}</div>
    <label>Alergias ou o que você não come (separe por vírgula)<input data-dk="avoid" value="${esc(d.avoid || '')}" placeholder="Ex.: tilápia, macarrão, banana"></label>
    <small>4. Refeições por dia</small>
    <div class="chips">${MEALS_N.map((n) => `<button class="chip ${d.meals === n ? 'on' : ''}" data-a="dset" data-k="meals" data-v="${n}">${n}</button>`).join('')}</div>
    ${pw ? `<small class="hint">Usei seu plano de treino: ${pw.sessions} treinos em ${pw.trainDays} dias por semana.</small>` : inp('perWeek', 'Quantos treinos por semana?', '5', 'numeric')}
    <small class="hint">${DISCLAIMER}</small>
    <button class="primary" data-a="diet-save">${S.dietBusy ? 'Montando…' : 'Gerar minha dieta'}</button></section>`;
}
function dietCard(trainedToday) {
  if (S.dietEdit) return dietBuilder();
  if (!S.diet) return `<button class="plan-cta" data-a="diet-new"><span class="plus">+</span><span class="col"><b>Monte sua dieta</b><small>Conte seu objetivo e suas restrições, e o app monta seu cardápio de dia de treino e de descanso.</small></span></button>`;
  const pw = planWeek(), sessions = pw ? pw.sessions : Number(S.diet.perWeek) || 4, tDays = pw ? pw.trainDays : Math.min(7, sessions);
  const tg = dietTargets(S.diet, sessions);
  if (!tg) return `<section class="card col gap"><p class="hint">Faltou peso ou altura.</p><button class="primary" data-a="diet-edit">Completar</button></section>`;
  const dayType = S.dietDay || ((pw ? pw.today : trainedToday) ? 'train' : 'rest');
  const T = tg[dayType], menu = generateDiet(S.diet, tg, dayType);
  return `<section class="card col gap"><div class="row between"><h2>Sua dieta</h2><button class="linkbtn" data-a="diet-edit">Editar</button></div>
    <div class="chips">${[['train', 'Dia de treino'], ['rest', 'Dia de descanso']].map(([k, n]) => `<button class="chip ${dayType === k ? 'on' : ''}" data-a="dday" data-v="${k}">${n}</button>`).join('')}</div>
    <b class="big">${fmt(T.kcal, 0)} <small>kcal</small></b>
    <div class="grid3"><div class="tile"><small>Proteína</small><b>${T.p} g</b></div><div class="tile"><small>Carboidrato</small><b>${T.c} g</b></div><div class="tile"><small>Gordura</small><b>${T.f} g</b></div></div>
    <small>💧 Água: uns ${fmt(tg.water)} litros por dia (mais nos dias de treino longo).</small></section>
  ${menu.meals.map((m) => `<section class="card col gap meal"><div class="row between"><b>${m.name}</b><small>${m.kcal} kcal · P ${m.p} · C ${m.c} · G ${m.f}</small></div>
    <ul class="mlist">${m.items.map((it) => `<li><span>${esc(it.name)}</span><b>${esc(it.qty)}</b></li>`).join('')}</ul></section>`).join('')}
  <div class="row gap"><button class="ghost grow" data-a="diet-shuffle">Trocar cardápio</button><button class="ghost grow" data-a="diet-shop">${S.showShop ? 'Esconder lista' : 'Lista de compras'}</button></div>
  ${S.showShop ? `<section class="card col gap"><h2>Lista da semana</h2><small>Quantidades aproximadas (alimento pronto/cozido).</small>
    ${shopping(S.diet, tg, tDays).map((x) => `<div class="line"><span class="grow">${esc(x.name)} · <b>${x.qty}</b></span><a href="https://www.google.com/search?tbm=shop&q=${encodeURIComponent(x.name.replace(/\s*\(.*?\)/g, '').replace(/ (cozid[oa]|grelhad[oa]|assad[oa]|refogado)$/i, ''))}" target="_blank" rel="noopener">Preços</a></div>`).join('')}</section>` : ''}
  <p class="hint">${DISCLAIMER}</p>`;
}

// ---------- Meu diário ----------
const dayKey = (d) => { const x = new Date(d); return x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate(); };
function streak(ws) {
  const days = new Set(ws.map((w) => dayKey(w.created_at))); const d = new Date(); let n = 0;
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const stravaId = (w) => { const m = /^Strava #(\d+)/.exec(w.note || ''); return m && m[1]; };
const pace = (w) => (w.distance_km && w.duration_min && ['Corrida', 'Caminhada'].includes(w.kind) ? (() => { const p = w.duration_min / w.distance_km; return Math.floor(p) + ':' + String(Math.round((p % 1) * 60)).padStart(2, '0') + '/km'; })() : null);
const FILTERS = ['Todos', 'Corrida', 'Musculação', 'Hyrox', 'Outros'];
function viewDiario() {
  const ws = realWorkouts(), f = S.dfilter || 'Todos';
  const list = f === 'Todos' ? ws : ws.filter((w) => (f === 'Outros' ? kindOf(w.kind).extra : w.kind === f));
  const m0 = new Date(); m0.setDate(1); m0.setHours(0, 0, 0, 0);
  const mws = ws.filter((w) => new Date(w.created_at) >= m0);
  const mins = mws.reduce((a, w) => a + (w.duration_min || 0), 0), km = mws.reduce((a, w) => a + Number(w.distance_km || 0), 0);
  const wk0 = weekStart(), weeks = [...Array(8)].map((_, i) => { const a = new Date(wk0); a.setDate(a.getDate() - 7 * (7 - i)); const b = new Date(a); b.setDate(b.getDate() + 7); return ws.filter((w) => { const t = new Date(w.created_at); return t >= a && t < b; }).reduce((s2, w) => s2 + (w.duration_min || 0), 0); });
  const wmax = Math.max(60, ...weeks);
  const photos = {}; for (const ph of S.photos || []) (photos[ph.workout_id] = photos[ph.workout_id] || []).push(ph);
  const mes = new Date().toLocaleDateString('pt-BR', { month: 'long' });
  return `<div class="banner hero diary"><img src="img/capa-corrida.jpg" alt=""><div class="cover-txt"><small class="kick">Nível ${level(S.profile.xp)} · ${fmt(S.profile.xp, 0)} XP</small><h1>${esc(S.profile.name)}</h1><p>Seu diário de treinos</p></div></div>
  <button class="linkbtn back" data-a="tab" data-v="treino">← Voltar pro Treino</button>
  <section class="card col gap"><div class="row between"><h2>Em ${mes}</h2>${streak(ws) ? `<span class="tag">🔥 ${streak(ws)} dia${streak(ws) > 1 ? 's' : ''} seguidos</span>` : ''}</div>
    <div class="grid3"><div class="tile"><small>Treinos</small><span class="big">${mws.length}</span></div><div class="tile"><small>Horas</small><span class="big">${fmt(mins / 60)}</span></div><div class="tile"><small>Km</small><span class="big">${fmt(km)}</span></div></div>
    <small>Minutos por semana</small>
    <div class="weeks">${weeks.map((v, i) => `<div class="wcol"><i style="height:${Math.max(3, Math.round((v / wmax) * 100))}%" class="${i === 7 ? 'now' : ''}"></i><small>${i === 7 ? 'esta' : v ? v : ''}</small></div>`).join('')}</div>
  </section>
  ${S.photosErr ? `<p class="hint warn">${esc(S.photosErr)}</p>` : ''}
  <div class="chips fil">${FILTERS.map((n) => `<button class="chip ${f === n ? 'on' : ''}" data-a="dfilter" data-v="${n}">${n}</button>`).join('')}</div>
  ${list.length ? list.map((w) => wcard(w, photos[w.id] || [])).join('') : '<p class="hint">Nenhum treino aqui ainda.</p>'}
  ${S.viewer ? `<div class="viewer" data-a="viewer-close"><img src="${S.viewer.src || S.viewer.thumb}" alt="Foto do treino"><div class="row gap vbar"><button class="ghost" data-a="viewer-close">Fechar</button><button class="ghost danger" data-a="photo-del" data-v="${S.viewer.id}">Apagar foto</button></div></div>` : ''}`;
}
function wcard(w, phs) {
  const k = kindOf(w.kind), sid = stravaId(w), p = pace(w), editing = S.editW === String(w.id);
  const note = sid ? '' : w.note;
  const date = new Date(w.created_at);
  return `<article class="card col gap wk">
    <div class="row gap"><span class="kicon" style="background:${k.tint}">${icon(k.icon, '#0F1217', 20)}</span>
      <div class="grow col"><b>${esc(w.title || w.kind)}</b><small>${date.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'short' })} · ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}${w.title ? ' · ' + esc(w.kind) : ''}</small></div>
      <span class="xp">+${w.xp} XP</span></div>
    <div class="wstats"><div><small>Tempo</small><b>${w.duration_min} min</b></div>${w.distance_km ? `<div><small>Distância</small><b>${fmt(w.distance_km, 2)} km</b></div>` : ''}${p ? `<div><small>Ritmo</small><b>${p}</b></div>` : ''}<div><small>Esforço</small><b>RPE ${w.rpe}</b></div></div>
    ${note && !editing ? `<p class="wnote">${esc(note)}</p>` : ''}
    ${editing ? `<form class="col gap" data-form="wedit" data-v="${w.id}"><label>Título<input name="title" maxlength="60" value="${esc(w.title || '')}" placeholder="${esc(w.kind)}"></label>
      ${sid ? '' : `<label>Anotação<input name="note" maxlength="160" value="${esc(w.note || '')}"></label>`}
      <label>Esforço (RPE 1 a 10)<input name="rpe" type="number" min="1" max="10" value="${w.rpe}"></label>
      <div class="row gap"><button class="primary grow" type="submit">Salvar</button><button class="ghost" type="button" data-a="wedit-cancel">Cancelar</button></div></form>` : ''}
    <div class="phgrid">${phs.map((ph) => `<button class="ph" data-a="photo-open" data-v="${ph.id}"><img src="${ph.thumb}" alt="Foto do treino"></button>`).join('')}
      <label class="ph add">${S.uploading === String(w.id) ? '…' : icon('M12 5v14M5 12h14', 'currentColor', 22) + '<small>Foto</small>'}<input type="file" accept="image/*" multiple data-wphoto="${w.id}" hidden></label></div>
    <div class="row gap wfoot">${sid ? `<a class="stravalink" href="https://www.strava.com/activities/${sid}" target="_blank" rel="noopener">Ver no Strava</a>` : ''}<span class="grow"></span>
      <button class="linkbtn" data-a="wedit" data-v="${w.id}">Editar</button><button class="linkbtn muted" data-a="del-w" data-v="${w.id}">Apagar</button></div>
  </article>`;
}
async function loadPhotos() { try { S.photos = await db.listPhotos(S.user); S.photosErr = ''; } catch (err) { S.photos = []; S.photosErr = String(err.message || err); } }
const shrink = (img, max, q) => { const sc = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); };
const loadImg = (file) => new Promise((ok, no) => { const u = URL.createObjectURL(file), img = new Image(); img.onload = () => { ok(img); setTimeout(() => URL.revokeObjectURL(u), 1000); }; img.onerror = () => no(new Error('não consegui abrir a imagem')); img.src = u; });
async function uploadPhotos(wid, files) {
  S.uploading = wid; render();
  try {
    for (const f of files) { const img = await loadImg(f); const row = await db.addPhoto(S.user, Number(wid), shrink(img, 420, 0.75), shrink(img, 1400, 0.82)); S.photos = [...(S.photos || []), row]; }
    S.uploading = ''; toast(files.length > 1 ? 'Fotos salvas!' : 'Foto salva!');
  } catch (err) { S.uploading = ''; toast('Foto: ' + (err.message || err)); }
}

function latest(name) { const xs = S.exams.filter((e) => e.name === name); return [xs[0], xs[1]]; }

function viewSaude() {
  const bio = BIO.map(([n, u]) => { const [a, b] = latest(n); return { n, u, a, d: a && b ? Number(a.value) - Number(b.value) : null }; });
  const blood = BLOOD.map(([n, u, lo, hi]) => { const [a] = latest(n); return { n, u, lo, hi, a, st: a ? (a.value < lo ? 'baixo' : a.value > hi ? 'alto' : 'ok') : null }; }).filter((x) => x.a);
  return `<section class="card col gap"><div class="row between"><h2>Bioimpedância</h2><small>${bio[0].a ? 'último: ' + new Date(bio[0].a.taken_on + 'T12:00').toLocaleDateString('pt-BR') : 'sem dados'}</small></div>
    <div class="grid2">${bio.map((x) => `<div class="tile"><small>${x.n}</small><b class="big">${x.a ? fmt(x.a.value) + ' ' + x.u : '—'}</b>${x.d !== null ? `<small class="${x.d === 0 ? '' : 'xp'}">${x.d > 0 ? '+' : ''}${fmt(x.d)} ${x.u} vs anterior</small>` : ''}</div>`).join('')}</div></section>
  <section class="card col"><h2>Exames de sangue</h2>
    ${blood.length ? blood.map((x) => `<div class="line"><div class="grow col"><b>${x.n}</b><small>ref. ${fmt(x.lo)}–${fmt(x.hi)} ${x.u}</small></div><b>${fmt(x.a.value)} ${x.u}</b><span class="tag ${x.st}">${x.st}</span></div>`).join('') : '<p class="hint">Adicione seus resultados abaixo.</p>'}
    <p class="hint">Referências gerais. Vale sempre a do seu laudo e a orientação do seu médico ou nutricionista.</p></section>
  <form class="card col gap" data-form="exam"><h2>Adicionar resultado</h2>
    <div class="chips"><button type="button" class="chip ${S.examType === 'bio' ? 'on' : ''}" data-a="etype" data-v="bio">Bioimpedância</button><button type="button" class="chip ${S.examType === 'blood' ? 'on' : ''}" data-a="etype" data-v="blood">Exame de sangue</button></div>
    <label>Data<input name="date" type="date" required value="${today()}"></label>
    ${S.examType === 'bio' ? `<div class="grid2">${BIO.map(([n, u], i) => `<label>${n} (${u})<input name="b${i}" type="number" step="0.1" inputmode="decimal"></label>`).join('')}</div>`
      : `<div class="grid2"><label>Exame<select name="name">${BLOOD.map((b) => `<option>${b[0]}</option>`).join('')}</select></label><label>Valor<input name="value" type="number" step="0.01" inputmode="decimal" required></label></div>`}
    <button class="primary" type="submit">Salvar resultado</button></form>`;
}

function viewDieta() {
  const [w] = latest('Peso'); const kg = w ? Number(w.value) : null;
  const trainedToday = realWorkouts().some((x) => x.created_at.slice(0, 10) === today());
  const protToday = S.workouts.some((x) => x.kind === 'Proteína' && x.created_at.slice(0, 10) === today());
  const r = RECIPES[S.recipe];
  let macros = '<p class="hint">Cadastre seu peso na aba Saúde (bioimpedância) pra calcular suas metas.</p>';
  if (kg) {
    const kcal = Math.round(kg * 33 + (trainedToday ? 200 : 0)), pr = Math.round(kg * 1.8), fat = Math.round(kg * 0.9), carb = Math.max(0, Math.round((kcal - pr * 4 - fat * 9) / 4));
    macros = `<b class="big">${fmt(kcal, 0)} <small>kcal</small></b><div class="grid3"><div class="tile"><small>Proteína</small><b>${pr} g</b></div><div class="tile"><small>Carboidrato</small><b>${carb} g</b></div><div class="tile"><small>Gordura</small><b>${fat} g</b></div></div>
    <p class="hint">Estimativa geral pra quem treina forte (${fmt(kg)} kg${trainedToday ? ', dia de treino' : ''}). Uma nutricionista ajusta pra você.</p>`;
  }
  return `${dietCard(trainedToday)}
  ${S.diet ? '' : `<section class="card col gap"><div class="row between"><h2>Meta de hoje</h2><small>${trainedToday ? 'dia de treino' : 'dia de descanso'}</small></div>${macros}</section>`}
  <button class="${protToday ? 'ghost' : 'primary'}" data-a="protein" ${protToday ? 'disabled' : ''}>${protToday ? 'Proteína de hoje batida ✓' : 'Bati a meta de proteína hoje · +10 XP'}</button>
  <div class="sect"><h2>Receitas</h2></div>
  <div class="chips">${RECIPES.map((x, i) => `<button class="chip ${S.recipe === i ? 'on' : ''}" data-a="recipe" data-v="${i}">${x.tab}</button>`).join('')}</div>
  <section class="card recipe"><div class="rhead" style="background:${r.tint}"><b>${r.name}</b></div><div class="col gap pad">
    <small>${r.meta}</small><p>${r.why}</p><p>${r.steps}</p><b>Ingredientes e onde comprar</b>
    ${r.items.map((it) => `<div class="line"><span class="grow">${it}</span><a href="https://www.google.com/search?tbm=shop&q=${encodeURIComponent(it)}" target="_blank" rel="noopener">Comparar preços</a></div>`).join('')}</div></section>`;
}

function viewLooks() {
  const b = S.profile.brand || 0, [bn, bu] = BRANDS[b];
  return `<section class="card col gap"><h2>Sua marca favorita</h2><div class="grid3">${BRANDS.map((x, i) => `<button class="chip ${i === b ? 'on' : ''}" data-a="brand" data-v="${i}">${x[0]}</button>`).join('')}</div></section>
  ${LOOKS.map((l) => { const worn = S.profile.avatar.outfit === l.outfit; return `<section class="card col gap"><div class="row gap"><span class="lookav">${avatarSVG({ ...S.profile.avatar, outfit: l.outfit }, { width: 64, height: 120 })}</span><div class="col"><b class="h">${l.name}</b><small>${bn}: ${l.pieces}</small></div></div>
    <button class="ghost" data-a="wear" data-v="${l.outfit}">${worn ? 'Vestido no avatar ✓' : 'Vestir avatar'}</button>
    <div class="row gap"><a class="btn lime grow" href="https://www.centauro.com.br" target="_blank" rel="noopener">Ver na Centauro</a><a class="btn white grow" href="${bu}" target="_blank" rel="noopener">Ver na ${bn}</a></div></section>`; }).join('')}`;
}

function render() {
  if (S.loading) { $app.innerHTML = '<div class="splash">Carregando…</div>'; return; }
  if (!S.user || !S.profile) { $app.innerHTML = viewLogin(); return; }
  const [kick, title] = TITLES[S.tab];
  const views = { diario: viewDiario, home: viewHome, treino: viewTreino, saude: viewSaude, dieta: viewDieta, looks: viewLooks };
  $app.innerHTML = `<header><div class="col"><small class="kick">${kick}</small><h1>${title}</h1></div><span class="pill">${icon('M13 2 4 14h7l-1 8 9-12h-7z', 'var(--lime)', 16)} ${fmt(S.profile.xp, 0)} XP</span></header>
  <main id="main">${S.msg ? `<div class="toast">${esc(S.msg)}</div>` : ''}${views[S.tab]()}</main>
  <nav>${TABS.map(([k, l, d]) => `<button class="${S.tab === k ? 'on' : ''}" data-a="tab" data-v="${k}">${icon(d)}<span>${l}</span></button>`).join('')}</nav>`;
}

function toast(m) { S.msg = m; render(); clearTimeout(toast.t); toast.t = setTimeout(() => { S.msg = ''; render(); }, m.length > 50 ? 5000 : 2600); }
async function gainXp(n) { S.profile.xp = Math.max(0, S.profile.xp + n); await db.saveProfile(S.profile); }
async function refresh() {
  [S.workouts, S.exams] = await Promise.all([db.listWorkouts(S.user), db.listExams(S.user)]);
  // O XP é a soma dos treinos (inclusive os do Strava/Apple) + 20 por exame salvo. Corrige o total se ficou diferente.
  const examSaves = new Set(S.exams.map((e) => (e.kind === 'bio' ? 'bio' + e.taken_on : 'b' + e.id))).size;
  const total = S.workouts.reduce((a, w) => a + (w.xp || 0), 0) + 20 * examSaves;
  if (S.profile && S.profile.xp !== total) { S.profile.xp = total; await db.saveProfile(S.profile); }
  S.rank = await db.ranking(S.profile);
}

// ---------- eventos ----------
document.addEventListener('click', async (e) => {
  const im = e.target.closest('[data-pickimg]');
  if (im && S.photoImg && S.draft) {
    const r = im.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * S.photoImg.naturalWidth, y = (e.clientY - r.top) / r.height * S.photoImg.naturalHeight;
    const c = document.createElement('canvas'); c.width = 9; c.height = 9; const g = c.getContext('2d');
    g.drawImage(S.photoImg, x - 4, y - 4, 9, 9, 0, 0, 9, 9); const d = g.getImageData(0, 0, 9, 9).data; let R = 0, G = 0, B = 0;
    for (let i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; } const n = d.length / 4;
    const col = hex(R / n, G / n, B / n);
    if (S.pick === 'hair') S.draft.hairHex = col; else { S.draft.skinHex = col; S.pick = 'hair'; }
    render(); return;
  }
  const t = e.target.closest('[data-a]'); if (!t) return;
  const a = t.dataset.a, v = t.dataset.v;
  if (a === 'tab') { S.tab = v; S.editing = false; S.viewer = null; if (v === 'diario' && !S.photos) { S.photos = []; render(); await loadPhotos(); } render(); window.scrollTo(0, 0); return; }
  if (a === 'diet-new' || a === 'diet-edit') {
    const [w] = latest('Peso'), [g] = latest('Gordura');
    S.dietEdit = structuredClone(S.diet || { ...DEFAULT_DIET, kg: w ? w.value : '', fat: g ? g.value : '' }); render(); return;
  }
  if (a === 'diet-cancel') { S.dietEdit = null; render(); return; }
  if (a === 'dset') { S.dietEdit[t.dataset.k] = t.dataset.k === 'meals' ? Number(v) : v; render(); return; }
  if (a === 'drestr') { const r = S.dietEdit.restr; S.dietEdit.restr = r.includes(v) ? r.filter((x) => x !== v) : [...r, v]; render(); return; }
  if (a === 'dday') { S.dietDay = v; render(); return; }
  if (a === 'diet-shop') { S.showShop = !S.showShop; render(); return; }
  if (a === 'diet-save' || a === 'diet-shuffle') {
    const next = a === 'diet-save' ? { ...S.dietEdit } : { ...S.diet, seed: (S.diet.seed || 1) + 1 };
    if (a === 'diet-save') {
      for (const k of ['age', 'kg', 'cm', 'fat', 'perWeek']) if (next[k] !== undefined && next[k] !== '') next[k] = Number(String(next[k]).replace(',', '.')) || '';
      if (!next.kg || !next.cm) { toast('Preencha peso e altura.'); return; }
    }
    S.dietBusy = true; render();
    try { await db.saveDiet(S.user, next); S.diet = next; S.dietEdit = null; S.dietBusy = false; render(); toast(a === 'diet-save' ? 'Sua dieta está pronta!' : 'Cardápio trocado!'); }
    catch (err) { S.dietBusy = false; toast('Não salvei a dieta: ' + (err.message || err)); }
    return;
  }
  if (a === 'plan-new' || a === 'plan-edit') { S.planEdit = structuredClone(S.plan || DEFAULT_PLAN); render(); return; }
  if (a === 'plan-cancel') { S.planEdit = null; render(); return; }
  if (a === 'pgoal') { const g = S.planEdit.goals; S.planEdit.goals = g.includes(v) ? g.filter((x) => x !== v) : [...g, v]; render(); return; }
  if (a === 'plevel') { S.planEdit.level = Number(v); render(); return; }
  if (a === 'pdur') { S.planEdit.dur = Number(v); render(); return; }
  if (a === 'prun') { S.planEdit.runGoal = v; render(); return; }
  if (a === 'pday') { const [i, m] = v.split(':'), d = S.planEdit.days[i]; S.planEdit.days[i] = d.includes(m) ? d.filter((x) => x !== m) : [...d, m]; render(); return; }
  if (a === 'pday-sel') { S.planDay = Number(v); render(); return; }
  if (a === 'plan-save' || a === 'plan-shuffle') {
    const next = a === 'plan-save' ? S.planEdit : { ...S.plan, seed: (S.plan.seed || 1) + 1 };
    if (a === 'plan-save' && !next.days.some((d) => d.length)) { toast('Marque pelo menos um dia de treino.'); return; }
    S.planBusy = true; render();
    try { await db.savePlan(S.user, next); S.plan = next; S.planEdit = null; S.planDay = null; S.planBusy = false; render(); toast(a === 'plan-save' ? 'Seu treino está pronto!' : 'Exercícios trocados!'); }
    catch (err) { S.planBusy = false; toast('Não salvei o plano: ' + (err.message || err)); }
    return;
  }
  if (a === 'plan-log') {
    const [d, k] = v.split(':').map(Number), s2 = generate(S.plan)[d].sessions[k];
    S.kind = s2.kind; S.prefill = { dur: s2.minutes, note: s2.title }; render();
    const f = document.getElementById('wform'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (a === 'dfilter') { S.dfilter = v; render(); return; }
  if (a === 'wedit') { S.editW = v; render(); return; }
  if (a === 'wedit-cancel') { S.editW = null; render(); return; }
  if (a === 'photo-open') { const ph = (S.photos || []).find((x) => String(x.id) === v); if (!ph) return; S.viewer = { ...ph }; render(); const src = await db.getPhoto(S.user, ph.id); if (S.viewer && S.viewer.id === ph.id && src) { S.viewer.src = src; render(); } return; }
  if (a === 'viewer-close') { if (e.target.closest('img')) return; S.viewer = null; render(); return; }
  if (a === 'photo-del') { e.stopPropagation(); if (!confirm('Apagar esta foto?')) return; await db.deletePhoto(S.user, S.viewer.id); S.photos = S.photos.filter((x) => x.id !== S.viewer.id); S.viewer = null; render(); return; }
  if (a === 'edit') { S.editing = true; S.draft = structuredClone({ ...DEFAULT_AVATAR, ...S.profile.avatar, brand: S.profile.brand || 0 }); render(); return; }
  if (a === 'edit-photo') { S.editing = true; S.cat = 'pele'; S.draft = structuredClone({ ...DEFAULT_AVATAR, ...S.profile.avatar, brand: S.profile.brand || 0 }); render(); setTimeout(() => { const i = document.querySelector('input[data-photo]'); if (i) i.click(); }, 50); return; }
  if (a === 'cancel') { S.editing = false; S.draft = null; render(); return; }
  if (a === 'cat') { S.cat = v; render(); return; }
  if (a === 'set') { const k = t.dataset.k; S.draft[k] = Number(v); if (k === 'skin') delete S.draft.skinHex; if (k === 'hair') delete S.draft.hairHex; render(); return; }
  if (a === 'toggleimg') { S.draft.useDrawn = !S.draft.useDrawn; render(); return; }
  if (a === 'strava-sync') { stravaRun('sync', { full: true }); return; }
  if (a === 'strava-off') { if (confirm('Desconectar o Strava?')) stravaRun('disconnect'); return; }
  if (a === 'pick') { S.pick = v; render(); return; }
  if (a === 'brandstyle') { S.draft.brandStyle = !S.draft.brandStyle; render(); return; }
  if (a === 'resetcolors') { delete S.draft.topHex; delete S.draft.botHex; render(); return; }
  if (a === 'accent') { S.profile.avatar = { ...S.profile.avatar, accent: v }; applyAccent(); await db.saveProfile(S.profile); render(); return; }
  if (a === 'preset') { S.draft.body = { ...PRESETS[Number(v)][1] }; render(); return; }
  if (a === 'save-avatar') { S.profile.avatar = withExtras(S.draft); S.editing = false; S.draft = null; await db.saveProfile(S.profile); S.rank = await db.ranking(S.profile); toast('Avatar salvo!'); return; }
  if (a === 'kind') { S.kind = v; render(); return; }
  if (a === 'rpe') { S.rpe = Number(v); render(); return; }
  if (a === 'etype') { S.examType = v; render(); return; }
  if (a === 'recipe') { S.recipe = Number(v); render(); return; }
  if (a === 'brand') { S.profile.brand = Number(v); S.profile.avatar = { ...S.profile.avatar, brand: Number(v) }; await db.saveProfile(S.profile); render(); return; }
  if (a === 'wear') { S.profile.avatar = { ...S.profile.avatar, outfit: Number(v) }; await db.saveProfile(S.profile); toast('Look aplicado no avatar!'); return; }
  if (a === 'del-w') {
    const w = S.workouts.find((x) => String(x.id) === v); if (!w || !confirm('Apagar este treino?')) return;
    await db.deleteWorkout(S.user, w.id); await gainXp(-w.xp); if (S.photos) S.photos = S.photos.filter((p) => p.workout_id !== w.id); await refresh(); render(); return;
  }
  if (a === 'protein') { await db.addWorkout(S.user, { kind: 'Proteína', duration_min: 0, rpe: 1, xp: 10 }); await gainXp(10); await refresh(); toast('+10 XP! Proteína batida.'); return; }
  if (a === 'logout') { if (!confirm(db.online ? 'Sair da conta?' : 'Sair apaga os dados deste aparelho. Continuar?')) return; await db.signOut(); S.user = null; S.profile = null; render(); }
});

const HK = { Running: 'Corrida', TraditionalStrengthTraining: 'Musculação', FunctionalStrengthTraining: 'Musculação', CoreTraining: 'Musculação', HighIntensityIntervalTraining: 'Hyrox', CrossTraining: 'Hyrox', MixedCardio: 'Hyrox', Rowing: 'Hyrox' };
const hkDate = (d) => { const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) ([+-]\d{2})(\d{2})$/.exec(d || ''); return m ? new Date(`${m[1]}T${m[2]}${m[3]}:${m[4]}`) : null; };
function parseWorkout(xml) {
  const open = xml.slice(0, xml.indexOf('>') + 1), at = {};
  for (const m of open.matchAll(/(\w+)="([^"]*)"/g)) at[m[1]] = m[2];
  const kind = HK[(at.workoutActivityType || '').replace('HKWorkoutActivityType', '')]; if (!kind) return null;
  const start = hkDate(at.startDate); if (!start) return null;
  let dur = Number(at.duration || 0); if (at.durationUnit === 's') dur /= 60; if (at.durationUnit === 'hr') dur *= 60;
  let km = at.totalDistance ? Number(at.totalDistance) : null, unit = at.totalDistanceUnit;
  const st = /<WorkoutStatistics[^>]*type="HKQuantityTypeIdentifierDistance(?:WalkingRunning|Cycling|Rowing)?"[^>]*>/.exec(xml);
  if (!km && st) { const sm = /sum="([^"]*)"/.exec(st[0]), um = /unit="([^"]*)"/.exec(st[0]); km = sm ? Number(sm[1]) : null; unit = um ? um[1] : 'km'; }
  if (km && unit === 'mi') km *= 1.609; if (km && unit === 'm') km /= 1000;
  return { kind, start, dur: Math.round(dur), km: km ? Math.round(km * 100) / 100 : null };
}
// Lê a foto no celular: acha pixels de pele (faixa YCbCr) e o cabelo logo acima do rosto.
function autoColors(img) {
  const sc = Math.min(1, 240 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.round(img.naturalWidth * sc), h = Math.round(img.naturalHeight * sc);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, skin = new Uint8Array(w * h), rowCount = new Array(h).fill(0);
  const isSkin = (r, gg, b) => { const y = 0.299 * r + 0.587 * gg + 0.114 * b, cb = 128 - 0.1687 * r - 0.3313 * gg + 0.5 * b, cr = 128 + 0.5 * r - 0.4187 * gg - 0.0813 * b; return y > 45 && cb >= 77 && cb <= 127 && cr >= 135 && cr <= 173; };
  let sx = 0, n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (isSkin(d[i], d[i + 1], d[i + 2])) { skin[y * w + x] = 1; rowCount[y]++; sx += x; n++; } }
  if (n < w * h * 0.01) return null;
  const cx = sx / n; let top = rowCount.findIndex((k) => k > w * 0.03); if (top < 0) top = 0;
  const med = (arr, q = 0.5) => { if (!arr.length) return null; arr.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2])); const m = arr[Math.floor(arr.length * q)]; return hex(m[0], m[1], m[2]); };
  const sk = [], hr = [], faceBottom = Math.min(h, top + Math.round(h * 0.12));
  for (let y = top; y < faceBottom; y++) for (let x = Math.max(0, Math.round(cx - w * 0.15)); x < Math.min(w, cx + w * 0.15); x++) { const i = (y * w + x) * 4; if (skin[y * w + x]) sk.push([d[i], d[i + 1], d[i + 2]]); }
  for (let y = Math.max(0, top - Math.round(h * 0.06)); y < top + Math.round(h * 0.03); y++) for (let x = Math.max(0, Math.round(cx - w * 0.18)); x < Math.min(w, cx + w * 0.18); x++) { const i = (y * w + x) * 4; if (!skin[y * w + x]) hr.push([d[i], d[i + 1], d[i + 2]]); }
  const dark = hr.filter((p) => 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] < 110);
  return { skin: med(sk, 0.7), hair: dark.length > hr.length * 0.15 ? med(dark) : null };
}

async function importHealth(file) {
  S.importing = 'Lendo o arquivo…'; render();
  const found = [], since = Date.now() - 60 * 864e5; let buf = '';
  const dec = new TextDecoder();
  const feed = (text) => {
    buf += text;
    for (;;) {
      const i = buf.indexOf('<Workout '); if (i < 0) { buf = buf.slice(-20); return; }
      const close = buf.indexOf('</Workout>', i), gt = buf.indexOf('>', i);
      if (gt < 0) { buf = buf.slice(i); return; }
      let end;
      if (buf[gt - 1] === '/') end = gt + 1; else if (close >= 0) end = close + 10; else { buf = buf.slice(i); return; }
      const w = parseWorkout(buf.slice(i, end)); if (w && w.start.getTime() >= since) found.push(w);
      buf = buf.slice(end);
    }
  };
  const reader = file.stream().getReader();
  if (/\.xml$/i.test(file.name)) {
    for (;;) { const { done, value } = await reader.read(); if (done) break; feed(dec.decode(value, { stream: true })); }
  } else {
    const { Unzip, UnzipInflate } = await import('https://esm.sh/fflate@0.8.2');
    const uz = new Unzip(); uz.register(UnzipInflate);
    uz.onfile = (f) => { if (/(^|\/)export(ar)?\.xml$/i.test(f.name)) { f.ondata = (err, chunk) => { if (!err) feed(dec.decode(chunk, { stream: true })); }; f.start(); } };
    for (;;) { const { done, value } = await reader.read(); if (done) { uz.push(new Uint8Array(0), true); break; } uz.push(value); }
  }
  const have = new Set(S.workouts.map((w) => new Date(w.created_at).getTime()));
  let added = 0, xp = 0;
  for (const w of found) {
    if (have.has(w.start.getTime())) continue;
    const gx = 40 + 6 * 8 + Math.min(60, Math.round(w.dur / 2));
    await db.addWorkout(S.user, { kind: w.kind, duration_min: w.dur, distance_km: w.km, rpe: 6, note: 'Apple Saúde', xp: gx, created_at: w.start.toISOString() });
    added++; xp += gx;
  }
  if (xp) await gainXp(xp);
  S.importing = ''; await refresh();
  toast(added ? `${added} treinos importados! +${xp} XP` : (found.length ? 'Esses treinos já estavam aqui.' : 'Não achei treinos dos últimos 60 dias no arquivo.'));
}

document.addEventListener('change', (e) => {
  if (e.target.matches('[data-aiimg]') && e.target.files[0]) {
    const rd = new FileReader(); rd.onload = () => { const img = new Image(); img.onload = async () => {
      const sc = Math.min(1, 480 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * sc; c.height = img.height * sc;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); S.draft.image = c.toDataURL('image/jpeg', 0.8); S.draft.useDrawn = false;
      S.profile.avatar = withExtras(S.draft); await db.saveProfile(S.profile); toast('Imagem de avatar salva!'); }; img.src = rd.result; };
    rd.readAsDataURL(e.target.files[0]); return;
  }
  if (e.target.matches('[data-wphoto]') && e.target.files.length) { uploadPhotos(e.target.dataset.wphoto, [...e.target.files]); return; }
  if (e.target.matches('[data-health]') && e.target.files[0]) { importHealth(e.target.files[0]).catch((err) => { S.importing = ''; toast('Não consegui ler o arquivo: ' + (err.message || err)); }); return; }
  if (!e.target.matches('[data-photo]') || !e.target.files[0]) return;
  const rd = new FileReader(); rd.onload = () => { const img = new Image(); img.onload = () => {
    const sc = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * sc; c.height = img.height * sc;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); S.photo = c.toDataURL('image/jpeg', 0.85); S.cat = 'pele';
    const small = new Image(); small.onload = async () => {
      S.photoImg = small; S.pick = 'skin';
      const ac = autoColors(small);
      if (ac && S.draft) { if (ac.skin) S.draft.skinHex = ac.skin; if (ac.hair) S.draft.hairHex = ac.hair; S.profile.avatar = withExtras(S.draft); await db.saveProfile(S.profile); toast('Pronto! Peguei sua cor de pele e de cabelo da foto.'); }
      else toast('Não achei o rosto direitinho. Toque na sua pele e depois no cabelo na foto.');
    }; small.src = S.photo; }; img.src = rd.result; };
  rd.readAsDataURL(e.target.files[0]);
});

document.addEventListener('input', (e) => {
  if (e.target.dataset && e.target.dataset.dk && S.dietEdit) { S.dietEdit[e.target.dataset.dk] = e.target.value; return; }
  if (e.target.matches('[data-pace]') && S.planEdit) { S.planEdit.pace5k = e.target.value; return; }
  const ck = e.target.dataset && e.target.dataset.color;
  if (ck && S.draft) { S.draft[ck] = e.target.value; const st = document.getElementById('stage'); if (st) st.firstElementChild.outerHTML = stage(); return; }
  const k = e.target.dataset && e.target.dataset.body; if (!k || !S.draft) return;
  S.draft.body = { ...S.draft.body, [k]: Number(e.target.value) };
  const st = document.getElementById('stage'); if (st) st.firstElementChild.outerHTML = stage();
});

document.addEventListener('submit', async (e) => {
  const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault();
  const fd = Object.fromEntries(new FormData(f));
  try {
    if (f.dataset.form === 'login') {
      const r = await db.signIn((fd.email || '').trim(), fd.name.trim(), fd.password);
      if (!r.ok) { S.msg = 'Não deu certo: ' + r.error; render(); return; }
      if (r.local) { await boot(); return; }
      S.msg = ''; await boot(); return;
    }
    if (f.dataset.form === 'workout') {
      const dur = Number(fd.duration), xp = 40 + S.rpe * 8 + Math.min(60, Math.round(dur / 2));
      const note = [fd.note, fd.sets ? fd.sets + ' séries' : ''].filter(Boolean).join(' · ');
      await db.addWorkout(S.user, { kind: S.kind, duration_min: dur, distance_km: fd.distance ? Number(fd.distance) : null, rpe: S.rpe, note: note || null, xp });
      S.prefill = null; await gainXp(xp); await refresh(); toast(`Treino salvo! +${xp} XP`); return;
    }
    if (f.dataset.form === 'wedit') {
      const id = S.workouts.find((x) => String(x.id) === f.dataset.v).id;
      const patch = { title: (fd.title || '').trim() || null, rpe: Math.min(10, Math.max(1, Number(fd.rpe) || 6)) };
      if ('note' in fd) patch.note = fd.note.trim() || null;
      await db.updateWorkout(S.user, id, patch); S.editW = null; await refresh(); toast('Treino atualizado!'); return;
    }
    if (f.dataset.form === 'exam') {
      if (S.examType === 'bio') {
        const rows = BIO.map(([n, u], i) => ({ n, u, v: fd['b' + i] })).filter((x) => x.v !== '');
        if (!rows.length) { toast('Preencha pelo menos um valor.'); return; }
        for (const x of rows) await db.addExam(S.user, { kind: 'bio', name: x.n, value: Number(x.v), unit: x.u, taken_on: fd.date });
      } else {
        const b = BLOOD.find((x) => x[0] === fd.name);
        await db.addExam(S.user, { kind: 'blood', name: fd.name, value: Number(fd.value), unit: b[1], taken_on: fd.date });
      }
      await gainXp(20); await refresh(); toast('Resultado salvo! +20 XP'); return;
    }
  } catch (err) { toast('Erro ao salvar: ' + (err.message || err)); }
});

async function boot() {
  S.loading = true; render();
  try {
    await db.init();
    if (!boot.sub) { boot.sub = true; db.onAuthChange((ev) => { if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT') boot(); }); }
    S.user = await db.currentUser();
    if (S.user) { S.profile = await db.loadProfile(S.user); if (await db.migrateLocal(S.user, S.profile)) S.msg = 'Trouxe seus treinos do modo de teste!'; S.profile.avatar = { ...DEFAULT_AVATAR, ...(S.profile.avatar || {}), brand: S.profile.brand || 0 }; applyAccent(); await refresh(); S.plan = await db.loadPlan(S.user).catch(() => null); S.diet = await db.loadDiet(S.user).catch(() => null); }
  } catch (err) { S.msg = 'Não consegui conectar: ' + (err.message || err); }
  S.loading = false; render(); if (S.user && S.msg) toast(S.msg);
  if (S.user && db.online && STRAVA_CLIENT_ID) {
    const qs = new URLSearchParams(location.search);
    if (qs.get('code') && (qs.get('scope') || '').includes('activity')) { history.replaceState(null, '', location.pathname); S.tab = 'treino'; stravaRun('connect', { code: qs.get('code') }); }
    else if (qs.get('error')) { history.replaceState(null, '', location.pathname); toast('Conexão com o Strava cancelada.'); }
    else db.strava('status').then((r) => { S.strava = r; if (r && r.connected && (!r.last_sync || Date.now() / 1000 - r.last_sync > 3600)) stravaRun('sync', {}, true); else render(); }).catch((e) => { S.stravaErr = String(e.message || e); render(); });
  }
}
boot();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
