# WebMilhas - Roadmap de Desenvolvimento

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

## Fase 1: Fundação e Segurança

### 1.1 Autenticação e Segurança 🔴
- [x] ✅ Criar sistema de autenticação base (login/cadastro)
- [ ] ⬜ Implementar validação de email
- [x] ✅ Criar tabela de perfis de usuário (profiles)
- [x] ✅ Criar tabela de roles de usuário (user_roles)
- [x] ✅ Implementar RLS policies para todas as tabelas
- [x] ✅ Criar middleware de proteção de rotas
- [ ] ⬜ Implementar recuperação de senha
- [ ] ⬜ Adicionar rate limiting para tentativas de login
- [ ] ⬜ Implementar logout em todos os dispositivos

### 1.2 Autenticação Social 🟠
- [ ] ⬜ Configurar OAuth com Google
- [ ] ⬜ Configurar OAuth com Facebook
- [ ] ⬜ Configurar OAuth com Apple
- [ ] ⬜ Implementar linking de contas (vincular redes sociais a conta existente)
- [ ] ⬜ Criar fluxo de onboarding pós-login social

### 1.3 Landing Page e Onboarding 🔴
- [x] ✅ Redesenhar landing page com foco em conversão
- [x] ✅ Criar seção hero com proposta de valor clara
- [x] ✅ Adicionar seção "Como funciona" (passo a passo)
- [x] ✅ Criar seção de benefícios/features
- [ ] ⬜ Adicionar seção de depoimentos/reviews
- [x] ✅ Implementar CTA's estratégicos (cadastrar/login)
- [x] ✅ Criar página de cadastro com stepper
- [x] ✅ Criar página de login
- [x] ✅ Implementar verificação de tipo de usuário (PF/PJ)
- [ ] ⬜ Melhorar a tela de filtros avançados (Remover o texto "Filtros avançados" e alinhas os botões Cancelar e Aplicar Filtros)

---

## Fase 2: Infraestrutura de Dados

### 2.1 Integração com API de Aeroportos 🔴
- [ ] ⬜ Pesquisar e selecionar API de aeroportos (sugestões abaixo)
- [ ] ⬜ Implementar Edge Function para consulta de aeroportos
- [x] ✅ Criar sistema de cache no banco de dados
- [ ] ⬜ Implementar busca com autocomplete
- [ ] ⬜ Adicionar fallback para dados offline
- [x] ✅ Criar tabela `airports_cache` para armazenamento

