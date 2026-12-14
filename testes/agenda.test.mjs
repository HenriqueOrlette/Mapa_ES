// Regras de data e filtro da agenda. Rodar com: npm test
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

// O site não tem package.json próprio, então os módulos são carregados como texto.
const carregar = (nome) => import(`data:text/javascript,${encodeURIComponent(readFileSync(new URL(`../site/js/${nome}`, import.meta.url), 'utf8'))}`);
const a = await carregar('agenda.js');
const { icone } = await carregar('icones.js');
const agenda = JSON.parse(readFileSync(new URL('../site/dados/agenda.json', import.meta.url), 'utf8'));
const SEGUNDA = '2026-12-14T14:00';
const titulos = (itens) => itens.map((i) => i.titulo);

test('intervalos: hoje, fim de semana e 7 dias', () => {
  assert.deepEqual(a.intervalo('hoje', '2026-12-14'), { de: '2026-12-14', ate: '2026-12-14' });
  assert.deepEqual(a.intervalo('fds', '2026-12-14'), { de: '2026-12-18', ate: '2026-12-20' });
  assert.deepEqual(a.intervalo('fds', '2026-12-19'), { de: '2026-12-19', ate: '2026-12-20' });
  assert.deepEqual(a.intervalo('fds', '2026-12-20'), { de: '2026-12-20', ate: '2026-12-20' });
  assert.deepEqual(a.intervalo('semana', '2026-12-14'), { de: '2026-12-14', ate: '2026-12-20' });
});

test('hoje mostra o que ainda não acabou', () => {
  const antes = titulos(a.programacao(agenda, { periodo: 'hoje' }, SEGUNDA));
  assert.ok(antes.includes('Serenata Natalina com Serenata de Favela'));
  assert.ok(antes.includes('Samba no Mar e Terra'));
  assert.ok(!antes.includes('Samba no Bar da Zilda'), 'a Zilda é sábado e domingo');
  const depois = titulos(a.programacao(agenda, { periodo: 'hoje' }, '2026-12-14T22:00'));
  assert.ok(!depois.includes('Serenata Natalina com Serenata de Favela'), '18h30 sem hora de fim sai depois de 3 horas');
  assert.ok(depois.includes('Segundas Intenções: Hebert e Sandro'), 'vai até 23h30');
});

test('museu fechado não aparece em "hoje"', () => {
  const segunda = titulos(a.programacao(agenda, { periodo: 'hoje', tipos: new Set(['exposicao']) }, SEGUNDA));
  assert.ok(!segunda.includes('Reencontro'), 'o MAES não abre segunda');
  const terca = titulos(a.programacao(agenda, { periodo: 'hoje', tipos: new Set(['exposicao']) }, '2026-12-15T11:00'));
  assert.ok(terca.includes('Reencontro'));
});

test('evento que vira a noite continua na lista, evento de vários dias aparece como em andamento', () => {
  const madrugada = a.programacao(agenda, { periodo: 'hoje' }, '2026-12-19T02:00');
  assert.ok(madrugada.some((i) => i.titulo === 'Bye Bye 26 Nalapa' && i.emAndamento));
  const meio = a.programacao(agenda, { periodo: 'hoje' }, '2026-12-29T20:00');
  assert.ok(meio.some((i) => i.titulo === 'Verão Tradição no Forró da Padaria' && i.emAndamento));
});

test('evento que começou antes não vaza para um recorte futuro', () => {
  const fds = a.programacao(agenda, { periodo: 'fds' }, SEGUNDA);
  assert.ok(fds.every((i) => i.dia >= '2026-12-18' && i.dia <= '2026-12-20'));
});

test('filtros de grátis e de tipo', () => {
  assert.ok(a.programacao(agenda, { gratis: true }, SEGUNDA).every((i) => i.preco.gratis));
  assert.ok(a.programacao(agenda, { tipos: new Set(['samba']) }, SEGUNDA).every((i) => i.tipo === 'samba'));
});

test('rodas de samba se repetem só até 7 dias no recorte "tudo"', () => {
  const zilda = a.programacao(agenda, { periodo: 'tudo', lugar: 'bar-da-zilda' }, SEGUNDA);
  assert.deepEqual(zilda.map((i) => i.dia), ['2026-12-19', '2026-12-20']);
});

