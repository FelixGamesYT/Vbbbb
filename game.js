import*as T from 'three';import{GLTFLoader}from 'three/addons/loaders/GLTFLoader.js';
const $=s=>document.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms));
let CFG={master:.8,voice:1,sfx:.8,sens:1,vhs:1,shake:1,q:1,subs:1};try{Object.assign(CFG,JSON.parse(localStorage.abs_cfg||'{}'))}catch{}
const S0=()=>({ch:1,inv:[],clues:[],flags:{},solved:false,ends:[]});let S=S0();
try{S.ends=JSON.parse(localStorage.abs_ends||'[]')}catch{}
const CH=['','Cap. 1 — Expediente','Cap. 2 — Arquivo 07','Cap. 3 — Sala de Edição','Cap. 4 — Programa-Piloto','Cap. 5 — Estúdio B'];
const OBJ=['','Atenda o telefone da recepção.','Ache o código do arquivo (corredor, leste). Procure pistas.','Pegue a fita EP.07 na prateleira do arquivo.','Assista à fita no videocassete da sala de edição (oeste).','Vá até a saída do Estúdio B (fundo do corredor).'];
// ---------- renderer ----------
const cv=$('#c'),R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
const sc=new T.Scene();sc.background=new T.Color(0x0b0a09);sc.fog=new T.Fog(0x0b0a09,6,26);
const cam=new T.PerspectiveCamera(70,1,.05,60);cam.rotation.order='YXZ';
function resize(){const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,CFG.q));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',resize);document.addEventListener('fullscreenchange',()=>{resize();$('#fs').textContent=document.fullscreenElement?'⛶ SAIR DA TELA CHEIA':'⛶ TELA CHEIA'});
function fs(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>toast('Tela cheia recusada pelo navegador'))}
$('#fs').onclick=fs;
// ---------- audio ----------
let AC,mg;let acFail=0;function ac(){if(acFail)return;try{if(!AC){AC=new AudioContext();mg=AC.createGain();mg.connect(AC.destination);hum()}if(AC.state=='suspended')AC.resume();mg.gain.value=CFG.master}catch(e){acFail=1;AC=null;console.warn('Web Audio indisponível',e)}}
let humG;function hum(){const o=AC.createOscillator(),o2=AC.createOscillator();humG=AC.createGain();o.frequency.value=60;o2.frequency.value=120.5;o2.type='sawtooth';humG.gain.value=.025*CFG.sfx;o.connect(humG);o2.connect(humG);humG.connect(mg);o.start();o2.start()}
function beep(f=800,d=.1,type='square',v=.15){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.value=v*CFG.sfx;g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g);g.connect(mg);o.start();o.stop(AC.currentTime+d)}
function stat(d=.4){if(!AC)return;const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=.2*CFG.sfx;s.buffer=b;s.connect(g);g.connect(mg);s.start()}
let ringing=null;function ring(on){clearInterval(ringing);ringing=null;if(on)ringing=setInterval(()=>{beep(1400,.12,'square',.2);setTimeout(()=>beep(1100,.12,'square',.2),160)},1400)}
// ---------- voice / subtitles ----------
const VO={Helena:[1.15,1,0],Teixeira:[.7,.9,1],Amanda:[1.8,1.08,0],Wooly:[.55,.8,1],Davi:[.95,1,1]};let lastLine=null,vq=0;
function sub(w,t){const e=$('#sub');if(!CFG.subs||!t){e.style.display='none';return}e.innerHTML=(w?`<b>${w}:</b> `:'')+t;e.style.display='block'}
function speak(w,t){lastLine=[w,t];sub(w,t);const my=++vq;return new Promise(res=>{const ms=Math.max(2200,t.length*70);let d=0;const fin=()=>{if(!d){d=1;res()}};
 if(CFG.voice>0&&'speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),p=VO[w]||VO.Davi;u.lang='pt-BR';const vs=speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('pt'));if(vs.length)u.voice=vs[p[2]?vs.length-1:0];u.pitch=p[0];u.rate=p[1];u.volume=Math.min(1,CFG.voice*CFG.master);u.onend=()=>setTimeout(fin,300);speechSynthesis.speak(u);setTimeout(fin,ms+5000)}else setTimeout(fin,ms);if(window.FAST)fin()}).then(()=>{if(my==vq)sub()})}
async function lines(a){for(const[w,t]of a)await speak(w,t)}
function toast(t,ms=2600){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',ms)}
// ---------- materials / helpers ----------
function tex(draw,w=256,h=256,rep=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.colorSpace=T.SRGBColorSpace;return t}
const noise=(g,w,h,a)=>{for(let i=0;i<w*h/8;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*a})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}};
const M={carpet:new T.MeshLambertMaterial({map:tex((g,w,h)=>{g.fillStyle='#4a4038';g.fillRect(0,0,w,h);noise(g,w,h,.5);g.strokeStyle='#5a4e44';for(let i=0;i<w;i+=32)g.strokeRect(i,0,32,h)},256,256,10)}),
 wall:new T.MeshLambertMaterial({map:tex((g,w,h)=>{g.fillStyle='#b9ad8c';g.fillRect(0,0,w,h);g.fillStyle='#8c8266';g.fillRect(0,h*.62,w,6);noise(g,w,h,.25)},256,256,3)}),
 ceil:new T.MeshLambertMaterial({color:0x8d887c}),wood:new T.MeshLambertMaterial({color:0x6b4a2f}),dark:new T.MeshLambertMaterial({color:0x222222}),metal:new T.MeshLambertMaterial({color:0x8a8f94}),
 beige:new T.MeshLambertMaterial({color:0xcfc6a4}),red:new T.MeshLambertMaterial({color:0xaa2a2a}),paper:new T.MeshBasicMaterial({color:0xf2eed8}),green:new T.MeshLambertMaterial({color:0x3f6a4a}),
 stage:new T.MeshLambertMaterial({map:tex((g,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=(i+j)%2?'#58b0e0':'#f0d060';g.fillRect(i*32,j*32,32,32)}},256,256,6)})};
const COL=[];function box(x,y,z,w,h,d,m,col=1){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);sc.add(o);if(col)COL.push({x1:x-w/2,z1:z-d/2,x2:x+w/2,z2:z+d/2,o});return o}
const wx=(z,a,b)=>box((a+b)/2,1.5,z,b-a,3,.2,M.wall),wz=(x,a,b)=>box(x,1.5,(a+b)/2,.2,3,b-a,M.wall);
function room(x1,x2,z1,z2,mat=M.carpet){const f=new T.Mesh(new T.PlaneGeometry(x2-x1,z2-z1),mat);f.rotation.x=-Math.PI/2;f.position.set((x1+x2)/2,0,(z1+z2)/2);mat.map&&mat.map.repeat.set((x2-x1)/3,(z2-z1)/3);sc.add(f);const c=new T.Mesh(new T.PlaneGeometry(x2-x1,z2-z1),M.ceil);c.rotation.x=Math.PI/2;c.position.set((x1+x2)/2,3,(z1+z2)/2);sc.add(c)}
const QS=new URLSearchParams(location.search),LT=[];function light(x,z,c=0xffe8b0,i=18){const l=new T.PointLight(c,i,14,1.6);l.position.set(x,2.8,z);if(!QS.has('nolights'))sc.add(l);LT.push(l);const p=box(x,2.97,z,1.2,.05,.3,new T.MeshBasicMaterial({color:0xfff6d0}),0)}
const label=(txt,w,h,bg='#f2eed8',fg='#222',fz=28)=>{const t=tex((g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.font=`bold ${fz}px monospace`;g.textAlign='center';txt.split('\n').forEach((l,i,a)=>g.fillText(l,W/2,H/2+(i-(a.length-1)/2)*fz*1.2+fz/3))},256,256*h/w);return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}))};
const place=(o,x,y,z,ry=0)=>{o.position.set(x,y,z);o.rotation.y=ry;sc.add(o);return o};
// ---------- level (Hameln ~2001) ----------
room(-5,5,-8,0);room(-1.5,1.5,-20,-8);room(-7.5,-1.5,-14,-9);room(1.5,7.5,-14,-9,new T.MeshLambertMaterial({color:0x55524a}));room(-5,5,-30,-20,M.stage);
wx(0,-5,5);wz(-5,-8,0);wz(5,-8,0);wx(-8,-5,-1.5);wx(-8,1.5,5);
wz(-1.5,-20,-14);wz(-1.5,-11,-8);wz(1.5,-20,-14);wz(1.5,-11,-8);wz(-7.5,-14,-9);wz(7.5,-14,-9);wx(-9,-7.5,-1.5);wx(-14,-7.5,-1.5);wx(-9,1.5,7.5);wx(-14,1.5,7.5);
wx(-20,-5,-1.5);wx(-20,1.5,5);wz(-5,-30,-20);wz(5,-30,-20);wx(-30,-5,5);
const door=box(1.5,1.2,-12,.15,2.4,2,new T.MeshLambertMaterial({color:0x7a2a22}));const doorC=COL[COL.length-1];
[[-3,-4],[3,-4],[0,-14],[-4.5,-11.5],[4.5,-11.5],[0,-25]].forEach(([x,z],i)=>light(x,z,i==5?0xffd0a0:0xffe8b0,i==5?26:16));
// reception
box(-2.5,.45,-2,3,.9,1.1,M.wood);const phone=box(-2.2,.95,-2,.35,.12,.3,M.beige,0);const handset=box(-2.2,1.03,-2,.3,.07,.08,M.dark,0);
const crt=box(-3.3,1.2,-2.1,.6,.5,.5,M.beige,0);const crtS=new T.Mesh(new T.PlaneGeometry(.44,.34),new T.MeshBasicMaterial({color:0x335544}));crtS.position.set(-3.3,1.2,-1.84);sc.add(crtS);
const memo=place(label('MEMO\nArquivo: cod = ep+dia',.3,.22),-1.5,.92,-1.9);memo.rotation.x=-Math.PI/2;
box(-4.7,.4,-6,.5,.8,2,M.green);box(3.8,.25,-1.2,2.4,.5,.9,M.red);box(3.8,.8,-.6,2.4,.9,.25,M.red);box(2.5,.45,-2.5,1.4,.9,.8,M.wood);
place(label('AMANDA\nTHE ADVENTURER',1.6,1.1,'#2a6ab0','#ffe060',26),0,1.6,-7.88,0);place(label('HAMELN\nENTERTAINMENT',2.2,.5,'#222','#ddd',30),0,2.5,-.1,Math.PI);
const plant=box(4.4,.6,-7.2,.5,1.2,.5,M.green);
// edit room
box(-6.6,.4,-12,1.1,.8,3,M.metal);const edCRT=box(-6.7,1.05,-12,.7,.6,.6,M.beige,0);const edS=new T.Mesh(new T.PlaneGeometry(.5,.4),new T.MeshBasicMaterial({color:0x223322}));edS.position.set(-6.38,1.05,-12);edS.rotation.y=Math.PI/2;sc.add(edS);
const vcr=box(-6.55,.9,-10.4,.7,.12,.45,M.dark,0);box(-6.55,.5,-10.4,.8,.9,.6,M.metal);
const cal=place(label('NOV  2001\n- 14 -\nGRAVACAO EP.07',1,.9,'#f4f0e0','#b01818',22),-1.62,1.7,-12,Math.PI/2*-1+Math.PI);cal.rotation.y=Math.PI/2;
box(-4,.4,-13.4,2.6,.8,.5,M.wood);box(-3.2,.9,-9.5,.9,1.8,.5,M.metal);
// archive
for(let i=0;i<3;i++)box(4.5,1,-13.3+i*0,2.8,.06,.5,M.metal,0);box(4.5,1,-13.5,3.2,2,.6,M.metal);box(6.9,1,-11.5,.5,2,3.5,M.metal);box(3,.5,-9.7,1,1,.7,M.wood);
const tag=place(label('PRAT. 07\nRETIRADA 3x\nSEM REGISTRO',.7,.5,'#e0d8a0','#222',22),4.5,1.3,-13.19,0);
const keyp=box(1.37,1.3,-10.2,.1,.3,.2,M.dark,0);
// studio
box(0,.02,-25,6,.04,5,M.stage,0);const bd=box(0,1.5,-29.6,10,3,.2,new T.MeshLambertMaterial({color:0x78b0d8}),0);for(let i=0;i<5;i++)box(-4+i*2,1.4,-29.4,.5,1.4+(i%2)*.8,.1,new T.MeshLambertMaterial({color:[0xf0d060,0xe07070,0x70c070][i%3]}),0);
box(2.2,.5,-23,.8,1,.6,M.metal);box(2.2,1.3,-23,.7,.6,.9,M.dark);const onair=box(0,2.6,-20.2,1.2,.3,.1,new T.MeshBasicMaterial({color:0x661111}),0);
const exit=box(4.9,1.1,-26,.15,2.2,1.2,new T.MeshLambertMaterial({color:0x353a40}),0);place(label('SAIDA',.6,.2,'#082','#fff',40),4.8,2.4,-26,-Math.PI/2);
// ---------- models ----------
const G={},loader=new GLTFLoader(),fit=(o,h)=>{const b=new T.Box3().setFromObject(o);const s=h/(b.max.y-b.min.y);o.scale.multiplyScalar(s);o.updateMatrixWorld(true);const b2=new T.Box3().setFromObject(o);o.position.y-=b2.min.y;const w=new T.Group();w.add(o);return w};
async function load(){const L=[['amanda','amanda_the_adventurer',1.3],['monster','Monster_Amanda',2.6],['wooly','wooly_old',.8],['tape','vhs_tape_rip',.2]];let n=0;
 await Promise.all(L.map(async([k,f,h])=>{const g=await loader.loadAsync(`assets/models/${f}.glb`);g.scene.traverse(o=>{if(o.isMesh){o.frustumCulled=false;if(o.material)o.material.side=T.DoubleSide}});const w=fit(g.scene,k=='tape'?.19:h);G[k]={root:w,clips:g.animations,model:g.scene};$('#load').textContent=`Carregando modelos… ${++n}/4`}))}
