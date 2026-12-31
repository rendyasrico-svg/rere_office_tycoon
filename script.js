const KEY='rereOffice';
let S={money:500,gem:20,xp:0,lv:1,desks:[{lv:1,emp:1}],printer:0,decor:0,research:0,floor:1,task:0,boost:0,t:Date.now()};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const $=id=>document.getElementById(id);
const fmt=n=>n>=1e9?(n/1e9).toFixed(2)+'M':n>=1e6?(n/1e6).toFixed(2)+'jt':Math.floor(n).toLocaleString('id-ID');
const mult=()=>(1+.1*S.decor+.25*S.research+.15*S.printer)*S.floor*(Date.now()<S.boost?2:1);
const deskRate=d=>d.emp?300*d.lv*mult():0;
/* tiap lantai menyimpan mejanya sendiri */
function siapkan(){
  S.lantai=S.lantai||[];
  S.maks=Math.max(S.maks||1,S.floor);
  for(let f=0;f<S.maks;f++)if(!S.lantai[f])S.lantai[f]=[{lv:1,emp:1}];
  S.lantai[S.floor-1]=S.desks;
}
/* semua lantai tetap menghasilkan uang */
const rate=()=>{
  siapkan();
  return S.lantai.reduce((t,meja,f)=>t+meja.reduce((a,d)=>a+deskRate(d)/S.floor*(f+1),0),0);
};
const cost={
  build:()=>400*2.2**(S.desks.length-1),
  hire:()=>300*1.8**S.desks.filter(d=>d.emp).length,
  up:d=>200*1.6**(d.lv-1),
  decor:()=>1500*2**S.decor,
  research:()=>4000*2.5**S.research,
  printer:()=>1000*3**S.printer,
  floor:()=>100000*3**((S.maks||1)-1)
};
const TASKS=[
  ['Rekrut 2 karyawan',()=>S.desks.filter(d=>d.emp).length>=2],
  ['Pasang 1 printer',()=>S.printer>=1],
  ['Punya 4 meja',()=>S.desks.length>=4],
  ['Upgrade 3 meja ke Lv.5',()=>S.desks.filter(d=>d.lv>=5).length>=3],
  ['Riset 2 kali',()=>S.research>=2],
  ['Buka lantai 2',()=>S.maks>=2]
];
/* peta kantor: titik tengah tiap meja pada kantor.webp (1344x1792) */
const SLOTS=[[700,710],[1010,805],[615,935],[1000,1055],[460,1135],[855,1275]];
const tag=(x,y,t,f)=>`<rect x="${x-115}" y="${y-30}" width="230" height="58" rx="29" fill="${f}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y+11}" font-size="34" font-weight="700" fill="#fff" text-anchor="middle">${t}</text>`;
/* posisi kursi, warna baju, dan warna rambut karyawan */
const KURSI=[[605,755],[920,862],[505,968],[900,1100],[355,1188],[750,1352]];
const BAJU=['#3f62b5','#c0455a','#2f8f7e','#7a4fb0','#d98324','#e8e2d6'];
const RAMBUT=['#2b1b12','#5a2f18','#151515','#8a4b22','#2b1b12','#151515'];
function orang(i){
  const [x,y]=KURSI[i];
  return `<g transform="translate(${x} ${y})"><g class="kerja">
    <path d="M28 -22Q70 -12 88 -34" stroke="${BAJU[i]}" stroke-width="20" fill="none" stroke-linecap="round"/>
    <circle cx="90" cy="-36" r="10" fill="#eab28a"/>
    <path d="M-42 28Q-46 -48 4 -54Q50 -50 46 24Q2 46 -42 28Z" fill="${BAJU[i]}"/>
    <path d="M-42 28Q-46 -48 4 -54Q-16 -20 -12 38Z" fill="#0003"/>
    <rect x="-2" y="-68" width="22" height="20" fill="#eab28a"/>
    <circle cx="10" cy="-86" r="31" fill="#eab28a"/>
    <path d="M-22 -82Q-26 -124 12 -121Q45 -119 42 -88Q28 -92 24 -106Q26 -66 2 -57Q-20 -60 -22 -82Z" fill="${RAMBUT[i]}"/>
  </g></g>`;
}
function desk(d,i){
  const [x,y]=SLOTS[i];
  if(!d){
    if(i!==S.desks.length)return tag(x,y,'🔒 Terkunci','#555a6e');
    const s=`<g onclick="tapDesk(${i})"><ellipse cx="${x}" cy="${y+20}" rx="180" ry="115" fill="transparent"/>${tag(x,y,'+ Meja $'+fmt(cost.build()),'#3656a8')}</g>`;
    return s;
  }
  const c=d.emp?cost.up(d):cost.hire();
  let s=`<g onclick="tapDesk(${i})"><ellipse cx="${x}" cy="${y+20}" rx="180" ry="115" fill="transparent"/>`;
  if(d.emp)s+=orang(i)+tag(x,y-105,'+$'+fmt(deskRate(d))+'/mnt','#268a45')+`<text class="koin" x="${x+140}" y="${y-60}" font-size="60">🪙</text>`;
  return s+tag(x,y+85,(d.emp?'⬆ $':'Rekrut $')+fmt(c),S.money<c?'#555a6e':'#3656a8')+'</g>';
}
/* hiasan yang muncul tiap kali beli Dekorasi dan Printer */
const HIASAN=[['🪴',190,1180,110],['🏆',1170,1000,85],['🖼️',230,450,110],['🐠',1150,1400,100],['🎈',1185,640,120],['🧸',170,1450,95]];
function hias(){
  const ada=HIASAN.slice(0,S.decor);
  if(S.printer)ada.push(['🖨️',1060,1430,130]);
  return ada.map(([e,x,y,u])=>`<text x="${x}" y="${y}" font-size="${u}" text-anchor="middle" pointer-events="none">${e}</text>`).join('');
}
let lastMap='';
function drawOffice(){
  if(!$('ov'))$('office').innerHTML='<svg viewBox="0 40 1344 1680" preserveAspectRatio="xMidYMid meet"><image href="kantor.webp" width="1344" height="1792"/><g id="ov"></g></svg>';
  const h=hias()+SLOTS.map((p,i)=>desk(S.desks[i],i)).join('');
  $('office').querySelector('image').style.filter=`hue-rotate(${(S.floor-1)*70}deg)`;
  if(h!==lastMap)$('ov').innerHTML=lastMap=h;
}
/* suara dibuat langsung oleh browser, tanpa file audio */
let audio;
function bunyi(nada){
  if(S.mute||S.vs===0)return;
  try{
    audio=audio||new (window.AudioContext||window.webkitAudioContext)();
    audio.resume();
    nada.forEach((f,i)=>{
      const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.09;
      o.type='triangle';o.frequency.value=f;
      g.gain.setValueAtTime(Math.max(.001,.4*(S.vs??1)),t);g.gain.exponentialRampToValueAtTime(.001,t+.15);
      o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.15);
    });
  }catch(e){}
}
function tugas(){
  if(TASKS[S.task])return TASKS[S.task];
  const target=10000*3**(S.task-TASKS.length);
  return ['Capai penghasilan $'+fmt(target)+'/mnt',()=>rate()>=target];
}
let timer;
function toast(t){$('msg').textContent=t;$('msg').style.opacity=1;clearTimeout(timer);timer=setTimeout(()=>$('msg').style.opacity=0,1800)}
function pay(c){
  if(S.money<c){bunyi([220,160]);toast('Uang kurang, butuh $'+fmt(c));return false}
  S.money-=c;S.xp+=10;bunyi([880,1320]);koinMuncrat();
  if(S.xp>=S.lv*40){S.xp=0;S.lv++;S.gem+=3;toast('Naik ke level '+S.lv+'! +3 permata')}
  return true;
}
function tapDesk(i){
  const d=S.desks[i];
  if(!d){if(pay(cost.build()))S.desks.push({lv:1,emp:0})}
  else if(!d.emp){if(pay(cost.hire()))d.emp=1}
  else if(pay(cost.up(d)))d.lv++;
  render();
}
const MENU=[
  ['🖨️ Printer',cost.printer,()=>S.printer++],
  ['🛋️ Dekorasi',cost.decor,()=>S.decor++],
  ['🧪 Riset',cost.research,()=>S.research++],
  ['🏢 Lantai baru',cost.floor,()=>{S.maks++;S.floor=S.maks;S.desks=S.lantai[S.maks-1]=[{lv:1,emp:1}]},()=>S.lantai[S.maks-1].length>=6]
];
function buy(i){
  const [,c,act,req]=MENU[i];
  if(req&&!req())return toast('Bangun 6 meja dulu');
  if(pay(c()))act();
  render();
}
function boost(){
  if(Date.now()<S.boost)return toast('Bonus masih aktif');
  if(S.gem<5)return toast('Permata kurang');
  S.gem-=5;bunyi([440,660,990]);S.boost=Date.now()+60000;render();
}
function checkTask(){
  const t=tugas();
  if(t[1]()){S.task++;S.gem+=5;bunyi([660,880,1100,1320]);toast('Tugas selesai: '+t[0]+'. +5 permata')}
}
function pindah(n){
  siapkan();
  if(n<1)return toast('Ini sudah lantai paling bawah');
  if(n>S.maks)return toast('Lantai '+n+' belum dibuka. Beli lewat tombol Lantai baru');
  S.floor=n;S.desks=S.lantai[n-1];bunyi([392,523]);render();
}
function render(){
  siapkan();
  checkTask();
  drawOffice();
  $('menu').innerHTML=MENU.map(([n,c],i)=>`<button class="${S.money<c()?'no':''}" onclick="buy(${i})">${n}<br>$${fmt(c())}</button>`).join('')
    +`<button onclick="boost()">⚡ Uang x2<br>5 💎</button><button onclick="reset()" id="rs">↺ Ulang<br>dari awal</button>`;
  const t=tugas();
  $('tasks').textContent=`📋 Tugas: ${t[0]} · Lantai ${S.floor}`;
  hud();save();
}
function hud(){
  $('lv').textContent='⭐ Lv.'+S.lv;
  $('money').textContent='💵 $'+fmt(S.money);
  $('rate').textContent='📈 $'+fmt(rate())+'/mnt';
  $('gem').textContent='💎 '+S.gem;
  $('xp').firstChild.style.width=S.xp/(S.lv*40)*100+'%';
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let sure=0;
function reset(){
  if(Date.now()-sure>3000){sure=Date.now();return toast('Ketuk lagi untuk menghapus progres')}
  try{localStorage.removeItem(KEY)}catch(e){}
  S={money:500,gem:20,xp:0,lv:1,desks:[{lv:1,emp:1}],printer:0,decor:0,research:0,floor:1,task:0,boost:0,t:Date.now()};
  render();
}
/* pendapatan offline, maksimal 2 jam */
const away=Math.min((Date.now()-S.t)/60000,120);
if(away>1){const g=rate()*away;S.money+=g;toast('Selama kamu pergi: +$'+fmt(g))}
S.t=Date.now();
let n=0;
setInterval(()=>{
  const now=Date.now();
  S.money+=rate()*(now-S.t)/60000;S.t=now;
  hud();
  if(++n%5===0)render();
},200);
render();

/* efek koin di titik yang diketuk */
let sentuh={x:innerWidth/2,y:innerHeight/2};
addEventListener('pointerdown',e=>sentuh={x:e.clientX,y:e.clientY},true);
function koinMuncrat(){
  for(let i=0;i<8;i++){
    const k=document.createElement('span');
    k.className='muncrat';k.textContent=i%2?'🪙':'✨';
    k.style.cssText=`left:${sentuh.x}px;top:${sentuh.y}px;--x:${Math.cos(i*.785)*70}px;--y:${Math.sin(i*.785)*70}px`;
    document.body.appendChild(k);
    setTimeout(()=>k.remove(),600);
  }
}
/* musik latar: melodi, bass, dan ketukan */
const MELODI=[523,659,784,659,880,784,659,587,523,659,784,1047,880,784,659,0,
              440,523,659,523,698,659,523,440,392,494,587,784,698,587,494,0];
const BASS=[131,110,87,98];
let ketukan=0;
function nada(f,lama,keras,jenis){
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.type=jenis;o.frequency.value=f;
  g.gain.setValueAtTime(Math.max(.001,keras*3*(S.vm??1)),t);g.gain.exponentialRampToValueAtTime(.001,t+lama);
  o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+lama);
}
setInterval(()=>{
  if(S.mute||S.vm===0||!audio||document.hidden)return;
  const n=ketukan++,m=MELODI[n%MELODI.length];
  if(m)nada(m,.3,.09,'triangle');
  if(n%4===0)nada(BASS[(n/8|0)%4],.8,.18,'sine');
  if(n%2===1)nada(3000,.03,.02,'square');
},260);
/* koper bonus muncul tiap 30 detik, hilang setelah 8 detik */
setInterval(()=>{
  if(document.hidden||$('buka'))return;
  const k=document.createElement('button');
  k.className='koper';k.textContent='💼';
  k.style.top=20+Math.random()*50+'%';
  k.onclick=()=>{
    const g=Math.max(500,rate()/2);
    S.money+=g;bunyi([784,988,1175,1568]);koinMuncrat();toast('Bonus +$'+fmt(g));k.remove();render();
  };
  document.querySelector('main').appendChild(k);
  setTimeout(()=>k.remove(),8000);
},30000);
/* celetukan karyawan */
const KATA=['Deadline nih!','Kopi dulu ☕','Ide bagus!','Gajian kapan, Bos?','Beres! ✅','Lembur lagi?'];
const acak=a=>a[Math.random()*a.length|0];
setInterval(()=>{
  const ada=S.desks.map((d,i)=>d.emp?i:-1).filter(i=>i>=0);
  if(document.hidden||$('buka')||!ada.length||!$('ov'))return;
  const [x,y]=KURSI[acak(ada)];
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');
  g.setAttribute('pointer-events','none');
  g.innerHTML=`<rect x="${x-180}" y="${y-200}" width="360" height="64" rx="32" fill="#fff"/><text x="${x}" y="${y-157}" font-size="34" fill="#1d2a4d" text-anchor="middle" font-weight="700">${acak(KATA)}</text>`;
  $('ov').parentNode.appendChild(g);
  setTimeout(()=>g.remove(),2500);
},7000);
/* layar pembuka */
const buka=document.createElement('div');
buka.id='buka';
buka.innerHTML='<h1>Rere Office Tycoon</h1><p>Ketuk meja untuk rekrut dan upgrade.<br>Uang bertambah sendiri.<br>Selesaikan tugas untuk dapat 💎.</p><button>Mulai</button>';
buka.querySelector('button').onclick=()=>{bunyi([523,659,784]);buka.remove()};
document.body.appendChild(buka);

