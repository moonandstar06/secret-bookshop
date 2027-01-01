/* title, author, pages (about), shelf, heart, mind, escape, craft (0-3), pace 1-5, depth 1-5, heavy 0-3, odd 0-3, why */
const BOOKS = [
['A Gentleman in Moscow','Amor Towles',462,'F',3,1,2,0,2,3,1,1,'A count is confined to one grand hotel and makes a whole life inside it.'],
['Piranesi','Susanna Clarke',245,'F',1,2,3,0,3,3,1,3,'A gentle man lives alone in an endless house of statues and tides. Something is off.'],
['Project Hail Mary','Andy Weir',476,'F',1,2,3,0,5,2,1,1,'A man wakes up alone on a spaceship and has to remember why he matters.'],
['The House in the Cerulean Sea','TJ Klune',396,'F',3,0,3,0,3,1,0,1,'A by-the-book inspector visits an orphanage of magical children and softens.'],
['Before the Coffee Gets Cold','Toshikazu Kawaguchi',213,'F',3,1,1,0,3,1,1,1,'A Tokyo café lets you visit the past, if you return before your cup cools.'],
['Remarkably Bright Creatures','Shelby Van Pelt',360,'F',3,0,1,0,3,1,1,2,'A widow, a lost young man and a very opinionated octopus.'],
['The Remains of the Day','Kazuo Ishiguro',258,'F',2,2,0,0,1,4,1,1,'A butler looks back on a life of duty and notices what it cost him.'],
['Pachinko','Min Jin Lee',490,'F',3,2,1,0,3,3,3,0,'Four generations of a Korean family make a home in Japan, against the odds.'],
['Pride and Prejudice','Jane Austen',400,'F',3,1,1,0,3,3,0,0,'Two proud people are wrong about each other, deliciously.'],
['The Thursday Murder Club','Richard Osman',382,'F',2,1,2,0,4,1,1,1,'Four retirees solve cold cases over cake, until a fresh one turns up.'],
['And Then There Were None','Agatha Christie',264,'F',0,2,3,0,5,2,2,1,'Ten strangers, one island, and a nursery rhyme that keeps coming true.'],
['The Night Circus','Erin Morgenstern',400,'F',1,0,3,0,2,2,1,2,'A black-and-white circus opens only at night, and two magicians are bound to duel in it.'],
['Gilead','Marilynne Robinson',247,'F',3,2,0,0,1,4,1,0,'An old pastor writes a long letter to his young son. Quiet and luminous.'],
['The Hobbit','J.R.R. Tolkien',310,'F',1,0,3,0,3,2,0,1,'A homebody is talked into an adventure and comes back different.'],
['Klara and the Sun','Kazuo Ishiguro',303,'F',2,2,1,0,2,3,1,2,'An artificial friend watches the humans she serves and tries to understand love.'],
['The Guernsey Literary and Potato Peel Pie Society','Mary Ann Shaffer & Annie Barrows',290,'F',3,0,2,0,4,1,1,0,'Letters between a writer and an island book club that began as a wartime lie.'],
['Crazy Rich Asians','Kevin Kwan',403,'F',1,0,3,0,5,1,0,0,'A professor meets her boyfriend\'s family in Singapore. They own rather a lot of it.'],
['Small Things Like These','Claire Keegan',128,'F',3,2,0,0,2,4,2,0,'A coal merchant finds something at the convent and must decide what kind of man he is.'],
['Smaller and Smaller Circles','F.H. Batacan',350,'F',1,3,1,0,4,3,3,1,'Two Jesuit priests in Manila hunt a killer nobody else is looking for.'],

['The Screwtape Letters','C.S. Lewis',209,'C',0,3,1,1,3,3,1,2,'A senior demon coaches his nephew. You will recognise his tactics.'],
['Knowing God','J.I. Packer',286,'C',1,3,0,1,1,5,0,0,'The difference between knowing about God and knowing Him, built slowly and well.'],
['Gentle and Lowly','Dane Ortlund',224,'C',3,1,0,0,2,3,0,0,'A tender look at the heart of Christ toward tired and failing people.'],
['The Hiding Place','Corrie ten Boom',272,'C',3,0,1,0,4,2,3,0,'A watchmaker\'s family hides Jews in their home, and faith survives the camps.'],
['The Ruthless Elimination of Hurry','John Mark Comer',304,'C',1,1,0,3,4,2,0,0,'A burned-out pastor makes the case for a slower, more prayerful life.'],
['The Pursuit of God','A.W. Tozer',128,'C',2,2,0,0,2,4,0,0,'Short, hungry chapters for anyone whose faith has gone flat.'],
['Through Gates of Splendor','Elisabeth Elliot',288,'C',2,0,2,0,3,2,3,0,'Five missionaries, one river, and the wives who stayed to forgive.'],
['The Prodigal God','Timothy Keller',166,'C',2,2,0,0,3,3,0,1,'A familiar parable, turned to face the older brother.'],
['Desiring God','John Piper',368,'C',1,3,0,1,1,5,0,1,'The argument that your joy and God\'s glory are not rivals.'],
['All of Grace','Charles Spurgeon',130,'C',2,1,0,0,2,3,0,0,'Spurgeon explains grace plainly, as if you were the only one in the room.'],
['Twelve Ordinary Men','John MacArthur',224,'C',1,2,0,1,3,3,0,0,'Portraits of the disciples, flaws left in.'],
['The Cost of Discipleship','Dietrich Bonhoeffer',320,'C',0,3,0,1,1,5,1,0,'Cheap grace versus costly grace, by a man who paid for it.'],
['Mere Christianity','C.S. Lewis',227,'C',0,3,0,1,2,4,0,0,'Radio talks that became the clearest case many people have ever read.'],
['Women of the Word','Jen Wilkin',160,'C',0,2,0,3,3,2,0,0,'A practical way to study the Bible with both heart and mind.'],
['The Pilgrim\'s Progress','John Bunyan',320,'C',1,1,3,0,2,4,1,1,'A man with a heavy burden walks to a distant city. Every step means something.'],
['Suffering Is Never for Nothing','Elisabeth Elliot',120,'C',3,2,0,0,3,3,2,0,'Short talks from someone who earned the right to speak about loss.'],
['The Gospel Comes with a House Key','Rosaria Butterfield',240,'C',2,0,0,2,3,2,1,1,'What happens when your dinner table becomes your ministry.'],
['The Practice of the Presence of God','Brother Lawrence',96,'C',2,1,0,2,2,3,0,1,'A monastery cook finds God among the pots and pans.'],

['Good to Great','Jim Collins',320,'B',0,3,0,2,2,3,0,0,'Why some solid companies leap and others stay comfortable.'],
['Thinking, Fast and Slow','Daniel Kahneman',499,'B',0,3,0,1,1,5,0,1,'How your mind fools you, from someone who spent his life catching it.'],
['The Hard Thing About Hard Things','Ben Horowitz',304,'B',1,1,0,3,4,2,1,1,'Leading when there is no good option, without the pep talk.'],
['Shoe Dog','Phil Knight',400,'B',2,0,3,1,5,2,0,0,'The founding of Nike, told like an adventure by someone nearly broke throughout.'],
['Radical Candor','Kim Scott',336,'B',1,1,0,3,3,2,0,0,'How to care about people and still tell them the truth.'],
['The Five Dysfunctions of a Team','Patrick Lencioni',229,'B',1,1,1,3,5,1,0,0,'A fable about a leadership team that is polite, talented and failing.'],
['Never Split the Difference','Chris Voss',288,'B',0,1,2,3,5,2,1,1,'A hostage negotiator teaches you to ask for a raise.'],
['Essentialism','Greg McKeown',272,'B',0,1,0,3,4,2,0,0,'For people who say yes too much and know it.'],
['Creativity, Inc.','Ed Catmull',368,'B',2,2,1,2,3,3,0,1,'How Pixar protected fragile ideas from nice, well-meaning people.'],
['Multipliers','Liz Wiseman',350,'B',0,2,0,3,3,2,0,0,'Why some leaders make everyone around them smarter.'],
['Unreasonable Hospitality','Will Guidara',288,'B',3,0,1,2,5,1,0,1,'A restaurateur wins by giving people more than they expect, hot dogs included.'],
['The Ride of a Lifetime','Robert Iger',272,'B',2,0,1,2,4,2,0,0,'Plain-spoken lessons from running Disney through its biggest bets.'],
['Turn the Ship Around!','L. David Marquet',272,'B',0,1,1,3,4,2,0,0,'A submarine captain stops giving orders, and performance soars.'],
['Bad Blood','John Carreyrou',352,'B',0,2,3,0,5,2,1,0,'The rise and collapse of Theranos. Reads like a thriller.'],
['Range','David Epstein',352,'B',0,3,1,1,3,3,0,1,'Good news for generalists and people who changed their minds.'],
['High Output Management','Andrew S. Grove',272,'B',0,2,0,3,2,3,0,0,'The manager\'s manual that other managers\' manuals borrow from.'],
['The Culture Code','Daniel Coyle',304,'B',2,2,0,2,4,2,0,0,'What great groups do in the small moments.'],
['The Psychology of Money','Morgan Housel',256,'B',1,2,0,2,5,2,0,0,'Short chapters on why smart people do odd things with money.'],

['Becoming','Michelle Obama',448,'M',3,0,1,0,3,2,0,0,'From Chicago\'s South Side to the White House, warm and frank.'],
['Born a Crime','Trevor Noah',304,'M',2,1,2,0,5,2,2,1,'Growing up in South Africa as proof of a crime, and somehow very funny.'],
['When Breath Becomes Air','Paul Kalanithi',256,'M',3,2,0,0,3,4,3,0,'A surgeon becomes the patient and asks what makes a life worth living.'],
['Educated','Tara Westover',352,'M',2,1,2,0,4,3,3,0,'A girl raised off the grid walks into a classroom at seventeen. Includes family abuse.'],
['Atomic Habits','James Clear',320,'M',0,1,0,3,4,1,0,0,'Tiny changes, made stubbornly easy.'],
['Outlive','Peter Attia',496,'M',0,3,0,3,2,4,1,0,'The long, careful case for training now for the decades ahead.'],
['Man\'s Search for Meaning','Viktor E. Frankl',165,'M',2,3,0,0,3,4,3,0,'A psychiatrist survives the camps and writes about what kept people going.'],
['Four Thousand Weeks','Oliver Burkeman',288,'M',1,3,0,2,4,3,0,1,'Time management for people who will, in fact, die. Oddly cheering.'],
['Crying in H Mart','Michelle Zauner',256,'M',3,0,1,0,4,2,3,0,'A daughter finds her mother again through Korean food.'],
['The Anthropocene Reviewed','John Green',304,'M',2,3,1,0,3,3,1,2,'Essays that rate the human world on a five-star scale, from sunsets to soda.'],
['Braiding Sweetgrass','Robin Wall Kimmerer',408,'M',2,3,1,0,1,4,0,2,'A botanist writes about plants as teachers, and about gratitude.'],
['Gift from the Sea','Anne Morrow Lindbergh',144,'M',2,2,0,0,2,3,0,0,'A busy mother goes to the beach alone and thinks clearly for once.'],
['Bird by Bird','Anne Lamott',256,'M',2,1,0,2,4,2,1,1,'Advice on writing that turns out to be advice on getting through the day.'],
['Wild','Cheryl Strayed',336,'M',2,0,3,0,4,2,2,1,'A grieving woman walks a thousand miles with boots that don\'t fit.'],
['Tuesdays with Morrie','Mitch Albom',192,'M',3,1,0,0,5,1,2,0,'A dying professor holds one last class, for one student.'],
['Wintering','Katherine May',256,'M',2,2,1,0,2,3,1,1,'On the fallow seasons of a life, and how to rest inside them.'],
['Quiet','Susan Cain',352,'M',1,3,0,1,3,3,0,0,'The power of people who would rather listen first.'],
['Ikigai','Héctor García & Francesc Miralles',208,'M',1,1,0,2,4,1,0,0,'Small habits and reasons for living from a village of very old people.']
].map(b => ({ title:b[0], author:b[1], pages:b[2], shelf:b[3], pull:[b[4],b[5],b[6],b[7]], pace:b[8], depth:b[9], heavy:b[10], odd:b[11], why:b[12] }));

