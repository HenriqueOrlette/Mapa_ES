// Eventos conferidos à mão, um por um, nas páginas oficiais em 14/12/2026.
// É provisório: serve para o protótipo ter dados reais enquanto os coletores não existem.
const COLETADO_EM = '2026-12-14';

const { GRATIS, RETIRADA, NAO_INFORMADO, de } = require('./precos');

// ---------------------------------------------------------------- Sesc Glória (Lets.events)
const LETS = (slug) => ({ nome: 'Lets.events (Sesc)', url: `https://lets.events/e/${slug}/` });
const SESC = (slug) => ({ nome: 'Sesc ES', url: `https://sesc-es.com.br/evento/${slug}/` });
const CALIXTE = 'Sala Marien Calixte, 3º andar';
const CARIE = 'Sala Cariê Lindenberg, 2º andar';
const GLORIA = 'Teatro Glória';
const VIRGINIA = 'Teatro Virgínia Tamanini';
const MOSTRA = '9ª Mostra Sesc de Cinema';
const REPESCAGEM = 'Repescagem Cine Sesc';
const CIENCIA = 'Festival de Filmes de Ciência';

// [início, fim, título, tipo, detalhe, preço, fonte]
const sescGloria = [
  ['2026-12-15T20:00', '21:00', 'Juliane Gamboa: Jazzwoman', 'musica', GLORIA, de('R$ 30 a R$ 60'), LETS('sesc-grandes-espetaculos-juliane-gamboa-jazzwoman')],
  ['2026-12-16T15:00', '16:00', 'Panorama Espírito Santo, programa A', 'cinema', `${MOSTRA} · ${CALIXTE}`, GRATIS, LETS('panorama-espirito-santo-programa-a-9-mostra-sesc-de-cinema-cine-sesc-gloria-3')],
  ['2026-12-16T18:30', '19:30', 'Panorama Espírito Santo, programa D', 'cinema', `${MOSTRA} · ${CALIXTE}`, GRATIS, LETS('panorama-espirito-santo-programa-d-9-mostra-sesc-de-cinema-cine-sesc-gloria')],
  ['2026-12-16T19:00', '20:20', '3 Obás de Xangô', 'cinema', CARIE, GRATIS, LETS('3-obas-de-xango-cine-sesc-gloria-programacao-regular-2')],
  ['2026-12-16T19:00', '21:00', 'Palestra com Aline Bei', 'letras', `Circuito Sesc de Literatura · ${GLORIA}`, GRATIS, LETS('circuito-sesc-de-literatura-palestra-com-aline-bei-9b')],
  ['2026-12-16T19:00', '22:00', 'Laboratório Vestir do Futuro', 'letras', 'Oficina até 19/12 · Sala da Palavra', NAO_INFORMADO, LETS('arte-educacao-laboratorio-vestir-do-futuro')],
  ['2026-12-16T20:00', '21:00', 'Ninguém Vai Me Dizer o Meu Lugar', 'musica', `Cena Musical · ${VIRGINIA}`, de('R$ 15 a R$ 30'), LETS('cena-musical-show-ninguem-vai-me-dizer-o-meu-lugar')],
  ['2026-12-17T15:00', '16:00', 'Panorama Espírito Santo, programa B', 'cinema', `${MOSTRA} · ${CALIXTE}`, GRATIS, LETS('panorama-espirito-santo-programa-b-9-mostra-sesc-de-cinema-cine-sesc-gloria-3')],
  ['2026-12-17T18:30', '20:00', 'Selvagens', 'cinema', `${REPESCAGEM} · ${CALIXTE}`, GRATIS, LETS('selvagens-repescagem-2026-cine-sesc-gloria-2')],
  ['2026-12-17T19:00', '19:50', 'Mulheres na Ciência', 'cinema', `${CIENCIA} · ${CARIE}`, GRATIS, LETS('sessao-mulheres-na-ciencia-festival-de-filmes-de-ciencia-2026-cine-sesc-gloria-4')],
  ['2026-12-17T19:30', '20:30', 'O Admirável Amanhã', 'teatro', `Cena Local · ${VIRGINIA}`, de('R$ 13 a R$ 20'), LETS('cena-local-o-admiravel-amanha')],
  ['2026-12-18T15:00', '16:10', 'Panorama Espírito Santo, programa C', 'cinema', `${MOSTRA} · ${CALIXTE}`, GRATIS, LETS('panorama-espirito-santo-programa-c-9-mostra-sesc-de-cinema-cine-sesc-gloria-3')],
  ['2026-12-18T18:30', '20:10', 'Anos Dourados', 'cinema', `${REPESCAGEM} · ${CALIXTE}`, GRATIS, LETS('anos-dourados-repescagem-2026-cine-sesc-gloria-2')],
  ['2026-12-18T19:00', '20:35', 'Retratos Fantasmas', 'cinema', `${REPESCAGEM} · ${CARIE}`, GRATIS, LETS('retratos-fantasmas-repescagem-2026-cine-sesc-gloria-3')],
  ['2026-12-18T19:30', '20:30', 'O Admirável Amanhã', 'teatro', `Cena Local · ${VIRGINIA}`, de('R$ 13 a R$ 20'), LETS('cena-local-o-admiravel-amanha-3')],
  ['2026-12-18T20:00', '21:00', 'Concerto de Natal: Orquestra Sinfônica do ES e Leila Pinheiro', 'musica', GLORIA, de('Ingresso pago'), LETS('concerto-de-natal-oses-e-leila-pinheiro-84')],
  ['2026-12-19T12:30', '13:20', 'Cine Descoberta', 'cinema', `${CIENCIA} · ${CALIXTE}`, GRATIS, LETS('sessao-cine-descoberta-festival-de-filmes-de-ciencia-2026-cine-sesc-gloria-3')],
  ['2026-12-19T14:30', '15:30', 'Panorama Espírito Santo, programa D', 'cinema', `${MOSTRA} · ${CALIXTE}`, GRATIS, LETS('panorama-espirito-santo-programa-d-9-mostra-sesc-de-cinema-cine-sesc-gloria-2')],
  ['2026-12-19T15:30', '16:10', 'Era uma Vez na Natureza', 'cinema', `${CIENCIA} · ${CARIE}`, GRATIS, LETS('sessao-era-uma-vez-na-natureza-festival-de-filmes-de-ciencia-2026-cine-sesc-gloria-4')],
  ['2026-12-19T17:30', '18:30', 'Planeta Animal', 'cinema', `${CIENCIA} · ${CALIXTE}`, GRATIS, LETS('sessao-planeta-animal-festival-de-filmes-de-ciencia-2026-cine-sesc-gloria-2')],
  ['2026-12-19T18:30', '20:10', 'Oeste Outra Vez', 'cinema', `${REPESCAGEM} · ${CARIE}`, GRATIS, LETS('oeste-outra-vez-respecagem-2026-cine-sesc-gloria-3')],
  ['2026-12-19T19:30', '20:30', 'O Admirável Amanhã', 'teatro', `Cena Local · ${VIRGINIA}`, de('R$ 13 a R$ 20'), LETS('cena-local-o-admiravel-amanha-2')],
  ['2026-12-22T20:00', '21:30', 'Algazarra Coral: Para Sempre Algazarra', 'musica', GLORIA, GRATIS, LETS('parceria-algazarra-coral-martinho-lutero-galati-15-anos-para-sempre-algazarra')],
  ['2026-12-23T15:00', '16:30', 'Selvagens', 'cinema', `${REPESCAGEM} · ${CALIXTE}`, GRATIS, LETS('selvagens-repescagem-2026-cine-sesc-gloria-3')],
  ['2026-12-23T18:30', '19:50', 'Prédio Vazio', 'cinema', `${REPESCAGEM} · ${CALIXTE}`, GRATIS, LETS('predio-vazio-repescagem-2026-cine-sesc-gloria-5')],
  ['2026-12-23T19:00', '20:25', 'Folhas de Outono', 'cinema', `${REPESCAGEM} · ${CARIE}`, GRATIS, LETS('folhas-de-outono-repescagem-2026-cine-sesc-gloria-2')],
].map((linha) => ['sesc-gloria', ...linha]);