test('textos de data, hora e horário de exposição', () => {
  assert.equal(a.horaBonita('19:30'), '19h30');
  assert.equal(a.horaBonita('08:00'), '8h');
  assert.deepEqual(a.tituloDoDia('2026-12-14', '2026-12-14'), { forte: 'Hoje', resto: 'segunda, 14 de dezembro' });
  const maes = agenda.exposicoes.find((e) => e.titulo === 'Reencontro');
  assert.equal(a.horarioDaExposicao(maes), 'ter a sex, 10h às 18h; sáb e dom, 10h às 16h');
  const zilda = agenda.rotinas.find((r) => r.lugar === 'bar-da-zilda');
  assert.equal(a.quandoDaRotina(zilda), 'Sábados e domingos, a partir das 21h');
  assert.equal(a.quandoDaRotina({ dias: [6], semanas: [-1], hora: '10:00', fim: '17:00' }), 'Último sábado do mês, das 10h às 17h');
  assert.equal(a.quandoDaRotina({ dias: [5], semanas: [2] }), '2ª sexta do mês, sem horário divulgado');
  assert.equal(a.diasDaRotina({ dias: [2, 3, 4, 5, 6] }), 'De terça a sábado');
  assert.equal(a.diasDaRotina({ datas: ['2026-12-17', '2026-12-18', '2026-12-23', '2027-01-01'] }), 'Dias 17 e 18/12, 23/12 e 1/1');
  assert.equal(a.quandoDoItem({ classe: 'exposicao', ate: null }), 'Acervo permanente');
  assert.equal(a.nesteDia('2026-12-18'), 'na sexta, 18 de dezembro');
  assert.equal(a.nesteDia('2027-01-02'), 'no sábado, 2 de janeiro');
});

test('rotinas: toda semana, uma vez por mês, datas fechadas e dias pulados', () => {
  const sabados = { dias: [6], semanas: [3] };
  assert.ok(a.rotinaAcontece(sabados, '2026-12-19'));
  assert.ok(!a.rotinaAcontece(sabados, '2026-12-12'));
  const ultimo = { dias: [6], semanas: [-1] };
  assert.ok(a.rotinaAcontece(ultimo, '2027-01-30'));
  assert.ok(!a.rotinaAcontece(ultimo, '2027-01-23'));
  assert.ok(!a.rotinaAcontece({ dias: [4] }, '2026-12-24'), 'véspera de Natal só com data confirmada');
  assert.ok(a.rotinaAcontece({ dias: [], datas: ['2026-12-25'] }, '2026-12-25'));
  assert.ok(!a.rotinaAcontece({ dias: [2, 6], exceto: ['2026-12-19'] }, '2026-12-19'));
  const vinil = a.programacao(agenda, { periodo: 'tudo', lugar: 'masterplace' }, SEGUNDA).filter((i) => i.classe === 'rotina');
  assert.deepEqual(vinil.map((i) => i.dia), ['2027-01-30'], 'o que é mensal aparece uma vez só, e dezembro já tem a edição especial');
});

test('batalha em recesso não entra na programação, mas aparece no diretório e na busca', () => {
  for (const periodo of ['hoje', 'fds', 'semana', 'tudo']) {
    assert.ok(!titulos(a.programacao(agenda, { periodo }, SEGUNDA)).includes('Batalha do N9V'), periodo);
  }
  const lugar = a.listaDeLugares(agenda, {}, SEGUNDA).find((l) => l.id === 'ilha-do-principe');
  assert.equal(lugar.proximo, null);
  assert.deepEqual(titulos(lugar.pausadas), ['Batalha do N9V']);
  assert.deepEqual(a.buscar(agenda, 'batalha do n9v', SEGUNDA).lugares.map((l) => l.id), ['ilha-do-principe']);
});

test('um dia escolhido: a lista e o número do calendário combinam', () => {
  const dias = a.contarPorDia(agenda, {}, '2026-12-14', '2026-12-31', SEGUNDA);
  for (const [dia, n] of dias) {
    const itens = a.programacao(agenda, { periodo: 'dia', dia }, SEGUNDA);
    assert.equal(itens.length, n, dia);
    assert.ok(itens.every((i) => i.dia === dia), dia);
  }
  const rima = a.contarPorDia(agenda, { tipos: new Set(['rima']) }, '2026-12-19', '2026-12-19', SEGUNDA);
  assert.ok(rima.get('2026-12-19') >= 2 && rima.get('2026-12-19') < dias.get('2026-12-19'));
});

test('filtro de cidade vale para a programação e para os lugares', () => {
  const todas = a.cidades(agenda);
  assert.equal(todas.reduce((s, c) => s + c.total, 0), Object.keys(agenda.lugares).length);
  assert.equal(todas[0].nome, 'Vitória');
  const anchieta = a.programacao(agenda, { periodo: 'tudo', cidade: 'Anchieta' }, SEGUNDA);
  assert.ok(anchieta.length > 5);
  assert.ok(anchieta.every((i) => agenda.lugares[i.lugar].cidade === 'Anchieta'));
  assert.equal(a.listaDeLugares(agenda, { cidade: 'Anchieta' }, SEGUNDA).length, todas.find((c) => c.nome === 'Anchieta').total);
});