const bones=m=>{const b={};m.traverse(o=>{if(o.isBone)b[o.name.toLowerCase()]=o});return b};const bn=(b,re)=>Object.values(b).find(o=>re.test(o.name.toLowerCase()));
// facing offsets (verificados por screenshot; ajuste aqui se o GLB frontal mudar)
const FRONT={amanda:-Math.PI/2,wooly:0,monster:0};
function face(w,tx,tz,k,lerp=1){const a=Math.atan2(tx-w.position.x,tz-w.position.z)+FRONT[k];let d=a-w.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));w.rotation.y+=d*lerp}
const CH_={};function rig(k){const m=G[k].model,b=bones(m),r={};for(const[n,o]of Object.entries(b))r[n]=o.quaternion.clone();CH_[k]={b,r,head:bn(b,/head_06$|^head_0$|head$/)||bn(b,/head/),spine:bn(b,/spine_02|turso|spine/),arms:[bn(b,/leftarm|shoulderl|shoulder\.l/),bn(b,/rightarm|shoulderr|shoulder\.r/)],fore:[bn(b,/leftforearm|wristl/),bn(b,/rightforearm|wristr/)],hips:bn(b,/hips/)}}
const q=new T.Quaternion(),e=new T.Euler();function pose(o,x,y,z){if(!o)return;const rest=o.userData.rest||(o.userData.rest=o.quaternion.clone());q.setFromEuler(e.set(x,y,z));o.quaternion.copy(rest).multiply(q)}
let look=new T.Vector3();// where the character looks (world)
function animChar(k,w,t,mode='idle'){const c=CH_[k];if(!c)return;const s=Math.sin;
 if(k=='amanda'){const wave=mode=='talk'?1:0;pose(c.spine,.04*s(t*1.3),.06*s(t*.7),0);pose(c.arms[0],0,0,1.15+.05*s(t*1.1));pose(c.arms[1],0,0,-1.15-.05*s(t*1.2+1));
  pose(c.fore[1],0,0,wave?-.9-.5*s(t*5):0);if(wave)pose(c.arms[1],0,0,-2.3+.2*s(t*3));
  const hy=Math.atan2(look.x-w.position.x,look.z-w.position.z)-w.rotation.y;const hh=Math.max(-.8,Math.min(.8,Math.atan2(Math.sin(hy),Math.cos(hy))));pose(c.head,.05*s(t*.9)+(mode=='creepy'?-.25:0),hh*.6+.1*s(t*.6),mode=='talk'?.08*s(t*2.1):0)}
 else if(k=='wooly'){pose(c.spine,.05*s(t*1.6),.1*s(t*.8),0);pose(c.head,.08*s(t*1.1),.2*s(t*.5),.05*s(t*.7));pose(c.arms[0],0,0,.1*s(t*1.5));pose(c.arms[1],0,0,.1*s(t*1.5+2))}
}
// ---------- state / interaction ----------
const IA=[];const has=i=>S.inv.includes(i),clue=(id,t)=>{if(!S.clues.some(c=>c.id==id)){S.clues.push({id,t});toast('Pista registrada: '+t.split('—')[0].trim());beep(900,.08,'sine')}};
function item(id,n,d){if(!has(id))S.inv.push(id);ITEMS[id]=[n,d]}const ITEMS={tape:['Fita VHS "EP.07"','Etiqueta manuscrita: "Passeio no Parque". Sem data de exibição.']};
function ia(x,z,lbl,fn,when=()=>true,r=1.7){IA.push({x,z,lbl,fn,when,r})}
let ready=false,busy=false,tapeObj,wooly,amanda,monster,mixer;
function setCh(n){if(S.ch>=n&&S.ch!=n)return;S.ch=n;$('#obj').textContent=OBJ[n];card(CH[n])}
async function card(t){const c=$('#card');c.textContent=t;c.classList.remove('hide');await sleep(1800);c.classList.add('hide')}
function buildInteractions(){
 ia(-2.2,-2,'[E] ATENDER TELEFONE',async()=>{busy=true;ring(0);S.flags.c1=1;await lines([['Helena','Davi? Aqui é a Helena, da produção. Bom dia! O senhor Teixeira quer a fita do episódio sete revisada ainda hoje.'],['Davi','Mas o arquivo não fica trancado?'],['Helena','Fica. O código está num memorando em algum lugar da recepção, e a data de gravação deve estar na sala de edição. Não demore, a gente fecha às seis.'],['Helena','Ah, e Davi... se o Wooly estiver na sua mesa, não se preocupe. Ele sempre aparece nos lugares.']]);busy=false;setCh(2);S.flags.hold=1},()=>S.flags.ring&&!S.flags.c1);
 ia(-1.5,-1.9,'[E] LER MEMORANDO',async()=>{clue('memo','Memorando — "Arquivo restrito: código = nº do episódio + dia da gravação."');await speak('Davi','Número do episódio... e o dia da gravação.')},()=>true,1.3);
 ia(2.5,-2.5,'[E] EXAMINAR WOOLY',async()=>{busy=true;clue('wooly','Bilhete no Wooly — "Não deixe a Amanda ver a fita sozinha. —H."');await lines([['Wooly',S.flags.seen?'Você não devia ter olhado... ela já sabe o seu nome.':'Oi... você é novo aqui, né? Cuidado com as fitas. Algumas voltam diferentes.']]);busy=false},()=>true,2);
 ia(-1.6,-12,'[E] LER CALENDÁRIO',async()=>{clue('cal','Calendário — dia 14 circulado: "Gravação EP.07".');await speak('Davi','Dia catorze. Gravação do episódio sete.')},()=>true,1.8);
 ia(1.3,-10.6,'[E] DIGITAR CÓDIGO',()=>openKeypad(),()=>!S.solved,1.5);
 ia(4.5,-12.7,'[E] LER ETIQUETA',async()=>{clue('tag','Etiqueta — "Prateleira 07: retirada 3 vezes, sem registro. Sempre devolvida rebobinada."');await speak('Davi','Ninguém assinou a retirada. Estranho.')},()=>S.solved,2);
 ia(4.5,-12.3,'[E] PEGAR FITA VHS',()=>{item('tape',...ITEMS.tape);tapeObj.visible=false;beep(500,.1);toast('Item: Fita VHS "EP.07"');setCh(4);S.flags.tape=1},()=>S.solved&&!has('tape'),2);
 ia(-6.1,-10.4,'[E] INSERIR FITA NO VCR',()=>episode(),()=>has('tape')&&!S.flags.seen,1.7);
 ia(-6.1,-10.4,'[E] VCR (vazio)',()=>toast('O videocassete está vazio.'),()=>!has('tape')&&!S.flags.seen,1.7);
 ia(4.5,-26,'[E] SAIR DO ESTÚDIO',()=>finale(),()=>S.flags.seen,2.4)}
