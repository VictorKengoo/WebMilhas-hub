# Funcionalidades do WebMilhas Frontend

## Status das Features

| Ícone | Significado |
|-------|-------------|
| ✅ | Implementado |
| 🚧 | Em desenvolvimento |
| 📋 | Planejado |

---

## 1. Listagem de Anúncios

### ✅ Exibição de Cards
- Cards com informações resumidas do anúncio
- Diferenciação visual entre tipos (trecho/milhas)
- Badge de companhia aérea com cores distintas
- Status do anúncio (Ativo, Vendido, Pendente)

### ✅ Informações do Vendedor
- Avatar e nome
- Badge de reputação com nota
- Tipo de vendedor (PF/PJ)

### ✅ Formatação de Dados
- Preços em Real brasileiro (R$)
- Datas no formato brasileiro
- Quantidade de milhas formatada (ex: 50.000)

---

## 2. Busca e Filtros

### ✅ Busca Textual
- Campo de busca por palavras-chave
- Busca em título e descrição

### ✅ Filtros Disponíveis
| Filtro | Tipo | Opções |
|--------|------|--------|
| Companhia Aérea | Select | LATAM, GOL, Azul, etc. |
| Tipo de Vendedor | Buttons | PF, PJ |
| Faixa de Preço | Slider | R$ 0 - R$ 50.000 |

### ✅ UX de Filtros
- Sheet responsivo para mobile
- Sidebar fixa para desktop
- Badges de filtros ativos
- Botão "Limpar filtros"
- Contador de resultados

---

## 3. Detalhes do Anúncio

### ✅ Página de Detalhes
- Informações completas do anúncio
- Dados da rota (origem/destino)
- Datas de viagem
- Classe da cabine
- Preço destacado

### ✅ Ações do Usuário
- Botão de contato com vendedor
- Link para perfil do vendedor

---

## 4. Perfil do Vendedor

### ✅ Informações do Vendedor
- Dados básicos (nome, tipo, avatar)
- Score de reputação
- Data de cadastro

### ✅ Avaliações
- Lista de reviews recebidos
- Categorização (positivas/negativas/neutras)
- Modal com detalhes das avaliações

### ✅ Anúncios do Vendedor
- Lista de anúncios ativos
- Histórico de vendas

---

## 5. Autenticação

### ✅ Login
- Email e senha (via backend API)
- OAuth (Google, Facebook, Apple via Supabase)
- Recuperação de senha (planejado)

### ✅ Cadastro
- Formulário de registro
- Seleção de tipo (PF/PJ) e perfil (comprador/vendedor)

### ✅ Proteção de Rotas
- Rotas autenticadas
- Redirecionamento automático

---

## 6. Criação de Anúncios

### ✅ Formulário de Anúncio
- Seleção de tipo (trecho/milhas)
- Campos dinâmicos por tipo
- Validação de dados (Zod)
- Paywall e pagamento de taxa

### 📋 Upload de Comprovantes
- Imagens de comprovação
- Integração com storage

---

## 7. Sistema de Mensagens

### ✅ Chat
- Conversas por anúncio
- Lista de conversas e mensagens
- Envio e leitura via API

### 📋 Chat em Tempo Real
- Realtime (WebSocket ou Supabase Realtime)

### ✅ Notificações
- Listagem de notificações
- Marcar como lidas
- Badge de não lidas

---

## 8. Sistema de Avaliações

### ✅ Após Transação
- Avaliação (nota 1-5 + comentário)
- Edição de avaliações realizadas
- Listagem de avaliações recebidas e realizadas

### ✅ Cálculo de Reputação
- Exibição de nota média e histórico

---

## 9. Dashboard do Usuário

### ✅ Meus Anúncios
- Lista de anúncios criados (modo vendedor)

### ✅ Minhas Compras / Transações
- Histórico de transações
- Status de cada compra

### ✅ Favoritos
- Toggle de favoritos
- Página de listagem

### ✅ Configurações
- Edição de perfil
- Preferências (tema, idioma, notificações)

---

## 10. Outras

### ✅ Pedidos de viagem (Trip Requests)
- Criar, listar, editar e excluir pedidos (comprador)
- Listar lances (bids) e aceitar ofertas

### ✅ Wallet / Lances
- Saldo de lances
- Histórico de transações de lances

### 📋 Funcionalidades Administrativas
- Moderação, analytics (planejado)
