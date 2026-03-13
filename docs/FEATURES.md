# Funcionalidades do WebMilhas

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

### 📋 Login
- Email e senha
- OAuth (Google, GitHub)
- Recuperação de senha

### 📋 Cadastro
- Formulário de registro
- Validação de email
- Seleção de tipo (PF/PJ)

### 📋 Proteção de Rotas
- Rotas autenticadas
- Redirecionamento automático

---

## 6. Criação de Anúncios

### 🚧 Formulário de Anúncio
- Seleção de tipo (trecho/milhas)
- Campos dinâmicos por tipo
- Validação de dados
- Preview antes de publicar

### 📋 Upload de Comprovantes
- Imagens de comprovação
- Integração com storage

---

## 7. Sistema de Mensagens

### 📋 Chat em Tempo Real
- Conversas por anúncio
- Notificações de novas mensagens
- Histórico de conversas

### 📋 Notificações
- Push notifications
- Email notifications
- Badge de mensagens não lidas

---

## 8. Sistema de Avaliações

### 📋 Após Transação
- Avaliação mútua (comprador ↔ vendedor)
- Nota de 1-5 estrelas
- Comentário obrigatório

### 📋 Cálculo de Reputação
- Média ponderada das notas
- Peso por recência
- Penalização por reviews negativos

---

## 9. Dashboard do Usuário

### 📋 Meus Anúncios
- Lista de anúncios criados
- Edição e exclusão
- Estatísticas de visualização

### 📋 Minhas Compras
- Histórico de transações
- Status de cada compra

### 📋 Configurações
- Edição de perfil
- Preferências de notificação
- Dados de pagamento

---

## 10. Funcionalidades Administrativas

### 📋 Moderação
- Aprovação de anúncios
- Denúncias e bloqueios
- Gestão de usuários

### 📋 Analytics
- Métricas de uso
- Relatórios de vendas
- KPIs do marketplace

---

## Roadmap de Desenvolvimento

```
Fase 1 (Atual) - MVP
├── ✅ Listagem de anúncios
├── ✅ Busca e filtros
├── ✅ Perfil do vendedor
└── ✅ Design responsivo

Fase 2 - Autenticação
├── 📋 Sistema de login/cadastro
├── 📋 Proteção de rotas
└── 📋 Perfil do usuário

Fase 3 - Transações
├── 📋 Criação de anúncios
├── 📋 Sistema de mensagens
└── 📋 Avaliações

Fase 4 - Monetização
├── 📋 Planos premium
├── 📋 Anúncios destacados
└── 📋 Comissões
```

---

## Métricas de Sucesso

| Métrica | Descrição | Meta |
|---------|-----------|------|
| Anúncios Ativos | Quantidade de listings ativos | > 1000 |
| Taxa de Conversão | Visualização → Contato | > 5% |
| NPS Vendedores | Satisfação dos vendedores | > 50 |
| NPS Compradores | Satisfação dos compradores | > 60 |
| Tempo Médio de Venda | Dias até fechar negócio | < 7 dias |
