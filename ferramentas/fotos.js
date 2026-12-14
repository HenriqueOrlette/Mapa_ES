// Fotos de cada lugar, só com licença livre (Wikimedia Commons). Autor e licença vêm de lá com: npm run fotos
//   commons    nome do arquivo no Commons
//   legenda    o que a foto mostra de verdade
//   arredores  true quando a foto é da vizinhança, e não do lugar: o site avisa e não usa na lista
//   foco       centro do corte, de 0 a 1 (x, y); zoom 2 aproxima duas vezes; mini vale só para a miniatura
//   autor      quando o crédito pedido é diferente do que está no campo de autor do Commons
// Para usar uma foto sua, veja preparar-fotos.js.
module.exports = {
  // Vitória
  'sesc-gloria': { commons: 'Sesc Glória Centro de Vitória.jpg', legenda: 'O prédio do antigo Teatro Glória, no Centro', foco: [0.5, 0.48] },
  'theatro-carlos-gomes': { commons: 'VitorJubini TheatroCarlosGomes Vitoria ES (40282600414).jpg', legenda: 'A fachada do teatro', autor: 'Vitor Jubini/MTur' },
  maes: { commons: 'Museu de Arte do Espírito Santo Vitória 2019-4236.jpg', legenda: 'A fachada do museu' },
  'cais-das-artes': { commons: 'Mendes da rocha; cais das artes (em construção) (6154003948).jpg', legenda: 'O prédio ainda em obras, em 2011', foco: [0.5, 0.85], zoom: 1.2 },
  'praca-costa-pereira': { commons: 'Praça Costa Pereira Centro Histórico de Vitória ES 2.jpg', legenda: 'A praça vista do alto' },
  'palacio-sonia-cabral': { commons: 'Palácio Sônia Cabral 4 (código E03).jpg', legenda: 'A fachada do palácio' },
  'pib-vitoria': { commons: 'Vitoria, Espirito Santo by Sturm (Aug 2022) 046.jpg', legenda: 'A igreja vista do alto, na avenida beira-mar' },
  'dionisio-rosendo': { commons: 'Rua Dionísio Rosendo 120 Vitória Espírito Santo 2019-3887.jpg', legenda: 'A casa, na Cidade Alta' },
  oasis: { commons: 'Cenas de Camburi (47013918624).jpg', legenda: 'a Praia de Camburi', arredores: true },
  'clube-a': { commons: 'VitorJubini PraiaDoCanto Vitoria ES (40950284602).jpg', legenda: 'barcos na Praia do Canto', arredores: true, autor: 'Vitor Jubini/MTur' },
  'teatro-campaneli': { commons: 'Enseada do Suá, Vitória - ES, Brazil - panoramio (3).jpg', legenda: 'barcos de pesca na Enseada do Suá', arredores: true },
  'motor-rockers': { commons: 'Praia do Canto e arredores - 04.jpg', legenda: 'a Praia do Canto vista do alto', arredores: true },
  fluente: { commons: 'Canal de Camburi - Praia do Canto, Vitória-ES Brasil - panoramio.jpg', legenda: 'o Canal de Camburi', arredores: true },

  // Vila Velha
  joker: { commons: 'Vista do Teatro Municipal Élio de Almeida Vianna no Parque Urbano Duque de Caxias, Vila Velha ES.jpg', legenda: 'o Parque Duque de Caxias, no Centro de Vila Velha', arredores: true },
  'shopping-praia-da-costa': { commons: 'Kinoplex Praia da Costa - 01.jpg', legenda: 'O cinema do shopping' },
  'bolsao-moreno': { commons: 'Praia da Costa, Vila Velha - ES, Brazil - panoramio.jpg', legenda: 'a Praia da Costa vista do mar', arredores: true, foco: [0.5, 0.82], zoom: 1.5 },
  correria: { commons: 'Ciclofaixa na Avenida José Júlio de Souza, Vila Velha ES.JPG', legenda: 'a avenida da praia, a mesma do bar', arredores: true },
  garrafeiros: { commons: 'Praia de Itaparica, Vila Velha ES.JPG', legenda: 'a Praia de Itaparica', arredores: true },
  'praca-da-garoto': { commons: 'Batons gigantes em frente à loja da Garoto, Vila Velha ES.JPG', legenda: 'os batons gigantes da fábrica da Garoto', arredores: true, foco: [0.5, 0.5] },

  // Interior e litoral
  guriri: { commons: 'Calçadão de Guriri 2.jpg', legenda: 'O calçadão da praia, em 2007' },
  'forro-da-padaria': { commons: 'Bar de festividades do forró tracional de Itaúnas Conceição da Barra 1.jpg', legenda: 'O bar, na vila de Itaúnas', foco: [0.5, 0.45] },
  'buraco-do-tatu': { commons: 'Bar de festividades do forró tracional de Itaúnas Conceição da Barra 8.jpg', legenda: 'placas na vila de Itaúnas', arredores: true },
  'campo-itaunas': { commons: 'Pequi Vinagrero vila de Itaúnas Conceição da Barra ES 1.jpg', legenda: 'o tronco de pequi-vinagreiro, na vila', arredores: true },
  trancoso: { commons: 'Praia de Setiba, Guarapari ES.JPG', legenda: 'a Praia de Setiba', arredores: true },
  'cais-7': { commons: 'Guarapari-ES-Brasil Igreja Nossa Senhora da Conceição. Vista frontal.jpg', legenda: 'a antiga Matriz de Guarapari', arredores: true },
  'praca-22-de-agosto': { commons: 'Casarão dos Calmons Linhares-ES 1.jpg', legenda: 'o Casarão dos Calmon, em Linhares', arredores: true },

  // Rodas de samba e bares
  'casa-de-bamba': { commons: 'Edificio Centro 2 (código I115).jpg', legenda: 'A casa, na Rua Gama Rosa' },
  'bar-da-zilda': { commons: 'Quadra da Escola de Samba Unidos da Piedade Morro da Piedade Vitória ES 3.jpg', legenda: 'ensaio na quadra da Unidos da Piedade', arredores: true },
  'bar-do-nei': { commons: 'Rua sete - panoramio.jpg', legenda: 'uma alfaiataria da Rua Sete, em 2016', arredores: true, foco: [0.5, 0.6] },
  'gordinho-sambao': { commons: 'Sambão do Povo Vitória ES 2.jpg', legenda: 'o Sambão do Povo, passarela das escolas de samba', arredores: true, foco: [0.5, 0.7] },
  'mae-joana': { commons: 'Entardecer em Camburi (46885945494).jpg', legenda: 'fim de tarde em Jardim Camburi', arredores: true },
  'samba-e-resenha': { commons: 'AMR-CARIACICA CAMPOGRANDECARIACICA- RUA DE CAMPO GRANDE - panoramio.jpg', legenda: 'o comércio de Campo Grande', arredores: true },

  // Batalhas de rima
  'atlantica-parque': { commons: 'Entardecer em Camburi (40643664643).jpg', legenda: 'Fim de tarde no Atlântica Parque' },
  'praca-encontro-das-aguas': { commons: 'Ribeirão Juara - panoramio (11).jpg', legenda: 'barcos no Ribeirão Juara', arredores: true },

  // Feiras e cena alternativa
  'conjunto-dos-estados': { commons: 'Feira de Jardim da Penha - Vitória-ES - panoramio.jpg', legenda: 'a feira livre de Jardim da Penha', arredores: true },
  'praca-getulio-vargas': { commons: 'Estátua de Getúlio Vargas Vitória Espírito Santo 2019-5346.jpg', legenda: 'A estátua de Getúlio Vargas, na praça', foco: [0.5, 0.35], autor: 'Paul R. Burley' },
  'rua-da-lama': { commons: 'É dia de feira (5219586691).jpg', legenda: 'noite de feira em Jardim da Penha, em 2010', arredores: true },
  'praca-dos-namorados': { commons: 'Praça dos Namorados - Vitória-ES - panoramio (3).jpg', legenda: 'A praça, na orla da Praia do Canto' },

  // Museus, cinema e praças
  mucane: { commons: 'Museu Capixaba do Negro MUCANE Vitória ES6.jpg', legenda: 'O museu, ao lado do Parque Moscoso' },
  'palacio-anchieta': { commons: 'Palácio Anchieta Vitória Espírito Santo 2019-4649.jpg', legenda: 'A escadaria e a fachada do palácio' },
  'mercado-da-capixaba': { commons: 'Mercado da Capixaba Vitória Espírito Santo 2019-5147.jpg', legenda: 'O mercado, em 2019' },
  'cine-metropolis': { commons: 'Ufes (6571844141).jpg', legenda: 'o campus da Ufes em Goiabeiras, em 2011', arredores: true },
  'praia-de-camburi': { commons: 'Cenas de Camburi (47013903204).jpg', legenda: 'O calçadão no fim da tarde' },
  'ilha-das-caieiras': { commons: 'Ilha das caieiras - panoramio (2).jpg', legenda: 'As casas sobre a água' },
  'orla-de-cariacica': { commons: 'Porto santana, cariacica es - panoramio.jpg', legenda: 'barcos em Porto de Santana, em 2013', arredores: true },
  'matriz-da-serra': { commons: 'Igreja Nossa Senhora da Conceição - Serra Sede - ES - panoramio (3).jpg', legenda: 'A igreja, na Serra Sede' },

  // Anchieta
  'santuario-de-anchieta': { commons: 'MarceloMoryan SantuarioNacionalJosedeAnchieta Anchieta ES (40182568104).jpg', legenda: 'A igreja do santuário', autor: 'Marcelo Moryan/MTur' },
  'praia-central-anchieta': { commons: 'MarceloMoryan PraiadoCentro Anchieta ES (39996768145).jpg', legenda: 'Um barco na praia do Centro', autor: 'Marcelo Moryan/MTur' },
  'vila-de-natal-anchieta': { commons: 'Avenida Carlos Lindenberg com a Praia Central à direita, Anchieta ES.JPG', legenda: 'a avenida da Praia Central', arredores: true },
  'praca-calil-miguel': { commons: 'FernandoMadeira BalneariodeIriri-PraiadosNamorados Anchieta ES (26018358297).jpg', legenda: 'a Praia dos Namorados, em Iriri', arredores: true, autor: 'Fernando Madeira/MTur' },
  castelhanos: { commons: 'Amanhecer (64423659).jpeg', legenda: 'Amanhecer em Castelhanos' },
  'boca-da-baleia': { commons: 'Boca da baleia.jpeg', legenda: 'Fim de tarde na Boca da Baleia', foco: [0.5, 0.36] },
};
