const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const GEN=['Fiction','Fantasy and Sci-Fi','Mystery and Thriller','Romance','Biography','History','Self-Help','Business','Children and Young Adult','Comics','Religion','Other']
const PEOPLE={me:['Nadia Rahman','nadia','#F1DFB4'],mira:['Mira Santos','mira','#F3D3C6'],theo:['Theo Lang','theo','#CFE0D7'],ana:['Ana Duarte','ana','#D3DCE8'],sam:['Sam Okoro','sam','#E9D5E4'],leo:['Leo Park','leo','#DDE6C8'],june:['June Abara','june','#F3D3C6'],omar:['Omar Haddad','omar','#CFE0D7']}
const RAW=`The Alchemist|Paulo Coelho|0|mira
All the Light We Cannot See|Anthony Doerr|0|theo
Americanah|Chimamanda Ngozi Adichie|0|ana|loan sam 9
Animal Farm|George Orwell|0|pts leo
Anxious People|Fredrik Backman|0|june
Atomic Habits|James Clear|6|pts ana
Becoming|Michelle Obama|4|omar|loan june 5
Beloved|Toni Morrison|0|mira
The Book Thief|Markus Zusak|5|theo
Brave New World|Aldous Huxley|1|pts sam
Circe|Madeline Miller|1|mira
Cloud Atlas|David Mitchell|1|leo|loan ana 12
The Color Purple|Alice Walker|0|june
Convenience Store Woman|Sayaka Murata|0|ana
Deep Work|Cal Newport|7|omar
Dune|Frank Herbert|1|theo|loan me 1
Emma|Jane Austen|3|pts mira
Exhalation|Ted Chiang|1|sam
Factfulness|Hans Rosling|5|leo
Frankenstein|Mary Shelley|1|june|loan theo 7
Gone Girl|Gillian Flynn|2|ana
The Great Gatsby|F. Scott Fitzgerald|0|pts leo
Half of a Yellow Sun|Chimamanda Ngozi Adichie|5|mira
The Hobbit|J. R. R. Tolkien|1|sam|loan omar 3
Homegoing|Yaa Gyasi|0|theo
In Cold Blood|Truman Capote|2|omar
Jane Eyre|Charlotte Bronte|3|june
Klara and the Sun|Kazuo Ishiguro|1|pts ana
The Lion King|Disney Press|8|leo
Little Women|Louisa May Alcott|8|mira
Matilda|Roald Dahl|8|sam
The Midnight Library|Matt Haig|0|ana|loan leo 10
Never Let Me Go|Kazuo Ishiguro|1|omar
1984|George Orwell|1|theo
Pachinko|Min Jin Lee|5|ana|loan me 9
Persepolis|Marjane Satrapi|9|june
Quiet|Susan Cain|6|leo
Rebecca|Daphne du Maurier|2|mira
Sapiens|Yuval Noah Harari|5|pts sam
The Secret History|Donna Tartt|2|theo
Things Fall Apart|Chinua Achebe|0|omar
Ulysses|James Joyce|0|june
The Vegetarian|Han Kang|0|ana
War and Peace|Leo Tolstoy|5|pts mira
Yellowface|R. F. Kuang|2|sam
Zorba the Greek|Nikos Kazantzakis|0|leo
Educated|Tara Westover|4|me
Kindred|Octavia E. Butler|1|me|loan leo 6
Piranesi|Susanna Clarke|1|pts me
Normal People|Sally Rooney|3|me
The Night Circus|Erin Morgenstern|1|me
Wild|Cheryl Strayed|4|me
Beartown|Fredrik Backman|0|me
The Overstory|Richard Powers|0|me`
const PAL=[['#F0C75E','#B4472E','#4A1B10'],['#27466B','#8FB3CF','#FFFFFF'],['#C2453A','#F3E3C3','#FFFFFF'],['#F1D9CF','#B65A41','#3B1A10'],['#F4F1EA','#C99A3B','#222222'],['#6E1F2B','#C9565B','#FFFFFF'],['#2F3437','#A9B4B8','#FFFFFF'],['#E6EFEA','#2F7F73','#123A34'],['#1D2B3A','#E08A4B','#FFFFFF'],['#6F4E99','#4A2F73','#FFFFFF'],['#DDE9EF','#5D93AE','#17384A'],['#BCD6DE','#F6E3CF','#17323C'],['#D9984F','#7A3B1E','#2B1509'],['#8E2F2A','#E9B872','#FFF6E6']]
const TXT=['#1F4E3D','#8A4A33','#3D5A6C','#5B4A7A']
const ART=['<path d="M10 150a40 40 0 0 1 80 0z" fill="A"/>','<path d="M0 100q12-12 25 0t25 0 25 0 25 0v50H0z" fill="A"/><path d="M0 118q12-12 25 0t25 0 25 0 25 0v32H0z" fill="A" opacity=".6"/>','<path d="M0 90h50v60H0zM50 65h50v35H50z" fill="A"/>','<path d="M10 78h14v72H10zM32 88h14v62H32zM54 98h14v52H54zM76 108h14v42H76z" fill="A"/>','<g fill="none" stroke="A" stroke-width="5"><circle cx="50" cy="104" r="12"/><circle cx="50" cy="104" r="24"/><circle cx="50" cy="104" r="36"/></g>','<path d="M50 144C16 116 24 84 50 68c26 16 34 48 0 76z" fill="A"/>','<path d="M0 118 34 78l24 26 18-18 24 28v36H0z" fill="A"/>','<path d="M26 150V96a24 24 0 0 1 48 0v54z" fill="A"/>','<circle cx="50" cy="92" r="24" fill="A"/>']
const PICK={Circe:[8,8],Dune:[12,0],Pachinko:[13,4],Educated:[10,6],Kindred:[9,2],Piranesi:[4,7],Becoming:[11,8],Beloved:[5,5],'The Alchemist':[0,0],'All the Light We Cannot See':[1,1],'Animal Farm':[2,2],'Anxious People':[3,3],'Atomic Habits':[4,4],'The Book Thief':[6,3],'Brave New World':[7,4],'The Color Purple':[9,6],'Cloud Atlas':[10,1]}
const PLAIN=['Americanah','Convenience Store Woman','Deep Work','In Cold Blood','Persepolis','The Overstory']
const T0=new Date(2026,11,24),DAY=864e5
const dt=n=>new Date(T0.getFullYear(),T0.getMonth(),T0.getDate()+n)
const MON=['January','February','March','April','May','June','July','August','September','October','November','December']
const WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const fd=n=>{const d=dt(n);return d.getDate()+' '+MON[d.getMonth()].slice(0,3)}
const fl=n=>{const d=dt(n);return WD[d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()]}
const key=t=>t.replace(/^(the|an?) /i,'').toLowerCase()
const letOf=t=>{const c=key(t)[0].toUpperCase();return /[A-Z]/.test(c)?c:'#'}
const mkBooks=()=>RAW.split('\n').map((l,i)=>{const [t,au,g,own,loan]=l.split('|'),pts=own.startsWith('pts'),by=pts?own.split(' ')[1]:own
 const b={id:i,t,au,g:+g,lang:'English',cond:['Good','New','Worn'][i%3],days:14,by,club:pts,art:PLAIN.includes(t)?null:(PICK[t]||[i*5%14,i*7%9]),reqs:[],hist:[['theo','2 to 14 November'],['ana','3 to 17 October']].filter(h=>h[0]!==by),rev:i%4===3?[]:[['theo',5,'Read it in three evenings. Hard to put down.'],['ana',4,'Slow start, lovely ending.']].filter(r=>r[0]!==by)}
 if(loan){const [,w,d]=loan.split(' ');b.loan={who:w,due:+d}}
 return b})
