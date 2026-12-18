import './style.css';

const cv=document.getElementById('c'),g=cv.getContext('2d'),ov=document.getElementById('ov'),card=document.getElementById('card');
let W,H,DPR;
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;g.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize);resize();

// ---------- sound ----------
let ac,muted=false;
function tone(f,d=.12,type='triangle',v=.12,when=0){if(muted)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),n=ac.createGain(),t=ac.currentTime+when;o.type=type;o.frequency.value=f;n.gain.setValueAtTime(v,t);n.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(n).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const sfx={good(){tone(660);tone(880,.2,'triangle',.12,.1)},bad(){tone(160,.35,'sawtooth')},jump(){tone(420,.1,'sine')},throw(){tone(300,.07,'square',.05)},munch(){tone(120,.08,'square',.1);tone(90,.08,'square',.1,.09)},win(){[523,659,784,1047].forEach((f,i)=>tone(f,.35,'triangle',.12,i*.16))}};
document.getElementById('mute').onclick=e=>{muted=!muted;e.target.textContent='Sound: '+(muted?'off':'on')};

// ---------- trivia ----------
const Q=[
["Which ruler was king in Judea when Jesus was born?",["Herod","Pharaoh","Nebuchadnezzar","David"],0,"Matthew 2:1"],
["In which town was Jesus born?",["Nazareth","Bethlehem","Jerusalem","Capernaum"],1,"Luke 2:4–7"],
["What did the Magi follow?",["A pillar of fire","A dove","A star","A river"],2,"Matthew 2:2"],
["Which three gifts did the Magi bring?",["Gold, silver, bronze","Gold, frankincense, myrrh","Bread, wine, oil","Figs, dates, honey"],1,"Matthew 2:11"],
["How many Magi does the Bible say there were?",["Two","Three","Twelve","It does not say"],3,"Matthew 2 names three gifts but gives no number"],
["Who warned Joseph in a dream to flee?",["An angel of the Lord","A shepherd","One of the Magi","Elizabeth"],0,"Matthew 2:13"],
["Where was Joseph told to take the child and his mother?",["Babylon","Egypt","Rome","Damascus"],1,"Matthew 2:13"],
["Which angel told Mary she would bear a son?",["Michael","Raphael","Gabriel","Uriel"],2,"Luke 1:26–31"],
["Where did Mary lay the newborn Jesus?",["In a cradle","In a manger","On a mat","In a basket"],1,"Luke 2:7"],
["Who first heard the angels' news in the fields by night?",["Shepherds","Fishermen","Soldiers","Priests"],0,"Luke 2:8–12"],
["Which prophet foretold a ruler coming from Bethlehem?",["Jonah","Micah","Elijah","Daniel"],1,"Micah 5:2"],
["Who was the mother of John the Baptist?",["Anna","Martha","Elizabeth","Sarah"],2,"Luke 1:57–60"],
["What does the name Immanuel mean?",["Prince of Peace","God with us","The Lord saves","Anointed one"],1,"Matthew 1:23"],
["Who ordered the census that brought Joseph to Bethlehem?",["Caesar Augustus","Herod","Pilate","Caesar Nero"],0,"Luke 2:1"],
["In the temple, who had been promised he would see the Messiah?",["Zechariah","Nicodemus","Simeon","Caiaphas"],2,"Luke 2:25–26"],
["After Herod died, where did the family settle?",["Bethlehem","Nazareth","Jericho","Bethany"],1,"Matthew 2:19–23"],
["How did the Magi travel home?",["By the same road","By ship","Another way, avoiding Herod","With Roman guards"],2,"Matthew 2:12"],
["Which king's family line did Joseph belong to?",["Saul","David","Aaron","Ahab"],1,"Luke 2:4"]];
let deck=[];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function nextQ(){if(!deck.length)deck=shuffle(Q.slice());return deck.pop()}

function show(html){holdClock(true);card.innerHTML=html;ov.style.display='flex'}
function hide(){holdClock(false);ov.style.display='none';document.activeElement.blur()}
function btn(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;card.appendChild(b);setTimeout(()=>b.focus(),50);return b}
function ask(head,done){
  const [q,o,a,ref]=nextQ();
  holdClock(true);
  show(`<h2>${head}</h2><p>${q}</p>`);
  const order=shuffle([0,1,2,3]),bs=[];
  order.forEach(i=>{const b=document.createElement('button');b.className='opt';b.textContent=o[i];bs.push(b);card.appendChild(b);
    b.onclick=()=>{bs.forEach((x,k)=>{x.disabled=true;if(order[k]===a)x.classList.add('ok')});const ok=i===a;if(!ok)b.classList.add('no');ok?(sfx.good(),stats.right++):sfx.bad();stats.asked++;
      const p=document.createElement('p');p.textContent=(ok?'Correct! ':'Not quite. ')+ref;card.appendChild(p);btn('Continue',()=>{holdClock(false);done(ok)})}});
}

