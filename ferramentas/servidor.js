// Servidor simples só para ver o site no computador e no celular (mesma rede).
// No ar, a pasta site/ é publicada como está: não precisa deste arquivo.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORTA = Number(process.env.PORT) || 4173;
const RAIZ = path.join(__dirname, '..', 'site');

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.geojson': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

const servidor = http.createServer((req, res) => {
  const caminho = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  let arquivo = path.normalize(path.join(RAIZ, caminho));
  if (arquivo !== RAIZ && !arquivo.startsWith(RAIZ + path.sep)) {
    res.writeHead(403).end();
    return;
  }
  if (fs.existsSync(arquivo) && fs.statSync(arquivo).isDirectory()) arquivo = path.join(arquivo, 'index.html');

  fs.readFile(arquivo, (erro, conteudo) => {
    if (erro) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Não encontrado');
      return;
    }
    res.writeHead(200, {
      'Content-Type': TIPOS[path.extname(arquivo)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(conteudo);
  });
});

servidor.listen(PORTA, () => {
  console.log(`\n  Agenda ES rodando em http://localhost:${PORTA}`);
  const enderecosDaRede = Object.values(os.networkInterfaces())
    .flat()
    .filter((rede) => rede.family === 'IPv4' && !rede.internal);
  for (const rede of enderecosDaRede) console.log(`  No celular (mesma rede): http://${rede.address}:${PORTA}`);
  console.log('');
});
