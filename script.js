const $=s=>document.querySelector(s),cv=$('#c'),gl=cv.getContext('webgl',{preserveDrawingBuffer:true});
let P=[],C={},M=[],yaw=.8,pit=.3,dist=9,ex=0,exT=0,door=0,doorT=0,sel=null,hidden=new Set,drive=false,keys={},car={x:0,z:0,h:0,v:0,b:100};
const DEF={paint:'#b9c2cc',roof:'#111418',wheel:'#2a2f36',interior:'#3b2f2a',led:'#1fa2ff',caliper:'#1f66ff'},NAMES={paint:'رنگ بدنه',roof:'رنگ سقف',wheel:'رنگ رینگ',interior:'رنگ داخل',led:'رنگ LED',caliper:'رنگ ترمز'};let cfg={...DEF};
// triangles: position + normal
function prism(part,col,pts,z0,z1,o={}){const d=[],add=(a,b,c)=>{const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;for(const p of[a,b,c])d.push(...p,...n.map(v=>v/l))};
 const A=pts.map(p=>[p[0],p[1],z0]),B=pts.map(p=>[p[0],p[1],z1]);
 pts.forEach((_,i)=>{const j=(i+1)%pts.length;add(A[i],A[j],B[j]);add(A[i],B[j],B[i]);if(i>1){add(A[0],A[i-1],A[i]);add(B[0],B[i],B[i-1])}});
 if(!gl)return;const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);M.push({part,col,buf,n:d.length/6,...o})}
const box=(p,c,x,y,z,w,h,l,o)=>prism(p,c,[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],z-l/2,z+l/2,o);
const disc=(p,c,x,y,z,r,t,o)=>prism(p,c,[...Array(24)].map((_,i)=>[x+r*Math.cos(i*Math.PI/12),y+r*Math.sin(i*Math.PI/12)]),z-t/2,z+t/2,o);
function build(){box('chassis','#555f6b',0,.4,0,3.6,.12,1.4);box('battery','#1d6f8c',0,.29,0,2,.14,1.2);
 prism('body','paint',[[1.1,.45],[2.3,.45],[2.3,.62],[1.9,.82],[1.1,.95]],-.9,.9);prism('body','paint',[[-2.2,.45],[-1.2,.45],[-1.2,1.05],[-2.1,.98]],-.9,.9);
 prism('glass','roof',[[-1.2,1.45],[-.9,1.6],[.2,1.6],[.3,1.45]],-.62,.62);prism('glass','#27465c',[[.3,1.45],[.2,1.55],[1.1,.95],[.98,.95]],-.68,.68);
 for(const s of[-1,1]){prism('door','paint',[[-1.2,.45],[1.1,.45],[1.1,.95],[.4,1.1],[-1.2,1.05]],s*.82,s*.9,{side:s});
  box('seat','interior',-.55,.62,s*.35,.55,.2,.45);box('seat','interior',-.82,.95,s*.35,.18,.65,.45);
  box('light','led',2.31,.6,s*.55,.04,.07,.5);box('light','#ff2a3c',-2.21,.9,s*.5,.04,.07,.55);box('light','led',0,.43,s*.91,2.1,.04,.03);
  for(const x of[-1.55,1.55]){const o={off:[0,0,s*1.3]};disc('wheel','#08090b',x,.45,s*.98,.45,.28,o);disc('wheel','wheel',x,.45,s*1.13,.3,.03,o);
   for(let k=0;k<3;k++){const a=k*Math.PI/3,c=Math.cos(a)*.28,n=Math.sin(a)*.28;prism('wheel','#aab4c0',[[x-c-n*.1,.45-n+c*.1],[x+c-n*.1,.45+n+c*.1],[x+c+n*.1,.45+n-c*.1],[x-c+n*.1,.45-n-c*.1]],s*1.14,s*1.16,o)}
   disc('brake','caliper',x,.45,s*.76,.24,.08,{off:[0,0,s*.7]});box('susp','#d0a020',x,.68,s*.62,.12,.42,.12)}}
 for(const x of[-1.55,1.55])disc('motor','#c56a2d',x,.5,0,.22,.55);box('cool','#2ab5a5',1.98,.56,0,.18,.18,1);box('dash','#10161f',.75,.92,0,.22,.18,1.4);box('dash','led',.63,.98,.3,.02,.08,.4);box('ecu','#3c9b4a',.3,.52,0,.3,.1,.35);box('safety','#e8e2d0',.7,.82,-.35,.18,.12,.3)}