const SHELVES = { F:'Fiction', C:'Faith', B:'Business', M:'Memoir and growth' };

/* Each answer nudges: p = pull [heart, mind, escape, craft], pace, depth, heavy (most you can carry), odd, max pages, shelf bonus, avoid */
const QUIZ = [
{ q:'It\u2019s raining and you have one free hour. What should the book do?', a:[
  ['Make me feel something',{p:[3,0,0,0]}],['Give me something to chew on',{p:[0,3,0,0]}],['Take me far away from here',{p:[0,0,3,0]}],['Help me fix a thing in my life',{p:[0,0,0,3]}]]},
{ q:'Which first line makes you turn the page?', hint:'Go with your gut.', a:[
  ['\u201cMy mother kept every letter except the one that mattered.\u201d',{p:[3,0,1,0]}],['\u201cMost of what we call luck is arithmetic we haven\u2019t done.\u201d',{p:[0,3,0,1]}],['\u201cThe map was wrong, which is how we knew it was genuine.\u201d',{p:[0,1,3,0],odd:1}],['\u201cStart with the drawer you\u2019re most afraid to open.\u201d',{p:[1,0,0,3]}]]},
{ q:'Honestly, how do you read?', hint:'No one is checking. Well, your friends are, but not yet.', a:[
  ['Five pages, then asleep',{pace:1,tempo:-2}],['Ten minutes between meetings',{pace:1,max:330,tempo:2}],['A few chapters whenever I can',{tempo:0}],['All weekend, cancel my plans',{depth:1,tempo:1,long:1}]]},
{ q:'Think of the last book you gave up on. What went wrong?', a:[
  ['It took forever to get going',{pace:2}],['It was too shallow',{depth:2,pace:-1,tempo:-1}],['It was too sad',{heavy:-1}],['It could have been an email',{max:300,p:[1,0,1,0]}]]},
{ q:'A friend calls you in tears. What\u2019s your first move?', a:[
  ['Just sit with them',{p:[2,0,0,0]}],['Ask what really happened',{p:[0,2,0,0],depth:1}],['Get them laughing and out of the house',{p:[0,0,2,0],pace:1}],['Make a plan, with steps',{p:[0,0,0,2]}]]},
{ q:'How much heaviness can you carry right now?', a:[
  ['Keep it light, please',{heavy:0,set:1}],['A lump in the throat is fine',{heavy:1,set:1}],['Some real sorrow, if it\u2019s worth it',{heavy:2,set:1}],['Break my heart',{heavy:3,set:1,p:[1,0,0,0]}]]},
{ q:'At dinner, you order\u2026', a:[
  ['The dish I always get',{odd:-2}],['A new dish at a place I trust',{odd:0}],['Whatever the next table is having',{odd:1}],['The thing nobody can pronounce',{odd:2}]]},
{ q:'When you close the last page, what should be different?', a:[
  ['I feel less alone',{p:[2,0,0,0]}],['I understand something I didn\u2019t',{p:[0,2,0,0],depth:1}],['I feel rested',{p:[0,0,2,0],heavyCap:1}],['I know what to do on Monday',{p:[0,0,0,2],bonus:'B'}],['I feel closer to God',{p:[1,1,0,0],bonus:'C'}]]},
{ q:'How thick should it be?', a:[
  ['Thin enough for a handbag',{max:215,hardMax:1}],['Normal book size',{max:350}],['Surprise me',{max:9999}]]},
{ q:'Which shelves may I pull from today?', multi:'shelf', a:[['Fiction and novels','F'],['Faith and Christian living','C'],['Business and leadership','B'],['Memoir, wellness and growth','M']]},
{ q:'Which of these have you read and loved?', hint:'This tells me the most. Skip it if none.', multi:'loved', a:null }
];

