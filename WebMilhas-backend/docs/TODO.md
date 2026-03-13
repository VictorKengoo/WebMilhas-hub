# WebMilhas - Roadmap de Desenvolvimento (Backend)

## Legenda de Status

| Ícone | Status |
|-------|--------|
| ⬜ | Não iniciado |
| 🔄 | Em andamento |
| ✅ | Concluído |
| 🔒 | Bloqueado/Dependência |

## Legenda de Prioridade

| Prioridade | Descrição |
|------------|-----------|
| 🔴 | Crítico - MVP |
| 🟠 | Alta - MVP |
| 🟡 | Média - Pós-MVP |
| 🟢 | Baixa - Nice to have |

---

## Fase 1: Fundação e Segurança (Backend)

### 1.1 Autenticação e Segurança 🔴
- [x] ✅ Criar sistema de autenticação base (login/cadastro)
- [ ] ⬜ Implementar validação de email
- [x] ✅ Criar tabela de perfis de usuário (profiles)
- [x] ✅ Criar tabela de roles de usuário (user_roles)
- [x] ✅ Implementar RLS policies para todas as tabelas
- [x] ✅ Criar middleware de proteção de rotas (JWT)
- [ ] ⬜ Implementar recuperação de senha
- [ ] ⬜ Adicionar rate limiting para tentativas de login
- [ ] ⬜ Implementar logout em todos os dispositivos

### 1.2 Autenticação Social 🟠
- [ ] ⬜ Configurar OAuth com Google (callback no backend)
- [ ] ⬜ Configurar OAuth com Facebook
- [ ] ⬜ Configurar OAuth com Apple
- [ ] ⬜ Implementar linking de contas

---

## Fase 2: Infraestrutura de Dados

### 2.1 Integração com API de Aeroportos 🔴
- [ ] ⬜ Implementar Edge Function ou rota backend para consulta de aeroportos
- [x] ✅ Criar sistema de cache no banco de dados
- [x] ✅ Criar tabela `airports_cache`

### 2.2 Sistema de Caching 🟠
- [x] ✅ TTL para cache de aeroportos
- [ ] ⬜ Job de atualização periódica
- [ ] ⬜ Cache de companhias aéreas

---

## Fase 4: Funcionalidades Core (API)

### 4.1 CRUD de Anúncios 🔴
- [x] ✅ Rotas de listagem e criação de anúncios
- [ ] ⬜ Edição de anúncios
- [ ] ⬜ Exclusão/arquivamento de anúncios
- [ ] ⬜ Listagem de "Meus Anúncios" (já existe GET por seller)

### 4.2 Sistema de Busca Avançada 🔴
- [ ] ⬜ Busca full-text com PostgreSQL
- [x] ✅ Filtros por status, tipo, seller
- [ ] ⬜ Busca por origem/destino com autocomplete

### 4.3 Sistema de Mensagens 🔴
- [x] ✅ Rotas de conversas e mensagens
- [ ] ⬜ Realtime (WebSocket ou Supabase Realtime)

### 4.4 Sistema de Avaliações 🟠
- [x] ✅ Rotas de reviews (criar, listar, atualizar)
- [ ] ⬜ Cálculo de reputação no backend
- [ ] ⬜ Resposta do vendedor à avaliação

### 4.5 Sistema de Favoritos 🟠
- [x] ✅ Rotas de favoritos (listar, toggle)

---

## Fase 5: Transações e Pagamentos

### 5.1 Integração de Pagamentos 🟡
- [ ] ⬜ Gateway de pagamento (Stripe, PagSeguro, Mercado Pago)
- [ ] ⬜ Sistema de escrow (pagamento retido até confirmação)
- [ ] ⬜ Webhooks de confirmação

---

## Fase 6: Notificações

### 6.1 Sistema de Notificações 🟠
- [x] ✅ Rotas de notificações (listar, marcar lidas)
- [ ] ⬜ Notificações por email (transacionais)
- [ ] ⬜ Push notifications (web)

---

*Documento compartilhado com o roadmap geral; itens acima são específicos do backend. Última atualização: Março 2025*
