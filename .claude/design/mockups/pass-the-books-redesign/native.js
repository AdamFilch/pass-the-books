{
const ph=document.querySelector('#phone'),calm=matchMedia('(prefers-reduced-motion:reduce)')
const slide={duration:380,easing:'cubic-bezier(.32,.72,0,1)'},fade={duration:240,easing:'ease'}
const FRAMES=MOCK.board.flatMap(g=>g[1]),AZ=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ#']
const body=()=>ph.querySelector(':scope>.body'),q=s=>ph.querySelector(s)
let tapped=false,depth=1,sheet='',top=0,side={},sheetTop=0,glow=null,trail=[],from=null,pull=0,wantDown=false

document.querySelectorAll('.fr').forEach((e,i)=>FRAMES[i].down&&e.classList.add('down'))
document.addEventListener('click',e=>{const t=e.target.closest('[data-open],[data-flow],[data-role],#reset');if(t)ph.style.setProperty('--k',FRAMES[t.dataset.open]?.k||1)},true)

const settle=()=>{
 const b=body(),t=b.getBoundingClientRect().top,h=b.querySelector('h1'),bar=b.querySelector('.bar'),line=t+(bar.classList.contains('nav')?102:94),c=b.querySelector('.comm')
 b.classList.toggle('up',b.querySelector('.find')?b.scrollTop>56:h?h.getBoundingClientRect().bottom<line:b.scrollTop>8)
 b.classList.toggle('az-on',!!c&&c.getBoundingClientRect().top<t+260)
 if(b.classList.contains('az-on')){const end=b.querySelector('.find').getBoundingClientRect().bottom+74;let at='';b.querySelectorAll('.ltr').forEach(l=>{if(!at||l.getBoundingClientRect().top<end)at=l.dataset.let});mark(at)}
 top=b.scrollTop}
const mark=l=>{const a=q('.az');if(!a||!l)return;a.querySelector('.now')?.classList.remove('now');a.querySelector(`[data-l="${l}"]`)?.classList.add('now');a.ariaValueNow=AZ.indexOf(l);a.ariaValueText='Shelf '+l}
const jump=l=>{const b=body(),t=b.querySelector(`[data-let="${l}"]`);if(!t)return;b.scrollTop+=t.getBoundingClientRect().top-b.querySelector('.find').getBoundingClientRect().bottom;settle();mark(l)}

const wrap=nodes=>{const g=document.createElement('div');g.className='ghost';g.inert=true;g.append(...nodes);g.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));return g}
const lay=(g,y)=>{ph.append(g);const b=g.querySelector('.body');if(b)b.scrollTop=y;return g}
const drop=(g,a)=>{const end=()=>{g.remove();obs.takeRecords()};a.finished.then(end,end)}

const obs=new MutationObserver(rs=>{
 const rec=rs.find(r=>[...r.addedNodes].some(n=>n.classList?.contains('body')));if(!rec)return
 const b=body(),d=+b.querySelector('.pg').dataset.d,now=ph.dataset.sheet||'',old=[...rec.removedNodes].filter(n=>n.matches),was=top,move=tapped&&!calm.matches
 ph.classList.remove('live')
 b.querySelectorAll('[data-keep]').forEach(e=>e.scrollLeft=side[e.dataset.keep]||0)
 const s=q(':scope>.sheet');if(s&&now===sheet)s.scrollTop=sheetTop;else sheetTop=0
 const g=b.querySelector('.glow');if(g&&glow!==g.dataset.a)b.scrollTop+=g.getBoundingClientRect().top-b.getBoundingClientRect().top-300
 glow=g?.dataset.a||null
 if(wantDown){b.scrollTop+=b.querySelector('.comm').getBoundingClientRect().top-b.getBoundingClientRect().top-120;wantDown=false}
 settle()
 const pages=old.filter(n=>n.matches('.body,.tabs'))
 if(!tapped)trail=[]
 if(d>depth&&tapped){
  const g=wrap(pages);trail[depth-1]={g,y:was}
  if(move){lay(g,was);b.style.zIndex=9;drop(g,g.animate([{transform:'none'},{transform:'translateX(-28%)'}],slide));b.animate([{transform:'translateX(100%)'},{transform:'none'}],slide).finished.then(()=>b.style.zIndex='',()=>{})}
 }else if(d<depth){
  trail.length=Math.max(0,d-1)
  if(move&&pages.length){const g=lay(wrap(pages),was),x=from||0;g.style.zIndex=9;g.firstChild.style.transform='';drop(g,g.animate([{transform:`translateX(${x}px)`},{transform:'translateX(100%)'}],slide));b.animate([{transform:`translateX(${-28*(1-x/ph.clientWidth)}%)`},{transform:'none'}],slide)}
 }
 if(move&&s&&now!==sheet){s.animate([{transform:'translateY(100%)'},{transform:'none'}],slide);if(!sheet)q(':scope>.scrim').animate([{opacity:0},{opacity:1}],fade)}
 if(move&&!s&&sheet){const g=lay(wrap(old.filter(n=>n.matches('.sheet,.scrim'))),0);g.style.zIndex=20;const e=g.querySelector('.sheet');e.style.transform='';g.querySelector('.scrim').animate([{opacity:1},{opacity:0}],{...fade,fill:'forwards'});drop(g,e.animate([{transform:`translateY(${pull}px)`},{transform:'translateY(100%)'}],{duration:260,easing:'cubic-bezier(.4,0,1,1)'}))}
 depth=d;sheet=now;tapped=false;from=null;pull=0;obs.takeRecords()})