const PERSONAS = {
  h1:['The Midnight Confidante','You read for the people. You finish fast, cry in public places and text someone about it at once.','Keep your next book within reach. You grieve endings badly.'],
  h0:['The Slow Burner','You read the way other people keep friends, patiently and for years. You underline kindness.','Ten pages a night suits you better than a deadline.'],
  m1:['The Curious Magpie','You collect ideas and bring them up at dinner. Half your sentences start with \u201cdid you know\u201d.','Read one book to the end before stealing from the next.'],
  m0:['The Deep Diver','You like a book that argues back. You reread paragraphs on purpose.','Write in the margins. Your best thoughts arrive mid-page.'],
  e1:['The Page Bolter','One more chapter is a lie you tell with love. You want out of this world by page five.','Start on a Friday. You know why.'],
  e0:['The World Wanderer','You move into books and learn the street names. You are never in a hurry to come home.','Give a new world fifty pages before you judge the weather.'],
  c1:['The Skimmer-in-Chief','You read between meetings and want the useful part now. You have quoted a book you didn\u2019t finish.','Pick one idea per chapter and use it that same day.'],
  c0:['The Quiet Builder','You read to become someone, one small habit at a time. You actually do the exercises.','Keep one story beside the useful book. You need play too.']
};
const LOVED = ['Project Hail Mary','Pride and Prejudice','The Hobbit','Pachinko','Crazy Rich Asians','And Then There Were None','Mere Christianity','The Hiding Place','Gentle and Lowly','The Screwtape Letters','Atomic Habits','Becoming','Born a Crime','Quiet','Shoe Dog','Good to Great','Thinking, Fast and Slow','Man\'s Search for Meaning'];