// ---------------------------------------------------------------- Sesc no interior, Secult e Mapa Cultural
const CARLOS_GOMES = {
  nome: 'Secult ES',
  url: 'https://secult.es.gov.br/theatro-carlos-gomes-confira-a-programacao-semanal-de-16-a-20-de-dezembro',
};
const MAPA_CULTURAL = (id) => ({ nome: 'Mapa Cultural ES', url: `https://mapa.cultura.es.gov.br/evento/${id}/` });

// [lugar, início, fim, título, tipo, detalhe, preço, fonte, aviso]. Só a data (sem hora) = a fonte não diz o horário.
const outros = [
  ['sesc-vila-velha', '2026-12-14T18:30', null, 'Serenata Natalina com Serenata de Favela', 'musica', 'Palco Sesc', RETIRADA, SESC('serenata-natalina-com-serenata-de-favela')],
  ['sesc-aracruz', '2026-12-17T20:00', null, 'Concerto de Natal: Orquestra Sonatha', 'musica', 'Palco Sesc', RETIRADA, SESC('concerto-de-natal-orquestra-sonatha')],
  ['sesc-linhares', '2026-12-21T20:00', null, 'Concerto de Natal: Orquestra Sonatha', 'musica', 'Palco Sesc', RETIRADA, SESC('concerto-de-natal-orquestra-sonatha-2')],
  ['sesc-aracruz', '2026-12-26T20:00', null, 'Ópera Aberta', 'musica', 'Classificação 12 anos', RETIRADA, SESC('opera-aberta-3'),
    'O site do Sesc mostra duas datas, 26 e 28/12. Confirme antes de ir.'],
  ['theatro-carlos-gomes', '2026-12-16T19:30', '21:00', 'Caleidoscópio: um espetáculo feito de caquinhos', 'teatro', 'Dança, turma da FAFI', RETIRADA, CARLOS_GOMES],
  ['theatro-carlos-gomes', '2026-12-17T20:00', '21:40', 'Último Ensaio', 'teatro', 'Turma Fernanda Torres, FAFI', RETIRADA, CARLOS_GOMES],
  ['theatro-carlos-gomes', '2026-12-20T11:00', null, 'Série Famílias: temas de desenhos animados', 'musica', 'Orquestra Sinfônica do ES', de('R$ 15 a R$ 30'), CARLOS_GOMES],
  ['praca-costa-pereira', '2026-12-18T19:00', null, 'Cantata de Natal', 'musica', 'Coralivre Jaceguay Lins, Coral da Ufes e coral infantojuvenil', GRATIS, MAPA_CULTURAL(2265)],
  ['mestre-domingos', '2026-12-20', null, 'Fincada do Mastro de São Domingos', 'tradicao', 'Bandas de congo da ABC Guarapari', NAO_INFORMADO, MAPA_CULTURAL(2261),
    'A fonte confirma o dia, mas não diz o horário.'],
];