function openKeypad(){busy=true;$('#keypad').classList.remove('hide');document.exitPointerLock();let c='';const g=$('#kgrid');g.innerHTML='';const upd=()=>$('#kdisp').textContent=c.padEnd(4,'-');
 '123456789C0⏎'.split('').forEach(k=>{const b=document.createElement('button');b.textContent=k;b.onclick=()=>{beep(600+k.charCodeAt(0)*3,.05);if(k=='C')c='';else if(k=='⏎'){if(c=='0714'){S.solved=true;unlockDoor();$('#kdisp').style.color='#6f6';toast('Fechadura aberta');setTimeout(closeKeypad,600)}else{c='';toast('Código incorreto');beep(150,.3,'sawtooth')}}else if(c.length<4)c+=k;upd()};g.appendChild(b)});upd()}
function closeKeypad(){$('#keypad').classList.add('hide');busy=false;if(S.ch==2)setCh(3)}$('#kClose').onclick=closeKeypad;
function unlockDoor(){doorC.x1=doorC.x2=1e9;door.position.x=2.5;door.rotation.y=1.3}
function choose(q,opts){return new Promise(r=>{$('#chQ').textContent=q;const b=$('#chBtns');b.innerHTML='';opts.forEach((o,i)=>{const e=document.createElement('button');e.textContent=o;e.onclick=()=>{$('#choice').classList.add('hide');r(i)};b.appendChild(e)});$('#choice').classList.remove('hide')})}
// ---------- episode (tape) ----------
const SET=new T.Group();SET.position.set(100,0,0);let inEp=false,epMode='idle';
function buildSet(){const f=new T.Mesh(new T.PlaneGeometry(14,10),M.stage);f.rotation.x=-Math.PI/2;SET.add(f);const sky=new T.Mesh(new T.PlaneGeometry(14,5),new T.MeshBasicMaterial({color:0x7cc8f0}));sky.position.set(0,2.5,-4);SET.add(sky);
 const sun=new T.Mesh(new T.CircleGeometry(.6,24),new T.MeshBasicMaterial({color:0xffe040}));sun.position.set(3,3.4,-3.9);SET.add(sun);
 for(let i=0;i<5;i++){const t=new T.Mesh(new T.ConeGeometry(.6,1.8,6),new T.MeshLambertMaterial({color:0x3a9a4a}));t.position.set(-5+i*2.5,.9,-3.4);SET.add(t)}
 const l=new T.DirectionalLight(0xffffff,2);l.position.set(2,5,4);SET.add(l);SET.add(new T.AmbientLight(0xffffff,1.1));sc.add(SET)}
