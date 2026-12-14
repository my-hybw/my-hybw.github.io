# MY-HYBW

App gratuito (PWA) para atletas híbridos: avatar, treinos com RPE, exames, dieta, looks e apps conectados.

## Rodar no computador
`python3 -m http.server 8000` nesta pasta e abrir http://localhost:8000

Sem configurar nada, o app roda em **modo de teste**: os dados ficam salvos só no aparelho.

## Ligar login e ranking do time (Supabase, grátis)
1. Crie uma conta em https://supabase.com e um projeto novo.
2. Em **SQL Editor**, cole o conteúdo de `supabase.sql` e clique em **Run**.
3. Em **Authentication > URL Configuration**, coloque o endereço do site em **Site URL**.
4. Em **Project Settings > API**, copie a **Project URL** e a chave **anon public** para `config.js`.

## Publicar grátis (GitHub Pages)
Suba esta pasta num repositório e ative **Settings > Pages > Deploy from branch (main, /root)**.

## Instalar no celular
- Android (Chrome): menu ⋮ > **Adicionar à tela inicial**.
- iPhone (Safari): botão Compartilhar > **Adicionar à Tela de Início**.