// ---------- shared drawing ----------
const E=(x,y,rx,ry,c,rot=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.abs(rx),Math.abs(ry),rot,0,7);g.fill()};
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const P=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill()};
const L=(x1,y1,x2,y2,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
const stars=Array.from({length:90},()=>[Math.random(),Math.random(),Math.random()*1.4+.4]);
function sky(hz,t,off=0){
  const gr=g.createLinearGradient(0,0,0,hz);gr.addColorStop(0,'#0a102b');gr.addColorStop(.7,'#2b2f66');gr.addColorStop(1,'#c9785a');R(0,0,W,hz,gr);
  stars.forEach(([x,y,r],i)=>{g.globalAlpha=.5+.5*Math.sin(t*2+i);E((x*W*1.5+off*.2+W*1.5)%(W*1.5),y*hz*.75,r,r,'#fff')});g.globalAlpha=1;
  const sx=W*.72+off*.3,sy=hz*.28;
  const h=g.createRadialGradient(sx,sy,0,sx,sy,60);h.addColorStop(0,'#fff6c8cc');h.addColorStop(1,'#fff6c800');E(sx,sy,60,60,h);
  P([[sx,sy-34],[sx+4,sy-4],[sx+22,sy],[sx+4,sy+4],[sx,sy+52],[sx-4,sy+4],[sx-22,sy],[sx-4,sy-4]],'#fffbe0');
  // Bethlehem skyline
  for(let i=0;i<16;i++){const bx=W*.02+i*26+off*.6,bh=18+(i*37%31);R(bx,hz-bh,24,bh,'#2a2147');E(bx+12,hz-bh,9,i%3?0.1:8,'#2a2147');if(i%2)R(bx+9,hz-bh+8,4,6,'#f2c14e')}
}
function soldier(x,y,s,t){ // feet at x,y; height about 110*s
  const sw=Math.sin(t*11)*12*s;
  L(x-6*s,y-40*s,x-8*s+sw,y,7*s,'#7a4a32');L(x+6*s,y-40*s,x+8*s-sw,y,7*s,'#7a4a32');
  P([[x-20*s,y-80*s],[x+20*s,y-80*s],[x+30*s,y-22*s],[x-30*s,y-22*s]],'#6e1f1a');
  R(x-15*s,y-80*s,30*s,42*s,'#a9863f');E(x,y-92*s,12*s,13*s,'#c98e62');
  E(x,y-100*s,14*s,9*s,'#b59a55');R(x-3*s,y-118*s,6*s,14*s,'#c23b2b');
  L(x+28*s,y-10*s,x+28*s,y-125*s,3*s,'#5a3b1e');P([[x+23*s,y-124*s],[x+28*s,y-145*s],[x+33*s,y-124*s]],'#d8d8d8');
  E(x-24*s,y-58*s,13*s,18*s,'#8c2a20');E(x-24*s,y-58*s,4*s,4*s,'#d8b45a');
}
function family(x,y,s,t,duck,lift=0){ // back view: donkey carrying Mary and child, Joseph beside
  const b=Math.sin(t*12)*3*s,k=duck?.62:1;
  const sh=Math.max(.55,1-lift/(250*s));E(x,y+lift+2*s,52*s*sh,9*s*sh,'#0004');
  [-20,-8,8,20].forEach((o,i)=>L(x+o*s,y-36*s*k,x+o*s+Math.sin(t*12+i*2)*5*s,y-3*s,7*s,'#6d655c'));
  E(x,y-48*s*k+b,28*s,23*s,'#8d847a');L(x,y-52*s*k+b,x,y-18*s*k+b,4*s,'#4e463e');
  E(x-7*s,y-96*s*k+b,4*s,13*s,'#7a7168',-.3);E(x+7*s,y-96*s*k+b,4*s,13*s,'#7a7168',.3);
  P([[x-20*s,y-52*s*k+b],[x+20*s,y-52*s*k+b],[x+11*s,y-100*s*k+b],[x-11*s,y-100*s*k+b]],'#2d5aa0');
  E(x,y-103*s*k+b,13*s,14*s,'#3a6fbd');E(x+17*s,y-78*s*k+b,9*s,11*s,'#f3ead8');E(x+19*s,y-88*s*k+b,5*s,5*s,'#d69c70');
  const j=x-46*s;L(j-6*s,y-35*s*k,j-6*s+Math.sin(t*12)*7*s,y,7*s,'#5a3c28');L(j+6*s,y-35*s*k,j+6*s-Math.sin(t*12)*7*s,y,7*s,'#5a3c28');
  P([[j-20*s,y-28*s*k],[j+20*s,y-28*s*k],[j+12*s,y-88*s*k],[j-12*s,y-88*s*k]],'#7b5a36');
  E(j,y-94*s*k,12*s,13*s,'#e6d7b4');L(j-22*s,y,j-20*s,y-105*s*k,4*s,'#4a2f16');
}

// ---------- state ----------
let mode='title',t=0,stats,shields,run,feed;
function reset(){stats={right:0,asked:0};shields=0;deck=[]}
reset();

// ---------- runner ----------
const BOOST=10,BOOST_TIME=3,SLOW=6,GOAL=3600,START=22,TOP=60,CAUGHT=12,GAIN=.5,LOSS=8;
const horizonZ=()=>Math.max(75,run.speed*1.7);
// ---------- corners ----------
const TURN_WINDOW=.9; // seconds before the corner in which left/right means "turn"
const turning=()=>run.turn&&run.turn.z<run.speed*TURN_WINDOW;
function addTurn(){
  const z=horizonZ()+run.speed;run.turn={z,born:z,dir:Math.random()<.5?-1:1,ok:false};
  run.nextTurn=run.dist+450+Math.random()*200;
}
// ---------- rooftops: the upper level ----------
const ROOF=9,STAIRS=11,STEP=2.5;
const under=(p,lane)=>p.lane===lane&&p.z<=0&&p.z+p.len>0;
const height=p=>p.stairs?Math.min(ROOF,ROOF*-p.z/STAIRS):ROOF;
const floorAt=lane=>{const p=run.plats.find(q=>under(q,lane));return p?height(p):0};
function addRoofs(){
  const r=run,a=(Math.random()*3|0)-1,len=55+Math.random()*25,z=horizonZ();
  r.plats.push({lane:a,z,born:z,len,stairs:true});r.roofLanes=[a];r.busy=r.dist+len+28+z-75;
  r.obs.push({type:'jar',lane:a,z:z+len*.45,born:z+len*.45,h:ROOF});
  r.obs.push({type:Math.random()<.35?'scroll':'jar',lane:a,z:z+len*.8,born:z+len*.8,h:ROOF});
}
// a hit drains speed unless a shield takes it; returns true if the soldiers catch you
function stumble(){
  const r=run;if(r.hurt>0)return false;sfx.bad();r.hurt=1;if(shields>0)shields--;else r.speed-=LOSS;
  if(r.speed>=CAUGHT)return false;
  mode='pause';show('<h2>The soldiers caught up!</h2><p>You slowed down too much. Dodge obstacles to build speed. </p>');btn('Run again',startRun);return true;
}
function startRun(){
  run={lane:0,x:0,y:0,vy:0,duck:0,dist:0,speed:START,dodged:0,plats:[],roofLanes:[],boost:0,delay:0,bonus:0,note:0,noteText:'',noteGood:true,turn:null,nextTurn:400,corner:null,want:0,sol:[-1,1],busy:0,nextRoof:70,floor:0,clock:0,press:0,beat:0,obs:[],spawn:12,nextScroll:220,hurt:0};
  mode='run';hide();
}
function move(d){if(mode!=='run'||run.corner)return;
  if(turning()){run.turn.ok=d===run.turn.dir;run.turn.ok?tone(700,.12):tone(110,.15,'square',.08);return}const l=Math.max(-1,Math.min(1,run.lane+d));
  if(floorAt(l)>run.y+STEP){tone(110,.1,'square',.08);return} // a house wall is in the way
  run.lane=l}
// the faster you run, the quicker you jump, land and get up again
const pace=()=>Math.max(1,Math.min(TOP+BOOST,run.speed)/START);
function jump(){if(mode!=='run'||run.corner)return;
  if(run.vy<=0&&run.y-run.floor<.1){run.vy=11;run.duck=0;run.want=0;sfx.jump()}
  else run.want=.15} // pressed just before landing: jump as soon as you touch down
function duck(){if(mode==='run'&&!run.corner){run.duck=.75/pace();run.want=0;if(run.y>run.floor)run.vy=-14}}
// keeps soldiers on the road and out of any house: [left, right]
function soldierSpots(){
  const r=run,clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v)),q=r.plats.find(p=>p.z<24&&p.z+p.len>-8);
  if(q&&q.lane===0)return[-1.2,1.2];
  if(q&&q.lane<0)return[.2,1.15];
  if(q)return[-1.15,-.2];
  return[clamp(r.x*.6-1,-1.2,1.2),clamp(r.x*.6+1,-1.2,1.2)];
}
// turbo is a temporary bonus on top of your earned speed, so it can pass the top speed and wears off cleanly
function updRun(dt){
  const r=run;if(r.boost>0&&!r.corner)r.boost-=dt;if(r.note>0)r.note-=dt;
  if(r.delay>0&&!r.corner){r.delay-=dt;if(r.delay<=0){r.boost=BOOST_TIME;r.note=2;r.noteText='TURBO!';r.noteGood=true}}
  r.bonus=r.boost>0?BOOST:0;r.speed+=r.bonus;
  try{updRun0(dt)}finally{r.speed-=r.bonus}
}
function updRun0(dt){
  const r=run;
  if(r.corner){r.corner.p+=dt/TURN_TIME;if(r.corner.p>=1){r.corner=null;holdClock(false)}return}r.dist+=r.speed*dt;r.hurt-=dt;r.duck-=dt;
  r.x+=(r.lane-r.x)*Math.min(1,dt*14);
  soldierSpots().forEach((x,i)=>r.sol[i]+=(x-r.sol[i])*Math.min(1,dt*9));
  r.clock+=dt;const closing=r.clock%12>=3;
  r.press=closing?Math.min(1,r.press+dt*.7):Math.max(0,r.press-dt*1.2);
  r.beat-=dt;if(closing&&r.beat<=0){r.beat=.5-.2*r.dist/GOAL;tone(70,.12,'sine',.22)}
  if(r.turn){r.turn.z-=r.speed*dt;
    if(r.turn.z<=0){const{dir,ok}=r.turn;r.turn=null;
      if(ok){r.dodged++;r.speed=Math.min(TOP+r.bonus,r.speed+GAIN)}else{r.hurt=0;if(stumble())return}
      holdClock(true);r.corner={dir,p:0,x0:r.x};r.lane=r.x=r.y=r.vy=r.duck=r.want=0;r.obs=[];r.spawn=r.speed*.9;return}}
  for(const q of r.plats)q.z-=r.speed*dt;
  r.plats=r.plats.filter(q=>q.z+q.len>-7);
  let floor=floorAt(r.lane);
  if(floor>r.y+STEP){ // ran into the front of a house: stumble and swerve into a street lane
    const open=[r.lane-1,r.lane+1,-r.lane].find(l=>l>=-1&&l<=1&&floorAt(l)<=r.y+STEP);
    if(open!==undefined){r.lane=open;r.x=open}
    if(stumble())return;floor=floorAt(r.lane)}
  if(r.y>floor||r.vy>0){const k=pace()/1.1;r.y+=r.vy*dt*3.2*k;r.vy-=34*dt*k}
  if(r.y<=floor){r.y=floor;if(r.vy<0)r.vy=0}
  r.floor=floor;
  if(r.want>0){r.want-=dt;if(r.y<=floor)jump()}
  r.spawn-=r.speed*dt;
  if(!r.turn&&!r.plats.length&&r.dist>r.nextTurn&&GOAL-r.dist>800)addTurn();
  if(!r.turn&&r.nextTurn-r.dist>240&&!r.plats.length&&r.dist>r.nextRoof&&r.dist+220<GOAL){r.nextRoof=r.dist+150;addRoofs();r.spawn=Math.max(r.spawn,14)}
  if(r.spawn<=0&&!r.turn&&r.dist+horizonZ()<GOAL){
    r.spawn=r.speed*(.62+Math.random()*.3);const roofed=r.dist<r.busy,lanes=shuffle([-1,0,1]).filter(l=>!roofed||!r.roofLanes.includes(l));
    if(r.dist>r.nextScroll&&r.dist<GOAL-60){r.nextScroll+=400;r.obs.push({type:'scroll',lane:lanes[0],z:horizonZ(),born:horizonZ(),h:0})}
    else{const n=Math.random()<.4?2:1;for(let i=0;i<Math.min(n,lanes.length);i++)r.obs.push({type:['jar','jar','beam','cart'][Math.random()*(roofed?3:4)|0],lane:lanes[i],z:horizonZ(),born:horizonZ(),h:0})}
  }
  for(const o of r.obs){const pz=o.z;o.z-=r.speed*dt;
    if(pz>0&&o.z<=0){
      const touching=Math.abs(o.lane-r.x)<.55,d=r.y-o.h,level=d>-4&&d<7;
      if(o.type==='scroll'){if(!touching||!level)continue;mode='pause';r.obs=r.obs.filter(q=>q!==o&&q.z>18);ask('A scroll! Right: shield and 3s turbo (starts 1s after). Wrong: you slow down',ok=>{mode='run';hide();
        if(ok){shields++;r.delay=1;r.note=1;r.noteText='Correct! Turbo in 1…';r.noteGood=true}
        else{r.speed=Math.max(CAUGHT+1,r.speed-SLOW);r.note=2;r.noteText='Wrong answer: slowed down';r.noteGood=false}});return}
      const clear=!touching||!level||(o.type==='jar'&&d>.9)||(o.type==='beam'&&r.duck>0);
      if(clear){r.dodged++;r.speed=Math.min(TOP+r.bonus,r.speed+GAIN*(o.h?2:1))}
      else if(stumble())return;
    }
  }
  r.obs=r.obs.filter(o=>o.z>-6);
  if(r.dist>=GOAL){mode='pause';sfx.win();show('<h2>You reached the caravan!</h2><p>A camel train can carry the family across the desert, but the camels are hungry and will not move. <b>Feed them all</b> before the soldiers arrive.</p><p class="small">Move the mouse or drag to look around (A and D also turn). Click or tap a camel to throw figs at it. Each of the 12 camels needs three. <b>A fed camel gets hungry again after 30 seconds</b>, so all 12 must be full at once. Aim a little high for far camels. When your basket is empty, press R or tap the basket.</p>');btn('Feed the camels',startFeed)}
}
// depth of the city's edge; compressed so it shows from far off and arrives exactly at the finish
const edgeZ=r=>Math.max(0,GOAL-r.dist)*.3;
function openDesert(r,proj,hz,cx,lw,sc){
  const e=edgeZ(r),a=proj(e);
  const gr=g.createLinearGradient(0,hz,0,a.y);gr.addColorStop(0,'#d9a867');gr.addColorStop(1,'#e8cf98');R(0,hz,W,a.y-hz,gr);
  const k=Math.max(a.s,.12);
  for(let i=-3;i<=3;i++)E(cx+i*W*.2,hz+2,W*.16,(10+(i&1)*12)*(1+k),'#c99a5e');
  R(0,hz+2,W,Math.max(0,a.y-hz-2),gr);
  // tents, a palm and the camels, nearest drawn last
  const at=(z,off)=>{const q=proj(e+z);return{x:cx+off*lw*q.s,y:q.y,s:q.s*sc}};
  for(const off of[-5,5.1]){const p=at(14,off);P([[p.x-80*p.s,p.y],[p.x,p.y-105*p.s],[p.x+80*p.s,p.y]],'#8c2f3d');P([[p.x-20*p.s,p.y],[p.x,p.y-60*p.s],[p.x+20*p.s,p.y]],'#3d2814')}
  [[20,-2.6,1],[17,2.7,-1],[11,-3.6,1],[8,2.5,-1],[5,-2.5,1]].forEach(([z,off,d],i)=>{const p=at(z,off);camelBody(p.x,p.y,p.s*1.3,d,Math.sin(t*2+i)*2,false,0)});
}
function cityGate(r,proj,cx,lw,sc){
  const a=proj(edgeZ(r));
  const w=lw*1.75*a.s,h=330*a.s*sc,pw=34*a.s*sc;
  for(const d of[-1,1]){R(cx+d*w-pw/2,a.y-h,pw,h,'#a88558');R(cx+d*w-pw*.75,a.y-h-pw*.6,pw*1.5,pw*.6,'#8a6a42')}
  R(cx-w,a.y-h,w*2,pw*.8,'#8a6a42');
}
const TURN_TIME=1.25,CROSS=19.2,LANE_PACES=6;
// side view of the family, used while they walk across the view
function familySide(x,y,s,dir,t){
  g.save();g.translate(x,y);g.scale(s*dir,s);
  E(0,2,75,10,'#0004');
  [[-26,1],[-14,-1],[16,-1],[28,1]].forEach(([o,k])=>L(o,-38,o+Math.sin(t*12)*9*k,-3,7,'#6d655c'));
  E(0,-48,40,21,'#8d847a');L(30,-56,48,-78,13,'#8d847a');E(56,-82,15,10,'#8d847a',.4);E(47,-97,4,12,'#7a7168',-.3);E(61,-84,2,2,'#222');L(-38,-52,-48,-28,4,'#4e463e');
  P([[-24,-52],[20,-52],[6,-100],[-12,-100]],'#2d5aa0');E(-2,-104,13,14,'#3a6fbd');E(6,-101,6,7,'#d69c70');E(10,-76,10,11,'#f3ead8');E(14,-87,5,5,'#d69c70');
  L(70,-34,70+Math.sin(t*12)*8,0,7,'#5a3c28');L(78,-34,78-Math.sin(t*12)*8,0,7,'#5a3c28');
  P([[62,-28],[92,-28],[84,-90],[68,-90]],'#7b5a36');E(77,-97,11,13,'#e6d7b4');E(84,-95,6,7,'#c98e62');L(97,0,95,-108,4,'#4a2f16');
  g.restore();
}
// the camera follows the family round a quarter circle onto the new street
function drawCorner(r,hz,cx,lw,base,DEPTH){
  const{dir,p,x0}=r.corner,sc=lw/150,Rc=CROSS/2,Q=Math.PI/2,LEN=Rc*Q,NEAR=DEPTH*.45;
  const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
  const path=q=>{if(q<=0)return[0,q,0];const a=Math.min(q,LEN)/Rc;return[dir*(Rc*(1-Math.cos(a))+Math.max(0,q-LEN)),Rc*Math.sin(a),a]};
  const[fx,fz,yawA]=path(LEN*ease((p-.2)/.8)),yaw=dir*yawA,C=Math.cos(yaw),S=Math.sin(yaw);
  const cam=(x,z)=>{const u=x-fx,v=z-fz;return[u*C-v*S,u*S+v*C+DEPTH]};
  const scr=([x,d])=>{const k=DEPTH/d;return[cx+x/LANE_PACES*lw*k,hz+(base-hz)*k,k]};
  const poly=(pts,col)=>{const c=pts.map(q=>cam(...q)),out=[];
    c.forEach((a,i)=>{const b=c[(i+1)%c.length];if(a[1]>=NEAR)out.push(a);
      if((a[1]<NEAR)!==(b[1]<NEAR)){const k=(NEAR-a[1])/(b[1]-a[1]);out.push([a[0]+(b[0]-a[0])*k,NEAR])}});
    if(out.length>2)P(out.map(scr),col)};
  sky(hz,t,-dir*Math.sin(p*Math.PI)*W*.25);R(0,hz,W,H-hz,'#b8905a');
  const half=1.6*LANE_PACES,z0=0,z1=CROSS,END=600;
  poly([[-half,-60],[half,-60],[half,z1],[-half,z1]],'#d6bd8c');
  poly([[-dir*half,z0],[dir*END,z0],[dir*END,z1],[-dir*half,z1]],'#d6bd8c');
  const line=(a,b)=>poly([[a[0],a[1]],[b[0],b[1]],[b[0],b[1]+.25],[a[0]+(a[0]===b[0]?.25:0),a[1]+.25]],'#b99b69');
  for(let m=Math.ceil((r.dist-48)/6);m*6-r.dist<z0;m++)line([-half,m*6-r.dist],[half,m*6-r.dist]);
  for(let m=Math.ceil((r.dist)/6);m*6-r.dist<150;m++){const x=dir*(Rc+m*6-r.dist);if(Math.abs(x)>half)poly([[x,z0],[x+.25,z0],[x+.25,z1],[x,z1]],'#b99b69')}
  // houses and palms along both streets, at the same spacing as the straight road
  const off=2.4*LANE_PACES,props=[];
  for(let n=Math.ceil((r.dist-36)/12);n*12-r.dist<216;n++){const u=n*12-r.dist,house=n&1;
    for(const side of[-1,1]){
      if(u<z0-6)props.push([side*off,u,house]);
      const x=dir*(Rc+u),z=Rc+side*off;
      if(u>-4&&(Math.abs(x)>half+5||side*1>0&&Math.abs(x)>off))props.push([x,z,house]);}}
  props.map(([x,z,h])=>[cam(x,z),h]).filter(q=>q[0][1]>DEPTH*.6).sort((a,b)=>b[0][1]-a[0][1]).forEach(([c,house])=>{
    const[x,y,k]=scr(c),m=k*sc;
    if(house){R(x-55*m,y-150*m,110*m,150*m,'#c7a676');R(x-60*m,y-160*m,120*m,12*m,'#a88558');R(x-15*m,y-60*m,30*m,60*m,'#4b3421');R(x-35*m,y-120*m,22*m,26*m,'#f2c14e')}
    else{L(x,y,x,y-150*m,12*m,'#6b4a2a');for(let i=0;i<6;i++)E(x+Math.cos(i)*34*m,y-150*m+Math.sin(i)*18*m,38*m,9*m,'#3f6b3a',i)}});
  // the wall that faced them, fading away once they are past it
  const wz=CROSS+4,ends=[cam(-(dir<0?2.3:3.3)*LANE_PACES,wz),cam((dir>0?2.3:3.3)*LANE_PACES,wz)];
  if(ends[0][1]>NEAR&&ends[1][1]>NEAR){const a=scr(ends[0]),b=scr(ends[1]),ha=300*sc*a[2],hb=300*sc*b[2];
    g.globalAlpha=1-ease((p-.7)/.3);P([[a[0],a[1]],[b[0],b[1]],[b[0],b[1]-hb],[a[0],a[1]-ha]],'#c7a676');
    L(a[0],a[1]-ha,b[0],b[1]-hb,Math.max(2,14*sc*a[2]),'#8a6a42');g.globalAlpha=1}
  // the family leads; the camera swings round after them
  const[px,pz,a]=path(LEN*ease(p/.7)),lane=x0*LANE_PACES*(1-ease(p*2.5));
  const[sx,sy,k]=scr(cam(px+lane,pz)),rel=dir*a-yaw;
  if(Math.abs(rel)>.4)familySide(sx,sy,sc*1.15*k,Math.sign(rel),t);else family(sx,sy,sc*1.15*k,t,false);
  // soldiers drop out of sight for a moment, then come round behind
  const slow=Math.max(0,Math.min(1,(30-r.speed)/(30-CAUGHT))),chase=Math.min(1,r.press*.4+slow*.85);
  const gy=H+125*sc-chase*125*sc+Math.sin(p*Math.PI)*260*sc;
  soldier(cx+r.sol[0]*lw,gy,sc*1.3,t*1.6);soldier(cx+r.sol[1]*lw,gy+10,sc*1.3,t*1.6+1);
}
// the road stops at a house wall and a side street leads off to the left or right
function corner(r,proj,hz,cx,lw,sc){
  const{z,dir}=r.turn,n=proj(z),f=proj(z+CROSS),b=proj(z+CROSS+4);
  R(0,hz,W,f.y-hz,'#b8905a');
  const inner=a=>cx-dir*lw*1.6*a.s,out=cx+dir*W;
  P([[inner(n),n.y],[out,n.y],[out,f.y],[inner(f),f.y]],'#d6bd8c');
  L(inner(f),f.y,out,f.y,Math.max(1,3*f.s),'#8a6a42');
  const w=lw*2.3*b.s,h=300*b.s*sc,x0=cx-w-(dir<0?0:lw*b.s),x1=cx+w+(dir>0?0:lw*b.s);
  R(x0,b.y-h,x1-x0,h,'#c7a676');R(x0,b.y-h-12*b.s*sc,x1-x0,18*b.s*sc,'#8a6a42');
  for(const d of[-1.7,1.7])R(cx+d*lw*b.s-14*b.s*sc,b.y-h*.45,28*b.s*sc,h*.45,'#4b3421');
  // painted chevrons pointing the way
  for(let k=-1;k<=1;k++){const x=cx+k*lw*.8*b.s,u=45*b.s*sc,y=b.y-h*.6;P([[x-dir*u,y-u*1.3],[x+dir*u,y],[x-dir*u,y+u*1.3],[x-dir*u*.2,y]],'#9e2f24')}
}
function drawRun(){
  // high camera: HORIZON sets how far we look down (smaller is more top-down), LANE sets how wide the road spreads.
  // Both follow the screen's height, so the angle is the same on every screen.
  const HORIZON=.14,LANE=.22,DEPTH=18;
  const r=run,cx=W/2,base=H*.86,hz=H*HORIZON,lw=Math.min(H*LANE,W*.27);
  if(r.corner){drawCorner(r,hz,cx,lw,base,DEPTH);return runHud(r,cx,hz)}
  sky(hz,t);R(0,hz,W,H-hz,'#b8905a');
  const proj=z=>{const s=DEPTH/(DEPTH+Math.max(z,-8));return{s,y:hz+(base-hz)*s}};
  const far=proj(600),near=proj(-6);
  const ending=GOAL-r.dist<600;
  if(ending)openDesert(r,proj,hz,cx,lw,lw/150);
  P([[cx-lw*1.6*far.s,far.y],[cx+lw*1.6*far.s,far.y],[cx+lw*1.6*near.s,near.y],[cx-lw*1.6*near.s,near.y]],'#d6bd8c');
  for(let z=150-(r.dist%6);z>-4;z-=6){const a=proj(z);L(cx-lw*1.6*a.s,a.y,cx+lw*1.6*a.s,a.y,2*a.s,'#b99b69')}
  if(ending)cityGate(r,proj,cx,lw,lw/150);
  if(r.turn)corner(r,proj,hz,cx,lw,lw/150);
  for(let i=18;i>=0;i--){const z=i*12-(r.dist%12),a=proj(z);if(ending&&z>edgeZ(r))continue;if(r.turn&&z>r.turn.z)continue;g.globalAlpha=ending?Math.min(1,(edgeZ(r)-z)/4):1;for(const d of[-1,1]){const x=cx+d*lw*2.4*a.s,s=a.s*lw/150;
    if((i+Math.floor(r.dist/12))%2){R(x-55*s,a.y-150*s,110*s,150*s,'#c7a676');R(x-60*s,a.y-160*s,120*s,12*s,'#a88558');R(x-15*s,a.y-60*s,30*s,60*s,'#4b3421');R(x-35*s,a.y-120*s,22*s,26*s,'#f2c14e')}
    else{L(x,a.y,x+d*14*s,a.y-150*s,12*s,'#6b4a2a');for(let k=0;k<6;k++)E(x+d*14*s+Math.cos(k)*34*s,a.y-150*s+Math.sin(k)*18*s,38*s,9*s,'#3f6b3a',k)}}}
  g.globalAlpha=1;
  const sc=lw/150;
  const edge=GOAL-r.dist<600?edgeZ(r):Infinity;
  const drawObs=o=>{const a=proj(o.z),s=a.s*sc,x=cx+o.lane*lw*a.s,y=a.y-o.h*20*s;
    if(o.type==='jar'){for(const d of[-28,6,34]){E(x+d*s,y-24*s,19*s,26*s,'#a5532f');R(x+d*s-9*s,y-56*s,18*s,10*s,'#8a4022')}}
    else if(o.type==='beam'){R(x-62*s,y-140*s,10*s,140*s,'#5b3b1f');R(x+52*s,y-140*s,10*s,140*s,'#5b3b1f');R(x-66*s,y-145*s,132*s,20*s,'#6e4a28');P([[x-62*s,y-125*s],[x+62*s,y-125*s],[x+50*s,y-72*s],[x-50*s,y-72*s]],'#8c2f3d')}
    else if(o.type==='cart'){R(x-55*s,y-95*s,110*s,60*s,'#7a5230');E(x,y-100*s,55*s,30*s,'#d9b34a');for(const d of[-48,48]){E(x+d*s,y-28*s,14*s,28*s,'#3d2814')}}
    else{const yy=y-60*s+Math.sin(t*5)*6*s;E(x,yy,45*s,45*s,'#fff3b055');R(x-24*s,yy-18*s,48*s,36*s,'#f6ead0');R(x-30*s,yy-22*s,9*s,44*s,'#8a5a22');R(x+21*s,yy-22*s,9*s,44*s,'#8a5a22');for(const d of[-8,0,8])L(x-14*s,yy+d*s,x+14*s,yy+d*s,2*s,'#6a4a2a')}};
  const drawRoof=q=>{
    const z0=Math.max(q.z,-7),z1=Math.min(q.z+q.len,q.z>90?q.z+q.len:120);
    const pt=(z,off,h)=>{const a=proj(z);return[cx+(q.lane+off)*lw*a.s,a.y-h*20*a.s*sc]};
    const hAt=z=>q.stairs?Math.min(ROOF,ROOF*Math.max(0,z-q.z)/STAIRS):ROOF;
    const cuts=[z0];if(q.stairs&&q.z+STAIRS>z0)cuts.push(q.z+STAIRS);cuts.push(z1);
    for(let i=cuts.length-2;i>=0;i--){const n=cuts[i],f=cuts[i+1];
      for(const side of[-.46,.46])if(q.lane===0||Math.sign(side)!==Math.sign(q.lane))P([pt(n,side,0),pt(f,side,0),pt(f,side,hAt(f)),pt(n,side,hAt(n))],'#8f6f48');
      for(const h of[3,6])for(const side of[-.46,.46])if((q.lane===0||Math.sign(side)!==Math.sign(q.lane))&&hAt(n)>h)L(...pt(n,side,h),...pt(f,side,h),Math.max(1,2*proj(n).s),'#0003');
      P([pt(n,-.46,hAt(n)),pt(n,.46,hAt(n)),pt(f,.46,hAt(f)),pt(f,-.46,hAt(f))],n<q.z+STAIRS&&q.stairs?'#c2a074':'#c4744a');
      for(const side of[-.46,.46])L(...pt(n,side,hAt(n)),...pt(f,side,hAt(f)),Math.max(1,3*proj(n).s),'#6e4a28')}
    if(q.z<=-7&&z0<z1)P([pt(z0,-.46,0),pt(z0,.46,0),pt(z0,.46,hAt(z0)),pt(z0,-.46,hAt(z0))],'#7d5f3c');
    if(q.stairs){for(let k=0;k<8;k++){const z=q.z+STAIRS*k/8;if(z>-7)L(...pt(z,-.46,hAt(z)),...pt(z,.46,hAt(z)),Math.max(1,4*proj(z).s),'#7a5a36')}}
    else if(q.z>-7){P([pt(q.z,-.46,0),pt(q.z,.46,0),pt(q.z,.46,ROOF),pt(q.z,-.46,ROOF)],'#b8955f');
      P([pt(q.z,-.14,0),pt(q.z,.14,0),pt(q.z,.14,4.5),pt(q.z,-.14,4.5)],'#4b3421');
      for(const w of[-.3,.3])P([pt(q.z,w-.07,5.5),pt(q.z,w+.07,5.5),pt(q.z,w+.07,7.3),pt(q.z,w-.07,7.3)],'#f2c14e');
      L(...pt(q.z,-.46,ROOF),...pt(q.z,.46,ROOF),Math.max(2,9*proj(q.z).s),'#6e4a28')}
  };
  const items=[...r.obs.map(o=>({key:o.z,o})),...r.plats.map(q=>({key:q.z+q.len,q}))].sort((a,b)=>b.key-a.key);
  const paint=i=>{g.globalAlpha=Math.max(0,Math.min(1,(((i.o||i.q).born||75)+1-(i.o||i.q).z)/10));i.o?drawObs(i.o):drawRoof(i.q);g.globalAlpha=1};
  items.filter(i=>i.q||i.o.z>0).forEach(paint);
  if(r.hurt<=0||Math.sin(t*30)>0)family(cx+r.x*lw,base-r.y*20*sc,sc*1.15,t,r.duck>0,(r.y-r.floor)*20*sc);
  items.filter(i=>i.o&&i.o.z<=0).forEach(paint);
  // soldiers close in at the bottom edge
  const slow=Math.max(0,Math.min(1,(30-r.speed)/(30-CAUGHT))),chase=Math.min(1,r.press*.4+slow*.85),sy=H+125*sc-chase*125*sc+Math.sin(t*9)*6*sc;
  soldier(cx+r.sol[0]*lw,sy,sc*1.3,t*1.6);soldier(cx+r.sol[1]*lw,sy+10,sc*1.3,t*1.6+1);
  danger(chase-.2);
  if(r.press>.5||r.speed-LOSS<CAUGHT){g.textAlign='center';g.font='bold 18px Georgia';g.fillStyle='#ffd0c0';g.fillText(r.speed-LOSS<CAUGHT&&!shields?'One more hit and they have you!':'The soldiers are closing in!',cx,58)}
  runHud(r,cx,hz);
}
function runHud(r,cx,hz){
  if(r.turn&&r.turn.z<r.speed*2.2){const now=turning(),left=r.turn.dir<0;
    g.textAlign='center';g.font=`bold ${Math.min(now?46:30,W/11)}px Georgia`;g.lineWidth=6;g.strokeStyle='#000a';
    g.fillStyle=r.turn.ok?'#7dff8f':now&&Math.sin(t*18)>0?'#fff':'#ffd36b';
    const msg=r.turn.ok?'✓ Turning':left?`◀ ${now?'TURN NOW':'Left turn ahead'} (← / A)`:`${now?'TURN NOW':'Right turn ahead'} (→ / D) ▶`;
    g.strokeText(msg,cx,H*.42,W-20);g.fillText(msg,cx,H*.42,W-20)}
  if(r.note>0){g.textAlign='center';g.font='bold 26px Georgia';g.lineWidth=5;g.strokeStyle='#000a';g.fillStyle=r.noteGood?'#ffd54a':'#ff8a7a';g.strokeText(r.noteText,cx,H*.3,W-20);g.fillText(r.noteText,cx,H*.3,W-20)}
  if(r.boost>0){g.strokeStyle='rgba(255,213,74,.55)';g.lineWidth=3;for(let i=0;i<14;i++){const x=(i*173+t*900)%W,y=hz+((i*97)%(H-hz));L(x,y,x,y+40+r.boost*10,3,'#ffd54a55')}}
  hud([`Speed ${Math.round(r.speed+(r.boost>0?BOOST:0))}${r.boost>0?' TURBO '+r.boost.toFixed(1)+'s':''}${r.speed-LOSS<CAUGHT&&!shields?' ⚠':''}`,`Shields ${shields}`,`Caravan in ${Math.max(0,Math.ceil(GOAL-r.dist))} paces`]);
  if(GOAL-r.dist<500){g.textAlign='center';g.font='bold 17px Georgia';g.fillStyle='#fff';g.fillText('Open desert ahead: the caravan is in sight!',cx,84,W-20)}
  if(r.dist<90){g.textAlign='center';g.font='15px Georgia';g.fillStyle='#fff';g.fillText('← → change lane · ↑ jump jars · ↓ duck awnings · steer round carts · take the stairs to the rooftops · turn at corners',cx,hz+20,W-20)}
}
function hud(items){g.font=`bold ${Math.min(17,W/26)}px Georgia`;g.textAlign='left';R(0,0,W,34,'#0009');g.fillStyle='#f6ead0';items.forEach((s,i)=>g.fillText(s,10+i*(W-20)/items.length,23,(W-30)/items.length))}

