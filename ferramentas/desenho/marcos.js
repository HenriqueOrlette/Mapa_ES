// Os marcos do mapa, desenhados à mão em SVG. Cada função devolve um desenho com a origem (0,0)
// no "pé" da figura, para ser fácil de apoiar no lugar certo.
// Regras do traço: formas chapadas, luz vinda da esquerda de cima, uma sombra e um brilho por forma.
const T = '#14304d'; // tinta azul-marinho

// ---------------------------------------------------------------- Convento da Penha e Terceira Ponte
function conventoDaPenha() {
  return `
  <g>
    <!-- morro -->
    <path d="M-232 0C-214 -46 -188 -62 -168 -104C-150 -142 -122 -158 -98 -196C-76 -230 -48 -246 -14 -250C28 -254 62 -238 86 -206C112 -172 128 -140 156 -112C186 -82 214 -52 236 0Z" fill="#3f9a78"/>
    <path d="M236 0C214 -52 186 -82 156 -112C128 -140 112 -172 86 -206C62 -238 28 -254 -14 -250C22 -232 40 -196 52 -160C66 -118 60 -62 98 0Z" fill="#2c7a62"/>
    <!-- pedra aparente -->
    <path d="M-112 -168L-88 -212L-66 -240L68 -240L96 -204L118 -164C92 -146 64 -158 40 -146C10 -132 -18 -150 -46 -140C-72 -132 -96 -148 -112 -168Z" fill="#8f7f9e"/>
    <path d="M-112 -168L-88 -212L-66 -240L-26 -240L-40 -196L-34 -164L-46 -140C-72 -132 -96 -148 -112 -168Z" fill="#b3a4be"/>
    <path d="M68 -240L96 -204L118 -164C92 -146 64 -158 40 -146L26 -178L46 -206L38 -240Z" fill="#6d5f84"/>
    <path d="M-84 -206L-62 -232" stroke="#d9cfe0" stroke-width="5" stroke-linecap="round"/>
    <!-- mata -->
    ${copas(encosta())}
    <!-- convento -->
    <g transform="translate(4 -246)">
      <path d="M-86 6L-86 -42L-30 -42L-30 -64L46 -64L46 -36L82 -36L82 10C40 -2 -40 -2 -86 6Z" fill="#fffaf2"/>
      <path d="M46 -64L46 -36L82 -36L82 10C66 4 56 2 34 1L34 -64Z" fill="#d9d5e0"/>
      <path d="M-92 -42L-58 -62L-24 -42Z" fill="#e2583e"/>
      <path d="M-38 -64L8 -92L54 -64Z" fill="#e2583e"/>
      <path d="M8 -92L54 -64L22 -64Z" fill="#b9402c"/>
      <path d="M44 -36L64 -50L88 -36Z" fill="#c94a33"/>
      <!-- torre -->
      <path d="M-14 -64L-14 -116L18 -116L18 -64Z" fill="#fffaf2"/>
      <path d="M8 -116L18 -116L18 -64L8 -64Z" fill="#d9d5e0"/>
      <path d="M-18 -116L2 -142L22 -116Z" fill="#e2583e"/>
      <path d="M2 -142L22 -116L10 -116Z" fill="#b9402c"/>
      <path d="M2 -142L2 -160M-5 -153L9 -153" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M-5 -84L-5 -98A7 7 0 0 1 9 -98L9 -84Z" fill="${T}"/>
      ${[[-76, -28], [-60, -28], [-44, -28], [-76, -12], [-60, -12], [-44, -12], [-22, -46], [-2, -46], [18, -46], [-22, -24], [-2, -24], [18, -24], [54, -22], [68, -22]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="10" rx="1.5" fill="#3a6f9c"/>`).join('')}
    </g>
    <!-- palmeiras imperiais -->
    ${palmeira(-118, -176, 0.62)}${palmeira(104, -170, 0.58)}
  </g>`;
}

// Posições das copas que cobrem a encosta, em fileiras desencontradas.
function encosta() {
  const pontos = [];
  const meiaLargura = (y) => 232 + 0.8 * y; // largura do morro na altura y
  let n = 0;
  for (let y = -138; y <= -6; y += 22) {
    const l = meiaLargura(y) - 12;
    for (let x = -l + (n % 2) * 18; x <= l; x += 36) {
      const tremor = Math.sin(n * 12.9898 + x * 0.78) * 5;
      pontos.push([x + tremor, y + Math.cos(n * 4.1 + x) * 4, 22 + (Math.sin(x * 3.3 + y) + 1) * 4]);
    }
    n++;
  }
  return pontos;
}

// A Terceira Ponte: o vão central alto é o que faz todo capixaba reconhecer.
function terceiraPonte(largura = 560) {
  const L = largura;
  const tabuleiro = (dy) => `M0 ${-34 + dy}C${L * 0.2} ${-44 + dy} ${L * 0.36} ${-122 + dy} ${L * 0.56} ${-128 + dy}C${L * 0.74} ${-132 + dy} ${L * 0.88} ${-66 + dy} ${L} ${-40 + dy}`;
  const alturaEm = (t) => {
    // curva aproximada por amostragem dos dois trechos de Bézier
    const bez = (a, b, c, d, u) => a * (1 - u) ** 3 + 3 * b * u * (1 - u) ** 2 + 3 * c * u * u * (1 - u) + d * u ** 3;
    const trecho = t < 0.56 ? [[0, 0.2, 0.36, 0.56], [-34, -44, -122, -128]] : [[0.56, 0.74, 0.88, 1], [-128, -132, -66, -40]];
    let melhor = [9, 0];
    for (let u = 0; u <= 1; u += 0.01) {
      const x = bez(...trecho[0], u);
      if (Math.abs(x - t) < melhor[0]) melhor = [Math.abs(x - t), bez(...trecho[1], u)];
    }
    return melhor[1];
  };
  const pilares = [0.06, 0.14, 0.22, 0.3, 0.385, 0.48, 0.64, 0.735, 0.82, 0.9, 0.96];
  return `
  <g>
    ${pilares.map((t) => {
    const x = L * t;
    const y = alturaEm(t);
    const grosso = t > 0.35 && t < 0.75 ? 9 : 6;
    return `<path d="M${x - grosso} 6L${x - grosso * 0.7} ${y + 6}L${x + grosso * 0.7} ${y + 6}L${x + grosso} 6Z" fill="#fffaf2"/>
      <path d="M${x} 6L${x + 1} ${y + 6}L${x + grosso * 0.7} ${y + 6}L${x + grosso} 6Z" fill="#c8cede"/>
      <ellipse cx="${x}" cy="7" rx="${grosso + 7}" ry="4" fill="#dff2fa" opacity=".8"/>`;
  }).join('')}
    <path d="${tabuleiro(7)}" fill="none" stroke="#b5bfd4" stroke-width="11"/>
    <path d="${tabuleiro(0)}" fill="none" stroke="#fffaf2" stroke-width="10"/>
    <path d="${tabuleiro(-3)}" fill="none" stroke="${T}" stroke-opacity=".55" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/>
  </g>`;
}

// ---------------------------------------------------------------- pedras e montanhas
function pedraAzul() {
  return `
  <g>
    <path d="M-120 0C-104 -42 -86 -70 -72 -112C-62 -146 -54 -190 -30 -214C-12 -232 16 -226 30 -202C46 -174 52 -140 66 -106C80 -72 104 -44 122 0Z" fill="#7aa0c4"/>
    <path d="M122 0C104 -44 80 -72 66 -106C52 -140 46 -174 30 -202C20 -218 6 -226 -8 -224C10 -196 8 -150 16 -112C24 -70 36 -34 40 0Z" fill="#56799f"/>
    <path d="M-66 -110C-58 -144 -48 -182 -26 -204" fill="none" stroke="#c3d9ea" stroke-width="7" stroke-linecap="round"/>
    <!-- o lagarto que sobe a pedra -->
    <g stroke="#b4d0e4" stroke-linecap="round" fill="none">
      <path d="M74 -58C64 -70 68 -82 58 -94" stroke-width="5"/>
      <path d="M58 -94C53 -104 50 -112 46 -122" stroke-width="12"/>
      <path d="M55 -98L67 -103M54 -103L43 -98M49 -115L60 -121M47 -117L36 -113" stroke-width="4.5"/>
      <path d="M43 -130L40 -138" stroke-width="11"/>
    </g>
    <path d="M-22 -60C-18 -84 -20 -112 -12 -140M-48 -30C-44 -50 -46 -70 -40 -90" fill="none" stroke="#56799f" stroke-width="4" stroke-linecap="round" opacity=".6"/>
    ${copas([[-112, -6, 20], [-84, -10, 24], [-52, -6, 22], [-20, -10, 24], [14, -6, 22], [48, -10, 24], [80, -6, 22], [108, -5, 18]])}
  </g>`;
}

function picoDaBandeira() {
  return `
  <g>
    <path d="M-150 0L-92 -84L-70 -72L-14 -186L10 -164L34 -176L70 -98L92 -108L152 0Z" fill="#b9476f"/>
    <path d="M-14 -186L10 -164L34 -176L70 -98L92 -108L152 0L44 0L22 -60L30 -108L2 -134Z" fill="#8f3058"/>
    <path d="M-14 -186L-40 -133L-26 -122L-12 -138L2 -134L10 -164Z" fill="#f7b9cb"/>
    <path d="M-92 -84L-112 -55L-98 -50L-84 -62L-76 -75Z" fill="#e58aa8"/>
    <!-- a bandeira -->
    <path d="M-14 -186L-14 -262" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
    <path d="M-12 -260C6 -272 22 -248 46 -260L46 -246C22 -234 6 -258 -12 -246Z" fill="#3795c8"/>
    <path d="M-12 -246C6 -258 22 -234 46 -246L46 -232C22 -220 6 -244 -12 -232Z" fill="#fff"/>
    <path d="M-12 -232C6 -244 22 -220 46 -232L46 -218C22 -206 6 -230 -12 -218Z" fill="#f48fb1"/>
  </g>`;
}

// Inselbergs de Pancas: pães de açúcar, um atrás do outro.
function pontoesDePancas() {
  const pao = (x, y, l, h, claro, escuro, brilho) => `
    <path d="M${x - l} ${y}C${x - l * 0.95} ${y - h * 0.62} ${x - l * 0.62} ${y - h} ${x} ${y - h}C${x + l * 0.62} ${y - h} ${x + l * 0.95} ${y - h * 0.62} ${x + l} ${y}Z" fill="${claro}"/>
    <path d="M${x + l} ${y}C${x + l * 0.95} ${y - h * 0.62} ${x + l * 0.62} ${y - h} ${x} ${y - h}C${x + l * 0.36} ${y - h * 0.8} ${x + l * 0.3} ${y - h * 0.4} ${x + l * 0.26} ${y}Z" fill="${escuro}"/>
    <path d="M${x - l * 0.72} ${y - h * 0.52}C${x - l * 0.62} ${y - h * 0.74} ${x - l * 0.44} ${y - h * 0.86} ${x - l * 0.26} ${y - h * 0.91}" fill="none" stroke="${brilho}" stroke-width="6" stroke-linecap="round"/>`;
  return `
  <g>
    ${pao(-8, -14, 46, 188, '#9b86ab', '#7c688f', '#cfc0d8')}
    ${pao(78, -6, 44, 120, '#9b86ab', '#7c688f', '#cfc0d8')}
    ${pao(-72, 0, 52, 138, '#b39dbd', '#8c779d', '#e0d3e6')}
    ${pao(34, 0, 40, 104, '#b39dbd', '#8c779d', '#e0d3e6')}
    ${copas([[-118, -4, 18], [-92, -8, 20], [-60, -4, 20], [-30, -9, 20], [0, -4, 20], [30, -9, 20], [60, -4, 20], [90, -8, 20], [114, -4, 16]])}
  </g>`;
}

// Frade e a Freira: as duas figuras de pedra que se olham.
function fradeEFreira() {
  return `
  <g>
    <path d="M-116 0C-102 -30 -92 -50 -80 -74C-78 -100 -80 -126 -62 -146C-46 -162 -22 -158 -14 -140C-8 -128 -16 -118 -22 -112C-12 -104 -8 -92 -4 -80C2 -76 8 -78 12 -84C10 -98 8 -108 16 -118C28 -134 54 -132 62 -114C68 -98 66 -84 76 -64C90 -38 106 -22 116 0Z" fill="#a08b9d"/>
    <path d="M116 0C106 -22 90 -38 76 -64C66 -84 68 -98 62 -114C58 -124 48 -129 38 -129C48 -108 46 -92 50 -68C54 -42 62 -20 64 0ZM-14 -140C-20 -154 -34 -160 -48 -155C-36 -140 -36 -118 -34 -94C-32 -60 -20 -30 -22 0L10 0C2 -30 -2 -56 -4 -80C-8 -92 -12 -104 -22 -112C-16 -118 -8 -128 -14 -140Z" fill="#7b677c"/>
    <path d="M-74 -98C-74 -120 -70 -134 -58 -144M20 -100C20 -112 26 -119 34 -121" fill="none" stroke="#d3c3d2" stroke-width="5.5" stroke-linecap="round"/>
    ${copas([[-104, -4, 17], [-78, -8, 20], [-50, -4, 19], [-22, -8, 20], [8, -4, 19], [36, -8, 20], [66, -4, 19], [94, -5, 17]])}
  </g>`;
}

// ---------------------------------------------------------------- litoral
function dunasDeItaunas() {
  return `
  <g>
    <path d="M-150 0C-120 -14 -96 -52 -58 -58C-30 -62 -14 -40 8 -34C34 -28 50 -72 88 -68C118 -64 130 -22 158 0Z" fill="#ffd98f"/>
    <path d="M-58 -58C-30 -62 -14 -40 8 -34C-4 -24 -20 -16 -22 0L-96 0C-74 -14 -72 -40 -58 -58Z" fill="#f2b862"/>
    <path d="M88 -68C118 -64 130 -22 158 0L72 0C92 -18 92 -44 88 -68Z" fill="#f2b862"/>
    <path d="M-118 -12C-98 -20 -88 -34 -78 -42M22 -20C40 -26 50 -40 62 -50" fill="none" stroke="#fff0c9" stroke-width="5" stroke-linecap="round"/>
    ${palmeira(-112, -2, 0.82)}${palmeira(-86, 2, 0.62)}${palmeira(40, 0, 0.74)}
  </g>`;
}

function casarioDeSaoMateus() {
  const casa = (x, l, h, parede, telhado, porta) => `
    <rect x="${x}" y="${-h}" width="${l}" height="${h}" fill="${parede}"/>
    <rect x="${x + l - 8}" y="${-h}" width="8" height="${h}" fill="${T}" opacity=".13"/>
    <path d="M${x - 4} ${-h}L${x + l / 2} ${-h - 26}L${x + l + 4} ${-h}Z" fill="${telhado}"/>
    <path d="M${x + l / 2} ${-h - 26}L${x + l + 4} ${-h}L${x + l / 2 + 8} ${-h}Z" fill="${T}" opacity=".18"/>
    <path d="M${x + 9} 0L${x + 9} -22A8 8 0 0 1 ${x + 25} -22L${x + 25} 0Z" fill="${porta}"/>
    <path d="M${x + l - 24} -9L${x + l - 24} -25A6 6 0 0 1 ${x + l - 12} -25L${x + l - 12} -9Z" fill="#fff"/>
    ${h > 62 ? `<path d="M${x + 11} -44L${x + 11} -57A6 6 0 0 1 ${x + 23} -57L${x + 23} -44ZM${x + l - 24} -44L${x + l - 24} -57A6 6 0 0 1 ${x + l - 12} -57L${x + l - 12} -44Z" fill="#fff"/>` : ''}`;
  return `
  <g>
    ${casa(-140, 56, 76, '#ffd063', '#d9553c', '#3a6f9c')}
    ${casa(-84, 52, 52, '#8fd0c0', '#b9402c', '#c94a33')}
    ${casa(-32, 58, 82, '#fffaf2', '#d9553c', '#2c7a62')}
    ${casa(26, 52, 54, '#f48fb1', '#b9402c', '#14304d')}
    ${casa(78, 56, 74, '#7db9dd', '#d9553c', '#e2583e')}
    <path d="M-152 1L146 1" stroke="#d8b98a" stroke-width="8" stroke-linecap="round"/>
  </g>`;
}

function tartaruga() {
  return `
  <g>
    <path d="M36 -30C62 -58 92 -56 102 -40C82 -36 64 -24 48 -10Z" fill="#2f8a77"/>
    <path d="M-24 -38C-38 -72 -66 -84 -82 -76C-76 -56 -60 -34 -38 -22Z" fill="#3fa38c"/>
    <path d="M-40 6C-58 20 -64 36 -56 46C-40 42 -24 28 -18 14Z" fill="#2f8a77"/>
    <path d="M32 8C46 18 52 32 46 42C32 40 18 28 14 14Z" fill="#2f8a77"/>
    <ellipse cx="72" cy="-8" rx="21" ry="16" fill="#3fa38c"/>
    <circle cx="80" cy="-12" r="3.6" fill="${T}"/>
    <ellipse cx="0" cy="-10" rx="56" ry="38" fill="#d98a3d"/>
    <path d="M56 -10A56 38 0 0 1 -40 17C-6 18 34 2 44 -34A56 38 0 0 1 56 -10Z" fill="#b06a28"/>
    <path d="M-18 -30L8 -32L20 -12L6 8L-20 8L-32 -12ZM8 -32L20 -46M20 -12L54 -12M6 8L14 26M-20 8L-28 23M-32 -12L-55 -14M-18 -30L-28 -42" fill="none" stroke="#f6c27e" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
  </g>`;
}

function baleiaJubarte() {
  return `
  <g>
    <path d="M-70 6C-76 -50 -46 -112 8 -148C32 -164 62 -170 74 -156C84 -144 72 -128 60 -112C42 -86 34 -40 42 6Z" fill="#2b5680"/>
    <path d="M74 -156C84 -144 72 -128 60 -112C42 -86 34 -40 42 6L0 6C-6 -44 14 -108 74 -156Z" fill="#eef6fa"/>
    <path d="M10 6C6 -40 20 -90 58 -130M22 6C18 -30 28 -70 50 -104M33 6C30 -18 34 -42 42 -66" fill="none" stroke="#a9c7da" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M-56 -34C-54 -74 -28 -116 16 -140" fill="none" stroke="#5f8fb6" stroke-width="6" stroke-linecap="round"/>
    <path d="M-64 -56C-78 -60 -84 -70 -82 -80C-72 -80 -60 -76 -54 -70Z" fill="#2b5680"/>
    <circle cx="28" cy="-124" r="5" fill="#eef6fa"/><circle cx="29" cy="-124" r="2.6" fill="${T}"/>
    <!-- nadadeira comprida, marca da jubarte -->
    <path d="M2 -76C34 -62 84 -74 116 -108C124 -82 88 -38 14 -42C-4 -44 -8 -72 2 -76Z" fill="#1f4468"/>
    <path d="M14 -42C88 -38 124 -82 116 -108C108 -84 70 -56 14 -54Z" fill="#eef6fa"/>
    <!-- espuma -->
    <path d="M-112 12C-108 -10 -86 -10 -80 2C-72 -18 -46 -16 -40 2C-32 -14 -8 -14 -2 2C6 -16 32 -14 36 2C44 -12 70 -10 74 12Z" fill="#fff"/>
    <path d="M-130 14C-90 24 60 26 96 14" fill="none" stroke="#dff2fa" stroke-width="6" stroke-linecap="round"/>
  </g>`;
}

function navio() {
  // Os cargueiros parados em frente a Camburi, esperando o porto.
  return `
  <g>
    <path d="M-92 -30L-92 -78L-58 -78L-58 -30Z" fill="#fffaf2"/>
    <path d="M-70 -78L-58 -78L-58 -30L-70 -30Z" fill="#d6d9e6"/>
    <path d="M-86 -68L-64 -68M-86 -56L-64 -56" stroke="#3a6f9c" stroke-width="5" stroke-dasharray="6 5"/>
    <path d="M-82 -78L-82 -98L-68 -98L-68 -78Z" fill="#ffd063"/>
    ${[[-46, '#e2583e'], [-16, '#ffd063'], [14, '#4dab87'], [44, '#f48fb1']].map(([x, c]) => `<rect x="${x}" y="-50" width="27" height="20" fill="${c}"/><rect x="${x + 20}" y="-50" width="7" height="20" fill="${T}" opacity=".16"/>`).join('')}
    ${[[-31, '#7db9dd'], [-1, '#e2583e'], [29, '#fffaf2']].map(([x, c]) => `<rect x="${x}" y="-70" width="27" height="20" fill="${c}"/><rect x="${x + 20}" y="-70" width="7" height="20" fill="${T}" opacity=".16"/>`).join('')}
    <path d="M-108 -30L112 -30L92 10L-96 10Z" fill="${T}"/>
    <path d="M-100 0L97 0L92 10L-96 10Z" fill="#c94a33"/>
    <path d="M-128 14C-104 6 -88 20 -64 14C-40 8 -24 22 0 14C24 6 40 20 64 14C86 8 104 20 126 13" fill="none" stroke="#dff2fa" stroke-width="6" stroke-linecap="round"/>
  </g>`;
}

// Congo capixaba: o tambor e a casaca, o reco-reco com cabeça esculpida que só existe aqui.
function congo() {
  return `
  <g>
    <!-- tambor -->
    <path d="M-66 -92C-80 -62 -80 -32 -66 0C-46 10 -4 10 16 0C30 -32 30 -62 16 -92Z" fill="#e2583e"/>
    <path d="M16 -92C30 -62 30 -32 16 0C6 5 -8 7 -22 7C-8 -24 -8 -66 -20 -92Z" fill="#b9402c"/>
    <path d="M-76 -62C-50 -52 0 -52 26 -62L27 -48C0 -38 -50 -38 -77 -48Z" fill="#ffd063"/>
    <path d="M-76 -30C-50 -20 0 -20 26 -30L24 -17C0 -7 -50 -7 -74 -17Z" fill="#fffaf2"/>
    <ellipse cx="-25" cy="-92" rx="42" ry="14" fill="#fff0d6"/>
    <ellipse cx="-25" cy="-92" rx="42" ry="14" fill="none" stroke="${T}" stroke-width="5"/>
    <!-- casaca -->
    <g transform="translate(58 0) rotate(13)">
      <path d="M-13 0L-13 -84L13 -84L13 0C6 4 -6 4 -13 0Z" fill="#c98a52"/>
      <path d="M4 -84L13 -84L13 0C10 2 7 3 4 3Z" fill="#9c6538"/>
      <path d="M-13 -74L13 -74M-13 -64L13 -64M-13 -54L13 -54M-13 -44L13 -44M-13 -34L13 -34M-13 -24L13 -24M-13 -14L13 -14" stroke="#6b4223" stroke-width="4"/>
      <path d="M-9 -84L-7 -96L7 -96L9 -84Z" fill="#9c6538"/>
      <path d="M-19 -118C-19 -138 19 -138 19 -118C19 -100 10 -94 0 -94C-10 -94 -19 -100 -19 -118Z" fill="#c98a52"/>
      <path d="M8 -131C16 -128 19 -124 19 -118C19 -100 10 -94 0 -94C10 -102 12 -118 8 -131Z" fill="#9c6538"/>
      <path d="M-20 -119C-21 -144 21 -144 20 -119C11 -129 -11 -129 -20 -119Z" fill="#6b4223"/>
      <circle cx="-7" cy="-115" r="2.8" fill="#6b4223"/><circle cx="7" cy="-115" r="2.8" fill="#6b4223"/>
      <path d="M-6 -104C-2 -101 2 -101 6 -104" fill="none" stroke="#6b4223" stroke-width="2.8" stroke-linecap="round"/>
    </g>
  </g>`;
}

// Itaúnas é a capital do forró pé de serra.
function sanfona() {
  return `
  <g>
    <path d="M-30 -66L30 -60L30 -8L-30 -2Z" fill="#fffaf2"/>
    <path d="M-30 -66L-18 -58L-18 -10L-30 -2ZM-6 -63L6 -56L6 -12L-6 -5ZM18 -61L30 -55L30 -13L18 -7Z" fill="#f2b862"/>
    <path d="M-76 -76L-30 -70L-30 2L-76 8C-82 -18 -82 -50 -76 -76Z" fill="#e2583e"/>
    <path d="M-42 -72L-30 -70L-30 2L-42 4Z" fill="#b9402c"/>
    <path d="M76 -76L30 -70L30 2L76 8C82 -18 82 -50 76 -76Z" fill="#e2583e"/>
    <path d="M52 -73L76 -76C82 -50 82 -18 76 8L52 5Z" fill="#fffaf2"/>
    <path d="M52 -60L70 -62M52 -46L72 -47M52 -32L72 -32M52 -18L70 -17M52 -5L68 -3" stroke="${T}" stroke-width="5"/>
    ${[[-66, -56], [-54, -54], [-67, -40], [-55, -39], [-67, -24], [-55, -24], [-66, -8], [-54, -9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#ffd063"/>`).join('')}
  </g>`;
}

function guardaSol() {
  return `
  <g>
    <path d="M-64 2C-40 -10 40 -10 70 2C40 12 -40 12 -64 2Z" fill="#ffe3b3"/>
    <path d="M0 0L14 -92" stroke="#fffaf2" stroke-width="6" stroke-linecap="round"/>
    <path d="M-52 -72C-44 -112 -8 -132 22 -126C54 -120 74 -92 72 -56C56 -66 44 -66 32 -62C24 -70 10 -74 -2 -68C-12 -78 -36 -82 -52 -72Z" fill="#e2583e"/>
    <path d="M22 -126C6 -114 -2 -92 -2 -68C10 -74 24 -70 32 -62C38 -86 34 -110 22 -126Z" fill="#fffaf2"/>
    <path d="M22 -126C54 -120 74 -92 72 -56C56 -66 44 -66 32 -62C38 -86 34 -110 22 -126Z" fill="#b9402c"/>
    <path d="M26 2L58 -14L64 -9L34 6Z" fill="#3795c8"/>
  </g>`;
}

function barquinho(vela = '#fff', casco = '#e2583e') {
  return `
  <g>
    <path d="M-4 -96L-4 -16L-56 -16C-50 -50 -32 -78 -4 -96Z" fill="${vela}"/>
    <path d="M4 -84C26 -66 40 -42 44 -16L4 -16Z" fill="#ffd063"/>
    <path d="M0 -104L0 -8" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
    <path d="M-62 -8L60 -8C54 12 42 20 26 20L-30 20C-46 20 -56 10 -62 -8Z" fill="${casco}"/>
    <path d="M60 -8C54 12 42 20 26 20L2 20C20 14 30 6 34 -8Z" fill="${T}" opacity=".2"/>
    <path d="M-84 24C-64 16 -50 30 -30 24C-12 18 4 30 24 24C44 18 58 30 80 22" fill="none" stroke="#dff2fa" stroke-width="6" stroke-linecap="round"/>
  </g>`;
}

// ---------------------------------------------------------------- serra e interior
function budaDeIbiracu() {
  return `
  <g>
    <path d="M-66 0L-56 -24L56 -24L66 0Z" fill="#c8cede"/>
    <path d="M-66 0L-56 -24L56 -24L66 0L30 0L24 -24" fill="#aab3c9" opacity=".6"/>
    <!-- corpo sentado -->
    <path d="M-74 -24C-78 -48 -52 -58 -36 -62C-42 -96 -30 -120 0 -124C30 -120 42 -96 36 -62C52 -58 78 -48 74 -24Z" fill="#fffaf2"/>
    <path d="M74 -24C78 -48 52 -58 36 -62C42 -96 30 -120 0 -124C20 -104 22 -80 16 -58C28 -50 36 -38 34 -24Z" fill="#d6d9e6"/>
    <path d="M-50 -42C-24 -30 24 -30 50 -42M-18 -104C-8 -84 -14 -66 -26 -58" fill="none" stroke="#b7bdd2" stroke-width="4" stroke-linecap="round"/>
    <!-- cabeça -->
    <ellipse cx="0" cy="-142" rx="22" ry="25" fill="#fffaf2"/>
    <path d="M6 -166A22 25 0 0 1 6 -118C14 -132 14 -152 6 -166Z" fill="#d6d9e6"/>
    <path d="M-23 -148C-22 -176 22 -176 23 -148C12 -160 -12 -160 -23 -148Z" fill="#5b7fa6"/>
    <circle cx="0" cy="-173" r="8" fill="#5b7fa6"/>
    <path d="M-11 -141L-4 -141M4 -141L11 -141M-4 -129C-1 -127 1 -127 4 -129" stroke="${T}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
  </g>`;
}

function beijaFlor() {
  return `
  <g>
    <path d="M8 -74C-14 -112 -50 -128 -84 -122C-74 -92 -44 -66 -6 -58Z" fill="#7ed0b5"/>
    <path d="M10 -70C2 -112 -20 -140 -46 -152C-54 -120 -36 -84 -4 -60Z" fill="#38a184"/>
    <path d="M38 -84C20 -92 2 -82 -6 -62C-18 -34 -40 -16 -74 4C-34 4 2 -6 26 -30C42 -46 50 -64 46 -78Z" fill="#2f8fc4"/>
    <path d="M-20 -22C-36 -8 -54 0 -74 4C-34 4 2 -6 26 -30C34 -38 40 -47 43 -56C26 -32 4 -22 -20 -22Z" fill="#1f6a9c"/>
    <path d="M38 -84C26 -90 12 -87 4 -78C20 -74 34 -62 43 -56C48 -66 48 -76 46 -80Z" fill="#e0407a"/>
    <path d="M44 -82L96 -92" stroke="${T}" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="32" cy="-78" r="3.6" fill="${T}"/>
    <!-- flor -->
    <g transform="translate(112 -94)">
      ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-13" rx="8.5" ry="13" fill="#ffd063" transform="rotate(${a})"/>`).join('')}
      <circle r="6.5" fill="#e2583e"/>
    </g>
  </g>`;
}

// Cachoeiro: o violão do Rei e o Itabira ao fundo.
function cachoeiro() {
  return `
  <g>
    <path d="M-86 0C-72 -26 -56 -44 -48 -84C-44 -118 -38 -152 -20 -160C-4 -164 4 -132 12 -96C20 -60 40 -30 56 0Z" fill="#9c8799"/>
    <path d="M56 0C40 -30 20 -60 12 -96C4 -132 -4 -164 -20 -160C-10 -130 -14 -92 -8 -62C-2 -36 6 -18 8 0Z" fill="#7b677c"/>
    <path d="M-42 -86C-38 -114 -34 -138 -24 -148" fill="none" stroke="#d3c3d2" stroke-width="5.5" stroke-linecap="round"/>
    ${copas([[-80, -4, 17], [-54, -8, 19], [-26, -4, 19], [2, -8, 19], [30, -5, 18], [52, -3, 15]])}
  </g>`;
}

// ---------------------------------------------------------------- peças que se repetem
function copas(lista) {
  // Moita: uma passada escura por baixo, outra clara por cima e o brilho no alto à esquerda.
  const ordenada = [...lista].sort((a, b) => a[1] - b[1]);
  return ordenada.map(([x, y, r], i) => {
    const claro = ['#48a582', '#3f9a78', '#52b08c'][i % 3];
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#2c7a62"/>
      <circle cx="${x - r * 0.12}" cy="${y - r * 0.14}" r="${r * 0.86}" fill="${claro}"/>
      ${lista.length > 22 && i % 3 ? '' : `<circle cx="${x - r * 0.34}" cy="${y - r * 0.4}" r="${r * 0.34}" fill="#7dcbaa"/>`}`;
  }).join('');
}