const fresh=()=>{const books=mkBooks(),B=t=>books.find(b=>b.t===t)
 B('Educated').reqs=[{who:'sam',st:'pending'},{who:'june',st:'pending'}]
 B('Normal People').reqs=[{who:'omar',st:'accepted'}]
 B('Rebecca').reqs=[{who:'me',st:'pending'}]
 B('Atomic Habits').tr={from:'ana',to:'me',ok:['ana']}
 B('Circe').rev=[['theo',5,'Read it in three evenings. The island chapters are the best part.'],['ana',4,'Slow start, lovely ending.']]
 return {stack:[{n:'explore'}],admin:false,wa:true,seen:true,books,q:'',glow:null,exp:false,flt:{av:false,g:null,l:null},sheet:null,toast:'',form:{},err:{},mtab:'loans',limit:3,push:{all:true,due:true,req:true,meet:true},
  meets:[{id:1,t:'January shelf swap',d:16,time:'3:00 pm',p:'Rosewood Cafe',note:'Bring one book you loved and take one home.',host:'mira',go:['mira','theo','ana','sam','june','omar','leo','me']},{id:2,t:'Quiet reading morning',d:24,time:'9:30 am',p:'Riverside Park, east gate',note:'Bring a blanket. We read for an hour, then get coffee.',host:'theo',go:['theo','ana','leo','june','omar']}],
  notice:{t:'The January shelf swap is on. Bring one book you loved and take one home.',who:'Adam',when:'22 December'},
  joins:[{n:'Priya Nair',u:'priya',w:'Signed up today'},{n:'Ben Carter',u:'benc',w:'Signed up yesterday'}],
  dons:[{t:'Matilda',who:'sam'}],mem:Object.keys(PEOPLE).filter(k=>k!=='me').map(k=>({k,role:k==='omar'?'Admin':'Member',st:'Approved'})),
  alerts:[['due','Dune is due tomorrow','Return it to Theo','Dune',1],['ask','Sam wants to borrow Educated','Answer by 29 December','Educated',1],['shelf','Take over Atomic Habits from Ana','Confirm once you have it','Atomic Habits',1],['meet','January shelf swap moved to 3:00 pm','Rosewood Cafe','m1',0],['ok','Leo has Kindred','Due 30 December','Kindred',0],['shelf','The Lion King is back','You asked to be told','The Lion King',0]]}}
