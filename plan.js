// Gerador do "Monte seu treino": recebe as escolhas da pessoa e monta a semana.
// Guardamos só as escolhas + uma semente; o plano é sempre gerado de novo igualzinho.

export const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
export const MODS = [['musc', 'Musculação'], ['run', 'Corrida'], ['hyrox', 'Hyrox (aula)']];
export const GOALS = [
  ['emagrecer', 'Emagrecer'], ['massa', 'Ganhar massa'], ['gluteo', 'Glúteo'], ['quad', 'Pernas / quadríceps'],
  ['posterior', 'Posterior de coxa'], ['superior', 'Braços e ombros'], ['costas', 'Costas'], ['core', 'Abdômen / core'],
  ['pace', 'Correr mais rápido'], ['hyroxprep', 'Performance no Hyrox'],
];
export const LEVELS = ['Iniciante', 'Intermediário', 'Avançado'];
export const RUN_GOALS = [['saude', 'Condicionamento'], ['5k', '5 km'], ['10k', '10 km'], ['21k', '21 km']];

export const DEFAULT_PLAN = {
  goals: [], level: 1, dur: 60, runGoal: '5k', pace5k: '', seed: 1,
  days: [['musc'], ['musc', 'run'], ['musc'], ['musc', 'run'], ['musc'], ['hyrox'], ['hyrox']],
};

// ---------- exercícios ----------
// [nome, principal?] — os principais vêm primeiro e são mais pesados.
const EX = {
  quad: [['Agachamento livre', 1], ['Leg press 45°', 1], ['Hack machine', 1], ['Agachamento búlgaro', 0], ['Cadeira extensora', 0], ['Passada com halteres', 0], ['Agachamento goblet', 0], ['Step-up no banco', 0]],
  glute: [['Elevação pélvica (hip thrust)', 1], ['Levantamento terra sumô', 1], ['Stiff com barra', 1], ['Búlgaro com tronco inclinado', 0], ['Abdução na máquina', 0], ['Glúteo na polia (coice)', 0], ['Ponte de glúteo unilateral', 0], ['Cadeira flexora', 0]],
  post: [['Stiff com halteres', 1], ['Mesa flexora', 0], ['Cadeira flexora', 0], ['Bom dia com barra', 0], ['Flexora unilateral em pé', 0]],
  push: [['Supino reto com halteres', 1], ['Desenvolvimento com halteres', 1], ['Supino inclinado', 0], ['Elevação lateral', 0], ['Tríceps na polia', 0], ['Flexão de braço', 0], ['Tríceps francês', 0], ['Crucifixo na máquina', 0]],
  pull: [['Puxada frontal', 1], ['Remada curvada', 1], ['Remada baixa', 0], ['Barra fixa (pode ser assistida)', 0], ['Face pull', 0], ['Rosca direta', 0], ['Rosca martelo', 0], ['Pulldown braço estendido', 0]],
  arms: [['Elevação lateral', 0], ['Desenvolvimento Arnold', 1], ['Rosca alternada', 0], ['Tríceps corda', 0], ['Elevação frontal', 0], ['Rosca martelo', 0]],
  core: [['Prancha', 0], ['Dead bug', 0], ['Pallof press', 0], ['Abdominal infra', 0], ['Prancha lateral', 0], ['Farmer carry (caminhada com peso)', 0]],
};

// Sessões possíveis de musculação: grupos e quantos exercícios de cada.
const SESS = {
  full: { name: 'Corpo inteiro', mix: [['quad', 1], ['glute', 1], ['push', 1], ['pull', 1], ['core', 1], ['post', 1]], legs: true },
  lower: { name: 'Inferiores completo', mix: [['quad', 2], ['glute', 2], ['post', 1], ['core', 1]], legs: true },
  upper: { name: 'Superiores', mix: [['push', 2], ['pull', 2], ['arms', 1], ['core', 1]] },
  quad: { name: 'Pernas · foco quadríceps', mix: [['quad', 4], ['glute', 1], ['core', 1]], legs: true },
  glute: { name: 'Glúteo e posterior', mix: [['glute', 4], ['post', 1], ['core', 1]], legs: true },
  push: { name: 'Peito, ombro e tríceps', mix: [['push', 4], ['arms', 1], ['core', 1]] },
  pull: { name: 'Costas e bíceps', mix: [['pull', 5], ['core', 1]] },
  shoulders: { name: 'Ombros, braços e core', mix: [['arms', 4], ['push', 1], ['core', 2]] },
};