// red pulse at the screen edges as danger rises (0 to 1)
function danger(k){if(k<=0)return;const a=Math.min(1,k)*(.45+.2*Math.sin(t*9)),d=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)*.55);d.addColorStop(0,'rgba(190,20,10,0)');d.addColorStop(1,`rgba(190,20,10,${a})`);R(0,0,W,H,d)}

// ---------- camel feeding (first person) ----------
let mx=W/2,my=H/2,keys={};
const WORLD=()=>Math.max(W*3,1800);
const AMMO=12,HERD=12,FULL=30,CLOCK=60;
function startFeed(){
  const n=HERD;
  feed={cam:0,beat:0,time:CLOCK+Math.min(shields,5)*3,ammo:AMMO,reload:0,shots:[],puffs:[],camels:Array.from({length:n},(_,i)=>({u:(i+.5)/n,d:[0,.55,.25,.8,.4,.65,.1,.7,.3,.5,.15,.6][i],fed:0,full:0,dir:i%2?1:-1,chew:0}))};
  feed.total=feed.time;mx=W/2;my=H*.55;mode='feed';hide();
}
const camPos=c=>{const s=(1-c.d*.6)*Math.min(1.25,Math.max(.7,Math.min(W,H)/560));return{s,x:c.u*WORLD()-feed.cam,y:H*.44+(1-c.d)*H*.34}};
function reload(){if(mode==='feed'&&feed.reload<=0&&feed.ammo<AMMO){feed.reload=.8;tone(220,.2,'sine')}}
function shoot(x,y){
  const f=feed;if(mode!=='feed'||f.reload>0)return;
  if(Math.hypot(x-60,y-(H-70))<60){reload();return}
  if(f.ammo<=0){reload();return}
  f.ammo--;sfx.throw();const worldX=x+f.cam;f.shots.push({wx:worldX,y,p:0});
}
function updFeed(dt){
  const f=feed;f.time-=dt;
  if(f.reload>0){f.reload-=dt;if(f.reload<=0)f.ammo=AMMO}
  let turn=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
  const edge=mx/W;if(edge>.8)turn+=(edge-.8)*5;if(edge<.2)turn-=(.2-edge)*5;
  f.cam=Math.max(0,Math.min(WORLD()-W,f.cam+turn*W*.8*dt));
  for(const c of f.camels){c.chew-=dt;
    if(c.fed>=3){c.full-=dt;if(c.full<=0){c.fed=0;sfx.bad();f.warn=2}}
    if(c.fed<3){c.u+=c.dir*dt*(.012+c.d*.016);if(c.u<.05){c.dir=1}if(c.u>.95){c.dir=-1}}}
  for(const s of f.shots){s.p+=dt*2.4;
    if(s.p>=1){
      const hit=f.camels.slice().sort((a,b)=>a.d-b.d).find(c=>{if(c.fed>=3)return false;const p=camPos(c),dx=(s.wx-f.cam-p.x)*c.dir,dy=s.y-p.y;return dx>-70*p.s&&dx<105*p.s&&dy>-165*p.s&&dy<-35*p.s});
      if(hit){hit.fed++;if(hit.fed>=3)hit.full=FULL;hit.chew=.7;sfx.munch();const p=camPos(hit);f.puffs.push({wx:s.wx,y:s.y,l:.9,txt:hit.fed>=3?'Full!':'Munch!'});if(hit.fed>=3)sfx.good()}
      else f.puffs.push({wx:s.wx,y:s.y,l:.4,txt:'·'});
    }}
  f.shots=f.shots.filter(s=>s.p<1);f.puffs.forEach(p=>p.l-=dt);f.puffs=f.puffs.filter(p=>p.l>0);f.warn-=dt;
  f.beat-=dt;if(f.beat<=0){const k=Math.max(0,f.time/f.total);f.beat=.22+k*.75;tone(70,.12,'sine',.25);tone(55,.14,'sine',.2,.13)}
  if(f.camels.every(c=>c.fed>=3)){mode='pause';sfx.win();show('<h2>The camels are fed!</h2><p>They rise and set out toward the border. One last question at the gate of Egypt.</p>');btn('Answer',()=>ask('The border crossing',ending));}
  else if(f.time<=0){mode='pause';sfx.bad();show('<h2>The soldiers have arrived!</h2><p>Hide behind the bales and try again. The herd wandered off hungry, so you must feed them all again.</p>');btn('Try again',startFeed)}
}
function camelBody(x,y,s,dir,w,full,ch){
  g.save();g.translate(x,y);g.scale(s*dir,s);
  E(0,2,75,10,'#0003');
  [[-40,w],[-22,-w],[24,w],[42,-w]].forEach(([o,a])=>L(o,-60,o+a,-3,9,'#9a6b3c'));
  E(0,-68,58,27,'#bd8a52');E(-8,-92,28,24,'#bd8a52');
  R(-30,-96,42,30,'#8c2f3d');R(-30,-72,42,5,'#f2c14e');
  L(48,-70,72,-118,18,'#bd8a52');
  E(84,-126,21,13,'#bd8a52',.2);E(98,-119+ch,10,7,'#a87746');E(72,-141,4,9,'#9a6b3c',-.3);
  if(full){L(80,-130,89,-129,2,'#222')}else E(85,-130,2.6,2.6,'#222');
  L(-56,-72,-68,-45,4,'#7a5230');
  g.restore();
}
function camel(c){
  const {s,x,y}=camPos(c);if(x<-160*s||x>W+160*s)return;
  const full=c.fed>=3;
  camelBody(x,y,s,c.dir,full?0:Math.sin(t*5+c.u*20)*7,full,c.chew>0?Math.sin(t*30)*3:0);
  for(let i=0;i<3;i++)E(x-18*s+i*18*s,y-172*s,7*s,7*s,i<c.fed?(full&&c.full<7&&Math.sin(t*14)>0?'#ff5a3c':'#5fd06f'):'#0007');
}
function fig(x,y,r){E(x,y,r,r*1.15,'#6b2f5c');E(x-r*.3,y-r*.3,r*.3,r*.3,'#c98ab8');L(x,y-r,x+r*.2,y-r*1.6,r*.3,'#4a6b2a')}
function drawFeed(){
  const f=feed,hz=H*.4,off=-f.cam*.25;
  sky(hz,t,off);R(0,hz,W,H-hz,'#c9a46a');
  for(let i=0;i<9;i++)E(i*330-f.cam*.4,hz+18,230,30+i%3*14,'#b48c58');
  R(0,hz+22,W,H,'#c9a46a');
  for(let i=0;i<40;i++){const x=((i*173-f.cam)%(W+200)+W+200)%(W+200)-100;E(x,hz+40+(i*97%(H*.55)),9,3,'#a9855060')}
  // soldiers advance from the horizon as time runs out
  const near=Math.max(0,Math.min(1,1-f.time/f.total));
  for(let i=0;i<7;i++){const s=.2+near*.8,x=W*.5+(i-3)*80*s+off*.15;soldier(x,hz+10+near*70,s,t*1.8+i);E(x+28*s,hz+10+near*70-150*s,6*s,10*s,'#ffa53a')}
  f.camels.slice().sort((a,b)=>b.d-a.d).forEach(camel);
  for(const s of f.shots){const sx=W*.68,sy=H-60,tx=s.wx-f.cam,p=s.p;fig(sx+(tx-sx)*p,sy+(s.y-sy)*p-Math.sin(p*Math.PI)*H*.1,22-14*p)}
  g.textAlign='center';g.font='bold 20px Georgia';for(const p of f.puffs){g.fillStyle='#fff';g.fillText(p.txt,p.wx-f.cam,p.y-(.9-p.l)*40)}
  // hands and basket
  const bob=Math.sin(t*3)*4,hx=W*.68+(mx-W/2)*.12;
  P([[hx+30,H],[hx+10,H-45+bob],[hx+50,H-62+bob],[hx+120,H]],'#7b5a36');E(hx+24,H-58+bob,24,18,'#d69c70',-.5);
  if(f.ammo>0&&f.reload<=0)fig(hx+10,H-78+bob,18);
  E(60,H-52,52,30,'#8a5a22');for(let i=0;i<f.ammo;i++)fig(23+(i%6)*15,H-72-(i>5?14:0),7);
  g.fillStyle='#fff';g.font='bold 14px Georgia';g.fillText(f.reload>0?'Filling…':f.ammo?`${f.ammo} figs`:'Tap / R to refill',64,H-10);
  g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(mx,my,14,0,7);g.stroke();L(mx-22,my,mx-7,my,2,'#fff');L(mx+7,my,mx+22,my,2,'#fff');L(mx,my-22,mx,my-7,2,'#fff');L(mx,my+7,mx,my+22,2,'#fff');
  hud([`Camels fed ${f.camels.filter(c=>c.fed>=3).length}/${HERD}`,`Soldiers in ${Math.max(0,Math.ceil(f.time))}s`]);
  // radar of the whole field
  R(W/2-90,40,180,14,'#0008');g.strokeStyle='#f2c14e';g.strokeRect(W/2-90+f.cam/WORLD()*180,40,W/WORLD()*180,14);
  f.camels.forEach(c=>E(W/2-90+c.u*180,47,3.5,3.5,c.fed<3?'#ff9b6b':c.full<7&&Math.sin(t*14)>0?'#fff':'#5fd06f'));
  if(f.warn>0){g.textAlign='center';g.font='bold 18px Georgia';g.fillStyle='#ffd0c0';g.fillText('A camel is hungry again!',W/2,78)}
  danger(Math.max(0,1-f.time/20));
}

