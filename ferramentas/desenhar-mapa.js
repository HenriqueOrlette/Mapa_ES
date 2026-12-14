// Desenha o mapa ilustrado do ES e grava em site/mapa/.
// Tudo nasce de dados reais (contorno do IBGE, relevo, rios do OpenStreetMap); o estilo é que é nosso.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const turf = require('@turf/turf');
const geo = require('./desenho/geografia');
const { COR } = require('./desenho/cores');
const marcos = require('./desenho/marcos');

const { px, caminho, simplificar, arredondar, aneis, semRepetir, dentro, LARGURA, ALTURA } = geo;
const SAIDA = path.join(__dirname, '..', 'site', 'mapa');

// ---------------------------------------------------------------- contornos
const municipios = geo.lerJson('es-municipios.geojson');
const uniao = turf.union(turf.featureCollection(municipios.features));
const anelEs = aneis(uniao).sort((a, b) => b.length - a.length)[0];
const contornoEs = arredondar(simplificar(semRepetir(anelEs).map(px), 1.4), 1);
const caminhoEs = caminho(contornoEs);

const vizinhos = ['mg', 'ba', 'rj'].flatMap((uf) => aneis(geo.lerJson(`uf-${uf}.geojson`)));
const caminhoVizinhos = vizinhos.map((anel) => caminho(arredondar(simplificar(semRepetir(anel).map(px), 2), 1))).join('');

// Trecho do contorno que é praia: da divisa com a Bahia até a foz do Itabapoana.
function trechoDePraia() {
  const maisPerto = (alvo) => contornoEs.reduce((melhor, p, i) => {
    const d = Math.hypot(p[0] - alvo[0], p[1] - alvo[1]);
    return d < melhor.d ? { d, i } : melhor;
  }, { d: Infinity, i: 0 }).i;
  const a = maisPerto(px([-39.665, -18.33]));
  const b = maisPerto(px([-40.958, -21.303]));
  const ida = a <= b ? contornoEs.slice(a, b + 1) : [...contornoEs.slice(a), ...contornoEs.slice(0, b + 1)];
  const volta = a <= b ? [...contornoEs.slice(b), ...contornoEs.slice(0, a + 1)] : contornoEs.slice(b, a + 1);
  const leste = (pontos) => pontos.reduce((s, p) => s + p[0], 0) / pontos.length;
  return leste(ida) > leste(volta) ? ida : volta;
}
const praia = caminho(trechoDePraia(), false);

// ---------------------------------------------------------------- rios e lagoas
const LARGURA_RIO = {
  'Rio Doce': 15, 'Rio São Mateus': 8, 'Rio Cricaré': 6, 'Rio Cotaxé': 6, 'Rio Itapemirim': 7, 'Rio Itabapoana': 7,
  'Rio Itaúnas': 5, 'Rio Jucu': 7, 'Rio Jucu Braço Norte': 4.5, 'Rio Santa Maria da Vitória': 6, 'Rio Guandu': 4.5,
  'Rio São José': 5, 'Rio Barra Seca': 4.5, 'Rio Benevente': 5, 'Rio Piraquê-Açu': 5, 'Rio Pancas': 4, 'Rio Castelo': 4,
  'Rio Novo': 4, 'Rio Santa Joana': 4, 'Rio Muqui do Sul': 4,
};
const aguas = geo.lerJson('aguas.json');

