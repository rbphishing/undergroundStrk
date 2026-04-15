# Instruções de Uso do Free Fire Sales Bot

Este arquivo explica como usar o bot para vender arquivos do Free Fire dentro do Discord.

## 1. Preparação

1. Copie `.env.example` para `.env`.
2. Edite `.env` com seus dados reais:
   - `DISCORD_TOKEN` - token do bot (obtido na aba Bot do Discord Developer Portal)
   - `DISCORD_CLIENT_ID` - ID do aplicativo
   - `DISCORD_GUILD_ID` - ID do servidor Discord onde o bot estará ativo
   - `SUPABASE_URL` - URL do projeto Supabase
   - `SUPABASE_KEY` - service_role key do Supabase (não a chave pública)
   - `ADMIN_USER_IDS` - IDs de usuários administradores separados por vírgula
   - `ADMIN_ROLE_IDS` - IDs de cargos administradores separados por vírgula (opcional)
   - `STORAGE_BUCKET` - bucket do Supabase (padrão: `freefire-files`)
   - `PAYMENT_PROVIDER` - `stripe` ou `none`
   - `STRIPE_SECRET_KEY` - chave secreta do Stripe
   - `STRIPE_SUCCESS_URL` - URL de sucesso do Stripe
   - `STRIPE_CANCEL_URL` - URL de cancelamento do Stripe
   - `APP_URL` - URL do site ou checkout que será usada para links de fallback
3. Instale as dependências:
   ```bash
   npm install
   ```
4. Crie no Supabase o bucket de storage `freefire-files` e as tabelas no banco de dados:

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
```

## 2. Convidando o bot

Use este link, substituindo o `client_id` se necessário:

```text
https://discord.com/oauth2/authorize?client_id=1493755267920433223&scope=bot%20applications.commands&permissions=8
```

Depois de convidar o bot, verifique se ele está online ao executar:

```bash
npm start
```

## 3. Comandos principais

### 3.1 `/upload`
Usado pelos administradores para criar um produto.

Parâmetros:
- `name` - nome do produto
- `description` - descrição do produto
- `price` - preço em pontos ou na moeda usada
- `file` - arquivo do jogo que será enviado ao Supabase

Exemplo de uso:

`/upload name:Skin Especial description:Arquivo VIP price:100 file:<anexo>`

O bot fará o upload do arquivo para o Supabase e criará um produto na loja.

### 3.2 `/products`
Mostra a lista de produtos disponíveis. Use sempre para conferir o catálogo antes de vender.

### 3.3 `/buy`
Solicita o pagamento de um produto e envia um link por DM ao comprador.

Parâmetros:
- `name` - nome exato do produto

Exemplo:

`/buy name:Skin Especial`

O bot cria um pedido de pagamento e envia o link de checkout para o comprador por DM. Se o Stripe estiver configurado, o link será um checkout real; caso contrário, o bot envia um link de fallback de exemplo.

### 3.4 `/report`
Mostra um relatório simples de vendas para administradores.

Retorna:
- quantidade de produtos cadastrados
- total de vendas
- receita estimada

## 4. Como funciona a venda

1. Admin cadastra o arquivo com `/upload`.
2. Produto aparece em `/products`.
3. Comprador usa `/buy` com o nome do produto.
4. O bot envia por DM um link de pagamento.
5. Administradores recebem notificação de pedido de pagamento por DM.

## 5. Integração de pagamento

O bot já inclui uma construção de pagamento básica:

- Se `PAYMENT_PROVIDER=stripe` e `STRIPE_SECRET_KEY` estiverem configurados, o bot cria um checkout Stripe.
- Se `PAYMENT_PROVIDER` não estiver configurado, o bot entrega um link de fallback que pode ser usado como referência.

Para usar Stripe:

1. Crie um produto e checkout no painel Stripe.
2. Copie sua chave secreta para `STRIPE_SECRET_KEY`.
3. Defina `STRIPE_SUCCESS_URL` e `STRIPE_CANCEL_URL` no `.env`.
4. Execute o bot e use `/buy`.

O fluxo de pagamento real depende de sua conta Stripe e da configuração do webhook de confirmação, mas o bot já está preparado para enviar o link.

## 5. Dicas de segurança e uso

- Nunca compartilhe `DISCORD_TOKEN` ou `SUPABASE_KEY` publicamente.
- Use um servidor Discord privado para vendas.
- Defina apenas contas confiáveis em `ADMIN_USER_IDS`.
- Revise o catálogo antes de vender para evitar produtos duplicados.

## 6. Executar o bot

```bash
npm start
```

## 7. Resolver problemas comuns

- Se o bot não registra comandos, verifique se o bot está no servidor e se `DISCORD_GUILD_ID` está correto.
- Se `Missing Access`, o bot não tem permissão no servidor ou não está corretamente convidado.
- Se `TokenInvalid`, use o token do bot na aba `Bot` do Discord Developer Portal.
