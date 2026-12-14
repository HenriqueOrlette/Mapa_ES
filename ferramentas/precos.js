// Os jeitos de escrever preço no site. gratis: true, false ou null (a fonte não diz).
module.exports = {
  GRATIS: { gratis: true, texto: 'Grátis' },
  RETIRADA: { gratis: true, texto: 'Grátis, com retirada de ingresso' },
  NAO_INFORMADO: { gratis: null, texto: 'Preço não informado' },
  DEPENDE: { gratis: null, texto: 'Entrada varia conforme o dia' },
  COUVERT: { gratis: false, texto: 'Com couvert' },
  de: (texto) => ({ gratis: false, texto }),
};
