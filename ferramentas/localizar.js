// Descobre a coordenada de um endereço no OpenStreetMap (Nominatim), uma consulta por segundo.
// Uso: node ferramentas/localizar.js "Rua Tal, 10, Centro, Vitória" "Outro endereço"
const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function localizar(enderecos) {
  for (const endereco of enderecos) {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=2&countrycodes=br&viewbox=-41.95,-17.8,-39.6,-21.4&bounded=1&q=${encodeURIComponent(endereco)}`;
    const resposta = await fetch(url, { headers: { 'User-Agent': 'agenda-es-prototipo' } });
    const achados = resposta.ok ? await resposta.json() : [];
    console.log(`\n${endereco}`);
    if (!achados.length) console.log('   nada');
    for (const a of achados) console.log(`   ${Number(a.lat).toFixed(6)}, ${Number(a.lon).toFixed(6)} | ${a.category}/${a.type} | ${a.display_name.slice(0, 110)}`);
    await pausa(1100);
  }
}

localizar(process.argv.slice(2));