const mul=(a,b)=>{const r=Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[j*4+i]+=a[k*4+i]*b[j*4+k];return r};
const T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],Ry=a=>[Math.cos(a),0,-Math.sin(a),0,0,1,0,0,Math.sin(a),0,Math.cos(a),0,0,0,0,1],Rx=a=>[1,0,0,0,0,Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1],Rz=a=>[Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1,0,0,0,0,1];
let prog,U={};
function init(){const s=(t,x)=>{const h=gl.createShader(t);gl.shaderSource(h,x);gl.compileShader(h);gl.attachShader(prog,h)};prog=gl.createProgram();
 s(gl.VERTEX_SHADER,'attribute vec3 p,n;uniform mat4 V,O;varying vec3 N;void main(){N=mat3(O)*n;gl_Position=V*O*vec4(p,1.);}');
 s(gl.FRAGMENT_SHADER,'precision mediump float;uniform vec3 C;uniform float F;varying vec3 N;void main(){vec3 n=normalize(N);float d=abs(dot(n,normalize(vec3(.4,.9,.5))));gl_FragColor=vec4(mix(C*(.35+.65*d)+pow(d,24.)*.25,C,F),1.);}');
 gl.linkProgram(prog);gl.useProgram(prog);for(const u of'VOCF')U[u]=gl.getUniformLocation(prog,u);for(const i of[0,1])gl.enableVertexAttribArray(i);gl.enable(gl.DEPTH_TEST)}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function draw(pick){const w=cv.clientWidth,h=cv.clientHeight;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);gl.clearColor(...(pick?[0,0,0]:[.047,.07,.105]),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const f=1/Math.tan(.4),a=w/h,k=Math.min(1,a),proj=[f/a*k,0,0,0,0,f*k,0,0,0,0,-1.002,-1,0,0,-.2,0],yw=yaw+(drive?-car.h-Math.PI/2:0);
 let V=mul(proj,mul(T(0,0,-dist),mul(Rx(pit),mul(Ry(yw),T(-car.x,-.8,-car.z)))));gl.uniformMatrix4fv(U.V,false,V);
 const one=(m,O,col,flat)=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);gl.uniformMatrix4fv(U.O,false,O);gl.uniform3fv(U.C,col);gl.uniform1f(U.F,flat);gl.drawArrays(gl.TRIANGLES,0,m.n)};
 const base=mul(T(car.x,0,car.z),Ry(car.h));
 for(const m of M){if(m.part=='grid'){if(!pick)one(m,T(0,0,0),rgb('#1c3550'),1);continue}if(hidden.has(m.part))continue;const p=P.findIndex(q=>q.id==m.part),off=m.off||P[p].off;let O=mul(base,T(...off.map(v=>v*ex)));
  if(m.side)O=mul(O,mul(T(1,.95,m.side*.86),mul(Rx(-m.side*door*.7),mul(Rz(-door*.8),T(-1,-.95,-m.side*.86)))));
  const c=cfg[m.col]||m.col;one(m,O,pick?[(p+1)/255,0,0]:rgb(sel==m.part?'#ffd24a':c),pick||c==cfg.led?1:0)}}
const fmt=e=>{const c=$('#cur').value;return Math.round(e*C.rates[c]).toLocaleString('en')+' '+c};
const changed=()=>Object.keys(DEF).filter(k=>cfg[k]!=DEF[k]);
function prices(){const q=$('#q').value.toLowerCase(),f=$('#f').value;$('#t').innerHTML=P.filter(p=>(!f||p.cat==f)&&(p.fa+p.en).toLowerCase().includes(q)).map(p=>`<tr><td>${p.fa}<br><small>${p.en} | ${p.id}</small></td><td>×${p.qty}</td><td>${fmt(p.price)}</td><td>${fmt(p.price*p.qty)}<br><small>برآوردی</small></td></tr>`).join('')||'<tr><td>قطعه‌ای پیدا نشد.</td></tr>';
 const cats={};P.forEach(p=>cats[p.cat]=(cats[p.cat]||0)+p.price*p.qty);const opt=changed().reduce((s,k)=>s+C.options[k],0);Object.assign(cats,C.extras,{Options:opt});const tot=Object.values(cats).reduce((a,b)=>a+b);
 $('#sum').innerHTML=Object.entries(cats).map(([k,v])=>`<div>${k}: ${fmt(v)}</div>`).join('')+`<h3 id="tot">جمع برآوردی: ${fmt(tot)}</h3><small>${C.note}</small>`}