/* tombol pindah lantai */
const lift=document.createElement('div');
lift.id='lift';
lift.innerHTML='<button aria-label="Naik lantai">⬆</button><button aria-label="Turun lantai">⬇</button>';
lift.children[0].onclick=()=>pindah(S.floor+1);
lift.children[1].onclick=()=>pindah(S.floor-1);
document.querySelector('main').appendChild(lift);

/* CEO dan Manager di sofa, memantau karyawan */
function bos(x,y,jas,rambut,nama){
  return `<g transform="translate(${x} ${y})"><g class="kerja">
    <path d="M-52 34Q-56 -52 2 -58Q62 -52 56 34Q2 58 -52 34Z" fill="${jas}"/>
    <path d="M-52 34Q-56 -52 2 -58Q-22 -20 -18 45Z" fill="#0003"/>
    <rect x="-10" y="-74" width="24" height="22" fill="#eab28a"/>
    <circle cx="4" cy="-96" r="35" fill="#eab28a"/>
    <path d="M-31 -92Q-36 -140 6 -135Q42 -133 38 -102Q22 -104 16 -119Q20 -76 -6 -62Q-30 -66 -31 -92Z" fill="${rambut}"/>
  </g>
  <rect x="-80" y="4" width="160" height="50" rx="25" fill="#ffc83d" stroke="#fff" stroke-width="3"/>
  <text y="40" font-size="32" font-weight="700" fill="#1d2a4d" text-anchor="middle">${nama}</text></g>`;
}
const sofa=document.createElementNS('http://www.w3.org/2000/svg','g');
sofa.setAttribute('pointer-events','none');
sofa.innerHTML=bos(285,1390,'#22263a','#8d8d95','CEO')+bos(420,1465,'#6b2f3a','#2b1b12','Manager');
$('ov').parentNode.appendChild(sofa);

