// Batalhas, feiras, cena alternativa, festas de rua e a varredura de Anchieta.
// Conferido à mão, um por um, em 14/12/2026, quase tudo nos perfis de quem organiza.
// Formato igual ao de fontes-manuais.js:
//   [lugar, início, fim, título, tipo, detalhe, preço, fonte, aviso]. Só a data (sem hora) = a fonte não diz o horário.
const { GRATIS, NAO_INFORMADO, de } = require('./precos');

const INSTA = (caminho) => ({ nome: `Instagram @${caminho.split('/')[0]}`, url: `https://www.instagram.com/${caminho}/` });
const CENA = (caminho) => ({ nome: 'Cena Capixaba', url: `https://cenacapixaba.com.br/${caminho}/` });

// ---------------------------------------------------------------- batalhas de rima e hip hop
const rima = [
  ['horto-de-maruipe', '2026-12-14T18:00', '22:00', 'Batalha do Estacionamento: 11 anos', 'rima', 'Edição de aniversário', GRATIS, INSTA('batalhadoestacionamento/p/Dg7rEmIhjOq'),
    'O post de hoje marca 18h; um anterior dizia 19h.'],
  ['praca-da-garoto', '2026-12-19T19:30', null, 'Batalha da Glória: The Last Dance 26', 'rima', 'Trios intermunicipais, a última do ano', GRATIS, INSTA('batalhadagloriaoficial/p/DgnSrQCB6_R')],
  ['rua-elisa-maria', '2026-12-19T17:30', null, 'Batalha do Semáforo: a última de 2026', 'rima', 'Em duplas', GRATIS, INSTA('batalhadosemaforo'),
    'Desta vez é em Guriri. O ponto de costume é o Sítio Histórico do Porto, aos sábados, 18h.'],
  ['praca-dos-ipes', '2026-12-26T19:00', null, 'E9 Convida: BDay do Sensei', 'rima', 'Inscrição de MCs às 18h30', GRATIS, INSTA('elemento9convida/p/Dgw8V8YhXII')],
  ['campo-do-normilhao', '2027-01-31T08:00', '20:00', 'Festival Consciência', 'rima', 'Rap, batalha, grafite, DJs e feira criativa', GRATIS, CENA('2026/12/festival-gratuito-reune-18-atracoes-da-cultura-de-rua-em-vila-velha')],
];

// ---------------------------------------------------------------- feiras e cena alternativa
const VINIL = INSTA('feiracapixabadovinil/p/Dg5C9QWRbPM');
const GARIMPEI = INSTA('brechojardimdapenha/p/Dg0ZKnosVnI');
const METROPOLIS = { nome: 'Cine Metrópolis', url: 'https://cinema.ufes.br/programa-semana' };
const MEIA = de('R$ 8 a R$ 16');