function palmeira(x, y, escala = 1) {
  return `
  <g transform="translate(${x} ${y}) scale(${escala})">
    <path d="M-6 0C-2 -40 -4 -74 10 -110L17 -108C8 -72 10 -38 8 0Z" fill="#a5734a"/>
    <path d="M4 0C6 -40 8 -74 17 -108C8 -72 10 -38 8 0Z" fill="#7d5233"/>
    <path d="M14 -110C-8 -134 -42 -132 -58 -108C-34 -112 -10 -108 14 -104Z" fill="#4dab87"/>
    <path d="M14 -110C36 -134 70 -130 84 -104C60 -110 38 -108 14 -104Z" fill="#37896d"/>
    <path d="M14 -108C-10 -112 -38 -96 -44 -68C-26 -84 -4 -94 14 -102Z" fill="#37896d"/>
    <path d="M14 -108C38 -112 64 -94 68 -64C50 -82 32 -94 14 -102Z" fill="#2c7a62"/>
    <path d="M14 -108C8 -136 22 -158 44 -164C40 -142 32 -122 18 -106Z" fill="#4dab87"/>
    <path d="M14 -108C2 -130 -12 -148 -32 -150C-24 -130 -8 -114 12 -106Z" fill="#5fbd98"/>
    <circle cx="10" cy="-101" r="6" fill="#7d5233"/><circle cx="20" cy="-100" r="6" fill="#a5734a"/>
  </g>`;
}