function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function splitFor(n, g) {
  const legFocus = g.has('gluteo') || g.has('quad') || g.has('posterior');
  if (n <= 1) return ['full'];
  if (n === 2) return ['lower', 'upper'];
  if (n === 3) return legFocus ? [g.has('quad') ? 'quad' : 'lower', 'upper', 'glute'] : ['lower', 'upper', 'full'];
  if (n === 4) return ['quad', 'push', 'glute', 'pull'];
  if (n === 5) return ['quad', 'push', 'glute', 'pull', g.has('gluteo') ? 'glute' : g.has('quad') ? 'quad' : g.has('superior') ? 'shoulders' : 'lower'];
  return ['quad', 'push', 'glute', 'pull', g.has('gluteo') ? 'glute' : 'lower', 'shoulders'].slice(0, n);
}

function prescription(p, main) {
  const g = new Set(p.goals);
  if (g.has('massa')) return main ? ['4', '6–8', '2 min'] : ['3', '10–12', '75 s'];
  if (g.has('emagrecer')) return main ? ['3', '10–12', '60 s'] : ['3', '12–15', '45 s'];
  return main ? ['4', '8–10', '90 s'] : ['3', '12', '60 s'];
}

function buildSession(key, p, rand, used) {
  const s = SESS[key], g = new Set(p.goals);
  const count = p.dur <= 45 ? 5 : p.dur >= 75 ? 7 : 6;
  const out = [];
  for (const [grp, k] of s.mix) {
    const pool = EX[grp].filter(([n]) => !out.some((e) => e.name === n));
    // principais primeiro; entre os iguais, sorteia (e evita repetir o que já saiu na semana)
    const sorted = pool.map((e) => ({ e, r: rand() + (e[1] ? -1 : 0) + (used.has(e[0]) ? 0.6 : 0) })).sort((a, b) => a.r - b.r).map((x) => x.e);
    for (const [name, main] of sorted.slice(0, k)) out.push({ name, main: !!main });
  }
  const list = out.slice(0, count).map((e) => {
    used.add(e.name);
    let [sets, reps, rest] = prescription(p, e.main);
    if (p.level === 0) { sets = String(Math.max(2, Number(sets) - 1)); }
    if (/Prancha/.test(e.name)) reps = p.level === 0 ? '30 s' : '45 s';
    if (/Farmer/.test(e.name)) reps = '40 m';
    return { ...e, sets, reps, rest };
  });
  const extra = g.has('emagrecer') || g.has('hyroxprep')
    ? (g.has('hyroxprep') ? 'Finalizador Hyrox: 3 rodadas de 250 m remo + 10 wall balls + 20 m sled ou farmer carry.' : 'Finalizador: 3 rodadas de 12 kettlebell swing + 8 burpees + 30 s corda.')
    : null;
  const tip = p.level === 0 ? 'Carga que deixe 2–3 repetições "sobrando". Foque na técnica.' : p.level === 2 ? 'Nos principais, última série até perto da falha. Anote as cargas.' : 'Carga que deixe 1–2 repetições sobrando. Suba a carga quando fechar todas as reps.';
  return { kind: 'Musculação', title: s.name, legs: !!s.legs, minutes: p.dur, items: list, extra, tip };
}

