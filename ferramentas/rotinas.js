// O que se repete: rodas de samba, batalhas de rima, feiras e encontros. Conferido à mão em 14/12/2026.
//
// Cada linha: { lugar, titulo, tipo, dias, hora, ... }
//   dias: dias da semana, 0 = domingo
//   semanas: só algumas semanas do mês: 1, 2, 3... ou -1 para a última. Sem isso, vale toda semana.
//   datas: no lugar de "dias", uma lista fechada de datas
//   hora / fim: null quando a fonte não diz
//   exceto: datas em que não acontece, ou em que já existe um evento próprio na agenda
//   aviso: troca o recado padrão de "confirme antes de ir"
//   pausa: está em recesso ou sem data. Aparece na página do lugar, nunca na programação.
const { GRATIS, NAO_INFORMADO, DEPENDE, COUVERT, de } = require('./precos');

const GAZETA = { nome: 'A Gazeta, dez/2025', url: 'https://www.agazeta.com.br/hz/cultura/onde-tem-samba-na-grande-vitoria--saiba-onde-curtir-1225' };
const INSTA = (caminho) => ({ nome: `Instagram @${caminho.split('/')[0]}`, url: `https://www.instagram.com/${caminho}/` });

const samba = [
  { lugar: 'mar-e-terra', titulo: 'Samba no Mar e Terra', dias: [1], hora: '19:30', preco: DEPENDE, fonte: GAZETA },
  { lugar: 'samba-e-resenha', titulo: 'Samba e Resenha', dias: [1], hora: '19:00', preco: GRATIS, fonte: INSTA('sambaeresenhaofc') },
  { lugar: 'cola-que-e-sucesso', titulo: 'Cola que é Sucesso', dias: [2], hora: '19:00', preco: GRATIS, fonte: GAZETA },
  { lugar: 'bar-do-gordao', titulo: 'Terça Original', dias: [2], hora: '19:30', preco: GRATIS, fonte: GAZETA },
  { lugar: 'migue-botequim', titulo: 'Samba no Migué', dias: [2, 5, 0], hora: '18:00', preco: DEPENDE, fonte: GAZETA },
  { lugar: 'novo-imperio', titulo: 'Resenha do Jaca', dias: [3], hora: '18:00', preco: DEPENDE, fonte: GAZETA },
  { lugar: 'casa-de-bamba', titulo: 'Noite na Casa de Bamba', dias: [2, 3, 4, 5, 6], hora: '18:00', preco: COUVERT, fonte: INSTA('casadebambavix'), exceto: ['2026-12-19'],
    detalhe: 'Música brasileira ao vivo, até a meia-noite', aviso: 'Cada noite tem um artista. Veja quem toca no Instagram da casa.' },
  { lugar: 'gordinho-praia-do-canto', titulo: 'Pagode no Gordinho', dias: [4, 5], hora: '21:00', preco: de('R$ 30 a R$ 60'), fonte: INSTA('gordinhopraiadocanto'), detalhe: 'Para maiores de 18' },
  { lugar: 'gordinho-praia-do-canto', titulo: 'Pagode no Gordinho', dias: [6, 0], hora: '20:00', preco: de('R$ 30 a R$ 60'), fonte: INSTA('gordinhopraiadocanto'), detalhe: 'Para maiores de 18' },
  { lugar: 'garrafeiros', titulo: 'Samba no Garrafeiros', dias: [5], hora: null, preco: DEPENDE, fonte: GAZETA, detalhe: 'A casa abre às 17h' },
  { lugar: 'mae-joana', titulo: 'Pagode na Mãe Joana', dias: [5], hora: '18:00', preco: COUVERT, fonte: INSTA('maejoanabotequim'), detalhe: 'Para maiores de 18' },
  { lugar: 'mae-joana', titulo: 'Pagode na Mãe Joana', dias: [6], hora: '17:00', preco: COUVERT, fonte: INSTA('maejoanabotequim'), detalhe: 'Para maiores de 18' },
  { lugar: 'bar-dos-coroas', titulo: 'Samba no Bar dos Coroas', dias: [5], hora: '15:00', preco: DEPENDE, fonte: GAZETA },
  { lugar: 'gordinho-sambao', titulo: 'Samba no Gordinho Sambão', dias: [5, 6], hora: null, preco: DEPENDE, fonte: INSTA('gordinhosambao') },
  { lugar: 'bar-do-nei', titulo: 'Samba da Xepa', dias: [6], hora: '13:00', preco: GRATIS, fonte: INSTA('bardonei3') },
  { lugar: 'bar-da-zilda', titulo: 'Samba no Bar da Zilda', dias: [6, 0], hora: '21:00', preco: GRATIS, fonte: INSTA('bardazilda/reel/DUvMhx7ikbF') },
  { lugar: 'defumes', titulo: "Samba no Defume's", dias: [0], hora: '12:00', preco: DEPENDE, fonte: GAZETA },
  { lugar: 'bar-do-paulista', titulo: 'Samba no Bar do Paulista', dias: [0], hora: '15:00', preco: DEPENDE, fonte: GAZETA },
].map((r) => ({ tipo: 'samba', ...r }));