// O mapa de origem corta os rios em pedaços; aqui as pontas próximas voltam a se encontrar.
function emendar(linhas, alcance = 95) {
  const soltas = linhas.map((l) => [...l]);
  for (;;) {
    let melhor = null;
    for (let i = 0; i < soltas.length; i++) {
      for (let j = i + 1; j < soltas.length; j++) {
        const [a, b] = [soltas[i], soltas[j]];
        const opcoes = [[a[a.length - 1], b[0], 0], [a[0], b[b.length - 1], 1], [a[0], b[0], 2], [a[a.length - 1], b[b.length - 1], 3]];
        for (const [p, q, modo] of opcoes) {
          const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
          if (d < alcance && (!melhor || d < melhor.d)) melhor = { d, i, j, modo };
        }
      }
    }
    if (!melhor) return soltas;
    const { i, j, modo } = melhor;
    const [a, b] = [soltas[i], soltas[j]];
    soltas[i] = [() => [...a, ...b], () => [...b, ...a], () => [...a.reverse(), ...b], () => [...a, ...b.reverse()]][modo]();
    soltas.splice(j, 1);
  }
}

function desenharRios() {
  return aguas.rios
    .filter((rio) => LARGURA_RIO[rio.nome])
    .map((rio) => {
      const pedacos = rio.linhas.map((linha) => linha.map(px)).filter((linha) => linha.some((p) => dentro(p, contornoEs)));
      const d = emendar(pedacos)
        .map((linha) => caminho(arredondar(simplificar(linha, 1.6), 2, false), false))
        .join('');
      return `<path d="${d}" stroke-width="${LARGURA_RIO[rio.nome]}"/>`;
    })
    .join('');
}

function desenharLagoas() {
  const area = (anel) => Math.abs(anel.reduce((s, [x, y], i) => {
    const [x2, y2] = anel[(i + 1) % anel.length];
    return s + x * y2 - x2 * y;
  }, 0) / 2);
  return aguas.lagoas
    .flatMap((lagoa) => lagoa.poligonos)
    .map((poligono) => semRepetir(poligono[0]).map(px))
    .filter((anel) => {
      const contorno = anel.reduce((s, p, i) => s + Math.hypot(p[0] - anel[(i + 1) % anel.length][0], p[1] - anel[(i + 1) % anel.length][1]), 0);
      const compacta = (4 * Math.PI * area(anel)) / contorno ** 2; // 1 = círculo; perto de 0 = galhos
      return area(anel) > 260 && compacta > 0.06 && dentro(anel[0], contornoEs);
    })
    .map((anel) => caminho(arredondar(simplificar(anel, 1), 1)))
    .join('');
}

// ---------------------------------------------------------------- relevo em camadas, como papel recortado
async function lerAltitude() {
  const { altitude, colunas, linhas } = await geo.lerRelevo();
  const macio = geo.suavizar(altitude, colunas, linhas, 7);
  const em = ([x, y]) => {
    const [i, j] = geo.paraGrade([x, y]);
    return macio[Math.round(j) * colunas + Math.round(i)] || 0;
  };
  return { macio, colunas, linhas, em };
}

async function desenharRelevo({ macio, colunas, linhas }) {
  const camadas = await geo.curvasDeNivel(macio, colunas, linhas, [150, 360, 620, 900], 1500);
  const cores = [COR.rosa2, COR.rosa3, COR.rosa4, COR.rosa5];
  return camadas.map(({ caminho: d }, i) => `
    <path d="${d}" fill="${COR.rosaSombra}" opacity=".30" transform="translate(5 9)"/>
    <path d="${d}" fill="${cores[i]}"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.5"/>`).join('');
}

