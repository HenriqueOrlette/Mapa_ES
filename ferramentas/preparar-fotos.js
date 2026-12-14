// Baixa as fotos escolhidas em fotos.js, corta em dois tamanhos e guarda quem fotografou e a licença.
//   npm run fotos
//
// Só entram fotos de licença livre do Wikimedia Commons ou fotos suas. Para usar uma foto sua,
// salve em fotos-minhas/ com o código do lugar (ver lugares.js) e, se quiser, o nome de quem fotografou:
//   fotos-minhas/bar-da-zilda.jpg
//   fotos-minhas/bar-da-zilda - Fulana de Tal.jpg
// A foto sua passa na frente da do Commons.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const escolhidas = require('./fotos');
const lugares = require('./lugares');

const RAIZ = path.join(__dirname, '..');
const ORIGINAIS = path.join(RAIZ, 'dados-brutos', 'fotos');
const MINHAS = path.join(RAIZ, 'fotos-minhas');
const SAIDA = path.join(RAIZ, 'site', 'fotos');
const CREDITOS = path.join(__dirname, 'fotos-creditos.json');
const CABECALHO = { 'user-agent': 'mapa-cultural/0.2 (static site build)' };
const LICENCA_LIVRE = /^(CC0|CC BY(-SA)? [\d.]+( br)?|Public domain)$/i;

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const limpo = (html) => (html || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

async function pedir(url) {
  for (let tentativa = 1; ; tentativa++) {
    const resposta = await fetch(url, { headers: CABECALHO });
    if (resposta.ok) return resposta;
    if (tentativa === 6 || (resposta.status !== 429 && resposta.status < 500)) throw new Error(`${resposta.status} em ${url}`);
    const pedido = Number(resposta.headers.get('retry-after')) || 0; // o Commons diz quanto esperar
    if (pedido > 60) console.log(`o Commons pediu ${Math.ceil(pedido / 60)} min de espera`);
    await espera(Math.max(tentativa * 4, pedido) * 1000);
  }
}

// O Commons segura quem baixa originais em série; as versões menores, ele entrega na hora.
async function dadosDoCommons(arquivo, largura = 1280) {
  const params = new URLSearchParams({
    format: 'json', action: 'query', titles: `File:${arquivo}`, prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: String(largura),
  });
  const { query } = await (await pedir(`https://commons.wikimedia.org/w/api.php?${params}`)).json();
  const [info] = Object.values(query.pages)[0].imageinfo || [];
  if (!info) throw new Error(`não existe no Commons: ${arquivo}`);
  if (info.width <= largura && largura > 640) return dadosDoCommons(arquivo, largura === 1280 ? 960 : 640);
  const campo = (nome) => limpo(info.extmetadata[nome]?.value);
  const licenca = campo('LicenseShortName');
  if (!LICENCA_LIVRE.test(licenca)) throw new Error(`licença fora da lista (${licenca}): ${arquivo}`);
  return {
    baixar: info.thumburl,
    licenca: licenca === 'Public domain' ? 'domínio público' : licenca,
    autor: campo('Artist').replace(/ from .*$/, ''),
    ano: (campo('DateTimeOriginal').match(/\b(19|20)\d{2}\b/) || [''])[0],
    pagina: info.descriptionurl,
  };
}

// Corte centrado no ponto de interesse: foco em fração da foto, zoom 1 = o maior corte que cabe.
async function cortar(original, { foco = [0.5, 0.5], zoom = 1 }, largura, altura, destino) {
  const reta = await sharp(original).rotate().toBuffer();
  const { width: w, height: h } = await sharp(reta).metadata();
  const escala = Math.min(w / largura, h / altura) / zoom;
  const [cw, ch] = [Math.round(largura * escala), Math.round(altura * escala)];
  const encaixar = (centro, tamanho, total) => Math.round(Math.min(total - tamanho, Math.max(0, centro * total - tamanho / 2)));
  await sharp(reta)
    .extract({ left: encaixar(foco[0], cw, w), top: encaixar(foco[1], ch, h), width: cw, height: ch })
    .resize(largura, altura)
    .webp({ quality: 74, effort: 6 })
    .toFile(destino);
}

async function preparar(id, original, opcoes) {
  await cortar(original, opcoes, 960, 540, path.join(SAIDA, `${id}.webp`));
  await cortar(original, { ...opcoes, ...opcoes.mini }, 240, 240, path.join(SAIDA, `${id}-p.webp`));
}

async function iniciar() {
  for (const pasta of [ORIGINAIS, SAIDA]) fs.mkdirSync(pasta, { recursive: true });
  const guardados = fs.existsSync(CREDITOS) ? JSON.parse(fs.readFileSync(CREDITOS, 'utf8')) : {};
  const creditos = {};

  for (const [id, { commons, ...opcoes }] of Object.entries(escolhidas)) {
    const original = path.join(ORIGINAIS, `${id}.img`);
    let dados = guardados[id];
    if (!dados || dados.commons !== commons || !fs.existsSync(original)) {
      const { baixar, ...credito } = await dadosDoCommons(commons);
      fs.writeFileSync(original, Buffer.from(await (await pedir(baixar)).arrayBuffer()));
      dados = { commons, ...credito };
      console.log(`baixei ${id}: ${credito.autor}, ${credito.licenca}`);
      fs.writeFileSync(CREDITOS, JSON.stringify({ ...guardados, ...creditos, [id]: dados })); // se a internet cair, a próxima rodada continua daqui
      await espera(1200);
    }
    await preparar(id, original, opcoes);
    creditos[id] = { ...dados, autor: opcoes.autor || dados.autor };
  }

  const minhas = fs.existsSync(MINHAS) ? fs.readdirSync(MINHAS).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)) : [];
  for (const arquivo of minhas) {
    const [lugar, autor = ''] = path.parse(arquivo).name.split(' - ');
    if (!lugares[lugar]) throw new Error(`fotos-minhas/${arquivo}: não existe lugar com o código "${lugar}"`);
    await preparar(`minha-${lugar}`, path.join(MINHAS, arquivo), {});
    creditos[`minha-${lugar}`] = { lugar, autor };
    console.log(`foto sua: ${lugar}${autor && `, de ${autor}`}`);
  }

  fs.writeFileSync(CREDITOS, `${JSON.stringify(creditos, null, 1)}\n`);
  for (const arquivo of fs.readdirSync(SAIDA)) {
    if (!creditos[arquivo.replace(/(-p)?\.webp$/, '')]) fs.unlinkSync(path.join(SAIDA, arquivo)); // foto que saiu da lista
  }
  console.log(`${Object.keys(creditos).length} fotos em site/fotos. Agora rode: npm run dados`);
}

iniciar().catch((erro) => {
  console.error(erro.message);
  process.exit(1);
});