const rima = [
  { lugar: 'horto-de-maruipe', titulo: 'Batalha do Estacionamento', dias: [1], hora: '19:00', fonte: INSTA('batalhadoestacionamento'), exceto: ['2026-12-14'] },
  { lugar: 'praca-de-itaciba', titulo: 'Batalha da Navalha', dias: [2], hora: '19:30', fonte: INSTA('batalhadanavalha') },
  { lugar: 'praca-colina', titulo: 'Batalha da Colina', dias: [3], hora: '19:30', fonte: INSTA('batalhadacolina'),
    aviso: 'O perfil diz quarta, 19h30; A Tribuna publicou terça, 19h. Confirme no Instagram antes de ir.' },
  { lugar: 'praca-da-paz-carloni', titulo: 'Batalha da Região', dias: [6], hora: '18:30', fonte: INSTA('batalhadaregiao') },

  // Sem data marcada em 14/12/2026
  { lugar: 'ilha-do-principe', titulo: 'Batalha do N9V', dias: [3], hora: '19:00', fonte: INSTA('batalhadon9v'), pausa: 'Em recesso: a última de 2026 foi em 6/12. A volta em 2027 ainda não tem data.' },
  { lugar: 'atlantica-parque', titulo: 'Batalha do Atlântica (ATL)', dias: [5], hora: '19:00', fonte: INSTA('bdatlantica/p/Dg1Sng1G7PA'), pausa: 'Em recesso: a temporada 2026 fechou em 11/12. A volta em 2027 ainda não tem data.' },
  { lugar: 'praca-encontro-das-aguas', titulo: 'Batalha da Orla', dias: [6], hora: null, fonte: INSTA('batalhadaorla.es'), pausa: 'Em recesso: o perfil promete novidades para 2027.' },
  { lugar: 'praca-castelo-branco', titulo: 'Batalha do Castelo', dias: [5], hora: '19:30', fonte: INSTA('batalhadocastelo_'), pausa: 'Sem data marcada: em 7/12 o perfil avisou que logo teria novidades.' },
  { lugar: 'praca-do-ifes', titulo: 'Batalha Yin Yang', dias: [6], hora: '19:30', fonte: INSTA('batalhadayinyang'), pausa: 'Sem data marcada: o perfil não posta desde 19/9.' },
  { lugar: 'praca-nova-bethania', titulo: 'Batalha do NB', dias: [0], hora: '19:00', fonte: INSTA('batalhadonboficial'), pausa: 'Sem data marcada: era um domingo sim, outro não, e o último post é de julho de 2026.' },
  { lugar: 'flexal-2', titulo: 'Batalha do F', dias: [], hora: null, fonte: INSTA('batalhadof'), pausa: 'Sem data marcada no perfil.' },
  { lugar: 'pista-colatina-velha', titulo: 'Batalha da Clarô', dias: [], hora: null, fonte: INSTA('batalhadaclaro_'), pausa: 'Sem data marcada no perfil.' },
  { lugar: 'praca-22-de-agosto', titulo: "Linha de MC's", dias: [], hora: null, fonte: INSTA('linhademcs'), pausa: 'Sem data marcada: o perfil não posta desde fevereiro de 2025.' },
  { lugar: 'galpao-agua-quente', titulo: 'Batalha do Guarapari', dias: [], hora: null, fonte: INSTA('bdgoficial_'), pausa: 'Sem data marcada: o último post é de julho de 2026.' },
].map((r) => ({ tipo: 'rima', preco: GRATIS, ...r }));

