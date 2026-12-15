// Gerador do "Monte sua dieta". Orientação geral, não substitui nutricionista.
// Guardamos só as escolhas + semente; o cardápio é gerado de novo igualzinho.

export const DIET_GOALS = [['emagrecer', 'Emagrecer'], ['manter', 'Manter e definir'], ['massa', 'Ganhar massa'], ['performance', 'Performance (Hyrox/corrida)']];
export const RESTR = [['veg', 'Vegetariana'], ['vegana', 'Vegana'], ['lactose', 'Sem lactose'], ['gluten', 'Sem glúten'], ['peixe', 'Sem peixe'], ['ovo', 'Sem ovo'], ['amendoim', 'Sem amendoim e castanhas'], ['carne', 'Sem carne vermelha']];
export const MEALS_N = [3, 4, 5, 6];
export const DEFAULT_DIET = { sex: 'F', age: 30, kg: '', cm: '', fat: '', goal: 'manter', restr: [], avoid: '', meals: 5, trainTime: 'tarde', seed: 1 };

// alimentos: [nome, proteína, carbo, gordura] por 100 g (ou por unidade, se unit)
const F = {
  frango: ['Peito de frango grelhado', 31, 0, 3.6], patinho: ['Patinho moído refogado', 26, 0, 10], tilapia: ['Tilápia grelhada', 26, 0, 2.7, { peixe: 1 }],
  atum: ['Atum em lata (água)', 26, 0, 1, { peixe: 1 }], salmao: ['Salmão assado', 23, 0, 12, { peixe: 1 }], ovo: ['Ovo', 6.3, 0.4, 5, { unit: 'un' }],
  claras: ['Claras', 11, 0.7, 0.2], tofu: ['Tofu firme', 12, 2, 7, { veg: 1 }], lentilha: ['Lentilha cozida', 9, 20, 0.4, { veg: 1 }],
  grao: ['Grão-de-bico cozido', 9, 27, 2.6, { veg: 1 }], whey: ['Whey protein (dose 30 g)', 24, 3, 1.5, { unit: 'dose', lactose: 1 }],
  wheyveg: ['Proteína vegetal (dose 30 g)', 22, 2, 2, { unit: 'dose', veg: 1 }], iogurte: ['Iogurte natural', 4, 5, 3, { lactose: 1 }],
  iogurtezero: ['Iogurte sem lactose', 4, 5, 3], cottage: ['Queijo cottage', 11, 3, 4, { lactose: 1 }],
  arroz: ['Arroz cozido', 2.5, 28, 0.3], integral: ['Arroz integral cozido', 2.6, 26, 1], batata: ['Batata-doce cozida', 1.4, 18, 0.1],
  mandioca: ['Mandioca cozida', 0.6, 30, 0.3], macarrao: ['Macarrão cozido', 5.8, 31, 0.9, { gluten: 1 }], feijao: ['Feijão cozido', 4.8, 14, 0.5],
  pao: ['Pão integral (fatia)', 3.3, 12, 1, { unit: 'fatia', gluten: 1 }], tapioca: ['Goma de tapioca', 0, 54, 0], aveia: ['Aveia em flocos', 14, 58, 7, { gluten: 1 }],
  cuscuz: ['Cuscuz de milho', 2.2, 25, 0.7], banana: ['Banana', 1.3, 23, 0.3, { unit: 'un', g: 90 }], fruta: ['Fruta da estação', 0.8, 13, 0.2, { unit: 'porção', g: 120 }],
  azeite: ['Azeite', 0, 0, 100, { unit: 'colher (chá)', g: 5 }], abacate: ['Abacate', 2, 9, 15], amendoim: ['Pasta de amendoim', 25, 20, 50, { unit: 'colher (sopa)', g: 15 }],
  castanha: ['Castanhas', 15, 20, 60], salada: ['Salada e legumes à vontade', 0, 0, 0, { free: 1 }],
};

