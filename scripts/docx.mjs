// Transforma um .docx (Word ou Google Docs) no HTML simples que o preparar.mjs lê: títulos, parágrafos, listas, negrito e links.
import {inflateRawSync} from 'node:zlib';
function zip(b){let f=b.length-22;while(f>=0&&b.readUInt32LE(f)!==0x06054b50)f--;if(f<0)throw Error('não é um documento Word');const o=new Map();let p=b.readUInt32LE(f+16);
 for(let i=b.readUInt16LE(f+10);i>0;i--){const nl=b.readUInt16LE(p+28);o.set(b.toString('utf8',p+46,p+46+nl),[b.readUInt16LE(p+10),b.readUInt32LE(p+20),b.readUInt32LE(p+42)]);p+=46+nl+b.readUInt16LE(p+30)+b.readUInt16LE(p+32)}
 return n=>{const e=o.get(n);if(!e)return'';const[m,t,l]=e,i=l+30+b.readUInt16LE(l+26)+b.readUInt16LE(l+28),d=b.subarray(i,i+t);return(m===8?inflateRawSync(d,{maxOutputLength:20e6}):d).toString('utf8')}}
const cru=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,(m,n)=>String.fromCodePoint(+n)).replace(/&amp;/g,'&');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),at=(x,n)=>x.match(new RegExp(`\\b${n}="([^"]*)"`))?.[1];
const ligado=x=>x!==undefined&&!/w:val="(0|false|none)"/.test(x);
export function html(buf){const ler=zip(buf),doc=ler('word/document.xml');if(!doc)throw Error('documento vazio ou com defeito');
 const rel=new Map([...ler('word/_rels/document.xml.rels').matchAll(/<Relationship\b[^>]*>/g)].map(([r])=>[at(r,'Id'),cru(at(r,'Target')||'')]));
 // o nome interno do estilo é igual em todas as línguas ("heading 1"); o código muda ("Ttulo1")
 const nivel=new Map(),listaDoEstilo=new Map();for(const[s]of ler('word/styles.xml').matchAll(/<w:style\b[\s\S]*?<\/w:style>/g)){const n=s.match(/<w:name w:val="([^"]*)"/)?.[1]?.toLowerCase()||'',h=n.match(/^heading ([1-6])$/)?.[1]||(n==='title'?1:0);if(h)nivel.set(at(s,'w:styleId'),+h);const q=s.match(/<w:numPr>[\s\S]*?<w:numId w:val="([^"]*)"/)?.[1];if(q)listaDoEstilo.set(at(s,'w:styleId'),q)}
 const num=ler('word/numbering.xml'),fmt=new Map([...num.matchAll(/<w:abstractNum\b[\s\S]*?<\/w:abstractNum>/g)].map(([a])=>[at(a,'w:abstractNumId'),a.match(/<w:numFmt w:val="([^"]*)"/)?.[1]])),lista=new Map([...num.matchAll(/<w:num\b[\s\S]*?<\/w:num>/g)].map(([n])=>[at(n,'w:numId'),fmt.get(n.match(/<w:abstractNumId w:val="([^"]*)"/)?.[1])]));
 const trecho=x=>{let o='',neg=0;for(const[r]of x.matchAll(/<w:r\b[^>]*>[\s\S]*?<\/w:r>/g)){const b=ligado(r.match(/<w:b(?:\s[^>]*)?\/>/)?.[0])?1:0;
   const t=[...r.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:(?:br|tab)\b[^>]*\/>/g)].map(m=>m[1]===undefined?' ':esc(cru(m[1]))).join('');if(!t)continue;if(b!==neg&&t.trim()){o+=b?'<b>':'</b>';neg=b}o+=t}return o+(neg?'</b>':'')};
 const solto=h=>h.replace(/https?:\/\/[^\s<]+[^\s<.,;)]/g,u=>`<a href="${u.replace(/"/g,'&quot;')}">${u}</a>`);
 let out='',aberta='';
 for(const[p]of doc.matchAll(/<w:p(?=[ >])[^>]*>[\s\S]*?<\/w:p>/g)){let c='';
  for(const[x]of p.matchAll(/<w:hyperlink\b[^>]*>[\s\S]*?<\/w:hyperlink>|(?:(?!<w:hyperlink\b)[\s\S])+/g)){if(x.startsWith('<w:hyperlink')){const a=at(x,'w:anchor'),u=rel.get(at(x,'r:id'))||(a?'#'+a:''),t=trecho(x);c+=u&&t?`<a href="${esc(u).replace(/"/g,'&quot;')}">${t.replace(/<\/?b>/g,'')}</a>`:t}else c+=solto(trecho(x))}
  if(!c.replace(/<[^>]*>/g,'').trim())continue;
  const e=p.match(/<w:pStyle w:val="([^"]*)"/)?.[1],h=nivel.get(e),n=p.match(/<w:numPr>[\s\S]*?<w:numId w:val="([^"]*)"/)?.[1]??listaDoEstilo.get(e),l=!h&&n&&n!=='0'?(lista.get(n)==='bullet'?'ul':'ol'):'';
  if(l!==aberta){if(aberta)out+=`</${aberta}>\n`;if(l)out+=`<${l}>`;aberta=l}
  out+=l?`<li>${c}</li>`:h?`<h${h}>${c}</h${h}>\n`:`<p>${c}</p>\n`}
 return`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"></head><body>\n${out}${aberta?`</${aberta}>`:''}</body></html>`}