function show(id){sel=id;const p=P.find(x=>x.id==id);$('#info').textContent=p?`${p.fa} (${p.en}): ${p.desc}. تعداد ${p.qty}، قیمت واحد ${fmt(p.price)} (برآوردی، تأییدنشده). قطعه مفهومی است.`:'برای مشخصات، روی یک قطعه بزنید.'}
let last,moved;const pts=new Map;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);moved=0;last=0};
cv.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;pts.set(e.pointerId,e);if(pts.size==2){const[a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(last)zoom(last/d);last=d;moved=9;return}const dx=e.clientX-o.clientX,dy=e.clientY-o.clientY;moved+=Math.abs(dx)+Math.abs(dy);yaw+=dx*.01;pit=Math.max(0,Math.min(1.55,pit+dy*.01))};
cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);if(moved<5&&gl){draw(true);const r=cv.getBoundingClientRect(),px=new Uint8Array(4);gl.readPixels(e.clientX-r.left,r.bottom-e.clientY,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);show(P[px[0]-1]?.id)}};
const zoom=k=>dist=Math.max(3,Math.min(20,dist*k));cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.1:.9)};
cv.onkeydown=e=>{const k={ArrowLeft:()=>yaw-=.1,ArrowRight:()=>yaw+=.1,ArrowUp:()=>pit+=.1,ArrowDown:()=>pit-=.1,'+':()=>zoom(.9),'-':()=>zoom(1.1)}[e.key];if(k){e.preventDefault();k()}};
onkeydown=e=>{const k=e.code.slice(3).toLowerCase();if('wasd'.includes(k))keys[k]=1};onkeyup=e=>keys[e.code.slice(3).toLowerCase()]=0;
document.querySelectorAll('#pad button').forEach(b=>{b.style.touchAction='none';b.onpointerdown=()=>keys[b.dataset.k]=1;b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[b.dataset.k]=0});
const views={front:[-1.57,.1,8],rear:[1.57,.1,8],side:[0,.05,8],top:[0,1.55,10],in:[-1,.9,4]};document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>[yaw,pit,dist]=views[b.dataset.v]);
const stop=()=>{drive=false;Object.assign(car,{x:0,z:0,h:0,v:0})};
$('#doors').onclick=()=>doorT=1-doorT;$('#ex').onclick=()=>{stop();exT=1-exT};$('#hide').onclick=()=>{if(sel){hidden.add(sel);show()}};$('#all').onclick=()=>hidden.clear();
$('#reset').onclick=()=>{stop();hidden.clear();show();exT=doorT=0;yaw=.8;pit=.3;dist=9};$('#full').onclick=()=>cv.requestFullscreen?.();
$('#drive').onclick=()=>{drive=!drive;if(drive){exT=doorT=0;yaw=0;cv.scrollIntoView()}};$('#simr').onclick=()=>{stop();car.b=100};
const MODE={Eco:[3,35,.6],Comfort:[5,50,.8],Sport:[8,65,1.1],Performance:[11,80,1.5]};let t0=0;
function loop(t){const dt=Math.min(.05,(t-t0)/1000);t0=t;ex+=(exT-ex)*.1;door+=(doorT-door)*.1;const[acc,max,use]=MODE[$('#mode').value];
 if(drive){car.v+=((keys.w&&car.b>0?acc:0)-(keys.s?14:0)-car.v*.05)*dt;car.v=Math.max(0,Math.min(max,car.v));car.h+=((keys.a||0)-(keys.d||0))*dt*Math.min(1,car.v/5)*1.4;car.x+=Math.cos(car.h)*car.v*dt;car.z-=Math.sin(car.h)*car.v*dt;
  if(Math.abs(car.x)>55||Math.abs(car.z)>55){car.x=Math.max(-55,Math.min(55,car.x));car.z=Math.max(-55,Math.min(55,car.z));car.v=0}car.b=Math.max(0,car.b-car.v*use*dt*.01)}
 $('#dash').textContent=`سرعت ${Math.round(car.v*3.6)} km/h | باتری ${car.b.toFixed(1)}% | برد برآوردی ${Math.round(car.b*5/use)} km | مصرف ${Math.round(20*use)} kWh/100km | شتاب هدف 0–100: ${(27.8/acc).toFixed(1)} s | دمای موتور ${Math.round(35+car.v*use*.6)}°C | دمای باتری ${Math.round(25+car.v*use*.2)}°C | وضعیت: ${drive?'در حال حرکت':'متوقف'} (همه شبیه‌سازی‌شده)`;
 if(gl)draw();requestAnimationFrame(loop)}
(async()=>{try{[P,C]=await Promise.all(['parts.json','prices.json'].map(async u=>(await fetch(u)).json()))}catch{$('#err').textContent='داده‌ها بارگیری نشد. برنامه را با python app.py اجرا کنید.';return}
 if(gl){init();build();for(let i=-60;i<=60;i+=5){box('grid','',i,-.02,0,.08,.01,120);box('grid','',0,-.02,i,120,.01,.08)}}else $('#err').textContent='WebGL در دسترس نیست؛ بقیه بخش‌ها کار می‌کنند.';
 $('#opts').innerHTML=Object.keys(DEF).map(k=>`<label>${NAMES[k]} <input type="color" data-o="${k}" value="${DEF[k]}"></label>`).join('');
 document.querySelectorAll('[data-o]').forEach(i=>i.oninput=()=>{cfg[i.dataset.o]=i.value;prices()});$('#def').onclick=()=>{cfg={...DEF};document.querySelectorAll('[data-o]').forEach(i=>i.value=DEF[i.dataset.o]);prices()};
 $('#f').innerHTML='<option value="">همه دسته‌ها</option>'+[...new Set(P.map(p=>p.cat))].map(c=>`<option>${c}`).join('');$('#q').oninput=$('#f').onchange=$('#cur').onchange=prices;
 $('#pdf').onclick=()=>location.href=`quote.pdf?cur=${$('#cur').value}&opts=${changed()}`;prices();requestAnimationFrame(loop)})();
