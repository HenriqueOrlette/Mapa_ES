// Copia para site/ o que vem do npm (mapa e fontes), para o site não depender de nenhum outro servidor.
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const copias = [
  ['maplibre-gl/dist/maplibre-gl.js', 'vendor/maplibre-gl.js'],
  ['maplibre-gl/dist/maplibre-gl.css', 'vendor/maplibre-gl.css'],
  ['maplibre-gl/LICENSE.txt', 'vendor/maplibre-gl.LICENSE.txt'],
  ['@fontsource/londrina-solid/files/londrina-solid-latin-400-normal.woff2', 'fontes/londrina-400.woff2'],
  ['@fontsource/londrina-solid/files/londrina-solid-latin-900-normal.woff2', 'fontes/londrina-900.woff2'],
  ['@fontsource/londrina-solid/LICENSE', 'fontes/londrina.LICENSE.txt'],
  ['@fontsource/alegreya-sans/files/alegreya-sans-latin-400-normal.woff2', 'fontes/alegreya-sans-400.woff2'],
  ['@fontsource/alegreya-sans/files/alegreya-sans-latin-500-normal.woff2', 'fontes/alegreya-sans-500.woff2'],
  ['@fontsource/alegreya-sans/files/alegreya-sans-latin-700-normal.woff2', 'fontes/alegreya-sans-700.woff2'],
  ['@fontsource/alegreya-sans/files/alegreya-sans-latin-800-normal.woff2', 'fontes/alegreya-sans-800.woff2'],
  ['@fontsource/alegreya-sans/LICENSE', 'fontes/alegreya-sans.LICENSE.txt'],
];

for (const [origem, destino] of copias) {
  const para = path.join(RAIZ, 'site', destino);
  fs.mkdirSync(path.dirname(para), { recursive: true });
  fs.copyFileSync(path.join(RAIZ, 'node_modules', origem), para);
  console.log(`${destino} (${Math.round(fs.statSync(para).size / 1024)} KB)`);
}