function epSetup(){inEp=true;amanda.position.set(100-.8,0,0);wooly.position.set(100+1.2,0,.2);amanda.visible=wooly.visible=true;sc.add(amanda,wooly);cam.position.set(100,1.2,3.6);cam.rotation.set(-.02,0,0);sc.background=new T.Color(0x7cc8f0);sc.fog=null;look.copy(cam.position);epMode='talk'}
function monSetup(){amanda.visible=wooly.visible=false;sc.background=new T.Color(0);SET.visible=false;monster.visible=true;monster.position.set(100,0,-1.5);const cl=G.monster.clips[0];mixer=new T.AnimationMixer(G.monster.model);if(cl){const a=mixer.clipAction(cl);a.setLoop(T.LoopOnce);a.clampWhenFinished=true;a.play()}cam.position.set(100,1.6,2.6);cam.lookAt(100,1.8,-1.5)}
async function episode(){busy=true;inEp=true;$('#prompt').style.display='none';ring(0);stat(.6);document.body.classList.add('glitch');await sleep(400);document.body.classList.remove('glitch');
 epSetup();
 await lines([['Amanda','Olá, aventureiros! Eu sou a Amanda, e hoje nós vamos fazer um passeio no parque!'],['Wooly','Amanda... tem certeza de que podemos ir tão longe sozinhos?'],['Amanda','Claro que sim, Wooly! Os aventureiros nunca têm medo! Você vem comigo, não é, aventureiro lá de casa?']]);
 const c=await choose('Episódio 07 — "Passeio no Parque"',['Seguir a Amanda até o parque','Ficar com o Wooly']);S.flags.choice=c;
 if(c==0)await lines([['Amanda','Eba! Eu sabia que você ia vir! Ninguém nunca me deixa sozinha. Ninguém.'],['Wooly','...Amanda, essa árvore não estava aí antes.']]);
 else await lines([['Wooly','Obrigado por ficar... eu fico mais calmo com companhia.'],['Amanda','Tudo bem. Eu espero aqui. Eu sempre espero.']]);
 epMode='creepy';look.set(100,1.2,5);stat(1);document.body.classList.add('shake');beep(90,1.2,'sawtooth',.2);await sleep(1200);
 monSetup();document.body.classList.add('glitch');await sleep(2600);document.body.classList.remove('glitch','shake');
 monster.visible=false;SET.visible=true;amanda.visible=wooly.visible=true;stat(.8);await sleep(500);amanda.position.set(100,0,1.2);amanda.rotation.y=0;
 await lines([['Amanda','Você assistiu até o fim, Davi. Eu nunca disse o seu nome.']]);
 inEp=false;S.flags.seen=1;sc.background=new T.Color(0x0b0a09);sc.fog=new T.Fog(0x0b0a09,6,26);P.x=-5.2;P.z=-11;P.yaw=Math.PI/2;P.pitch=0;
 amanda.visible=false;wooly.position.set(2.5,.9,-2.5);wooly.rotation.y=Math.PI;sc.add(wooly);setCh(5);ring(1);S.flags.ring2=1;
 busy=false;toast('O telefone da recepção está tocando.',4000)}