// modelos de refeição: proteína principal, carbo principal, extras fixos [chave, quantidade]
const MEAL_T = {
  cafe: [
    { p: 'ovo', c: 'pao', x: [['fruta', 1]] }, { p: 'ovo', c: 'tapioca', x: [['fruta', 1]] },
    { p: 'whey', c: 'aveia', x: [['iogurte', 150], ['fruta', 1]] }, { p: 'tofu', c: 'pao', x: [['fruta', 1]] }, { p: 'ovo', c: 'cuscuz', x: [['fruta', 1]] },
  ],
  lanche: [
    { p: 'iogurte', c: 'aveia', x: [['fruta', 1]] }, { p: 'whey', c: 'banana', x: [['amendoim', 1]] }, { p: 'ovo', c: 'pao', x: [] },
    { p: 'cottage', c: 'tapioca', x: [] }, { p: 'wheyveg', c: 'fruta', x: [['castanha', 15]] },
  ],
  pre: [{ p: 'whey', c: 'banana', x: [] }, { p: 'iogurte', c: 'aveia', x: [['banana', 1]] }, { p: 'ovo', c: 'tapioca', x: [] }],
  pos: [{ p: 'whey', c: 'banana', x: [] }, { p: 'wheyveg', c: 'fruta', x: [] }, { p: 'iogurte', c: 'fruta', x: [['aveia', 20]] }],
  prato: [
    { p: 'frango', c: 'arroz', x: [['feijao', 100], ['salada', 0], ['azeite', 1]] }, { p: 'patinho', c: 'batata', x: [['salada', 0], ['azeite', 1]] },
    { p: 'tilapia', c: 'integral', x: [['feijao', 80], ['salada', 0], ['azeite', 1]] }, { p: 'frango', c: 'mandioca', x: [['salada', 0], ['azeite', 1]] },
    { p: 'salmao', c: 'batata', x: [['salada', 0]] }, { p: 'patinho', c: 'macarrao', x: [['salada', 0], ['azeite', 1]] },
    { p: 'tofu', c: 'integral', x: [['lentilha', 100], ['salada', 0], ['azeite', 1]] }, { p: 'grao', c: 'arroz', x: [['ovo', 2], ['salada', 0], ['azeite', 1]] },
    { p: 'atum', c: 'integral', x: [['feijao', 80], ['salada', 0], ['azeite', 1]] },
  ],
};

const SLOTS = {
  3: [['Café da manhã', 'cafe', 0.25], ['Almoço', 'prato', 0.4], ['Jantar', 'prato', 0.35]],
  4: [['Café da manhã', 'cafe', 0.22], ['Almoço', 'prato', 0.33], ['Lanche', 'lanche', 0.17], ['Jantar', 'prato', 0.28]],
  5: [['Café da manhã', 'cafe', 0.2], ['Almoço', 'prato', 0.3], ['Lanche (pré-treino)', 'pre', 0.13], ['Pós-treino', 'pos', 0.12], ['Jantar', 'prato', 0.25]],
  6: [['Café da manhã', 'cafe', 0.18], ['Lanche da manhã', 'lanche', 0.1], ['Almoço', 'prato', 0.27], ['Lanche (pré-treino)', 'pre', 0.12], ['Pós-treino', 'pos', 0.1], ['Jantar', 'prato', 0.23]],
};

function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// troca por versões permitidas
const norm = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function allowed(key, r) {
  const t = F[key][4] || {};
  if (r.avoid && r.avoid.some((w) => norm(F[key][0]).includes(w))) return false;
  if (r.has('vegana') && ['ovo', 'claras', 'whey', 'iogurte', 'iogurtezero', 'cottage', 'frango', 'patinho', 'tilapia', 'atum', 'salmao'].includes(key)) return false;
  if (r.has('ovo') && ['ovo', 'claras'].includes(key)) return false;
  if (r.has('amendoim') && ['amendoim', 'castanha'].includes(key)) return false;
  if (r.has('carne') && key === 'patinho') return false;
  if (r.has('veg') && ['frango', 'patinho', 'tilapia', 'atum', 'salmao'].includes(key)) return false;
  if (r.has('peixe') && t.peixe) return false;
  if (r.has('gluten') && t.gluten) return false;
  return true;
}
function swap(key, r) {
  if (r.has('vegana')) { if (key === 'whey') return 'wheyveg'; if (key === 'iogurte' || key === 'cottage') return 'wheyveg'; if (key === 'ovo') return 'tofu'; }
  if (r.has('ovo') && key === 'ovo') return r.has('veg') ? 'tofu' : 'frango';
  if (r.has('amendoim') && (key === 'amendoim' || key === 'castanha')) return 'abacate';
  if (r.has('lactose')) { if (key === 'whey') return r.has('veg') ? 'wheyveg' : 'wheyveg'; if (key === 'iogurte') return 'iogurtezero'; if (key === 'cottage') return 'ovo'; }
  if (r.has('gluten')) { if (key === 'pao') return 'tapioca'; if (key === 'aveia') return 'cuscuz'; if (key === 'macarrao') return 'arroz'; }
  return key;
}

