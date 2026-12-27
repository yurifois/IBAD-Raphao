// Lê conteudo/ (cópia fiel das pastas do Drive) e grava src/dados/site.json e public/img.
// Regras prometidas no guia do Raphael: ver DRIVE.md. reserva/ guarda a imagem ou o desenho atual de quem ainda não tem Capa.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import sharp from 'sharp';
const S=path.resolve(import.meta.dirname,'..'),C=process.env.CONTEUDO||path.join(S,'conteudo'),RI=path.join(S,'reserva/img'),PUB=path.join(S,'public');
const R=JSON.parse(fs.readFileSync(path.join(S,'reserva/reserva.json'),'utf8'));
const avisos=[],aviso=(...a)=>avisos.push(a.join(': '));
export const chave=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const semExt=n=>n.replace(/\.[a-z0-9]{2,5}$/i,'').trim(),nat=(a,b)=>a.localeCompare(b,'pt',{numeric:true});
const ls=(d,dir)=>fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}).filter(e=>e.isDirectory()==!!dir&&e.name[0]!='.').map(e=>e.name).sort(nat):[];
const principal=n=>{const d=ls(C,1).find(x=>x.startsWith(n));if(!d)throw Error(`Falta a pasta principal ${n}. O site não foi alterado.`);return path.join(C,d)};