// ---------------------------------------------------------------- Sympla: quais entram e com que nome
// id: [lugar, título, tipo, detalhe]. Data, preço e link vêm da coleta.
const escolhidosSympla = {
  3677413: ['joker', 'Segundas Intenções: Hebert e Sandro', 'teatro', 'Stand-up, última edição do ano'],
  3662747: ['joker', 'Aquele Cara Sou Eu!', 'teatro', 'Stand-up'],
  3677161: ['palacio-sonia-cabral', 'A Folia do Deus Menino', 'teatro', ''],
  3651227: ['joker', 'Criss Paiva', 'teatro', 'Stand-up'],
  3655669: ['recreio-dos-olhos', 'Forrozada Boa de Fim de Ano', 'musica', 'Diego Oliveira, Forrofiá e DJ Lara Aredes'],
  3677924: ['nalapa', 'Bye Bye 26 Nalapa', 'festa', 'Bero e Frazão'],
  3635825: ['oasis', 'Aura Ascension', 'festa', 'Antdot, Unfazed e Camila Jun'],
  3662657: ['arautos', 'Explosão no Natal de Rigenberger', 'teatro', 'Grande Teatro de Natal'],
  3660600: ['dionisio-rosendo', 'Juggnae, edição de Natal', 'festa', 'Trap'],
  3651213: ['palacio-sonia-cabral', 'Criss Paiva', 'teatro', 'Stand-up · Sala Milson Henriques'],
  3669403: ['clube-a', 'Pop&Funk+ Especial Ensaios de Verão', 'festa', ''],
  3655783: ['joker', 'Fil Santos: Teto Preto', 'teatro', 'Stand-up'],
  3682621: ['teatro-campaneli', 'Chapeuzinho Vermelho', 'teatro', 'Infantil'],
  3682746: ['sportbar-442', 'Fluxo 442', 'festa', ''],
  3678962: ['batista-itaparica', 'Um Novo Coração no Natal', 'teatro', 'Musical de Natal'],
  3678772: ['pib-vitoria', 'Árvore que Canta', 'musica', 'Coral de Natal'],
  3665086: ['pib-vitoria', 'Árvore que Canta', 'musica', 'Coral de Natal'],
  3676506: ['pib-vitoria', 'Árvore que Canta', 'musica', 'Coral de Natal'],
  3676528: ['pib-vitoria', 'Árvore que Canta', 'musica', 'Coral de Natal'],
  3678452: ['praca-dos-bentos', 'Samba dos Bentos, 24ª edição', 'samba', 'Roda de samba e DJ'],
  3672091: ['bolsao-moreno', 'Castanheiras 360º', 'festa', 'Música, comida típica e cerveja artesanal'],
  3672095: ['bolsao-moreno', 'Castanheiras 360º', 'festa', 'Música, comida típica e cerveja artesanal'],
  3672100: ['bolsao-moreno', 'Castanheiras 360º', 'festa', 'Música, comida típica e cerveja artesanal'],
  3631597: ['forro-da-padaria', 'Verão Tradição no Forró da Padaria', 'musica', 'Forró, até 3 de janeiro'],
  3651995: ['motor-rockers', 'Espírito Rock: um tributo à cultura do ES', 'musica', 'Macacko e DJ Kalunga'],
  3679498: ['joker', 'Retrospectiva 2026', 'teatro', 'Stand-up'],
  3611648: ['planet-rock', 'Amy Winehouse e Cazuza', 'musica', 'Tributo'],
  3516018: ['buraco-do-tatu', 'Paraíso Alucinado: Réveillon Itaúnas', 'festa', 'Até 3 de janeiro'],
  3675340: ['joker', 'Pedro Brian: Minha Vida como Evangélico', 'teatro', 'Stand-up'],
  3676382: ['trancoso', 'Réveillon Trancoso', 'festa', ''],
  3676649: ['the-bank', 'Réveillon Midnight', 'festa', '18 anos'],
  3658972: ['cais-7', 'Réveillon Cais 7', 'festa', ''],
  3681554: ['imperador', 'Réveillon Imperador', 'festa', ''],
  3666927: ['fluente', 'Réveillon Fluente', 'festa', ''],
  3667945: ['bolt', 'A Primeira do Ano: after da virada', 'festa', ''],
  3609225: ['campo-itaunas', 'João Gomes', 'musica', ''],
  3675605: ['theatro-carlos-gomes', 'Eremita', 'teatro', ''],
  3595442: ['cineteatro-das-artes', 'Helio de la Peña: Preto de Neve', 'teatro', 'Stand-up'],
  3595457: ['solarium', 'Helio de la Peña: Preto de Neve', 'teatro', 'Stand-up'],
  3654954: ['correria', 'Puro Suco', 'festa', ''],
  3639621: ['joker', 'Marcos Machado', 'teatro', 'Stand-up'],
  3647844: ['guriri', 'Samagroove', 'festa', ''],
};