export function targets(d, sessionsPerWeek) {
  const kg = Number(d.kg), cm = Number(d.cm), age = Number(d.age) || 30, fat = Number(d.fat);
  if (!kg || !cm) return null;
  const bmr = fat > 3 && fat < 60 ? 370 + 21.6 * kg * (1 - fat / 100) : 10 * kg + 6.25 * cm - 5 * age + (d.sex === 'M' ? 5 : -161);
  const n = sessionsPerWeek;
  const act = n <= 1 ? 1.3 : n <= 3 ? 1.45 : n <= 5 ? 1.55 : n <= 8 ? 1.65 : n <= 10 ? 1.75 : 1.85;
  const adj = { emagrecer: 0.82, manter: 1, massa: 1.1, performance: 1.05 }[d.goal] || 1;
  const base = bmr * act * adj;
  const prot = { emagrecer: 2.0, manter: 1.8, massa: 1.9, performance: 1.7 }[d.goal] * kg;
  const mk = (kcal) => { const fatg = Math.max(0.8 * kg, (kcal * 0.25) / 9); const carb = Math.max(80, (kcal - prot * 4 - fatg * 9) / 4); return { kcal: Math.round(prot * 4 + fatg * 9 + carb * 4), p: Math.round(prot), c: Math.round(carb), f: Math.round(fatg) }; };
  const water = Math.round((kg * 35 + 600) / 100) / 10;
  return { train: mk(base * 1.06), rest: mk(base * 0.9), water, bmr: Math.round(bmr) };
}

const PL = { un: 'un', 'porção': 'porções', fatia: 'fatias', dose: 'doses' };
const unitTxt = (u, unit) => `${u} ${u > 1 ? PL[unit] || unit.replace(/^(\S+)/, '$1s') : unit}`;
const round = (v, step) => Math.max(step, Math.round(v / step) * step);
function portion(key, grams) {
  const [name, p, c, f, t = {}] = F[key];
  if (t.free) return { key, name, qty: '', p: 0, c: 0, f: 0 };
  if (t.unit) {
    const per = t.g || (key === 'ovo' ? 100 : key === 'pao' || key === 'whey' || key === 'wheyveg' ? 100 : 100);
    // nas unidades, "grams" já é a quantidade de unidades
    const u = Math.max(1, Math.round(grams));
    const mul = t.g ? (u * t.g) / 100 : u;
    return { key, name, qty: unitTxt(u, t.unit), p: p * mul, c: c * mul, f: f * mul, units: u, per };
  }
  const g = round(grams, 10);
  return { key, name, qty: `${g} g`, p: (p * g) / 100, c: (c * g) / 100, f: (f * g) / 100, grams: g };
}
// quantidade (g ou unidades) pra entregar "need" do macro "m" (1=p,2=c)
function amountFor(key, need, m) {
  const t = F[key][4] || {}, per100 = F[key][m];
  if (per100 <= 0) return t.unit ? 1 : 50;
  if (t.unit) { const unitVal = t.g ? (per100 * t.g) / 100 : per100; return Math.min(key === 'ovo' ? 4 : 3, Math.max(1, Math.round(need / unitVal))); }
  return Math.min(['iogurte', 'iogurtezero'].includes(key) ? 200 : key === 'cottage' ? 150 : key === 'aveia' ? 80 : ['grao', 'lentilha'].includes(key) ? 220 : key === 'tofu' ? 250 : 400, Math.max(20, (need / per100) * 100));
}

