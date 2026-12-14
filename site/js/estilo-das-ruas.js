// O estilo do mapa: de longe, o estado desenhado; de perto, as ruas de verdade nas mesmas cores.
// A troca acontece entre os zooms 9 e 10,4, onde o desenho some aos poucos por cima das ruas.

export const ZOOM_DA_TROCA = [9, 10.4];

const COR = {
  mar: '#3795c8',
  marPerto: '#63b6dc',
  vizinho: '#f1f5f9',
  es: '#fac3d1',
  // Ao chegar do desenho, rosa e verde ainda vêm cheios; na rua eles clareiam para os nomes aparecerem.
  chaoDeLonge: '#fbd9e2',
  chao: '#fdeaf0',
  quadraDeLonge: '#f9c5d2',
  quadra: '#fbdfe8',
  verde: '#c3e5d4',
  mataDeLonge: '#b4e0c9',
  mata: '#a5d6bd',
  areia: '#ffeccb',
  rua: '#ffffff',
  beiraDaRua: '#f1bccb',
  via: '#fff3d6',
  beiraDaVia: '#e7a3b7',
  trilho: '#c792a6',
  predioBaixo: '#f9ccd9',
  predioAlto: '#e88fab',
  tinta: '#14304d',
  nomeDeRua: '#7a3d58',
};

// Larguras de rua por zoom: [zoom, largura, zoom, largura...]
const largura = (...pares) => ['interpolate', ['exponential', 1.5], ['zoom'], ...pares];
const aparecer = (de, ate, maximo = 1) => ['interpolate', ['linear'], ['zoom'], de, 0, ate, maximo];
const clarear = (longe, perto) => ['interpolate', ['linear'], ['zoom'], 11, longe, 13.5, perto];
const classe = (...nomes) => ['match', ['get', 'class'], nomes, true, false];
const nome = ['coalesce', ['get', 'name:pt'], ['get', 'name']];

const RUAS = [
  { id: 'servico', classes: ['service', 'track'], de: 14.5, beira: largura(14.5, 1, 18, 9, 20, 22), meio: largura(14.5, 0.4, 18, 7, 20, 19) },
  { id: 'local', classes: ['minor', 'unclassified', 'busway'], de: 12.5, beira: largura(12.5, 0.8, 15, 5, 18, 19, 20, 46), meio: largura(12.5, 0.3, 15, 3.6, 18, 16.5, 20, 43) },
  { id: 'coletora', classes: ['tertiary'], de: 11, beira: largura(11, 1, 15, 7.5, 18, 24, 20, 56), meio: largura(11, 0.4, 15, 6, 18, 21.5, 20, 53) },
  { id: 'avenida', classes: ['secondary', 'primary'], de: 9.5, beira: largura(9.5, 1.2, 13, 4.5, 15, 10, 18, 30, 20, 64), meio: largura(9.5, 0.5, 13, 3, 15, 8.2, 18, 27, 20, 61), principal: true },
  { id: 'rodovia', classes: ['trunk', 'motorway'], de: 9, beira: largura(9, 2, 13, 6, 15, 12, 18, 34, 20, 70), meio: largura(9, 1, 13, 4.2, 15, 10, 18, 31, 20, 67), principal: true },
];

