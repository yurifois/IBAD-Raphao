// Montagem do site. Na Vercel, com PUBLIC_FORM_URL, baixa as pastas do Drive para .drive/ e monta com elas;
// fora dela, usa conteudo/. A Vercel se identifica com o crachá de cada publicação (OIDC): não há senha para guardar.
// A cada montagem entrega ao Google o DEPLOY_HOOK, que ele chama quando as pastas mudam.
// Falha de rede ou de acesso para a montagem, e o site que está no ar continua como estava.
import fs from 'node:fs';import crypto from 'node:crypto';import path from 'node:path';import {html} from './docx.mjs';
const url=process.env.PUBLIC_FORM_URL,cracha=process.env.VERCEL_OIDC_TOKEN,S=path.resolve(import.meta.dirname,'..'),D=path.join(S,'.drive');
const DOC='application/vnd.google-apps.document',DOCX='application/vnd.openxmlformats-officedocument.wordprocessingml.document',EXT={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','application/pdf':'.pdf'},MAX=25e6;
const seguro=n=>n.normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-').trim().replace(/^\.+|\.+$/g,'')||'sem nome';
async function pedir(corpo,nome=corpo.acao){for(let i=1;;i++)try{const r=await fetch(url,{method:'POST',body:JSON.stringify({...corpo,cracha}),signal:AbortSignal.timeout(120000)}),j=await r.json();if(!j.ok)throw Error(j.erro);return j}catch(e){if(i>=6)throw Error(`O Drive não respondeu (${nome}): ${e.message}`);console.log(`Tentativa ${i} falhou (${nome}): ${e.message}`);await new Promise(o=>setTimeout(o,2000*2**(i-1)+Math.random()*1000))}}
if(url&&process.env.VERCEL&&!cracha)throw Error('A Vercel não deu o crachá (OIDC) para ler o Drive.');
if(url&&cracha){const{arquivos}=await pedir({acao:'indice',gancho:process.env.DEPLOY_HOOK});fs.rmSync(D,{recursive:true,force:true});const alvo=new Map(),pastas=new Set();
 for(const a of arquivos.sort((x,y)=>x.mod<y.mod?-1:1)){const c=a.cam.split('/').map(seguro);if(!a.cam||c.length>2||!/^0[1-9]/.test(c[0]))continue;pastas.add(c[0]);
  let n=seguro(a.n);const word=a.tipo===DOC||a.tipo===DOCX;if(word)n=n.replace(/\.docx?$/i,'')+'.html';else if(EXT[a.tipo]){if(!/\.(jpe?g|png|webp|pdf)$/i.test(n))n+=EXT[a.tipo]}else if(!/\.hei[cf]$/i.test(n))continue;
  alvo.set([...c,n].join('/'),{...a,word})} // dois com o mesmo nome: fica o mais recente
 for(const n of ['08 Transparência (só PDF)','09 Logos (só imagem)'])if(![...pastas].some(p=>p.startsWith(n.slice(0,2))))fs.mkdirSync(path.join(D,n),{recursive:true}); // pastas vazias não vêm na lista
 const fila=[...alvo];await Promise.all(Array.from({length:4},async()=>{for(let x;x=fila.shift();){const[f,a]=x,o=path.join(D,f);fs.mkdirSync(path.dirname(o),{recursive:true});
  if(/\.hei[cf]$/i.test(f)){fs.writeFileSync(o,'');continue}if(a.tam>MAX){console.log('AVISO',f+': maior que 25 MB');continue}
  const b=Buffer.from((await pedir({acao:'arquivo',id:a.id},f)).dados,'base64');if(!a.word){fs.writeFileSync(o,b);continue}
  let h;try{h=html(b)}catch(e){console.log('AVISO',f+': '+e.message);continue}fs.writeFileSync(o,h)}}));
 console.log(`Drive: ${arquivos.length} arquivos na pasta, ${alvo.size} usados.`);process.env.CONTEUDO=D;
 // pasta renomeada: o documento Texto (que não muda de código) diz qual projeto ou artista ela é
 process.env.ORIGEM=JSON.stringify(Object.fromEntries([...alvo].filter(([f,a])=>a.word&&/\/texto\.html$/i.test(f)).map(([f,a])=>[f.slice(0,2)+'/'+f.split('/')[1],crypto.createHash('sha256').update(a.id).digest('hex').slice(0,16)])))}else console.log('Drive ainda não ligado: usando conteudo/.');
await import('./preparar.mjs');