async function finale(){busy=true;document.exitPointerLock();const hasAll=S.clues.length>=5;
 const o=['Entregar a fita ao Sr. Teixeira','Destruir a fita no estúdio'];if(hasAll&&S.flags.choice==1)o.push('Devolver a fita ao Wooly (algo diz que é o certo)');
 const c=await choose('Estúdio B. A luz de ON AIR acende sozinha.',o);let id,t,p;
 if(c==0){id='A';t='FINAL A — PROGRAMAÇÃO NORMAL';p='Você entrega a fita. Na semana seguinte, o episódio vai ao ar. Ninguém menciona o seu nome nos créditos, mas a Amanda sempre o cumprimenta nas gravações.'}
 else if(c==1){id='B';t='FINAL B — FITA APAGADA';p='A fita derrete na cabeça do videocassete. No dia seguinte o arquivo está vazio... exceto a prateleira 07, com uma nova fita rebobinada.'}
 else{id='C';t='FINAL C (SECRETO) — BASTIDORES';p='Você devolve a fita ao Wooly. Ele a segura com cuidado e, pela primeira vez, ninguém ri na tela. Atrás do cenário, uma porta que não existia se entreabre.'}
 if(!S.ends.includes(id))S.ends.push(id);localStorage.abs_ends=JSON.stringify(S.ends);localStorage.removeItem('abs_save');$('#endT').textContent=t;$('#endP').textContent=p+`  [Finais desbloqueados: ${S.ends.join(', ')}]`;$('#end').classList.remove('hide')}
