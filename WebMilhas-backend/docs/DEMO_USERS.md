# Usuários de demonstração

| Perfil     | E-mail                     | Senha      |
|-----------|----------------------------|------------|
| **Comprador** | `comprador@webmilhas.dev` | `Demo123456` |
| **Vendedor**  | `vendedor@webmilhas.dev`  | `Demo123456` |

## Recriar / atualizar senha

Na pasta `WebMilhas-backend` (com `DATABASE_URL` apontando para o mesmo SQLite que o servidor usa):

```bash
npm run db:seed
```

O script cria as contas se não existirem; se já existirem, **atualiza a senha** para `Demo123456` e o modo (comprador/vendedor).

⚠️ Use só em desenvolvimento. Em produção, não commite senhas fixas.
