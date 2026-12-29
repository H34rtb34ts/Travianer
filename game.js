(()=>{
const canvas=document.getElementById('world'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const defaults={x:0,y:0,wood:20,stone:10,food:10,coins:50,xp:0,level:1,house:1,quests:[],name:"Stefan",visited:[],friend:0};
let s={...defaults};try{s={...defaults,...JSON.parse(localStorage.getItem('travi_save')||'{}')}}catch(e){}
const W=13,H=11,tw=48,th=24;let selected=null,tab='worldtab',toastTimer;
const places=[
 {id:'home',x:3,y:3,name:'Dein Haus',emoji:'🏡',kind:'house',desc:'Dein eigenes kleines Zuhause.'},
 {id:'tavern',x:8,y:3,name:'Zur fröhlichen Ziege',emoji:'🍺',kind:'tavern',desc:'In der Taverne treffen sich die Bewohner.'},
 {id:'market',x:9,y:7,name:'Marktplatz',emoji:'🏪',kind:'market',desc:'Hier handelt Konrad mit Waren.'},
 {id:'farm',x:3,y:8,name:'Bauernhof',emoji:'🌾',kind:'farm',desc:'Auf den Feldern wächst Nahrung.'},
 {id:'smith',x:6,y:6,name:'Schmiede',emoji:'⚒️',kind:'smith',desc:'Hier werden Werkzeuge hergestellt.'}
];
const npcs=[
 {id:'hans',x:5,y:4,name:'Hans',emoji:'👨‍🌾',job:'Bauer',say:'Grüß dich! Auf dem Feld gibt es immer etwas zu tun. Bring mir 30 Holz, dann gebe ich dir ein paar Taler.'},
 {id:'anna',x:7,y:5,name:'Anna',emoji:'👩‍🍳',job:'Köchin',say:'Hallo! Ich koche für das ganze Dorf. Frische Nahrung kann ich immer gebrauchen.'},
 {id:'konrad',x:10,y:6,name:'Konrad',emoji:'🧔',job:'Händler',say:'Willkommen! Auf meinem Markt kannst du Waren kaufen und verkaufen.'}
];
function save(){try{localStorage.setItem('travi_save',JSON.stringify(s))}catch(e){}}
function msg(t){$('toast').textContent=t;$('toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.display='none',2300)}
function xp(n){s.xp+=n;while(s.xp>=s.level*100){s.xp-=s.level*100;s.level++;msg('Du bist jetzt Level '+s.level+'!')}}
function ui(){
 ['wood','stone','food'].forEach(k=>$(k).textContent=s[k]);$('coins').textContent=s.coins;
 $('level').textContent='Level '+s.level+' · '+(s.level<3?'Anfänger':s.level<6?'Lehrling':'Geselle');
 $('place').textContent=selected?selected.name:'Dorfplatz';
 renderPanel();draw();
}
function resize(){const r=canvas.getBoundingClientRect();canvas.width=Math.floor(r.width*devicePixelRatio);canvas.height=Math.floor(r.height*devicePixelRatio);ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);draw()}
function iso(x,y){const w=canvas.clientWidth,h=canvas.clientHeight;return {x:w/2+(x-y)*tw/2,y:35+(x+y)*th/2}}
function diamond(x,y,color,stroke='#56784c'){const p=iso(x,y);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+tw/2,p.y+th/2);ctx.lineTo(p.x,p.y+th);ctx.lineTo(p.x-tw/2,p.y+th/2);ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}
function tree(x,y){const p=iso(x,y);ctx.fillStyle='#75502e';ctx.fillRect(p.x-3,p.y+4,6,13);ctx.font='27px serif';ctx.textAlign='center';ctx.fillText('🌳',p.x,p.y+8)}
function draw(){
 if(!canvas.clientWidth)return;const w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);
 let sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#a8d5e0');sky.addColorStop(.58,'#d7e4c1');sky.addColorStop(.59,'#80aa68');sky.addColorStop(1,'#699454');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)diamond(x,y,(x+y)%2?'#91b76e':'#9bc17b');
 // Wege
 for(let x=1;x<12;x++)diamond(x,5,'#c6ad7d','#aa9063');
 for(let y=1;y<10;y++)diamond(6,y,'#c6ad7d','#aa9063');
 [[0,1],[1,1],[11,1],[12,2],[0,8],[1,9],[11,9],[12,8]].forEach(a=>tree(...a));
 // Häuser und Gebäude in Tiefenreihenfolge
 const buildings=[...places].sort((a,b)=>(a.x+a.y)-(b.x+b.y));
 buildings.forEach(o=>{let p=iso(o.x,o.y);ctx.save();ctx.textAlign='center';ctx.font='35px serif';ctx.fillText(o.emoji,p.x,p.y-4);ctx.font='bold 10px Arial';ctx.fillStyle='#3d2c1e';ctx.fillText(o.name,p.x,p.y+20);if(selected?.id===o.id){ctx.strokeStyle='#fff4a8';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(p.x,p.y+5,27,15,0,0,Math.PI*2);ctx.stroke()}ctx.restore()});
 npcs.forEach(n=>{let p=iso(n.x,n.y);ctx.textAlign='center';ctx.font='25px serif';ctx.fillText(n.emoji,p.x,p.y+3);ctx.font='bold 10px Arial';ctx.fillStyle='#2e251b';ctx.fillText(n.name,p.x,p.y+16)});
 let p=iso(s.x+6,s.y+5);ctx.textAlign='center';ctx.font='26px serif';ctx.fillText('🧑',p.x,p.y+3);ctx.font='bold 9px Arial';ctx.fillStyle='#fff';ctx.fillText('Du',p.x,p.y+14);
}
function move(dx,dy){s.x=Math.max(-4,Math.min(5,s.x+dx));s.y=Math.max(-4,Math.min(5,s.y+dy));selected=null;ui();save()}
document.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{let m=b.dataset.move;move(m==='left'?-1:m==='right'?1:0,m==='up'?-1:m==='down'?1:0)});
canvas.addEventListener('click',e=>{
 const r=canvas.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;
 let all=[...places,...npcs].map(o=>({...o,p:iso(o.x,o.y)})).sort((a,b)=>Math.hypot(a.p.x-mx,a.p.y-my)-Math.hypot(b.p.x-mx,b.p.y-my));
 let hit=all.find(o=>Math.hypot(o.p.x-mx,o.p.y-my)<35);
 if(hit){selected=hit;msg(hit.name+' ausgewählt');ui()}else{let best=null,dist=1e9;for(let y=0;y<H;y++)for(let x=0;x<W;x++){let p=iso(x,y),d=Math.hypot(p.x-mx,p.y+12-my);if(d<dist){dist=d;best={x,y}}}if(best){s.x=Math.max(-4,Math.min(5,best.x-6));s.y=Math.max(-4,Math.min(5,best.y-5));selected=null;ui();save()}}
});
function actionButton(label,sub,fn){return `<div class="row"><div><b>${label}</b><div class="small">${sub}</div></div><button class="action" data-act="${fn}">Tun</button></div>`}
function renderPanel(){
 const p=$('panel');if(tab==='worldtab'){
 if(!selected){p.innerHTML=`<h2>Dorfplatz</h2><p>Willkommen in deinem Dorf. Tippe auf ein Gebäude oder einen Bewohner, um mehr zu erfahren. Mit den Pfeilen kannst du deine Figur bewegen.</p><div class="row"><b>Dein Haus</b><span class="small">Stufe ${s.house}</span></div><p class="small">Entdecke die Gebäude und sprich mit den Bewohnern.</p>`;return}
 let o=selected;
 if(o.kind==='house')p.innerHTML=`<h2>${o.name}</h2><p>${o.desc}</p><p>Dein Haus ist Stufe ${s.house}. Hier kannst du es verbessern.</p>${actionButton('Haus ausbauen',`${s.house*20} Holz · ${s.house*10} Stein · ${s.house*20} Taler`,'upgrade')}`;
 else if(o.kind==='market')p.innerHTML=`<h2>Marktplatz</h2><p>Konrad bietet Waren an. Alle Preise werden mit erspielten Talern bezahlt.</p>${actionButton('5 Holz kaufen','15 Taler','buywood')}${actionButton('3 Stein kaufen','15 Taler','buystone')}${actionButton('5 Nahrung kaufen','10 Taler','buyfood')}${actionButton('5 Holz verkaufen','10 Taler','sellwood')}`;
 else if(o.kind==='farm')p.innerHTML=`<h2>Bauernhof</h2><p>${o.desc}</p>${actionButton('Feldarbeit','+4 Nahrung · +10 XP','farmwork')}`;
 else if(o.kind==='smith')p.innerHTML=`<h2>Schmiede</h2><p>${o.desc}</p>${actionButton('Einfache Arbeit','+10 Taler · +10 XP','work')}`;
 else if(o.kind==='tavern')p.innerHTML=`<h2>Zur fröhlichen Ziege</h2><p>Die Taverne ist ein Treffpunkt der Dorfbewohner. Anna erzählt dir, was im Dorf los ist.</p>${actionButton('Mit Anna sprechen','Ein Gespräch beginnen','anna')}`;
 else p.innerHTML=`<h2>${o.name}</h2><p>${o.job}</p><div id="dialog">${o.say}</div>${actionButton('Freundlich verabschieden','+5 XP','talk')}`;
 }else if(tab==='char'){p.innerHTML=`<h2>Dein Charakter</h2><p>🧑 <b>${s.name}</b> · Level ${s.level}</p><p>Erfahrung: ${s.xp} / ${s.level*100} XP</p><p>Beruf: Noch nicht gewählt</p><p>Dein Abenteuer hat gerade erst begonnen. Berufe und Kleidung werden im weiteren Ausbau ergänzt.</p><button class="action" id="rename">Namen ändern</button>`}
 else if(tab==='bag'){p.innerHTML=`<h2>Inventar</h2>${[['🪵','Holz',s.wood],['🪨','Stein',s.stone],['🌾','Nahrung',s.food],['🪙','Taler',s.coins]].map(a=>`<div class="row"><span>${a[0]} ${a[1]}</span><b>${a[2]}</b></div>`).join('')}<p class="small">Gegenstände und Ausrüstung werden in späteren Ausbaustufen ergänzt.</p>`}
 else {p.innerHTML=`<h2>Aufgaben</h2><p>Hilf den Dorfbewohnern und verdiene Belohnungen.</p>${questRow(0,'Ein neues Zuhause','Baue dein Haus auf Stufe 2 aus.',s.house>=2,30,40)}${questRow(1,'Holz für Hans','Sammle insgesamt 30 Holz.',s.wood>=30,20,25)}${questRow(2,'Vorräte für Anna','Besorge 20 Nahrung.',s.food>=20,15,20)}${questRow(3,'Material für Konrad','Besorge 20 Stein.',s.stone>=20,25,20)}`}
 p.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>doAction(b.dataset.act));
 const rn=p.querySelector('#rename');if(rn)rn.onclick=()=>{let n=prompt('Name deiner Figur',s.name);if(n?.trim()){s.name=n.trim();save();renderPanel()}};
}
function questRow(i,n,d,ok,c,x){return `<div class="row"><div><b>${n}</b><div class="small">${d}</div><div class="small">Belohnung: ${c} Taler · ${x} XP</div></div><button class="action" data-act="q${i}" ${s.quests.includes(i)?'disabled':''}>${s.quests.includes(i)?'Erledigt':'Prüfen'}</button></div>`}
function doAction(a){
 const done=(t)=>{msg(t);save();ui()};
 if(a==='upgrade'){let w=s.house*20,st=s.house*10,c=s.house*20;if(s.wood<w||s.stone<st||s.coins<c)return msg('Dir fehlen Baumaterialien oder Taler.');s.wood-=w;s.stone-=st;s.coins-=c;s.house++;xp(25);done('Dein Haus wurde ausgebaut!')}
 else if(a==='farmwork'){s.food+=4;xp(10);done('Du hast 4 Nahrung geerntet.')}
 else if(a==='work'){s.coins+=10;xp(10);done('Du verdienst 10 Taler.')}
 else if(a==='talk'||a==='anna'){s.friend++;xp(5);done('Ein nettes Gespräch. +5 XP')}
 else if(a.startsWith('buy')||a.startsWith('sell')){let map={buywood:['wood',5,15],buystone:['stone',3,15],buyfood:['food',5,10],sellwood:['wood',5,10]};let [k,n,c]=map[a];if(a.startsWith('buy')){if(s.coins<c)return msg('Nicht genügend Taler.');s.coins-=c;s[k]+=n}else{if(s[k]<n)return msg('Nicht genügend Waren.');s[k]-=n;s.coins+=c}done('Handel abgeschlossen.')}
 else if(a.startsWith('q')){let i=Number(a.slice(1)),checks=[s.house>=2,s.wood>=30,s.food>=20,s.stone>=20],rewards=[[30,40],[20,25],[15,20],[25,20]];if(s.quests.includes(i))return;if(!checks[i])return msg('Aufgabe noch nicht erfüllt.');s.quests.push(i);s.coins+=rewards[i][0];xp(rewards[i][1]);done('Aufgabe abgeschlossen!')}
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));selected=null;renderPanel()});
window.addEventListener('resize',resize);resize();ui();
})();