# Deploy do Shelfy

| Parte | Onde | Plano |
|---|---|---|
| Banco | Postgres na nuvem (o seu, Neon, Supabase...) | grátis |
| API | Render, rodando o `backend/Dockerfile` | grátis |
| Front | Vercel (build do Vite) | grátis |

> **Plano grátis do Render:** a API "dorme" após 15 minutos sem acesso e leva cerca de
> 1 minuto para acordar. A tela de login avisa quando isso acontece.

## 1. Banco de dados

Você só precisa da **connection string** (URL de conexão), no formato:

```
postgresql://USUARIO:SENHA@HOST:5432/BANCO?sslmode=require
```

- O banco precisa estar **na nuvem**: um Postgres rodando no seu PC não é acessível pelo Render.
- Use um banco **vazio**. A API cria as tabelas sozinha ao subir (`prisma migrate deploy`).
  Se o banco já tiver tabelas com os mesmos nomes (de quando o projeto usava `db push`),
  crie um banco novo ou rode uma vez, apontando para ele:
  `npx prisma migrate resolve --applied 20261207041942_init` (e depois o deploy aplica o resto).
- **Evite o Postgres grátis do Render**: ele expira 30 dias depois de criado.
- Sem banco? O [Neon](https://neon.com) tem plano grátis sem prazo (1 GB). Crie um projeto na
  região **AWS US East (N. Virginia)**, a mesma da API, e copie a connection string.

A URL tem a senha: **nunca** coloque no código nem no Git. Ela vai só no painel do Render.

## 2. API no Render

1. Em [dashboard.render.com](https://dashboard.render.com): **New > Blueprint** e escolha o repositório `controle-validades`.
2. O Render lê o `render.yaml` e pede duas variáveis:
   - `DATABASE_URL`: a connection string do passo 1
   - `CORS_ORIGIN`: por enquanto `http://localhost:5173` (você troca no passo 4)
3. Clique em **Apply**. O primeiro build leva alguns minutos.
4. Abra a URL do serviço (ex.: `https://shelfy-api.onrender.com`). Deve aparecer
   `{"status":"ok",...}`.

O `JWT_SECRET` é gerado pelo próprio Render. A cada push no `master`, o Render refaz o deploy.

## 3. Front na Vercel

1. Em [vercel.com/new](https://vercel.com/new), importe o repositório.
2. **Root Directory:** `frontend` (o framework Vite é detectado sozinho).
3. **Environment Variables:** `VITE_API_URL` = a URL da API do passo 2, sem `/` no final.
4. **Deploy.** Anote a URL (ex.: `https://shelfy.vercel.app`).

O `VITE_API_URL` é embutido no build: se mudar, faça **Redeploy** na Vercel.

## 4. Ligar os dois

No Render, em **Environment**, troque `CORS_ORIGIN` pela URL da Vercel (pode colocar mais de
uma separada por vírgula). Salve: o Render reinicia a API.

## 5. Testar

Abra a URL da Vercel e clique em **Ver demonstração**. Deve entrar numa conta com
medicamentos, lotes e alertas de exemplo.

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| "Não foi possível conectar à API" | `VITE_API_URL` errado, ou a API ainda acordando |
| Erro de CORS no console do navegador | `CORS_ORIGIN` no Render diferente da URL da Vercel (confira `https` e a `/` final) |
| Deploy do Render falha em `migrate deploy` | `DATABASE_URL` errada, sem `sslmode=require`, ou banco com tabelas antigas (veja o passo 1) |
| 404 ao dar F5 numa página do front | Falta o `frontend/vercel.json` (ele já está no repositório) |