// ---------- speed run clock ----------
const clockEl=document.getElementById('clock');
let began=0,final=0,held=0,holdAt=0;
const elapsed=()=>(holdAt||performance.now())-began-held;
function holdClock(on){if(!began||final)return;if(on){if(!holdAt)holdAt=performance.now()}else if(holdAt){held+=performance.now()-holdAt;holdAt=0}}
const fmt=ms=>{const s=Math.floor(ms/100)/10;return `${Math.floor(s/60)}:${(s%60).toFixed(1).padStart(4,'0')}`};
function startClock(){began=performance.now();final=0;held=holdAt=0;clockEl.hidden=false}
function stopClock(){holdClock(false);final=elapsed();clockEl.textContent=fmt(final);
  let best=0;try{best=+localStorage.getItem('flight-best')||0;if(!best||final<best)localStorage.setItem('flight-best',final)}catch(e){}
  return !best||final<best?'A new personal best!':'Your best: '+fmt(best)}

// ---------- escape room ----------
let room;
const RW=600,RH=640;
const view=()=>{const k=Math.min(W/RW,(H-90)/RH);return{k,ox:(W-RW*k)/2,oy:38+(H-90-RH*k)/2}};
function startRoom(){
  startClock();
  room={lit:false,has:{},chest:false,mural:false,open:false,time:0,msg:'Joseph wakes from the dream. It is pitch dark. Find the lamp.',px:W/2,py:H/2};
  mode='room';hide();
}
function modal(title,body){show(`<h2>${title}</h2>${body}`)}
function say(m){room.msg=m;tone(520,.08,'sine')}
function take(k,m){room.has[k]=true;room.msg=m;sfx.good()}
const PACK=['cloak','bread','water','gifts'];
function chestPuzzle(){
  modal('The locked chest','<p>Three dials. Carved on the lid:</p><p><i>The gifts the Magi brought.<br>The days God rested after creation.<br>The stones David took from the brook.</i></p><p id="dials"></p><p id="note" class="small">Tap a dial to turn it.</p>');
  const d=[0,0,0],row=card.querySelector('#dials');
  d.forEach((_,i)=>{const b=document.createElement('button');b.textContent='0';b.setAttribute('aria-label','Dial '+(i+1));b.style.fontSize='28px';b.style.minWidth='62px';b.onclick=()=>{d[i]=(d[i]+1)%10;b.textContent=d[i];tone(350,.05,'square',.05)};row.appendChild(b)});
  btn('Open the lid',()=>{if(d.join('')==='315'){room.chest=true;take('gifts','The chest opens! You pack the gold, frankincense and myrrh.');hide()}else{sfx.bad();card.querySelector('#note').textContent='It stays shut. See Matthew 2:11, Genesis 2:2 and 1 Samuel 17:40.'}});
  btn('Step back',hide);
}
function muralPuzzle(){
  modal('The painted tiles','<p>Press the tiles in the order the events happened.</p><div id="tiles"></div><p id="note" class="small">A wrong tile resets them all.</p>');
  const order=['Gabriel visits Mary','Jesus is born','Shepherds visit the manger','The Magi arrive'],box=card.querySelector('#tiles');let n=0;const bs=[];
  shuffle([0,1,2,3]).forEach(i=>{const b=document.createElement('button');b.className='opt';b.textContent=order[i];bs.push(b);box.appendChild(b);
    b.onclick=()=>{if(i!==n){sfx.bad();n=0;bs.forEach(x=>{x.disabled=false;x.classList.remove('ok')});card.querySelector('#note').textContent='The tiles slide back. Try again.';return}
      n++;b.disabled=true;b.classList.add('ok');tone(400+n*120,.15);
      if(n===4){room.mural=true;take('key','A loose brick slides out. Behind it is the door key!');hide()}}});
  btn('Step back',hide);
}
// hotspots in room coordinates: [name,x,y,w,h]
const SPOTS=[['lamp',262,372,76,70],['cloak',36,190,90,190],['mural',185,120,230,110],['door',456,190,124,260],['shelf',30,90,130,80],['bread',150,470,110,80],['water',34,430,90,150],['chest',370,480,170,110]];
function roomClick(x,y){
  const v=view(),rx=(x-v.ox)/v.k,ry=(y-v.oy)/v.k,r=room;
  const hit=SPOTS.find(([,a,b,w,h])=>rx>=a&&rx<=a+w&&ry>=b&&ry<=b+h);
  if(!hit)return;const n=hit[0];
  if(!r.lit){if(n==='lamp'){r.lit=true;say('The lamp is lit. Pack a cloak, bread, water and the gifts, then find a way out.');sfx.good()}else say('Too dark to see. Look for the glowing ember.');return}
  if(n==='lamp')say('The flame flickers. Hurry.');
  else if(n==='shelf')say('A scroll reads: “Arise, take the young child and his mother.” Matthew 2:13');
  else if(n==='cloak')r.has.cloak?say('The peg is empty.'):take('cloak','You take the warm cloak.');
  else if(n==='bread')r.has.bread?say('Only crumbs are left.'):take('bread','Under the cloth: fresh bread.');
  else if(n==='water')r.has.water?say('You already filled the water skin.'):take('water','You fill the water skin from the jar.');
  else if(n==='chest')r.chest?say('The chest is empty.'):chestPuzzle();
  else if(n==='mural')r.mural?say('The hiding place is empty.'):muralPuzzle();
  else if(n==='door'){
    if(!r.has.key)say('The door is locked. Where would a careful carpenter hide the key?');
    else{const miss=PACK.filter(k=>!r.has[k]);
      if(miss.length)say('Not yet! Still to pack: '+miss.join(', ')+'.');
      else{r.open=true;mode='pause';sfx.win();const quick=r.time<180;if(quick)shields++;
        show(`<h2>Out into the night</h2><p>The family slips through the door in ${Math.floor(r.time/60)}m ${Math.floor(r.time%60)}s.</p><p>${quick?'Quick work: you earned a <b>shield</b>.':'Escape in under 3 minutes to earn a bonus shield.'}</p>`);
        btn('Continue',()=>quiz(0))}}
  }
}
function drawRoom(){
  const r=room,v=view();R(0,0,W,H,'#140f0c');
  g.save();g.translate(v.ox,v.oy);g.scale(v.k,v.k);
  R(0,0,600,450,'#a98560');R(0,450,600,190,'#6f5236');
  for(let i=0;i<9;i++)L(0,30+i*48,600,30+i*48,1.5,'#0002');
  R(0,0,600,34,'#4a321e');for(let i=0;i<8;i++)R(20+i*78,0,18,48,'#5b3f26');
  // window and star
  R(440,60,100,90,'#141c44');E(505,88,4,4,'#fffbe0');L(505,74,505,108,2,'#fffbe0');L(494,88,516,88,2,'#fffbe0');L(490,60,490,150,5,'#4a321e');
  // shelf and scroll
  R(30,150,130,10,'#4a321e');R(50,122,70,26,'#f0e2bd');R(44,118,10,34,'#8a5a22');R(116,118,10,34,'#8a5a22');E(145,134,11,16,'#a5532f');
  // cloak on peg
  E(80,198,7,7,'#3d2814');if(!r.has.cloak){P([[80,196],[114,230],[122,375],[40,375],[48,230]],'#2f6b45');L(80,215,80,370,3,'#1f4a2f')}
  // mural tiles
  R(185,120,230,110,'#7a5a3c');for(let i=0;i<4;i++){const x=193+i*55;R(x,130,49,90,r.mural?'#7fa06a':'#e2cc9a')}
  P([[217,150],[232,185],[202,185]],'#f6f6ff');E(217,145,8,8,'#d69c70');E(272,182,16,8,'#f3ead8');R(256,190,32,10,'#8a5a22');L(327,155,327,205,4,'#5a3b1e');E(327,150,10,10,'#7b5a36');P([[382,145],[386,168],[408,172],[386,176],[382,200],[378,176],[356,172],[378,168]],'#c8901f');
  if(r.mural){R(268,238,64,20,'#3d2814')}
  // door
  R(456,190,124,262,'#3d2814');R(466,200,104,252,r.open?'#141c44':'#7a5230');for(const x of[492,518,544])L(x,202,x,450,2,'#0005');E(482,325,7,7,'#d8b45a');R(478,338,8,14,'#222');
  // water jar
  E(79,525,42,55,'#a5532f');R(62,458,34,20,'#8a4022');E(79,458,22,7,'#2a1a10');
  // low table with lamp
  R(232,438,136,14,'#5b3b1f');L(245,450,245,520,9,'#4a321e');L(355,450,355,520,9,'#4a321e');
  E(300,427,30,12,'#b5763c');E(330,424,10,5,'#b5763c');
  if(r.lit){const f=Math.sin(t*9)*3;P([[322,420],[331,388+f],[340,420]],'#ffb22e');E(331,413,4,8,'#fff3b0')}
  // bread basket
  E(205,520,55,26,'#8a5a22');if(!r.has.bread){E(188,505,24,15,'#d9a45a');E(222,507,24,15,'#c98f48');P([[160,500],[205,488],[215,515],[170,525]],'#e8dcc0')}
  // chest
  R(372,515,166,72,'#6e4020');P([[372,515],[390,488],[520,488],[538,515]],r.chest?'#2a1a10':'#85502a');for(const x of[390,518])R(x,490,8,97,'#c9a14a');if(!r.chest)R(440,520,30,28,'#d8b45a');
  g.restore();
  // darkness
  const lx=r.lit?v.ox+320*v.k:r.px,ly=r.lit?v.oy+400*v.k:r.py;
  const d=g.createRadialGradient(lx,ly,20*v.k,lx,ly,(r.lit?720:130)*v.k);
  d.addColorStop(0,'#0000');d.addColorStop(1,r.lit?'#0a061480':'#05030cfa');R(0,0,W,H,d);
  if(!r.lit){const a=.6+.4*Math.sin(t*4);E(v.ox+328*v.k,v.oy+420*v.k,7*v.k,7*v.k,`rgba(255,150,50,${a})`)}
  hud(['Escape the house',`Packed ${PACK.filter(k=>r.has[k]).length}/4 ${r.has.key?'· key':''}`,`Time ${Math.floor(r.time/60)}:${String(Math.floor(r.time%60)).padStart(2,'0')}`]);
  R(0,H-52,W,52,'#000c');g.fillStyle='#f6ead0';g.textAlign='center';g.font=`${Math.max(12,Math.min(16,W/34))}px Georgia`;
  const words=r.msg.split(' ');let line='',lines=[];for(const w of words){if(g.measureText(line+w).width>W-24&&line){lines.push(line);line=''}line+=w+' '}lines.push(line);
  lines.forEach((l,i)=>g.fillText(l,W/2,H-(lines.length>2?38:30)+i*16));
}

