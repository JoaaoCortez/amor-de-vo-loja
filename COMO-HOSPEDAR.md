# Amor de Vó — publicar e administrar a loja

O site tem uma vitrine pública e uma área privada de gestão. O GitHub guarda os arquivos; GitHub Pages ou Netlify hospedam as páginas estáticas; Supabase guarda produtos, estoque, imagens e autenticação. Não há Streamlit porque não existe processamento Python no site, e o Supabase já fornece o banco e o login de que a loja precisa.

## 1. Preparar o Supabase

1. Crie um projeto Supabase.
2. No painel do projeto, abra **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e execute. Isso cria as tabelas, o bucket público de imagens e as regras que deixam o público ler apenas produtos publicados e administradores editar o catálogo.
3. Em **Authentication > Users**, crie o usuário que administrará a loja.
4. Copie o UUID desse usuário e execute no SQL Editor, trocando o valor:

   ```sql
   insert into public.store_admins (user_id)
   values ('UUID-DO-USUARIO');
   ```

5. Em **Project Settings > API**, copie a URL do projeto e a chave pública/publishable (ou a chave `anon` legada).
6. Edite `config.js` com esses dois valores. A chave pública pode aparecer no navegador porque as permissões são impostas pelo RLS do banco. Nunca coloque uma chave `service_role` ou `secret` nesse arquivo.

## 2. Publicar

Envie o conteúdo da pasta `amor-de-vo` para um repositório GitHub. Depois, escolha uma hospedagem:

### GitHub Pages

No repositório, abra **Settings > Pages**, escolha publicar a partir da branch `main` e da pasta raiz (`/`). Salve. O GitHub fornecerá o endereço público depois da publicação. O arquivo `.nojekyll` já está incluído.

### Netlify

Entre em https://app.netlify.com/drop e publique a pasta `amor-de-vo` ou conecte o repositório GitHub para publicar a cada atualização.

## 3. Administrar produtos

Abra `https://SEU-ENDERECO/admin/` e entre com o e-mail e senha criados no Supabase. Você poderá cadastrar, editar e excluir produtos; enviar fotos; definir preço e condições de pagamento opcionais; atualizar quantidade em estoque; controlar a ordem e ocultar produtos da vitrine.

- Quantidade acima de zero: aparece como disponível e com botão para consultar/comprar pelo WhatsApp.
- Quantidade igual a zero: aparece como indisponível e sem botão de compra.
- Produto oculto: não aparece na vitrine.
- Preço ou condições em branco: não são exibidos ao público.
- Selecione várias fotos no campo de imagens; a primeira será a capa. Na vitrine, o cliente pode alternar pelas miniaturas e setas.

## Atualização para múltiplas fotos

Para um banco já configurado, execute uma vez o conteúdo de `supabase/add-multiple-product-photos.sql` no SQL Editor. Depois publique os arquivos atualizados do site no GitHub.

## Observações

- A disponibilidade atual das três peças antigas é apenas conteúdo de demonstração; confirme o estoque e cadastre as peças reais antes de divulgar.
- A compra é combinada pelo WhatsApp; este projeto ainda não processa pagamento online nem registra pedidos.
- Mudanças no `config.js` precisam ser publicadas junto com o restante do site.
