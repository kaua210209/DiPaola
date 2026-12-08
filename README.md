# Café Di Paola

Loja com catálogo, carrinho, pedido pelo WhatsApp e painel administrativo.
Vite, React (JavaScript), Tailwind CSS v4 e Supabase.

## 1. Instalar
Requer Node.js 20.19 ou mais novo.

    npm install

## 2. Configurar o Supabase
1. Crie um projeto em https://supabase.com.
2. Abra **SQL Editor**, cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**
   (uma única vez, em um projeto novo). Isso cria as tabelas, as políticas de segurança (RLS),
   o bucket de imagens `site` no Storage e os dados iniciais.
3. Em **Authentication**, nas configurações de login, desative o cadastro de novos usuários
   ("Allow new users to sign up").
4. Copie `.env.example` para `.env` e preencha a URL do projeto e a chave **pública**
   (anon / publishable). Nunca use a chave `service_role` no site.

## 3. Criar o primeiro administrador
1. Em **Authentication > Users > Add user**, crie o usuário com e-mail e senha
   (marque "Auto Confirm User").
2. No **SQL Editor**, rode, trocando o e-mail:

       update public.profiles set role = 'admin' where email = 'voce@exemplo.com';

3. Acesse `/admin` no site, ou o botão **Área administrativa** no rodapé.

## 4. Executar localmente

    npm run dev       # desenvolvimento
    npm run build     # versão de produção
    npm run preview   # conferir a versão de produção

## 5. Primeiros passos no painel
- Cadastre os **preços**. Produto sem preço aparece como "Preço em breve" e não pode ser comprado.
- Confira nomes, descrições, pesos e textos.
- As imagens iniciais ficam em `public/produtos`. Ao enviar uma nova pelo painel, ela passa
  a ser guardada no Supabase Storage. Envie também o logo em **Conteúdo do site**.

## 6. Publicar na Vercel
1. Envie o projeto para um repositório no GitHub (o `.env` não vai junto).
2. Na Vercel, importe o repositório (framework: Vite).
3. Em **Environment Variables**, adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
4. Publique. O arquivo `vercel.json` já faz as rotas como `/admin` funcionarem.

## Pedidos e segurança
- O site **não grava pedidos** e não recebe pagamento. A empresa confirma tudo pelo WhatsApp.
- Antes de abrir o WhatsApp, preços e disponibilidade são buscados de novo no banco. Como a
  mensagem pode ser editada pelo cliente, **confira os valores antes de confirmar**.
- As tabelas `orders` e `order_items` estão prontas para um registro futuro (veja `src/services/orders.js`).
- Só administradores alteram produtos, configurações e imagens; isso é garantido pelo banco (RLS).

## Prévia sem Supabase
`npm run previa` gera `dist-previa/index.html`, um arquivo de demonstração.

## Organização
- `src/pages` telas (loja e `admin`)
- `src/components` componentes e efeitos
- `src/carousel` cenas animadas
- `src/context` dados do site e carrinho
- `src/services` Supabase, autenticação, produtos, imagens, pedidos
- `src/utils` validações, carrinho, formatação e WhatsApp
