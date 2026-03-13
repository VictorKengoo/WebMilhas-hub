### Usabilidade do WebMilhas Frontend

O WebMilhas é um marketplace para compra e venda de **trechos de passagem** e **milhas**, conectando compradores e vendedores com foco em segurança, transparência e automação.

#### Perfis de usuário

- **Comprador**
  - Cria pedidos de viagem (origem, destino, datas, quantidade de passageiros).
  - Recebe propostas/bids de vendedores.
  - Compara propostas, verifica reputação e histórico de avaliações dos vendedores.
  - Finaliza a compra via fluxo de pagamento integrado (Pix, cartão, boleto).
  - Acompanha o status do pedido em tempo real (Order Tracking).
  - Gerencia favoritos, notificações e histórico de compras.

- **Vendedor**
  - Cria anúncios de:
    - **Trecho**: oferta de bilhete específico.
    - **Milhas**: venda de saldo de milhas em programas específicos.
  - Gerencia suas oportunidades, lances e carteira (Wallet).
  - Acompanha reputação, avaliações recebidas e performance de anúncios.
  - Pode estar vinculado a planos de assinatura e paywall (ex.: limites de anúncios gratuitos).

#### Principais fluxos da interface

- **Onboarding e autenticação**
  - Tela de `Landing` com call-to-action para criar conta ou acessar.
  - Fluxo de autenticação centralizado (e-mail/senha e OAuth), com distinção de perfil PF/PJ.

- **Dashboard do comprador**
  - Visão de pedidos ativos, bids recebidas, mensagens e notificações.
  - Acesso rápido a filtros avançados de busca de trechos e milhas.

- **Dashboard do vendedor**
  - Visão de anúncios ativos, oportunidades de compra de milhas, métricas de vendas.
  - Acesso à Wallet, planos e extratos de pagamentos.

- **Pagamentos e paywall**
  - Fluxo guiado de pagamento (Pix, cartão, boleto) com feedback visual em tempo real.
  - Paywall aplicado sobre criação de anúncios conforme plano/uso de milhas.
