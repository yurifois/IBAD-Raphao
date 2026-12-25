/* As peças da logo (arco, duas barras, arco virado + 2 pontos escondidos nas barras).
   Um objeto só, numa camada só. Cada cena é um elemento com data-cena; a rolagem mistura uma cena com a próxima. */

const N=64,NS='http://www.w3.org/2000/svg';
const circ=(x,y,r)=>`M${x-r} ${y}A${r} ${r} 0 1 1 ${x+r} ${y}A${r} ${r} 0 1 1 ${x-r} ${y}A${r} ${r} 0 0 1 ${x-r*.8} ${y-r*.6}`;
// ordem: arco, barra 1, barra 2, arco virado, ponto 1, ponto 2. b = caixa; l = espessura; e = estica até a caixa (espessura em px)
const F={
 logo:{b:[5,6,229,207],l:11.7,p:['M12.6 114.2A35.4 35.4 0 0 1 82.9 114.2','M107.4 7.2V114.2','M131.3 7.2V114.2','M156 79.3A35.7 35.7 0 0 0 226.4 79.3','M107.4 60V62','M131.3 60V62']},
 porta:{b:[0,0,140,206],l:7,p:['M8 203V70A62 62 0 0 1 132 70V203','M-46 203H8','M132 203H186','M4 203H136','M-20 203H-18','M160 203H162']},
 livro:{b:[14,20,172,160],l:15,p:['M22 164V68A39 39 0 0 1 100 68','M100 62V166','M22 158A39 39 0 0 1 100 158A39 39 0 0 1 178 158','M100 68A39 39 0 0 1 178 68V164','M100 100V102','M100 120V122']},
 controle:{b:[14,44,172,122],l:14,p:['M24 108V98A40 40 0 0 1 64 58H136A40 40 0 0 1 176 98V108','M50 104H88','M69 85V123','M24 102V112A40 40 0 0 0 64 152H136A40 40 0 0 0 176 112V102',circ(126,116,4),circ(148,96,4)]},
 rede:{b:[14,14,172,176],l:14,p:[circ(100,36,13),'M100 49V182','M64 182H136','M40 76V84A60 52 0 0 0 160 84V76',circ(40,62,13),circ(160,62,13)]},
 microfone:{b:[30,14,140,176],l:14,p:['M74 90V50A26 26 0 0 1 126 50V92A26 26 0 0 1 74 92V70','M100 146V184','M64 184H136','M44 86V92A56 54 0 0 0 156 92V86','M100 160V162','M100 170V172']},
 pessoas:{b:[8,34,184,140],l:14,p:['M18 170V148A27 27 0 0 1 45 121','M62 170V142A38 38 0 0 1 138 142V170',circ(100,64,19),'M155 121A27 27 0 0 1 182 148V170',circ(38,88,11),circ(162,88,11)]},
 trilho:{b:[0,0,100,100],e:1,l:3,p:['M-2 14C30 2 70 2 102 14','M-2 17C30 5 70 5 102 17','M-2 86C30 98 70 98 102 86','M-2 89C30 101 70 101 102 89','M-2 17L-1.9 17','M-2 86L-1.9 86']},
 etapas:{b:[0,0,100,10],e:1,l:6,p:['M0 5H20','M20 5H40','M40 5H60','M60 5H80','M5 5H6','M45 5H46']},
 etapasv:{b:[0,0,10,100],e:1,l:5,p:['M5 0V20','M5 20V40','M5 40V60','M5 60V80','M5 5V6','M5 45V46']},
 portas3:{b:[0,0,340,140],l:7,p:['M12 137V54A44 44 0 0 1 100 54V137','M126 137V54A44 44 0 0 1 214 54V137','M0 137H340','M240 137V54A44 44 0 0 1 328 54V137','M126 100V102','M126 110V112']},
 aspas:{b:[8,8,150,104],l:12,w:[12,12,12,12,22,22],p:['M20 82C18 48 32 26 58 16','M20 82C18 48 32 26 58 16','M100 82C98 48 112 26 138 16','M100 82C98 48 112 26 138 16',circ(37,82,11),circ(117,82,11)]},
 moeda:{b:[22,12,156,190],l:15,p:[circ(100,66,46),'M100 44V88','M30 136H170','M30 165H170','M30 194H170','M100 64V66']},
 sinal:{b:[44,4,112,190],l:14,w:[14,14,14,15,15,15],p:['M60 82V12H140V82','M60 80V150H140V80','M100 150V194',circ(100,42,7),circ(100,81,7),circ(100,120,7)]},
 trofeu:{b:[14,12,172,174],l:14,p:['M58 13V68A42 42 0 0 0 142 68V13','M51 20H149','M58 36H22A36 36 0 0 0 58 76','M142 36H178A36 36 0 0 1 142 76','M100 110V172','M56 178H144']},
 coracao:{b:[18,48,164,136],l:15,p:['M100 176L28 98A40 40 0 0 1 100 58','M100 58A40 40 0 0 1 172 98L100 176','M68 112H98','M98 112H132','M100 82V112','M100 110V142']},
 conteiner:{b:[4,40,192,152],l:14,p:['M12 100V48H188V100','M12 98V152H188V98','M48 48V152','M84 48V152','M12 184H188',circ(136,100,10)]},
 flor:{b:[36,8,128,190],l:14,p:[circ(100,72,56),'M100 44A28 28 0 1 1 72 72A14 14 0 0 1 100 72','M100 128V196','M100 188A38 38 0 0 1 62 150','M100 188A38 38 0 0 0 138 150','M100 150V152']},
 tambor:{b:[6,18,188,164],l:14,p:['M10 62L55 24L100 62L145 24L190 62','M10 178L55 140L100 178L145 140L190 178','M16 120A21 21 0 0 1 58 120','M79 120A21 21 0 0 1 121 120','M142 120A21 21 0 0 1 184 120','M100 118V120']},
 pandeiro:{b:[14,14,172,172],l:15,p:[circ(100,100,66),circ(100,34,11),circ(166,100,11),circ(100,166,11),circ(34,100,11),circ(100,100,30)]},
 seta:{b:[8,40,184,120],l:14,p:['M124 48L180 100','M14 100H176','M14 100H176','M124 152L180 100','M60 100H62','M90 100H92']}
};
const tmp=document.createElementNS(NS,'path');
for(const f of Object.values(F)){f.w=f.w||Array(6).fill(f.l);f.q=f.p.map(d=>{tmp.setAttribute('d',d);const L=tmp.getTotalLength(),o=[];for(let i=0;i<N;i++){const p=tmp.getPointAtLength(L*i/(N-1));o.push(p.x,p.y)}return o})}
// desenho parado de uma forma, para enfeites
const svg=n=>`<svg viewBox="${[F[n].b[0]-8,F[n].b[1]-8,F[n].b[2]+16,F[n].b[3]+16].join(' ')}" fill="none" stroke="currentColor" aria-hidden="true">${F[n].p.map((d,i)=>`<path d="${d}" stroke-width="${F[n].w[i]}"/>`).join('')}</svg>`;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
function iniciar(op={}){
 const parado=matchMedia('(prefers-reduced-motion:reduce)').matches,cv=document.createElement('canvas');cv.id='pecas';cv.setAttribute('aria-hidden','true');document.body.append(cv);
 const c=cv.getContext('2d');let K=[],W,H,R,g=0,mx=0,pronto=0;
 function medir(){
  R=Math.min(devicePixelRatio||1,2);W=document.documentElement.clientWidth;H=innerHeight;cv.width=W*R;cv.height=H*R;cv.style.width=W+'px';cv.style.height=H+'px';
  K=[...document.querySelectorAll('[data-cena]')].map(el=>{const d=el.dataset,al=d.alvo?document.querySelector(d.alvo):el;let s;
   if(d.p!=null){const z=el.closest('section'),r=z.getBoundingClientRect();s=r.top+scrollY+d.p*(r.height-H)}else{const r=el.getBoundingClientRect();s=r.top+scrollY+r.height/2-H/2}
   let n=d.cena;if(n=='etapas'&&W<900)n='etapasv';
   return{id:d.id||d.cena,el,al,f:F[n],s,h:(d.h==null?.12:+d.h)*H,cor:hex(W<900&&d.corM||d.cor||'#ffffff'),som:hex(d.som||'#7d160d'),fund:d.fundura==null?1:+d.fundura}}).sort((a,b)=>a.s-b.s);
  K.forEach((k,i)=>{k.com=document.querySelectorAll(`[data-com="${k.id}"]`);if(i&&K[i-1].s+K[i-1].h>k.s-k.h){const m=(k.s-K[i-1].s)/2*.7;K[i-1].h=Math.min(K[i-1].h,m);k.h=Math.min(k.h,m)}})}
 const alvo=()=>{const y=scrollY;if(y<=K[0].s)return 0;for(let i=0;i<K.length-1;i++){const a=K[i],b=K[i+1];if(y<=a.s+a.h)return i;if(y<b.s-b.h)return i+(y-a.s-a.h)/(b.s-b.h-a.s-a.h)}return K.length-1};
 function caixa(k){const r=k.al.getBoundingClientRect(),[x,y,w,h]=k.f.b;if(k.f.e)return[r.width/w,r.height/h,r.left-x*r.width/w,r.top-y*r.height/h,1];
  const s=Math.min(r.width/w,r.height/h);return[s,s,r.left+(r.width-w*s)/2-x*s,r.top+(r.height-h*s)/2-y*s,s]}
 function quadro(){
  const t0=alvo();g=parado?Math.round(t0):Math.abs(t0-g)>1.5?t0:g+(t0-g)*(pronto?.22:1);if(Math.abs(t0-g)<.0005)g=t0;pronto=1;
  const i=Math.min(Math.floor(g),K.length-1),a=K[i],b=K[Math.min(i+1,K.length-1)],t=ease(g-i),A=caixa(a),B=caixa(b);
  K.forEach((k,j)=>{const on=lim(1-Math.abs(g-j)*2.2),v=on.toFixed(3);if(k.on!==v){k.on=v;for(const e of[k.el,...k.com]){e.style.setProperty('--on',v);if(e.dataset.com)e.style.visibility=on<.02?'hidden':'visible'}}});
  c.setTransform(R,0,0,R,0,0);c.clearRect(0,0,W,H);c.lineCap='butt';c.lineJoin='round';
  const P=[];let x0=1e9,x1=-1e9;for(let q=0;q<6;q++){const o=new Float32Array(N*2),u=a.f.q[q],v=b.f.q[q];for(let n=0;n<N*2;n+=2){o[n]=mix(u[n]*A[0]+A[2],v[n]*B[0]+B[2],t);o[n+1]=mix(u[n+1]*A[1]+A[3],v[n+1]*B[1]+B[3],t);x0=Math.min(x0,o[n]);x1=Math.max(x1,o[n])}P.push([o,mix(a.f.w[q]*A[4],b.f.w[q]*B[4],t)])}
  const cx=(x0+x1)/2,frente=a.cor.map((z,n)=>Math.round(mix(z,b.cor[n],t))),lado=a.som.map((z,n)=>Math.round(mix(z,b.som[n],t)));
  const risca=(cor,ca,dx,dy)=>{c.strokeStyle=cor;for(const[o,w]of P){c.lineWidth=w;c.beginPath();for(let n=0;n<N*2;n+=2){const x=cx+(o[n]-cx)*ca+dx;n?c.lineTo(x,o[n+1]+dy):c.moveTo(x,o[n+1]+dy)}c.stroke()}};
  // a leveza no meio do caminho evita atrapalhar a leitura
  cv.style.opacity=a.al==b.al||t==0?1:mix(1,a.el.closest('section')==b.el.closest('section')?.7:b.s-b.h-a.s-a.h>H*1.25?0:.1,ease(lim(Math.min(t,1-t)*7)));
  const rgb=v=>`rgb(${v})`;
  if(op.fundo){const giro=(parado?0:Math.PI*2*t)+(.5+mx*.5),D=op.fundo*Math.min(W,1200)*mix(a.fund,b.fund,t),ca=mix(1,Math.cos(giro),1),sa=Math.sin(giro),M=D>1?16:0,base=Math.cos(.5+mx*.5);
   // giro completo entre as cenas; em repouso a frente fica quase reta
   const co=ca/base*mix(1,.98,0),z=[...Array(M+1).keys()];const ordem=co>=0?z.reverse():z;for(const n of ordem){const k=n/(M||1),ult=n==ordem[M];risca(rgb(ult?frente:lado.map((v,j)=>Math.round(mix(v*.72,v,1-k)))),co,sa*D*k,Math.abs(D*k*.12))}
  }else risca(rgb(frente),1,0,0);
  op.aoQuadro&&op.aoQuadro(g,K)
 }
 const laço=()=>{quadro();requestAnimationFrame(laço)};
 medir();addEventListener('resize',medir);addEventListener('load',medir);new ResizeObserver(medir).observe(document.body);document.fonts&&document.fonts.ready.then(medir);
 if(!matchMedia('(hover:none)').matches)addEventListener('pointermove',e=>mx+=((e.clientX/W-.5)-mx)*.2);
 laço();return{medir,cenas:()=>K,g:()=>g}}
export{iniciar,svg,F};
