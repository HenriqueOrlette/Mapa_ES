// O que vai na página de cada lugar além do endereço:
//   instagram: um ou mais perfis. O primeiro é o do lugar; os outros, de quem faz os eventos ali.
//   tipo: só para lugares sem programação hoje (nos outros, o tipo sai da própria agenda).
//   nota: uma frase de serviço, quando ajuda.
// Perfis abertos um por um em 14/12/2026. Quem não está aqui não tem perfil oficial encontrado.
const perfil = (instagram, resto = {}) => ({ instagram: [].concat(instagram), ...resto });

// Perfil apontado pelo site do Sesc ES. Sem login, o Instagram não mostra a página.
const SESC = 'sesc.es.oficial';

module.exports = {
  // Teatros, museus e centros culturais
  'sesc-gloria': perfil(SESC),
  'sesc-vila-velha': perfil(SESC),
  'sesc-aracruz': perfil(SESC),
  'sesc-linhares': perfil(SESC),
  'sesc-sao-mateus': perfil(SESC),
  'theatro-carlos-gomes': perfil('theatrocarlosgomes.es'),
  maes: perfil('maesmuseu'),
  'cais-das-artes': perfil('caisdasartes.es'),
  'palacio-sonia-cabral': perfil('soniacabral.es'),
  'cineteatro-das-artes': perfil('cineteatrodasartes'),
  'cine-metropolis': perfil('cineclubemetropolis'),
  'santuario-de-anchieta': perfil('santuariodeanchieta'),

  // Igrejas, shoppings e espaços de evento
  'pib-vitoria': perfil('pibvitoriaoficial'),
  'batista-itaparica': perfil('pibitaparica'),
  arautos: perfil('arautos_espiritosanto'),
  'shopping-praia-da-costa': perfil('shoppingpraiadacosta'),
  solarium: perfil('cerimonialsolarium'),
  trancoso: perfil('pousadatrancoso'),
  'cais-7': perfil('cais7guarapari'),

  // Casas de show e bares
  'recreio-dos-olhos': perfil('recreiodosolhos'),
  oasis: perfil('oasisbeachclubvix'),
  'clube-a': perfil('clubea.vix'),
  'motor-rockers': perfil('motor_rockers'),
  fluente: perfil('fluentecultureclub'),
  bolt: perfil('boltredux'),
  joker: perfil('jokercomedybar'),
  correria: perfil('correriamusicbar'),
  'planet-rock': perfil('planetrockpubguriri'),
  'forro-da-padaria': perfil('forrodapadariaitaunas'),
  'buraco-do-tatu': perfil('buracodotatuitaunas'),
  'campo-itaunas': perfil('buracodotatuitaunas'),
  nalapa: perfil('nalapabar'),
  oldskull: perfil('oldskull_bar', { tipo: 'musica', nota: 'Bar de metal, terror e quadrinhos. Abre quarta e quinta das 18h à meia-noite, sexta e sábado das 18h às 3h.' }),

  // Samba
  'bar-da-zilda': perfil(['bardazilda', 'panelaezildaconvidam']),
  'casa-de-bamba': perfil('casadebambavix', { nota: 'Música de terça a sábado, das 18h à meia-noite.' }),
  'bar-do-nei': perfil('bardonei3'),
  'gordinho-sambao': perfil('gordinhosambao'),
  'novo-imperio': perfil('novoimperio'),
  'gordinho-praia-do-canto': perfil('gordinhopraiadocanto'),
  'mae-joana': perfil('maejoanabotequim'),
  garrafeiros: perfil('garrafeiros.botequim'),
  'samba-e-resenha': perfil('sambaeresenhaofc'),
  'migue-botequim': perfil('miguebotequim'),
  'bar-do-paulista': perfil('do_paulista'),
  'praca-dos-bentos': perfil('sambadosbentos'),
  'bolsao-moreno': perfil('castanheiras360'),
  'mercado-da-capixaba': perfil('panelaezildaconvidam'),

  // Batalhas de rima e hip hop
  'horto-de-maruipe': perfil('batalhadoestacionamento'),
  'ilha-do-principe': perfil('batalhadon9v'),
  'atlantica-parque': perfil('bdatlantica'),
  'praca-do-ifes': perfil('batalhadayinyang'),
  'praca-da-garoto': perfil('batalhadagloriaoficial'),
  'praca-de-itaciba': perfil('batalhadanavalha'),
  'praca-castelo-branco': perfil('batalhadocastelo_'),
  'flexal-2': perfil('batalhadof'),
  'praca-colina': perfil('batalhadacolina'),
  'praca-da-paz-carloni': perfil('batalhadaregiao'),
  'praca-encontro-das-aguas': perfil('batalhadaorla.es'),
  'praca-dos-ipes': perfil('elemento9convida'),
  'praca-nova-bethania': perfil('batalhadonboficial'),
  'rua-elisa-maria': perfil('batalhadosemaforo'),
  'pista-colatina-velha': perfil('batalhadaclaro_'),
  'praca-22-de-agosto': perfil('linhademcs'),
  'galpao-agua-quente': perfil('bdgoficial_'),

  // Feiras e encontros
  masterplace: perfil(['masterplacemall', 'feiracapixabadovinil']),
  'conjunto-dos-estados': perfil('brechojardimdapenha'),
  'shopping-mestre-alvaro': perfil(['shoppingmestrealvaro', 'dungeoncapixaba']),

  // Anchieta e Serra
  'praca-calil-miguel': perfil('iririvivo'),
  'praia-central-anchieta': perfil('anchietaturismo'),
  'vila-de-natal-anchieta': perfil('anchietaturismo'),
  'boca-da-baleia': perfil('anchietaturismo'),
  castelhanos: perfil('anchietaturismo'),
  'matriz-da-serra': perfil('abcserra'),
};
