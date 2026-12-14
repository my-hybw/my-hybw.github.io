// Gerador do avatar em SVG (corpo inteiro, medidas editáveis)
const LIME = '#C6F432', ORANGE = '#FF9A62';
export const SKINS = [['Clara', '#F6D2B8'], ['Clara dourada', '#EDB892'], ['Morena', '#D39A72'], ['Morena escura', '#B47A52'], ['Negra', '#8A5636'], ['Negra retinta', '#5E3A24']];
export const HAIRS = [['Preto', '#231C19'], ['Castanho', '#6B3F23'], ['Mel', '#B07A3E'], ['Loiro', '#E0B657'], ['Ruivo', '#B5502B'], ['Rosa', '#F28DB2']];
export const HAIR_STYLES = [
  { name: 'Ondulado longo', back: 'M52 92 C40 36 160 36 148 92 C158 128 164 176 154 214 C146 204 134 210 126 198 C124 180 122 160 120 150 L80 150 C78 160 76 180 74 198 C66 210 54 204 46 214 C36 176 42 128 52 92 Z', front: 'M54 102 C44 12 156 12 146 102 C144 80 132 62 106 58 C92 70 72 78 54 102 Z', shine: 'M70 70 Q84 54 104 56 M132 120 Q142 160 148 196' },
  { name: 'Rabo de cavalo', back: 'M122 50 C178 42 186 128 156 180 C168 126 154 92 124 78 Z', front: 'M56 94 C52 12 148 12 144 94 C136 64 118 52 100 52 C82 52 64 64 56 94 Z', shine: 'M72 64 Q90 48 112 52 M152 100 Q162 130 158 162' },
  { name: 'Chanel', back: 'M50 92 C40 36 160 36 150 92 L153 144 C141 152 129 150 123 140 L77 140 C71 150 59 152 47 144 Z', front: 'M54 104 C46 12 154 12 146 104 C134 80 118 66 90 66 C74 70 62 84 54 104 Z', shine: 'M70 72 Q86 56 106 60 M142 100 L146 134' },
  { name: 'Cacheado', back: 'M100 18 C154 12 184 58 172 108 C182 144 150 156 140 132 L60 132 C50 156 18 144 28 108 C16 58 46 12 100 18 Z', front: 'M56 98 C44 12 156 12 144 98 C138 74 126 62 112 64 C104 56 92 58 86 66 C72 64 60 78 56 98 Z', shine: 'M58 62 Q78 30 110 28 M152 70 Q164 90 162 112' },
  { name: 'Tranças', back: 'M58 92 L50 222 C54 230 66 230 70 222 L76 124 Z M142 92 L150 222 C146 230 134 230 130 222 L124 124 Z', front: 'M54 98 C50 12 150 12 146 98 C140 66 108 50 100 60 C92 50 60 66 54 98 Z', shine: 'M70 70 Q86 54 100 60 M58 140 L56 200 M142 140 L144 200' },
  { name: 'Curto', back: 'M54 92 C46 40 154 40 146 92 L146 104 L54 104 Z', front: 'M56 96 C50 12 150 12 144 96 C140 70 124 58 100 60 C80 58 62 70 56 96 Z', shine: 'M72 62 Q90 46 112 50' }
];
export const OUTFITS = [
  { name: 'Corrida', desc: 'Camiseta dry-fit, short, tênis branco', top: LIME, bot: '#1E2229', shoe: '#F2F4F7', sole: LIME, topEnd: 238, botY: 226, botEnd: 292, sleeve: 46 },
  { name: 'Hyrox', desc: 'Top cropped, legging, tênis de cross', top: ORANGE, bot: '#1E2229', shoe: '#2B2F36', sole: ORANGE, topEnd: 200, botY: 222, botEnd: 352, sleeve: 0 },
  { name: 'Academia', desc: 'Regata, bermuda, tênis reto', top: '#4A5260', bot: '#2F3A4A', shoe: '#F2F4F7', sole: '#4A5260', topEnd: 238, botY: 226, botEnd: 298, sleeve: 0 },
  { name: 'Recovery', desc: 'Camiseta, legging clara, tênis', top: '#5AA9FF', bot: '#C4CAD3', shoe: '#F2F4F7', sole: '#5AA9FF', topEnd: 240, botY: 226, botEnd: 352, sleeve: 56 }
];
// Cores inspiradas em cada marca (sem logos). Mesma ordem da lista de marcas do app.
export const BRAND_STYLES = [
  { name: 'Nike', tops: ['#111111', '#D7F205', '#F2F4F7', '#E4572E'], bot: '#111111', shoe: '#F2F4F7', sole: '#D7F205' },
  { name: 'Adidas', tops: ['#F2F4F7', '#111111', '#1D4ED8', '#9CA3AF'], bot: '#111111', shoe: '#F2F4F7', sole: '#111111' },
  { name: 'Asics', tops: ['#1E3A8A', '#F2F4F7', '#0EA5E9', '#F97316'], bot: '#0F172A', shoe: '#F2F4F7', sole: '#0EA5E9' },
  { name: 'Puma', tops: ['#111111', '#F472B6', '#F2F4F7', '#DC2626'], bot: '#111111', shoe: '#F2F4F7', sole: '#F472B6' },
  { name: 'Mizuno', tops: ['#1E40AF', '#F2F4F7', '#111827', '#38BDF8'], bot: '#111827', shoe: '#E5E7EB', sole: '#1E40AF' },
  { name: 'Olympikus', tops: ['#F97316', '#111111', '#F2F4F7', '#16A34A'], bot: '#111111', shoe: '#F2F4F7', sole: '#F97316' }
];
export const EYE_SHAPES = [['Redondos', 9.5, 7, 3.4], ['Amendoados', 7, 6, 3], ['Sonolentos', 5, 4.6, 2.6]];
export const EYE_COLORS = [['Castanho', '#5A3A22'], ['Preto', '#1B1F26'], ['Verde', '#3F7D4E'], ['Azul', '#3F73B0']];
export const BROWS = [['Natural', 'M72 82 Q82 77 92 81 M108 81 Q118 77 128 82'], ['Arqueada', 'M72 84 Q80 73 93 79 M107 79 Q120 73 128 84'], ['Modo foco', 'M72 78 Q84 80 93 85 M107 85 Q116 80 128 78']];
export const MOUTHS = [
  ['Sorriso', { lips: 'M88 121 Q94 118 100 120 Q106 118 112 121 Q106 129 100 129 Q94 129 88 121 Z', line: 'M88 121 Q100 125.5 112 121', shine: 'M96 125.5 Q100 127.5 104 125.5 Q100 126.5 96 125.5 Z', dark: '', teeth: '' }],
  ['Sorrisão', { dark: 'M86 119 Q100 140 114 119 Q100 122 86 119 Z', teeth: 'M89 120.5 Q100 123 111 120.5 L110 124 Q100 127 90 124 Z', lips: '', line: 'M86 119 Q100 140 114 119', shine: '' }],
  ['Focada', { lips: 'M90 123 Q95 120 100 122 Q105 120 110 123 Q105 127 100 127 Q95 127 90 123 Z', line: 'M90 123 Q100 124 110 123', shine: '', dark: '', teeth: '' }]
];
export const BODY_KEYS = [['sh', 'Ombros'], ['wa', 'Cintura'], ['hi', 'Quadril'], ['th', 'Coxas'], ['ar', 'Braços']];
export const PRESETS = [['Magra', { sh: 30, wa: 10, hi: 30, th: 20, ar: 20 }], ['Atlética', { sh: 60, wa: 30, hi: 45, th: 50, ar: 60 }], ['Curvilínea', { sh: 45, wa: 35, hi: 85, th: 75, ar: 45 }], ['Plus', { sh: 70, wa: 85, hi: 95, th: 90, ar: 80 }]];
export const DEFAULT_AVATAR = { brand: 0, brandStyle: true, skin: 2, hair: 1, hairStyle: 0, eyes: 1, eyeColor: 0, brows: 1, mouth: 0, outfit: 0, body: { sh: 45, wa: 30, hi: 55, th: 45, ar: 40 } };