function camadasDeRua() {
  const linha = { 'line-cap': 'round', 'line-join': 'round' };
  const filtro = ({ classes }) => ['all', classe(...classes), ['!=', ['get', 'brunnel'], 'tunnel']];
  const beiras = RUAS.map((rua) => ({
    id: `rua-beira-${rua.id}`, type: 'line', source: 'ruas', 'source-layer': 'transportation', minzoom: rua.de, filter: filtro(rua), layout: linha,
    paint: { 'line-color': rua.principal ? COR.beiraDaVia : COR.beiraDaRua, 'line-width': rua.beira },
  }));
  const meios = RUAS.map((rua) => ({
    id: `rua-${rua.id}`, type: 'line', source: 'ruas', 'source-layer': 'transportation', minzoom: rua.de, filter: filtro(rua), layout: linha,
    paint: { 'line-color': rua.principal ? COR.via : COR.rua, 'line-width': rua.meio },
  }));
  return [
    {
      id: 'calcadao', type: 'line', source: 'ruas', 'source-layer': 'transportation', minzoom: 14.5, filter: classe('path', 'pedestrian'), layout: linha,
      paint: { 'line-color': '#fff', 'line-width': largura(14.5, 0.8, 18, 4), 'line-dasharray': [1.4, 1.6] },
    },
    ...beiras, ...meios,
    {
      id: 'trem', type: 'line', source: 'ruas', 'source-layer': 'transportation', minzoom: 11, filter: classe('rail', 'transit'),
      paint: { 'line-color': COR.trilho, 'line-width': largura(11, 0.8, 18, 4), 'line-dasharray': [3, 2] },
    },
  ];
}

const texto = (tamanho, extra = {}) => ({
  'text-field': nome, 'text-font': ['Noto Sans Bold'], 'text-size': tamanho, 'text-max-width': 8, 'text-padding': 6, ...extra,
});

const soMata = ['match', ['get', 'class'], ['wood', 'wetland'], 1, 0];

