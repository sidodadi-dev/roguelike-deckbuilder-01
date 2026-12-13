// Cinder Ledger — original procedural SVG art: hero and enemy portraits,
// layered per-act scenery. Every figure is drawn from its shape + palette.
'use strict';

function eyes(x1, x2, y, r, fill) {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${fill}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${fill}"/>
          <circle cx="${x1}" cy="${y}" r="${r * 0.45}" fill="#14100c"/><circle cx="${x2}" cy="${y}" r="${r * 0.45}" fill="#14100c"/>`;
}
function teeth(x, y, n, w, h, fill) {
  let s = '';
  for (let i = 0; i < n; i++) s += `<polygon points="${x + i * w},${y} ${x + i * w + w * 0.8},${y} ${x + i * w + w * 0.4},${y + h}" fill="${fill}"/>`;
  return s;
}
const SHAPES = {
  warden: (a, b) => `
    <path d="M100 18 L138 52 L146 168 L54 168 L62 52 Z" fill="${a}"/>
    <path d="M62 52 L100 18 L138 52 L130 74 L70 74 Z" fill="${b}"/>
    <circle cx="100" cy="88" r="26" fill="#2b1a10"/>${eyes(90, 110, 86, 5, b)}
    <path d="M84 106 Q100 114 116 106" stroke="${b}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="70" y="122" width="60" height="44" rx="5" fill="#3a1408" stroke="${b}" stroke-width="3"/>
    <path d="M100 122 L100 166 M78 134 L92 134 M78 146 L92 146 M108 134 L122 134 M108 146 L122 146" stroke="${b}" stroke-width="3"/>
    <path d="M146 92 L176 40 L184 46 L158 104 Z" fill="#d8d8e0"/><rect x="140" y="96" width="22" height="8" rx="3" fill="${b}" transform="rotate(-38 151 100)"/>
    <circle cx="52" cy="120" r="9" fill="${b}" opacity="0.85"/><circle cx="160" cy="140" r="6" fill="${b}" opacity="0.6"/>
    <circle cx="40" cy="80" r="5" fill="${b}" opacity="0.5"/>`,
  oracle: (a, b) => `
    <path d="M100 14 Q150 40 144 110 Q140 160 158 182 L42 182 Q60 160 56 110 Q50 40 100 14 Z" fill="${a}"/>
    <path d="M100 14 Q128 34 126 78 Q100 62 74 78 Q72 34 100 14 Z" fill="${b}" opacity="0.55"/>
    <circle cx="100" cy="86" r="27" fill="#0d2b33"/>${eyes(89, 111, 84, 5.5, b)}
    <path d="M88 104 Q100 110 112 104" stroke="${b}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="52" r="8" fill="${b}"/><path d="M100 30 L100 44" stroke="${b}" stroke-width="3"/>
    <path d="M58 150 Q79 138 100 150 Q121 162 142 150 L142 172 Q121 160 100 172 Q79 184 58 172 Z" fill="${b}" opacity="0.8"/>
    <circle cx="46" cy="104" r="7" fill="${b}" opacity="0.7"/><circle cx="158" cy="90" r="5" fill="${b}" opacity="0.6"/>
    <circle cx="150" cy="130" r="8" fill="${b}" opacity="0.45"/>`,
  moth: (a, b) => `
    <ellipse cx="52" cy="86" rx="46" ry="30" fill="${a}" transform="rotate(-24 52 86)"/>
    <ellipse cx="148" cy="86" rx="46" ry="30" fill="${a}" transform="rotate(24 148 86)"/>
    <ellipse cx="60" cy="128" rx="34" ry="20" fill="${a}" opacity="0.75" transform="rotate(20 60 128)"/>
    <ellipse cx="140" cy="128" rx="34" ry="20" fill="${a}" opacity="0.75" transform="rotate(-20 140 128)"/>
    <circle cx="52" cy="80" r="11" fill="${b}"/><circle cx="148" cy="80" r="11" fill="${b}"/>
    <ellipse cx="100" cy="112" rx="17" ry="46" fill="#3a2412"/>
    <circle cx="100" cy="66" r="17" fill="#3a2412"/>${eyes(93, 107, 64, 4.5, b)}
    <path d="M92 52 Q76 30 58 28 M108 52 Q124 30 142 28" stroke="${b}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  imp: (a, b) => `
    <path d="M100 44 Q146 44 142 104 Q140 152 100 158 Q60 152 58 104 Q54 44 100 44 Z" fill="${a}"/>
    <path d="M66 58 L40 22 L84 44 Z M134 58 L160 22 L116 44 Z" fill="${a}"/>
    <path d="M58 96 L26 84 L52 118 Z M142 96 L174 84 L148 118 Z" fill="${a}"/>
    ${eyes(84, 116, 92, 7, b)}
    <path d="M72 122 Q100 140 128 122" stroke="#1c0f06" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${teeth(80, 126, 5, 9, 10, '#fff4e0')}
    <path d="M100 158 Q118 182 142 176" stroke="${a}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <polygon points="142,176 156,162 158,182" fill="${b}"/>`,
  beast: (a, b) => `
    <ellipse cx="100" cy="122" rx="58" ry="42" fill="${a}"/>
    <circle cx="52" cy="92" r="30" fill="${a}"/>
    <polygon points="34,72 26,40 54,60" fill="${a}"/><polygon points="66,66 70,36 84,62" fill="${a}"/>
    <ellipse cx="36" cy="104" rx="17" ry="12" fill="${b}"/>
    <circle cx="26" cy="100" r="5" fill="#14100c"/>${eyes(48, 66, 84, 5, '#14100c')}
    ${teeth(24, 110, 4, 8, 9, '#fff4e0')}
    <rect x="62" y="150" width="13" height="34" rx="6" fill="${a}"/><rect x="122" y="150" width="13" height="34" rx="6" fill="${a}"/>
    <path d="M156 104 Q188 84 184 52" stroke="${a}" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M84 92 L96 130 M104 90 L114 128" stroke="${b}" stroke-width="6" stroke-linecap="round"/>`,
  knight: (a, b) => `
    <path d="M58 184 L66 104 L134 104 L142 184 Z" fill="${a}"/>
    <path d="M100 22 Q142 22 140 74 L138 104 L62 104 L60 74 Q58 22 100 22 Z" fill="${a}"/>
    <path d="M100 22 Q110 -2 140 4 Q118 14 112 30 Z" fill="${b}"/>
    <rect x="70" y="66" width="60" height="11" rx="5" fill="#14100c"/>${eyes(86, 114, 71, 4, b)}
    <path d="M78 88 L78 100 M92 88 L92 100 M108 88 L108 100 M122 88 L122 100" stroke="#14100c" stroke-width="5"/>
    <path d="M100 104 L100 184 M66 138 L134 138" stroke="${b}" stroke-width="5"/>
    <path d="M142 118 L182 66 L190 72 L156 132 Z" fill="#d8d8e0"/>
    <path d="M34 112 Q58 104 58 140 Q58 172 34 182 Q18 150 34 112 Z" fill="${b}"/>`,
  spider: (a, b) => `
    ${[0,1,2,3].map(i => `<path d="M66 ${96 + i * 16} Q22 ${76 + i * 26} 12 ${128 + i * 18}" stroke="${a}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M134 ${96 + i * 16} Q178 ${76 + i * 26} 188 ${128 + i * 18}" stroke="${a}" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')}
    <ellipse cx="100" cy="126" rx="44" ry="40" fill="${a}"/>
    <circle cx="100" cy="82" r="27" fill="${a}"/>
    <circle cx="100" cy="126" r="15" fill="${b}" opacity="0.85"/>
    ${eyes(88, 112, 78, 6, b)}<circle cx="78" cy="92" r="4" fill="${b}"/><circle cx="122" cy="92" r="4" fill="${b}"/>
    ${teeth(86, 96, 4, 8, 11, '#fff4e0')}`,
  wraith: (a, b) => `
    <path d="M100 16 Q150 30 146 96 Q144 140 156 176 L128 156 L112 182 L96 158 L78 184 L64 156 L42 178 Q54 138 54 96 Q50 30 100 16 Z" fill="${a}" opacity="0.94"/>
    <ellipse cx="100" cy="78" rx="30" ry="36" fill="#0c1420" opacity="0.75"/>
    ${eyes(88, 112, 72, 6, b)}
    <ellipse cx="100" cy="102" rx="9" ry="14" fill="${b}" opacity="0.9"/>
    <path d="M56 116 Q26 128 18 106 M144 116 Q174 128 182 106" stroke="${a}" stroke-width="12" fill="none" stroke-linecap="round"/>`,
  golem: (a, b) => `
    <path d="M52 70 L148 70 L158 184 L42 184 Z" fill="${a}"/>
    <rect x="70" y="24" width="60" height="48" rx="9" fill="${a}"/>
    ${eyes(88, 112, 46, 6, b)}
    <path d="M82 62 L118 62" stroke="#1c0f06" stroke-width="6" stroke-linecap="round"/>
    <path d="M52 78 L16 150 L40 162 L62 104 Z M148 78 L184 150 L160 162 L138 104 Z" fill="${a}"/>
    <circle cx="100" cy="122" r="19" fill="${b}"/><circle cx="100" cy="122" r="9" fill="#fff4e0"/>
    <path d="M60 92 L84 108 M140 92 L118 106 M64 160 L88 148" stroke="#00000055" stroke-width="5"/>`,
  eye: (a, b) => `
    <path d="M100 168 Q60 140 52 96 Q46 44 100 34 Q154 44 148 96 Q140 140 100 168 Z" fill="${a}"/>
    <ellipse cx="100" cy="96" rx="40" ry="34" fill="#fff8ea"/>
    <circle cx="100" cy="96" r="19" fill="${b}"/><circle cx="100" cy="96" r="9" fill="#14100c"/>
    <circle cx="107" cy="88" r="4" fill="#ffffff"/>
    <path d="M64 52 L44 26 M100 40 L100 12 M136 52 L156 26" stroke="${a}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="44" cy="24" r="7" fill="${b}"/><circle cx="100" cy="10" r="7" fill="${b}"/><circle cx="156" cy="24" r="7" fill="${b}"/>`,
  serpent: (a, b) => `
    <path d="M36 176 Q90 140 66 108 Q44 78 96 66 Q150 54 148 96" stroke="${a}" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M36 176 Q90 140 66 108" stroke="${b}" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.7"/>
    <ellipse cx="150" cy="86" rx="30" ry="24" fill="${a}"/>
    ${eyes(142, 162, 78, 5, b)}
    <path d="M168 96 L192 90 M192 90 L184 82 M192 90 L186 100" stroke="#e04a5a" stroke-width="4" fill="none"/>
    ${teeth(152, 100, 3, 8, 9, '#fff4e0')}
    <polygon points="128,64 140,38 150,62" fill="${b}"/><polygon points="104,58 110,34 124,54" fill="${b}"/>`,
  crab: (a, b) => `
    <ellipse cx="100" cy="118" rx="56" ry="40" fill="${a}"/>
    <path d="M52 96 Q14 84 16 48 Q44 34 56 66 Q62 84 52 96 Z M148 96 Q186 84 184 48 Q156 34 144 66 Q138 84 148 96 Z" fill="${a}"/>
    <path d="M30 56 Q44 64 40 80 M170 56 Q156 64 160 80" stroke="${b}" stroke-width="5" fill="none"/>
    ${[0,1,2].map(i => `<path d="M56 ${138 + i * 10} L24 ${156 + i * 12} M144 ${138 + i * 10} L176 ${156 + i * 12}" stroke="${a}" stroke-width="8" stroke-linecap="round"/>`).join('')}
    <path d="M84 84 L78 58 M116 84 L122 58" stroke="${a}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="78" cy="52" r="10" fill="${b}"/><circle cx="122" cy="52" r="10" fill="${b}"/>
    <circle cx="78" cy="52" r="4" fill="#14100c"/><circle cx="122" cy="52" r="4" fill="#14100c"/>
    <path d="M74 128 Q100 142 126 128" stroke="${b}" stroke-width="5" fill="none"/>`,
  sentinel: (a, b) => `
    <path d="M64 186 L72 66 L128 66 L136 186 Z" fill="${a}"/>
    <rect x="66" y="18" width="68" height="52" rx="8" fill="${a}"/>
    <rect x="78" y="38" width="44" height="10" rx="5" fill="${b}"/>
    <path d="M72 84 L30 120 L44 136 L76 112 Z M128 84 L170 120 L156 136 L124 112 Z" fill="${a}"/>
    <circle cx="100" cy="116" r="17" fill="${b}"/><circle cx="100" cy="116" r="8" fill="#14100c"/>
    <path d="M78 150 L122 150 M82 168 L118 168" stroke="${b}" stroke-width="5"/>
    <polygon points="100,2 112,20 88,20" fill="${b}"/>`,
  mimic: (a, b) => `
    <rect x="36" y="84" width="128" height="88" rx="10" fill="${a}"/>
    <path d="M36 92 Q40 38 100 36 Q160 38 164 92 Q100 66 36 92 Z" fill="${a}"/>
    <path d="M36 92 Q100 66 164 92 L164 108 Q100 84 36 108 Z" fill="#2a0a10"/>
    ${teeth(48, 96, 7, 15, 15, '#fff4e0')}
    ${eyes(74, 126, 60, 7, b)}
    <rect x="88" y="128" width="24" height="30" rx="5" fill="${b}"/><circle cx="100" cy="140" r="6" fill="#14100c"/>
    <path d="M52 172 L44 190 M148 172 L156 190" stroke="${a}" stroke-width="10" stroke-linecap="round"/>`,
  cultist: (a, b) => `
    <path d="M100 20 Q144 34 140 102 L150 184 L50 184 L60 102 Q56 34 100 20 Z" fill="${a}"/>
    <ellipse cx="100" cy="76" rx="27" ry="32" fill="#0c1420"/>
    ${eyes(89, 111, 72, 5, b)}
    <path d="M100 96 L100 184" stroke="${b}" stroke-width="4"/>
    <circle cx="100" cy="126" r="13" fill="none" stroke="${b}" stroke-width="4"/>
    <path d="M60 118 Q30 132 24 108 M140 118 Q170 132 176 108" stroke="${a}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="24" cy="104" r="8" fill="${b}"/><circle cx="176" cy="104" r="8" fill="${b}"/>`,
  jelly: (a, b) => `
    <path d="M44 104 Q40 34 100 30 Q160 34 156 104 Q128 88 100 104 Q72 88 44 104 Z" fill="${a}" opacity="0.9"/>
    ${[58, 82, 106, 130].map(x => `<path d="M${x} 100 Q${x - 12} 138 ${x} 176" stroke="${a}" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.8"/>`).join('')}
    ${eyes(84, 116, 70, 6, b)}
    <circle cx="72" cy="50" r="8" fill="${b}" opacity="0.65"/><circle cx="126" cy="44" r="6" fill="${b}" opacity="0.65"/>`,
  brute: (a, b) => `
    <path d="M44 184 Q36 92 66 62 Q100 34 134 62 Q164 92 156 184 Z" fill="${a}"/>
    <circle cx="100" cy="70" r="30" fill="${a}"/>
    <path d="M72 52 L52 24 L88 40 Z M128 52 L148 24 L112 40 Z" fill="${b}"/>
    ${eyes(88, 112, 66, 6, '#14100c')}
    <path d="M78 90 Q100 78 122 90" stroke="#1c0f06" stroke-width="6" fill="none"/>
    ${teeth(84, 84, 4, 9, 11, '#fff4e0')}
    <circle cx="36" cy="140" r="21" fill="${a}"/><circle cx="164" cy="140" r="21" fill="${a}"/>
    <path d="M70 128 Q100 146 130 128" stroke="${b}" stroke-width="6" fill="none"/>`,
  shark: (a, b) => `
    <path d="M18 108 Q70 56 138 66 Q178 74 190 96 Q176 124 130 134 Q66 146 18 108 Z" fill="${a}"/>
    <path d="M30 116 Q84 146 140 130 Q84 158 30 116 Z" fill="${b}"/>
    <polygon points="96,62 118,26 130,64" fill="${a}"/>
    <polygon points="22,106 2,78 40,86" fill="${a}"/>
    <circle cx="158" cy="88" r="6" fill="#14100c"/>
    ${teeth(140, 108, 5, 9, 12, '#ffffff')}
    <path d="M128 84 Q120 102 128 120" stroke="#00000044" stroke-width="5" fill="none"/>`,
  doll: (a, b) => `
    <path d="M64 184 L78 108 L122 108 L136 184 Z" fill="${a}"/>
    <circle cx="100" cy="66" r="38" fill="${b}"/>
    <path d="M62 62 Q58 16 100 14 Q142 16 138 62 Q124 34 100 34 Q76 34 62 62 Z" fill="${a}"/>
    ${eyes(86, 114, 66, 6, '#14100c')}
    <path d="M84 90 Q100 98 116 90" stroke="#8a2a3a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="72" cy="82" r="8" fill="#e08aa0" opacity="0.8"/><circle cx="128" cy="82" r="8" fill="#e08aa0" opacity="0.8"/>
    <path d="M78 122 L44 152 M122 122 L156 152" stroke="${b}" stroke-width="12" stroke-linecap="round"/>
    <circle cx="100" cy="138" r="10" fill="${b}"/>`,
  mage: (a, b) => `
    <path d="M100 8 L138 84 L62 84 Z" fill="${a}"/>
    <ellipse cx="100" cy="86" rx="58" ry="12" fill="${a}"/>
    <circle cx="100" cy="108" r="26" fill="#241430"/>${eyes(90, 110, 104, 5, b)}
    <path d="M82 126 Q100 150 118 126 L126 184 L74 184 Z" fill="${b}" opacity="0.9"/>
    <path d="M58 184 L70 128 L130 128 L142 184 Z" fill="${a}"/>
    <path d="M146 184 L158 66" stroke="#5a3a1e" stroke-width="8" stroke-linecap="round"/>
    <circle cx="160" cy="54" r="15" fill="${b}"/><circle cx="160" cy="54" r="7" fill="#ffffff"/>
    <path d="M100 30 L104 42 L116 42 L106 50 L110 62 L100 54 L90 62 L94 50 L84 42 L96 42 Z" fill="${b}"/>`,
  hydra: (a, b) => `
    <ellipse cx="100" cy="158" rx="56" ry="34" fill="${a}"/>
    <path d="M70 140 Q44 96 58 58 M100 136 Q100 84 100 48 M130 140 Q156 96 142 58" stroke="${a}" stroke-width="24" fill="none" stroke-linecap="round"/>
    ${[[58, 48], [100, 38], [142, 48]].map(([x, y]) => `
      <ellipse cx="${x}" cy="${y}" rx="24" ry="19" fill="${a}"/>
      <circle cx="${x - 8}" cy="${y - 4}" r="4.5" fill="${b}"/><circle cx="${x + 8}" cy="${y - 4}" r="4.5" fill="${b}"/>
      <polygon points="${x - 12},${y + 10} ${x - 4},${y + 10} ${x - 8},${y + 20}" fill="#fff4e0"/>
      <polygon points="${x + 4},${y + 10} ${x + 12},${y + 10} ${x + 8},${y + 20}" fill="#fff4e0"/>`).join('')}
    <path d="M64 158 Q100 176 136 158" stroke="${b}" stroke-width="6" fill="none"/>`,
};
function portraitSVG(shape, pal, cls) {
  const draw = SHAPES[shape] || SHAPES.wraith;
  return `<svg class="${cls || 'portrait'}" viewBox="0 0 200 200" aria-hidden="true">${draw(pal[0], pal[1])}</svg>`;
}

// Layered scenery per act: gradient sky handled by CSS, silhouettes here.
function scenerySVG(act) {
  const kind = act.silhouette;
  let mid = '', near = '';
  if (kind === 'shelves') {
    for (let i = 0; i < 7; i++) {
      const x = i * 190 - 30, h = 300 + (i % 3) * 70;
      mid += `<rect x="${x}" y="${520 - h}" width="150" height="${h}" rx="6" fill="#00000038"/>`;
      for (let r = 0; r < 5; r++) for (let b = 0; b < 6; b++)
        mid += `<rect x="${x + 12 + b * 22}" y="${540 - h + r * (h / 5)}" width="15" height="${h / 5 - 14}" fill="#ffffff14"/>`;
    }
    near = `<path d="M0 560 L1280 560 L1280 720 L0 720 Z" fill="#00000030"/>
            <ellipse cx="640" cy="600" rx="520" ry="60" fill="#ffb03c22"/>`;
  } else if (kind === 'arches') {
    for (let i = 0; i < 6; i++) {
      const x = i * 230 - 40;
      mid += `<path d="M${x} 560 L${x} 260 Q${x + 85} 150 ${x + 170} 260 L${x + 170} 560 L${x + 128} 560 L${x + 128} 290 Q${x + 85} 215 ${x + 42} 290 L${x + 42} 560 Z" fill="#00000038"/>`;
    }
    near = `<path d="M0 560 Q320 530 640 560 Q960 590 1280 560 L1280 720 L0 720 Z" fill="#37c8d926"/>
            <ellipse cx="640" cy="610" rx="560" ry="55" fill="#9be7ff1c"/>`;
  } else {
    for (let i = 0; i < 5; i++) {
      const x = i * 280 - 60;
      mid += `<path d="M${x} 560 L${x + 40} 300 L${x + 150} 300 L${x + 190} 560 Z" fill="#00000040"/>
              <rect x="${x + 78}" y="180" width="34" height="130" fill="#00000040"/>
              <circle cx="${x + 95}" cy="400" r="34" fill="#e8b13c30"/>`;
    }
    near = `<path d="M0 560 L1280 560 L1280 720 L0 720 Z" fill="#00000034"/>
            <ellipse cx="640" cy="605" rx="540" ry="58" fill="#e8b13c24"/>`;
  }
  let motes = '';
  for (let i = 0; i < 42; i++) {
    const x = (i * 173) % 1280, y = (i * 97) % 500 + 30, r = 1.6 + (i % 3);
    motes += `<circle cx="${x}" cy="${y}" r="${r}" fill="${act.glow}" opacity="${0.25 + (i % 4) * 0.14}"/>`;
  }
  return `<svg class="scenery" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${mid}${near}${motes}</svg>`;
}
