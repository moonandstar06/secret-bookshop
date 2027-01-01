const SHOP_URL = 'https://script.google.com/macros/s/AKfycbyRzIgBavJ-S8HbB6rPTNOfhfqWpnAMGspy88AqOGVcAFb1RFE18HVW12kWPfmeUsDN/exec';
const $ = s => document.querySelector(s);
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mem = { get(k,d){ try{ const v=localStorage.getItem('sb_'+k); return v==null?d:JSON.parse(v);}catch(e){return d;} }, set(k,v){ try{localStorage.setItem('sb_'+k,JSON.stringify(v));}catch(e){} }, del(k){ try{localStorage.removeItem('sb_'+k);}catch(e){} } };
const live = !!SHOP_URL;
const iso = (d=new Date()) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dayNo = s => Math.round(Date.parse(s+'T12:00:00Z')/864e5);
const today = () => dayNo(iso());
const HANDS = { caveat:'Caveat', kalam:'Kalam', gochi:'Gochi', shadows:'Shadows' };
const INKS = { plum:'#6b2347', navy:'#1f3a75', olive:'#4b5a22', rust:'#953c1b', teal:'#13605f', black:'#2a1b29' };
const KNOCKS = ['Your book is telling people you broke up.','Page one called. It remembers you.','I\u2019m not angry. Your bookmark is just lonely.','Blink twice if the plot has you hostage.','The cat is sitting in your chair now.','Two pages. I\u2019ll even count slowly.','Your characters have been frozen mid-sentence for days.'];
const ANSWERS = ['Reading right now, promise.','Tomorrow. Save my chair.','Life happened. Keep the lamp warm.','How dare you. (You\u2019re right.)'];
const RATE = ['','Left it on a train','It was fine','Liked it','Loved it','Pressing it into people\u2019s hands'];

let S=null, token=mem.get(live?'token':'ptoken',''), room=null, draft={}, busy=false, shareBlob=null, shareURL='';

/* practice mode keeps everything in this browser */
function localShop(){
  const db = mem.get('db',null) || Object.fromEntries(Object.keys(TABS).map(t=>[t,[]]));
  const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>b.toString(16).padStart(2,'0')).join('');
  const store={ all:t=>db[t], add:(t,r)=>db[t].push(r), set:(t,id,c)=>{const r=db[t].find(x=>x.id===id); if(r) Object.assign(r,c);}, del:(t,f)=>{db[t]=db[t].filter(x=>!f(x));} };
  let off=0;
  const run=shopCore(store,{now:()=>Date.now()-off,id:rid,code:()=>'PRACTICE',hash:s=>'h'+hashN(s),fails:()=>0,fail(){}});
  return { run(a,p){ const r=run(a,p); mem.set('db',db); return r; }, seed(meTok){
    const free=c=>db.Members.some(m=>m.character===c)?Object.keys(CAST).find(k=>!db.Members.some(m=>m.character===k)&&!['cat','owl','bear'].includes(k)):c;
    const J=(pen,real,character,ink,hand)=>run('join',{code:'PRACTICE',pen,real,pin:'0000',character:free(character),ink,hand}).token;
    const at=(n,f)=>{ off=n*864e5; const d=new Date(Date.now()-off); f(iso(d)); off=0; };
    const own=db.Members[0].penName.toLowerCase(), nm=n=>n.toLowerCase()===own?n+' II':n;
    const a=J(nm('Velvet Comma'),'Pretend friend 1','cat','teal','gochi'), b=J(nm('Sir Reads-a-Bit'),'Pretend friend 2','owl','navy','kalam'), c=J(nm('Marmalade Jones'),'Pretend friend 3','bear','rust','shadows');
    const bk=(t,title,author,pages,d)=>{ run('addBook',{token:t,title,author,pages,date:d}); return db.Books[db.Books.length-1].id; };
    at(4,d=>{ const x=bk(a,'Piranesi','Susanna Clarke',245,d), y=bk(b,'Shoe Dog','Phil Knight',400,d); bk(c,'The Hobbit','J.R.R. Tolkien',310,d);
      run('read',{token:a,id:x,page:40,date:d,hour:20}); run('read',{token:b,id:y,page:61,date:d,hour:21}); run('read',{token:c,id:db.Books[2].id,page:22,date:d,hour:9}); });
    at(1,d=>{ run('read',{token:b,id:db.Books[1].id,page:118,date:d,hour:22}); run('note',{token:b,title:'Shoe Dog',page:112,text:'He owes the bank everything and still buys more shoes. I would have been sick in a bin.'}); });
    at(0,d=>{ run('read',{token:a,id:db.Books[0].id,page:88,date:d,hour:7}); run('note',{token:a,title:'Piranesi',page:86,text:'I don\u2019t trust the Other. Nobody that tidy is good news.'}); run('me',{token:a,persona:'e0'}); run('me',{token:b,persona:'c1'}); run('me',{token:c,persona:'h0'});
      run('knock',{token:a,to:db.Members[0].id,text:'I saved you the good chair. Are you coming or not?'}); });
    mem.set('db',db);
  }};
}
let shop=null;
async function call(action,p={}){
  const q={action,token,...p};
  if(!live){ shop=shop||localShop(); return shop.run(action,q); }
  try{ const r=await fetch(SHOP_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(q)}); return await r.json(); }
  catch(e){ return {ok:false,error:'Can\u2019t reach the shop. Check your connection and try again.'}; }
}
async function act(action,p,after){
  if(busy) return false; busy=true; document.body.classList.add('busy');
  const before=S?earned(S.me):new Set();
  const r=await call(action,p); busy=false; document.body.classList.remove('busy');
  if(!r.ok){ if(r.error==='signin'){ signOut(); return false; } toast(r.error,1); return false; }
  if(r.state){ S=r.state; mem.set('cache',S); }
  const fresh=S?[...earned(S.me)].filter(x=>!before.has(x)):[];
  if(after) after(r);
  if(fresh.length&&action!=='join'&&action!=='enter') open_({v:'won',ids:fresh},true); else paint();
  return true;
}
let tt; function toast(m,bad){ const t=$('#toast'); t.textContent=m; t.className=bad?'bad':''; t.hidden=false; clearTimeout(tt); tt=setTimeout(()=>t.hidden=true,bad?5200:2800); }