// ---------------------------------------------------------------- exposições (horários por dia da semana, 0 = domingo)
const HORARIO_MAES = { 0: ['10:00', '16:00'], 2: ['10:00', '18:00'], 3: ['10:00', '18:00'], 4: ['10:00', '18:00'], 5: ['10:00', '18:00'], 6: ['10:00', '16:00'] };
const HORARIO_CAIS = { 0: ['10:00', '18:00'], 4: ['10:00', '18:00'], 5: ['10:00', '18:00'], 6: ['10:00', '18:00'] };
const HORARIO_PALACIO = { 0: ['09:00', '16:00'], 2: ['09:00', '17:00'], 3: ['09:00', '17:00'], 4: ['09:00', '17:00'], 5: ['09:00', '17:00'], 6: ['09:00', '16:00'] };
const HORARIO_SANTUARIO = Object.fromEntries([0, 2, 3, 4, 5, 6].map((d) => [d, ['09:00', '17:00']]));
const DIAS_UTEIS = { 1: ['08:00', '17:00'], 2: ['08:00', '17:00'], 3: ['08:00', '17:00'], 4: ['08:00', '17:00'], 5: ['08:00', '17:00'] };

const FOLHA = { nome: 'Folha Vitória', url: 'https://www.folhavitoria.com.br/cultura/agenda-cultural/festival-de-rap-musical-natalino-e-samba-e-mais-atracoes-para-curtir-no-fim-de-semana-do-es/' };

