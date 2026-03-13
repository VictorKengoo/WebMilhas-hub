# WebMilhas - Roadmap de Desenvolvimento (Frontend)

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

## Fase 1: Fundação e Segurança (Frontend)

### 1.1 Autenticação e Segurança 🔴
- [x] ✅ Integração com backend (signin/signup/me)
- [x] ✅ Proteção de rotas (ProtectedRoute)
- [ ] ⬜ Implementar recuperação de senha (tela + fluxo)
- [ ] ⬜ Melhorar feedback de erros de login

### 1.2 Autenticação Social 🟠
- [x] ✅ OAuth (Google, Facebook, Apple) via Supabase
- [ ] ⬜ Fluxo de onboarding pós-login social

### 1.3 Landing e Onboarding 🔴
- [x] ✅ Landing page com CTA
- [x] ✅ Páginas de cadastro e login
- [x] ✅ Verificação de tipo de usuário (PF/PJ)
- [ ] ⬜ Melhorar tela de filtros avançados (layout dos botões)

---

## Fase 3: Experiência do Usuário

### 3.1 Dark Mode 🟠
- [x] ✅ Toggle de tema e persistência
- [ ] ⬜ Testes de contraste e acessibilidade

### 3.2 Internacionalização (i18n) 🟠
- [x] ✅ i18n (react-i18next) e seletor de idioma
- [ ] ⬜ Traduzir todas as strings
- [ ] ⬜ Formatar datas/moedas por locale

### 3.3 Acessibilidade 🟡
- [ ] ⬜ Navegação por teclado
- [ ] ⬜ Labels ARIA
- [ ] ⬜ Contraste WCAG AA

---

## Fase 4: Funcionalidades Core (UI)

### 4.1 CRUD de Anúncios 🔴
- [x] ✅ Formulário de criação (trecho/milhas)
- [ ] ⬜ Upload de comprovantes/imagens
- [ ] ⬜ Edição de anúncios
- [ ] ⬜ Exclusão/arquivamento
- [x] ✅ Listagem "Meus Anúncios"

### 4.2 Busca Avançada 🔴
- [x] ✅ Filtros (companhia, preço, data, classe)
- [ ] ⬜ Busca por origem/destino com autocomplete
- [ ] ⬜ Salvar buscas favoritas

### 4.3 Sistema de Mensagens 🔴
- [x] ✅ Lista de conversas e mensagens
- [ ] ⬜ Realtime (atualização ao vivo)

### 4.4 Sistema de Avaliações 🟠
- [x] ✅ Criar e editar avaliações
- [x] ✅ Exibir histórico e reputação
- [ ] ⬜ Resposta do vendedor à avaliação (UI)

### 4.5 Favoritos 🟠
- [x] ✅ Toggle e página de favoritos

---

## Fase 5: Transações e Pagamentos (UI)

### 5.1 Negociação e Checkout 🟡
- [x] ✅ Fluxo de pagamento (modal, polling de status)
- [ ] ⬜ Histórico de negociações (UI)

---

## Fase 6: Notificações e Engajamento

### 6.1 Notificações 🟠
- [x] ✅ Listagem e marcar como lidas
- [ ] ⬜ Notificações push (web)
- [ ] ⬜ Preferências granulares (UI)

---

## Fase 9: Performance e SEO

### 9.1 Performance 🟠
- [ ] ⬜ Lazy loading de imagens
- [ ] ⬜ Code splitting por rota
- [ ] ⬜ Lighthouse score > 90

### 9.2 SEO 🟠
- [ ] ⬜ Meta tags dinâmicas
- [ ] ⬜ Open Graph e Schema.org
- [ ] ⬜ Sitemap e robots.txt

---

*Documento alinhado ao roadmap do produto; itens acima são específicos do frontend. Última atualização: Março 2025*