export function estiloDoMapa({ cantos, terras }, desenho) {
  const [inicio, fim] = ZOOM_DA_TROCA;
  const sumindo = ['interpolate', ['linear'], ['zoom'], inicio, 1, fim, 0];
  return {
    version: 8,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    light: { anchor: 'map', position: [1.4, 210, 38], color: '#ffffff', intensity: 0.32 },
    sources: {
      ruas: {
        type: 'vector', url: 'https://tiles.openfreemap.org/planet',
        attribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> Dados do <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
      },
      terras: { type: 'geojson', data: terras },
      desenho: { type: 'image', url: desenho, coordinates: cantos },
    },
    layers: [
      // O fundo é mar de longe e chão de perto, porque a base de ruas só traz a água.
      { id: 'fundo', type: 'background', paint: { 'background-color': ['interpolate', ['linear'], ['zoom'], 9.2, COR.mar, 10.2, COR.chaoDeLonge, 11, COR.chaoDeLonge, 13.5, COR.chao] } },
      {
        id: 'bairros', type: 'fill', source: 'ruas', 'source-layer': 'landuse', minzoom: 9.5, filter: classe('residential', 'commercial', 'industrial', 'retail', 'suburb', 'quarter', 'neighbourhood'),
        paint: { 'fill-color': clarear(COR.quadraDeLonge, COR.quadra), 'fill-opacity': aparecer(9.5, 10.4) },
      },
      {
        id: 'matas', type: 'fill', source: 'ruas', 'source-layer': 'landcover', minzoom: 9, filter: classe('wood', 'grass', 'wetland', 'farmland'),
        paint: {
          'fill-color': clarear(COR.mataDeLonge, ['match', ['get', 'class'], ['wood'], COR.mata, COR.verde]),
          // Pasto e lavoura só entram de perto: de longe viram uma colcha de retalhos que briga com os mastros.
          'fill-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0, 10, soMata, 12.5, soMata, 13.5, ['match', ['get', 'class'], ['wood', 'wetland'], 1, 0.85]],
        },
      },
      { id: 'areias', type: 'fill', source: 'ruas', 'source-layer': 'landcover', minzoom: 10, filter: classe('sand'), paint: { 'fill-color': COR.areia } },
      { id: 'parques', type: 'fill', source: 'ruas', 'source-layer': 'park', minzoom: 10, paint: { 'fill-color': COR.verde, 'fill-opacity': 0.55 } },
      {
        id: 'pracas', type: 'fill', source: 'ruas', 'source-layer': 'landuse', minzoom: 12, filter: classe('park', 'pitch', 'playground', 'cemetery', 'stadium', 'zoo', 'garden'),
        paint: { 'fill-color': COR.verde },
      },
      {
        id: 'agua', type: 'fill', source: 'ruas', 'source-layer': 'water', minzoom: 7,
        paint: { 'fill-color': ['interpolate', ['linear'], ['zoom'], 9, COR.mar, 12, COR.marPerto] },
      },
      {
        id: 'rios', type: 'line', source: 'ruas', 'source-layer': 'waterway', minzoom: 9, filter: ['!=', ['get', 'brunnel'], 'tunnel'],
        paint: { 'line-color': COR.marPerto, 'line-width': largura(9, 0.8, 14, 3, 18, 10) },
      },
      ...camadasDeRua(),
      // Enquanto o desenho carrega, o estado já aparece na cor certa.
      { id: 'vizinhos', type: 'fill', source: 'terras', maxzoom: fim, filter: ['!=', ['get', 'uf'], 'es'], paint: { 'fill-color': COR.vizinho, 'fill-opacity': sumindo, 'fill-antialias': false } },
      { id: 'estado', type: 'fill', source: 'terras', maxzoom: fim, filter: ['==', ['get', 'uf'], 'es'], paint: { 'fill-color': COR.es, 'fill-opacity': sumindo } },
      { id: 'desenho', type: 'raster', source: 'desenho', maxzoom: fim, paint: { 'raster-opacity': sumindo, 'raster-fade-duration': 0 } },
      {
        id: 'predios', type: 'fill-extrusion', source: 'ruas', 'source-layer': 'building', minzoom: 14,
        paint: {
          'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 5], 0, COR.predioBaixo, 70, COR.predioAlto],
          'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 14, 0, 15, ['coalesce', ['get', 'render_height'], 5]],
          'fill-extrusion-base': ['interpolate', ['linear'], ['zoom'], 14, 0, 15, ['coalesce', ['get', 'render_min_height'], 0]],
          'fill-extrusion-opacity': aparecer(14, 14.8, 0.92),
        },
      },
      {
        id: 'nome-da-agua', type: 'symbol', source: 'ruas', 'source-layer': 'water_name', minzoom: 10.4, filter: ['==', ['geometry-type'], 'Point'],
        layout: texto(13, { 'text-font': ['Noto Sans Italic'] }),
        paint: { 'text-color': '#0f4c75', 'text-halo-color': '#a6d9ee', 'text-halo-width': 1.4 },
      },
      {
        id: 'nome-da-rua', type: 'symbol', source: 'ruas', 'source-layer': 'transportation_name', minzoom: 14.6, filter: ['!=', ['get', 'class'], 'ferry'],
        layout: { 'symbol-placement': 'line', 'text-field': nome, 'text-font': ['Noto Sans Regular'], 'text-size': largura(14, 11.5, 18, 15), 'symbol-spacing': 320 },
        paint: { 'text-color': COR.nomeDeRua, 'text-halo-color': '#fff', 'text-halo-width': 1.6 },
      },
      {
        id: 'nome-do-bairro', type: 'symbol', source: 'ruas', 'source-layer': 'place', minzoom: 12, maxzoom: 16.5, filter: classe('suburb', 'neighbourhood', 'quarter'),
        layout: texto(largura(12, 12, 16, 15), { 'text-font': ['Noto Sans Regular'] }),
        paint: { 'text-color': '#3d5875', 'text-halo-color': '#fff', 'text-halo-width': 1.6 },
      },
      {
        id: 'nome-da-vila', type: 'symbol', source: 'ruas', 'source-layer': 'place', minzoom: 10.4, filter: classe('village', 'hamlet'),
        layout: texto(13), paint: { 'text-color': '#3d5875', 'text-halo-color': '#fff', 'text-halo-width': 1.6, 'text-opacity': aparecer(10.4, 11) },
      },
      {
        id: 'nome-da-cidade', type: 'symbol', source: 'ruas', 'source-layer': 'place', minzoom: 9.8, maxzoom: 14.5, filter: classe('city', 'town'),
        layout: texto(largura(9.8, 14, 14, 21)), paint: { 'text-color': COR.tinta, 'text-halo-color': '#fff', 'text-halo-width': 2, 'text-opacity': aparecer(9.8, 10.4) },
      },
    ],
  };
}