const alternativa = [
  ...[['14', 'MPB'], ['15', 'Rock'], ['16', 'Vinil Solidário'], ['17', 'Dia do Compacto'], ['18', 'Raridades']].map(([dia, tema]) => (
    ['masterplace', `2026-12-${dia}T12:00`, '18:00', `Feira Capixaba do Vinil: ${tema}`, 'feira', 'Edição de Natal', GRATIS, VINIL]
  )),
  ['masterplace', '2026-12-19T10:00', '17:00', 'Feira Capixaba do Vinil: Grande Encerramento', 'feira', 'DJ ao vivo e sorteio às 17h', GRATIS, VINIL],
  ['conjunto-dos-estados', '2026-12-18T09:00', '20:00', 'Garimpei! Encontro de Brechós', 'feira', 'Especial de Natal', NAO_INFORMADO, GARIMPEI],
  ['conjunto-dos-estados', '2026-12-19T08:00', '18:00', 'Garimpei! Encontro de Brechós', 'feira', 'Especial de Natal', NAO_INFORMADO, GARIMPEI],

  ['cine-metropolis', '2026-12-14T17:00', '18:40', 'Yellow Cake', 'cinema', '97 minutos', MEIA, METROPOLIS],
  ['cine-metropolis', '2026-12-14T19:00', '21:40', 'Jogos Vorazes: Amanhecer na Colheita', 'cinema', '159 minutos', MEIA, METROPOLIS],
  ['cine-metropolis', '2026-12-15T17:00', '18:40', 'Yellow Cake', 'cinema', '97 minutos', MEIA, METROPOLIS],
  ['cine-metropolis', '2026-12-16T13:00', '15:30', 'O Senhor das Moscas', 'cinema', 'Sessão seguida de debate', MEIA, METROPOLIS],
  ['cine-metropolis', '2026-12-16T16:00', '18:40', 'Jogos Vorazes: Amanhecer na Colheita', 'cinema', '159 minutos', MEIA, METROPOLIS],

  ['correria', '2026-12-18T22:00', null, 'Mundo Encantado 2000', 'festa', '', NAO_INFORMADO, INSTA('correriamusicbar/p/DezQccHln7w')],
  ['correria', '2026-12-19T22:00', null, 'Forró do Correria: 11 anos', 'musica', 'Gustavo Pingão, Trio Potiguá, Luiz Marreta, Ale Alves, Maik Clandestino e DJ Jhony', NAO_INFORMADO,
    { nome: 'Meaple', url: 'https://meaple.com.br/correria/forro-do-correria-11-anos' }],
  ['correria', '2026-12-26T22:00', null, 'Linkin Party', 'festa', '', NAO_INFORMADO, INSTA('correriamusicbar')],
  ['correria', '2027-01-02T21:00', null, 'Baú do Rock, especial de Ano Novo', 'musica', 'Amy Winehouse, Cazuza, anos 70 e 80', NAO_INFORMADO,
    { nome: 'Meaple', url: 'https://meaple.com.br/correria/bau-do-rock-especial-de-ano-novo' }],
  ['correria', '2027-01-09T22:00', null, 'Satisfaction 2000', 'festa', '', NAO_INFORMADO, INSTA('correriamusicbar')],
  ['correria', '2027-01-15T21:00', null, 'Groove Brazuca', 'musica', '', NAO_INFORMADO, INSTA('correriamusicbar')],
  ['correria', '2027-01-22T21:00', null, 'Latin Papi', 'festa', '', NAO_INFORMADO, INSTA('correriamusicbar')],
  ['correria', '2027-01-29T22:00', null, 'CarnaRock 2027, primeira noite', 'musica', '15 bandas em duas noites', NAO_INFORMADO, INSTA('correriamusicbar/reel/DghwMZNB7_c')],
  ['correria', '2027-01-30T22:00', null, 'CarnaRock 2027, segunda noite', 'musica', '15 bandas em duas noites', NAO_INFORMADO, INSTA('correriamusicbar/reel/DghwMZNB7_c')],

  ['casa-de-bamba', '2026-12-19T18:00', null, 'Lilian Lomeu: Sambaxé', 'samba', '', de('Couvert de R$ 20'), INSTA('casadebambavix/p/Dg7Qym_oIQz')],
  ['casa-de-bamba', '2026-12-20T11:00', '23:00', 'Rave do Samba: a última do ano', 'samba', '12 horas de samba, 3 rodas', NAO_INFORMADO, INSTA('casadebambavix/p/Dg8DpE2Nff6')],
  ['mercado-da-capixaba', '2026-12-20T14:00', null, 'Panela e Zilda Convidam', 'samba', 'Juninho Thybau, PC Macabu, Resenha do Jaca, Lobos do Samba e mais', de('Ingresso pago'), INSTA('botecodapanela/p/DggN38YhhM7')],
];

// ---------------------------------------------------------------- Anchieta
const MOQUECA = INSTA('iririvivo/p/DgiWddpMpEY');
const VERAO_ANCHIETA = INSTA('anchietaturismo/p/Dg7kajexwUN');

const anchieta = [
  ['praca-calil-miguel', '2026-12-18T18:00', '2026-12-19T01:00', 'A Moqueca é Aqui!: Nana Nunes e Maçã Elétrica', 'tradicao', '19h30 aula-show de moqueca e Banda Maçã Elétrica, 22h30 Nana Nunes', GRATIS, MOQUECA],
  ['praca-calil-miguel', '2026-12-19T18:00', '2026-12-20T01:00', 'A Moqueca é Aqui!: Paulo Bolzan e Flor de Cactus', 'tradicao', '19h Paulo Bolzan, 22h Banda Flor de Cactus', GRATIS, MOQUECA],
  ['praca-calil-miguel', '2026-12-20T18:00', '23:00', 'A Moqueca é Aqui!: Pagode do Sulinho', 'tradicao', '19h Pagode do Sulinho', GRATIS, MOQUECA],
  ['vila-de-natal-anchieta', '2026-12-19T20:00', null, 'La La Land: as Estações da Vida', 'teatro', 'Dança, programa Anchieta Rumo ao Futuro', GRATIS, INSTA('semej.anchieta/p/DgnjgZ8mR0Y')],
  ['boca-da-baleia', '2026-12-26T15:00', null, 'Sunset Experience', 'festa', 'DJ Tallys Brega, Abertura de Verão', GRATIS, VERAO_ANCHIETA],
  ['praia-central-anchieta', '2026-12-26T20:00', null, 'Alexandre Pires: Pagonejo Bão', 'musica', 'Abertura de Verão. 20h Karol e Matheus, 22h Alexandre Pires', GRATIS, VERAO_ANCHIETA],
  ['praia-central-anchieta', '2027-01-01T22:00', null, 'Jammil', 'musica', 'Verão em Anchieta', GRATIS, INSTA('prefeitura.anchieta/p/DgcncLPhb6D')],
  ['castelhanos', '2027-01-09T18:00', null, 'Mumuzinho', 'samba', 'Verão em Anchieta', GRATIS, INSTA('prefeitura.anchieta/p/DgdJZWsJlaM')],
];