// ---------- player ----------
const P={x:0,z:-1,yaw:0,pitch:0,bob:0};const keys={};let state='menu',locked=false;
function collide(nx,nz){const r=.3;for(const c of COL){if(nx>c.x1-r&&nx<c.x2+r&&nz>c.z1-r&&nz<c.z2+r)return true}return false}
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code=='KeyF'&&state!='menu')fs();if(state=='play'&&!busy){if(e.code=='KeyE')interact();if(e.code=='KeyI')panel('inv');if(e.code=='KeyJ')panel('clues');if(e.code=='KeyR'&&lastLine)speak(...lastLine);}else if(e.code=='KeyR'&&lastLine&&state=='play')speak(...lastLine);if(e.code=='Escape'&&!$('#panel').classList.contains('hide'))closePanel()});
addEventListener('keyup',e=>keys[e.code]=0);
addEventListener('mousemove',e=>{if(!locked||busy||state!='play')return;P.yaw-=e.movementX*.0022*CFG.sens;P.pitch=Math.max(-1.3,Math.min(1.3,P.pitch-e.movementY*.0022*CFG.sens))});
cv.addEventListener('click',()=>{if(state=='play'&&!busy&&!locked)cv.requestPointerLock?.()});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cv;if(!locked&&state=='play'&&!busy&&$('#panel').classList.contains('hide')&&$('#set').classList.contains('hide'))pause()});
function near(){let best=null,bd=1e9;for(const i of IA){if(!i.when())continue;const d=Math.hypot(i.x-P.x,i.z-P.z);if(d<i.r&&d<bd){bd=d;best=i}}return best}
function interact(){const n=near();if(n){ac();n.fn()}}
function panel(k){busy=true;document.exitPointerLock();const b=$('#pBody');$('#pTitle').textContent=k=='inv'?'INVENTÁRIO':'REGISTRO DE INVESTIGAÇÃO';b.innerHTML=k=='inv'?(S.inv.map(i=>`<div><b>${ITEMS[i][0]}</b><br>${ITEMS[i][1]}</div>`).join('')||'<div>Vazio.</div>'):(S.clues.map(c=>`<div>${c.t}</div>`).join('')||'<div>Nenhuma pista ainda.</div>');$('#panel').classList.remove('hide')}
function closePanel(){$('#panel').classList.add('hide');busy=false}$('#pClose').onclick=closePanel;
// ---------- menus / settings / save ----------
const show=id=>$(id).classList.remove('hide'),hide=id=>$(id).classList.add('hide');
function pause(){state='pause';show('#pause')}
function resume(){hide('#pause');state='play';cv.requestPointerLock?.()}
function save(){localStorage.abs_save=JSON.stringify({S,P:{x:P.x,z:P.z,yaw:P.yaw}});toast('Jogo salvo')}
function applyState(){tapeObj.visible=!has('tape')&&!S.flags.seen;if(S.solved)unlockDoor();if(S.flags.seen){wooly.position.set(2.5,.9,-2.5);wooly.rotation.y=Math.PI;sc.add(wooly)}$('#obj').textContent=OBJ[S.ch]}
function start(cont){ac();S=S0();try{S.ends=JSON.parse(localStorage.abs_ends||'[]')}catch{}COL.forEach(c=>{});
 if(cont){const d=JSON.parse(localStorage.abs_save);S=d.S;Object.assign(P,d.P)}else{Object.assign(P,{x:0,z:-1,yaw:0,pitch:0})}
 hide('#menu');hide('#end');state='play';busy=false;applyState();if(!cont){setCh(1);setTimeout(()=>{S.flags.ring=1;ring(1)},3500)}else if(S.flags.ring&&!S.flags.c1||S.flags.ring2)ring(1);cv.requestPointerLock?.()}
