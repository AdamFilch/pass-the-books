const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const GEN=['Fiction','Fantasy and Sci-Fi','Mystery and Thriller','Romance','Biography','History','Self-Help','Business','Children and Young Adult','Comics','Religion','Other']
const PEOPLE={me:['Nadia Rahman','nadia','#F1DFB4'],mira:['Mira Santos','mira','#F3D3C6'],theo:['Theo Lang','theo','#CFE0D7'],ana:['Ana Duarte','ana','#D3DCE8'],sam:['Sam Okoro','sam','#E9D5E4'],leo:['Leo Park','leo','#DDE6C8'],june:['June Abara','june','#F3D3C6'],omar:['Omar Haddad','omar','#CFE0D7']}
const RAW=`The Alchemist|Paulo Coelho|0|mira||dune,0,1
All the Light We Cannot See|Anthony Doerr|0|theo||beam,1,0
Americanah|Chimamanda Ngozi Adichie|0|ana|sam 9|sun,2,2
Animal Farm|George Orwell|0|pts leo||house,2,0
Anxious People|Fredrik Backman|0|june||city,3,1
Atomic Habits|James Clear|6|pts ana||ball,15,0
Becoming|Michelle Obama|4|omar|june 5|pair,10,1
Beloved|Toni Morrison|0|mira||drop,5,2
The Book Thief|Markus Zusak|5|theo||band,6,1
Brave New World|Aldous Huxley|1|pts sam||eye,7,0
Circe|Madeline Miller|1|mira||sea,8,2
Cloud Atlas|David Mitchell|1|leo|ana 12|bird,10,0
The Color Purple|Alice Walker|0|june||leaf,9,1
Convenience Store Woman|Sayaka Murata|0|ana||city,7,0
Deep Work|Cal Newport|7|omar||ring,6,0
Dune|Frank Herbert|1|theo|me 1|dune,12,0
Emma|Jane Austen|3|pts mira||leaf,3,2
Exhalation|Ted Chiang|1|sam||ring,8,1
Factfulness|Hans Rosling|5|leo||band,0,0
Frankenstein|Mary Shelley|1|june|theo 7|beam,11,2
Gone Girl|Gillian Flynn|2|ana||eye,2,0
The Great Gatsby|F. Scott Fitzgerald|0|pts leo||star,1,2
Half of a Yellow Sun|Chimamanda Ngozi Adichie|5|mira||sun,0,1
The Hobbit|J. R. R. Tolkien|1|sam|omar 3|peak,11,1
Homegoing|Yaa Gyasi|0|theo||drop,13,1
In Cold Blood|Truman Capote|2|omar||house,6,0
Jane Eyre|Charlotte Bronte|3|june||arch,5,2
Klara and the Sun|Kazuo Ishiguro|1|pts ana||sun,13,0
The Lion King|Disney Press|8|leo||sun,12,3
Little Women|Louisa May Alcott|8|mira||house,3,2
Matilda|Roald Dahl|8|sam||step,10,0
The Midnight Library|Matt Haig|0|ana|leo 10|star,8,1
Never Let Me Go|Kazuo Ishiguro|1|omar||pair,7,2
1984|George Orwell|1|theo||eye,15,0
Pachinko|Min Jin Lee|5|ana|me 9|ball,2,0
Persepolis|Marjane Satrapi|9|june||tent,15,3
Quiet|Susan Cain|6|leo||pair,4,1
Rebecca|Daphne du Maurier|2|mira||arch,3,1
Sapiens|Yuval Noah Harari|5|pts sam||step,14,0
The Secret History|Donna Tartt|2|theo||arch,11,2
Things Fall Apart|Chinua Achebe|0|omar||drop,12,0
Ulysses|James Joyce|0|june||sea,7,2
The Vegetarian|Han Kang|0|ana||leaf,13,0
War and Peace|Leo Tolstoy|5|pts mira||star,5,2
Yellowface|R. F. Kuang|2|sam||eye,0,3
Zorba the Greek|Nikos Kazantzakis|0|leo||sea,10,1
Educated|Tara Westover|4|me||peak,10,1
Kindred|Octavia E. Butler|1|me|leo 6|step,9,0
Piranesi|Susanna Clarke|1|pts me||arch,4,2
Normal People|Sally Rooney|3|me||pair,13,1
The Night Circus|Erin Morgenstern|1|me||tent,6,2
Wild|Cheryl Strayed|4|me||peak,3,0
Beartown|Fredrik Backman|0|me||house,8,1
The Overstory|Richard Powers|0|me||leaf,11,2`
const LANG={Persepolis:'French',Sapiens:'Spanish'}
const FREE=3
const PAL=[['#E9B94E','#B4472E','#F8E6B8','#4A1B10'],['#1E3A5C','#E8B65A','#7FA6C4','#FFFFFF'],['#AE382D','#F3DFC0','#7A1F1A','#FFF6E6'],['#F1D5C8','#B65A41','#E39E7E','#3B1A10'],['#F3EBDC','#C9903B','#1F4E3D','#22211D'],['#6B1D2C','#D4626A','#F0B9A8','#FFFFFF'],['#2B3033','#D9A441','#8B989D','#FFFFFF'],['#CFE3DC','#1F6F64','#E8A98A','#123A34'],['#16263A','#E08A4B','#4C6C8C','#FFFFFF'],['#4F3A78','#F0A6A0','#8C73BC','#FFFFFF'],['#D5E4EC','#3F7C9E','#F2C46D','#17384A'],['#214F3C','#E7C66B','#6FA386','#FFFFFF'],['#D88C4A','#7A3B1E','#F5D7A6','#2B1509'],['#E9958F','#8E2F2A','#FBE3D4','#3F0F12'],['#97A052','#2F3A17','#EDE6B6','#1D240C'],['#F7F5EF','#1C1C1E','#C86B4A','#1C1C1E']]
const CLOTH=['#1F4E3D','#8A4A33','#34526A','#5B4A7A']
const a_='fill="var(--a)"',b_='fill="var(--b)"',g_='fill="var(--bg)"'
const ART={
 dune:`<circle cx="73" cy="70" r="10" ${b_}/><path d="M0 108c20-20 42-22 62-8s28 8 38 0v50H0z" ${a_}/><path d="M0 131c26-16 48-14 68-4s22 6 32 2v21H0z" ${b_}/>`,
 beam:`<g ${a_}><path d="M50 146 0 70v36zM50 146 14 58h20zM50 146 66 58h20zM50 146l50-76v36z"/></g><circle cx="50" cy="150" r="17" ${b_}/>`,
 sun:`<circle cx="50" cy="150" r="58" ${b_}/><circle cx="50" cy="150" r="40" ${a_}/><circle cx="50" cy="150" r="21" ${b_}/>`,
 house:`<path d="M12 150v-46l38-30 38 30v46z" ${a_}/><g ${b_}><path d="M42 150v-26h16v26z"/><path d="M24 110h12v12H24zM64 110h12v12H64z"/></g>`,
 city:`<g ${a_}><path d="M6 150V94h24v56zM36 150V72h24v78zM66 150v-42h28v42z"/></g><g ${b_}><path d="M12 102h5v7h-5zM21 102h4v7h-4zM42 80h5v8h-5zM50 80h5v8h-5zM42 96h5v8h-5zM50 112h5v8h-5zM72 116h6v7h-6zM83 116h5v7h-5zM12 122h5v7h-5zM83 131h5v7h-5z"/></g>`,
 ball:`<g ${a_}>${[0,1,2,3].flatMap(y=>[0,1,2,3].map(x=>(x*3+y*5)%7===2?'':`<circle cx="${17+x*22}" cy="${70+y*22}" r="7.500"/>`)).join('')}</g><g ${b_}>${[0,1,2,3].flatMap(y=>[0,1,2,3].map(x=>(x*3+y*5)%7===2?`<circle cx="${17+x*22}" cy="${70+y*22}" r="7.500"/>`:'')).join('')}</g>`,
 pair:`<circle cx="36" cy="108" r="27" ${a_}/><circle cx="66" cy="108" r="27" ${b_}/><path d="M51 85.500a27 27 0 0 1 0 45 27 27 0 0 1 0-45z" ${g_}/>`,
 drop:`<path d="M50 60c22 28 32 42 32 56a32 32 0 0 1-64 0c0-14 10-28 32-56z" ${a_}/><path d="M50 98c10 13 15 19 15 27a15 15 0 0 1-30 0c0-8 5-14 15-27z" ${b_}/>`,
 band:`<g ${a_}><path d="M10 72h11v78H10zM43 64h11v86H43zM76 78h11v72H76z"/></g><g ${b_}><path d="M26.500 88h11v62h-11zM59.500 96h11v54h-11z"/></g>`,
 eye:`<path d="M6 106q44-46 88 0-44 46-88 0z" ${a_}/><circle cx="50" cy="106" r="17" ${b_}/><circle cx="50" cy="106" r="7" ${g_}/>`,
 sea:`<circle cx="50" cy="88" r="20" ${a_}/><path d="M0 100q12.500-9 25 0t25 0 25 0 25 0v50H0z" ${b_}/><path d="M0 116q12.500-9 25 0t25 0 25 0 25 0v34H0z" ${g_}/><path d="M0 131q12.500-9 25 0t25 0 25 0 25 0v19H0z" ${b_}/>`,
 bird:`<circle cx="70" cy="108" r="24" ${b_}/><g fill="none" stroke="var(--a)" stroke-width="4" stroke-linecap="round"><path d="M12 92q9-10 16 0 7-10 16 0"/><path d="M38 116q9-10 16 0 7-10 16 0"/><path d="M14 134q7-8 13 0 6-8 13 0"/></g>`,
 leaf:`<path d="M50 152V66" stroke="var(--a)" stroke-width="3"/><g ${a_}><path d="M50 84c-4-16-18-18-28-16 2 12 14 20 28 16zM50 112c-4-16-18-18-28-16 2 12 14 20 28 16zM50 140c-4-16-18-18-28-16 2 12 14 20 28 16z"/></g><g ${b_}><path d="M50 98c4-16 18-18 28-16-2 12-14 20-28 16zM50 126c4-16 18-18 28-16-2 12-14 20-28 16z"/></g>`,
 ring:`<g fill="none" stroke="var(--a)" stroke-width="5"><circle cx="50" cy="106" r="38"/><circle cx="50" cy="106" r="26"/></g><circle cx="50" cy="106" r="13" ${b_}/>`,
 star:`<path d="M66 66a32 32 0 1 0 17 54 27 27 0 0 1-17-54z" ${a_}/><g ${b_}><circle cx="78" cy="78" r="3"/><circle cx="88" cy="98" r="2"/><circle cx="18" cy="70" r="2.500"/><circle cx="14" cy="132" r="2"/><circle cx="74" cy="138" r="2.500"/></g>`,
 peak:`<circle cx="76" cy="72" r="9" ${b_}/><path d="M-8 150 34 76l22 38 14-21 38 57z" ${a_}/><path d="m34 76 12.500 21.500-8-3-6 6-8-4.500z" ${b_}/>`,
 arch:`<path d="M14 150v-48a36 36 0 0 1 72 0v48z" ${a_}/><path d="M27 150v-48a23 23 0 0 1 46 0v48z" ${b_}/><path d="M40 150v-48a10 10 0 0 1 20 0v48z" ${g_}/>`,
 step:`<path d="M0 150v-18h20v-16h20v-16h20V84h20V68h20v82z" ${a_}/><circle cx="28" cy="86" r="10" ${b_}/>`,
 tent:`<path d="M50 70 96 112v38H4v-38z" ${a_}/><g ${b_}><path d="M50 70 65 112v38H35v-38zM50 70l46 42v38H82v-38zM50 70 4 112v38h14v-38z"/></g><path d="M49 71V57l13 5-11 5v4z" ${a_}/>`
}
const T0=new Date(2026,11,24),DAY=864e5
const dt=n=>new Date(T0.getFullYear(),T0.getMonth(),T0.getDate()+n)
const MON=['January','February','March','April','May','June','July','August','September','October','November','December']
const WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const fd=n=>{const d=dt(n);return d.getDate()+' '+MON[d.getMonth()].slice(0,3)}
const fm=n=>{const d=dt(n);return d.getDate()+' '+MON[d.getMonth()]}
const fl=n=>WD[dt(n).getDay()]+' '+fm(n)
const key=t=>t.replace(/^(the|an?) /i,'').toLowerCase()
const letOf=t=>{const c=key(t)[0].toUpperCase();return /[A-Z]/.test(c)?c:'#'}
const SHELVED=-87,SLOTS=[-86,-68,-50,-32]
const SAID=[[5,'Read it in three evenings. Hard to put down.'],[4,'Slow start, lovely ending.'],[5,'I keep thinking about the last chapter.'],[3,'Good writing, but not quite for me.'],[4,'Perfect for a long train ride.'],[5,'Lend it to someone you like.'],[4,'']]
const PAST={
 Circe:[['ana',-82,-68,4,'Slow start, lovely ending.'],['theo',-52,-40,5,'Read it in three evenings. The island chapters are the best part.']],
 Beloved:[['june',-66,-53,5,'I keep thinking about the last chapter.'],['me',-30,-17]],
 Quiet:[['me',-64,-52,4,'Made me feel better about leaving parties early.'],['theo',-31,-20]],
 Wild:[],Emma:[],'Normal People':[['mira',-47,-35,5,'Lend it to someone you like.']],
 Kindred:[['sam',-84,-71,5,'Hard to put down.'],['ana',-49,-36],['theo',-30,-18,4,'Stayed with me for days.']],
 Educated:[['omar',-67,-55,4,'Perfect for a long train ride.'],['mira',-29,-16]]
}
const mkBooks=()=>{
 const load=SLOTS.map(()=>({})),pool=['mira','theo','ana','sam','leo','june','omar']
 for(const rows of Object.values(PAST))for(const [w,o,b] of rows)SLOTS.forEach((s,i)=>{if(o<s+18&&b>=s)load[i][w]=(load[i][w]||0)+1})
 return RAW.split('\n').map((l,i)=>{
  const [t,au,g,own,loan,look]=l.split('|'),club=own.startsWith('pts'),by=club?own.split(' ')[1]:own,[sc,p,ty]=look.split(',')
  const b={id:i,t,au,g:+g,lang:LANG[t]||'English',days:14,by,club,art:[sc,+p,+ty],reqs:[],hist:[],rev:[]}
  const add=(who,out,back,n,say)=>{b.hist.push({who,out,back});if(n)b.rev.unshift([who,n,say])}
  if(PAST[t])PAST[t].forEach(r=>add(...r))
  else SLOTS.forEach((s,j)=>{
   if((i*7+j*3)%10>3)return
   const who=pool.map((_,k)=>pool[(i+j*3+k)%7]).find(w=>w!==by&&(load[j][w]||0)<3)
   if(!who)return
   load[j][who]=(load[j][who]||0)+1
   const out=s+i%4,say=(i+j)%3?SAID[(i*3+j)%7]:[]
   add(who,out,out+8+(i*3+j)%6,...say)})
  if(loan){const [w,d]=loan.split(' ');b.loan={who:w,due:+d,out:+d-14}}
  return b})
}
const CLUBS={K7M4TQ:{n:'Pass The Story',s:'PTS',code:'K7M4TQ'},H3WXPA:{n:'Riverside Readers',s:'RR',code:'H3WXPA'}}
const fresh=()=>{const books=mkBooks(),B=t=>books.find(b=>b.t===t)
 B('Educated').reqs=[{who:'sam',st:'pending'},{who:'june',st:'pending'}]
 B('Normal People').reqs=[{who:'omar',st:'accepted'}]
 B('Rebecca').reqs=[{who:'me',st:'pending'}]
 B('Atomic Habits').tr={from:'ana',to:'me',ok:['ana']}
 return {books,club:{...CLUBS.K7M4TQ},boss:'omar',skip:{},wa:true,seen:true,glow:null,flt:{av:false,g:null,l:null},mtab:'loans',wtab:'bor',limit:3,sub:false,push:{all:true,due:true,req:true,meet:true},
  meets:[{id:1,t:'January shelf swap',d:16,time:'3:00 pm',p:'Rosewood Cafe',note:'Bring one book you loved and take one home.',host:'mira',go:['mira','theo','ana','sam','june','omar','leo','me']},{id:2,t:'Quiet reading morning',d:24,time:'9:30 am',p:'Riverside Park, east gate',note:'Bring a blanket. We read for an hour, then get coffee.',host:'theo',go:['theo','ana','leo','june','omar']}],
  notice:{t:'The January shelf swap is on. Bring one book you loved and take one home.',who:'Adam',when:'22 December'},
  joins:[{n:'Priya Nair',u:'priya',w:'Signed up today'},{n:'Ben Carter',u:'benc',w:'Signed up yesterday'}],
  dons:[{t:'Matilda',who:'sam'}],mem:Object.keys(PEOPLE).filter(k=>k!=='me').map(k=>({k,role:['omar','june'].includes(k)?'Admin':'Member',st:'Approved'})),
  alerts:[['due','Dune is due tomorrow','Return it to Theo','Dune',1],['ask','Sam wants to borrow Educated','Answer by 29 December','Educated',1],['shelf','Take over Atomic Habits from Ana','Confirm once you have it','Atomic Habits',1],['meet','January shelf swap moved to 3:00 pm','Rosewood Cafe','m1',0],['ok','Leo has Kindred','Due 30 December','Kindred',0],['shelf','The Lion King is back','You asked to be told','The Lion King',0]]}}
const CANDS=t=>{const s=(t||'').trim();if(s.length<3||/^(my|the club|xx)/i.test(s))return [];const h=[...s.toLowerCase()].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7),n=Object.keys(ART);return [0,1,2,3].map(i=>[n[(h+i*5)%n.length],(h+i*3)%16,(h+i)%4])}
