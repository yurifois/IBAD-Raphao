// Lista de páginas para o Google: acompanha sozinha as pastas do Drive.
const fixas=Object.keys(import.meta.glob('./*.astro')).map(f=>f.slice(2,-6)).filter(n=>n!=='404').map(n=>n==='index'?'/':`/${n}/`);
const grupos=import.meta.glob('./*/[[]slug[]].astro');
export async function GET({site}){const r=[...fixas];
 for(const[f,ler]of Object.entries(grupos))for(const{params}of await(await ler()).getStaticPaths())r.push(`/${f.split('/')[1]}/${params.slug}/`);
 return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${r.map(p=>`<url><loc>${new URL(p,site)}</loc></url>`).join('\n')}\n</urlset>\n`,{headers:{'content-type':'application/xml'}})}