/* texto */
const limpo=h=>{const urls=[];return h.replace(/<(style|script)[\s\S]*?<\/\1>/gi,'').replace(/<strong\b[^>]*>/gi,'<b>').replace(/<\/strong>/gi,'</b>').replace(/<br\s*\/?>/gi,' ')
 .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi,(m,u,t)=>{u=u.replace(/&amp;/g,'&');const g=u.match(/^https:\/\/www\.google\.com\/url\?q=([^&]+)/);if(g)u=decodeURIComponent(g[1]);u=u.replace(/^https?:\/\/([^/]+)\/(?:projetos|realizados|artistas)\/([\w-]+)\/?$/,(m,s,p)=>['ibad-neon.vercel.app','institutoibad.com.br','www.institutoibad.com.br'].includes(s)?'#'+p:m);if(!/^(https?:|mailto:|tel:|#)/i.test(u))return t;urls.push(u);return`\u0001${urls.length-1}\u0002${t}\u0003`})
 .replace(/<(?!\/?b>)[^>]*>/g,'').replace(/\u0001(\d+)\u0002/g,(m,i)=>`<a href="${urls[i].replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}">`).replace(/\u0003/g,'</a>').replace(/\s+/g,' ').trim()};
const puro=h=>h.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
function partes(arq){const t=fs.readFileSync(arq,'utf8'),re=/<(h[1-6]|p|ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/gi,out=[];let m,at;
 while(m=re.exec(t)){const g=m[1].toLowerCase();if(g=='h1'){const h=puro(limpo(m[2]));if(h)out.push(at={h,i:[]});continue}if(!at)continue;
  if(g=='ul'||g=='ol'){const l=[...m[2].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(x=>limpo(x[1])).filter(Boolean).map(x=>{const q=x.match(/^<b>([\s\S]*?):?\s*<\/b>\s*:?\s*([\s\S]*)$/)||x.match(/^(\d[^:<]{0,18}):\s+([\s\S]+)$/);return q?{b:q[1],h:q[2]}:{h:x}});if(l.length)at.i.push({t:g,l})}
  else{const h=limpo(m[2]);if(puro(h))at.i.push({t:g=='p'?'p':'h',h})}}
 return out}
const texto=d=>{const f=ls(d).find(n=>chave(semExt(n))=='texto'&&/\.html$/i.test(n));return f&&partes(path.join(d,f))};
const linhas=p=>p?p.i.flatMap(x=>x.l?x.l:[x]):[],ps=p=>(p?.i||[]).filter(x=>x.t=='p').map(x=>x.h);
const links=p=>linhas(p).flatMap(x=>[...(x.h||'').matchAll(/<a href="([^"]*)">([\s\S]*?)<\/a>/g)].map(m=>({u:m[1].replace(/&amp;/g,'&'),t:puro(m[2])}))),pares=p=>linhas(p).map(x=>x.b?{b:puro(x.b),h:x.h}:(q=>q?{b:q[1],h:q[2]}:null)(x.h.match(/^([^:<]{1,24}):\s+(.+)$/))).filter(Boolean);

/* imagens */
const ehImg=n=>/\.(jpe?g|png|webp)$/i.test(n),usados=new Set();
async function foto(arq,alt,ex={}){try{const st=fs.statSync(arq);if(st.size>25e6){aviso(arq,'maior que 25 MB');return null}
 const h=crypto.createHash('sha1').update(fs.readFileSync(arq)).digest('hex').slice(0,8),nome=chave(semExt(path.basename(arq))).slice(0,40)+'-'+h,m=await sharp(arq).rotate().toBuffer({resolveWithObject:true}).then(r=>r.info),ws=[480,960,1600].filter(w=>w<m.width);ws.push(Math.min(m.width,2000));
 // logo com fundo transparente: aparece inteiro, sobre preto (ou sobre branco, se ele não tiver partes claras)
 if(m.channels==4&&ex.contida===undefined){const{data:q}=await sharp(arq).ensureAlpha().resize(64,64,{fit:'inside'}).raw().toBuffer({resolveWithObject:true});let vaz=0,vis=0,luz=0;for(let i=0;i<q.length;i+=4){if(q[i+3]<128){vaz++;continue}vis++;if(q[i]*.3+q[i+1]*.59+q[i+2]*.11>200)luz++}if(vaz>q.length/4*.1)ex={...ex,contida:true,claro:luz<vis*.03}}
 const set=[];for(const w of[...new Set(ws)]){const f=`${nome}-${w}.webp`,o=path.join(PUB,'img',f);usados.add(f);if(!fs.existsSync(o))await sharp(arq).rotate().resize({width:w}).webp({quality:80}).toFile(o);set.push(`/img/${f} ${w}w`)}
 return{src:set.at(-1).split(' ')[0],set:set.join(', '),w:m.width,h:m.height,alt,...ex}}catch(e){aviso(arq,'imagem com defeito',e.message);return null}}
const res=(n,alt,ex)=>foto(path.join(RI,n+'.jpg'),alt,ex);
async function video(l){const id=l.u.match(/(?:[?&]v=|youtu\.be\/|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/)?.[1];if(!id){aviso('Vídeo sem código do YouTube',l.u);return null}
 const f=path.join(S,'reserva/yt',id+'.jpg');if(!fs.existsSync(f)){fs.mkdirSync(path.dirname(f),{recursive:true});for(const q of['maxresdefault','hqdefault'])try{const r=await fetch(`https://i.ytimg.com/vi/${id}/${q}.jpg`,{signal:AbortSignal.timeout(15000)});if(r.ok){fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));break}}catch{}}
 return{id,t:l.t,img:fs.existsSync(f)?await foto(f,''):null}}

/* projetos e artistas */
const ORIGEM=JSON.parse(process.env.ORIGEM||'{}'),deAntes=(k,n)=>R.itens[k+'/'+n]?k+'/'+n:R.origem[ORIGEM[k+'/'+n]]||'';
const RESERVADO=['frase','funcao','sobre','convide-para','portfolio','numeros','links','videos','chamada-do-orcamento'];
async function item(k,dir,nome,tipo){const d=path.join(dir,nome),x=texto(d),de=deAntes(k,nome),r=R.itens[de],novo=!r;
 const tit=k=='02'&&!r?R.itens['01/'+nome]:k=='01'&&!r?R.itens['02/'+nome]:null,v=r||tit||{},arqs=ls(d),is=arqs.filter(ehImg),fc=is.find(n=>chave(semExt(n))=='capa')||is.find(n=>chave(semExt(n))==chave(nome))||(is.length==1?is[0]:undefined); // sem "Capa": vale a imagem com o nome da pasta, ou a única que houver
 if(!x){aviso(nome,'falta o documento Texto');return null}if(!fc&&novo&&!tit){aviso(nome,'falta a imagem Capa');return null}
 for(const n of arqs)if(/\.(heic|heif)$/i.test(n))aviso(nome+'/'+n,'HEIC não funciona, salve em JPG');
 const p=n=>x.find(q=>chave(q.h)==n),frase=puro(ps(p('frase')||p('funcao'))[0]||'');if(!frase||!p('sobre')){aviso(nome,'falta Frase (ou Função) ou Sobre');return null}
 let capa=fc?await foto(path.join(d,fc),nome):v.capa?await res(v.capa,v.alt,{contida:v.contida,pos:v.pos}):null;
 const gf=arqs.filter(n=>ehImg(n)&&n!=fc);const galeria=(await Promise.all(gf.length?gf.map(n=>foto(path.join(d,n),nome)):fc&&v.capa?[]:(v.galeria||[]).map(([n,a])=>res(n,a)))).filter(Boolean);
 const c=p('chamada-do-orcamento'),slug=v.slug||chave(nome);let pdf;const fp=tipo=='artista'&&arqs.find(n=>/\.pdf$/i.test(n)&&chave(semExt(n))=='portfolio');if(fp){pdf=`/docs/${slug}-portfolio.pdf`;fs.copyFileSync(path.join(d,fp),path.join(PUB,pdf))}
 return{antes:de.slice(3),slug,url:`/${{projeto:'projetos',realizado:'realizados',artista:'artistas'}[tipo]}/${slug}`,tipo,nome,frase,sobre:ps(p('sobre')),convide:puro(ps(p('convide-para'))[0]||''),numeros:pares(p('numeros')),
  blocos:x.filter(q=>!RESERVADO.includes(chave(q.h))&&q.i.length).map(q=>({...q,k:(v.destaque||[]).includes(q.h),a:v.botoes?.[q.h]?.map(b=>[...b])})),pf:linhas(p('portfolio')).map(q=>puro(q.b||q.h)),links:links(p('links')),videos:(await Promise.all(links(p('videos')).map(video))).filter(Boolean),
  orc:c?{t:puro(ps(c)[0]||''),p:ps(c).slice(1).join(' ')}:null,capa,arte:v.arte||'edu',cor:v.cor||'c1',forma:v.forma||(tipo=='artista'?'microfone':'livro'),galeria,pdf,mad:!!v.mad}}
const ordem=Object.keys(R.itens);
async function grupo(k,tipo){const d=principal(k),i=n=>{const p=ordem.indexOf(deAntes(k,n));return p<0?999:p};const o=[],vistos=new Set();for(const n of ls(d,1).map(x=>x.normalize('NFC')).sort((a,b)=>i(a)-i(b)||nat(a,b))){const r=await item(k,d,n,tipo);if(!r)continue;if(vistos.has(r.slug)){aviso(n,'nome repetido');continue}vistos.add(r.slug);o.push(r)}return o}

fs.mkdirSync(path.join(PUB,'img'),{recursive:true});fs.rmSync(path.join(PUB,'docs'),{recursive:true,force:true});fs.mkdirSync(path.join(PUB,'docs'),{recursive:true});
const [projetos,realizados,artistas]=await Promise.all([grupo('01','projeto'),grupo('02','realizado'),grupo('03','artista')]);
if(!projetos.length||!artistas.length)throw Error('Nenhum projeto ou artista encontrado. O site não foi alterado.');
const todos=[...projetos,...realizados],acha=n=>todos.find(p=>chave(p.nome)==chave(n))||todos.find(p=>p.antes&&chave(p.antes)==chave(n));
// botões internos: seguem o nome atual da pasta e somem se a página não existe mais
for(const x of[...todos,...artistas])for(const b of x.blocos)if(b.a)b.a=b.a.filter(a=>!/^\/(projetos|realizados|artistas)\//.test(a[1])||[...todos,...artistas].some(p=>p.url==a[1])).map(a=>{const p=[...todos,...artistas].find(p=>p.url==a[1]);return p&&p.antes&&p.antes!=p.nome&&a[0].includes(p.antes)?['Conheça: '+p.nome,...a.slice(1)]:a});
for(const a of artistas)a.pf=a.pf.map(n=>{const p=acha(n);if(!p)aviso(a.nome,'Portfólio não encontrado',n);return p?.url}).filter(Boolean);
const dentro=h=>h.replace(/<a href="#([\w-]+)">([\s\S]*?)<\/a>/g,(m,s,t)=>{const p=[...todos,...artistas].find(q=>q.slug==s);return p?`<a href="${p.url}">${t}</a>`:t});
for(const x of[...todos,...artistas])for(const b of[{i:x.sobre.map(h=>({h}))},...x.blocos])for(const q of b.i)if(q.h)q.h=dentro(q.h);
const imgs=async(d,ex)=>(await Promise.all(ls(d).filter(n=>ehImg(n)&&!ex?.test(chave(semExt(n)))).map(n=>foto(path.join(d,n),semExt(n))))).filter(Boolean);
const txt=(k,n)=>{const d=principal(k),x=n?partes(path.join(d,ls(d).find(f=>chave(semExt(f))==chave(n))||(()=>{throw Error(`Falta o documento "${n}" na pasta ${k}.`)})())):texto(d);if(!x)throw Error(`Falta o documento Texto na pasta ${k}.`);return x};
const T=(x,n)=>x.find(p=>chave(p.h)==n);
const ini=txt('04'),fi=await imgs(principal('04')),qs=txt('05'),pr=txt('06'),oq=txt('07','O que fazemos'),cr=txt('07','Crie seu projeto')[0],le=txt('07','FAC, Conexão e Rouanet')[0],co=txt('07','Contato')[0];
const sub=p=>{const o=[];let s={t:null,i:[]};for(const x of p.i)if(x.t=='h'){o.push(s);s={t:puro(x.h),i:[]}}else s.i.push(x);o.push(s);return o};
// na pasta das leis, "Como ajudamos" fica dentro da lei
const leis=[];for(const s of sub(le).slice(1)){if(/^como-ajudamos/.test(chave(s.t))&&leis.length)leis.at(-1).lista=linhas({i:s.i}).map(x=>x.h);else leis.push({t:s.t,ps:s.i.map(x=>x.h),lista:[]})}
const site={inicio:{frase:puro(ps(T(ini,'frase-de-abertura'))[0]),missao:ps(T(ini,'nossa-missao')).join(' '),visao:ps(T(ini,'nossa-visao')).join(' '),ap:(p=>({h:p.h,ps:ps(p)}))(ini.find(p=>!['frase-de-abertura','nossa-missao','nossa-visao'].includes(chave(p.h)))),fotos:fi.length>=4?fi.slice(0,4):(await Promise.all(R.inicio.map(([n,a])=>res(n,a))))},
 quem:{frase:puro(ps(T(qs,'frase'))[0]),partes:qs.filter(p=>chave(p.h)!='frase').map(p=>({h:p.h,s:sub(p)})),fotos:await imgs(principal('05'))},
 presidente:{nome:puro(ps(T(pr,'nome'))[0]),cargo:puro(ps(T(pr,'cargo'))[0]),msg:ps(T(pr,'mensagem')),foto:(await imgs(principal('06')))[0]||null},
 oque:{frase:puro(ps(T(oq,'frase'))[0]),partes:oq.filter(p=>chave(p.h)!='frase').map(p=>({h:p.h,s:sub(p)}))},
 crie:{h:cr.h,ps:ps(cr),etapas:linhas({i:cr.i.filter(x=>x.l)})},leis:{h:le.h,ps:sub(le)[0].i.map(x=>x.h),lista:leis},
 contato:ps(co).map(h=>{if(!h.includes('<a '))h=h.replace(/\(?\d{2}\)?\s*9?\d{4}[-\s]?\d{4}/,n=>`<a href="tel:+55${n.replace(/\D/g,'')}">${n}</a>`);const m=h.match(/^<b>(.*?):?\s*<\/b>\s*:?\s*(.*)$/);return m?{b:puro(m[1]),h:m[2]}:{b:'',h}}),
 docs:ls(principal('08')).filter(n=>/\.pdf$/i.test(n)).map(n=>{const f=`/docs/${chave(semExt(n))}.pdf`;fs.copyFileSync(path.join(principal('08'),n),path.join(PUB,f));return{t:semExt(n),u:f}}),
 logos:await imgs(principal('09'),/^ibad$/),projetos,realizados,artistas};
for(const f of fs.readdirSync(path.join(PUB,'img')))if(!usados.has(f))fs.rmSync(path.join(PUB,'img',f));
fs.writeFileSync(path.join(S,'src/dados/site.json'),JSON.stringify(site,null,1));
console.log(`Conteúdo: ${projetos.length} projetos, ${realizados.length} realizados, ${artistas.length} artistas, ${usados.size} imagens.`);for(const a of avisos)console.log('AVISO',a);