/* menu hamburger */
const garis=document.createElement('button');
garis.id='garis';garis.textContent='☰';garis.setAttribute('aria-label','Buka menu');
document.querySelector('main').appendChild(garis);
const panel=document.createElement('div');
panel.id='panel';panel.hidden=true;
document.body.appendChild(panel);
function isiPanel(info){
  panel.innerHTML=`<div><h2>Menu</h2>
    <button data-a="cara">📖 Cara bermain</button>
    <button data-a="suara">${S.mute?'🔇 Suara mati':'🔊 Suara hidup'}</button>
    <label>🎵 Musik<input type="range" data-v="vm" min="0" max="1" step="0.1" value="${S.vm??1}"></label>
    <label>🔔 Efek suara<input type="range" data-v="vs" min="0" max="1" step="0.1" value="${S.vs??1}"></label>
    <button data-a="stat">📊 Statistik</button>
    <button data-a="ulang">↺ Ulang dari awal</button>
    <p>${info||''}</p>
    <button data-a="tutup">Tutup</button></div>`;
}
garis.onclick=()=>{isiPanel();panel.hidden=false};
panel.onclick=e=>{
  const a=e.target===panel?'tutup':e.target.dataset.a;
  if(a==='tutup')panel.hidden=true;
  if(a==='cara')isiPanel('Ketuk meja untuk rekrut dan upgrade. Uang bertambah sendiri. Selesaikan tugas untuk dapat 💎. Punya 6 meja dan $100.000 untuk buka lantai baru.');
  if(a==='suara'){S.mute=!S.mute;save();isiPanel();bunyi([660])}
  if(a==='stat'){
    siapkan();
    const meja=S.lantai.flat();
    isiPanel(`Level ${S.lv}<br>Lantai dibuka: ${S.maks}<br>Meja: ${meja.length}<br>Karyawan: ${meja.filter(d=>d.emp).length}<br>Penghasilan: $${fmt(rate())}/mnt`);
  }
  if(a==='ulang'){const lama=S;reset();if(S!==lama)panel.hidden=true}
};

/* baris tombol di atas gambar supaya tidak menimpa kantor */
const baris=document.createElement('div');
baris.id='baris';
baris.append(garis,lift);
document.querySelector('main').before(baris);

/* geser untuk mengatur volume */
panel.oninput=e=>{const k=e.target.dataset.v;if(k){S[k]=+e.target.value;save()}};
panel.onchange=e=>{if(e.target.dataset.v==='vs')bunyi([880,1320])};
