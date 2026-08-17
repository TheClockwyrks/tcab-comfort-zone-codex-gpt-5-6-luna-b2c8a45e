const canvas=document.querySelector('#scene'),ctx=canvas.getContext('2d');
const W=1280,H=720; let dpr=1; const $=s=>document.querySelector(s);
const items=[
 {id:'mug',name:'Honey mug',note:261,icon:'☕',color:'#d79665',desc:'a warm sip'},
 {id:'bell',name:'Brass bell',note:392,icon:'◒',color:'#e7b86c',desc:'a tiny ring'},
 {id:'paper',name:'Paper crane',note:330,icon:'⌁',color:'#a9c0bb',desc:'a folded hush'},
 {id:'stone',name:'River stone',note:196,icon:'●',color:'#a08b9e',desc:'a low hum'},
 {id:'fern',name:'Little fern',note:523,icon:'♧',color:'#86a77b',desc:'a green breath'},
 {id:'button',name:'Blue button',note:294,icon:'✦',color:'#779bb5',desc:'a soft sparkle'}
];
let placed=[],drag=null,mouse={x:0,y:0},playing=false,soundOn=true,audio=null,beat=0,loopTimer=null,complete=false; const keepsakeChime=new Audio('./assets/chime.wav'); keepsakeChime.volume=.16;
const slots=[{x:470,y:360},{x:640,y:290},{x:810,y:365},{x:550,y:480},{x:730,y:485}];
function resize(){dpr=devicePixelRatio||1; const r=canvas.getBoundingClientRect();canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener('resize',resize);resize();
function rounded(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
function bg(){
 let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5b4765');g.addColorStop(.54,'#c27f78');g.addColorStop(1,'#e9b47f');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // wall stripes / grain
 ctx.globalAlpha=.07;for(let x=0;x<W;x+=14){ctx.fillStyle=x%28?'#fff':'#3b2342';ctx.fillRect(x,0,1,H)}ctx.globalAlpha=1;
 // window
 ctx.save();rounded(95,88,240,260,120,'#2f2841');rounded(108,101,214,235,108,'#4d5274');let sky=ctx.createLinearGradient(0,105,0,330);sky.addColorStop(0,'#ecaa83');sky.addColorStop(.45,'#8c6e91');sky.addColorStop(1,'#3a3b65');rounded(119,112,192,214,98,sky);
 ctx.fillStyle='#ffe4a3';ctx.beginPath();ctx.arc(232,171,28,0,Math.PI*2);ctx.fill();ctx.fillStyle='#795d7f';ctx.beginPath();ctx.arc(245,160,27,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#f9dd9b';[[151,160],[274,206],[179,232],[281,145],[207,130]].forEach(([x,y])=>{ctx.beginPath();ctx.arc(x,y,2,0,7);ctx.fill()});ctx.restore();
 // shelves
 ctx.fillStyle='#633f45';ctx.fillRect(920,132,280,18);ctx.fillRect(920,260,280,17);ctx.fillStyle='#e1aa72';ctx.fillRect(930,150,260,6);ctx.fillStyle='#473348';ctx.fillRect(1010,86,82,48);ctx.fillStyle='#d2986b';ctx.beginPath();ctx.arc(1050,86,38,Math.PI,0);ctx.fill();
 // lamp
 ctx.fillStyle='#3d2a3b';ctx.fillRect(1040,306,10,102);ctx.fillStyle='#e8b370';ctx.beginPath();ctx.moveTo(1000,305);ctx.lineTo(1090,305);ctx.lineTo(1073,230);ctx.lineTo(1017,230);ctx.closePath();ctx.fill();ctx.fillStyle='#ffd48f';ctx.globalAlpha=.18;ctx.beginPath();ctx.arc(1045,295,120,0,7);ctx.fill();ctx.globalAlpha=1;
 // back cushions
 rounded(330,222,170,128,32,'#ad766f');rounded(790,216,177,140,34,'#7d8e79');
 // quilt foreground
 let q=ctx.createLinearGradient(0,330,0,H);q.addColorStop(0,'#dfaa85');q.addColorStop(1,'#c17f76');ctx.fillStyle=q;ctx.beginPath();ctx.moveTo(0,342);ctx.quadraticCurveTo(280,300,520,355);ctx.quadraticCurveTo(830,290,1280,350);ctx.lineTo(1280,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();
 ctx.save();ctx.globalAlpha=.16;ctx.strokeStyle='#ffe2b7';ctx.lineWidth=2;for(let y=390;y<720;y+=52){for(let x=-20;x<1280;x+=95){ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+38,y-20,x+78,y);ctx.stroke()}}ctx.restore();
 // side props
 rounded(62,462,150,100,23,'#785a65');ctx.fillStyle='#a8bd94';ctx.beginPath();ctx.ellipse(138,466,50,20,0,0,7);ctx.fill();ctx.strokeStyle='#56755b';ctx.lineWidth=8;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(138,467);ctx.quadraticCurveTo(110+i*13,400,90+i*16,385);ctx.stroke()}rounded(1050,464,160,95,20,'#6f5261');ctx.fillStyle='#e7b777';ctx.beginPath();ctx.arc(1130,497,34,0,7);ctx.fill();ctx.fillStyle='#674552';ctx.beginPath();ctx.arc(1130,497,24,0,7);ctx.fill();
}
function drawItem(it,x,y,scale=1,glow=false){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);if(glow){ctx.shadowColor=it.color;ctx.shadowBlur=24}ctx.fillStyle='#fff1dc';ctx.globalAlpha=.2;ctx.beginPath();ctx.arc(0,0,42,0,7);ctx.fill();ctx.globalAlpha=1;ctx.shadowBlur=0;
 ctx.fillStyle=it.color;ctx.strokeStyle='#5c3f51';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,29,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff4dc';ctx.font='29px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(it.icon,0,1);ctx.fillStyle='#553c4d';ctx.font='600 12px DM Sans';ctx.fillText(it.name,0,49);ctx.restore()}
function render(){bg();slots.forEach((s,i)=>{if(!placed[i]){ctx.globalAlpha=.4;ctx.strokeStyle='#fff0cf';ctx.lineWidth=2;ctx.setLineDash([5,8]);ctx.beginPath();ctx.arc(s.x,s.y,33,0,7);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1}});placed.forEach((it,i)=>drawItem(it,slots[i].x,slots[i].y,1,playing&&i===beat));if(drag){drawItem(drag.item,mouse.x,mouse.y,1.12,true)}requestAnimationFrame(render)}render();
function cards(){const el=$('#cards');el.innerHTML='';items.forEach(it=>{const c=document.createElement('div');c.className='card'+(placed.includes(it)?' used':'');c.dataset.id=it.id;c.innerHTML=`<div class="mini" style="background:${it.color}33">${it.icon}</div><div><b>${it.name}</b><small>${it.desc}</small></div>`;c.addEventListener('pointerdown',e=>startDrag(e,it,c));el.append(c)})}
function pos(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
function startDrag(e,it,c){if(placed.includes(it))return;e.preventDefault();mouse=pos(e);drag={item:it,card:c};c.setPointerCapture?.(e.pointerId);$('#hint').classList.add('hint-hide');window.addEventListener('pointermove',move);window.addEventListener('pointerup',end,{once:true})}
function move(e){mouse=pos(e)}
function end(){window.removeEventListener('pointermove',move);if(!drag)return;let best=-1,dist=60;slots.forEach((s,i)=>{if(!placed[i]){const d=Math.hypot(s.x-mouse.x,s.y-mouse.y);if(d<dist){best=i;dist=d}}});if(best>=0){placed[best]=drag.item;placed=placed.filter(Boolean); // compact order into slots
  toast(`${drag.item.name} joins the song`); ping(drag.item.note,.16); cards(); update();}
  drag=null;$('#hint').classList.remove('hint-hide')}
function update(){const n=placed.length;$('#status').textContent=n<3?`${n} keepsake${n===1?'':'s'} resting on the quilt`:n<5?`${n} keepsakes • the room is listening`:'The whole room is humming';$('#song-sub').textContent=n<3?'Place three keepsakes to begin':n<5?`${3+n} gentle notes in the evening air`:'A complete little lullaby';$('#play').disabled=n<3;complete=n>=5;if(complete){$('#song-name').textContent='The quilt remembers';$('#hint').textContent='Your room is ready. Play it again whenever you like.'}}
function toast(t){const x=$('#toast');x.textContent=t;x.classList.add('toast-show');setTimeout(()=>x.classList.remove('toast-show'),1800)}
function initAudio(){if(audio)return;audio=new (window.AudioContext||window.webkitAudioContext)();}
function ping(freq,dur=.3){if(!soundOn)return;initAudio();const o=audio.createOscillator(),g=audio.createGain(),rev=audio.createDelay(.4);o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.0001,audio.currentTime);g.gain.exponentialRampToValueAtTime(.12,audio.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+dur);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+dur+.03)}
function play(){if(playing){playing=false;$('#play').textContent='▶ Play the room';return}if(placed.length<3)return;playing=true;$('#play').textContent='Ⅱ Let it rest';beat=0;loopTimer=setInterval(()=>{if(!playing){clearInterval(loopTimer);return}ping(placed[beat%placed.length].note,.42);beat=(beat+1)%placed.length},700);ping(placed[0].note,.42)}
$('#play').addEventListener('click',play);$('#sound').addEventListener('click',()=>{soundOn=!soundOn;$('#sound').textContent=soundOn?'sound on':'sound off';$('#sound').classList.toggle('on',soundOn);if(soundOn){keepsakeChime.currentTime=0;keepsakeChime.play().catch(()=>{});ping(392,.2)}});$('#new').addEventListener('click',()=>{playing=false;clearInterval(loopTimer);placed=[];$('#song-name').textContent='The first small song';cards();update();toast('A fresh evening begins')});cards();update();
