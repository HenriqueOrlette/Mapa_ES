// Baixa o relevo (altitude) do ES em blocos públicos da AWS/Mapzen, no formato "terrarium".
// Só é usado para desenhar as montanhas do mapa ilustrado nos lugares certos.
const fs = require('fs');
const path = require('path');

const ZOOM = 9;
const AREA = { oeste: -42.6, leste: -39.3, norte: -17.5, sul: -21.7 };
const PASTA = path.join(__dirname, '..', 'dados-brutos', 'relevo');

const colunaDe = (lon) => Math.floor(((lon + 180) / 360) * 2 ** ZOOM);
const linhaDe = (lat) => {
  const rad = (lat * Math.PI) / 180;
  return Math.floor(((1 - Math.asinh(Math.tan(rad)) / Math.PI) / 2) * 2 ** ZOOM);
};

async function baixar() {
  fs.mkdirSync(PASTA, { recursive: true });
  const blocos = [];
  for (let x = colunaDe(AREA.oeste); x <= colunaDe(AREA.leste); x++) {
    for (let y = linhaDe(AREA.norte); y <= linhaDe(AREA.sul); y++) blocos.push({ x, y });
  }
  let novos = 0;
  for (const { x, y } of blocos) {
    const arquivo = path.join(PASTA, `${ZOOM}-${x}-${y}.png`);
    if (fs.existsSync(arquivo)) continue;
    const resposta = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${ZOOM}/${x}/${y}.png`);
    if (!resposta.ok) throw new Error(`Bloco ${x}/${y}: HTTP ${resposta.status}`);
    fs.writeFileSync(arquivo, Buffer.from(await resposta.arrayBuffer()));
    novos++;
  }
  console.log(`${blocos.length} blocos de relevo (${novos} novos)`);
}

baixar().catch((erro) => {
  console.error(erro.message);
  process.exit(1);
});
