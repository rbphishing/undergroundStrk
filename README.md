# Bot de Vendas Free Fire

Bot para Discord que vende arquivos do Free Fire com painel administrativo dentro do próprio Discord e armazenamento no Supabase.
Este projeto está preparado para ser enviado ao GitHub: não contém chaves reais e usa `.env` para todas as configurações.

## O que há neste projeto

- Estrutura modular com comando slash em arquivos separados
- Banco de dados e storage em Supabase
- Painel de upload de produto via `/upload`
- Lista de produtos via `/products`
- Compra com envio de link privado por DM via `/buy`
- Relatório de vendas via `/report`

## Setup

1. Copie `.env.example` para `.env`.
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Preencha as variáveis de ambiente no `.env`:
   - `DISCORD_TOKEN` - token do bot Discord
   - `DISCORD_CLIENT_ID` - ID do aplicativo Discord
   - `DISCORD_GUILD_ID` - ID do servidor onde o bot será usado
   - `SUPABASE_URL` - URL do projeto Supabase
   - `SUPABASE_KEY` - service_role key do Supabase
   - `ADMIN_USER_IDS` - IDs de usuários administradores separados por vírgula
   - `ADMIN_ROLE_IDS` - IDs de cargos administradores separados por vírgula (opcional)
   - `STORAGE_BUCKET` - bucket de storage do Supabase (padrão: `freefire-files`)
   - `PAYMENT_PROVIDER` - gateway de pagamento (por exemplo `stripe`)
   - `STRIPE_SECRET_KEY` - chave secreta do Stripe (quando usar Stripe)
   - `STRIPE_SUCCESS_URL` - URL de sucesso do checkout Stripe
   - `STRIPE_CANCEL_URL` - URL de cancelamento do checkout Stripe
   - `APP_URL` - URL do site ou página de checkout
4. Crie um bucket de storage no Supabase chamado `freefire-files` ou use outro nome e atualize `STORAGE_BUCKET`.
5. Crie as tabelas no Supabase:

```sql
create table products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  price int not null,
  storage_path text not null,
  file_name text not null,
  created_by text not null,
  created_at timestamp with time zone default now()
);

create table sales (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete set null,
  buyer_id text not null,
  buyer_tag text not null,
  price int not null,
  created_at timestamp with time zone default now()
);

create table payment_requests (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete set null,
  buyer_id text not null,
  buyer_tag text not null,
  price int not null,
  payment_link text,
  status text not null default 'pending',
  created_at timestamp with time zone default now()
);
```

## Comandos disponíveis

- `/upload` - cadastra produto e envia arquivo
- `/products` - mostra produtos disponíveis
- `/buy` - inicia o pagamento e envia link por DM ao comprador
- `/report` - relatório simples de vendas para administradores

## Execução

```bash
npm start
```

## Documentação em português

Veja o arquivo `INSTRUCOES.md` para um passo a passo detalhado.

## Boas práticas

- Não compartilhe `DISCORD_TOKEN` ou `SUPABASE_KEY` com ninguém.
- Não adicione `.env` ao repositório.
- Use o bot em um servidor privado ou controlado.
- Defina apenas administradores confiáveis em `ADMIN_USER_IDS`.
- Use a `service_role` key do Supabase para operações de storage no backend.
