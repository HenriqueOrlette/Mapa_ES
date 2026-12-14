// Lê os dados geográficos brutos e entrega tudo já em pixels da prancha do mapa.
// A prancha usa a mesma projeção do MapLibre (Web Mercator), por isso o desenho encaixa nas ruas.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const BRUTOS = path.join(__dirname, '..', '..', 'dados-brutos');
const lerJson = (nome) => JSON.parse(fs.readFileSync(path.join(BRUTOS, nome), 'utf8'));

const AREA = { oeste: -42.5, leste: -38.3, norte: -17.35, sul: -21.9 };
const LARGURA = 3000;

const mercator = (lat) => Math.asinh(Math.tan((lat * Math.PI) / 180));
const PX_POR_GRAU = LARGURA / (AREA.leste - AREA.oeste);
const PX_POR_RAD = PX_POR_GRAU * (180 / Math.PI);
const ALTURA = Math.round((mercator(AREA.norte) - mercator(AREA.sul)) * PX_POR_RAD);

const px = ([lon, lat]) => [(lon - AREA.oeste) * PX_POR_GRAU, (mercator(AREA.norte) - mercator(lat)) * PX_POR_RAD];
// Na latitude do ES, 1 grau de longitude tem uns 104,8 km.
const PX_POR_KM = PX_POR_GRAU / (111.32 * Math.cos((19.6 * Math.PI) / 180));

// ---------------------------------------------------------------- linhas e polígonos
function simplificar(pontos, tolerancia) {
  if (pontos.length < 3) return pontos;
  const manter = new Uint8Array(pontos.length);
  manter[0] = 1;
  manter[pontos.length - 1] = 1;
  const pilha = [[0, pontos.length - 1]];
  while (pilha.length) {
    const [a, b] = pilha.pop();
    const [ax, ay] = pontos[a];
    const [bx, by] = pontos[b];
    const comprimento = Math.hypot(bx - ax, by - ay);
    let maior = 0;
    let indice = -1;
    for (let i = a + 1; i < b; i++) {
      const [x, y] = pontos[i];
      const d = comprimento ? Math.abs((by - ay) * x - (bx - ax) * y + bx * ay - by * ax) / comprimento : Math.hypot(x - ax, y - ay);
      if (d > maior) {
        maior = d;
        indice = i;
      }
    }
    if (maior > tolerancia) {
      manter[indice] = 1;
      pilha.push([a, indice], [indice, b]);
    }
  }
  return pontos.filter((_, i) => manter[i]);
}

// Chaikin: arredonda os cantos, para o traço parecer feito à mão.
function arredondar(pontos, vezes = 2, fechado = true) {
  let atual = pontos;
  for (let v = 0; v < vezes; v++) {
    const novo = fechado ? [] : [atual[0]];
    const ultimo = fechado ? atual.length : atual.length - 1;
    for (let i = 0; i < ultimo; i++) {
      const [ax, ay] = atual[i];
      const [bx, by] = atual[(i + 1) % atual.length];
      novo.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    if (!fechado) novo.push(atual[atual.length - 1]);
    atual = novo;
  }
  return atual;
}

const n1 = (v) => Math.round(v * 10) / 10;
const caminho = (pontos, fechado = true) => `M${pontos.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}${fechado ? 'Z' : ''}`;

function aneis(geojson) {
  const itens = geojson.features || [geojson];
  return itens.flatMap((item) => {
    const g = item.geometry || item;
    return g.type === 'Polygon' ? g.coordinates : g.coordinates.flat();
  });
}

const semRepetir = (anel) => {
  const [a, b] = [anel[0], anel[anel.length - 1]];
  return a[0] === b[0] && a[1] === b[1] ? anel.slice(0, -1) : anel;
};

function dentro([x, y], anel) {
  let resultado = false;
  for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
    const [xi, yi] = anel[i];
    const [xj, yj] = anel[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) resultado = !resultado;
  }
  return resultado;
}

// ---------------------------------------------------------------- relevo
const BLOCOS = { x0: 195, x1: 200, y0: 281, y1: 287, zoom: 9 };