function toMenu(){state='menu';ring(0);hide('#pause');hide('#end');show('#menu');$('#bCont').disabled=!localStorage.abs_save;location.reload()}
function settingsUI(){const sch=[['master','Volume geral',0,1,.05],['voice','Volume de voz',0,1,.05],['sfx','Volume de efeitos',0,1,.05],['sens','Sensibilidade',.3,3,.1],['vhs','Efeitos VHS (0=off)',0,1,1],['shake','Tremulação (0=off)',0,1,1],['q','Qualidade visual (resolução)',.5,2,.5],['subs','Legendas (0=off)',0,1,1]];const b=$('#setBody');b.innerHTML='';sch.forEach(([k,l,a,z,s])=>{const lab=document.createElement('label');lab.textContent=l;const i=document.createElement('input');i.type='range';i.min=a;i.max=z;i.step=s;i.value=CFG[k];i.oninput=()=>{CFG[k]=+i.value;applyCfg()};b.append(lab,i)})}
function applyCfg(){document.body.classList.toggle('novhs',!CFG.vhs);localStorage.abs_cfg=JSON.stringify(CFG);if(mg)mg.gain.value=CFG.master;if(humG)humG.gain.value=.025*CFG.sfx;resize()}
let setFrom='#menu';const openSet=f=>{setFrom=f;hide(f);settingsUI();show('#set')};
$('#bSet').onclick=()=>openSet('#menu');$('#pSet').onclick=()=>openSet('#pause');$('#setBack').onclick=()=>{hide('#set');show(setFrom)};$('#bCred').onclick=()=>{hide('#menu');show('#cred')};$('#credBack').onclick=()=>{hide('#cred');show('#menu')};
$('#bPlay').onclick=()=>start(false);$('#bCont').onclick=()=>start(true);$('#pRes').onclick=resume;$('#pSave').onclick=save;$('#pMenu').onclick=toMenu;$('#endBtn').onclick=toMenu;
// ---------- main loop ----------
const clk=new T.Clock();let nt=0,gt=0;const nc=$('#noise').getContext('2d');
let halt=QS.has('norender');function frame(){requestAnimationFrame(frame);if(halt)return;const dt=Math.min(clk.getDelta(),.05),t=clk.elapsedTime;
 if(ready){if(state=='play'&&!busy&&!inEp){let dx=0,dz=0;if(keys.KeyW||keys.ArrowUp)dz--;if(keys.KeyS||keys.ArrowDown)dz++;if(keys.KeyA||keys.ArrowLeft)dx--;if(keys.KeyD||keys.ArrowRight)dx++;const l=Math.hypot(dx,dz);
  if(l){dx/=l;dz/=l;const sp=(keys.ShiftLeft?4:2.6)*dt,s=Math.sin(P.yaw),c=Math.cos(P.yaw),mx=(dx*c+dz*s)*sp,mz=(-dx*s+dz*c)*sp;if(!collide(P.x+mx,P.z))P.x+=mx;if(!collide(P.x,P.z+mz))P.z+=mz;P.bob+=dt*(keys.ShiftLeft?11:8)}
  cam.position.set(P.x,1.65+Math.sin(P.bob)*.03*(l?1:0),P.z);cam.rotation.set(P.pitch,P.yaw,0)}
  look.copy(inEp?look:cam.position);
  if(wooly.parent==sc&&!inEp){const d=Math.hypot(P.x-wooly.position.x,P.z-wooly.position.z);if(S.flags.seen)face(wooly,wooly.position.x,wooly.position.z-5,'wooly',.05);else face(wooly,P.x,P.z,'wooly',.06)}
  animChar('wooly',wooly,t);if(inEp||amanda.visible){animChar('amanda',amanda,t,epMode);if(inEp){face(amanda,cam.position.x,cam.position.z,'amanda',.08);face(wooly,cam.position.x-.5,cam.position.z,'wooly',.08)}}
  mixer&&mixer.update(dt);
  const n=state=='play'&&!busy&&!inEp?near():null;const pr=$('#prompt');if(n){pr.textContent=n.lbl;pr.style.display='block'}else pr.style.display='none';
  const ph=S.flags.ring&&!S.flags.c1||S.flags.ring2&&S.flags.seen;
  // eerie: lights flicker more after the tape is taken
  const k=S.flags.tape?.6:.08;LT.forEach((l,i)=>{l.intensity=(i==5?26:16)*(Math.random()<k*dt*3?.2:1)});onair.material.color.setHex(S.flags.seen?0xff2020:0x661111);crtS.material.color.setHex(Math.random()<.5&&S.flags.tape?0x889988:0x335544);
  if(CFG.vhs&&t-nt>.08){nt=t;const w=160,h=90,im=nc.createImageData(w,h);for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}nc.putImageData(im,0,0)}
  if(CFG.vhs&&state=='play'&&Math.random()<dt*(S.flags.tape?.25:.04)&&!document.body.classList.contains('glitch')){document.body.classList.add('glitch');setTimeout(()=>document.body.classList.remove('glitch'),120)}
  document.body.classList.toggle('shake',inEp&&epMode=='creepy'&&!!CFG.shake)}
 if(inEp){} R.render(sc,cam)}