// Montanha genérica: cada uma sai um pouco diferente da outra.
function montanha(l, h, sorte, tons) {
  const [claro, escuro, brilho] = tons;
  const t = (sorte() - 0.5) * 0.36 * l; // deslocamento do topo
  const o1 = h * (0.5 + sorte() * 0.16);
  const o2 = h * (0.42 + sorte() * 0.2);
  const curva = `M${-l} 0C${-l * 0.8} ${-h * 0.12} ${-l * 0.68} ${-o1} ${-l * 0.36 + t * 0.6} ${-o1 - h * 0.12}C${-l * 0.2 + t} ${-h * 0.96} ${t - l * 0.1} ${-h} ${t} ${-h}C${t + l * 0.16} ${-h} ${t + l * 0.2} ${-h * 0.8} ${l * 0.34 + t * 0.4} ${-o2 - h * 0.14}C${l * 0.6} ${-o2} ${l * 0.8} ${-h * 0.14} ${l} 0Z`;
  return `
    <path d="${curva}" fill="${claro}"/>
    <path d="M${l} 0C${l * 0.8} ${-h * 0.14} ${l * 0.6} ${-o2} ${l * 0.34 + t * 0.4} ${-o2 - h * 0.14}C${t + l * 0.2} ${-h * 0.8} ${t + l * 0.16} ${-h} ${t} ${-h}C${t + l * 0.06} ${-h * 0.72} ${t - l * 0.1} ${-h * 0.5} ${t + l * 0.06} ${-h * 0.3}C${t + l * 0.16} ${-h * 0.16} ${l * 0.14} ${-h * 0.06} ${l * 0.2} 0Z" fill="${escuro}"/>
    <path d="M${-l * 0.32 + t * 0.7} ${-o1 - h * 0.12}C${-l * 0.2 + t} ${-h * 0.84} ${t - l * 0.14} ${-h * 0.92} ${t - l * 0.04} ${-h * 0.94}" fill="none" stroke="${brilho}" stroke-width="${Math.max(2.4, h * 0.05)}" stroke-linecap="round"/>`;
}