// ---------- flow ----------
function title(){mode='title';reset();
  show('<h1>Flight to Egypt</h1><p>A Christmas adventure from Matthew 2.<br>Herod is searching for the newborn King. An angel has warned Joseph in a dream. Guide the Holy Family to safety.</p><p><b>1.</b> Escape the house<br><b>2.</b> Test your knowledge<br><b>3.</b> Flee through Bethlehem<br><b>4.</b> Feed the camels and escape</p>');
  btn('Begin the journey',startRoom);
  card.insertAdjacentHTML('beforeend','<p class="small">The donkey and camels are storytelling tradition and game play; Matthew mentions neither.</p>')}
function quiz(n){
  if(n<3){ask(`Before you flee: question ${n+1} of 3`,ok=>{if(ok)shields++;quiz(n+1)});return}
  show(`<h2>“Arise, and flee into Egypt”</h2><p>You have <b>${shields}</b> shield${shields===1?'':'s'}. Each one absorbs a stumble, and up to five add 3 seconds each in the camel field.</p><p><b>Run up the stairs to the rooftops</b>, where every dodge counts double. Step off the side to drop back to the street.</p><p><b>At corners</b>, press left/A or right/D (or swipe) as the arrow flashes. Miss it and you hit the wall.</p><p>Every obstacle you dodge makes you faster. Every hit slows you down, and if you get too slow the soldiers catch you.</p><p class="small">Keys: arrows or WASD, space to jump.<br>Touch: swipe left, right, up to jump, down to duck.<br>Catch glowing scrolls for more shields.</p>`);
  btn('Run!',startRun)}