export function generateDiet(d, tg, dayType) {
  const r = new Set(d.restr); r.avoid = (d.avoid || '').split(/[,;]/).map((w) => norm(w.trim())).filter((w) => w.length > 2);
  const rand = rng(d.seed * 104729 + (dayType === 'rest' ? 7 : 3));
  const T = tg[dayType];
  let slots = SLOTS[d.meals] || SLOTS[5];
  if (dayType === 'rest') slots = slots.map(([n, k, s]) => [n.replace(' (pré-treino)', '').replace('Pós-treino', 'Lanche da tarde'), k === 'pre' || k === 'pos' ? 'lanche' : k, s]);
  const used = new Set();
  const meals = slots.map(([name, kind, share]) => {
    let opts = MEAL_T[kind].map((m) => ({ ...m, p: swap(m.p, r), c: swap(m.c, r), x: m.x.map(([k, q]) => { const k2 = swap(k, r), u1 = !!(F[k][4] || {}).unit, u2 = !!(F[k2][4] || {}).unit; return [k2, u1 && !u2 ? q * 50 : !u1 && u2 ? 1 : q]; }) }))
      .filter((m) => allowed(m.p, r) && allowed(m.c, r) && m.x.every(([k]) => allowed(k, r)));
    if (!opts.length) opts.push({ p: r.has('vegana') || r.has('veg') ? 'tofu' : 'frango', c: allowed('arroz', r) ? 'arroz' : 'batata', x: [['salada', 0]] });
    const pick = opts.map((m) => ({ m, s: rand() + (used.has(m.p + m.c) ? 1 : 0) + (!r.has('veg') && !r.has('vegana') && (F[m.p][4] || {}).veg ? 0.8 : 0) })).sort((a, b) => a.s - b.s)[0].m;
    used.add(pick.p + pick.c);
    const tp = T.p * share, tc = T.c * share, tf = T.f * share;
    const extras = pick.x.map(([k, q]) => portion(k, q));
    const ep = extras.reduce((a, x) => a + x.p, 0), ec = extras.reduce((a, x) => a + x.c, 0), ef = extras.reduce((a, x) => a + x.f, 0);
    const C = portion(pick.c, amountFor(pick.c, Math.max(10, tc - ec), 2));
    let pa = amountFor(pick.p, Math.max(5, tp - ep - C.p), 1);
    if (kind === 'prato' && !(F[pick.p][4] || {}).unit) pa = Math.max(pa, 100);
    const P = portion(pick.p, pa);
    const items = [P, C, ...extras];
    const fat = items.reduce((a, x) => a + x.f, 0);
    if (kind === 'prato' && tf - fat > 6 && !items.some((x) => x.key === 'azeite')) items.push(portion('azeite', Math.min(3, Math.round((tf - fat) / 5))));
    const tot = items.reduce((a, x) => ({ p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }), { p: 0, c: 0, f: 0 });
    return { name, items, p: Math.round(tot.p), c: Math.round(tot.c), f: Math.round(tot.f), kcal: Math.round(tot.p * 4 + tot.c * 4 + tot.f * 9) };
  });
  // ajuste fino: se passou das calorias, tira um pouco do carboidrato principal de cada refeição
  const sum = () => meals.reduce((a, m) => ({ p: a.p + m.p, c: a.c + m.c, f: a.f + m.f, kcal: a.kcal + m.kcal }), { p: 0, c: 0, f: 0, kcal: 0 });
  const excess = sum().kcal - T.kcal;
  if (excess > 60) {
    const cs = meals.map((m) => m.items[1] && m.items[1].grams ? m.items[1] : null);
    const ck = cs.reduce((a, c) => a + (c ? c.c * 4 + c.f * 9 + c.p * 4 : 0), 0);
    meals.forEach((m, i) => {
      const c = cs[i]; if (!c) return;
      const kc = c.c * 4 + c.f * 9 + c.p * 4, perG = kc / c.grams, cut = (excess * kc) / ck;
      m.items[1] = portion(c.key, Math.max(30, c.grams - cut / perG));
      const t2 = m.items.reduce((a, x) => ({ p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }), { p: 0, c: 0, f: 0 });
      Object.assign(m, { p: Math.round(t2.p), c: Math.round(t2.c), f: Math.round(t2.f), kcal: Math.round(t2.p * 4 + t2.c * 4 + t2.f * 9) });
    });
  }
  return { meals, total: sum() };
}

// lista de compras da semana (aproximada): treino × dias de treino + descanso × dias de descanso
export function shopping(d, tg, trainDays) {
  const acc = {};
  const add = (day, times) => { for (const m of day.meals) for (const it of m.items) { if (!it.qty) continue; const a = (acc[it.key] = acc[it.key] || { name: it.name, g: 0, u: 0, unit: (F[it.key][4] || {}).unit }); if (it.units) a.u += it.units * times; else a.g += it.grams * times; } };
  add(generateDiet(d, tg, 'train'), trainDays); add(generateDiet(d, tg, 'rest'), 7 - trainDays);
  return Object.values(acc).filter((a) => a.g > 0 || a.u > 0).map((a) => ({ name: a.name, qty: a.unit ? unitTxt(a.u, a.unit) : a.g >= 1000 ? `${Math.round(a.g / 100) / 10} kg` : `${a.g} g` }));
}