// ate: null = acervo permanente. horarios: null = a fonte não diz os dias; o que ela diz vai em horarioTexto.
const exposicoes = [
  {
    titulo: 'Reencontro',
    detalhe: '25 artistas Tupinikim e Guarani de Aracruz',
    lugar: 'maes',
    ate: '2027-01-10',
    horarios: HORARIO_MAES,
    preco: GRATIS,
    fonte: { nome: 'ES Hoje', url: 'https://eshoje.com.br/?p=911725' },
  },
  {
    titulo: 'O Jarro de Sua Qabisseira de Qama',
    detalhe: 'Elpídio Malaquias e Vilar',
    lugar: 'maes',
    ate: '2027-01-08',
    horarios: HORARIO_MAES,
    preco: GRATIS,
    fonte: { nome: 'ES Hoje', url: 'https://eshoje.com.br/entretenimento/cultura/2026/12/maes-celebra-28-anos-com-retrospectiva-de-sua-trajetoria-e-ativacao-da-memoria-institucional/' },
  },
  {
    titulo: 'Eu Sou Porque Somos',
    detalhe: 'Várias gerações da arte capixaba',
    lugar: 'cais-das-artes',
    ate: '2027-03-28',
    horarios: HORARIO_CAIS,
    preco: GRATIS,
    fonte: { nome: 'Governo do ES', url: 'https://www.es.gov.br/eu-sou-porque-somos-nova-exposicao-no-cais-das-artes-reune-57-artistas-e-diferentes-geracoes-da-producao-visual-capixaba' },
  },
  {
    titulo: 'Trama Capixaba',
    detalhe: '30 histórias de vida sobre a cultura do Espírito Santo',
    lugar: 'cais-das-artes',
    ate: '2027-11-05',
    horarios: HORARIO_CAIS,
    preco: GRATIS,
    fonte: FOLHA,
  },
  {
    titulo: 'Insurgências Indígenas: Memória e Resistência',
    detalhe: 'Artistas indígenas contemporâneos',
    lugar: 'cais-das-artes',
    ate: '2027-03-28',
    horarios: HORARIO_CAIS,
    preco: GRATIS,
    fonte: FOLHA,
  },
  {
    titulo: '36ª Bienal de São Paulo, itinerante',
    detalhe: 'Nem todo viandante anda estradas: obras de 14 artistas',
    lugar: 'cais-das-artes',
    ate: '2027-03-28',
    horarios: HORARIO_CAIS,
    preco: GRATIS,
    fonte: FOLHA,
  },
  {
    titulo: 'Jardins do Afeto',
    detalhe: 'Ângela Gomes',
    lugar: 'palacio-anchieta',
    ate: '2027-02-17',
    horarios: HORARIO_PALACIO,
    preco: GRATIS,
    fonte: { nome: 'Cena Capixaba', url: 'https://cenacapixaba.com.br/2026/12/mostra-de-angela-gomes-oferece-visita-acessivel-neste-sabado-em-vitoria/' },
  },
  {
    titulo: 'Mostra Turmalina: Mulheres Negras na Fotografia',
    detalhe: 'Obras de 12 artistas',
    lugar: 'mucane',
    ate: '2026-12-22',
    horarios: null,
    horarioTexto: 'Das 12h às 17h',
    preco: NAO_INFORMADO,
    aviso: 'A fonte diz o horário, mas não os dias. Confirme com o museu: (27) 99873-4596.',
    fonte: FOLHA,
  },
  {
    titulo: 'Museu do Santuário de Anchieta',
    detalhe: 'Fecha das 12h às 13h. A igreja abre todo dia, das 8h às 17h, de graça',
    lugar: 'santuario-de-anchieta',
    ate: null, // acervo permanente
    horarios: HORARIO_SANTUARIO,
    preco: de('R$ 6'),
    fonte: { nome: 'A Gazeta, abr/2026', url: 'https://www.agazeta.com.br/hz/turismo/anchieta-em-um-dia-roteiro-de-bate-volta-saindo-de-vitoria-0426' },
  },
  {
    titulo: 'A Era da Imagem Analógica',
    detalhe: 'Exposição itinerante',
    lugar: 'sesc-sao-mateus',
    ate: '2026-12-15',
    horarios: DIAS_UTEIS,
    preco: GRATIS,
    fonte: SESC('exposicao-a-era-da-imagem-analogica-itinerante'),
  },
  {
    titulo: 'Museu da História da Moto',
    detalhe: 'Acervo itinerante de motocicletas',
    lugar: 'shopping-praia-da-costa',
    ate: '2026-12-31',
    horarios: null,
    horarioTexto: 'No horário do shopping',
    preco: de('R$ 25 a R$ 50'),
    fonte: { nome: 'Sympla', url: 'https://www.sympla.com.br/evento/entrada-comum/3653983' },
  },
];

module.exports = {
  COLETADO_EM,
  sescGloria,
  outros,
  escolhidosSympla,
  exposicoes,
};