/* reading the state */
const me=()=>person(S.me), person=id=>S.members.find(m=>m.id===id)||{id,pen:'Someone who left',character:'ghost',ink:'black',hand:'caveat'};
const booksOf=id=>S.books.filter(b=>b.member===id);
const reading=id=>booksOf(id).filter(b=>b.status==='reading');
const pct=b=>+b.pages?Math.min(100,Math.round(b.page/b.pages*100)):0;
const daysOf=id=>[...new Set(S.log.filter(l=>l.member===id).map(l=>dayNo(l.date)))].sort((a,b)=>a-b);
function streak(id){ const d=daysOf(id); let n=0,t=today(); if(!d.includes(t)) t--; while(d.includes(t)){n++;t--;} return n; }
function lamp(id){ const d=daysOf(id); if(!d.length) return ['off','Lamp not lit yet']; const g=today()-d[d.length-1]; return g<=0?['lit','Read today']:g===1?['dim','Read yesterday']:['off','Dark for '+g+' days']; }
function earned(id){
  const s=new Set(), log=S.log.filter(l=>l.member===id), pages=sum(log.map(l=>+l.pages)), d=daysOf(id), fin=booksOf(id).filter(b=>b.status==='finished');
  if(person(id).persona) s.add('match'); if(log.length) s.add('first');
  let run=1,best=d.length?1:0; d.forEach((x,i)=>{ if(i){ run=x===d[i-1]+1?run+1:1; best=Math.max(best,run); if(x-d[i-1]>=7) s.add('back'); } });
  if(best>=3) s.add('lamp'); if(best>=7) s.add('week');
  const by={}; log.forEach(l=>by[l.date]=(by[l.date]||0)+ +l.pages); if(Object.values(by).some(x=>x>=50)) s.add('fifty');
  if(pages>=500) s.add('five'); if(pages>=1000) s.add('thou');
  if(fin.length) s.add('end'); if(fin.length>=3) s.add('three'); if(fin.length>=12) s.add('twelve');
  if(new Set(fin.map(b=>(BOOKS.find(x=>normT(x.title)===normT(b.title))||{}).shelf).filter(Boolean)).size>=3) s.add('shelf');
  if(S.notes.filter(n=>n.member===id).length>=10) s.add('notes'); if(S.replies.filter(r=>r.member===id).length>=10) s.add('talk');
  if(id===S.me&&S.knocks.filter(k=>k.from===id).length>=5) s.add('knock');
  if(log.some(l=>+l.hour>=22||+l.hour<4&&l.hour!=='')) s.add('owl');
  return s;
}
const hand=(m,t)=>`<div class="hw h-${HANDS[m.hand]?m.hand:'caveat'}" style="color:${INKS[m.ink]||INKS.black}">${esc(t)}</div>`;
function ago(t){ const d=today()-dayNo(iso(new Date(+t))); return d<=0?'today':d===1?'yesterday':d+' days ago'; }

/* pieces */
function cover(b,big,inner=''){ const [cb,cf]=cloth(b.title); return `<span class="cover ${big?'big':''}" style="--cb:${cb};--cf:${cf}"><b>${esc(b.title)}</b><i>${esc(b.author)}</i>${inner}</span>`; }
function faceOut(b){ const p=pct(b); return `<button data-go="book:${esc(b.id)}" aria-label="${esc(b.title)}, page ${b.page||0}">${cover(b,0,`<span class="ribbon" style="height:${+b.pages?28+p*1.62:60}px"></span>`)}</button>`; }
function spine(b){ const [cb,cf]=cloth(b.title),h=hashN(b.title); return `<button class="spine ${b.status==='want'?'want':''}" data-go="book:${esc(b.id)}" style="--cb:${cb};--cf:${cf};height:${146+h%40}px" aria-label="${esc(b.title)}, ${b.status==='want'?'want to read':b.status}"><span>${esc(b.title)}</span></button>`; }
const mini=m=>`<span class="mini">${portrait(m.character)}</span>`;
const real=m=>S.keeper&&m.realName&&m.id!==S.me?`<small>${esc(m.realName)}</small>`:'';
function myPage(k){ const b=S.books.find(x=>x.member===S.me&&x.key===k); return b?(b.status==='finished'?99999:+b.page||0):null; }
function sealed(n){ const p=myPage(n.key); return n.member!==S.me && n.kind!=='question' && +n.page && p!=null && p<+n.page && !peeks.has(n.id); }
const peeks=new Set();
function inks(target){ return `<div class="inks">${WORDS.map(w=>{ const r=S.reactions.filter(x=>x.target===target&&x.word===w); return `<button data-act="react" data-id="${esc(target)}" data-w="${w}" aria-pressed="${r.some(x=>x.member===S.me)}" ${r.length?`title="${esc(r.map(x=>person(x.member).pen).join(', '))}"`:''}>${w}${r.length?' '+r.length:''}</button>`; }).join('')}</div>`; }
function slip(n,full){
  const m=person(n.member);
  if(sealed(n)) return `<div class="slip seal"><span class="wax">${esc(m.pen[0])}</span><div>${esc(m.pen)} left a note on page ${n.page} of <i>${esc(n.title)}</i>. You\u2019re on page ${myPage(n.key)}.</div><button class="link" data-act="peek" data-id="${esc(n.id)}">Break the seal anyway</button></div>`;
  const src=`<div class="src">${mini(m)}<span>${n.kind==='question'?`<b>${esc(m.pen)}</b> asks <b>${n.to===S.me?'you':esc(person(n.to).pen)}</b> about <i>${esc(n.title)}</i>`:`<b>${n.member===S.me?'You':esc(m.pen)}</b>, ${+n.page?'page '+n.page+' of ':''}<i>${esc(n.title)}</i>`}${n.private==='1'?' (hidden from friends)':''}</span></div>`;
  const rs=S.replies.filter(r=>r.note===n.id);
  if(!full) return `<button class="slip" data-go="note:${esc(n.id)}">${src}${hand(m,n.text)}${rs.length?`<div class="small">${rs.length} ${rs.length===1?'reply':'replies'}</div>`:''}</button>`;
  return `<div class="slip">${src}${hand(m,n.text)}<div class="small">${ago(n.at)}</div>${n.private==='1'?'':inks(n.id)}${rs.map(r=>`<div class="re">${hand(person(r.member),r.text)}<div class="small">${esc(person(r.member).pen)}, ${ago(r.at)}${r.member===S.me?` <button class="link" data-act="dropReply" data-id="${esc(r.id)}">Remove</button>`:''}</div></div>`).join('')}<div class="tail"><button class="link" data-go="note:${esc(n.id)}">Reply</button>${n.member===S.me?`<button class="link" data-act="dropNote" data-id="${esc(n.id)}">Throw away</button>`:''}</div></div>`;
}
const stamp=(id,has=true)=>{ const s=STAMPS.find(x=>x[0]===id); return `<${has?`button data-go="stamp:${id}"`:'div'} class="stamp ${has?'':'no'}">${stampArt(id)}<b>${s[1]}</b>${has?'':`<br>${s[2]}`}</${has?'button':'div'}>`; };

/* the shop */
function recs(){ let t=null; try{t=JSON.parse(S.taste||'null');}catch(e){} if(!t||!t.t) return null;
  const mine=booksOf(S.me); return { t, list:recommend(t.t, mine.filter(b=>b.status==='finished').map(b=>({title:b.title,rating:+b.rating})), t.skips||[], mine.map(b=>b.title)) }; }
