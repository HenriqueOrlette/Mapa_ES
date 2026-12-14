// O mapa: o estado desenhado, o mergulho até as ruas e os mastros que marcam onde tem programação.
import { estiloDoMapa, ZOOM_DA_TROCA } from './estilo-das-ruas.js';
import { TIPOS, nomeDoGrupo } from './agenda.js';
import { icone } from './icones.js';
import { esc } from './html.js';

const { maplibregl } = window;

// O estado inteiro, com folga à direita para caber o Convento.
const ESTADO = [[-41.98, -21.42], [-38.98, -17.8]];
const LIMITES = [[-44.6, -23], [-36.4, -16]];
const LARGURA_DO_DESENHO = 4.2; // graus de longitude cobertos pela prancha
const TAMANHOS = [1000, 1600, 3000];

const NOMES_DISTANTES = [
  ['Minas Gerais', -42.12, -19.28, 'terra'], ['Bahia', -40.45, -17.62, 'terra'], ['Rio de Janeiro', -41.72, -21.62, 'terra'],
  ['Oceano Atlântico', -38.98, -21.2, 'mar'],
];

const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pixelsPorGrau = (zoom) => (512 * 2 ** zoom) / 360;
const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

// De perto o mapa inclina, e os mastros parecem fincados no chão.
const inclinacao = (zoom) => limitar((zoom - 11) * 13, 0, 54);

function tamanhoDoDesenho(zoom) {
  const preciso = LARGURA_DO_DESENHO * pixelsPorGrau(Math.min(zoom, ZOOM_DA_TROCA[1])) * Math.min(window.devicePixelRatio || 1, 3);
  return TAMANHOS.find((t) => t >= preciso * 0.85) || TAMANHOS[TAMANHOS.length - 1];
}

// ---------------------------------------------------------------- mastros
function desenhoDoMastro(cor, sombra) {
  return `<svg class="mastro__desenho" viewBox="0 0 64 98" aria-hidden="true" focusable="false">
    <ellipse cx="34" cy="93" rx="11" ry="3.6" fill="#14304d" opacity=".3"/>
    <path d="M32 9V92" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
    <path d="M32 9V92" stroke="#14304d" stroke-width="4.4" stroke-linecap="round"/>
    <circle cx="32" cy="7" r="5.6" fill="#e2583e" stroke="#fff" stroke-width="2"/>
    <g class="mastro__pano">
      <path d="M8 19C4 27 11 33 7 43" fill="none" stroke="#3795c8" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M56 19C60 27 53 33 57 43" fill="none" stroke="#f48fb1" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M11 18H53V66L32 56L11 66Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
      <path d="M11 18H53V66L32 56L11 66Z" fill="${cor}"/>
      <path d="M43 18H53V66L43 61.2Z" fill="${sombra}"/>
    </g>
    <path d="M7 18H57" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
    <path d="M7 18H57" stroke="#14304d" stroke-width="4.4" stroke-linecap="round"/>
  </svg>`;
}

const escurecer = (hex) => `#${hex.slice(1).match(/../g).map((c) => Math.round(parseInt(c, 16) * 0.8).toString(16).padStart(2, '0')).join('')}`;

