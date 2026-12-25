import site from './site.json';import arte from './arte.json';
export{site};export const ART=arte.ART,LETRAS=arte.LETRAS;
export const chave=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const puro=h=>h.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&');
export const EMAIL='ibadeditora@gmail.com',EMAIL_JOGOS='studio@madpixel.com.br';
// desenho, cor e frase curta de cada frente. O título e o texto completo vêm do Drive, na mesma ordem
const V=[['livro','#b02c18','#ffffff','#6d1409','#dc5a40','Educação','Projetos, metodologias e aplicativos sob medida para estados, municípios e escolas.'],['controle','#ffa21a','#2a1512','#c46f00','#ffffff','Jogos','Conteúdo pedagógico que vira desafio, narrativa e brincadeira.'],['rede','#12607f','#ffffff','#07384c','#2f8bb0','Tecnologia','Aplicativos, plataformas e experiências interativas a serviço das pessoas.'],['microfone','#7d160d','#ffffff','#480903','#b8402c','Cultura','Livros, audiovisual, música e eventos que valorizam a diversidade e a memória.'],['pessoas','#1f6b35','#ffffff','#0d3e1b','#3d9656','Social','Inclusão, participação e formação junto às comunidades.']];
export const FRENTES=V.map((v,i)=>({f:v[0],c:v[1],o:v[2],s:v[3],m:v[4],w:v[5],d:v[6],t:site.oque.partes[i].h,id:chave(v[5]),i:site.oque.partes[i].s[0].i}));
// nome curto da lei, na ordem do documento
export const LEIS=site.leis.lista.map((l,i)=>({...l,n:['FAC','Conexão Cultura DF','Lei Rouanet'][i]||l.t,b:['Quero um projeto para o FAC','Quero circular com o Conexão','Quero um projeto pela Rouanet'][i]||'Quero este caminho'}));
// divide os blocos em telas: dois textos curtos seguidos dividem a mesma tela
export function telas(bl){const o=[],so=b=>b.i.every(x=>x.t=='p')&&!b.a?.some(a=>a[2]),n=b=>b.i.reduce((s,x)=>s+puro(x.h).length,0);
 for(let i=0;i<bl.length;i++){const a=bl[i],b=bl[i+1];if(b&&so(a)&&so(b)&&n(a)<720&&n(b)<720){o.push({tipo:'dupla',b:[a,b]});i++}else o.push({tipo:a.i.some(x=>x.t=='ol')?'passos':a.i.some(x=>x.l)?'lista':'texto',b:[a],n:n0(a)})}return o;
 function n0(b){return b.i.reduce((s,x)=>s+(x.l?0:puro(x.h).length),0)}}