async function lerRelevo() {
  const colunas = (BLOCOS.x1 - BLOCOS.x0 + 1) * 256;
  const linhas = (BLOCOS.y1 - BLOCOS.y0 + 1) * 256;
  const altitude = new Float32Array(colunas * linhas);
  for (let x = BLOCOS.x0; x <= BLOCOS.x1; x++) {
    for (let y = BLOCOS.y0; y <= BLOCOS.y1; y++) {
      const arquivo = path.join(BRUTOS, 'relevo', `${BLOCOS.zoom}-${x}-${y}.png`);
      const { data, info } = await sharp(arquivo).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      for (let j = 0; j < 256; j++) {
        for (let i = 0; i < 256; i++) {
          const k = (j * 256 + i) * info.channels;
          const destino = (j + (y - BLOCOS.y0) * 256) * colunas + i + (x - BLOCOS.x0) * 256;
          altitude[destino] = Math.max(0, data[k] * 256 + data[k + 1] + data[k + 2] / 256 - 32768);
        }
      }
    }
  }
  return { altitude, colunas, linhas };
}

// Três passadas de média móvel dão quase um borrão gaussiano.
function suavizar(valores, colunas, linhas, raio) {
  let origem = Float32Array.from(valores);
  for (let passada = 0; passada < 3; passada++) {
    const meio = new Float32Array(origem.length);
    for (let y = 0; y < linhas; y++) {
      let soma = 0;
      for (let x = -raio; x <= raio; x++) soma += origem[y * colunas + Math.min(colunas - 1, Math.max(0, x))];
      for (let x = 0; x < colunas; x++) {
        meio[y * colunas + x] = soma / (2 * raio + 1);
        soma += origem[y * colunas + Math.min(colunas - 1, x + raio + 1)] - origem[y * colunas + Math.max(0, x - raio)];
      }
    }
    const fim = new Float32Array(origem.length);
    for (let x = 0; x < colunas; x++) {
      let soma = 0;
      for (let y = -raio; y <= raio; y++) soma += meio[Math.min(linhas - 1, Math.max(0, y)) * colunas + x];
      for (let y = 0; y < linhas; y++) {
        fim[y * colunas + x] = soma / (2 * raio + 1);
        soma += meio[Math.min(linhas - 1, y + raio + 1) * colunas + x] - meio[Math.max(0, y - raio) * colunas + x];
      }
    }
    origem = fim;
  }
  return origem;
}

// Da grade do relevo para os pixels da prancha (as duas são Mercator, então é só escala e deslocamento).
const PX_MUNDO_RELEVO = 256 * 2 ** BLOCOS.zoom;
const ESCALA_RELEVO = (LARGURA / (AREA.leste - AREA.oeste)) * (360 / PX_MUNDO_RELEVO);
const origemRelevoX = ((AREA.oeste + 180) / 360) * PX_MUNDO_RELEVO - BLOCOS.x0 * 256;
const origemRelevoY = ((1 - mercator(AREA.norte) / Math.PI) / 2) * PX_MUNDO_RELEVO - BLOCOS.y0 * 256;
const daGrade = ([i, j]) => [(i - origemRelevoX) * ESCALA_RELEVO, (j - origemRelevoY) * ESCALA_RELEVO];
const paraGrade = ([x, y]) => [x / ESCALA_RELEVO + origemRelevoX, y / ESCALA_RELEVO + origemRelevoY];

async function curvasDeNivel(valores, colunas, linhas, niveis, areaMinima = 900) {
  const { contours } = await import('d3-contour'); // o pacote só existe como módulo ES
  return contours().size([colunas, linhas]).thresholds(niveis)(valores).map((multi) => ({
    nivel: multi.value,
    caminho: multi.coordinates
      .flat()
      .map((anel) => semRepetir(anel).map(daGrade))
      .filter((anel) => {
        let area = 0;
        for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) area += (anel[j][0] + anel[i][0]) * (anel[j][1] - anel[i][1]);
        return Math.abs(area / 2) > areaMinima;
      })
      .map((anel) => caminho(arredondar(simplificar(anel, 1.6), 1)))
      .join(''),
  }));
}

module.exports = {
  AREA, LARGURA, ALTURA, PX_POR_KM,
  px, lerJson, simplificar, arredondar, caminho, aneis, semRepetir, dentro,
  lerRelevo, suavizar, curvasDeNivel, paraGrade,
};
