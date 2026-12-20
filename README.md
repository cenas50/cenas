# Cenas

Site de vídeos com grelha, player interno, likes, comentários, aba REELS, login/logout e painel admin.

## Como correr

```bash
npm install
npm run dev
```

Abre http://localhost:3000

Variáveis opcionais (ficheiro `.env.local`):

```
ADMIN_EMAIL=admin@cenas.local
ADMIN_PASSWORD=admin123
SESSION_SECRET=muda-isto-para-uma-frase-longa
```

O admin entra em `/login` e depois abre `/admin`.

## Estado atual

Os dados (vídeos, likes, comentários, contas) estão em memória e os uploads vão para `public/uploads`. Serve para desenvolver e testar. Ao reiniciar o servidor os dados voltam ao início.

## Migração para o Supabase

- `supabase/schema.sql` já tem as tabelas e as regras de acesso.
- Autenticação: trocar `lib/auth.ts` por Supabase Auth.
- Dados: trocar `lib/data.ts` por consultas ao Postgres.
- Ficheiros: trocar `saveFile` em `app/actions.ts` por Supabase Storage.