function ending(ok){mode='end';
  const record=stopClock();
  show(`<h1>Safe in Egypt</h1><p>The family is out of Herod's reach, where they stayed until his death.</p><p><i>“Out of Egypt I called my son.”</i><br><span class="small">Matthew 2:15, quoting Hosea 11:1</span></p><p>You answered <b>${stats.right}</b> of <b>${stats.asked}</b> questions correctly.</p><p>Speed run time: <b>${fmt(final)}</b><br><span class="small">${record}</span></p><p><b>Merry Christmas!</b></p>`);
  btn('Play again',title)}

// ---------- input ----------
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;
  if(mode==='run'||mode==='feed'){if(k===' '||k.startsWith('arrow'))e.preventDefault()}
  if(e.repeat)return;
  if(k==='arrowleft'||k==='a')move(-1);if(k==='arrowright'||k==='d')move(1);
  if(k==='arrowup'||k==='w'||k===' ')jump();if(k==='arrowdown'||k==='s')duck();if(k==='r')reload()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let down=null;
cv.addEventListener('pointerdown',e=>{if(mode==='room'){room.px=e.clientX;room.py=e.clientY;roomClick(e.clientX,e.clientY);return}mx=e.clientX;my=e.clientY;down={x:mx,y:my,lx:mx,moved:false,touch:e.pointerType!=='mouse'};if(mode==='feed'&&!down.touch)shoot(mx,my)});
cv.addEventListener('pointermove',e=>{
  if(mode==='room'){room.px=e.clientX;room.py=e.clientY}
  if(mode==='feed'){
    if(e.pointerType==='mouse'){mx=e.clientX;my=e.clientY}
    else if(down){if(Math.abs(e.clientX-down.x)>12)down.moved=true;if(down.moved){feed.cam=Math.max(0,Math.min(WORLD()-W,feed.cam-(e.clientX-down.lx)*1.4));down.lx=e.clientX}}
  }
  if(mode==='run'&&down){const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.max(Math.abs(dx),Math.abs(dy))>30){Math.abs(dx)>Math.abs(dy)?move(Math.sign(dx)):dy<0?jump():duck();down=null}}
});
addEventListener('pointerup',e=>{if(mode==='feed'&&down&&down.touch&&!down.moved){mx=W/2;my=e.clientY;shoot(e.clientX,e.clientY)}down=null});

// ---------- loop ----------
let last=performance.now();
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
  if(began&&!final)clockEl.textContent=fmt(elapsed());
  if(mode==='room'&&ov.style.display==='none')room.time+=dt;
  if(mode==='run')updRun(dt);else if(mode==='feed')updFeed(dt);
  g.clearRect(0,0,W,H);
  if(feed&&(mode==='feed'||mode==='end'||(mode==='pause'&&run&&run.dist>=GOAL)))drawFeed();
  else if(run&&mode!=='title')drawRun();
  else if(room&&mode!=='title'&&!run)drawRoom();
  else{const hz=H*.62;sky(hz,t);R(0,hz,W,H-hz,'#b8905a');family(W*.5,H*.93,Math.min(1.3,W/400),0,false)}
  requestAnimationFrame(loop);
}
const origTitle=title;
title=function(){run=feed=room=null;began=final=held=holdAt=0;clockEl.hidden=true;origTitle()};
title();requestAnimationFrame(loop);
