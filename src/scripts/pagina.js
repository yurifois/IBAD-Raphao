import {iniciar} from './pecas.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],reduz=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* menu */
const mb=$('#mb'),nav=$('#nav'),fecha=()=>{nav.classList.remove('on');mb.setAttribute('aria-expanded',false)};
mb.onclick=()=>mb.setAttribute('aria-expanded',nav.classList.toggle('on'));
addEventListener('keydown',e=>{if(e.key=='Escape'&&nav.classList.contains('on')){fecha();mb.focus()}});nav.addEventListener('click',e=>e.target.closest('a')&&fecha());document.addEventListener('click',e=>!e.target.closest('#topo')&&fecha());
/* página inicial: frentes e trem de projetos */
const fz=$('#frentes'),marcas=$$('#marcas i'),fita=$('#fita'),zona=$('#projetos');let at=0,x=0,modo='';
function frente(n){if(n==at&&fz.dataset.ok)return;fz.dataset.ok=1;at=n;const d=marcas[n].dataset;fz.style.setProperty('--c',d.fundo);fz.style.setProperty('--o',d.letra);
 for(const s of['.pal','.tx'])$$('#frentes '+s).forEach((p,i)=>{p.classList.toggle('on',i==n);if(s=='.tx')p.inert=i!=n});$$('.troca button').forEach((b,i)=>i==n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))}
if(fz){frente(0);$('.troca').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;const r=fz.getBoundingClientRect();scrollTo({top:r.top+scrollY+marcas[b.dataset.n].dataset.p*(r.height-innerHeight),behavior:reduz?'auto':'smooth'})}}
function trem(){if(!fita)return;const m=innerWidth<900||innerHeight<560||reduz?'solta':'viva';if(m!=modo){modo=m;zona.className=m;fita.style.transform=''}
 if(m=='solta')return;const r=zona.getBoundingClientRect(),p=Math.min(1,Math.max(0,(-r.top/(r.height-innerHeight)-.05)/.9));x+=(p*(fita.scrollWidth-zona.clientWidth)-x)*.18;fita.style.transform=`translate3d(${-x}px,0,0)`}
fita?.addEventListener('focusin',e=>{if(modo!='viva'||!e.target.matches(':focus-visible'))return;const r=zona.getBoundingClientRect(),c=e.target.closest('.card'),d=fita.scrollWidth-zona.clientWidth,p=Math.min(1,Math.max(0,(c.offsetLeft-80)/d));zona.firstElementChild.scrollLeft=0;scrollTo(0,r.top+scrollY+(.05+p*.9)*(r.height-innerHeight))});
trem();
if($('[data-cena]'))iniciar({fundo:.045,aoQuadro(g,K){if(!fz)return;const n=+(K[Math.round(g)].id.match(/^fr-(\d)/)||[])[1];if(n>=0)frente(n);trem()}});
// endereço com # aberto de outra página: rola depois que o trem ganha altura
if(location.hash&&fita)requestAnimationFrame(()=>{try{$(location.hash)?.scrollIntoView()}catch{}});
/* abas das leis */
const abas=$$('.portas button'),abre=(k,f)=>abas.forEach((b,i)=>{b.setAttribute('aria-selected',i==k);b.tabIndex=i==k?0:-1;$('#p'+i).classList.toggle('on',i==k);if(i==k&&f)b.focus()});
abas.forEach((b,i)=>{b.onclick=()=>abre(i);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d)abre((i+d+abas.length)%abas.length,1)}});
/* fotos e vídeos */
document.addEventListener('click',e=>{const v=e.target.closest('[data-yt]');if(v){e.preventDefault();const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1`;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.title=v.getAttribute('aria-label').replace('Assistir: ','');f.className='vid';v.replaceWith(f);return}
 const z=e.target.closest('[data-zoom]');if(z){let d=$('dialog');if(!d){d=document.createElement('dialog');d.innerHTML='<img alt=""><button type="button" class="btn">Fechar</button>';d.onclick=()=>d.close();document.body.append(d)}const i=d.firstChild;i.src=z.dataset.zoom;i.alt=z.querySelector('img').alt;d.showModal();return}
 const o=e.target.closest('[data-item]');if(o){const s=$('select[name=item]');if(s)s.value=o.dataset.item}});
/* formulários */
const lei=new URLSearchParams(location.search).get('lei'),sl=$('select[name=lei]');if(lei&&sl&&sl.options[+lei])sl.selectedIndex=+lei;
$$('form.form').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();const o=f.querySelector('.saida'),bt=f.querySelector('button.btn');
 const ruim=[...f.elements].find(c=>c.willValidate&&!c.checkValidity());f.querySelectorAll('.erro').forEach(x=>x.remove());f.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));
 if(ruim){for(const c of f.elements)if(c.willValidate&&!c.checkValidity()){c.setAttribute('aria-invalid',true);const s=document.createElement('span');s.className='erro';s.textContent=c.value?'Confira o e-mail':'Preencha este campo';c.after(s)}ruim.focus();return}
 if(f.elements.site.value)return;
 const op=f.querySelector('select[name=item]')?.selectedOptions[0],para=op?.dataset.jogos?f.dataset.jogos:f.dataset.geral,linhas=[...f.querySelectorAll('label:not(.mel)')].map(l=>{const c=l.querySelector('input,select,textarea');let v=c.tagName=='SELECT'?c.selectedOptions[0].text:c.value.trim();if(c.type=='date'&&v)v=v.split('-').reverse().join('/');return v&&l.firstChild.textContent.trim()+': '+v}).filter(Boolean).join('\n'),assunto=f.dataset.tipo=='projeto'?'Projeto pelo site':'Pedido de orçamento pelo site: '+op.text;
 const diz=(t,copia)=>{o.replaceChildren();const p=document.createElement('p');p.textContent=t;o.append(p);if(copia){const r=document.createElement('div'),a=document.createElement('a'),b=document.createElement('button');r.className='row';a.className='btn';a.textContent='Abrir no meu e-mail';a.href=`mailto:${para}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(linhas)}`;b.type='button';b.className='btn alt';b.textContent='Copiar mensagem';b.onclick=()=>navigator.clipboard.writeText(linhas).then(()=>b.textContent='Copiada',()=>{const q=document.createElement('pre');q.textContent=linhas;o.append(q);b.remove()});r.append(a,b);o.append(r)}o.hidden=false;o.scrollIntoView({block:'nearest'})};
 if(!f.dataset.url)return diz(`Mensagem pronta. Envie pelo seu e-mail para ${para} ou copie o texto.`,1);
 bt.disabled=true;try{const d=Object.fromEntries(new FormData(f));d.tipo=f.dataset.tipo;if(op)d.item=op.text;d.jogos=op?.dataset.jogos?'sim':'';const r=await fetch(f.dataset.url,{method:'POST',body:JSON.stringify(d)}),j=await r.json();if(!j.ok)throw 0;f.reset();diz('Recebemos a sua mensagem. Vamos responder pelo e-mail que você informou.')}catch{diz(`Não foi possível enviar agora. Escreva para ${para} ou ligue para (61) 99862-0415.`,1)}bt.disabled=false}));