// ---------------------------------------------------------------- marcos: onde cada desenho se apoia
// [nome, longitude, latitude, escala, meia largura e altura ocupadas (em px do desenho), espelhar]
const NO_MAR = [
  ['terceiraPonte', -40.262, -20.452, 0.84, [0, 0]],
  ['conventoDaPenha', -39.47, -20.515, 0.74, [240, 400]],
  ['dunasDeItaunas', -39.56, -18.47, 0.78, [165, 130]],
  ['sanfona', -39.17, -18.53, 0.62, [90, 80]],
  ['tartaruga', -39.42, -19.74, 0.8, [100, 80]],
  ['congo', -39.66, -20.07, 0.72, [100, 150]],
  ['baleiaJubarte', -38.86, -19.18, 0.92, [140, 170]],
  ['navio', -38.83, -20.12, 0.7, [130, 100]],
  ['barquinho', -39.22, -19.02, 0.55, [90, 110]],
  ['guardaSol', -40.16, -20.83, 0.62, [75, 130]],
  ['barquinho', -39.62, -21.02, 0.72, [90, 110]],
];
const NA_TERRA = [
  ['picoDaBandeira', -41.77, -20.47, 0.8, [150, 265]],
  ['pedraAzul', -41.0, -20.47, 0.72, [125, 230]],
  ['fradeEFreira', -40.93, -20.93, 0.56, [116, 160]],
  ['cachoeiro', -41.29, -20.83, 0.52, [88, 165]],
  ['pontoesDePancas', -40.86, -19.27, 0.82, [128, 205]],
  ['budaDeIbiracu', -40.47, -19.83, 0.72, [78, 185]],
  ['beijaFlor', -40.73, -19.99, 0.72, [125, 155]],
  ['casarioDeSaoMateus', -40.17, -18.79, 0.62, [152, 110]],
];

// Cidades onde os mastros vão nascer: o chão em volta fica livre.
const CIDADES = {
  Vitória: [-40.31, -20.31], Aracruz: [-40.27, -19.82], Linhares: [-40.06, -19.39], 'São Mateus': [-39.85, -18.72],
  Itaúnas: [-39.71, -18.42], Cachoeiro: [-41.13, -20.85], Guarapari: [-40.49, -20.66], Colatina: [-40.63, -19.54],
  'Nova Venécia': [-40.4, -18.71],
};

const apoiar = ([nome, lon, lat, escala]) => {
  const [x, y] = px([lon, lat]);
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${escala})">${marcos[nome]()}</g>`;
};
const ocupado = ([, lon, lat, escala, [meia, alto]]) => {
  const [x, y] = px([lon, lat]);
  return { x0: x - meia * escala - 8, x1: x + meia * escala + 8, y0: y - alto * escala - 6, y1: y + 16 };
};