function parcels(r){ return `<div class="parcels">${r.list.map((x,i)=>{ const o=(r.t.open||[]).includes(x.book.title); return o?`<button data-go="rec:${i}" aria-label="${esc(x.book.title)}">${cover(x.book).replace('style="','style="width:100%;height:170px;margin:0;')}</button>`:`<button class="parcel" data-act="unwrap" data-i="${i}"><span>${clues(x.book).join('<br>')}</span></button>`; }).join('')}</div>`; }
function inbox(){
  const u=S.me, out=[];
  S.knocks.filter(k=>k.to===u&&!k.reply).forEach(k=>out.push(`<button class="slip" data-go="knock:${esc(k.id)}"><div class="src">${mini(person(k.from))}<span><b>${esc(person(k.from).pen)}</b> knocked ${ago(k.at)}</span></div>${hand(person(k.from),k.text)}</button>`));
  S.notes.filter(n=>n.to===u&&!S.replies.some(r=>r.note===n.id&&r.member===u)).forEach(n=>out.push(slip(n)));
  const seen=mem.get('seen',0);
  S.replies.filter(r=>r.member!==u&&+r.at>seen&&S.notes.some(n=>n.id===r.note&&n.member===u)).forEach(r=>out.push(`<button class="slip" data-go="note:${esc(r.note)}"><div class="src">${mini(person(r.member))}<span><b>${esc(person(r.member).pen)}</b> wrote back</span></div>${hand(person(r.member),r.text)}</button>`));
  S.knocks.filter(k=>k.from===u&&k.reply&&+k.at>Date.now()-3*864e5&&!mem.get('ack',[]).includes(k.id)).forEach(k=>out.push(`<button class="slip" data-act="ack" data-id="${esc(k.id)}"><div class="src">${mini(person(k.to))}<span><b>${esc(person(k.to).pen)}</b> answered your knock. Tap to put away.</span></div>${hand(person(k.to),k.reply)}</button>`));
  return out;
}
function home(){
  const m=me(), h=new Date().getHours(), cur=reading(S.me), rest=booksOf(S.me).filter(b=>b.status!=='reading').sort((a,b)=>(a.status==='want')-(b.status==='want'));
  const others=S.members.filter(x=>x.id!==S.me), box=inbox(), r=recs(), st=streak(S.me), got=earned(S.me), L=lamp(S.me)[0];
  const hey=h<5?'Still up':h<12?'Good morning':h<18?'Good afternoon':'Good evening';
  const line=cur[0]?(L==='lit'?`Your lamp is on${st>1?`, ${st} days running`:''}.`:`You left off on page ${cur[0].page||0} of ${esc(cur[0].title)}.`):'The bookseller has a few ideas for you.';
  const notes=S.notes.filter(n=>n.to!==S.me||S.replies.some(x=>x.note===n.id&&x.member===S.me)).sort((a,b)=>b.at-a.at).slice(0,5);
  const counter=`<section class="bay">${r&&r.list.length?`<p class="empty" style="padding-bottom:0">Three books, wrapped for <b>${PERSONAS[m.persona]?PERSONAS[m.persona][0]:'you'}</b>. Tap one to unwrap it.</p>${parcels(r)}<div class="center"><button class="link" data-go="quiz">Ask me again</button></div>`:`<div class="empty center"><p class="lede" style="margin:4px 0 16px">Tell me about yourself and I\u2019ll wrap three books for you.</p><button class="btn" data-go="quiz">Find my next book</button></div>`}<div class="ledge"><h2 class="plate">The bookseller</h2></div></section>`;
  const shelf=`<section class="bay"><div class="row">${cur.map(faceOut).join('')}${rest.map(spine).join('')}<button class="gap" data-go="add">Add a book</button></div><div class="ledge"><h2 class="plate">My shelf</h2></div></section>`;
  $('#shop').innerHTML=`<header class="arch">${windowSVG(h)}<button class="mebtn" data-go="mecard" aria-label="My card">${portrait(m.character)}</button><div class="hello"><h1>${hey}, ${esc(m.pen)}</h1><p>${line}</p></div></header>
  ${live?'':`<p class="note1">This is a practice shop with pretend friends. It saves on this phone only.</p>`}
  ${box.length?`<section class="bay"><div class="slips">${box.join('')}</div><div class="ledge"><h2 class="plate">Under the door</h2></div></section>`:''}
  ${cur.length?shelf+nook(others)+'':counter+shelf+nook(others)}
  <section class="bay"><div class="slips">${notes.length?notes.map(n=>slip(n)).join(''):'<p>No notes yet. Open a book and leave the first one.</p>'}</div><div class="ledge"><h2 class="plate">Found between pages</h2></div></section>
  ${cur.length?counter:''}
  <section class="bay"><div class="drawer">${got.size?[...got].reverse().map(x=>stamp(x)).join(''):'<p class="empty" style="padding:6px">Your first stamp is waiting. Log a few pages to earn it.</p>'}</div><div class="center"><button class="link" data-go="stamps">See all ${STAMPS.length} stamps</button></div><div class="ledge"><h2 class="plate">Stamp drawer</h2></div></section>
  <button class="btn bell" data-go="read">I read today</button>`;
}
function nook(o){ return `<section class="bay"><div class="nook">${o.map(x=>{ const l=lamp(x.id),c=reading(x.id)[0]; return `<button class="niche ${l[0]}" data-go="friend:${esc(x.id)}"><span class="hole">${portrait(x.character)}</span><b>${esc(x.pen)}</b><small>${l[1]}</small></button>`; }).join('')}<button class="niche" data-go="invite"><span class="hole" style="display:grid;place-items:center;aspect-ratio:100/112;font-size:17px;padding:8px;color:var(--bone)">Empty chair</span><b>Invite a friend</b></button></div><div class="ledge"><h2 class="plate">The reading nook</h2></div></section>`; }

