{
const $=s=>document.querySelector(s),ph=$('#phone'),tst=$('#toast')
let S=fresh(),tt
const top_=()=>S.stack[S.stack.length-1]
const toast=t=>{tst.textContent=t;clearTimeout(tt);tt=setTimeout(()=>tst.textContent='',3800)}
const go=(n,a)=>{S.sheet=null;S.err={};S.stack.push({n,a})}
const backTo=()=>{S.sheet=null;S.err={};if(S.stack.length>1)S.stack.pop();else S.stack=[{n:'explore'}]}
const who=n=>Object.keys(PEOPLE).find(k=>PEOPLE[k][0]===n)
const startLoan=(b,w)=>{b.loan={who:w,due:b.days};b.hand=null;b.reqs=[]}
const endLoan=b=>{const w=b.loan.who;b.hist.unshift([w,`Returned 24 December`]);if(w==='me')b.canRev=true;b.loan=null}
const need=(o)=>{S.err={};for(const [k,m] of Object.entries(o))if(!String(S.form[k]??'').trim())S.err[k]=m;return !Object.keys(S.err).length}
const A={
 back:backTo,close(){S.sheet=null;S.err={}},toast(t){S.sheet=null;toast(t)},retry(){S.mode=null},
 tab(k){S.sheet=null;S.stack=[{n:k}]},go(n,a){if(['notice','meetform','add'].includes(n)&&!a)S.form={};go(n,a);if(n==='signin')S.stack=[{n}]},
 signin(){if(!S.form.email){S.err={email:'Enter your email.'};return}S.stack=[{n:'explore'}]},
 sheet(k,...a){S.sheet={k,a};S.err={};if(['lost','loan','club','don'].includes(k))S.form={}
  if(k==='review'){const r=S.books[a[0]].rev.find(r=>r[0]==='me');S.form=r?{st:r[1],rv:r[2]}:{}}},
 book(i){if(S.glow===+i){S.glow=null;S.q=''}go('book',+i)},member(k){go('member',k)},meet(i){go('meet',i)},
 interest(i){S.sheet=S.wa?{k:'interest',a:[i]}:{k:'wanum',a:[i]}},
 savewa(i){if(!/^\+?[\d ()-]{8,}$/.test(S.form.wa||'')){S.err={wa:'Enter a full number with the country code.'};return}S.wa=true;if(i==='add')A.addbook();else if(i!=='')S.sheet={k:'interest',a:[i]};else S.sheet=null},
 ask(i){const b=S.books[i];b.reqs.push({who:'me',st:'pending'});S.seen=true;S.sheet=null;toast(`Request sent to ${nm(b.by)}.`)},
 cancel(i){const b=S.books[i];b.reqs=b.reqs.filter(r=>r.who!=='me');toast('Request cancelled.')},
 alertme(i){const b=S.books[i];b.alert=!b.alert;toast(b.alert?'We will alert you once it is back.':'Alert turned off.')},
 gotit(i){const b=S.books[i];if(borrowOf(S).length>=S.limit)return toast(`You already hold ${S.limit} books.`);startLoan(b,'me');toast(`Enjoy ${b.t}. It is due ${fl(b.loan.due)}.`)},
 refuse(i){S.books[i].hand=null;toast('We told them you do not have it yet.')},
 ret(i){S.books[i].loan.ret=true;S.sheet=null;toast(`${nm(S.books[i].by)} needs to confirm.`)},
 ext(n){S.form.ext=+n},extask(i){const b=S.books[i];b.loan.ext=b.loan.due+(S.form.ext||7);S.sheet=null;toast(`${nm(b.by)} will answer your request.`)},
 extok(i){const l=S.books[i].loan;l.due=l.ext;l.ext=null;toast('New due date saved.')},extno(i){S.books[i].loan.ext=null;toast('The due date stays the same.')},
 accept(i,w){mine_(S.books[i],w).st='accepted';S.sheet={k:'wa',a:[i,w]}},
 decline(i,w){const b=S.books[i];b.reqs=b.reqs.filter(r=>r.who!==w);toast(`${nm(w)} gets a polite no.`)},
 to(w){S.form.to=w},hand(i,w){S.books[i].hand={who:w};S.form.to=null;S.sheet=null;toast(`${nm(w)} needs to confirm.`)},
 unhand(i){S.books[i].hand=null;toast('Handover cancelled.')},
 back1(i){const b=S.books[i];endLoan(b);toast(`${b.t} is back and available.`)},
 lk(k){S.form.lk=k},lostsave(i){if(!need({ln:'Add a short note.'}))return;const b=S.books[i],l=(S.form.lk||'lost')==='lost';b.hist.unshift([b.loan.who,l?'Lost':'Returned damaged']);b.loan=null;if(l)b.lost=S.form.ln;else b.cond='Worn';S.sheet=null;toast(l?'Marked as lost.':'Marked as damaged.')},
 relist(i){S.books[i].lost=null;toast('Back on the shelf.')},
 st(n){S.form.st=+n},revsave(i){const b=S.books[i];b.rev=b.rev.filter(r=>r[0]!=='me');b.rev.unshift(['me',S.form.st,S.form.rv||'']);b.canRev=false;S.sheet=null;toast('Review posted.')},
 rmrev(i,k='me'){const b=S.books[i];b.rev=b.rev.filter(r=>r[0]!==k);if(k==='me')b.canRev=true;toast('Review removed.')},
 donate(i){S.books[i].offered=true;S.sheet=null;toast('Offer sent to the club.')},
 remove(i){S.books[i].gone=true;S.glow=null;S.q='';backTo();toast('Removed from the shelf.')},
 rsvp(i){const m=S.meets.find(m=>m.id==i),g=m.go.includes('me');m.go=g?m.go.filter(k=>k!=='me'):[...m.go,'me'];toast(g?'You are no longer going.':'You are going.')},
 meetedit(i){const m=S.meets.find(m=>m.id==i),d=dt(m.d),p=n=>String(n).padStart(2,'0'),[,h,mi,ap]=m.time.match(/(\d+):(\d+) (\w)/);S.form={mt:m.t,mp:m.p,mn:m.note,md:`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`,mh:p(+h%12+(ap==='p'?12:0))+':'+mi};go('meetform',i)},
 savemeet(i){if(!need({mt:'Give it a title.',mp:'Say where to meet.',md:'Pick a date.',mh:'Pick a time.'}))return;const f=S.form,[y,mo,d]=f.md.split('-').map(Number),n=Math.round((new Date(y,mo-1,d)-T0)/DAY);if(n<0){S.err={md:'Pick a day from today on.'};return}
  const [h,mi]=f.mh.split(':'),o={t:f.mt,p:f.mp,note:f.mn||'',d:n,time:`${+h%12||12}:${mi} ${h<12?'am':'pm'}`};if(i)Object.assign(S.meets.find(m=>m.id==i),o);else S.meets.push({id:Date.now(),host:'me',go:['me'],...o});S.meets.sort((a,b)=>a.d-b.d);backTo();toast(i?'Saved. Guests get an alert.':'Your meetup is on Explore.')},
 meetrm(i){S.meets=S.meets.filter(m=>m.id!=i);S.stack=[{n:'explore'}];S.sheet=null;toast('Meetup cancelled. Guests get an alert.')},
 savenotice(){if(!need({no:'Write a message first.'}))return;S.notice={t:S.form.no,who:'Nadia',when:'24 December'};backTo();toast('Notice posted.')},rmnotice(){S.notice=null;backTo()},
 alert(n){const a=S.alerts[n];a[4]=0;if(a[3][0]==='m')go('meet',a[3].slice(1));else go('book',S.books.find(b=>b.t===a[3]).id)},
 join(i,y){const [p]=S.joins.splice(i,1);toast(y==='1'?`${p.n} is in.`:`${p.n} was declined.`)},
 pick(i){S.glow=+i;const b=S.books[i];S.q=b.t;S.flt={av:false,g:null,l:null};if(b.by==='me')S.exp=true},
 clearq(){S.q='';S.glow=null},expand(){S.exp=!S.exp},fav(){S.flt.av=!S.flt.av},fg(v){S.flt.g=v===''?null:+v;S.sheet=null},fl(v){S.flt.l=v||null;S.sheet=null},clearf(){S.flt={av:false,g:null,l:null}},
 addbook(){if(!S.wa){S.sheet={k:'wanum',a:['add']};return}S.form={};go('add',1)},addclub(){S.form={club:true};go('add',1)},
 add2(){if(!need({t:'Enter the title.',au:'Enter the author.'}))return;if(S.form.edit==null||S.form.cv==null)S.form.cv=CANDS(S.form.t).length?0:-1;go('add',2)},
 cv(i){S.form.cv=+i},tone(n){S.form.cv=-1;S.form.tone=+n},cond(c){S.form.cond=c},
 editbook(i){const b=S.books[i];S.form={edit:+i,t:b.t,au:b.au,g:GEN[b.g],lang:b.lang,cond:b.cond,days:b.days,cv:0};go('add',1)},
 addsave(){const f=S.form,g=GEN.indexOf(f.g);S.err={};if(g<0)S.err.g='Pick a genre.';const d=+(f.days??14);if(!(d>=1&&d<=90))S.err.days='Use 1 to 90 days.';if(Object.keys(S.err).length)return
  const o={t:f.t,au:f.au,g,lang:f.lang||'English',cond:f.cond||'Good',days:d,art:f.cv>=0?CANDS(f.t)[f.cv]:null,tone:f.tone||0}
  if(f.edit!=null){Object.assign(S.books[f.edit],o);S.stack=[{n:'library'},{n:'book',a:f.edit}];toast('Saved.');return}
  const b={id:S.books.length,by:f.club?who(f.keeper||'Mira Santos'):'me',club:!!f.club,reqs:[],hist:[],rev:[],...o};S.books.push(b);S.flt={av:false,g:null,l:null};S.stack=[{n:'library'}];S.exp=!f.club;S.q='';S.glow=b.id;toast(f.club?`${b.t} is on ${loc(S,b)}.`:`${b.t} is on your shelf.`);setTimeout(()=>{if(S.glow===b.id&&!S.q){S.glow=null;draw()}},3500)},
 mtab(k){S.mtab=k},adclose(i){if(!need({why:'Say why you are closing it.'}))return;endLoan(S.books[i]);S.sheet=null;toast('Loan closed. Both people get an alert.')},
 trstart(i){const b=S.books[i],opts=['mira','theo','ana','leo','june','omar'].filter(k=>k!==b.by);b.tr={from:b.by,to:S.form.nk?who(S.form.nk):opts[0],ok:[]};S.sheet=null;toast('Both keepers get an alert.')},
 trcancel(i){S.books[i].tr=null;S.sheet=null;toast('The keeper stays the same.')},trforce(i){if(!need({why:'Add a reason first.'}))return;const b=S.books[i];b.by=b.tr.to;b.tr=null;b.reqs=[];S.sheet=null;toast(`${nm(b.by)} is now the keeper.`)},
 trok(i){const b=S.books[i];b.tr.ok.push('me');if(b.tr.ok.length>1){b.by=b.tr.to;b.reqs=[];b.tr=null;toast(b.by==='me'?`You now keep ${b.t}.`:`${nm(b.by)} is now the keeper.`)}else toast('Confirmed. Waiting for the other keeper.')},
 donok(i){const [d]=S.dons.splice(i,1),b=S.books.find(b=>b.t===d.t);b.club=true;const k=S.form.nk?who(S.form.nk):b.by;if(k!==b.by)b.tr={from:b.by,to:k,ok:[]};S.sheet=null;toast(`${b.t} now belongs to the club.`)},donno(i){S.dons.splice(i,1);toast('Offer declined.')},
 role(k){const m=S.mem.find(m=>m.k===k);m.role=m.role==='Admin'?'Member':'Admin';S.sheet=null;toast(`${nm(k)} is now ${m.role==='Admin'?'an admin':'a member'}.`)},pause(k){const m=S.mem.find(m=>m.k===k);m.st=m.st==='Paused'?'Approved':'Paused';S.sheet=null;toast(m.st==='Paused'?`${nm(k)} is paused.`:`${nm(k)} is back.`)},
 lim(n){S.limit=Math.max(1,Math.min(10,S.limit+ +n))},push(k){S.push[k]=!S.push[k]},saveprof(){backTo();toast('Profile saved.')},
 copy(){navigator.clipboard?.writeText('+1 202 555 0117').then(()=>toast('Number copied.'),()=>toast('Select the number to copy it.'))}
}
const other=()=>{const o=[];for(const b of S.books){if(b.gone)continue;const r=mine_(b),L=nm(b.by)
 if(b.hand&&b.by==='me')o.push([`${nm(b.hand.who)} confirms ${b.t}`,()=>{startLoan(b,b.hand.who);toast(`The loan started. Due ${fd(b.loan.due)}.`)}])
 if(b.loan?.who==='me'&&b.loan.ret)o.push([`${L} confirms ${b.t} is back`,()=>{endLoan(b);S.stack=[{n:'library'},{n:'book',a:b.id}];S.form={};S.sheet={k:'review',a:[b.id]}}])
 if(b.loan?.who==='me'&&b.loan.ext)o.push([`${L} gives you longer`,()=>{b.loan.due=b.loan.ext;b.loan.ext=null;toast(`${b.t} is now due ${fd(b.loan.due)}.`)}])
 if(r?.st==='pending'&&!b.loan)o.push([`${L} accepts ${b.t}`,()=>{r.st='accepted';toast(`${L} said yes to ${b.t}.`)}])
 if(r?.st==='accepted'&&!b.hand)o.push([`${L} hands you ${b.t}`,()=>{if(held(S,'me')>=S.limit)return toast(`You hold ${S.limit} books, so ${L} cannot hand it over.`);b.hand={who:'me'};S.sheet=null;S.stack=[{n:'explore'}]}])
 if(b.loan&&b.by==='me'&&!b.loan.ret){o.push([`${nm(b.loan.who)} returns ${b.t}`,()=>{b.loan.ret=true;S.sheet=null;S.stack=[{n:'explore'}]}]);if(!b.loan.ext)o.push([`${nm(b.loan.who)} asks for longer`,()=>{b.loan.ext=b.loan.due+7;S.sheet=null;S.stack=[{n:'explore'}]}])}}
 return o.slice(0,6)}
let ops=[],last=''
const pos={}
const draw=()=>{const b=ph.querySelector('.body');if(b&&last)pos[last]=b.scrollTop
 const r=top_(),k=S.stack.length+r.n+(r.a??''),f=document.activeElement,fa=ph.contains(f)?(f.id?'#'+f.id:f.dataset.a?`[data-a="${CSS.escape(f.dataset.a)}"]`:''):''
 let c=null;try{c=f.selectionStart}catch{}
 const had=ph.dataset.sheet;ph.innerHTML=screen(S);ph.dataset.sheet=S.sheet?S.sheet.k:''
 ph.querySelector('.body').scrollTop=k===last||TAB[r.n]||pos.pop?pos[k]||0:0;pos.pop=false;last=k
 if(S.sheet&&had!==S.sheet.k){const d=ph.querySelector('.sheet');d.tabIndex=-1;d.focus({preventScroll:true})}else if(fa){const n=ph.querySelector(fa);n?.focus({preventScroll:true});if(c!=null)try{n.setSelectionRange(c,c)}catch{}}
 const e=ph.querySelector('[aria-invalid]');if(e)e.focus()
 ops=other();$('#other').innerHTML=ops.map((o,i)=>`<button type="button" class="ob" data-o="${i}">${esc(o[0])}</button>`).join('')||'<p>Nobody has anything to answer right now.</p>'
 document.querySelectorAll('[data-role]').forEach(b=>b.setAttribute('aria-pressed',String(S.admin===(b.dataset.role==='admin'))))}
const run=s=>{if(!s)return;const [n,...a]=n_(s);if(n==='back')pos.pop=true;A[n](...a);draw()}
const n_=s=>s.startsWith('toast:')?['toast',s.slice(6)]:s.split(':')
ph.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)run(b.dataset.a)})
ph.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.sheet)run('close')})
ph.addEventListener('input',e=>{const t=e.target;if(t.matches('[data-q]')){S.q=t.value;const g=S.glow!==null;S.glow=null;if(g||!t.value||!ph.querySelector('.srch .x'))draw();else ph.querySelector('[data-drop]').innerHTML=dropH(S)}else if(t.dataset.f&&t.type!=='password')S.form[t.dataset.f]=t.value})
const jump=l=>{const b=ph.querySelector('.body'),t=ph.querySelector(`[data-let="${CSS.escape(l)}"]`);if(!t)return;b.scrollTop+=t.getBoundingClientRect().top-b.getBoundingClientRect().top-ph.querySelector('.stick').offsetHeight-8}
let drag=false
ph.addEventListener('pointerdown',e=>{const l=e.target.closest('[data-l]');if(l){drag=true;jump(l.dataset.l)}})
ph.addEventListener('pointermove',e=>{if(!drag)return;const l=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-l]');if(l)jump(l.dataset.l)})
for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>drag=false)
ph.addEventListener('click',e=>{const l=e.target.closest('[data-l]');if(l)jump(l.dataset.l)})
const FLOWS={borrow(){S.stack=[{n:'library'}]},lend(){S.stack=[{n:'library'},{n:'book',a:S.books.find(b=>b.t==='Educated').id}]},add(){S.stack=[{n:'library'}];A.addbook()},meet(){S.stack=[{n:'explore'}];A.go('meetform')},join(){S.stack=[{n:'signin'}]}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-o],[data-role],[data-flow],[data-open],#reset');if(!t)return
 if(t.dataset.o){ops[t.dataset.o][1]()}else if(t.dataset.role){S.admin=t.dataset.role==='admin';S.sheet=null;S.stack=[{n:'explore'}]}else if(t.dataset.flow){S.sheet=null;S.glow=null;S.q='';FLOWS[t.dataset.flow]()}else if(t.dataset.open){S=mk(FR[t.dataset.open]);S.pre='';ph.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}else S=fresh()
 last='';draw()})