// Sorteio com semente: o mapa sai igual toda vez que é desenhado.
function criarSorte(semente) {
  let s = semente;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function plantar(altitude) {
  const sorte = criarSorte(1535); // ano da chegada a Vila Velha
  const caixas = NA_TERRA.map(ocupado);
  const cidades = Object.values(CIDADES).map(px);
  const pontosDeRio = aguas.rios.filter((r) => LARGURA_RIO[r.nome]).flatMap((r) => r.linhas.flatMap((l) => l.map(px)));
  const grade = new Map();
  for (const [x, y] of pontosDeRio) grade.set(`${Math.round(x / 14)},${Math.round(y / 14)}`, true);
  const temRio = (x, y, folga) => {
    const n = Math.ceil(folga / 14);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (grade.has(`${Math.round(x / 14) + i},${Math.round(y / 14) + j}`)) return true;
    return false;
  };
  const livre = (x, y, l, h) => {
    if (caixas.some((c) => x + l > c.x0 && x - l < c.x1 && y > c.y0 && y - h < c.y1)) return false;
    if (cidades.some(([cx, cy]) => Math.abs(cx - x) < l + 26 && y > cy - 14 && y - h < cy + 14)) return false;
    return [[x - l, y], [x + l, y], [x, y - h * 0.6], [x, y + 8]].every((p) => dentro(p, contornoEs));
  };

  const itens = [];
  const longe = (x, y, d) => itens.every((i) => Math.hypot(i.x - x, (i.y - y) * 1.35) > (d + i.d) / 2);
  const tentar = (vezes, criar) => {
    for (let t = 0; t < vezes; t++) {
      const x = sorte() * LARGURA;
      const y = sorte() * ALTURA;
      if (!dentro([x, y], contornoEs)) continue;
      const item = criar(x, y, altitude.em([x, y]));
      if (!item) continue;
      if (!livre(x, y, item.l, item.h) || temRio(x, y - 4, item.folga) || !longe(x, y, item.d)) continue;
      itens.push({ x, y, ...item });
    }
  };

  const serra = ['#d7698d', '#ab4169', '#fbcfdb'];
  const serraAlta = ['#c4527b', '#8f3058', '#f5b3c7'];
  tentar(60000, (x, y, alt) => {
    if (alt < 520) return null;
    const h = 44 + Math.min(1, (alt - 520) / 900) * 62 * (0.75 + sorte() * 0.5);
    const l = h * (0.62 + sorte() * 0.22);
    return { l, h, d: l * 1.9, folga: 12, desenho: marcos.montanha(l, h, sorte, alt > 820 ? serraAlta : serra) };
  });
  // Mata de Sooretama e da Reserva da Vale: a maior mancha verde do estado.
  const mata = px([-40.06, -19.06]);
  tentar(26000, (x, y) => {
    const dentroDaMata = Math.hypot((x - mata[0]) / 165, (y - mata[1]) / 92) < 1;
    if (!dentroDaMata) return null;
    const r = 14 + sorte() * 7;
    return { l: r, h: r * 2.2, d: r * 1.12, folga: 13, desenho: marcos.arvore(r, sorte) };
  });
  // Café no noroeste e na serra.
  tentar(9000, (x, y, alt) => {
    if (alt < 130 || alt > 560) return null;
    const r = 14 + sorte() * 4;
    return { l: r, h: r * 1.6, d: 104, folga: 16, desenho: marcos.cafe(r) };
  });
  // Árvores soltas e bosques nas baixadas.
  tentar(16000, (x, y, alt) => {
    if (alt > 640) return null;
    const bosque = Math.sin(x / 87) * Math.cos(y / 71) + Math.sin((x + y) / 133);
    if (bosque < 0.35 && sorte() > 0.12) return null;
    const r = 11 + sorte() * 8;
    return { l: r, h: r * 2.2, d: bosque > 0.35 ? 46 : 92, folga: 16, desenho: marcos.arvore(r, sorte) };
  });

  const marcosDaTerra = NA_TERRA.map((m) => ({ y: px([m[1], m[2]])[1], svg: apoiar(m) }));
  return [...itens.map((i) => ({ y: i.y, svg: `<g transform="translate(${i.x.toFixed(1)} ${i.y.toFixed(1)})">${i.desenho}</g>` })), ...marcosDaTerra]
    .sort((a, b) => a.y - b.y)
    .map((i) => i.svg)
    .join('');
}

// Minas, Rio e Bahia ganham serras quase apagadas, só para o estado não flutuar no vazio.
function serrasVizinhas(altitude) {
  const sorte = criarSorte(1889);
  const terra = vizinhos.map((anel) => semRepetir(anel).map(px));
  const picos = [];
  for (let t = 0; t < 22000; t++) {
    const x = 40 + sorte() * (LARGURA - 900);
    const y = 60 + sorte() * (ALTURA - 120);
    const alt = altitude.em([x, y]);
    if (alt < 330) continue;
    const h = 46 + Math.min(1, (alt - 330) / 700) * 62 * (0.7 + sorte() * 0.5);
    const l = h * (0.66 + sorte() * 0.2);
    const base = [[x - l, y], [x + l, y], [x, y]];
    if (!terra.some((anel) => base.every((p) => dentro(p, anel)))) continue;
    if ([[x - l - 46, y], [x + l + 46, y], [x, y + 60], [x, y - h - 60], [x + l + 30, y - h]].some((p) => dentro(p, contornoEs))) continue;
    if (picos.some((p) => Math.hypot(p.x - x, (p.y - y) * 1.35) < (p.l + l) * 1.35)) continue;
    picos.push({ x, y, l, h, svg: marcos.montanha(l, h, sorte, ['#e2ebf1', '#d3e0e9', '#ffffff']) });
  }
  return picos.sort((a, b) => a.y - b.y).map((p) => `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})">${p.svg}</g>`).join('');
}

function desenharOndas() {
  const sorte = criarSorte(28);
  const caixas = NO_MAR.map(ocupado);
  const [x0, y0] = px([-40.262, -20.452]);
  caixas.push({ x0, x1: x0 + 480, y0: y0 - 130, y1: y0 + 20 });
  const terra = vizinhos.map((anel) => semRepetir(anel).map(px));
  const ondas = [];
  for (let t = 0; t < 5000; t++) {
    const x = 1000 + sorte() * (LARGURA - 1090);
    const y = 90 + sorte() * (ALTURA - 180);
    if (dentro([x, y], contornoEs) || terra.some((anel) => dentro([x, y], anel))) continue;
    if ([[-70, 0], [70, 0], [0, -50], [0, 50]].some(([dx, dy]) => dentro([x + dx, y + dy], contornoEs) || terra.some((anel) => dentro([x + dx, y + dy], anel)))) continue;
    if (caixas.some((c) => x + 60 > c.x0 && x - 60 < c.x1 && y + 20 > c.y0 && y - 20 < c.y1)) continue;
    if (ondas.some((o) => Math.hypot(o.x - x, (o.y - y) * 1.5) < 250)) continue;
    ondas.push({ x, y, e: 0.8 + sorte() * 0.5 });
  }
  return ondas.map(({ x, y, e }) => `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${e.toFixed(2)})" d="M-34 0C-26 -13 -14 -13 -6 0C2 -13 14 -13 22 0C28 -9 34 -11 40 -9"/>`).join('');
}

// ---------------------------------------------------------------- o que o site precisa saber sobre o desenho
const LEGENDAS = {
  conventoDaPenha: 'Convento da Penha', dunasDeItaunas: 'Dunas de Itaúnas', tartaruga: 'Tartarugas de Regência',
  congo: 'Congo capixaba', picoDaBandeira: 'Pico da Bandeira', pedraAzul: 'Pedra Azul', fradeEFreira: 'O Frade e a Freira',
  cachoeiro: 'Pedra do Itabira', pontoesDePancas: 'Pontões de Pancas', budaDeIbiracu: 'Buda de Ibiraçu',
  beijaFlor: 'Beija-flores de Santa Teresa', casarioDeSaoMateus: 'Porto de São Mateus', baleiaJubarte: 'Baleias-jubarte',
};

function dadosDoMapa() {
  const { oeste, leste, norte, sul } = geo.AREA;
  const n4 = (v) => Math.round(v * 1e4) / 1e4;
  const enxugar = (anel) => [...simplificar(anel, 0.004), anel[0]].map(([lon, lat]) => [n4(lon), n4(lat)]);
  const terra = (uf, aneisDaTerra) => ({
    type: 'Feature',
    properties: { uf },
    geometry: { type: 'MultiPolygon', coordinates: aneisDaTerra.map((anel) => [enxugar(semRepetir(anel))]) },
  });
  return {
    cantos: [[oeste, norte], [leste, norte], [leste, sul], [oeste, sul]],
    legendas: [...NO_MAR, ...NA_TERRA].filter(([nome]) => LEGENDAS[nome]).map(([nome, lon, lat]) => ({ texto: LEGENDAS[nome], lon, lat })),
    terras: {
      type: 'FeatureCollection',
      features: [...['mg', 'ba', 'rj'].map((uf) => terra(uf, aneis(geo.lerJson(`uf-${uf}.geojson`)))), terra('es', [anelEs])],
    },
  };
}

// ---------------------------------------------------------------- montagem
async function montar() {
  const altitude = await lerAltitude();
  const relevo = await desenharRelevo(altitude);
  const divisas = municipios.features
    .flatMap((f) => aneis(f))
    .map((anel) => caminho(arredondar(simplificar(semRepetir(anel).map(px), 1.8), 1)))
    .join('');
  const litoral = caminhoVizinhos + caminhoEs;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${LARGURA}" height="${ALTURA}" viewBox="0 0 ${LARGURA} ${ALTURA}">
  <defs>
    <clipPath id="es"><path d="${caminhoEs}"/></clipPath>
    <linearGradient id="sumir" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000"/><stop offset=".07" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#000"/>
    </linearGradient>
    <mask id="bordas" maskUnits="userSpaceOnUse" x="0" y="0" width="${LARGURA}" height="${ALTURA}"><rect width="100%" height="100%" fill="url(#sumir)"/></mask>
    <linearGradient id="sumirNoOeste" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".14" stop-color="#000" stop-opacity="0"/></linearGradient>
    <mask id="bordasDaTerra" maskUnits="userSpaceOnUse" x="0" y="0" width="${LARGURA}" height="${ALTURA}"><rect width="100%" height="100%" fill="url(#sumir)"/><rect width="100%" height="100%" fill="url(#sumirNoOeste)"/></mask>
    <filter id="borrao" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="16"/></filter>
  </defs>
  <g stroke-linejoin="round" stroke-linecap="round" fill="none" mask="url(#bordas)">
    <path d="${litoral}" stroke="${COR.mar2}" stroke-width="330"/>
    <path d="${litoral}" stroke="${COR.mar3}" stroke-width="180"/>
    <path d="${litoral}" stroke="${COR.mar4}" stroke-width="76"/>
  </g>
  <path d="${caminhoVizinhos}" fill="${COR.vizinho}" stroke="${COR.vizinho}" stroke-width="12" stroke-linejoin="round"/>
  <g mask="url(#bordasDaTerra)">${serrasVizinhas(altitude)}</g>
  <path d="${caminhoEs}" fill="${COR.sombra}" opacity=".35" transform="translate(18 34)" filter="url(#borrao)"/>
  <path d="${praia}" fill="none" stroke="${COR.areia}" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/>
  ${[18, 15, 12, 9, 6, 3].map((d) => `<path d="${caminhoEs}" fill="${COR.rosaLateral}" transform="translate(0 ${d})"/>`).join('')}
  <path d="${caminhoEs}" fill="${COR.rosa1}"/>
  <g clip-path="url(#es)">
    ${relevo}
    <path d="${divisas}" fill="none" stroke="#fff" stroke-width="2.2" stroke-opacity=".5" stroke-linejoin="round"/>
    <g fill="none" stroke="${COR.rio}" stroke-linejoin="round" stroke-linecap="round">${desenharRios()}</g>
    <path d="${desenharLagoas()}" fill="${COR.rio}"/>
  </g>
  <path d="${caminhoEs}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
  <g fill="none" stroke="#a8dbef" stroke-opacity=".6" stroke-width="5.5" stroke-linecap="round">${desenharOndas()}</g>
  ${NO_MAR.map(apoiar).join('')}
  ${plantar(altitude)}
</svg>`;

  fs.mkdirSync(SAIDA, { recursive: true });
  const imagem = sharp(Buffer.from(svg), { unlimited: true });
  const opcoes = { quality: 86, alphaQuality: 90, effort: 6, smartSubsample: true };
  const pesos = [];
  for (const largura of [1000, 1600, 3000]) {
    const { size } = await imagem.clone().resize(largura).webp(opcoes).toFile(path.join(SAIDA, `es-${largura}.webp`));
    pesos.push(`${largura} px: ${Math.round(size / 1024)} KB`);
  }
  fs.writeFileSync(path.join(SAIDA, 'mapa.json'), JSON.stringify(dadosDoMapa()));
  if (process.argv.includes('--conferir')) {
    await imagem.clone().flatten({ background: COR.mar }).png().toFile(path.join(__dirname, '..', 'dados-brutos', 'mapa.png'));
  }
  console.log(`Prancha de ${LARGURA} x ${ALTURA}. ${pesos.join(', ')}`);
}

montar().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