export const shade = (hex, p) => { const n = parseInt(hex.slice(1), 16); const f = (c) => Math.max(0, Math.min(255, Math.round(p < 0 ? c * (1 + p) : c + (255 - c) * p))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join(''); };
const r1 = (n) => Math.round(n * 10) / 10;
let uid = 0;

export function avatarSVG(a, { width = 180, height = 335 } = {}) {
  a = { ...DEFAULT_AVATAR, ...a, body: { ...DEFAULT_AVATAR.body, ...(a && a.body) } };
  const p = 'av' + (++uid) + '_';
  const B = a.body;
  const sh = 28 + B.sh * 0.12, wa = 15 + B.wa * 0.15, hi = 24 + B.hi * 0.16, th = 11 + B.th * 0.09, ar = 6 + B.ar * 0.05;
  const ID = (x) => r1(x), MI = (x) => r1(200 - x);
  const xL = 100 - Math.max(th + 3, hi * 0.52), kw = 6 + th * 0.35, cw = 5 + th * 0.42;
  const leg = (X) => `M${X(100 - hi)} 250 C${X(100 - hi - (th - 12) * 0.4)} 278 ${X(xL - kw - 1)} 298 ${X(xL - kw)} 314 C${X(xL - cw - 1)} 328 ${X(xL - 5.5)} 342 ${X(xL - 5)} 352 L${X(xL + 5)} 352 C${X(xL + 5)} 340 ${X(xL + cw - 1)} 328 ${X(xL + kw - 1)} 314 C${X(xL + kw + (th - 11) * 0.5)} 296 ${X(100)} 286 ${X(100)} 268 Z`;
  const sx = 100 - sh, ex = sx - 7, wx = sx - 9;
  const arm = (X) => `M${X(sx + 6)} 152 C${X(sx - ar - 3)} 154 ${X(ex - ar)} 182 ${X(ex - ar)} 210 C${X(ex - ar * 0.85)} 230 ${X(wx - 4.5)} 244 ${X(wx - 4)} 256 L${X(wx + 4)} 256 C${X(wx + 4)} 242 ${X(ex + ar * 0.85)} 228 ${X(ex + ar)} 210 C${X(ex + ar + 1)} 192 ${X(sx + 8)} 182 ${X(sx + 10)} 172 Z`;
  const torso = `M92 146 L108 146 C${r1(100 + sh - 8)} 147 ${r1(100 + sh)} 151 ${r1(100 + sh)} 164 C${r1(100 + sh - 1)} 186 ${r1(100 + wa + 2)} 196 ${r1(100 + wa)} 212 C${r1(100 + wa)} 228 ${r1(100 + hi)} 236 ${r1(100 + hi)} 252 L${r1(100 + hi - 1)} 268 L${r1(100 - hi + 1)} 268 L${r1(100 - hi)} 252 C${r1(100 - hi)} 236 ${r1(100 - wa)} 228 ${r1(100 - wa)} 212 C${r1(100 - wa - 2)} 196 ${r1(100 - sh + 1)} 186 ${r1(100 - sh)} 164 C${r1(100 - sh)} 151 ${r1(100 - sh + 8)} 147 92 146 Z`;
  const shoe = (X) => `M${X(xL - 6)} 348 L${X(xL + 6)} 348 C${X(xL + 8)} 354 ${X(xL + 8)} 360 ${X(xL + 5)} 361 L${X(xL - 13)} 361 C${X(xL - 19)} 361 ${X(xL - 17)} 352 ${X(xL - 6)} 348 Z`;
  const sole = (X) => `M${X(xL - 17)} 359 L${X(xL + 7)} 359 L${X(xL + 6)} 364 L${X(xL - 15)} 364 Q${X(xL - 18)} 363 ${X(xL - 17)} 359 Z`;
  const of = { ...OUTFITS[a.outfit] };
  const bs = a.brandStyle && BRAND_STYLES[a.brand];
  if (bs) { of.top = bs.tops[a.outfit % bs.tops.length]; of.bot = bs.bot; of.shoe = bs.shoe; of.sole = bs.sole; }
  if (a.topHex) of.top = a.topHex;
  if (a.botHex) of.bot = a.botHex;
  const sk = a.skinHex || SKINS[a.skin][1], hc = a.hairHex || HAIRS[a.hair][1], hs = HAIR_STYLES[a.hairStyle], es = EYE_SHAPES[a.eyes], mo = MOUTHS[a.mouth][1];
  const ly = 98 - es[1], wide = Math.max(hi, sh);
  const eye = EYE_COLORS[a.eyeColor][1];
  const skL = shade(sk, 0.22), skD = shade(sk, -0.2), hL = shade(hc, 0.35), hD = shade(hc, -0.4);
  const lashes = `M69 ${r1(ly - 2)} L72.5 ${r1(ly + 2)} Q82 ${r1(ly - 4)} 92 ${r1(ly + 1.5)} M131 ${r1(ly - 2)} L127.5 ${r1(ly + 2)} Q118 ${r1(ly - 4)} 108 ${r1(ly + 1.5)}`;
  const lids = `M72 ${r1(ly)} Q82 ${r1(ly - 9)} 92 ${r1(ly)} Q82 ${r1(ly - 4)} 72 ${r1(ly)} Z M108 ${r1(ly)} Q118 ${r1(ly - 9)} 128 ${r1(ly)} Q118 ${r1(ly - 4)} 108 ${r1(ly)} Z`;
  const u = (id) => `url(#${p}${id})`;
  return `<svg width="${width}" height="${height}" viewBox="0 0 200 372" role="img" aria-label="Avatar">
<defs>
<radialGradient id="${p}skin" cx="42%" cy="30%" r="80%"><stop offset="0%" stop-color="${skL}"/><stop offset="55%" stop-color="${sk}"/><stop offset="100%" stop-color="${skD}"/></radialGradient>
<linearGradient id="${p}hair" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0%" stop-color="${hL}"/><stop offset="40%" stop-color="${hc}"/><stop offset="100%" stop-color="${hD}"/></linearGradient>
<linearGradient id="${p}top" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${shade(of.top, 0.18)}"/><stop offset="100%" stop-color="${shade(of.top, -0.22)}"/></linearGradient>
<linearGradient id="${p}bot" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${shade(of.bot, 0.12)}"/><stop offset="100%" stop-color="${shade(of.bot, -0.2)}"/></linearGradient>
<linearGradient id="${p}shade" gradientUnits="userSpaceOnUse" x1="${r1(100 - wide - 4)}" y1="0" x2="${r1(100 + wide + 4)}" y2="0"><stop offset="0%" stop-color="#000" stop-opacity="0.28"/><stop offset="22%" stop-color="#000" stop-opacity="0"/><stop offset="62%" stop-color="#FFF" stop-opacity="0.07"/><stop offset="80%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.3"/></linearGradient>
<radialGradient id="${p}iris" cx="50%" cy="60%" r="60%"><stop offset="0%" stop-color="${shade(eye, 0.45)}"/><stop offset="100%" stop-color="${eye}"/></radialGradient>
<clipPath id="${p}body"><path d="${torso}"/><path d="${leg(ID)}"/><path d="${leg(MI)}"/></clipPath>
<clipPath id="${p}arms"><path d="${arm(ID)} ${arm(MI)}"/></clipPath>
</defs>
<ellipse cx="100" cy="364" rx="${r1(wide + 30)}" ry="7" fill="#0B0E12" opacity="0.6"/>
<path d="${hs.back}" fill="${u('hair')}"/>
<path d="${arm(ID)} ${arm(MI)}" fill="${u('skin')}"/>
<path d="${leg(ID)}" fill="${u('skin')}"/><path d="${leg(MI)}" fill="${u('skin')}"/><path d="${torso}" fill="${u('skin')}"/>
<g clip-path="${u('body')}">
<rect x="0" y="${of.botY}" width="200" height="${of.botEnd - of.botY}" fill="${u('bot')}"/>
<rect x="0" y="${of.botY}" width="200" height="5" fill="${shade(of.bot, 0.3)}"/>
<rect x="0" y="140" width="200" height="${of.topEnd - 140}" fill="${u('top')}"/>
<rect x="0" y="${of.topEnd - 2}" width="200" height="2" fill="#000" opacity="0.15"/>
<rect x="0" y="140" width="200" height="240" fill="${u('shade')}"/>
</g>
<g clip-path="${u('arms')}"><rect x="0" y="140" width="200" height="${of.sleeve}" fill="${u('top')}"/></g>
${of.topEnd < 212 ? `<path d="M100 214 Q98.5 217 100 220" stroke="${skD}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` : ''}
<ellipse cx="${r1(wx)}" cy="262" rx="6.5" ry="8.5" fill="${sk}"/><ellipse cx="${r1(200 - wx)}" cy="262" rx="6.5" ry="8.5" fill="${sk}"/>
<path d="${shoe(ID)} ${shoe(MI)}" fill="${of.shoe}"/><path d="${sole(ID)} ${sole(MI)}" fill="${of.sole}"/>
<path d="M90 128 L110 128 L111 152 Q100 158 89 152 Z" fill="${u('skin')}"/>
<path d="M89 134 Q100 146 111 134 L111 140 Q100 150 89 140 Z" fill="#000" opacity="0.12"/>
<ellipse cx="57" cy="100" rx="7" ry="10" fill="${skD}"/><ellipse cx="143" cy="100" rx="7" ry="10" fill="${skD}"/>
<path d="M56 90 C56 56 76 40 100 40 C124 40 144 56 144 90 C144 120 128 142 100 144 C72 142 56 120 56 90 Z" fill="${u('skin')}"/>
<ellipse cx="82" cy="64" rx="16" ry="8" fill="#FFF" opacity="0.13"/>
<ellipse cx="76" cy="116" rx="8" ry="5" fill="#F06A7A" opacity="0.25"/><ellipse cx="124" cy="116" rx="8" ry="5" fill="#F06A7A" opacity="0.25"/>
<path d="${lids}" fill="${skD}" opacity="0.55"/>
<ellipse cx="82" cy="98" rx="9.5" ry="${es[1]}" fill="#FFF"/><ellipse cx="118" cy="98" rx="9.5" ry="${es[1]}" fill="#FFF"/>
<circle cx="82.5" cy="98.5" r="${es[2]}" fill="${u('iris')}"/><circle cx="117.5" cy="98.5" r="${es[2]}" fill="${u('iris')}"/>
<circle cx="82.5" cy="98.5" r="${es[3]}" fill="#0E0F12"/><circle cx="117.5" cy="98.5" r="${es[3]}" fill="#0E0F12"/>
<circle cx="85" cy="95.5" r="2.2" fill="#FFF"/><circle cx="120" cy="95.5" r="2.2" fill="#FFF"/>
<path d="${lashes}" stroke="#1A1311" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${BROWS[a.brows][1]}" stroke="${hD}" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M98 104 Q96 111 99 112" stroke="${skD}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
<path d="M95 112 Q100 115 105 112" stroke="${skD}" stroke-width="2" fill="none" stroke-linecap="round"/>
${mo.dark ? `<path d="${mo.dark}" fill="#6E2232"/>` : ''}${mo.teeth ? `<path d="${mo.teeth}" fill="#FFF"/>` : ''}${mo.lips ? `<path d="${mo.lips}" fill="#C25A6A"/>` : ''}
<path d="${mo.line}" stroke="#8E3B4A" stroke-width="1.6" fill="none" stroke-linecap="round"/>
${mo.shine ? `<path d="${mo.shine}" fill="#FFF" opacity="0.35"/>` : ''}
<path d="${hs.front}" fill="${u('hair')}"/>
<path d="${hs.shine}" stroke="${hL}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.55"/>
</svg>`;
}

export function hairThumb(style, a) {
  const hc = a.hairHex || HAIRS[a.hair][1], sk = a.skinHex || SKINS[a.skin][1];
  return `<svg width="52" height="52" viewBox="28 12 144 150" aria-hidden="true"><path d="${style.back}" fill="${hc}"/><ellipse cx="100" cy="92" rx="44" ry="50" fill="${sk}"/><path d="${style.front}" fill="${hc}"/></svg>`;
}