obs.observe(ph,{childList:true})

addEventListener('click',e=>{
 const open=e.target.closest?.('[data-open]');if(open)wantDown=!!FRAMES[open.dataset.open].down
 if(ph.contains(e.target)){tapped=true;setTimeout(()=>tapped=false)}},true)
ph.addEventListener('scroll',e=>{const t=e.target
 if(t===body()){ph.classList.add('live');settle()}
 else if(t.dataset.keep)side[t.dataset.keep]=t.scrollLeft
 else if(t.matches('.sheet'))sheetTop=t.scrollTop},true)

let g=null
const letter=e=>{const a=q('.az'),r=a.getBoundingClientRect(),i=Math.max(0,Math.min(26,Math.floor((e.clientY-r.top-4)/17))),near=[...AZ.slice(0,i+1)].reverse().find(l=>q(`[data-let="${l}"]`))||q('.ltr').dataset.let
 jump(near);let u=q('.azb');if(!u){u=document.createElement('div');u.className='azb';u.ariaHidden='true';q('.azw').append(u)}u.textContent=near;u.style.top=Math.max(0,e.clientY-r.top-30)+'px'}
ph.addEventListener('pointerdown',e=>{
 const r=ph.getBoundingClientRect(),s=e.target.closest('.sheet')
 if(e.target.closest('.az')){g={k:'az'};ph.setPointerCapture(e.pointerId);letter(e)}
 else if(s&&e.clientY-s.getBoundingClientRect().top<44&&!e.target.closest('button'))g={k:'sheet',s,y:e.clientY}
 else if(!sheet&&depth>1&&e.clientX-r.left<24&&q('[data-a="back"]'))g={k:'edge',x:e.clientX,w:r.width}})
ph.addEventListener('pointermove',e=>{
 if(!g)return
 if(g.k==='az')return letter(e)
 if(g.k==='sheet'){pull=Math.max(0,e.clientY-g.y);if(pull>4&&!g.on){g.on=1;ph.setPointerCapture(e.pointerId)}g.s.style.transform=`translateY(${pull}px)`;return}
 const x=Math.max(0,e.clientX-g.x);if(x<6&&!g.on)return
 const b=body()
 if(!g.on){g.on=1;ph.setPointerCapture(e.pointerId);const u=trail[depth-2];if(u){g.u=lay(u.g,u.y);obs.takeRecords()}b.style.zIndex=9}
 from=x;b.style.transform=`translateX(${x}px)`;if(g.u)g.u.style.transform=`translateX(${-28*(1-x/g.w)}%)`})
const lift=()=>{
 if(!g)return;const o=g;g=null
 if(o.k==='az')return q('.azb')?.remove()
 if(o.k==='sheet'){if(pull>90)return q('.scrim').click();if(pull&&!calm.matches)o.s.animate([{transform:`translateY(${pull}px)`},{transform:'none'}],fade);o.s.style.transform='';pull=0;return}
 if(!o.on)return
 const b=body();if(o.u){o.u.style.transform='';o.u.remove();obs.takeRecords()}
 if(from>o.w*.32)return q('[data-a="back"]').click()
 if(!calm.matches)b.animate([{transform:`translateX(${from}px)`},{transform:'none'}],fade);b.style.transform=b.style.zIndex='';from=null}
ph.addEventListener('pointerup',lift);ph.addEventListener('pointercancel',lift)
ph.addEventListener('keydown',e=>{
 if(!e.target.matches?.('.az'))return
 const step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!step)return
 e.preventDefault();const have=[...ph.querySelectorAll('.ltr')].map(l=>l.dataset.let),i=have.indexOf(q('.now')?.dataset.l)
 jump(have[Math.max(0,Math.min(have.length-1,i+step))])})
settle()
}