/* rooms */
const back=`<button class="back" data-act="back">Back to the shop</button>`;
const R={
  book(id){ const b=S.books.find(x=>x.id===id); if(!b) return null; const own=b.member===S.me, p=pct(b), m=person(b.member);
    const ns=S.notes.filter(n=>n.key===b.key).sort((x,y)=>(+x.page||0)-(+y.page||0)||x.at-y.at), others=S.books.filter(x=>x.key===b.key&&x.member!==b.member);
    const status={reading:`Page ${b.page||0}${+b.pages?' of '+b.pages:''}`,finished:`Finished. ${RATE[+b.rating]||''}.`,want:'On the wish list',paused:`Resting on page ${b.page||0}`}[b.status];
    return `${back}<div class="hero">${cover(b,1,b.status==='reading'?`<span class="ribbon" style="height:${+b.pages?30+p*2:80}px"></span>`:'')}<div><h1>${esc(b.title)}</h1><p class="lede">${esc(b.author)}</p><p style="margin-top:8px">${own?'':`<b>${esc(m.pen)}</b><br>`}${status}</p></div></div>
    ${b.status!=='want'&&+b.pages?`<div class="meter"><i style="width:${p}%"></i></div>`:''}
    ${b.review?`<div class="slip" style="margin-top:16px">${hand(m,b.review)}</div>`:''}
    ${own?`<div class="acts">${b.status==='finished'?`<button class="btn" data-go="share:book:${esc(b.id)}">Make a post</button>`:b.status==='reading'?`<button class="btn" data-go="read:${esc(b.id)}">Mark my page</button><button class="btn dark" data-go="finish:${esc(b.id)}">I finished it</button>`:`<button class="btn" data-act="status" data-id="${esc(b.id)}" data-s="reading">Start reading</button>`}</div>`
      :`<div class="card" style="margin-top:18px;padding:10px 14px 14px"><div class="small">Cheer ${esc(m.pen)} on</div>${inks(b.id)}</div><div class="acts"><button class="btn" data-go="ask:${esc(b.member)}:${esc(b.id)}">Ask about it</button>${S.books.some(x=>x.member===S.me&&x.key===b.key)?'':`<button class="btn dark" data-act="copyBook" data-id="${esc(b.id)}">Read it too</button>`}</div>`}
    ${own&&S.reactions.some(r=>r.target===b.id)?`<p style="margin-top:16px">${S.reactions.filter(r=>r.target===b.id).map(r=>`<b>${esc(person(r.member).pen)}</b>: ${r.word}`).join('<br>')}</p>`:''}
    ${others.length?`<p style="margin-top:16px">Also reading: ${others.map(x=>`${x.member===S.me?'you':esc(person(x.member).pen)} (${x.status==='finished'?'finished':'page '+(x.page||0)})`).join(', ')}</p>`:''}
    <h2>In the margins</h2>${ns.length?`<div class="margin">${ns.map(n=>`<div class="at"><span class="pg">${+n.page||''}</span>${slip(n,1)}</div>`).join('')}</div>`:'<p>Nobody has written in this one yet.</p>'}
    ${own||S.books.some(x=>x.member===S.me&&x.key===b.key)?composer(b):''}
    ${own?`<div class="acts" style="margin-top:34px">${b.status==='reading'?`<button class="link" data-act="status" data-id="${esc(b.id)}" data-s="paused">Rest this book</button>`:''}<button class="link" data-act="hide" data-id="${esc(b.id)}" data-v="${b.hidden==='1'?'':'1'}">${b.hidden==='1'?'Show to friends':'Hide from friends'}</button><button class="link" data-act="dropBook" data-id="${esc(b.id)}">Take off my shelf</button></div>${b.hidden==='1'?'<p>Friends can see that you read today, but not this book or its notes.</p>':''}`:''}`; },
  note(id){ const n=S.notes.find(x=>x.id===id); if(!n) return null; const b=S.books.find(x=>x.key===n.key&&x.member===S.me)||S.books.find(x=>x.key===n.key&&x.member===n.member);
    return `${back}<h1>${n.kind==='question'?'A question':'A note'} in <i>${esc(n.title)}</i></h1><div style="margin-top:20px">${slip(n,1)}</div>${sealed(n)||n.private==='1'?'':`<form class="card" style="margin-top:16px" data-form="reply" data-id="${esc(id)}"><label class="f" style="margin:0">Your reply<textarea class="in" name="text" maxlength="400" required></textarea></label><button class="btn wide" style="margin-top:12px">Send reply</button></form>`}${b?`<div class="acts"><button class="link" data-go="book:${esc(b.id)}">Open the book</button></div>`:''}`; },
  read(id){ const c=reading(S.me); if(!c.length) return `${back}<h1>Which book?</h1><p class="lede">Your shelf has nothing open yet.</p><div class="acts"><button class="btn" data-go="add">Add a book</button><button class="btn dark" data-go="quiz">Find my next book</button></div>`;
    if(!id&&c.length>1) return `${back}<h1>Which one did you read?</h1><div class="row" style="padding-left:0">${c.map(b=>faceOut(b).replace('book:','read:')).join('')}</div>`;
    const b=c.find(x=>x.id===id)||c[0]; return `${back}<form data-form="read" data-id="${esc(b.id)}"><h1>What page are you on?</h1><p class="lede"><i>${esc(b.title)}</i>. Last time you were on ${b.page||0}.</p><div class="num"><button type="button" data-act="step" data-n="-1" aria-label="One page less">−1</button><input name="page" id="pg" inputmode="numeric" pattern="[0-9]*" value="${b.page||0}" aria-label="Page"><button type="button" data-act="step" data-n="5" aria-label="Five pages more">+5</button></div>${+b.pages?`<input type="range" id="pgr" min="0" max="${b.pages}" value="${b.page||0}" aria-label="Page slider"><p class="center">of ${b.pages}</p>`:''}
    <div class="card" style="margin-top:18px"><label class="f" style="margin:0">Anything to say about it?<small>Optional. A reaction, a line you loved, a complaint.</small><textarea class="in h-${me().hand}" name="text" maxlength="600"></textarea></label><label class="chk"><input type="checkbox" name="private"> Hide this note from friends</label></div><button class="btn wide" style="margin-top:18px">Light my lamp</button></form>`; },
  finish(id){ const b=S.books.find(x=>x.id===id); if(!b) return null; return `${back}<h1>You finished it. Well?</h1><p class="lede"><i>${esc(b.title)}</i></p><form data-form="finish" data-id="${esc(id)}"><div class="rates">${[5,4,3,2,1].map(n=>`<button type="button" class="opt sm" data-act="rate" data-n="${n}" aria-pressed="${draft.rate===n}">${RATE[n]}</button>`).join('')}</div><div class="card" style="margin-top:16px"><label class="f" style="margin:0">One line for the next reader<textarea class="in h-${me().hand}" name="review" maxlength="280"></textarea></label></div><button class="btn wide" style="margin-top:16px">Put it on my shelf</button></form>`; },
  friend(id){ const m=person(id); if(!S.members.some(x=>x.id===id)) return null; const l=lamp(id), bs=booksOf(id), c=bs.filter(b=>b.status==='reading'), g=earned(id), st=streak(id), ns=S.notes.filter(n=>n.member===id&&n.kind==='note').sort((a,b)=>b.at-a.at).slice(0,4);
    return `${back}<div class="hero"><div class="face">${portrait(m.character)}</div><div><h1>${esc(m.pen)}</h1><p style="margin-top:6px">${CAST[m.character]?CAST[m.character][0]:''}${m.keeper?'<br>Keeps the shop':''}</p><p style="margin-top:6px"><b>${l[1]}</b>${st>1?`, ${st} in a row`:''}</p></div></div>
    ${S.keeper&&m.realName?`<p class="note1" style="margin:16px 0 0">${esc(m.realName)}. Only you can see this.</p>`:''}
    ${PERSONAS[m.persona]?`<p class="lede" style="margin-top:16px"><b>${PERSONAS[m.persona][0]}.</b> ${PERSONAS[m.persona][1]}</p>`:''}
    <h2>${l[0]==='lit'?'Send a knock anyway':'Knock on the door'}</h2><div class="hits">${pickKnocks(id).map(k=>`<button class="opt sm" data-act="knock" data-id="${esc(id)}" data-t="${esc(k)}">${k}</button>`).join('')}</div><form data-form="knock" data-id="${esc(id)}" style="margin-top:10px"><input class="in" name="text" maxlength="200" placeholder="Or write your own" aria-label="Your own knock" required><button class="btn wide" style="margin-top:10px">Knock</button></form>
    <h2>On the nightstand</h2>${bs.length?`<div class="row" style="padding-left:0">${c.map(faceOut).join('')}${bs.filter(b=>b.status!=='reading').map(spine).join('')}</div>`:'<p>Nothing on the shelf yet.</p>'}<button class="btn dark" style="margin-top:16px" data-go="ask:${esc(id)}">Ask a question</button>
    ${ns.length?`<h2>Recent notes</h2><div class="slips" style="padding:0">${ns.map(n=>slip(n)).join('')}</div>`:''}
    ${g.size?`<h2>Stamps</h2><div class="drawer" style="padding-left:0">${[...g].map(x=>stamp(x).replace(/<button data-go="[^"]*"/,'<div').replace('</button>','</div>')).join('')}</div>`:''}`; },
  ask(a){ const [id,bid]=a.split(':'), m=person(id), bs=booksOf(id), b=bs.find(x=>x.id===bid)||bs.find(x=>x.status==='reading')||bs[0];
    return `${back}<h1>Ask ${esc(m.pen)}</h1>${b?`<form class="card" style="margin-top:18px" data-form="ask" data-id="${esc(id)}"><label class="f" style="margin:0">About<select class="in" name="title">${bs.map(x=>`<option ${x===b?'selected':''}>${esc(x.title)}</option>`).join('')}</select></label><label class="f">Your question<small>The whole club can see it and join in.</small><textarea class="in h-${me().hand}" name="text" maxlength="600" required placeholder="Would you lend this to your mother?"></textarea></label><button class="btn wide" style="margin-top:14px">Slip it under the door</button></form>`:`<p class="lede">There\u2019s no book on this shelf to ask about yet. Try a knock instead.</p>`}`; },
  knock(id){ const k=S.knocks.find(x=>x.id===id); if(!k) return null; const m=person(k.from); return `${back}<div class="hero"><div class="face">${portrait(m.character)}</div><h1>${esc(m.pen)} is at the door</h1></div><div class="slip" style="margin:18px 0">${hand(m,k.text)}</div>${k.reply?'<p>You answered this one.</p>':`<div class="hits">${ANSWERS.map(t=>`<button class="opt sm" data-act="answer" data-id="${esc(id)}" data-t="${esc(t)}">${t}</button>`).join('')}</div><form data-form="answer" data-id="${esc(id)}" style="margin-top:10px"><input class="in" name="text" maxlength="200" placeholder="Or write your own" aria-label="Your answer" required><button class="btn wide" style="margin-top:10px">Answer</button></form>`}`; },
  add(){ return `${back}<h1>Add a book</h1><form class="card" style="margin-top:16px" data-form="find"><label class="f" style="margin:0">Title<input class="in" name="q" id="q" required autocomplete="off" value="${esc(draft.q||'')}"></label><button class="btn wide" style="margin-top:12px">Look it up</button></form><div id="hits" class="hits"></div>
    <form class="card" style="margin-top:18px" data-form="add"><div class="small">Or fill it in yourself</div><label class="f">Title<input class="in" name="title" id="at" required maxlength="160"></label><label class="f">Author<input class="in" name="author" id="aa" maxlength="100"></label><label class="f">How many pages?<input class="in" name="pages" id="ap" inputmode="numeric" pattern="[0-9]*"></label><label class="f">Already on page<input class="in" name="page" inputmode="numeric" pattern="[0-9]*" placeholder="0"></label><label class="chk"><input type="checkbox" name="want"> I haven\u2019t started it yet</label><label class="chk"><input type="checkbox" name="hidden"> Hide this book from friends</label><button class="btn wide" style="margin-top:14px">Put it on my shelf</button></form>`; },
  quiz(){ const i=draft.i||0,q=QUIZ[i],a=draft.ans||[]; const pile=`<div class="pile" role="img" aria-label="Question ${i+1} of ${QUIZ.length}">${QUIZ.map((_,j)=>`<i style="${j<i?`background:${CLOTH[j%10][0]};height:${24+hashN('p'+j)%20}px`:'height:8px'}"></i>`).join('')}</div>`;
    const list=q.multi==='loved'?LOVED.map(t=>[t,t]):q.a;
    return `<button class="back" data-act="${i?'qback':'back'}">${i?'Previous question':'Back to the shop'}</button>${pile}<h1>${q.q}</h1>${q.hint?`<p class="lede">${q.hint}</p>`:''}<div class="opts" ${q.multi==='loved'?'style="gap:8px"':''}>${list.map((o,j)=>q.multi?`<button class="opt sm" data-act="qmulti" data-v="${esc(o[1])}" aria-pressed="${(a[i]||[]).includes(o[1])}">${esc(o[0])}</button>`:`<button class="opt" data-act="qpick" data-j="${j}" aria-pressed="${a[i]===j}">${o[0]}</button>`).join('')}</div>${q.multi?`<button class="btn wide" style="margin-top:18px;position:sticky;bottom:14px" data-act="qnext">${q.multi==='loved'?((a[i]||[]).length?'Wrap my books':'None of these, wrap my books'):(a[i]||[]).length?'These shelves':'Any shelf is fine'}</button>`:''}`; },
  result(){ const p=PERSONAS[me().persona], r=recs(); if(!p||!r) return null; return `${back}<div class="card center"><div class="small">The bookseller has read you. You are</div><h1 style="margin:8px 0 10px">${p[0]}</h1><p>${p[1]}</p><p style="margin-top:10px"><b>${p[2]}</b></p><button class="link" data-go="share:persona">Make a post</button></div><h2 class="center">Three books, wrapped for you</h2><p class="center">Tap one to unwrap it.</p>${parcels(r)}<div class="acts" style="justify-content:center"><button class="link" data-go="quiz">Ask me again</button></div>`; },
  rec(i){ const r=recs(), x=r&&r.list[i]; if(!x) return null; const b=x.book; return `${back}<div class="hero">${cover(b,1)}<div><p style="color:var(--glow)">${x.kind}</p><h1>${esc(b.title)}</h1><p class="lede">${esc(b.author)}</p><p>About ${b.pages} pages</p></div></div><p class="lede" style="margin-top:20px">${b.why}</p><h2>Why this one</h2>${x.reasons.map(t=>`<p style="margin-top:5px">${esc(t)}</p>`).join('')}<div class="acts"><button class="btn" data-act="takeRec" data-i="${i}" data-s="reading">Start reading it</button><button class="btn dark" data-act="takeRec" data-i="${i}" data-s="want">Save for later</button></div><h2>Not for you?</h2><p>Tell me why and I\u2019ll wrap something better.</p><div class="hits">${[['read','I\u2019ve read it'],['long','Too long'],['heavy','Too heavy'],['mood','Not my thing']].filter(w=>w[0]!=='heavy'||b.heavy>0).map(w=>`<button class="opt sm" data-act="skip" data-i="${i}" data-w="${w[0]}">${w[1]}</button>`).join('')}</div>`; },
  stamps(){ const g=earned(S.me); return `${back}<h1>Stamp drawer</h1><p class="lede">${g.size} of ${STAMPS.length} collected. Tap one to post it.</p><div class="grid" style="margin-top:22px">${STAMPS.map(s=>stamp(s[0],g.has(s[0]))).join('')}</div>`; },
  won(){ const ids=room.ids, s=STAMPS.find(x=>x[0]===ids[0]); return `${back}<div class="center"><div class="big-stamp">${stampArt(s[0])}</div><h1>${s[1]}</h1><p class="lede">${s[2]}.</p>${ids.length>1?`<p style="margin-top:12px">You also earned ${ids.slice(1).map(i=>STAMPS.find(x=>x[0]===i)[1]).join(' and ')}.</p>`:''}<div class="acts"><button class="btn" data-go="share:stamp:${s[0]}">Make a post</button></div></div>`; },
  stamp(id){ const s=STAMPS.find(x=>x[0]===id); return s&&`${back}<div class="center"><div class="big-stamp">${stampArt(id)}</div><h1>${s[1]}</h1><p class="lede">${s[2]}.</p><div class="acts"><button class="btn" data-go="share:stamp:${id}">Make a post</button></div></div>`; },
  share(){ return `${back}<div class="center"><h1>Ready to post</h1><p class="lede">Your pen name isn\u2019t on it, so you stay a mystery.</p><div class="pick" style="justify-content:center"><button data-act="size" data-h="1350" aria-pressed="${(draft.h||1350)===1350}">Post</button><button data-act="size" data-h="1920" aria-pressed="${draft.h===1920}">Story</button></div><div id="pv" class="preview" style="min-height:300px"></div><div class="acts"><button class="btn" id="sh" data-act="send" disabled>Share or save</button></div></div>`; },
  invite(){ const link=location.origin+location.pathname; return `${back}<h1>Invite a friend</h1><p class="lede">They choose a pen name and a character. Everyone else sees only that. ${S.keeper?'You':'The shopkeeper'} can see who they really are.</p><div class="card" style="margin-top:18px">${!live?'<p>Invites start working once the shop is connected to its Google Sheet.</p>':S.clubCode?`<p>Club code</p><h1>${esc(S.clubCode)}</h1><button class="btn wide" style="margin-top:14px" data-act="sendInvite">Send the invitation</button>`:`<p>Ask the shopkeeper for the club code, then send your friend this link:</p><p style="overflow-wrap:anywhere;margin-top:8px"><b>${esc(link)}</b></p>`}</div>`; },
  mecard(){ const m=me(); return `${back}<div class="hero"><div class="face">${portrait(m.character)}</div><div><h1>${esc(m.pen)}</h1><p style="margin-top:6px">${CAST[m.character]?CAST[m.character][0]:''}</p>${PERSONAS[m.persona]?`<p style="margin-top:6px"><b>${PERSONAS[m.persona][0]}</b></p>`:''}</div></div><div class="card" style="margin-top:20px"><h2 style="margin-top:0">My handwriting</h2>${handPick(m)}</div>
    <h2>Who can see what</h2><p>${S.keeper?'You keep the shop, so you can see everyone\u2019s real name next to their pen name. Nobody else can.':'Your friends see your pen name and character. Only the shopkeeper sees your real name.'}</p><p style="margin-top:8px">Hidden books and notes stay hidden from the club. They\u2019re saved in the shopkeeper\u2019s Google Sheet, so ${S.keeper?'you could open them there.':'the shopkeeper could open them there.'}</p>
    <div class="acts"><button class="link" data-act="out">Sign out</button>${S.keeper?'':'<button class="link" data-act="leave">Leave the club and erase my things</button>'}${live?'':'<button class="link" data-act="reset">Start the practice shop over</button>'}</div>`; }
};
function composer(b){ return `<form class="card" style="margin-top:22px" data-form="note" data-title="${esc(b.title)}"><label class="f" style="margin:0">Leave a note<textarea class="in h-${me().hand}" name="text" maxlength="600" required placeholder="What just happened?"></textarea></label><label class="f">On page<input class="in" name="page" inputmode="numeric" pattern="[0-9]*" value="${myPage(b.key)===99999?'':myPage(b.key)||''}"><small>Friends who haven\u2019t reached it see a wax seal.</small></label><label class="chk"><input type="checkbox" name="private"> Hide this note from friends</label><button class="btn wide" style="margin-top:10px">Tuck it in</button></form>`; }
function handPick(m){ return `<div class="pick">${Object.keys(HANDS).map(h=>`<button type="button" class="h-${h}" data-act="hand" data-v="${h}" aria-pressed="${m.hand===h}">Dear reader</button>`).join('')}</div><div class="pick">${Object.keys(INKS).map(k=>`<button type="button" class="dot" style="background:${INKS[k]}" data-act="ink" data-v="${k}" aria-label="${k} ink" aria-pressed="${m.ink===k}"></button>`).join('')}</div>`; }
function pickKnocks(id){ const s=hashN(id+iso())%KNOCKS.length; return [0,1,2].map(i=>KNOCKS[(s+i)%KNOCKS.length]); }

function paint(anim){
  if(!S) return; home(); const el=$('#room');
  if(!room){ el.hidden=true; document.body.style.overflow=''; return; }
  const html=R[room.v](room.a); if(!html){ close_(); return; }
  const top=el.scrollTop; el.innerHTML=`<div class="inner">${html}</div>`; el.hidden=false; document.body.style.overflow='hidden';
  if(anim){ el.classList.remove('leaning'); void el.offsetWidth; el.classList.add('leaning'); el.scrollTop=0; } else el.scrollTop=top;
  if(room.v==='share') makeShare(room.a);
}
function open_(r,replace){ const h={room:r}; if(replace&&room) history.replaceState(h,''); else history.pushState(h,''); room=r; paint(1); }
function close_(){ if(room) { room=null; history.replaceState({},''); } paint(); }
addEventListener('popstate',e=>{ room=e.state&&e.state.room||null; if(S) paint(1); });
function go(s){ const i=s.indexOf(':'), v=i<0?s:s.slice(0,i), a=i<0?'':s.slice(i+1); if(v==='quiz') draft={i:0,ans:[]}; if(v==='finish'||v==='add'||v==='share') draft={}; open_({v,a}); }

/* share pictures */
const toImg=svg=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src='data:image/svg+xml,'+encodeURIComponent(svg); });
let shareN=0;
async function makeShare(a){
  const turn=++shareN;
  const [k,id]=a.split(':'), H=draft.h||1350, W=1080, c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
  await Promise.all(['80px Title','italic 80px Title','40px Shop','700 40px Shop'].map(f=>document.fonts.load(f).catch(()=>0)));
  g.fillStyle='#4a2640'; g.fillRect(0,0,W,H);
  const pat=await toImg(decodeURIComponent(PAPER.slice(24,-2))); for(let y=0;y<H;y+=144) for(let x=0;x<W;x+=128) g.drawImage(pat,x,y,128,144);
  const ay=H===1920?250:90; g.fillStyle='#59623f'; arch(g,90,ay,900,H-ay-(H===1920?330:160),430); g.fillStyle='#2b1425'; arch(g,120,ay+30,840,H-ay-(H===1920?390:220),400);
  const gl=g.createRadialGradient(540,ay+350,20,540,ay+350,520); gl.addColorStop(0,'#ffdc9266'); gl.addColorStop(1,'#ffdc9200'); g.fillStyle=gl; arch(g,120,ay+30,840,H-ay-(H===1920?390:220),400);
  g.textAlign='center'; const mid=ay+120+(H===1920?70:0);
  const wrap=(t,y,f,lh,mw,col)=>{ g.font=f; g.fillStyle=col; let l=''; for(const w of t.split(' ')){ if(g.measureText(l+w).width>mw&&l){ g.fillText(l.trim(),540,y); y+=lh; l=''; } l+=w+' '; } g.fillText(l.trim(),540,y); return y+lh; };
  if(k==='stamp'){ const s=STAMPS.find(x=>x[0]===id); g.drawImage(await toImg(stampArt(id)),540-240,mid,480,576); const y=wrap(s[1],mid+700,'92px Title',92,760,'#f3ecdd'); wrap(s[2].replace('your','my').replace('read you','read me')+'.',y-20,'42px Shop',52,700,'#ffdc92'); }
  else if(k==='persona'){ const p=PERSONAS[me().persona]; let y=wrap('I am',mid+150,'italic 62px Title',70,700,'#ffdc92'); y=wrap(p[0],y+45,'116px Title',112,760,'#f3ecdd'); y=wrap(p[1],y+5,'45px Shop',60,680,'#f3ecdd'); wrap('What kind of reader are you?',y+50,'italic 52px Title',60,700,'#ffdc92'); }
  else { const b=S.books.find(x=>x.id===id),[cb,cf]=cloth(b.title); g.fillStyle=cb; g.fillRect(340,mid,400,580); g.fillStyle='#0003'; g.fillRect(340,mid,18,580); g.strokeStyle=cf; g.globalAlpha=.4; g.lineWidth=3; g.strokeRect(378,mid+22,340,536); g.globalAlpha=1; g.save(); g.translate(8,0); let y=wrap(b.title,mid+120,'60px Title',62,300,cf); g.restore(); g.fillStyle=cf; g.font='30px Shop'; g.fillText(b.author.slice(0,30),548,mid+525,300); y=wrap('I finished a book',mid+690,'80px Title',80,760,'#f3ecdd'); wrap(RATE[+b.rating]+'.',y-15,'44px Shop',52,700,'#ffdc92'); }
  g.fillStyle='#ffdc92'; g.font='52px Title'; g.fillText('The Secret Bookshop',540,H-(H===1920?230:68));
  const blob=await new Promise(r=>c.toBlob(r,'image/png')); if(turn!==shareN) return; shareBlob=blob; if(shareURL) URL.revokeObjectURL(shareURL); shareURL=URL.createObjectURL(shareBlob);
  const pv=$('#pv'); if(pv){ pv.innerHTML=`<img src="${shareURL}" alt="Your post" style="width:100%;display:block">`; $('#sh').disabled=false; }
}
function arch(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x,y+h); g.lineTo(x,y+r*.8); g.bezierCurveTo(x,y-r*.1,x+w,y-r*.1,x+w,y+r*.8); g.lineTo(x+w,y+h); g.fill(); }
const shareText=async o=>{ try{ if(navigator.share) return await navigator.share(o); await navigator.clipboard.writeText([o.text,o.url].filter(Boolean).join(' ')); toast('Copied. Paste it anywhere.'); }catch(e){ if(e.name!=='AbortError') toast('Couldn\u2019t share that from this browser.',1); } };

