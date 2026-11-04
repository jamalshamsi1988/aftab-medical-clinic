/**
 * تولید تصویرسازی‌های SVG اختصاصی کلینیک آفتاب.
 * همه تصاویر «تصویرسازی» هستند و به‌عنوان عکس واقعی کلینیک معرفی نمی‌شوند.
 * اجرا: node scripts/generate-art.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = join(process.cwd(), 'public', 'images');
mkdirSync(OUT, { recursive: true });

const grid = (id, color = '#ffffff', opacity = 0.05) => `
  <pattern id="${id}" width="48" height="48" patternUnits="userSpaceOnUse">
    <path d="M48 0H0v48" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="1"/>
  </pattern>`;

function shell({ w = 1200, h = 900, from = '#062b40', to = '#0f5175', gridId = 'g', body = '' }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#f8c94c" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#f8c94c" stop-opacity="0"/>
    </radialGradient>
    ${grid(gridId)}
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <rect width="${w}" height="${h}" fill="url(#${gridId})"/>
  ${body}
</svg>`;
}

function sun(cx, cy, r = 90) {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    const x1 = cx + Math.cos(a) * (r + 22);
    const y1 = cy + Math.sin(a) * (r + 22);
    const x2 = cx + Math.cos(a) * (r + 62);
    const y2 = cy + Math.sin(a) * (r + 62);
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#f8c94c" stroke-opacity="0.5" stroke-width="6" stroke-linecap="round"/>`;
  }).join('\n');
  return `<g>${rays}
    <circle cx="${cx}" cy="${cy}" r="${r + 60}" fill="url(#glow)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#f8c94c" fill-opacity="0.92"/>
    <circle cx="${cx}" cy="${cy}" r="${r - 26}" fill="#fde68a" fill-opacity="0.5"/>
  </g>`;
}

function mriMachine(cx, cy, scale = 1) {
  return `<g transform="translate(${cx} ${cy}) scale(${scale})">
    <ellipse cx="0" cy="200" rx="300" ry="42" fill="#021a28" fill-opacity="0.45"/>
    <rect x="-330" y="70" width="660" height="120" rx="60" fill="#0a3a52"/>
    <rect x="-330" y="70" width="660" height="18" rx="9" fill="#2fccb8" fill-opacity="0.35"/>
    <ellipse cx="-40" cy="0" rx="230" ry="230" fill="#0b4a6b" stroke="#2fccb8" stroke-opacity="0.5" stroke-width="10"/>
    <ellipse cx="-40" cy="0" rx="165" ry="165" fill="#062b40" stroke="#7ceadb" stroke-opacity="0.55" stroke-width="6"/>
    <ellipse cx="-40" cy="0" rx="112" ry="112" fill="#031c2b"/>
    <ellipse cx="-40" cy="0" rx="74" ry="74" fill="#0e6e67" fill-opacity="0.55"/>
    <path d="M-40 -230a230 230 0 0 1 0 460" fill="none" stroke="#ffffff" stroke-opacity="0.14" stroke-width="26"/>
    <rect x="-250" y="120" width="440" height="26" rx="13" fill="#e6f7fa" fill-opacity="0.6"/>
    <circle cx="220" cy="-160" r="16" fill="#f8c94c"/>
  </g>`;
}

function portrait({ from, to, cloth, skin, accent }) {
  return shell({
    w: 600,
    h: 700,
    from,
    to,
    gridId: 'pg',
    body: `
    <circle cx="300" cy="300" r="215" fill="#ffffff" fill-opacity="0.10"/>
    <circle cx="300" cy="300" r="215" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>
    <g transform="translate(300 300)">
      <path d="M-170 260c0-108 76-176 170-176s170 68 170 176z" fill="${cloth}"/>
      <path d="M-62 92h124v76a62 62 0 0 1-124 0z" fill="${skin}"/>
      <circle cx="0" cy="-38" r="112" fill="${skin}"/>
      <path d="M-112 -58c14-76 66-112 112-112s98 36 112 112c-58-34-166-34-224 0z" fill="#12222c" fill-opacity="0.85"/>
      <path d="M-52 172c0 42 24 62 52 62s52-20 52-62" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="34" cy="196" r="18" fill="${accent}"/>
      <path d="M-30 300c8-46 22-78 30-78s22 32 30 78" fill="${accent}" fill-opacity="0.35"/>
    </g>
    <rect x="0" y="620" width="600" height="80" fill="#03202f" fill-opacity="0.18"/>`,
  });
}

function serviceArt(motif, { from = '#083a57', to = '#0e6e67' } = {}) {
  const motifs = {
    scan: `<g transform="translate(400 300)">${mriMachine(0, 0, 0.72).replace('<g transform="translate(0 0) scale(0.72)">', '<g>')}</g>`,
    activity: `<g transform="translate(400 300)" fill="none" stroke="#7ceadb" stroke-width="10" stroke-linecap="round">
        <circle cx="0" cy="0" r="150" stroke-opacity="0.25"/>
        <path d="M-190 0h70l34-78 50 156 40-108 30 30h86"/>
      </g>`,
    bone: `<g transform="translate(400 300)" stroke="#f8c94c" stroke-width="12" stroke-linecap="round" fill="none" stroke-opacity="0.85">
        <path d="M-120 -90c-34 0-46 40-16 56 -30 16-18 56 16 56 26 0 40-14 46-30l130-130c16-16 46-8 46 18 0 24-22 34-40 24 10 18 0 40-24 40-20 0-32-14-32-32"/>
      </g>`,
    stethoscope: `<g transform="translate(400 300)" fill="none" stroke="#7ceadb" stroke-width="12" stroke-linecap="round">
        <path d="M-90 -170v120a90 90 0 0 0 180 0v-120"/>
        <path d="M0 90v90a80 80 0 0 0 160 0v-40"/>
        <circle cx="160" cy="96" r="42" fill="#f8c94c" stroke="none"/>
      </g>`,
    'heart-pulse': `<g transform="translate(400 300)" fill="none" stroke="#7ceadb" stroke-width="11" stroke-linecap="round">
        <path d="M0 130C-120 60-190 0-190-70A95 95 0 0 1 0-30 95 95 0 0 1 190-70c0 70-70 130-190 200z"/>
        <path d="M-120 0h60l24-50 36 96 28-46h92" stroke="#f8c94c"/>
      </g>`,
    waves: `<g transform="translate(400 300)" fill="none" stroke="#7ceadb" stroke-width="10" stroke-linecap="round">
        <path d="M-190 -60q48-70 96 0t96 0 96 0 96 0" stroke-opacity="0.85"/>
        <path d="M-190 20q48-70 96 0t96 0 96 0 96 0" stroke-opacity="0.55"/>
        <path d="M-190 100q48-70 96 0t96 0 96 0 96 0" stroke-opacity="0.3"/>
        <circle cx="0" cy="20" r="16" fill="#f8c94c" stroke="none"/>
      </g>`,
  };
  return shell({
    w: 800,
    h: 600,
    from,
    to,
    gridId: 'sg',
    body: `${sun(660, 120, 56)}
      <circle cx="400" cy="300" r="210" fill="#ffffff" fill-opacity="0.06"/>
      <circle cx="400" cy="300" r="210" fill="none" stroke="#ffffff" stroke-opacity="0.12"/>
      ${motifs[motif] || motifs.scan}`,
  });
}

function equipmentArt(motif) {
  const bodies = {
    scanner: `<g transform="translate(400 320)">${mriMachine(0, 0, 0.78)}</g>`,
    radiology: `<g transform="translate(400 300)">
      <rect x="-220" y="-200" width="440" height="420" rx="28" fill="#0b3f59" stroke="#2fccb8" stroke-opacity="0.45" stroke-width="6"/>
      <rect x="-170" y="-150" width="340" height="300" rx="16" fill="#03202f" fill-opacity="0.6"/>
      <path d="M-120 -80c60 40 60 120 0 160M120 -80c-60 40-60 120 0 160" fill="none" stroke="#7ceadb" stroke-opacity="0.5" stroke-width="10"/>
      <circle cx="120" cy="90" r="14" fill="#f8c94c"/>
      <rect x="-260" y="220" width="520" height="40" rx="20" fill="#0a3a52"/>
    </g>`,
    ultrasound: `<g transform="translate(400 300)">
      <rect x="-200" y="-170" width="400" height="300" rx="26" fill="#0b3f59" stroke="#2fccb8" stroke-opacity="0.45" stroke-width="6"/>
      <rect x="-160" y="-130" width="320" height="210" rx="14" fill="#031c2b"/>
      <path d="M-140 30q40-90 80 0t80 0 60-40" fill="none" stroke="#7ceadb" stroke-width="8" stroke-linecap="round"/>
      <rect x="-240" y="140" width="480" height="46" rx="20" fill="#0a3a52"/>
      <path d="M-60 -200c0 40 24 60 60 60s60-20 60-60" fill="none" stroke="#f8c94c" stroke-width="9" stroke-linecap="round"/>
    </g>`,
  };
  return shell({
    w: 800,
    h: 600,
    from: '#072a3f',
    to: '#0d5d78',
    gridId: 'eg',
    body: `${sun(120, 110, 48)}
      <circle cx="400" cy="300" r="215" fill="#ffffff" fill-opacity="0.05"/>
      ${bodies[motif] || bodies.scanner}`,
  });
}

function galleryArt(variant) {
  const scenes = {
    1: `<g transform="translate(0 0)">
      <rect x="0" y="0" width="1000" height="700" fill="#eef7fb"/>
      <rect x="0" y="520" width="1000" height="180" fill="#dfeaf1"/>
      <rect x="120" y="150" width="360" height="290" rx="16" fill="#cfe3ee" stroke="#b7d3e2" stroke-width="4"/>
      <rect x="150" y="180" width="140" height="110" rx="8" fill="#a8cfe0"/>
      <rect x="320" y="180" width="140" height="110" rx="8" fill="#a8cfe0"/>
      <rect x="560" y="330" width="300" height="120" rx="22" fill="#0f5175"/>
      <rect x="580" y="290" width="260" height="60" rx="18" fill="#146691"/>
      <rect x="600" y="450" width="20" height="70" fill="#0c4160"/>
      <rect x="800" y="450" width="20" height="70" fill="#0c4160"/>
      <circle cx="760" cy="200" r="52" fill="#f8c94c"/>
      <path d="M760 140v-40M760 300v-40M700 200h-40M860 200h-40" stroke="#f8c94c" stroke-width="10" stroke-linecap="round"/>
      <rect x="140" y="520" width="200" height="24" rx="12" fill="#c3d7e3"/>
    </g>`,
    2: `<g transform="translate(0 0)">
      <rect width="1000" height="700" fill="#e8f3f8"/>
      <rect y="520" width="1000" height="180" fill="#d7e7f0"/>
      <g transform="translate(500 330)">${mriMachine(0, 0, 0.9)}</g>
      <rect x="60" y="120" width="140" height="200" rx="12" fill="#ffffff" fill-opacity="0.7"/>
      <rect x="820" y="150" width="120" height="150" rx="12" fill="#ffffff" fill-opacity="0.6"/>
    </g>`,
    3: `<g transform="translate(0 0)">
      <rect width="1000" height="700" fill="#f1f8fb"/>
      <rect y="540" width="1000" height="160" fill="#dbe9f1"/>
      <rect x="80" y="120" width="840" height="120" rx="18" fill="#ffffff"/>
      <rect x="80" y="260" width="840" height="12" rx="6" fill="#cfe3ee"/>
      <g fill="#0f5175">
        <rect x="140" y="330" width="220" height="210" rx="16" fill="#146691"/>
        <rect x="390" y="330" width="220" height="210" rx="16" fill="#0f5175"/>
        <rect x="640" y="330" width="220" height="210" rx="16" fill="#0c4160"/>
      </g>
      <circle cx="840" cy="100" r="44" fill="#f8c94c"/>
      <path d="M160 420h90M410 420h90M660 420h90" stroke="#7ceadb" stroke-width="14" stroke-linecap="round"/>
      <path d="M160 470h60M410 470h60M660 470h60" stroke="#ffffff" stroke-opacity="0.5" stroke-width="10" stroke-linecap="round"/>
    </g>`,
    4: `<g transform="translate(0 0)">
      <rect width="1000" height="700" fill="#eef7fb"/>
      <rect y="540" width="1000" height="160" fill="#d9e8f0"/>
      <rect x="140" y="180" width="380" height="300" rx="18" fill="#ffffff" stroke="#cfe3ee" stroke-width="6"/>
      <rect x="600" y="120" width="220" height="360" rx="18" fill="#cfe3ee"/>
      <rect x="620" y="150" width="180" height="140" rx="12" fill="#a8cfe0"/>
      <rect x="620" y="310" width="180" height="140" rx="12" fill="#b9d9e8"/>
      <rect x="180" y="260" width="300" height="120" rx="16" fill="#0f5175"/>
      <rect x="200" y="230" width="260" height="50" rx="14" fill="#146691"/>
      <circle cx="330" cy="380" r="14" fill="#f8c94c"/>
      <circle cx="840" cy="120" r="40" fill="#f8c94c" opacity="0.9"/>
    </g>`,
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" width="1000" height="700" role="img">
    ${scenes[variant] || scenes[1]}
  </svg>`;
}

const hero = shell({
  w: 1200,
  h: 900,
  from: '#04202f',
  to: '#0f5f7d',
  gridId: 'hg',
  body: `
    ${sun(950, 170, 92)}
    <circle cx="600" cy="470" r="360" fill="#7ceadb" fill-opacity="0.05"/>
    <circle cx="600" cy="470" r="360" fill="none" stroke="#7ceadb" stroke-opacity="0.14" stroke-width="2"/>
    <circle cx="600" cy="470" r="290" fill="none" stroke="#7ceadb" stroke-opacity="0.10" stroke-width="2"/>
    ${mriMachine(600, 430, 1)}
    <rect x="120" y="760" width="960" height="6" rx="3" fill="#7ceadb" fill-opacity="0.25"/>
    <g fill="#ffffff" fill-opacity="0.14">
      <rect x="150" y="640" width="80" height="120" rx="8"/>
      <rect x="250" y="690" width="60" height="70" rx="8"/>
      <rect x="900" y="660" width="90" height="100" rx="8"/>
    </g>`,
});

const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96" role="img">
  <defs>
    <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0f5175"/>
      <stop offset="1" stop-color="#0e6e67"/>
    </linearGradient>
    <linearGradient id="sunG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffd66e"/>
      <stop offset="1" stop-color="#f5b325"/>
    </linearGradient>
  </defs>
  <rect width="96" height="96" rx="26" fill="url(#lg)"/>
  <g transform="translate(48 50)">
    <g stroke="#f8c94c" stroke-width="3.4" stroke-linecap="round" stroke-opacity="0.9">
      <line x1="0" y1="-33" x2="0" y2="-26"/>
      <line x1="0" y1="33" x2="0" y2="26"/>
      <line x1="-33" y1="0" x2="-26" y2="0"/>
      <line x1="33" y1="0" x2="26" y2="0"/>
      <line x1="-23" y1="-23" x2="-18" y2="-18"/>
      <line x1="23" y1="23" x2="18" y2="18"/>
      <line x1="23" y1="-23" x2="18" y2="-18"/>
      <line x1="-23" y1="23" x2="-18" y2="18"/>
    </g>
    <circle r="19" fill="url(#sunG)"/>
    <path d="M-9 0h18M0 -9v18" stroke="#0b3f59" stroke-width="4.4" stroke-linecap="round"/>
  </g>
  <path d="M18 82c10-6 18-6 28 0s18 6 32 0" fill="none" stroke="#7ceadb" stroke-opacity="0.7" stroke-width="3" stroke-linecap="round"/>
</svg>`;

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
  <rect width="96" height="96" rx="22" fill="#0f5175"/>
  <circle cx="48" cy="48" r="26" fill="#f8c94c"/>
  <path d="M36 48h24M48 36v24" stroke="#0b3f59" stroke-width="7" stroke-linecap="round"/>
</svg>`;

const placeholder = shell({
  w: 800,
  h: 600,
  from: '#e8f3f8',
  to: '#cfe3ee',
  gridId: 'phg',
  body: `<g transform="translate(400 300)" fill="none" stroke="#7fa8bd" stroke-width="8" stroke-linecap="round">
      <rect x="-150" y="-110" width="300" height="220" rx="18"/>
      <circle cx="-60" cy="-30" r="26" fill="#7fa8bd" stroke="none"/>
      <path d="M-120 80l90-90 60 60 40-40 50 70z" fill="#a8cfe0" stroke="none"/>
    </g>`,
});

const files = {
  'hero-imaging.svg': hero,
  'logo.svg': logo,
  'favicon.svg': favicon,
  'placeholder.svg': placeholder,
  'service-mri.svg': serviceArt('scan', { from: '#083a57', to: '#0b5b6b' }),
  'service-imaging.svg': serviceArt('activity'),
  'service-radiology.svg': serviceArt('bone', { from: '#0b3f59', to: '#1b7b74' }),
  'service-specialist.svg': serviceArt('stethoscope', { from: '#0c4160', to: '#0f5175' }),
  'service-clinic.svg': serviceArt('heart-pulse', { from: '#0b3f59', to: '#12666a' }),
  'service-ultrasound.svg': serviceArt('waves', { from: '#083a57', to: '#14707f' }),
  'equipment-mri.svg': equipmentArt('scanner'),
  'equipment-radiology.svg': equipmentArt('radiology'),
  'equipment-ultrasound.svg': equipmentArt('ultrasound'),
  'doctor-1.svg': portrait({ from: '#0f5175', to: '#0a3a52', cloth: '#e8f3f8', skin: '#f0cdb4', accent: '#0e6e67' }),
  'doctor-2.svg': portrait({ from: '#0e6e67', to: '#073b47', cloth: '#eaf7f4', skin: '#e6bd9e', accent: '#0f5175' }),
  'doctor-3.svg': portrait({ from: '#146691', to: '#0a3a52', cloth: '#f2f7fb', skin: '#d9a982', accent: '#0f5175' }),
  'doctor-4.svg': portrait({ from: '#0b4a6b', to: '#08293c', cloth: '#eef7fb', skin: '#f2d3bd', accent: '#17a398' }),
  'doctor-5.svg': portrait({ from: '#0d5d78', to: '#093349', cloth: '#f4f9fc', skin: '#e8c2a6', accent: '#0e6e67' }),
  'gallery-1.svg': galleryArt(1),
  'gallery-2.svg': galleryArt(2),
  'gallery-3.svg': galleryArt(3),
  'gallery-4.svg': galleryArt(4),
};

for (const [name, content] of Object.entries(files)) {
  writeFileSync(join(OUT, name), `${content.trim()}\n`, 'utf8');
  console.log('✓', name);
}