// ---------------------------------------------------------------- Festa de São Benedito na Serra
const SAO_BENEDITO = { nome: 'Associação das Bandas de Congo da Serra', url: 'https://abcserra.org.br/publicacao/festa-de-sao-benedito-2026' };
const serra = [
  ['2026-12-19T18:00', null, 'Desfile das Bandas de Congo Mirim', ''],
  ['2026-12-24T05:00', null, 'Alvorada de Natal com congo', 'Banda de Congo Konshaça e Banda Estrela dos Artistas. Missa às 19h30'],
  ['2026-12-25T17:00', null, 'Puxada do Navio Palermo', '17h missa e procissão, 20h puxada com bandas de congo'],
  ['2026-12-26T18:30', null, 'Puxada e Fincada do Mastro', '18h30 puxada, 21h fincada do mastro e fogos'],
  ['2026-12-27T18:00', null, 'Desfile das Bandas de Congo', '19h missa, shows às 21h30 e 22h30'],
].map(([inicio, fim, titulo, detalhe]) => (
  ['matriz-da-serra', inicio, fim, titulo, 'tradicao', ['Festa de São Benedito, 181 anos', detalhe].filter(Boolean).join('. '), GRATIS, SAO_BENEDITO]
));

// ---------------------------------------------------------------- virada e verão de rua
const VIRADA = { nome: 'Folha Vitória', url: 'https://www.folhavitoria.com.br/agenda-de-eventos/reveillon-de-vitoria-tera-kamisa-10-netto-brito-e-queima-de-fogos-veja-a-programacao/' };
const GURIRI = { nome: 'Folha Vitória', url: 'https://www.folhavitoria.com.br/agenda-de-eventos/claudia-leitte-biquini-cavadao-e-leo-santana-veja-os-shows-gratuitos-do-verao-guriri-2027/' };
const ARENA = (pagina) => ({ nome: 'ES Hoje', url: `https://eshoje.com.br/entretenimento/2026/12/${pagina}/` });
const NO_QUIOSQUE = 'Arena de Verão, entre os quiosques 4 e 5';

const verao = [
  ['orla-de-cariacica', '2026-12-27T18:00', null, 'Abertura do verão na Nova Orla', 'musica', 'Felipe Brava, Padre Anderson Gomes e mais', GRATIS,
    { nome: 'A Tribuna', url: 'https://tribunaonline.com.br/cotidiano/reveillon-2027-grande-vitoria/' }],
  ['praia-de-camburi', '2026-12-31T21:00', null, 'Réveillon de Vitória em Camburi', 'festa', '21h Pele Morena, 23h Netto Brito. Na altura da Av. Adalberto Simão Nader', GRATIS, VIRADA],
  ['ilha-das-caieiras', '2026-12-31T21:00', null, 'Réveillon de Vitória na Ilha das Caieiras', 'festa', '21h Samba Crioulo, 23h Kamisa 10', GRATIS, VIRADA],
  ['praia-de-camburi', '2027-01-02T20:00', null, 'Parangolé', 'musica', `${NO_QUIOSQUE}. 20h Lilian Lomeu, 22h Parangolé`, GRATIS, ARENA('vitoria-tera-noite-de-pagode')],
  ['praia-de-camburi', '2027-01-03T19:00', null, 'Jota Quest', 'musica', `${NO_QUIOSQUE}. 19h Dona Fran, 21h Jota Quest`, GRATIS, ARENA('vitoria-tera-noite-de-pagode')],
  ['praia-de-camburi', '2027-01-08T20:00', null, 'Pixote', 'samba', `${NO_QUIOSQUE}. Abertura de Suelen Nascimento`, GRATIS, ARENA('vitoria-tera-noite-de-pagode')],
  ['praia-de-camburi', '2027-01-09T20:00', null, 'Theuzinho', 'musica', `${NO_QUIOSQUE}. Forró e arrocha, abertura de Luma`, GRATIS, ARENA('arena-de-verao-forro-arrocha')],
  ...[['2026-12-31', 'Papazoni'], ['2027-01-01', 'Claudia Leitte'], ['2027-01-02', 'Toque Dez'], ['2027-01-03', 'Belo'], ['2027-01-08', 'Biquini Cavadão'],
    ['2027-01-09', 'Jota Quest'], ['2027-01-17', 'Léo Santana'], ['2027-01-30', 'Xanddy Harmonia']].map(([dia, artista]) => (
    ['guriri', dia, null, `${artista} em Guriri`, 'musica', 'Verão Guriri 2027', GRATIS, GURIRI, 'A prefeitura confirmou o dia, mas ainda não o horário.']
  )),
];

module.exports = [...rima, ...alternativa, ...anchieta, ...serra, ...verao];
