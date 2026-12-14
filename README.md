# Mastro (nome provisório)

Agenda cultural do Espírito Santo num mapa ilustrado: o estado é um desenho, e ao aproximar ele vira o mapa de ruas. Cada mastro é um lugar com programação. Quem quer ir direto ao ponto usa a busca, o calendário, a aba Lugares ou a lista grande.

## Rodar

    npm run dev        # abre em http://localhost:4173
    npm test           # regras de data, filtro, busca e calendário
    npm run coletar    # busca eventos no Sympla
    npm run fotos      # baixa as fotos escolhidas, corta e guarda os créditos
    npm run dados      # monta site/dados/agenda.json
    npm run mapa       # redesenha o estado (npm run mapa:baixar traz contorno, relevo e rios)

## Publicar

Cada envio para o ramo `main` roda os testes e publica a pasta `site/` em https://henriqueorlette.github.io/Mapa_ES/ (`.github/workflows/publicar.yml`). Se o endereço mudar, troque também as linhas `og:` e `canonical` de `site/index.html`.

## Onde mexer

Tudo em `ferramentas/`. Cada lugar tem um código, como `bar-da-zilda`, definido em `lugares.js`.

| Para mudar | Arquivo |
| --- | --- |
| Endereço e ponto no mapa | `lugares.js` |
| Instagram e recado de um lugar | `perfis.js` |
| Eventos com data: teatros, shows, museus | `fontes-manuais.js` |
| Eventos com data: batalhas, feiras, cena alternativa, Anchieta | `fontes-da-rua.js` |
| O que se repete toda semana ou todo mês, e o que está em recesso | `rotinas.js` |
| Foto de licença livre (Wikimedia Commons) | `fotos.js` |
| Foto sua | salve como `fotos-minhas/bar-da-zilda.jpg` ou `fotos-minhas/bar-da-zilda - Quem Fotografou.jpg`, na raiz do projeto |

Depois de mexer: `npm run fotos` (só se mudou foto), `npm run dados` e `npm test`.

## Escopo combinado em 14/12/2026

- Site público, sem login. Cultura do estado inteiro.
- Abre no estado e mergulha até as ruas. Estilo "ES ilustrado".
- Filtros: hoje, fim de semana, 7 dias, tudo, um dia no calendário; cidade; tipo de programa; só grátis.
- Busca por lugar, artista, estilo, bairro, cidade, dia ou perfil do Instagram.
- Aba Lugares: diretório por cidade ou por distância. No computador, "Ver em lista" troca o mapa por cartões com foto.
- Perto de mim, salvar no calendário, mandar no WhatsApp.
- Bares, batalhas de rima e feiras que se repetem entram como rotina, com aviso para confirmar antes.
- Fotos reais só com licença livre e crédito, ou nossas. Quando a foto é da vizinhança, o site avisa: "Nos arredores".
- Zero manutenção semanal: um robô atualiza o site uma vez por dia. Sem servidor nem banco, hospedagem gratuita.
- Fora da v1: login, painel, cadastro feito pelos lugares, notificações, venda de ingresso.

## Situação

Pronto: mapa, mergulho, programação, busca, diretório, lista grande, página de cada lugar com foto e Instagram (computador, tablet e celular).

Falta:
- Robô diário. Hoje só o Sympla tem coletor. O resto foi conferido à mão em 14/12/2026, e boa parte vem de posts do Instagram, que um robô não lê sem login. Para batalhas, feiras e bares, o caminho provável é a rotina fixa com aviso.
- Batalhas em recesso (N9V, Atlântica, Orla): trocar `pausa` pela data de volta quando ela sair.
- Confirmar os nove bares que só têm como fonte a lista d'A Gazeta de dez/2025: Mar e Terra, Cola que é Sucesso, Bar do Gordão, Migué, Novo Império, Garrafeiros, Bar dos Coroas, Defume's e Bar do Paulista.
- 43 lugares sem foto livre: aparecem com um quadro colorido até chegar uma foto nossa.
- Conferir o perfil do Sesc ES (`sesc.es.oficial`): o Instagram não mostrou a página sem login.
- Pedir autorização ao Sympla antes de automatizar a coleta: a política de propriedade intelectual (item 11) proíbe coletar informações da plataforma para monitorar, competir ou replicar os serviços dela.
- Acertar os 29 pontos marcados como aproximados em `lugares.js`.
- Nome definitivo e endereço próprio.