function arvore(r, sorte) {
  const tom = sorte();
  const [claro, escuro, brilho] = tom < 0.45 ? ['#48a582', '#2c7a62', '#7dcbaa'] : tom < 0.8 ? ['#3f9a78', '#27705a', '#6dbf9d'] : ['#62bb92', '#37896d', '#9adbbd'];
  return `
    <ellipse cx="${r * 0.4}" cy="${r * 0.1}" rx="${r * 1.1}" ry="${r * 0.3}" fill="#a83a63" opacity=".26"/>
    <path d="M${-r * 0.14} 0L${-r * 0.1} ${-r * 0.7}L${r * 0.1} ${-r * 0.7}L${r * 0.14} 0Z" fill="#7d5233"/>
    <circle cx="0" cy="${-r * 1.25}" r="${r}" fill="${escuro}"/>
    <circle cx="${-r * 0.12}" cy="${-r * 1.39}" r="${r * 0.84}" fill="${claro}"/>
    <circle cx="${-r * 0.34}" cy="${-r * 1.66}" r="${r * 0.34}" fill="${brilho}"/>`;
}

// Pé de café com os frutos maduros.
function cafe(r) {
  return `
    <ellipse cx="${r * 0.35}" cy="${r * 0.05}" rx="${r * 1.15}" ry="${r * 0.28}" fill="#a83a63" opacity=".22"/>
    <path d="M${-r} 0C${-r * 1.2} ${-r * 0.9} ${-r * 0.55} ${-r * 1.55} 0 ${-r * 1.55}C${r * 0.55} ${-r * 1.55} ${r * 1.2} ${-r * 0.9} ${r} 0Z" fill="#37896d"/>
    <path d="M${-r * 0.88} ${-r * 0.12}C${-r * 1.02} ${-r * 0.9} ${-r * 0.5} ${-r * 1.42} ${-r * 0.06} ${-r * 1.42}C${r * 0.38} ${-r * 1.38} ${r * 0.72} ${-r * 0.9} ${r * 0.62} ${-r * 0.12}Z" fill="#62bb92"/>
    ${[[-0.4, -0.92], [0.22, -0.98], [-0.14, -0.42], [0.4, -0.48]].map(([x, y]) => `<circle cx="${x * r}" cy="${y * r}" r="${r * 0.2}" fill="#e2583e"/>`).join('')}`;
}

module.exports = {
  conventoDaPenha, terceiraPonte, pedraAzul, picoDaBandeira, pontoesDePancas, fradeEFreira,
  dunasDeItaunas, casarioDeSaoMateus, tartaruga, baleiaJubarte, barquinho, budaDeIbiracu, beijaFlor, cachoeiro,
  navio, congo, sanfona, guardaSol,
  copas, palmeira, montanha, arvore, cafe,
};
