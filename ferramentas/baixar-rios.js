// Extrai rios e lagoas do ES dos blocos do OpenFreeMap (dados do OpenStreetMap).
// Só é usado para desenhar o mapa ilustrado.
const fs = require('fs');
const path = require('path');

const ZOOM = 9;
const AREA = { oeste: -42.0, leste: -39.5, norte: -17.8, sul: -21.4 };
const SAIDA = path.join(__dirname, '..', 'dados-brutos', 'aguas.json');

const colunaDe = (lon) => Math.floor(((lon + 180) / 360) * 2 ** ZOOM);
const linhaDe = (lat) => {
  const rad = (lat * Math.PI) / 180;
  return Math.floor(((1 - Math.asinh(Math.tan(rad)) / Math.PI) / 2) * 2 ** ZOOM);
};

async function extrair() {
  const { VectorTile } = await import('@mapbox/vector-tile');
  const { default: Protobuf, PbfReader } = await import('pbf');
  const Leitor = PbfReader || Protobuf;

  const fonte = await (await fetch('https://tiles.openfreemap.org/planet')).json();
  const modelo = fonte.tiles[0];
  const rios = [];
  const lagoas = [];

  for (let x = colunaDe(AREA.oeste); x <= colunaDe(AREA.leste); x++) {
    for (let y = linhaDe(AREA.norte); y <= linhaDe(AREA.sul); y++) {
      const url = modelo.replace('{z}', ZOOM).replace('{x}', x).replace('{y}', y);
      const resposta = await fetch(url);
      if (!resposta.ok) continue;
      const bloco = new VectorTile(new Leitor(new Uint8Array(await resposta.arrayBuffer())));

      const cursos = bloco.layers.waterway;
      for (let i = 0; cursos && i < cursos.length; i++) {
        const feicao = cursos.feature(i);
        const { geometry } = feicao.toGeoJSON(x, y, ZOOM);
        const linhas = geometry.type === 'LineString' ? [geometry.coordinates] : geometry.coordinates;
        rios.push({ nome: feicao.properties.name || '', classe: feicao.properties.class, linhas });
      }
      const aguas = bloco.layers.water;
      for (let i = 0; aguas && i < aguas.length; i++) {
        const feicao = aguas.feature(i);
        if (feicao.properties.class === 'ocean') continue;
        const { geometry } = feicao.toGeoJSON(x, y, ZOOM);
        const poligonos = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
        lagoas.push({ classe: feicao.properties.class, poligonos });
      }
    }
  }
  fs.writeFileSync(SAIDA, JSON.stringify({ rios, lagoas }));
  const porNome = {};
  for (const rio of rios) porNome[rio.nome] = (porNome[rio.nome] || 0) + rio.linhas.reduce((s, l) => s + l.length, 0);
  console.log(`${rios.length} trechos de rio, ${lagoas.length} lagoas/rios largos`);
  console.log(Object.entries(porNome).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([n, q]) => `${n || '(sem nome)'}: ${q}`).join(' | '));
}

extrair().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