const id=t=>S0.books.find(b=>b.t===t).id,S0=fresh()
const B=(s,t)=>s.books[id(t)]
const F=(title,n,a,fn,o={})=>({title,n,a,fn,...o})
const bk=(title,t,fn)=>F(title,'book',id(t),fn)
const st=(title,n,a,k,ar,fn)=>F(title,n,a,s=>{fn?.(s);s.sheet={k,a:ar}},{fix:1})
const ad=f=>s=>{s.admin=true;f?.(s)}
const FORM={t:'Tomorrow, and Tomorrow, and Tomorrow',au:'Gabrielle Zevin',cv:0}
const GROUPS=[['Joining',[F('Sign in','signin'),F('Create an account','signup'),F('Reset password','reset'),F('Your profile','setup'),F('Waiting for approval','waiting'),F('Not approved','rejected'),F('Paused','suspended')]],
['Explore',[F('Explore, member','explore'),F('Explore, admin','explore',null,ad()),F('Nothing going on','explore',null,s=>{s.books=s.books.map(b=>({...b,reqs:[],tr:null,loan:null}));s.meets=[];s.notice=null;s.alerts=[]}),F('Needs you, full list','needs',null,s=>{B(s,'Kindred').loan.ext=13;B(s,'Wild').loan={who:'june',due:4,ret:true};B(s,'Circe').hand={who:'me'};B(s,'Circe').reqs=[{who:'me',st:'accepted'}]}),F('Alerts','alerts'),F('Meetup, going','meet',1),F('Meetup, invited','meet',2),F('Meetup, yours','meet',2,s=>{s.meets[1].host='me';s.meets[1].go.unshift('me')}),F('Host a meetup','meetform',null,s=>{s.form={mt:'Quiet reading morning'};s.err={mp:'Say where to meet.'}}),st('Cancel a meetup','meet',2,'meetcancel',[2],s=>{s.meets[1].host='me';s.meets[1].go.unshift('me')}),F('Post a notice, admin','notice',null,ad(s=>s.form={no:'The shelf swap moves to Rosewood Cafe.'}))]],
['Library',[F('Library','library'),F('Library, expanded','library',null,s=>{s.exp=true}),F('Searching, with a typo','library',null,s=>{s.q='lion kng'},{fix:1}),F('Search glow','library',null,s=>{s.glow=id('Circe');s.q='Circe';s.only=1},{from:'C'}),F('No result','library',null,s=>{s.q='zzgarden'},{fix:1}),F('Filter on','library',null,s=>{s.flt.g=1}),st('Genre filter','library',null,'genre',[]),F('First member, empty','library',null,s=>{s.books.forEach(b=>b.gone=true)})]],
['Adding a book',[F('Step 1, title','add',1,s=>{s.form={t:FORM.t};s.err={au:'Enter the author.'}}),F('Step 2, covers found','add',2,s=>{s.form={...FORM}}),F('Step 2, no cover','add',2,s=>{s.form={...FORM,cv:-1,noc:1}}),F('Step 3, details','add',3,s=>{s.form={...FORM,g:'Fiction'}}),F('PTS book, admin','add',3,ad(s=>{s.form={...FORM,g:'Fiction',club:true}}))]],
['Book page',[bk('Available','Circe'),bk('You asked','Rebecca'),bk('Accepted','Circe',s=>B(s,'Circe').reqs=[{who:'me',st:'accepted'}]),bk('Confirm the handover','Circe',s=>{B(s,'Circe').hand={who:'me'}}),bk('On loan to someone','Americanah'),bk('You are borrowing it','Pachinko'),bk('Returned, ready to review','Beloved',s=>B(s,'Beloved').canRev=true),bk('Yours, with requests','Educated',s=>B(s,'Educated').reqs[1].st='accepted'),bk('Yours, on loan','Kindred'),bk('Yours, waiting for handover','Normal People',s=>B(s,'Normal People').hand={who:'omar'}),bk('PTS book you keep','Piranesi'),bk('Lost','Kindred',s=>{B(s,'Kindred').loan=null;B(s,'Kindred').lost='Left on a train.'})]],
['Sheets',[st('Ask to borrow, first time','book',id('Circe'),'interest',[id('Circe')],s=>s.seen=false),st('Add WhatsApp number','book',id('Circe'),'wanum',[id('Circe')],s=>s.wa=false),st('Message on WhatsApp','book',id('Educated'),'wa',[id('Educated'),'sam']),st('Hand over','book',id('Normal People'),'hand',[id('Normal People')]),st('Hand over, limit reached','book',id('Normal People'),'hand',[id('Normal People')],s=>{['Emma','Quiet'].forEach(t=>B(s,t).loan={who:'omar',due:6})}),st('I returned it','book',id('Dune'),'returned',[id('Dune')]),st('Ask for longer','book',id('Dune'),'extend',[id('Dune')]),st('Lost or damaged','book',id('Kindred'),'lost',[id('Kindred')]),st('Review','book',id('Beloved'),'review',[id('Beloved')],s=>s.form={st:4}),st('Book options','book',id('Wild'),'bookopt',[id('Wild')]),st('Donate','book',id('Wild'),'donate',[id('Wild')]),st('Remove','book',id('Wild'),'remove',[id('Wild')])]],
['Profile',[F('Profile','profile'),F('Edit profile','edit'),F('Alert settings','settings'),F('Delete, blocked','del'),F('Delete account','del',null,s=>s.books.forEach(b=>{if(b.by==='me')b.club=false;b.loan=null})),F('Another member','member','mira')]],
['Admin',[F('Profile, admin','profile',null,ad()),F('Members','members',null,ad(s=>s.mem[4].st='Paused')),st('Member options','members',null,'mem',['theo'],ad()),F('Borrow limit','limit',null,ad()),F('Manage loans','manage',null,ad(s=>B(s,'The Hobbit').loan.due=-4)),st('Close a stuck loan','manage',null,'loan',[id('The Hobbit')],ad(s=>B(s,'The Hobbit').loan.due=-4)),F('PTS books','manage',null,ad(s=>s.mtab='club')),st('Change keeper','manage',null,'club',[id('Animal Farm')],ad(s=>s.mtab='club')),st('Keeper change waiting','manage',null,'club',[id('Atomic Habits')],ad(s=>s.mtab='club')),F('Donations','manage',null,ad(s=>s.mtab='dons')),st('Accept a donation','manage',null,'don',[0],ad(s=>s.mtab='dons'))]],
['Loading, offline and large text',[F('Library loading','library',null,s=>s.mode='loading'),F('Explore loading','explore',null,s=>s.mode='loading'),F('Library offline','library',null,s=>s.mode='offline'),F('Explore offline','explore',null,s=>s.mode='offline'),F('Explore, large text','explore',null,null,{k:1.35}),F('Book page, large text','book',id('All the Light We Cannot See'),null,{k:1.35}),F('Library, large text','library',null,null,{k:1.35})]]]
const FR=GROUPS.flatMap(g=>g[1])
const mk=f=>{const s=fresh();f.fn?.(s);s.stack=[{n:TAB[f.n]?f.n:'explore'},{n:f.n,a:f.a}];if(TAB[f.n]||['signin','waiting','rejected','suspended'].includes(f.n))s.stack.shift();return s}
let n=0;const slug=t=>t.toLowerCase().replace(/[^a-z]+/g,'-')
$('#links').innerHTML=GROUPS.map(([t])=>`<a href="#${slug(t)}">${t}</a>`).join('')
$('#groups').innerHTML=GROUPS.map(([t,fs])=>`<section class="grp" id="${slug(t)}"><h3>${t}</h3><div class="frs">${fs.map(f=>{const i=n++,s=mk(f);s.pre='f'+i;return `<div class="fr ${f.fix?'fix':''}" data-i="${i}"><button type="button" data-open="${i}">${f.title}</button><div class="z" inert><div class="ph" style="--k:${f.k||1}">${screen(s)}</div></div></div>`}).join('')}</div></section>`).join('')
document.querySelectorAll('.fr').forEach(e=>{const f=FR[e.dataset.i];if(f.from){e.querySelector('.mine').remove();e.querySelectorAll('[data-let]').forEach(x=>{if(x.dataset.let<'B'||x.dataset.let>'D')x.remove()})}})
const h=self.claude?.hot
h?.snapshot?.(()=>({S}))
const start=d=>{if(d?.S?.books)S=d.S;draw()}
if(h?.ready)h.ready(start);else start(h?.data)
self.__t={get S(){return S},run,FR}
}