**APIs Recomendadas:**
| API | Prós | Contras |
|-----|------|---------|
| [AviationStack](https://aviationstack.com/) | Dados completos, preço acessível | Limite de requests no free tier |
| [AeroDataBox](https://rapidapi.com/aedbx-aedbx/api/aerodatabox) | Dados em tempo real, boa documentação | Requer RapidAPI |
| [OpenFlights](https://openflights.org/data.html) | Gratuito, dados estáticos | Não atualizado frequentemente |

### 2.2 Sistema de Caching 🟠
- [x] ✅ Criar tabela de cache de aeroportos
- [x] ✅ Implementar TTL (Time-to-Live) para cache
- [ ] ⬜ Criar job de atualização periódica
- [ ] ⬜ Implementar cache de companhias aéreas
- [ ] ⬜ Cache de rotas populares

---

## Fase 3: Experiência do Usuário

### 3.1 Dark Mode 🟠
- [x] ✅ Configurar tema dark no design system
- [x] ✅ Implementar toggle de tema (claro/escuro)
- [x] ✅ Adicionar detecção de preferência do sistema
- [x] ✅ Persistir preferência do usuário
- [x] ✅ Ajustar todas as cores para ambos os temas
- [ ] ⬜ Testar contraste e acessibilidade

### 3.2 Internacionalização (i18n) 🟠
- [x] ✅ Instalar e configurar biblioteca i18n (react-i18next)
- [x] ✅ Criar arquivos de tradução (pt-BR, en-US)
- [x] ✅ Implementar seletor de idioma
- [ ] ⬜ Traduzir todas as strings da aplicação
- [ ] ⬜ Formatar datas, moedas e números por locale
- [x] ✅ Persistir preferência de idioma

### 3.3 Acessibilidade 🟡
- [ ] ⬜ Implementar navegação por teclado
- [ ] ⬜ Adicionar labels ARIA em todos os componentes
- [ ] ⬜ Garantir contraste mínimo WCAG AA
- [ ] ⬜ Suporte a leitores de tela
- [ ] ⬜ Skip links para navegação

---

## Fase 4: Funcionalidades Core

### 4.1 CRUD de Anúncios 🔴
- [x] ✅ Criar tabela de anúncios (listings)
- [x] ✅ Formulário de criação de anúncio
- [ ] ⬜ Upload de comprovantes/imagens
- [ ] ⬜ Edição de anúncios
- [ ] ⬜ Exclusão/arquivamento de anúncios
- [ ] ⬜ Listagem de "Meus Anúncios"
- [x] ✅ Sistema de status (ativo, vendido, expirado)

### 4.2 Sistema de Busca Avançada 🔴
- [ ] ⬜ Busca full-text com PostgreSQL
- [x] ✅ Filtros por companhia aérea
- [x] ✅ Filtros por faixa de preço
- [x] ✅ Filtros por data de viagem
- [x] ✅ Filtros por classe (econômica, executiva, primeira)
- [x] ✅ Ordenação (preço, data, relevância)
- [ ] ⬜ Busca por origem/destino com autocomplete
- [ ] ⬜ Salvar buscas favoritas

### 4.3 Sistema de Mensagens 🔴
- [x] ✅ Criar tabela de conversas
- [x] ✅ Criar tabela de mensagens
- [ ] ⬜ Implementar chat em tempo real (Supabase Realtime)
- [ ] ⬜ Notificações de novas mensagens
- [ ] ⬜ Histórico de conversas
- [ ] ⬜ Bloquear/denunciar usuário
- [ ] ⬜ Templates de mensagens rápidas

### 4.4 Sistema de Avaliações 🟠
- [x] ✅ Criar tabela de reviews
- [ ] ⬜ Avaliação pós-transação
- [x] ✅ Cálculo de reputação
- [x] ✅ Exibição de histórico de avaliações
- [ ] ⬜ Resposta do vendedor à avaliação

### 4.5 Sistema de Favoritos 🟠
- [x] ✅ Criar tabela de favoritos
- [x] ✅ Implementar toggle de favoritos (botão de coração)
- [x] ✅ Hook para gerenciar favoritos (useFavorites)
- [ ] ⬜ Página de listagem de favoritos
- [x] ✅ Contador de favoritos nos anúncios

---

## Fase 5: Transações e Pagamentos

### 5.1 Sistema de Negociação 🔴
- [x] ✅ Criar tabela de transações
- [ ] ⬜ Proposta de compra
- [ ] ⬜ Contraproposta
- [ ] ⬜ Aceitar/recusar propostas
- [ ] ⬜ Histórico de negociações
- [x] ✅ Status de transação

### 5.2 Integração de Pagamentos 🟡
- [ ] ⬜ Pesquisar gateway de pagamento (Stripe, PagSeguro, Mercado Pago)
- [ ] ⬜ Implementar checkout seguro
- [ ] ⬜ Sistema de escrow (pagamento retido até confirmação)
- [ ] ⬜ Split de pagamentos
- [ ] ⬜ Reembolsos e disputas
- [ ] ⬜ Histórico de transações

---

## Fase 6: Notificações e Engajamento

### 6.1 Sistema de Notificações 🟠
- [x] ✅ Criar tabela de notificações
- [ ] ⬜ Notificações in-app
- [ ] ⬜ Notificações por email (transacionais)
- [ ] ⬜ Push notifications (web)
- [x] ✅ Preferências de notificação por usuário
- [ ] ⬜ Digest de atividades (resumo diário/semanal)

### 6.2 Alertas de Preço 🟡
- [ ] ⬜ Criar alerta para rota específica
- [ ] ⬜ Notificar quando surgir anúncio compatível
- [ ] ⬜ Gerenciar alertas ativos

### 6.3 Favoritos e Watchlist 🟡
- [x] ✅ Salvar anúncios favoritos
- [ ] ⬜ Notificar mudança de preço
- [ ] ⬜ Notificar quando anúncio estiver prestes a expirar

---

## Fase 7: Confiança e Segurança

### 7.1 Verificação de Usuários 🔴
- [ ] ⬜ Verificação de email
- [ ] ⬜ Verificação de telefone (SMS)
- [ ] ⬜ Verificação de identidade (KYC básico)
- [ ] ⬜ Verificação de empresa (CNPJ)
- [ ] ⬜ Badge de "Verificado"

### 7.2 Sistema Anti-Fraude 🟠
- [ ] ⬜ Detecção de anúncios duplicados
- [ ] ⬜ Análise de padrões suspeitos
- [x] ✅ Sistema de denúncias
- [ ] ⬜ Moderação de conteúdo
- [ ] ⬜ Blacklist de usuários

### 7.3 Termos e Políticas 🔴
- [ ] ⬜ Termos de uso
- [ ] ⬜ Política de privacidade (LGPD)
- [ ] ⬜ Política de cookies
- [ ] ⬜ Aceite obrigatório no cadastro

---

## Fase 8: Analytics e Monetização

### 8.1 Analytics 🟡
- [ ] ⬜ Integrar ferramenta de analytics (GA4, Mixpanel, PostHog)
- [ ] ⬜ Tracking de eventos principais
- [ ] ⬜ Funil de conversão
- [ ] ⬜ Métricas de engajamento
- [ ] ⬜ Dashboard de métricas para admin

### 8.2 Monetização 🟡
- [ ] ⬜ Planos de assinatura para vendedores
- [ ] ⬜ Anúncios destacados (boost)
- [ ] ⬜ Comissão por transação
- [ ] ⬜ Verificação premium

---

## Fase 9: Performance e SEO

### 9.1 Otimização de Performance 🟠
- [ ] ⬜ Lazy loading de imagens
- [ ] ⬜ Code splitting por rota
- [ ] ⬜ Otimização de bundle
- [ ] ⬜ Cache de assets
- [ ] ⬜ Lighthouse score > 90

### 9.2 SEO 🟠
- [ ] ⬜ Meta tags dinâmicas por página
- [ ] ⬜ Open Graph para compartilhamento
- [ ] ⬜ Schema.org markup
- [ ] ⬜ Sitemap.xml
- [ ] ⬜ Robots.txt otimizado
- [ ] ⬜ URLs amigáveis

---

## Fase 10: Jornadas de Usuário

### 10.1 Separação Comprador/Vendedor 🔴
- [ ] ⬜ Sistema de alternância de contas (como Instagram/Reddit)
- [ ] ⬜ Jornada dedicada para vendedores
- [ ] ⬜ Dashboard de vendedor (vendas, avaliações, métricas)
- [ ] ⬜ Jornada dedicada para compradores
- [ ] ⬜ Página de favoritos do comprador
- [ ] ⬜ Histórico de compras do comprador

### 10.2 Experiência do Vendedor 🟠
- [ ] ⬜ Painel de controle do vendedor
- [ ] ⬜ Análise de visualizações dos anúncios
- [ ] ⬜ Gestão de avaliações recebidas
- [ ] ⬜ Responder avaliações/reclamações
- [ ] ⬜ Relatórios de vendas

### 10.3 Experiência do Comprador 🟠
- [ ] ⬜ Lista de favoritos
- [ ] ⬜ Histórico de negociações
- [ ] ⬜ Vendedores favoritos
- [ ] ⬜ Alertas personalizados

---

## Resumo de Prioridades para MVP

### Must Have (Lançamento)
1. ✅ Listagem de anúncios
2. ✅ Autenticação completa
3. ✅ Landing page com conversão
4. ✅ CRUD de anúncios (criar)
5. ✅ Sistema de busca com filtros
6. ⬜ Chat entre usuários (em andamento)
7. ✅ Perfil do vendedor com avaliações
8. ⬜ Verificação básica de usuário

### Should Have (Pós-lançamento imediato)
1. ✅ Dark mode
2. ✅ Internacionalização (PT/EN) - base implementada
3. ⬜ Login social
4. ✅ Sistema de avaliações
5. ⬜ Notificações

### Nice to Have (Futuro)
1. ⬜ Integração de pagamentos
2. ⬜ Alertas de preço
3. ⬜ Analytics avançado
4. ⬜ App mobile (PWA/React Native)

---

## Próximos Passos Imediatos

1. **Semana 1-2**: Resposta a avaliações + Sistema de alternância de contas
2. **Semana 3-4**: Chat em tempo real + Notificações
3. **Semana 5-6**: Dashboard do vendedor + Página de favoritos
4. **Semana 7-8**: Testes + Refinamentos + Lançamento Beta

---

*Última atualização: Dezembro 2024*