test('busca: sem acento, no plural, por apelido, por dia e por bairro', () => {
  const achar = (texto) => a.buscar(agenda, texto, SEGUNDA);
  assert.deepEqual(achar('forro').itens, achar('Forró').itens);
  assert.deepEqual(titulos(achar('batalhas').itens), titulos(achar('batalha').itens));
  assert.ok(achar('rap').itens.every((i) => i.tipo === 'rima'));
  assert.ok(achar('rap').itens.length > 3);
  assert.equal(achar('casa de bamba').lugares[0].id, 'casa-de-bamba');
  assert.equal(achar('casadebambavix').lugares[0].id, 'casa-de-bamba');
  assert.ok(achar('samba quinta').itens.every((i) => a.diaDaSemana(i.dia) === 4));
  assert.ok(achar('vinil').itens.some((i) => i.titulo.startsWith('Feira Capixaba do Vinil')));
  const noite = achar('casa de bamba').itens.filter((i) => i.classe === 'rotina');
  assert.equal(noite.length, 1, 'a rotina de cinco dias por semana aparece uma vez');
  const { itens, lugares } = achar('xaxado lunar');
  assert.equal(itens.length + lugares.length, 0);
});

test('calendário: Google com fuso do ES e .ics em UTC', () => {
  const show = a.programacao(agenda, { periodo: 'tudo', lugar: 'sesc-gloria' }, SEGUNDA).find((i) => i.titulo.startsWith('Juliane'));
  const url = new URL(a.linkGoogleAgenda(show, agenda.lugares['sesc-gloria']));
  assert.equal(url.searchParams.get('dates'), '20261215T200000/20261215T210000');
  assert.equal(url.searchParams.get('ctz'), 'America/Sao_Paulo');
  const ics = a.arquivoIcs(show, agenda.lugares['sesc-gloria']);
  assert.match(ics, /DTSTART:20261215T230000Z/);
  assert.match(ics, /DTEND:20261216T000000Z/);
  const congo = a.programacao(agenda, { periodo: 'tudo', lugar: 'mestre-domingos' }, SEGUNDA)[0];
  assert.match(a.arquivoIcs(congo, agenda.lugares['mestre-domingos']), /DTSTART;VALUE=DATE:20261220/);
});

test('nome dos grupos no mapa', () => {
  const l = agenda.lugares;
  assert.equal(a.nomeDoGrupo([l['sesc-gloria'], l.joker], 7), 'Grande Vitória');
  assert.equal(a.nomeDoGrupo([l['sesc-gloria'], l['mar-e-terra']], 12), 'Centro de Vitória');
  assert.equal(a.nomeDoGrupo([l['mar-e-terra'], l['gordinho-sambao']], 12), 'Santo Antônio');
  assert.equal(a.nomeDoGrupo([l['sesc-gloria'], l.maes, l['theatro-carlos-gomes']], 15), 'Sesc Glória e mais 2');
  assert.equal(a.nomeDoGrupo([l['sesc-gloria']], 12), 'Sesc Glória');
  assert.equal(a.nomeDoGrupo([l['sesc-aracruz']], 7), 'Aracruz');
});

test('todo evento aponta para um lugar dentro do ES e para uma fonte', () => {
  for (const item of [...agenda.eventos, ...agenda.exposicoes, ...agenda.rotinas]) {
    const lugar = agenda.lugares[item.lugar];
    assert.ok(lugar, item.titulo);
    assert.ok(lugar.lon > -41.9 && lugar.lon < -39.6 && lugar.lat > -21.35 && lugar.lat < -17.85, lugar.nome);
    assert.match(item.fonte.url, /^https:\/\//, item.titulo);
    assert.ok(a.TIPOS[item.tipo], `tipo desconhecido em ${item.titulo}`);
  }
});

test('cada tipo tem ícone, e cada lugar tem tipo, Instagram escrito direito e foto com crédito', () => {
  for (const tipo of Object.keys(a.TIPOS)) assert.match(icone(tipo), /<path/, tipo);
  for (const [id, lugar] of Object.entries(agenda.lugares)) {
    assert.ok(a.TIPOS[lugar.tipo], id);
    for (const perfil of lugar.instagram || []) assert.match(perfil, /^[a-z0-9._]{2,30}$/, id);
    if (!lugar.foto) continue;
    for (const corte of ['', '-p']) assert.ok(existsSync(new URL(`../site/fotos/${lugar.foto.arquivo}${corte}.webp`, import.meta.url)), `${id}${corte}`);
    if (lugar.foto.arquivo.startsWith('minha-')) continue; // foto tirada por nós: sem licença a citar
    assert.ok(lugar.foto.autor && lugar.foto.licenca && lugar.foto.legenda, `foto sem crédito ou legenda: ${id}`);
    assert.match(lugar.foto.pagina, /^https:\/\/commons\.wikimedia\.org\//, id);
  }
});