const sum = a => a.reduce((x,y)=>x+y,0);
const cos = (a,b) => { const n=Math.sqrt(sum(a.map(x=>x*x))*sum(b.map(x=>x*x))); return n? sum(a.map((x,i)=>x*b[i]))/n : 0; };
const normT = t => String(t).toLowerCase().replace(/^(the|a|an)\s+/,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();

function readTaste(ans) {
  const t = { p:[.5,.5,.5,.5], pace:3, depth:2.5, heavy:1, odd:.8, max:9999, hard:0, tempo:0, bonus:'', shelf:[], loved:[] };
  let adj = 0, cap = 9;
  QUIZ.forEach((q,i) => {
    if (q.multi) { t[q.multi] = ans[i] || []; return; }
    const e = q.a[ans[i]] && q.a[ans[i]][1]; if (!e) return;
    if (e.p) e.p.forEach((v,j)=>t.p[j]+=v);
    if (e.set) t.heavy = e.heavy; else if (e.heavy) adj += e.heavy;
    if (e.heavyCap!=null) cap = e.heavyCap;
    t.pace += e.pace||0; t.depth += e.depth||0; t.odd += (e.odd||0)*.6; t.tempo += e.tempo||0;
    if (e.max) t.max = e.max===9999 ? (t.max===9999?9999:t.max+120) : Math.min(t.max,e.max);
    if (e.hardMax) t.hard = e.max;
    if (e.bonus) t.bonus = e.bonus;
  });
  t.heavy = Math.max(0, Math.min(3, t.heavy+adj, cap));
  if (!t.shelf.length) t.shelf = ['F','C','B','M'];
  return t;
}
function personaOf(t) {
  const i = t.p.indexOf(Math.max(...t.p));
  return 'hmec'[i] + ((t.tempo>0 || (t.tempo===0 && t.pace>3)) ? '1':'0');
}
const likeness = (a,b) => cos([...a.pull,a.pace*.4,a.depth*.4,a.heavy*.5,a.odd*.5],[...b.pull,b.pace*.4,b.depth*.4,b.heavy*.5,b.odd*.5]) + (a.shelf===b.shelf?.06:0);

/* rated: [{title,rating}] from finished books. skips: [{title,why}] */
function recommend(t, rated, skips, owned) {
  const find = x => BOOKS.find(b=>normT(b.title)===normT(x));
  const loved = [...t.loved.map(find), ...rated.filter(r=>r.rating>=4).map(r=>find(r.title))].filter(Boolean);
  const cold = [...rated.filter(r=>r.rating<=2).map(r=>find(r.title)), ...skips.filter(s=>s.why==='mood').map(s=>find(s.title))].filter(Boolean);
  const out = new Set([...t.loved, ...rated.map(r=>r.title), ...skips.map(s=>s.title), ...owned].map(normT));
  let heavy=t.heavy, max=t.max;
  skips.forEach(s=>{ const b=find(s.title); if(!b) return; if(s.why==='heavy') heavy=Math.max(0,Math.min(heavy,b.heavy-1)); if(s.why==='long') max=Math.min(max,Math.max(150,b.pages-40)); });
  const scored = BOOKS.filter(b=>t.shelf.includes(b.shelf) && !out.has(normT(b.title))).map(b=>{
    let s = cos(t.p,b.pull)*50;
    s -= Math.abs(t.pace-b.pace)*3.5 + Math.abs(t.depth-b.depth)*3 + Math.abs(t.odd-b.odd)*2.5;
    if (b.heavy>heavy) s -= (b.heavy-heavy)*18; else if (heavy===3 && b.heavy>=2) s += 5;
    if (b.pages>max) s -= Math.min(40,(b.pages-max)*(t.hard?.5:.12));
    if (t.bonus===b.shelf) s += 14;
    let twin=null, best=0;
    loved.forEach(l=>{ const k=likeness(l,b); if(k>best){best=k;twin=l;} });
    if (twin) s += Math.max(0,best-.7)*60;
    cold.forEach(c=>{ s -= Math.max(0,likeness(c,b)-.85)*50; });
    return { b, s, twin: best>.9?twin:null, heavy, max };
  }).sort((x,y)=>y.s-x.s);
  const top = scored[0]; if (!top) return [];
  const second = scored.slice(1).find(x=>x.b.shelf!==top.b.shelf && x.s>top.s-22) || scored[1];
  const third = scored.filter(x=>x!==top&&x!==second).slice(0,12).sort((a,b)=>b.b.odd*6+b.s-(a.b.odd*6+a.s))[0];
  return [top,second,third].filter(Boolean).map((x,i)=>({ book:x.b, kind:['Best match','Close second','Wild card'][i], reasons:reasons(t,x) }));
}
function reasons(t,x) {
  const b=x.b, r=[], i=t.p.indexOf(Math.max(...t.p));
  const all=[['There is plenty of heart in it.','You want to feel something, and this is all heart.'],['There is real thinking in it.','You asked for something to chew on, and this one argues well.'],['It gets you out of the house.','You wanted to be taken away, and this one goes far.'],['You\u2019ll come away with something to use.','You want something you can use, and this is practical.']];
  if (x.twin) r.push('You loved '+x.twin.title+', and this has a similar spirit.');
  if (b.pull[i]>=2) r.push(all[i][b.pull[i]-2]);
  if (t.bonus==='C'&&b.shelf==='C') r.push('You want to finish it closer to God.');
  if (t.pace>=4&&b.pace>=4) r.push('It moves quickly, so you won\u2019t stall.');
  if (t.depth>=3.5&&b.depth>=4) r.push('It has the depth you missed last time.');
  if (b.pages<=230) r.push('It\u2019s short, about '+b.pages+' pages.');
  if (b.heavy===0&&x.heavy<=1) r.push('It won\u2019t weigh on you.');
  if (b.heavy>=3) r.push('Heads-up: it deals with painful things.');
  if (!r.length) r.push('It sits a step outside your usual, on purpose.');
  return r.slice(0,3);
}
function clues(b) {
  const c=[]; c.push(['Warm','Clever','Far away','Useful'][b.pull.indexOf(Math.max(...b.pull))]);
  c.push(b.pace>=4?'Quick':b.pace<=2?'Unhurried':'Steady'); c.push(b.heavy>=2?'Bring tissues':b.odd>=2?'A little strange':b.pages<230?'Slim':'Good company'); return c;
}