const feira = [
  { lugar: 'masterplace', titulo: 'Feira Capixaba do Vinil', dias: [6], semanas: [-1], hora: '10:00', fim: '17:00', preco: GRATIS, fonte: INSTA('feiracapixabadovinil'), exceto: ['2026-12-26'] },
  { lugar: 'praca-getulio-vargas', titulo: 'Feira de Antiguidades da Praça Getúlio Vargas', dias: [6], semanas: [3], hora: '09:00', fim: '16:00', preco: GRATIS,
    fonte: { nome: 'Jornal do ES', url: 'https://jornaldoes.com.br/amantes-de-antiguidades-tem-encontro-marcado-neste-sabado-na-praca-getulio-vargas/' } },
  { lugar: 'rua-da-lama', titulo: 'Feira de Antiguidades da Rua da Lama', dias: [6], semanas: [1], hora: '09:00', fim: '16:00', preco: GRATIS,
    fonte: { nome: 'Prefeitura de Vitória', url: 'https://www.vitoria.es.gov.br/noticias/feira-de-antiguidades-da-rua-da-lama-celebra-tres-anos-com-programacao-especial-neste-sabado-5-57901' } },
  { lugar: 'praca-dos-namorados', titulo: 'Artes na Praça', dias: [6, 0], hora: '18:00', fim: '22:00', preco: GRATIS, detalhe: 'Artesanato, cerca de 200 expositores',
    fonte: { nome: 'Prefeitura de Vitória', url: 'https://vitoria.es.gov.br/semc/artes-na-praca' } },
  { lugar: 'shopping-mestre-alvaro', titulo: 'Jogada de Mestre', dias: [5], hora: '18:00', fim: '22:00', preco: GRATIS, detalhe: 'Jogos de tabuleiro e RPG, piso L2',
    fonte: { nome: 'Tempo Novo', url: 'https://www.portaltemponovo.com.br/serra-tera-encontros-fixos-de-jogos-de-tabuleiro-e-rpg/' } },
  { lugar: 'shopping-mestre-alvaro', titulo: 'Lance de Mestre', dias: [2], hora: '18:00', preco: NAO_INFORMADO, detalhe: 'Encontro de xadrez, piso L2', fonte: INSTA('dungeoncapixaba/p/DguebpKOD5B') },
].map((r) => ({ tipo: 'feira', ...r }));

const outras = [
  { lugar: 'mucane', titulo: 'Baile Charme do Mucane', tipo: 'festa', dias: [5], semanas: [2], hora: '18:00', fim: '23:00', preco: GRATIS,
    fonte: { nome: 'Folha Vitória', url: 'https://www.folhavitoria.com.br/cultura/agenda-cultural/festival-de-rap-musical-natalino-e-samba-e-mais-atracoes-para-curtir-no-fim-de-semana-do-es/' },
    pausa: 'Em recesso: a temporada 2026 fechou em 11/12. As datas de 2027 ainda não saíram.' },
  { lugar: 'vila-de-natal-anchieta', titulo: 'Natal Iluminado: Vila de Natal', tipo: 'festa', hora: '18:30', fim: '22:30', preco: NAO_INFORMADO, detalhe: 'Casa do Papai Noel e brinquedos', fonte: INSTA('anchietaturismo/p/DgfYHGchU9c'),
    datas: ['2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-23', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30',
      '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05', '2027-01-06'],
    aviso: 'Não funciona em dia de chuva.' },
];

module.exports = [...samba, ...rima, ...feira, ...outras];