/* taps */
const saveTaste=(t,extra={})=>call('me',{taste:t,...extra}).then(r=>{ if(r.ok){S=r.state;mem.set('cache',S);} else toast(r.error,1); return r.ok; });
const A_={
  back(){ room?history.back():0; },
  react:d=>act('react',{target:d.id,word:d.w}), peek(d){ peeks.add(d.id); paint(); },
  dropNote:d=>confirm('Throw this note away? You can\u2019t get it back.')&&act('dropNote',{id:d.id},()=>{ if(room&&room.v==='note') close_(); }),
  dropReply:d=>act('dropReply',{id:d.id}),
  dropBook:d=>confirm('Take this book off your shelf? Your notes stay.')&&act('dropBook',{id:d.id},close_),
  hide:d=>act('book',{id:d.id,hidden:!!d.v}), status:d=>act('book',{id:d.id,status:d.s,date:iso()}),
  copyBook(d){ const b=S.books.find(x=>x.id===d.id); act('addBook',{title:b.title,author:b.author,pages:b.pages,date:iso()},()=>toast('It\u2019s on your shelf.')); },
  step(d){ const i=$('#pg'),r=$('#pgr'),mx=r?+r.max:9999; i.value=Math.max(0,Math.min(mx,(+i.value||0)+ +d.n)); if(r) r.value=i.value; },
  rate(d){ draft.rate=+d.n; document.querySelectorAll('[data-act=rate]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===d.n)); },
  knock:d=>act('knock',{to:d.id,text:d.t},()=>toast('Knock knock. Delivered.')),
  answer:d=>act('answer',{id:d.id,text:d.t},()=>{ close_(); toast('Answered.'); }),
  ack(d){ mem.set('ack',[...mem.get('ack',[]),d.id].slice(-50)); paint(); },
  qpick(d){ draft.ans[draft.i]=+d.j; A_.qnext(); }, qback(){ draft.i--; paint(1); },
  qmulti(d){ const a=draft.ans[draft.i]=draft.ans[draft.i]||[], i=a.indexOf(d.v); i<0?a.push(d.v):a.splice(i,1); paint(); },
  async qnext(){ if(draft.i<QUIZ.length-1){ draft.i++; paint(1); return; } const t=readTaste(draft.ans); let old={}; try{old=JSON.parse(S.taste||'{}');}catch(e){} await act('me',{persona:personaOf(t),taste:{t,skips:(old.skips||[]).slice(-40),open:[]}},()=>{ open_({v:'result'},true); }); },
  async unwrap(d){ const r=recs(); if(!r) return; const x=r.list[d.i]; r.t.open=[...(r.t.open||[]),x.book.title].slice(-30); S.taste=JSON.stringify(r.t); open_({v:'rec',a:d.i}); saveTaste(r.t); },
  async takeRec(d){ const b=recs().list[d.i].book; await act('addBook',{title:b.title,author:b.author,pages:b.pages,status:d.s,date:iso()},()=>{ close_(); toast(d.s==='want'?'Saved on your shelf.':'It\u2019s on your shelf. Ten pages tonight?'); }); },
  async skip(d){ const r=recs(), b=r.list[d.i].book; r.t.skips=[...(r.t.skips||[]),{title:b.title,why:d.w}].slice(-60); if(await saveTaste(r.t)){ open_({v:'result'},true); toast('Noted. I\u2019ve wrapped another.'); } },
  size(d){ draft.h=+d.h; paint(); },
  async send(){ const f=new File([shareBlob],'secret-bookshop.png',{type:'image/png'}); if(navigator.canShare&&navigator.canShare({files:[f]})){ try{await navigator.share({files:[f]});}catch(e){ if(e.name!=='AbortError') toast('Press and hold the picture to save it.',1); } } else { const a=document.createElement('a'); a.href=shareURL; a.download=f.name; a.click(); } },
  sendInvite:()=>shareText({text:`There\u2019s a secret bookshop, and I saved you a chair. Pick a pen name so nobody knows it\u2019s you. Club code: ${S.clubCode}`,url:location.origin+location.pathname}),
  hand:d=>S?act('me',{hand:d.v}):(joinD.hand=d.v,street(1)), ink:d=>S?act('me',{ink:d.v}):(joinD.ink=d.v,street(1)),
  out:()=>signOut(), leave:()=>confirm('Erase your books, notes and replies for good?')&&call('leave',{}).then(r=>{ if(r.ok) signOut(); else toast(r.error,1); }),
  reset(){ if(confirm('Clear the practice shop on this phone?')){ mem.del('db'); shop=null; signOut(); } },
  hit(d){ const b=draft.hits[d.i]; $('#at').value=b.title; $('#aa').value=b.author; $('#ap').value=b.pages||''; $('#at').scrollIntoView({block:'center',behavior:'smooth'}); },
  rap(){ rap(); }, mode(d){ grab(); joinD.mode=d.v; street(1); }, char(d){ grab(); joinD.character=d.v; street(1); }
};
document.addEventListener('click',e=>{ const b=e.target.closest('[data-go],[data-act]'); if(!b||b.disabled) return; if(b.dataset.go!=null) go(b.dataset.go); else A_[b.dataset.act](b.dataset); });
document.addEventListener('input',e=>{ if(e.target.id==='pgr') $('#pg').value=e.target.value; if(e.target.id==='pg'){ e.target.value=e.target.value.replace(/\D/g,''); if($('#pgr')) $('#pgr').value=e.target.value; } });
const F_={
  reply:(f,d)=>act('reply',{note:d.id,text:f.text}), knock:(f,d)=>act('knock',{to:d.id,text:f.text},()=>toast('Knock knock. Delivered.')), answer:(f,d)=>act('answer',{id:d.id,text:f.text},()=>{close_();toast('Answered.');}),
  note:(f,d)=>act('note',{title:d.title,text:f.text,page:f.page,private:!!f.private},()=>toast('Tucked in.')), ask:(f,d)=>act('note',{title:f.title,text:f.text,to:d.id},()=>{close_();toast('Slipped under the door.');}),
  add:f=>act('addBook',{title:f.title,author:f.author,pages:f.pages,page:f.page,status:f.want?'want':'reading',hidden:!!f.hidden,date:iso()},()=>{close_();toast('It\u2019s on your shelf.');}),
  async read(f,d){ const b=S.books.find(x=>x.id===d.id), up=+f.page>+b.page, done=+b.pages&&+f.page>=+b.pages; if(!up&&!f.text.trim()&&+f.page===+b.page){ toast('Move the page forward first.',1); return; }
    if(f.text.trim()){ const r=await call('note',{title:b.title,text:f.text,page:f.page,private:!!f.private}); if(!r.ok){toast(r.error,1);return;} }
    await act(+f.page===+b.page?'state':'read',{id:d.id,page:f.page,date:iso(),hour:new Date().getHours()},()=>{ if(done){ draft={}; open_({v:'finish',a:d.id},true);} else { close_(); toast(up?'Your lamp is on.':'Saved.'); } }); },
  finish:(f,d)=>{ if(!draft.rate){ toast('Choose how you felt about it first.',1); return; } return act('finish',{id:d.id,rating:draft.rate,review:f.review,date:iso(),hour:new Date().getHours()},()=>open_({v:'book',a:d.id},true)); },
  async find(f){ const q=f.q.trim(), h=$('#hits'); $('#at').value=q; h.innerHTML='<p>Looking on the high shelves\u2026</p>'; const near=BOOKS.filter(b=>normT(b.title).includes(normT(q))).slice(0,2); let got=[];
    try{ const r=await fetch('https://openlibrary.org/search.json?limit=6&fields=title,author_name,number_of_pages_median&q='+encodeURIComponent(q)); got=(await r.json()).docs.map(x=>({title:x.title,author:(x.author_name||[])[0]||'',pages:x.number_of_pages_median||''})); }catch(e){}
    draft.hits=[...near,...got.filter(g=>!near.some(n=>normT(n.title)===normT(g.title)))].slice(0,6); if(!$('#hits')) return;
    $('#hits').innerHTML=draft.hits.length?draft.hits.map((b,i)=>`<button class="opt sm" data-act="hit" data-i="${i}"><b>${esc(b.title)}</b><br>${esc(b.author)}${b.pages?', about '+b.pages+' pages':''}</button>`).join(''):'<p>I couldn\u2019t find that one. Fill it in below.</p>'; },
  async join(f){ const j=joinD; grab(); if(j.mode!=='in'&&!j.character){ toast('Choose a character first.',1); return; }
    if(busy) return; busy=true; document.body.classList.add('busy');
    const r=await call(j.mode==='in'?'enter':'join',{code:live?f.code:'PRACTICE',pen:f.pen,real:f.real,pin:f.pin,character:j.character,ink:j.ink,hand:j.hand}); busy=false; document.body.classList.remove('busy');
    if(!r.ok){ toast(r.error,1); if(/character/.test(r.error)) loadTaken(f.code); return; }
    token=r.token; mem.set(live?'token':'ptoken',token); S=r.state; if(!live&&j.mode!=='in'){ shop.seed(token); S=(await call('state')).state; } mem.set('seen',Date.now()); enterShop(); }
};
document.addEventListener('submit',e=>{ e.preventDefault(); const f=e.target; if(f.dataset.form) F_[f.dataset.form](Object.fromEntries(new FormData(f)),f.dataset); });

/* the street */
let joinD={mode:'new',ink:'plum',hand:'caveat',character:'',f:{}}, taken=[];
function grab(){ const f=$('#jf'); if(f) joinD.f=Object.fromEntries(new FormData(f)); }
async function loadTaken(code){ if(!code) return; const r=await call('taken',{code}); if(r.ok){ grab(); taken=r.raw.taken; if(taken.includes(joinD.character)&&new Set(taken).size<Object.keys(CAST).length) joinD.character=''; street(1); } }
function street(form){
  const s=$('#street'); s.hidden=false; s.classList.remove('open'); if(!$('#street>svg')) s.innerHTML=streetSVG()+'<div id="doorstep"></div>';
  const j=joinD,f=j.f, nw=j.mode!=='in', prev=$('.slot'), sc=prev?prev.scrollTop:0; if(form&&prev) grab();
  const g=joinD.f;
  $('#doorstep').innerHTML=!form?'<button class="btn knocker" data-act="rap">Knock on the door</button>':`<div class="card slot" ${prev?'style="animation:none"':''}><form id="jf" data-form="join"><h1>${nw?'Who shall I say is reading?':'Welcome back'}</h1>${nw?'<p style="margin-top:6px">In here, nobody uses their real name.</p>':''}
    ${live?`<label class="f">Club code<input class="in" name="code" id="jc" required autocapitalize="characters" autocomplete="off" value="${esc(g.code||'')}"></label>`:''}
    <label class="f">Pen name<input class="in" name="pen" required maxlength="24" autocomplete="off" placeholder="Velvet Comma" value="${esc(g.pen||'')}"></label>
    ${nw?`<div class="f" style="margin-top:14px"><b>Your character</b>${j.character?`<div>${CAST[j.character][0]}</div>`:''}<div class="cast">${Object.keys(CAST).map(c=>`<button type="button" data-act="char" data-v="${c}" aria-pressed="${j.character===c}" aria-label="${CAST[c][0]}" ${taken.includes(c)&&new Set(taken).size<Object.keys(CAST).length?'disabled':''}>${portrait(c)}</button>`).join('')}</div></div>
    <div style="margin-top:14px"><b>Your handwriting</b>${handPick(j)}</div>
    <label class="f">Your real name<small>Only the shopkeeper sees this.</small><input class="in" name="real" required maxlength="50" autocomplete="off" value="${esc(g.real||'')}"></label>`:''}
    <label class="f">PIN<small>${nw?'4 to 8 numbers. Don\u2019t reuse your bank or phone PIN.':'The one you chose when you joined.'}</small><input class="in" name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" required autocomplete="off" value="${esc(g.pin||'')}"></label>
    <button class="btn wide" style="margin-top:18px">Come in</button><div class="center"><button type="button" class="link" data-act="mode" data-v="${nw?'in':'new'}">${nw?'I already have a pen name':'I\u2019m new here'}</button></div></form></div>`;
  const sl=$('.slot'); if(sl) sl.scrollTop=sc; const jc=$('#jc'); if(jc&&nw) jc.onchange=()=>loadTaken(jc.value);
}
function rap(){ const s=$('#street'); s.classList.add('knock'); setTimeout(()=>{ s.classList.remove('knock'); if(S) enterShop(); else if(token){ toast('Finding your card\u2026'); setTimeout(()=>S?enterShop():!token&&street(1),2500); } else street(1); },520); }
function enterShop(){ const s=$('#street'); $('#doorstep').innerHTML=''; paint(); scrollTo(0,0); s.classList.add('open'); setTimeout(()=>{ s.hidden=true; },matchMedia('(prefers-reduced-motion:reduce)').matches?0:1250); }
function signOut(){ token=''; mem.del(live?'token':'ptoken'); mem.del('cache'); S=null; room=null; history.replaceState({},''); $('#room').hidden=true; $('#shop').innerHTML=''; joinD.f={}; joinD.mode='in'; street(); }
async function sync(){ if(!token||busy||document.hidden||!S) return; const r=await call('state'); if(busy) return; if(!r.ok){ if(r.error==='signin') signOut(); return; } const same=JSON.stringify(r.state)===JSON.stringify(S); S=r.state; mem.set('cache',S);
  if(same) return; const a=document.activeElement; if(room&&(/^(quiz|share|won|add|finish|read)$/.test(room.v)||a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)||[...document.querySelectorAll('#room textarea')].some(t=>t.value))) home(); else paint(); }
document.addEventListener('visibilitychange',()=>{ if(document.hidden) mem.set('seen',Date.now()); else sync(); });
if(live) setInterval(sync,60000);
(async()=>{
  document.documentElement.style.setProperty('--paper',PAPER); history.replaceState({},''); street();
  if(!token) return; S=mem.get('cache',null); if(live&&S) sync(); else { const r=await call('state'); if(r.ok) S=r.state; else if(r.error==='signin') signOut(); else toast(r.error,1); }
})();