// ---------- corrida ----------
const parsePace = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec((t || '').trim()); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
const fmtPace = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}/km`;
function runZones(p) {
  const total = parsePace(p.pace5k); // tempo dos 5 km em mm:ss
  if (!total) return null;
  const k5 = total / 5;
  return { easy: fmtPace(k5 * 1.25) + '–' + fmtPace(k5 * 1.32), tempo: fmtPace(k5 * 1.07), int: fmtPace(k5 * 0.97), long: fmtPace(k5 * 1.3) };
}

function buildRuns(n, p) {
  const g = new Set(p.goals), z = runZones(p), lv = p.level;
  const base = { saude: 4, '5k': 5, '10k': 7, '21k': 9 }[p.runGoal] + lv * 1.5;
  const pace = (k, rpe) => (z ? `${z[k]} (RPE ${rpe})` : `RPE ${rpe}`);
  const W = 'Aquecimento: 10 min leve + 4 educativos (skipping, anfersen).';
  const C = 'Desaquecimento: 5–10 min caminhando/trote.';
  const S = {
    int: { title: 'Intervalado', km: null, main: lv === 0 ? `6× 1 min forte / 2 min trote — forte em ${pace('int', 8)}` : lv === 1 ? `6× 800 m em ${pace('int', 8)} com 2 min trote` : `8× 800 m em ${pace('int', 8)} com 90 s trote`, why: 'Deixa você mais rápido e melhora o fôlego.' },
    tempo: { title: 'Ritmo (tempo run)', km: null, main: lv === 0 ? `3× 6 min em ${pace('tempo', 7)} com 2 min leve` : `${lv === 1 ? 20 : 30} min contínuos em ${pace('tempo', 7)}`, why: 'Ensina o corpo a segurar um ritmo forte por mais tempo.' },
    easy: { title: 'Rodagem leve', km: Math.round(base * 0.8), main: `${Math.round(base * 0.8)} km em ${pace('easy', 4)} — dá pra conversar`, why: g.has('emagrecer') ? 'Zona 2: queima gordura e recupera.' : 'Constrói base aeróbica sem cansar demais.' },
    long: { title: 'Longão', km: Math.round(base * 1.4), main: `${Math.round(base * 1.4)} km em ${pace('long', 5)}`, why: 'A corrida mais longa da semana. Aumente ~1 km por semana.' },
    fartlek: { title: 'Fartlek', km: Math.round(base), main: `${Math.round(base)} km alternando 1 min forte (${pace('int', 8)}) e 2 min leve`, why: 'Mistura velocidade e base num treino só.' },
  };
  let order;
  if (n <= 1) order = ['fartlek'];
  else if (n === 2) order = g.has('emagrecer') && !g.has('pace') ? ['int', 'easy'] : ['int', 'tempo'];
  else if (n === 3) order = ['int', 'easy', 'long'];
  else order = ['int', 'easy', 'tempo', 'long', 'easy', 'easy', 'easy'].slice(0, n);
  return order.map((k) => {
    const s = S[k];
    return { kind: 'Corrida', title: s.title, minutes: s.km ? Math.round(s.km * 6.5) : 45, items: [{ name: W }, { name: s.main, main: true }, { name: C }], tip: s.why };
  });
}

// ---------- semana ----------
export function generate(p) {
  const rand = rng(p.seed * 7919 + 13);
  const g = new Set(p.goals);
  const week = DAYS.map((d, i) => ({ day: d, i, sessions: [] }));
  const has = (i, m) => (p.days[i] || []).includes(m);

  // musculação: pernas nos dias sem corrida e que não vêm antes de corrida/Hyrox, se der.
  const mDays = week.filter((w) => has(w.i, 'musc')).map((w) => w.i);
  const keys = splitFor(mDays.length, g);
  const legKeys = keys.filter((k) => SESS[k].legs), upKeys = keys.filter((k) => !SESS[k].legs);
  const hard = (i) => has(i, 'run') || has(i, 'hyrox');
  const score = (i) => (has(i, 'run') ? 3 : 0) + (hard((i + 1) % 7) ? 1 : 0); // menor = melhor pra perna
  const byLeg = [...mDays].sort((a, b) => score(a) - score(b) || a - b);
  const assign = {};
  byLeg.slice(0, legKeys.length).forEach((d) => { assign[d] = 'L'; });
  // distribui na ordem da semana alternando o que sobrou
  let li = 0, ui = 0; const used = new Set();
  for (const d of mDays) {
    const k = assign[d] === 'L' ? legKeys[li++] : upKeys[ui++];
    week[d].sessions.push(buildSession(k, p, rand, used));
  }

  // corrida
  const rDays = week.filter((w) => has(w.i, 'run')).map((w) => w.i);
  const runs = buildRuns(rDays.length, p);
  // longão no dia mais livre (sem musculação de perna), intervalado no primeiro
  rDays.forEach((d, idx) => week[d].sessions.push(runs[idx]));

  // Hyrox (aula)
  for (const w of week) if (has(w.i, 'hyrox')) w.sessions.push({ kind: 'Hyrox', title: 'Aula de Hyrox', minutes: 60, items: [], tip: 'Aula do box: só registrar depois com o esforço (RPE). Hidrate bem e coma carboidrato antes.' });

  for (const w of week) {
    if (!w.sessions.length) w.rest = true;
    const legs = w.sessions.some((s) => s.legs), run = w.sessions.some((s) => s.kind === 'Corrida');
    if (legs && run) w.note = 'Dia de perna + corrida: corra primeiro ou separe por algumas horas.';
    else if (w.sessions.length > 1) w.note = 'Dia duplo: se der, separe os treinos por algumas horas.';
  }
  return week;
}