function criarMastro(grupo, aoClicar) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `mastro ${grupo.lugares.length > 1 ? 'mastro--grupo' : 'mastro--lugar'}`;
  const total = grupo.total;
  const porte = total > 30 ? 1.3 : total > 12 ? 1.16 : total > 3 ? 1.04 : 0.94;
  el.style.setProperty('--porte', grupo.lugares.length > 1 ? porte : 1);
  const cor = grupo.lugares.length > 1 ? '#ffc93c' : TIPOS[grupo.tipo].cor;
  const miolo = grupo.lugares.length > 1
    ? `<span class="mastro__numero">${total}</span>`
    : `${icone(grupo.tipo, 'mastro__icone')}${total > 1 ? `<span class="mastro__selo">${total}</span>` : ''}`;
  el.innerHTML = `<span class="mastro__corpo">${desenhoDoMastro(cor, grupo.lugares.length > 1 ? '#f0ab1f' : escurecer(cor))}${miolo}</span><span class="mastro__nome">${esc(grupo.nome)}</span>`;
  const quantos = grupo.contaLugares ? '' : `${total} na programação`;
  el.setAttribute('aria-label', grupo.lugares.length > 1
    ? `${grupo.nome}: ${[quantos, `${grupo.lugares.length} lugares`].filter(Boolean).join(', em ')}. Aproximar.`
    : `${[`${grupo.lugares[0].nome}, ${grupo.lugares[0].cidade}`, quantos].filter(Boolean).join(': ')}. Abrir.`);
  el.addEventListener('click', (evento) => {
    evento.stopPropagation();
    aoClicar(grupo);
  });
  return el;
}

// Junta os lugares que ficariam encavalados neste zoom, começando pelos que têm mais coisa.
// O número do mastro é a soma dos programas. Se ninguém do grupo tem programa, é a quantidade de lugares.
function agrupar(lugares, zoom) {
  const raio = zoom >= 16.4 ? 30 : zoom >= 14 ? 58 : 66;
  const escala = pixelsPorGrau(zoom);
  const restam = [...lugares].sort((a, b) => b.total - a.total || a.id.localeCompare(b.id));
  const grupos = [];
  while (restam.length) {
    const centro = restam.shift();
    const membros = [centro];
    for (let i = restam.length - 1; i >= 0; i--) {
      const dx = (restam[i].lon - centro.lon) * escala;
      const dy = ((restam[i].lat - centro.lat) * escala) / Math.cos((centro.lat * Math.PI) / 180);
      if (Math.hypot(dx, dy) < raio) membros.push(...restam.splice(i, 1));
    }
    const programas = membros.reduce((s, m) => s + m.total, 0);
    grupos.push({
      id: membros.map((m) => m.id).sort().join('+'),
      lugares: membros,
      total: programas || membros.length,
      contaLugares: !programas,
      nome: nomeDoGrupo(membros, zoom),
      tipo: centro.tipo,
      lon: centro.lon,
      lat: centro.lat,
    });
  }
  return grupos;
}

