# Bio da Catarina Queiroz

Página de links que abre pelo Instagram, com painel. No ar em **https://bio.catarinaqueiroz.com.br** (projeto `catarinaqueiroz` no Cloudflare Pages, publicado a cada envio para `main`, sem etapa de build).

O desenho é o mesmo do site ([CATARIANESTETICA](https://github.com/jotavgalves/CATARIANESTETICA)), refeito em 25/12/2026.

## Mudar o conteúdo

Pelo painel, em `/admin/`, com a senha guardada em `ADMIN_PASSWORD` no Cloudflare. Dá para trocar nome, frase, foto, botão do WhatsApp, links, tratamentos, foto do link compartilhado, rodapé e medição dos anúncios. A prévia ao lado mostra a bio enquanto você edita, e "Salvar bio" publica na hora.

## Como funciona

| Parte | Arquivo |
|---|---|
| Conteúdo original e leitura do que foi salvo | `lib/content.js` |
| HTML da página, usado pelo servidor, pelo navegador e pela prévia | `lib/page.js` |
| Montagem no servidor | `functions/index.js` |
| Conteúdo e fotos no KV `BIO_CONFIG` | `lib/store.js` |
| Senha e sessão do painel | `lib/session.js`, `functions/api/login.js` |
| Painel | `admin/` (`form.js` tem os campos, `admin.js` o comportamento) |
| Pixel, GA4 e Tag Manager | `tracking.js` |
| Estilo | `estilos/base.css`, `estilos/bio.css`, `estilos/painel.css` |
| Imagem do link compartilhado | `arte/compartilhar.html`, fotografado em 1200 por 630 para `og.jpg` |

O KV guarda o conteúdo na chave `site-config`. O que foi salvo antes do desenho novo não tem `version: 2`: dele a página aproveita só o link do botão e a medição, para o pixel continuar valendo. O primeiro salvamento no painel novo substitui essa cópia. As fotos enviadas ficam no mesmo KV, com a chave `foto:<id>`.

A mulher da abertura foi gerada por IA. As fotos de tratamento são de banco livre.

## Rodar e testar

```bash
npm install
npm run dev
npm run check
```

`npm run dev` usa um KV local, vazio, e a senha `local`.

## Voltar para a bio antiga

```bash
git checkout antes-do-site-novo-2026-12-25
```