// ---------- boot ----------
async function boot(){resize();applyCfg();buildSet();
 try{await load()}catch(err){$('#load').textContent='ERRO ao carregar GLB: '+err.message+' — abra via servidor local (veja README).';console.error(err);return}
 amanda=G.amanda.root;wooly=G.wooly.root;monster=G.monster.root;tapeObj=G.tape.root;amanda.visible=monster.visible=false;sc.add(monster);sc.add(amanda);amanda.visible=false;
 rig('amanda');rig('wooly');rig('monster');place(wooly,2.5,.9,-2.5,Math.PI);tapeObj.position.set(4.5,1.42,-13.0);tapeObj.rotation.set(0,Math.PI+.3,0);box(4.5,1.4,-13.0,.7,.04,.5,M.wood,0);sc.add(tapeObj);
 if(QS.has('nowooly'))wooly.visible=false;if(QS.has('notape'))tapeObj.visible=false;buildInteractions();$('#load').textContent=localStorage.abs_save?'Modelos carregados.':'Modelos carregados.';ready=true;$('#bPlay').disabled=false;$('#bCont').disabled=!localStorage.abs_save;
 window.__g={collide,halt:v=>halt=v,render:()=>R.render(sc,cam),epSetup,monSetup,S:()=>S,P,cam,sc,G,CH_,teleport:(x,z,y)=>{P.x=x;P.z=z;if(y!=null)P.yaw=y},start,state:()=>state,interact,setFast:v=>window.FAST=v,episode,finale,CFG,faceCfg:FRONT,amanda,wooly,monster,look,keys,near}}
boot();frame();