// ---------------------------------------------------------------- o mapa
export function criarMapa(elemento, dadosDoMapa, { aoEscolherLugar, aoMudarVista, coberto, margem }) {
  let tamanhoAtual = null;
  let destino = null; // para onde o voo em curso está indo
  const mapa = new maplibregl.Map({
    container: elemento,
    style: estiloDoMapa(dadosDoMapa, `mapa/es-${TAMANHOS[0]}.webp`),
    center: [-40.5, -19.6],
    zoom: 6.5,
    maxBounds: LIMITES,
    minZoom: 5.6,
    maxZoom: 18.5,
    maxPitch: 60,
    renderWorldCopies: false,
    attributionControl: false,
    dragRotate: true,
    fadeDuration: 200,
    locale: {
      'Map.Title': 'Mapa do Espírito Santo',
      'AttributionControl.ToggleAttribution': 'Mostrar ou esconder os créditos do mapa',
      'CooperativeGesturesHandler.WindowsHelpText': 'Use Ctrl + rolagem para aproximar o mapa',
    },
  });
  mapa.jumpTo(enquadrarEstado());
  mapa.touchPitch.disable();
  mapa.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: 'Contorno: IBGE. Relevo: Mapzen/AWS' }), 'bottom-right');

  // A câmera que mostra uma área inteira no pedaço livre do mapa, com um respiro em volta.
  // A conta é feita aqui porque a do MapLibre usa a folga de agora, e a gaveta pode ter acabado de mudar.
  function camera(cantos, respiro, maxZoom = 22) {
    const folga = coberto();
    const [a, b] = cantos.map((canto) => maplibregl.MercatorCoordinate.fromLngLat(canto)); // sudoeste e nordeste
    const largura = elemento.clientWidth - folga.left - folga.right - respiro.left - respiro.right;
    const altura = elemento.clientHeight - folga.top - folga.bottom - respiro.top - respiro.bottom;
    const apertado = largura <= 0 || altura <= 0; // tela baixa demais para o respiro: mostra o meio da área
    const zoom = Math.min(maxZoom, apertado ? 12 : Math.log2(Math.min(largura / (b.x - a.x), altura / (a.y - b.y)) / 512));
    const mundo = 512 * 2 ** zoom;
    const x = (a.x + b.x) / 2 - (respiro.left - respiro.right) / 2 / mundo;
    const y = (a.y + b.y) / 2 - (respiro.top - respiro.bottom) / 2 / mundo;
    return { center: new maplibregl.MercatorCoordinate(x, y).toLngLat(), zoom, padding: folga };
  }
  function enquadrarEstado() {
    return camera(ESTADO, margem(true));
  }

  // No celular os créditos se recolhem no "i" depois de alguns segundos.
  if (elemento.clientWidth < 620) {
    setTimeout(() => elemento.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'), 5000);
  }

  // Em pleno voo, o que conta é para onde o mapa está indo.
  const noEstado = () => (destino ? destino.zoom : mapa.getZoom()) < ZOOM_DA_TROCA[0] - 0.9;

  function trocarDesenho() {
    const ideal = tamanhoDoDesenho(mapa.getZoom());
    if (tamanhoAtual !== null && ideal <= tamanhoAtual) return; // nunca volta para uma versão menor
    const fonte = mapa.getSource('desenho');
    if (!fonte) return;
    tamanhoAtual = ideal;
    fonte.updateImage({ url: `mapa/es-${ideal}.webp` });
  }
  mapa.once('style.load', trocarDesenho);
  mapa.on('zoomend', trocarDesenho);

  // ---------------------------------------------- nomes sobre o desenho
  const nomes = [
    ...NOMES_DISTANTES.map(([texto, lon, lat, onde]) => ({ texto, lon, lat, classe: `nome-distante nome-distante--${onde}`, de: 0, ate: 8.6 })),
    ...dadosDoMapa.legendas.map((l) => ({ ...l, classe: 'legenda', de: 7.1, ate: ZOOM_DA_TROCA[1] - 0.5 })),
  ].map((item) => {
    const el = document.createElement('div');
    el.className = item.classe;
    el.innerHTML = `<span>${esc(item.texto)}</span>`;
    el.setAttribute('aria-hidden', 'true');
    new maplibregl.Marker({ element: el, anchor: item.classe === 'legenda' ? 'top' : 'center' }).setLngLat([item.lon, item.lat]).addTo(mapa);
    return { ...item, el };
  });
  function mostrarNomes() {
    const zoom = mapa.getZoom();
    for (const { el, de, ate } of nomes) el.classList.toggle('visivel', zoom >= de && zoom <= ate);
  }
  mapa.on('zoom', mostrarNomes);
  mostrarNomes();

  // ---------------------------------------------- mastros na tela
  let lugares = [];
  let escolhido = null;
  let zoomAgrupado = null;
  const naTela = new Map(); // id do grupo -> { marcador, el, grupo }

  // Cada nome procura um canto livre: embaixo do mastro, dos lados do pé ou em cima do pano.
  // As medidas saem da posição no mapa, não da tela, para não depender da animação.
  function arrumarRotulos() {
    const ocupados = [];
    const bate = (a, b) => a.x0 + 3 < b.x1 && a.x1 - 3 > b.x0 && a.y0 + 3 < b.y1 && a.y1 - 3 > b.y0; // encostar de leve pode
    const livre = (area, dono) => !ocupados.some((o) => o.dono !== dono && bate(area, o));
    const itens = [...naTela.values()]
      .map((item) => ({ ...item, pe: mapa.project([item.grupo.lon, item.grupo.lat]), l: item.el.offsetWidth, h: item.el.offsetHeight }))
      .sort((a, b) => Number(b.grupo.id === escolhido) - Number(a.grupo.id === escolhido) || b.grupo.total - a.grupo.total);
    const { clientWidth: largura, clientHeight: altura } = elemento;
    for (const { el, pe, l, h } of itens) {
      el.tabIndex = pe.x > 0 && pe.x < largura && pe.y > 0 && pe.y < altura + h / 2 ? 0 : -1; // o teclado pula quem está fora da tela
      ocupados.push({ dono: el, x0: pe.x - l / 2, x1: pe.x + l / 2, y0: pe.y - h, y1: pe.y - h * 0.3 }); // o pano
      ocupados.push({ dono: el, x0: pe.x - 5, x1: pe.x + 5, y0: pe.y - h * 0.3, y1: pe.y }); // o pau
    }
    for (const { el, pe, h: alturaDoMastro } of itens) {
      const rotulo = el.querySelector('.mastro__nome');
      const [l, h] = [rotulo.offsetWidth, rotulo.offsetHeight];
      const lados = {
        baixo: { x0: pe.x - l / 2, x1: pe.x + l / 2, y0: pe.y - 1, y1: pe.y + h - 1 },
        direita: { x0: pe.x + 9, x1: pe.x + 9 + l, y0: pe.y - h - 2, y1: pe.y - 2 },
        esquerda: { x0: pe.x - 9 - l, x1: pe.x - 9, y0: pe.y - h - 2, y1: pe.y - 2 },
        cima: { x0: pe.x - l / 2, x1: pe.x + l / 2, y0: pe.y - alturaDoMastro - h - 2, y1: pe.y - alturaDoMastro - 2 },
      };
      const lado = Object.keys(lados).find((nome) => livre(lados[nome], el));
      rotulo.dataset.lado = lado || 'baixo';
      rotulo.classList.toggle('escondido', !lado);
      if (lado) ocupados.push({ dono: el, ...lados[lado] });
    }
    for (const { el, classe, lon, lat } of nomes) {
      if (classe !== 'legenda') continue;
      const p = mapa.project([lon, lat]);
      const area = { x0: p.x - el.offsetWidth / 2, x1: p.x + el.offsetWidth / 2, y0: p.y, y1: p.y + el.offsetHeight };
      el.classList.toggle('encoberta', !livre(area, el));
    }
    guardarEspaco();
  }

  // Camadas invisíveis guardam o espaço de cada mastro e do seu nome:
  // assim os nomes de rua e bairro do mapa desviam em vez de passar por baixo.
  mapa.once('style.load', () => {
    const [l, h] = [54, 82];
    mapa.addImage('vazio', { width: l, height: h, data: new Uint8Array(l * h * 4) });
    mapa.addSource('reserva', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    const comum = { type: 'symbol', source: 'reserva', minzoom: 9.8 };
    mapa.addLayer({
      ...comum, id: 'reserva-dos-nomes', filter: ['has', 'lado'],
      layout: {
        'text-field': ['get', 'nome'], 'text-font': ['Noto Sans Bold'], 'text-size': 14.5, 'text-max-width': 60, 'text-padding': 5, 'text-allow-overlap': true,
        'text-anchor': ['match', ['get', 'lado'], 'direita', 'bottom-left', 'esquerda', 'bottom-right', 'cima', 'bottom', 'top'],
        'text-offset': ['match', ['get', 'lado'], 'direita', ['literal', [1.1, 0]], 'esquerda', ['literal', [-1.1, 0]], 'cima', ['literal', [0, -5.8]], ['literal', [0, 0.1]]],
      },
      paint: { 'text-opacity': 0 },
    });
    mapa.addLayer({
      ...comum, id: 'reserva-dos-mastros',
      layout: { 'icon-image': 'vazio', 'icon-anchor': 'bottom', 'icon-size': ['get', 'porte'], 'icon-allow-overlap': true, 'icon-padding': 2 },
    });
    guardarEspaco();
  });

  let espacoGuardado = '';
  function guardarEspaco() {
    const fonte = mapa.getSource('reserva');
    if (!fonte) return;
    const features = [...naTela.values()].map(({ grupo, el }) => {
      const rotulo = el.querySelector('.mastro__nome');
      const visivel = !rotulo.classList.contains('escondido');
      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [grupo.lon, grupo.lat] },
        properties: { nome: grupo.nome, porte: el.offsetWidth / 54, ...(visivel && { lado: rotulo.dataset.lado }) },
      };
    });
    const novo = JSON.stringify(features);
    if (novo === espacoGuardado) return;
    espacoGuardado = novo;
    fonte.setData({ type: 'FeatureCollection', features });
  }

  function fincar({ animar = true } = {}) {
    zoomAgrupado = mapa.getZoom();
    const grupos = agrupar(lugares, zoomAgrupado);
    const novos = new Set(grupos.map((g) => g.id));
    for (const [id, item] of naTela) {
      if (novos.has(id)) continue;
      item.el.classList.add('saindo');
      setTimeout(() => item.marcador.remove(), semMovimento() ? 0 : 160);
      naTela.delete(id);
    }
    const chegando = [];
    for (const grupo of grupos) {
      const atual = naTela.get(grupo.id);
      if (atual && atual.grupo.total === grupo.total && atual.grupo.contaLugares === grupo.contaLugares && atual.grupo.tipo === grupo.tipo && atual.grupo.nome === grupo.nome) continue;
      if (atual) atual.marcador.remove();
      const el = criarMastro(grupo, clicar);
      if (grupo.id === escolhido) el.classList.add('escolhido');
      el.style.zIndex = Math.round((-17 - grupo.lat) * 1000); // quem está mais ao sul fica na frente
      const marcador = new maplibregl.Marker({ element: el, anchor: 'bottom', subpixelPositioning: true }).setLngLat([grupo.lon, grupo.lat]).addTo(mapa);
      naTela.set(grupo.id, { marcador, el, grupo });
      if (!atual) chegando.push({ el, grupo });
    }
    if (animar && !semMovimento()) {
      chegando.sort((a, b) => a.grupo.lat - b.grupo.lat).forEach(({ el }, i) => {
        el.style.setProperty('--espera', `${Math.min(i * 55, 600)}ms`);
        el.classList.add('subindo');
        el.addEventListener('animationend', (e) => {
          if (e.animationName === 'fincar') el.classList.remove('subindo');
        });
      });
    }
    requestAnimationFrame(arrumarRotulos);
  }

  function enquadrar(pontos, maxZoom) {
    const limites = new maplibregl.LngLatBounds();
    pontos.forEach((p) => limites.extend([p.lon, p.lat]));
    return camera(limites.toArray(), margem(false), maxZoom);
  }

  function clicar(grupo) {
    if (grupo.lugares.length === 1) {
      aoEscolherLugar(grupo.lugares[0].id);
      return;
    }
    mexeram = true;
    const { center, zoom } = enquadrar(grupo.lugares, 17);
    voar({ center, zoom: Math.max(zoom - 0.15, mapa.getZoom() + 0.8) });
  }

  let voando = false;
  let mexeram = false; // alguém moveu o mapa por conta própria desde a última vista guardada

  function decolar({ center, zoom, pitch, bearing, offset = [0, 0], padding = coberto() }, opcoes) {
    mapa.stop(); // o voo anterior se encerra antes, para não apagar o destino deste
    voando = true;
    destino = { center, zoom, pitch, bearing, offset };
    mapa.flyTo({ ...destino, padding, ...opcoes });
  }

  function voar({ center, zoom, offset }) {
    const z = Math.min(zoom, 17.6);
    const longe = Math.abs(z - mapa.getZoom());
    decolar({ center, zoom: z, pitch: inclinacao(z), bearing: z > 13 ? -18 : 0, offset }, { duration: limitar(900 + longe * 260, 900, 3200), curve: 1.45 });
  }

  mapa.on('zoom', () => {
    if (!voando && zoomAgrupado !== null && Math.abs(mapa.getZoom() - zoomAgrupado) >= 0.45) fincar();
  });
  mapa.on('moveend', () => {
    voando = false;
    destino = null;
    if (zoomAgrupado !== null && Math.abs(mapa.getZoom() - zoomAgrupado) >= 0.05) fincar();
    else requestAnimationFrame(arrumarRotulos);
    aoMudarVista();
  });
  mapa.on('movestart', (e) => {
    if (!e.originalEvent) return;
    voando = false;
    destino = null;
    mexeram = true;
  });

  // ---------------------------------------------- você está aqui
  let voce = null;
  function marcarVoce({ lat, lon }) {
    if (voce) voce.remove();
    const el = document.createElement('div');
    el.className = 'voce';
    el.innerHTML = '<span>Você</span>';
    voce = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([lon, lat]).addTo(mapa);
  }

  return {
    mapa,
    noEstado,
    mostrar(novos, opcoes) {
      lugares = novos;
      fincar(opcoes);
    },
    escolher(id, { voo = true } = {}) {
      if (escolhido) naTela.get(escolhido)?.el.classList.remove('escolhido');
      escolhido = id;
      if (!id) return;
      naTela.get(id)?.el.classList.add('escolhido');
      const lugar = lugares.find((l) => l.id === id);
      if (voo && lugar) voar({ center: [lugar.lon, lugar.lat], zoom: Math.max(16.4, Math.min(mapa.getZoom(), 17.4)), offset: [0, 40] });
    },
    destacar(id) {
      for (const { el, grupo } of naTela.values()) el.classList.toggle('acenando', Boolean(id) && grupo.lugares.some((l) => l.id === id));
    },
    verEstado() {
      decolar({ ...enquadrarEstado(), pitch: 0, bearing: 0 }, { duration: 1800, curve: 1.3 });
    },
    // Guarda a vista de agora, para o "voltar" devolver o mapa a ela.
    guardarVista() {
      mexeram = false;
      return destino || { center: mapa.getCenter(), zoom: mapa.getZoom(), pitch: mapa.getPitch(), bearing: mapa.getBearing() };
    },
    mexeram: () => mexeram,
    voltarPara(vista) {
      decolar(vista, { duration: limitar(700 + Math.abs(vista.zoom - mapa.getZoom()) * 150, 700, 1900), curve: 1.3 });
    },
    aproximar: (passos, evento) => mapa.easeTo({ zoom: mapa.getZoom() + passos, duration: 300 }, { originalEvent: evento }),
    // Enquadra um conjunto de lugares: uma cidade escolhida ou o que a busca achou.
    irParaLugares(lista) {
      const { center, zoom } = enquadrar(lista, 14.5);
      voar({ center, zoom: zoom - 0.1 });
    },
    irParaPerto(aqui, proximos) {
      const { center, zoom } = enquadrar([aqui, ...proximos], 15.5);
      voar({ center, zoom: zoom - 0.1 });
    },
    marcarVoce,
    ajustarFolga() {
      if (noEstado()) decolar({ ...enquadrarEstado(), pitch: 0, bearing: 0 }, { duration: destino ? 900 : 350 });
      else if (destino) decolar(destino, { duration: 900 }); // a gaveta mudou no meio do voo: ele segue para o mesmo lugar
      else mapa.easeTo({ padding: coberto(), duration: 350 });
    },
    // Quais lugares aparecem no pedaço visível do mapa (sem contar o que a gaveta do celular cobre).
    visiveis(ids) {
      const { clientWidth: w, clientHeight: h } = elemento;
      const embaixo = coberto().bottom;
      return new Set(ids.filter(({ lon, lat }) => {
        const p = mapa.project([lon, lat]);
        return p.x > -6 && p.x < w + 6 && p.y > 10 && p.y < h - embaixo + 60;
      }).map((l) => l.id));
    },
  };
}
