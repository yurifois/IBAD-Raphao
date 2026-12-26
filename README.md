# Site do IBAD

Site estático em Astro. `npm install`, `npm run dev` para ver e `npm run build` para gerar.

- `conteudo/`: textos e imagens. `scripts/preparar.mjs` lê e gera as páginas.
- `reserva/`: imagem ou desenho de quem ainda não tem Capa.
- O conteúdo vem das pastas do Drive a cada publicação. A Vercel se identifica com o crachá dela (OIDC): não há senha para guardar.
- O Google olha a pasta a cada 10 minutos e, quando ela muda, chama a Vercel (`DEPLOY_HOOK`, guardado na Vercel e entregue ao Google a cada montagem).
