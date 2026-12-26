;(()=>{
 const form=document.querySelector('form[name=inquiry]'),message=form.elements.message;
 const counter=form.querySelector('output'),status=form.querySelector('[role=status]'),button=form.querySelector('button');
 const mode=form.dataset.delivery||'auto';
 const netlify=mode==='netlify'||(mode==='auto'&&location.hostname.endsWith('.netlify.app'));
 const local=location.protocol==='file:'||(!netlify&&mode!=='api'&&!(mode==='auto'&&location.hostname.endsWith('.pages.dev')));
 if(local)button.lastChild.textContent=' Save inquiry draft';
 function update(){
  const n=message.value.match(/\S+/gu)?.length||0;
  counter.textContent=n.toLocaleString('en-US')+' / 1,001 words';
  counter.classList.toggle('over',n>1001);
  message.setCustomValidity(n>1001?'Please shorten your message to 1,001 words or fewer.':!n?'Please enter a message.':'');
  message.setAttribute('aria-invalid',String(n>1001));
  button.disabled=n>1001;
  status.textContent=n>1001?'Please remove '+(n-1001)+' more word'+(n===1002?'':'s')+' to continue.':'';
 }
 form.addEventListener('input',update);update();
 form.onsubmit=async event=>{
  event.preventDefault();update();
  if(!form.reportValidity()||form.dataset.busy)return;
  const data=Object.fromEntries(new FormData(form));
  if(!data.name.trim()){status.textContent='Please enter your name.';form.elements.namedItem('name').focus();return}
  if(local){
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([data.name+' <'+data.email+'>\n'+data.subject+'\n\n'+data.message],{type:'text/plain'}));
   a.download='inquiry.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
   status.textContent='Draft saved on this device. To send it, use WhatsApp or LinkedIn in Contact details.';return;
  }
  form.dataset.busy='1';button.disabled=true;status.textContent='Sending…';
  try{
   const res=await fetch(netlify?'/':'/api/inquiry',{method:'POST',body:netlify?new URLSearchParams({...data,'form-name':'inquiry'}):JSON.stringify(data),headers:{'Content-Type':netlify?'application/x-www-form-urlencoded':'application/json'},signal:AbortSignal.timeout(20000)});
   if(!res.ok||(!netlify&&!(await res.json()).saved))throw Error();
   form.reset();update();status.textContent='Thank you. Your inquiry has been received.';
  }catch{status.textContent='Could not confirm submission. Your message is still here. Please try again or contact me on LinkedIn.'}
  finally{delete form.dataset.busy;button.disabled=!message.validity.valid&&message.value.trim()!==''}
 };
})();
;(()=>{
const canvas=document.querySelector('.dam canvas'),ctx=canvas.getContext('2d'),control=document.querySelector('.motion');
const random=Math.random, tau=2*Math.PI;
function cloud(color){
 const tile=document.createElement('canvas');tile.width=tile.height=96;
 const g=tile.getContext('2d');
 for(let i=0;i<180;i++){
  const angle=random()*tau,distance=random()**.7*32,x=48+Math.cos(angle)*distance,y=48+Math.sin(angle)*distance,r=3+random()*12;
  const gradient=g.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,'rgba('+color+',.33)');gradient.addColorStop(1,'rgba('+color+',0)');
  g.fillStyle=gradient;g.fillRect(x-r,y-r,2*r,2*r)
 }
 return tile
}
const foam=cloud('251,253,255'),shadow=cloud('52,105,126'),mist=cloud('226,236,245');
// Each outlet has its own lip, horizontal exit speed, width and impact level.
const gates=[[471,278,10,337,15,-42],[506,277,11,343,17,-47],[543,276,12,348,18,-52],[583,275,14,353,20,-55],[624,274,14,359,22,-58],[671,274,16,365,23,-62],[719,273,17,369,24,-64],[772,272,18,376,25,-67],[831,271,20,381,27,-71],[894,270,21,386,28,-74]];
const jets=gates.flatMap(([x,y,a,end,b,v])=>Array.from({length:87},()=>({
 x,y,a,end,b,v,lane:random()*2-1,phase:random(),speed:.62+random()*.17,
 size:2+random()**2*7,texture:random()<.24?shadow:foam,opacity:.17+random()*.32
})));
const spray=Array.from({length:410},()=>{const x=412+random()*445;return {
 x,y:332+(x-412)*.111+random()*16,dx:random()*56-45,dy:10+random()*27,
 phase:random(),rate:.65+random()*.55,size:.7+random()*1.3
}});
const haze=Array.from({length:75},()=>{const x=413+random()*440;return {x,y:336+(x-413)*.11+random()*16,v:random()*42-38,r:23+random()*47,phase:random(),rate:.4+random()*.35}});
function render(t){
 ctx.clearRect(0,0,960,500);
 for(const p of jets){
  const u=(p.phase+t*p.speed)%1,fall=.19*u+.81*u*u;
  const x=p.x+p.v*u+p.lane*(p.a+(p.b-p.a)*u)+Math.sin(17*u+19*p.lane)*u*3;
  const y=p.y+(p.end-p.y)*fall+5*p.lane;
  const w=p.size*(.75+u),h=w*(1.55+1.3*u);
  ctx.globalAlpha=p.opacity*Math.min(1,u*7,(1-u)*5);
  ctx.setTransform(1,0,p.v/((p.end-p.y)*(.19+1.62*u)),1,x,y);
  ctx.drawImage(p.texture,-w/2,-h/2,w,h)
 }
 ctx.resetTransform();ctx.fillStyle='white';
 for(const p of spray){
  const u=(p.phase+t*p.rate)%1;
  ctx.globalAlpha=.48*Math.sin(Math.PI*u);
  ctx.fillRect(p.x+u*p.dx,p.y-4*u*(1-u)*p.dy*.55,p.size*.65,p.size)
 }
 for(const p of haze){
  const u=(p.phase+t*p.rate)%1,r=p.r*(.6+.75*u);
  ctx.globalAlpha=.18*Math.sin(Math.PI*u);
  ctx.drawImage(mist,p.x+u*p.v-r/2,p.y-24*u-r/2,r,r)
 }
 ctx.globalAlpha=1
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let playing=!reduced.matches,visible=true,frame,previous=0,time=0;
function tick(now){
 if(now-previous>=32){time+=Math.min(.06,(now-previous)/1000);previous=now;render(time)}
 frame=requestAnimationFrame(tick)
}
function update(){
 cancelAnimationFrame(frame);
 control.textContent=playing?'Ⅱ':'▶';
 control.setAttribute('aria-label',playing?'Pause waterfall':'Play waterfall');
 if(!document.documentElement.hasAttribute("data-still")&&playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
}
control.onclick=()=>{playing=!playing;update()};
reduced.onchange=()=>{playing=!reduced.matches;update()};
document.addEventListener('visibilitychange',update);window.addEventListener('portfolio-motion',update);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(document.querySelector('.hero'));
render(0);update()

})();

;(()=>{
const gallery=document.querySelector('.lab-photos');
const photos=[...gallery.querySelectorAll('.photo-open')];
const viewer=document.querySelector('#viewer');
const toggle=document.querySelector('#rotate');
const count=document.querySelector('#photo-count');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let start=0,playing=!motion.matches,visible=false,timer;
function showPhoto(step){
 start=(start+step+photos.length)%photos.length;
 photos.forEach((photo,i)=>{photo.hidden=i!==start});
 count.textContent=(start+1)+' of '+photos.length;
}
function schedule(){
 clearInterval(timer);
 toggle.textContent=playing?'Pause slideshow':'Play slideshow';
 if(!document.documentElement.hasAttribute("data-still")&&playing&&visible&&!document.hidden&&!viewer.open)timer=setInterval(()=>showPhoto(1),1500);
}
toggle.onclick=()=>{playing=!playing;schedule()};
for(const [id,step] of [['back-photo',-1],['next-photo',1]]){
 document.getElementById(id).onclick=()=>{playing=false;showPhoto(step);schedule()};
}
for(const button of document.querySelectorAll('.photo-open')){
 button.onclick=()=>{
  const photo=button.querySelector('img'),full=viewer.querySelector('img');
  full.src=photo.src;full.alt=photo.alt;
  viewer.showModal();schedule();
 };
}
viewer.querySelector('button').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
viewer.onclose=schedule;
document.addEventListener('visibilitychange',schedule);window.addEventListener('portfolio-motion',schedule);
motion.addEventListener('change',()=>{playing=!motion.matches;schedule()});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(gallery);
showPhoto(0);
schedule();
})();

;(()=>{
const menu=document.querySelector('header [aria-controls=links]'),nav=document.querySelector('nav');
function toggle(open){nav.classList.toggle('show',open);menu.setAttribute('aria-expanded',open)}
menu.onclick=()=>toggle(!nav.classList.contains('show'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.onkeydown=e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()}};
const studyButtons=document.querySelectorAll('.band button');
function selectStudy(selected){
 const expand=selected.getAttribute('aria-expanded')!=='true';
 for(const button of studyButtons){
  const show=expand&&button===selected;
  button.setAttribute('aria-expanded',String(show));
  document.getElementById(button.getAttribute('aria-controls')).hidden=!show;
 }
 if(expand && selected.getBoundingClientRect().bottom>window.innerHeight*0.52){
  selected.closest('.band').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
}
for(const button of studyButtons)button.addEventListener('click',()=>selectStudy(button));
const links=[...nav.querySelectorAll(':scope > a, #project-nav > a')];
const items=document.querySelectorAll('#publications li');
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 const reveal=new IntersectionObserver(entries=>{
   let order=0;
   for(const entry of entries){
     if(!entry.isIntersecting)continue;
     const item=entry.target;
     item.style.setProperty('--delay',order++ * 85+'ms');
     item.classList.add('reveal');
     reveal.unobserve(item);
   }
 },{threshold:0.1});
 items.forEach(item=>reveal.observe(item));
}
[...nav.children].forEach((item,index)=>item.style.setProperty('--delay',index*45+'ms'));
const certList=document.getElementById('cert-list');
function showCredentials(){certList.open=true}
nav.querySelector('[href="#certifications"]').addEventListener('click',showCredentials);
function checkHash(){if(location.hash==='#certifications')showCredentials();highlight()}
function highlight(){let selected=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=120).pop();
if(selected?.hash==='#certifications'&&matchMedia('(min-width:901px)').matches&&!certList.open)selected=links.find(a=>a.hash==='#education');if(innerHeight+scrollY>=document.body.offsetHeight-2)selected=links.at(-1);links.forEach(a=>a.classList.toggle('active',a===selected))}
addEventListener('scroll',highlight);
addEventListener('hashchange',checkHash);
certList.ontoggle=()=>{certList.querySelector('summary span').textContent=certList.open?'Hide details':'View all details';highlight()};
checkHash()

})();

;(()=>{
 const photo=document.querySelector('.lyon .photo-open'),viewer=document.querySelector('#viewer');
 const layer=document.createElement('canvas'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 layer.width=840;layer.height=1120;layer.className='flume-layer';layer.setAttribute('aria-hidden','true');
 const g=layer.getContext('2d');
 if(!g)return;
 photo.append(layer);
 let running=!reduce.matches,visible=false,large=false,frame=0,last=0,t=0;
 const controls=[document.querySelector('.lyon figcaption'),viewer].map(host=>{
  const b=document.createElement('button');b.type='button';b.className='flow-control';
  b.onclick=()=>{running=!running;refresh()};host.append(b);return b;
 });
 // Photographic coordinates of the visible free surface, excluding the flume supports.
 const bands=[
 [[124,575,575],[133,571,631],[145,567,713],[175,559,701],[213,549,680],[252,539,648],[293,529,617],[334,519,589],[340,567,584],[344,574,580]],
 [[453,558,576],[466,550,574],[479,531,571],[510,461,565],[540,455,554],[575,460,533],[602,455,514],[630,445,489],[650,431,475],[676,442,470],[700,456,472],[729,466,469]],
 [[803,405,413],[806,383,414],[840,374,418]]
 ];
 const clamp=x=>Math.min(1,Math.max(0,x)),sin=Math.sin;
 // Streamlines run from the near left toward the far right. The frame
 // masks the water but does not bend its path at the occluded edges.
 const crest=x=>Math.exp(-((x-629)**2)/4300);
 const center=x=>671-.327*x-13*crest(x);
 const span=x=>132-.092*x;
 const distance=x=>-1250*Math.log(1-x/1600);
 const field=g.createImageData(720,350),rgba=field.data;
 const cells=[],surface=[];
 for(const band of bands)for(let i=1;i<band.length;i++){
  const [a,b,c]=band[i-1],[d,e,f]=band[i];
  for(let x=a;x<d;x++){
   const k=(x-a)/(d-a),top=b+k*(e-b),bottom=c+k*(f-c);
   const mid=center(x),width=span(x),u=distance(x);
   surface[x]=[top,bottom];
   for(let y=Math.ceil(top);y<bottom;y++){
    const v=(y-mid)/width;
    const edge=clamp(Math.min(y-top,bottom-y,x-band[0][0],band.at(-1)[0]-x)/9);
    cells.push([4*((y-370)*720+x-120),u-v*22,v,edge]);
   }
  }
 }
 const length=distance(840)-distance(124);
 const foam=Array.from({length:335},(_,n)=>{
  const v=((n*.618034)%1)-.5;
  return {v,phase:(n*127.51)%length,rate:58-42*v*v+4*sin(5.41*n),size:1.2+1.1*(1+sin(n*3.47)),seed:n*7.31};
 });
 function draw(){
  const drift=56*t+2.6*sin(.83*t);
  for(const [i,u,v,edge] of cells){
   const q=u-drift, z=v*14;
   const swell=sin(q*.066+.75*sin(z*.58+q*.015)+z*.34);
   const ripple=sin(.139*q-z*.97+1.36*sin(.037*q+z*.71+t*.55));
   const capillary=sin(.31*q+z*2.7+1.7*sin(z*1.04-.077*q+t*.61));
   const fine=sin(.54*q-z*4.8+1.45*ripple);
   const slope=.43*swell+.31*ripple+.22*capillary+.13*fine;
   const glint=clamp((slope-.42)*2.1);
   const light=slope>0;
   rgba[i]=light?229:14;rgba[i+1]=light?252:61;rgba[i+2]=light?247:66;
   rgba[i+3]=edge*(Math.abs(slope)*63+glint*glint*102);
  }
  g.putImageData(field,120,370);
  for(const p of foam){
   const u=distance(124)+(p.phase+p.rate*t+2*sin(.83*t))%length;
   const x=1600*(1-Math.exp(-u/1250)),s=surface[Math.floor(x)];
   if(!s)continue;
   const y=center(x)+span(x)*p.v+1.4*sin(u*.064+p.seed)+.7*sin(p.seed+t*2.3);
   const fade=clamp(Math.min(y-s[0],s[1]-y)/9);
   if(!fade)continue;
   const r=p.size*(1-x/1900);
   g.fillStyle='rgba(246,255,251,'+fade*(.31+.23*sin(p.seed+1.9*t)+.06*sin(u*.12))+')';
   g.beginPath();g.ellipse(x,y,r*1.65,r*.52,-.32+.14*sin(p.seed+t),0,Math.PI*2);g.fill();
  }
 }
 function tick(now){
  if(now-last>=33){t+=Math.min(.06,(now-last)/1000);last=now;draw()}
  frame=requestAnimationFrame(tick);
 }
 function refresh(){
  cancelAnimationFrame(frame);
  controls.forEach(b=>b.textContent=running?'Ⅱ  Pause flow':'▶  Play flow');
  controls[1].style.display=large?'inline-flex':'none';
  if(!document.documentElement.hasAttribute("data-still")&&running&&!document.hidden&&(large||visible&&!viewer.open))frame=requestAnimationFrame(tick);
 }
 new MutationObserver(()=>{
  large=viewer.open&&viewer.querySelector('img').src===photo.querySelector('img').src;
  (large?viewer:photo).append(layer);refresh();
 }).observe(viewer,{attributes:true,attributeFilter:['open']});
 function checkPosition(){const r=photo.getBoundingClientRect(),on=r.top<innerHeight&&r.bottom>0;if(on!==visible){visible=on;refresh()}}
 addEventListener("scroll",checkPosition,{passive:true});addEventListener("resize",checkPosition);photo.querySelector("img").addEventListener("load",checkPosition);checkPosition();
 reduce.addEventListener('change',()=>{running=!reduce.matches;refresh()});
 document.addEventListener('visibilitychange',refresh);window.addEventListener('portfolio-motion',refresh);refresh();
})();

;(()=>{
 const panel=document.querySelector('#outlook-panel');
 const key='#international-outlook';
 function syncPanel(){
  if(location.hash===key){
   if(!panel.open){document.querySelector('#about').scrollIntoView({behavior:'instant'});panel.showModal()}
  }else if(panel.open)panel.close();
 }
 panel.querySelector('button').onclick=()=>panel.close();
 panel.onclick=e=>{if(e.clientX<panel.getBoundingClientRect().left)panel.close()};
 panel.onclose=()=>{if(location.hash===key)history.replaceState(null,'','#about')};
 panel.querySelector('a').onclick=()=>panel.close();
 addEventListener('hashchange',syncPanel);syncPanel();
})();

;(()=>{
 const prefs=document.querySelector('.prefs'),trigger=prefs.querySelector('#prefs-toggle'),box=prefs.querySelector('#prefs-box');
 const key='sj-portfolio-mode';
 function choose(value){
  const radio=[...box.querySelectorAll('input')].find(el=>el.value===value);
  if(!radio)return;
  document.documentElement.dataset.mode=value;
  radio.checked=true;
 }
 try{choose(localStorage.getItem(key)||'default')}catch{choose('default')}
 box.addEventListener('change',e=>{if(e.target.name!=='palette')return;choose(e.target.value);try{localStorage.setItem(key,e.target.value)}catch{}});
 function show(open){box.hidden=!open;trigger.setAttribute('aria-expanded',String(open))}
 trigger.onclick=()=>show(box.hidden);
 document.addEventListener('click',e=>{if(!prefs.contains(e.target))show(false)});
 document.addEventListener('focusin',e=>{if(!prefs.contains(e.target))show(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden){show(false);trigger.focus()}});
 box.querySelector('#get-resume').onclick=()=>{show(false);document.querySelector('.outlook-cv').click()};
 box.querySelector('#print-page').onclick=()=>{show(false);window.print()};
 let closed=[];
 window.addEventListener('beforeprint',()=>{show(false);closed=[...document.querySelectorAll('details:not([open])')];closed.forEach(el=>el.open=true)});
 window.addEventListener('afterprint',()=>{closed.forEach(el=>el.open=false);closed=[]});
})();


;(()=>{
 const panel=document.querySelector('#study-wind'),box=panel.querySelector('.wind-photo');
 const image=box.querySelector('img'),canvas=box.querySelector('canvas'),control=box.querySelector('button');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const g=canvas.getContext('2d');
 function link(){
  if(location.hash!=='#wind-engineering'&&location.hash!=='#study-wind')return;
  if(panel.hidden)document.querySelector('#open-wind').click();
  requestAnimationFrame(()=>panel.scrollIntoView({block:'start',behavior:'instant'}));
 }
 addEventListener('hashchange',link);link();
 if(!g)return;
 function start(){
  const bg=document.createElement('canvas');bg.width=960;bg.height=1280;
  const b=bg.getContext('2d');b.drawImage(image,0,0);
  // Cover just the old blade silhouettes with adjacent sky from the same photograph.
  const masks=[
   ['M443 387 Q420 384 356 408 L314 422 130 462 132 481 325 446 458 426 475 406Z',0,55],
   ['M464 390 L590 130 611 132 555 262 521 368 481 408Z',-56,-13],
   ['M464 416 L487 404 709 675 692 685 545 526 491 482 461 442Z',-61,18]
  ];
  const patch=document.createElement('canvas');patch.width=960;patch.height=1280;
  const pc=patch.getContext('2d');
  for(const [path,dx,dy] of masks){
   pc.save();pc.clearRect(0,0,960,1280);pc.filter='blur(8px)';
   pc.lineWidth=28;pc.stroke(new Path2D(path));pc.fill(new Path2D(path));pc.filter='none';
   pc.globalCompositeOperation='source-in';pc.drawImage(image,dx,dy);
   pc.restore();b.drawImage(patch,0,0);
  }
  pc.save();pc.clearRect(0,0,960,1280);pc.filter='blur(12px)';pc.beginPath();pc.ellipse(459,399,91,58,0,0,Math.PI*2);pc.fill();pc.filter='none';pc.globalCompositeOperation='source-in';pc.drawImage(image,45,158);pc.restore();b.drawImage(patch,0,0);
  const front=new Path2D('M419 1080 L428 936 L445 663 L456 414 Q444 410 450 389 Q455 363 470 372 Q488 384 488 405 L484 417 L475 417 L471 687 L466 937 L465 1080Z');
  // Project a three-bladed rotor in a tilted plane. Taper and twist vary along the span.
  const sections=[[0,10,0],[.07,11,0],[.15,15,2],[.24,15,4],[.4,11,4],[.65,7,3],[.85,4,2],[.985,2,1],[1,.45,0]];
  function blade(a){
   const c=Math.cos(a),s=Math.sin(a);
   function point(r,w){
    const x=r*c-w*s,y=r*s+w*c;
    const k=1/(1-.00034*y+.000045*x);
    return [467+x*k,403+(.942*y-.015*x)*k];
   }
   const shape=new Path2D();
   for(const side of [1,-1]){
    const seq=side===1?sections:[...sections].reverse();
    for(const [u,w,offset] of seq)shape.lineTo(...point(322*u,offset+side*w));
   }
   shape.closePath();
   const start=point(70,-16),end=point(70,16);
   const shade=g.createLinearGradient(...start,...end);
   const light=.5+.5*Math.cos(a-.62);
   const tone=100+light*82;
   const color=n=>'rgb('+n+','+n+','+(n+1)+')';
   shade.addColorStop(0,color(tone+51));shade.addColorStop(.24,color(tone+24));shade.addColorStop(.78,color(tone));shade.addColorStop(1,color(tone-29));
   g.fillStyle=shade;g.fill(shape);g.strokeStyle='rgba(36,47,51,.24)';g.lineWidth=.85;g.stroke(shape);
   g.save();g.clip(shape);g.beginPath();g.moveTo(...point(102,-16));g.lineTo(...point(102,20));g.strokeStyle='#26373b44';g.stroke();g.restore();
  }
  let angle=-1.108,playing=!reduced.matches,visible=false,id,prev=0;
  function paint(){
   g.drawImage(bg,0,0);
   for(let i=0;i<3;i++)blade(angle+i*2*Math.PI/3);
   g.save();g.clip(front);g.drawImage(image,0,0);g.restore();
  }
  function tick(now){
   if(prev)angle+=Math.min(.06,(now-prev)/1000)*Math.PI*2/7.5;
   prev=now;paint();id=requestAnimationFrame(tick);
  }
  function refresh(){
   cancelAnimationFrame(id);prev=0;
   control.setAttribute('aria-label',(playing?'Pause':'Play')+' turbine rotation');
   control.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3v18l15-9z')+'"/></svg>';
   if(!document.documentElement.hasAttribute("data-still")&&playing&&visible&&!document.hidden)id=requestAnimationFrame(tick);
  }
  control.hidden=false;control.onclick=()=>{playing=!playing;refresh()};
  reduced.addEventListener('change',()=>{playing=!reduced.matches;refresh()});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(box);
  document.addEventListener('visibilitychange',refresh);window.addEventListener('portfolio-motion',refresh);paint();refresh();
 }
 if(image.complete&&image.naturalWidth)start();else image.addEventListener('load',start,{once:true});
})();

;(()=>{
 const panel=document.querySelector('#study-water'),box=panel.querySelector('.water-photo');
 const image=box.querySelector('img'),canvas=box.querySelector('canvas'),control=box.querySelector('button');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const g=canvas.getContext('2d');
 function link(){
  if(location.hash!=='#water-engineering'&&location.hash!=='#study-water')return;
  if(panel.hidden)document.querySelector('#open-water').click();
  requestAnimationFrame(()=>panel.scrollIntoView({block:'start',behavior:'instant'}));
 }
 addEventListener('hashchange',link);link();
 if(!g)return;
 function start(){
  // Visible bands in the photograph, in native coordinates, excluding the instrument frame.
  const bands=[
   [[96,1300,1438],[142,1310,1441],[197,1323,1436],[252,1330,1424],[310,1347,1405],[372,1362,1381]],
   [[621,1184,1196],[650,1155,1197],[684,1086,1197],[710,1032,1194],[755,1022,1183],[800,1019,1162],[856,1007,1119],[900,1037,1074],[924,1052,1054]],
   [[1093,976,978],[1099,899,981],[1135,900,989],[1155,900,960],[1167,899,912],[1206,895,902]],
   [[1208,922,957],[1236,914,931],[1259,905,908]]
  ];
  const clamp=x=>Math.max(0,Math.min(x,1)),sin=Math.sin;
  const frame=g.createImageData(588,282),data=frame.data,points=[],limits=[];
  for(const band of bands)for(let k=1;k<band.length;k++){
   const [a,b,c]=band[k-1],[d,e,f]=band[k];
   for(let x=a;x<d;x++){
    const u=(x-a)/(d-a),top=b+(e-b)*u,base=c+(f-c)*u;
    limits[x]=[top,base];
    if(x%2)continue;
    for(let y=Math.ceil(top/2)*2;y<base;y+=2){
     const depth=y+.425*x-1450;
     const strength=clamp(Math.min(y-top,base-y,x-band[0][0],band.at(-1)[0]-x)/11);
     points.push([4*((y/2-443)*588+x/2-46),x-depth*.23,depth,strength]);
    }
   }
  }
  let t=0,playing=!reduced.matches,visible=false,id,prev=0;
  function paint(){
   const drift=112*t+4*sin(1.2*t);
   for(const [i,u,v,edge] of points){
    const q=u-drift;
    const wave=sin(.047*q+.038*v+.68*sin(.063*v+.019*q));
    const cross=sin(.092*q-.108*v+1.6*sin(.026*q+.052*v+.55*t));
    const fine=sin(.21*q+.24*v+1.4*cross+.6*sin(.23*v+t));
    const slope=.48*wave+.34*cross+.23*fine+.09*sin(.38*q-.25*v+wave*3);
    const shine=clamp((slope-.34)*2.1);
    data[i]=slope>0?235:6;data[i+1]=slope>0?255:53;data[i+2]=slope>0?252:61;
    data[i+3]=edge*(Math.abs(slope)*92+shine*shine*124);
   }
   g.putImageData(frame,46,443);
   g.save();g.scale(.5,.5);g.lineCap='round';
   for(let n=0;n<640;n++){
    const lane=(n*.618034%1-.5)*208;
    const x=96+(n*231.47+t*(116- .002*lane*lane+7*sin(n*6.92))+3*sin(t))%1164;
    const bounds=limits[Math.floor(x)];if(!bounds)continue;
    const y=1450-.425*x+lane+3*sin(.048*x+n);
    const strength=clamp(Math.min(y-bounds[0],bounds[1]-y)/16);
    if(!strength)continue;
    const r=(4+2.9*sin(n*8.01))*(1.25-x*.00044);
    g.strokeStyle='rgba(243,255,248,'+strength*(.38+.3*sin(n+2.7*t))+')';
    g.lineWidth=r*.76;g.beginPath();g.moveTo(x-r,y+.44*r);g.quadraticCurveTo(x,y-1,x+r,y-.44*r);g.stroke();
   }
   g.restore();
  }
  function tick(now){
   if(now-prev>=32){if(prev)t+=Math.min(.08,(now-prev)/1000);prev=now;paint()}
   id=requestAnimationFrame(tick);
  }
  function refresh(){
   cancelAnimationFrame(id);prev=0;
   control.setAttribute('aria-label',(playing?'Pause':'Play')+' water motion');
   control.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3v18l15-9z')+'"/></svg>';
   if(!document.documentElement.hasAttribute("data-still")&&playing&&visible&&!document.hidden)id=requestAnimationFrame(tick);
  }
  control.hidden=false;control.onclick=()=>{playing=!playing;refresh()};
  reduced.addEventListener('change',()=>{playing=!reduced.matches;refresh()});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(box);
  document.addEventListener('visibilitychange',refresh);window.addEventListener('portfolio-motion',refresh);paint();refresh();
 }
 if(image.complete&&image.naturalWidth)start();else image.addEventListener('load',start,{once:true});
})();

;(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement,lang=$('#locale'),scale=$('#read-size'),still=$('#still'),dlg=$('#finder'),input=$('#find-input'),list=$('#find-list');
const saved=(k,d)=>{try{return localStorage.getItem('sj-'+k)||d}catch{return d}};
const remember=(k,v)=>{try{localStorage.setItem('sj-'+k,v)}catch{}};
const fr=()=>lang.value==='fr';
const dict={"Color mode": "Mode d’affichage", "Default": "Par défaut", "Dark": "Sombre", "White": "Blanc", "Print / Save as PDF": "Imprimer / Enregistrer en PDF", "Download CV": "Télécharger le CV", "Home": "Accueil", "About": "Profil", "Projects": "Projets", "Education": "Formation", "Civil Engineer": "Ingénieur en génie civil", "View Projects": "Voir les projets", "Get in Touch": "Me contacter", "Water Engineering": "Ingénierie de l’eau", "Wind Engineering": "Ingénierie du vent", "Civil Infrastructure": "Infrastructures", "Water Engineering and Water Management – INSA Toulouse": "Ingénierie et gestion de l’eau – INSA Toulouse", "Studying Water Engineering at INSA Toulouse was a valuable learning experience that enhanced my understanding of hydraulic systems, water treatment, and sustainable water management. I particularly appreciated the combination of theoretical knowledge and practical engineering applications. The course helped me develop my technical and analytical skills while broadening my understanding of environmental challenges and sustainable engineering solutions.": "À l’INSA Toulouse, j’ai approfondi mes connaissances des systèmes hydrauliques, du traitement de l’eau et de la gestion durable des ressources en eau. J’ai particulièrement apprécié les applications pratiques des notions théoriques. Cette formation a renforcé mes compétences techniques et analytiques et m’a permis de mieux comprendre les enjeux environnementaux et les solutions durables en ingénierie.", "Water Resources Engineering – École de Centrale Lyon": "Ingénierie des ressources en eau – École Centrale de Lyon", "At École de Centrale Lyon, I studied various aspects of water resources engineering, including ocean and coastal engineering, coastal protection, river training, beach design, river hydraulics, turbulent flow, and open-channel flow. These subjects helped me understand the complex interactions between water, sediment, and engineering structures. I particularly enjoyed learning about coastal erosion, sediment transport, riverbank protection, and the design of coastal and river engineering solutions. The courses were technically enriching and provided a strong foundation for understanding real-world hydraulic and coastal engineering challenges.": "À l’École Centrale de Lyon, j’ai étudié le génie maritime et côtier, la protection des côtes, l’aménagement des cours d’eau et des plages, l’hydraulique fluviale, la turbulence et les écoulements à surface libre. Ces enseignements m’ont permis de comprendre les interactions entre l’eau, les sédiments et les ouvrages. Je me suis particulièrement intéressé à l’érosion côtière, au transport sédimentaire, à la protection des berges et à la conception d’ouvrages fluviaux et côtiers.", "Wind Engineering – École de Centrale Lyon": "Ingénierie du vent – École Centrale de Lyon", "Studying Wind Engineering at École de Centrale Lyon allowed me to develop a better understanding of atmospheric boundary layers, wind characteristics, turbulence, aerodynamics, and wind-induced forces on structures. I found the application of fluid mechanics to real-world wind engineering problems particularly interesting. The course strengthened my understanding of flow behaviour and the importance of wind effects in the design and safety of engineering structures.": "À l’École Centrale de Lyon, j’ai étudié la couche limite atmosphérique, les caractéristiques du vent, la turbulence, l’aérodynamique et les efforts exercés par le vent sur les structures. J’ai particulièrement apprécié les applications concrètes de la mécanique des fluides. Cette formation a approfondi ma compréhension des écoulements et du rôle du vent dans la conception et la sécurité des ouvrages.", "My academic background in Civil Engineering, complemented by advanced studies in France, has strengthened my technical expertise, analytical thinking, and problem-solving abilities. I particularly valued the interdisciplinary learning environment, academic rigour, and integration of theoretical knowledge with practical engineering applications. This experience has broadened my professional perspective and reinforced my commitment to sustainable and resilient infrastructure development.": "Ma formation en génie civil, complétée par mes études en France, a renforcé mes compétences techniques et ma capacité à analyser et à résoudre des problèmes. J’ai apprécié la diversité des disciplines, la rigueur scientifique et la mise en pratique des connaissances. Cette expérience a élargi mes perspectives professionnelles et conforté mon engagement en faveur d’infrastructures durables et résilientes.", "About me": "À propos", "I am a civil engineer from Nepal 🇳🇵, a country geographically situated along the southern slopes of the Himalayas, and I relocated to France to pursue studies in water resources engineering with a passion for sustainable water-retaining structures and infrastructure development. After completing my Master's degree in Water Engineering at INSA Toulouse, I am now pursuing another Master's studies in Water & Wind Engineering at École de Centrale Lyon, France 🇫🇷.": "Je suis ingénieur en génie civil, originaire du Népal 🇳🇵, sur le versant sud de l’Himalaya. Mon intérêt pour les ouvrages de retenue d’eau et les infrastructures durables m’a conduit en France pour étudier l’ingénierie des ressources en eau. Après un premier master en ingénierie de l’eau à l’INSA Toulouse, je poursuis un second master en ingénierie de l’eau et du vent à l’École Centrale de Lyon, en France 🇫🇷.", "My interests span fluid mechanics, hydraulics, hydrology, water management, hydraulic structures, river and ocean protection works, wind engineering, and sustainable infrastructure. I’m passionate about developing practical, innovative, and climate-resilient engineering solutions while continuously learning and connecting technical knowledge with real-world challenges.": "Mes centres d’intérêt couvrent la mécanique des fluides, l’hydraulique, l’hydrologie, la gestion de l’eau, les ouvrages hydrauliques, les protections fluviales et maritimes, l’ingénierie du vent et les infrastructures durables. J’aime développer des solutions concrètes et innovantes, adaptées au changement climatique, en reliant les connaissances techniques aux défis du terrain.", "Seeking an entry‑level role where these skills can support safe, efficient and sustainable infrastructure and environmental projects.": "Je recherche un premier poste pour contribuer à des projets d’infrastructures et d’environnement alliant sécurité, efficacité et durabilité.", "Water • Wind • Infrastructure • Sustainability • Innovation": "Eau • Vent • Infrastructures • Durabilité • Innovation", "Explore engineering tools": "Découvrir les outils", "International outlook": "Perspectives internationales", "France, Europe & Switzerland": "France, Europe et Suisse", "I’m looking for graduate roles in water resources, wind engineering and civil infrastructure in France, Switzerland and elsewhere in Europe.": "Je recherche un premier poste en ingénierie des ressources en eau, en ingénierie du vent ou en génie civil en France, en Suisse ou ailleurs en Europe.", "I’m particularly interested in designing hydraulic structures, improving flood and coastal protection, and assessing how wind affects bridges and buildings.": "Je m’intéresse particulièrement à la conception d’ouvrages hydrauliques, à la protection contre les inondations et l’érosion côtière, ainsi qu’aux effets du vent sur les ponts et les bâtiments.", "I’d like to join a team where I can use laboratory testing and modelling to help design infrastructure that can withstand a changing climate.": "Je souhaite rejoindre une équipe où je pourrai associer essais en laboratoire et modélisation pour concevoir des infrastructures adaptées au changement climatique.", "Get in touch": "Me contacter", "Laboratory research": "Recherche en laboratoire", "Beach wave experiment · École de Centrale Lyon": "Essai de houle sur une plage – École Centrale de Lyon", "École de Centrale Lyon": "École Centrale de Lyon", "Beach waves and coastal dynamics": "Houle et dynamique côtière", "The wave flume at École de Centrale Lyon illustrates how waves travel towards a beach. I studied how waves change shape in shallow water and how breaking waves can move sediment along the coast.": "Le canal à houle de l’École Centrale de Lyon illustre la propagation des vagues vers une plage. J’ai étudié leur transformation en eau peu profonde et le transport des sédiments provoqué par le déferlement.", "Rheological analysis": "Analyse rhéologique", "I studied how fluids resist deformation by examining the relationship between shear stress and shear rate. This helps explain why some fluids become easier to stir as the stirring speed increases.": "J’ai étudié la résistance des fluides à la déformation en analysant la relation entre contrainte et vitesse de cisaillement. Cette relation explique pourquoi certains fluides deviennent plus faciles à mélanger lorsque la vitesse d’agitation augmente.", "Wind tunnel testing": "Essais en soufflerie", "Wind tunnel tests help explain how air moves around a structure. By varying wind speed and direction, engineers can study where pressure builds up and how the forces on a model change.": "Les essais en soufflerie permettent de visualiser l’écoulement de l’air autour d’un ouvrage. En faisant varier la vitesse et la direction du vent, on peut repérer les zones de surpression et mesurer les variations des efforts sur une maquette.", "Membrane filtration and disinfection": "Filtration membranaire et désinfection", "At INSA Toulouse, I studied how microfiltration (MF) removes suspended particles, ultrafiltration (UF) retains smaller particles and large molecules, and reverse osmosis (RO) separates dissolved salts from water. I also explored how disinfection inactivates microorganisms that remain after treatment.": "À l’INSA Toulouse, j’ai étudié la microfiltration pour éliminer les particules en suspension, l’ultrafiltration pour retenir les petites particules et les macromolécules, et l’osmose inverse pour séparer les sels dissous de l’eau. J’ai aussi étudié la désinfection des micro-organismes résiduels.", "Flow measurement": "Mesure des écoulements", "I tracked Taylor bubbles across successive video frames to study their speed and shape in vertical and inclined pipes.": "J’ai suivi des bulles de Taylor image par image afin d’étudier leur vitesse et leur forme dans des conduites verticales et inclinées.", "Water chemistry": "Chimie de l’eau", "At Toulouse Biotechnology Institute, I compared laboratory measurements with model predictions to study how competing ions affect the amount of nitrogen a sorbent can capture.": "Au Toulouse Biotechnology Institute, j’ai comparé les mesures de laboratoire aux prévisions des modèles pour étudier l’effet de la compétition ionique sur la quantité d’azote captée par un sorbant.", "Pause slideshow": "Suspendre le diaporama", "Technical skills": "Compétences techniques", "Engineering Tools": "Outils d’ingénierie", "Design / CAD Software": "Conception et CAO", "Graphic Design": "Conception graphique", "Structural & Geotechnical Analysis": "Analyse structurelle et géotechnique", "Programming & GIS Mapping": "Programmation et cartographie SIG", "Office & Productivity": "Bureautique et productivité", "Excel, Word & PowerPoint": "Excel, Word et PowerPoint", "Project and Research Experiences": "Projets et expériences de recherche", "Case study · Toulouse, France": "Étude de cas · Toulouse, France", "Wastewater treatment plant design": "Conception d’une station d’épuration", "SUEZ Toulouse · Activated sludge · Anaerobic digestion": "SUEZ Toulouse · Boues activées · Digestion anaérobie", "View case study": "Voir l’étude de cas", "At Ginestous-Garonne in Toulouse, two biological processes work together. One cleans the water. The other recovers energy from the sludge left behind. ASTEO, part of the SUEZ group, operates the plant.": "À Ginestous-Garonne, deux procédés biologiques complémentaires permettent de traiter l’eau et de récupérer de l’énergie à partir des boues résiduelles. ASTEO, filiale du groupe SUEZ, exploite cette station toulousaine.", "Activated sludge": "Boues activées", "In aerated tanks, microorganisms break down organic matter in wastewater. Settling tanks separate the microbial flocs from the treated water. Returning a portion of this sludge to the aeration tanks keeps enough microorganisms in the system to treat incoming wastewater.": "Dans les bassins aérés, les micro-organismes dégradent la matière organique. Les décanteurs séparent les flocs microbiens de l’eau traitée. Le recyclage d’une partie des boues vers les bassins maintient la concentration de micro-organismes nécessaire au traitement des eaux entrantes.", "Anaerobic digestion": "Digestion anaérobie", "At the Energibio unit, microorganisms break down organic matter in heated digesters without oxygen. The resulting biogas is purified into biomethane and fed into the local gas network.": "Dans les digesteurs chauffés de l’unité Energibio, les micro-organismes dégradent la matière organique en l’absence d’oxygène. Le biogaz est épuré en biométhane, puis injecté dans le réseau local.", "Toulouse Métropole reported about": "Toulouse Métropole indique une production d’environ", "39.2 GWh of biomethane": "39,2 GWh de biométhane", "production in 2021.": "en 2021.", "Plant overview · Toulouse Métropole ↗": "Présentation de la station · Toulouse Métropole ↗", "Taylor bubbles in vertical and inclined pipes": "Bulles de Taylor dans des conduites verticales et inclinées", "Toulouse Biotechnology Institute · Research project · 2026": "Toulouse Biotechnology Institute · Projet de recherche · 2026", "I trained in image processing to study elongated gas bubbles in liquid-filled pipes. The project focused on how to measure a bubble’s speed and shape as the pipe changes from vertical to inclined.": "Une formation au traitement d’images a permis d’étudier les bulles de gaz allongées dans des conduites remplies de liquide. Le projet portait sur la mesure de leur vitesse et de leur forme en fonction de l’inclinaison de la conduite.", "Nitrogen sorption and ionic competition": "Sorption de l’azote et compétition ionique", "Toulouse Biotechnology Institute · Master’s internship · 2026": "Toulouse Biotechnology Institute · Stage de master · 2026", "I combined experiments and modelling to investigate how other ions in a solution compete with nitrogen compounds for sorption sites. This work explored how the composition of water affects treatment.": "Les essais et la modélisation ont permis d’étudier la compétition entre les ions en solution et les composés azotés pour les sites de sorption. La composition de l’eau influe ainsi sur son traitement.", "Water4Future Hackathon": "Hackathon Water4Future", "European Consortium of Innovative Universities · 2026": "Consortium européen des universités innovantes · 2026", "I participated in the Water4Future Hackathon, which brought students together to develop ideas for sustainable water engineering and management.": "Le hackathon Water4Future a réuni des étudiants pour imaginer des solutions durables en ingénierie et en gestion de l’eau.", "Experimental Characterization of Fully Developed Turbulent Pipe Flow Using Hot-Wire Anemometry": "Caractérisation expérimentale d’un écoulement turbulent établi en conduite par anémométrie à fil chaud", "National Institute of Applied Sciences of Toulouse · Research project · 2025": "Institut national des sciences appliquées de Toulouse · Projet de recherche · 2025", "Hot-wire measurements captured rapid changes in velocity inside a pipe. The flow was fully developed, so its mean velocity profile remained constant along the pipe. Local velocity still fluctuated over time. The size of these fluctuations indicates the intensity of turbulence.": "Les mesures à fil chaud ont permis de suivre les variations rapides de vitesse dans une conduite. Le profil de vitesse moyenne reste constant le long de la conduite en régime établi. La vitesse locale fluctue au cours du temps. L’amplitude de ces fluctuations indique l’intensité de la turbulence.", "Wind Tunnel Measurements of Aerodynamic Drag on Circular Cylinders": "Mesure en soufflerie de la traînée aérodynamique de cylindres circulaires", "Wind tunnel tests measured the drag force on circular cylinders. As air flows around a cylinder, it separates from the surface and forms a wake. Lower pressure in the wake contributes to drag. This effect matters when estimating wind loads on chimneys and tubular towers.": "Les essais en soufflerie ont mesuré la traînée exercée sur des cylindres circulaires. L’air se détache de la surface du cylindre et forme un sillage. La dépression dans ce sillage contribue à la traînée. Ce phénomène intervient dans l’estimation des efforts du vent sur les cheminées et les tours tubulaires.", "Research": "Recherche", "Academic background": "Parcours universitaire", "M.Sc. in Water and Wind Engineering": "Master en ingénierie de l’eau et du vent", "M.Sc. in Water Engineering and Water Management": "Master en ingénierie et gestion de l’eau", "B.Sc. in Civil Engineering": "Licence en génie civil", "Diploma in Civil Engineering": "Diplôme en génie civil", ", Nepal": ", Népal", "Licenses & Certifications": "Agréments et certifications", "Registered Civil Engineer": "Ingénieur en génie civil agréé", "Nepal Engineering Council · Jan 2024": "Nepal Engineering Council · Janv. 2024", "Registration No. 89020": "N° d’inscription 89020", "Verify registration": "Vérifier l’inscription", "View all details": "Voir les détails", "Python, data science and applied machine learning": "Python, science des données et apprentissage automatique appliqué", "Course details": "Détails du cours", "Oct 2026": "Oct. 2026", "Aug 2026": "Août 2026", "Feb 2026": "Févr. 2026", "Dec 2025": "Déc. 2025", "May 2025": "Mai 2025", "Read article": "Lire l’article", "Jan 2024": "Janv. 2024", "View ranking profile": "Voir le classement", "Related training": "Formations complémentaires", "Fundamentals of Traffic Safety": "Principes de sécurité routière", "Traffic Safety Management": "Gestion de la sécurité routière", "Linköping University, Sweden": "Université de Linköping, Suède", "Languages": "Langues", "English": "Anglais", "French": "Français", "Japanese": "Japonais", "Nepali": "Népalais", "Native": "Langue maternelle", "Bengali": "Bengali", "Hindi": "Hindi", "Have a research question or a project in mind? I’d love to hear from you.": "Une question de recherche ou un projet en tête ? Écrivez-moi !", "For more contact on": "Retrouvez-moi aussi sur", "Your name *": "Votre nom *", "Your email *": "Votre adresse e-mail *", "Subject": "Objet", "Inquiry message *": "Votre message *", "Send Message": "Envoyer le message", "Water Resources Engineer | Researcher | Climate Change | Ocean and Coastal Risk Assessment": "Ingénieur en ressources en eau | Chercheur | Changement climatique | Évaluation des risques marins et côtiers", "Specializing in Fluid Mechanics and Water Resources Engineering": "Spécialisation en mécanique des fluides et en ingénierie des ressources en eau"};
Object.assign(dict,{'Search portfolio':'Rechercher dans le portfolio','Close search':'Fermer la recherche','Search projects, skills, education…':'Projets, compétences, formation…','Portfolio settings':'Réglages du portfolio','Translate':'Traduire','Text size':'Taille du texte','Large':'Grand','Extra large':'Très grand','Pause animations':'Suspendre les animations','Reset settings':'Réinitialiser les réglages','Save inquiry draft':'Enregistrer le brouillon','Hide details':'Masquer les détails','Play slideshow':'Lancer le diaporama','Ⅱ  Pause flow':'Ⅱ  Suspendre','▶  Play flow':'▶  Reprendre','Enter your message here…':'Votre message…','Inquiry about water engineering or research collaboration':'Projet hydraulique ou collaboration','Please enter your name.':'Veuillez saisir votre nom.','Sending…':'Envoi en cours…','Thank you. Your inquiry has been received.':'Merci. Votre message a bien été reçu.','Draft saved on this device. To send it, use WhatsApp or LinkedIn in Contact details.':'Brouillon enregistré. Utilisez le portfolio en ligne pour envoyer votre message.','Could not confirm submission. Your message is still here. Please try again or contact me on LinkedIn.':'Envoi non confirmé. Votre message est conservé. Réessayez ou contactez-moi sur LinkedIn.'});
const [extra,data,keys]=[{"ne": {"Lyon, France": "लियोँ, फ्रान्स", "Color mode": "रङ मोड", "Default": "पूर्वनिर्धारित", "Dark": "गाढा", "White": "सेतो", "Print / Save as PDF": "प्रिन्ट / PDF सुरक्षित गर्नुहोस्", "Download CV": "सीभी डाउनलोड", "Home": "गृहपृष्ठ", "About": "परिचय", "Projects": "परियोजना", "Publications": "प्रकाशन", "Education": "शिक्षा", "Certifications": "प्रमाणपत्र", "Contact": "सम्पर्क", "Civil Engineer": "सिभिल इन्जिनियर", "View Projects": "परियोजना हेर्नुहोस्", "Get in Touch": "सम्पर्क गर्नुहोस्", "Water Engineering": "जल इन्जिनियरिङ", "Wind Engineering": "वायु इन्जिनियरिङ", "Civil Infrastructure": "भौतिक पूर्वाधार", "Water Engineering and Water Management – INSA Toulouse": "जल इन्जिनियरिङ र व्यवस्थापन – INSA Toulouse", "Studying Water Engineering at INSA Toulouse was a valuable learning experience that enhanced my understanding of hydraulic systems, water treatment, and sustainable water management. I particularly appreciated the combination of theoretical knowledge and practical engineering applications. The course helped me develop my technical and analytical skills while broadening my understanding of environmental challenges and sustainable engineering solutions.": "INSA Toulouse मा मैले जल प्रणाली, पानी प्रशोधन र जलस्रोतको दिगो व्यवस्थापनबारे अध्ययन गरेँ। सैद्धान्तिक ज्ञानलाई व्यवहारमा उतार्ने अवसर विशेष रुचिकर थियो। यसबाट मेरो प्राविधिक र विश्लेषणात्मक क्षमता बढ्यो र वातावरणीय चुनौती तथा दिगो समाधानबारे बुझाइ गहिरियो।", "Water Resources Engineering – École de Centrale Lyon": "जलस्रोत इन्जिनियरिङ – École Centrale de Lyon", "At École de Centrale Lyon, I studied various aspects of water resources engineering, including ocean and coastal engineering, coastal protection, river training, beach design, river hydraulics, turbulent flow, and open-channel flow. These subjects helped me understand the complex interactions between water, sediment, and engineering structures. I particularly enjoyed learning about coastal erosion, sediment transport, riverbank protection, and the design of coastal and river engineering solutions. The courses were technically enriching and provided a strong foundation for understanding real-world hydraulic and coastal engineering challenges.": "École Centrale de Lyon मा मैले समुद्री र तटीय इन्जिनियरिङ, तट संरक्षण, नदी र समुद्रतट व्यवस्थापन, नदी जलगतिकी, विक्षुब्ध प्रवाह तथा खुला सतहको प्रवाह अध्ययन गरेँ। पानी, तलछट र संरचनाबीचको सम्बन्ध बुझ्दै तटीय कटान, तलछट ढुवानी, नदीकिनार संरक्षण र संरचना डिजाइनमा विशेष रुचि राखेँ।", "Wind Engineering – École de Centrale Lyon": "वायु इन्जिनियरिङ – École Centrale de Lyon", "Studying Wind Engineering at École de Centrale Lyon allowed me to develop a better understanding of atmospheric boundary layers, wind characteristics, turbulence, aerodynamics, and wind-induced forces on structures. I found the application of fluid mechanics to real-world wind engineering problems particularly interesting. The course strengthened my understanding of flow behaviour and the importance of wind effects in the design and safety of engineering structures.": "École Centrale de Lyon मा मैले वायुमण्डलीय सीमा तह, हावाका विशेषता, विक्षुब्धता, वायुगतिकी र संरचनामा हावाले पार्ने भार अध्ययन गरेँ। तरल यान्त्रिकीको व्यावहारिक प्रयोगले वायु प्रवाह र संरचनाको डिजाइन तथा सुरक्षामा यसको भूमिका बुझ्न मद्दत गर्‍यो।", "My academic background in Civil Engineering, complemented by advanced studies in France, has strengthened my technical expertise, analytical thinking, and problem-solving abilities. I particularly valued the interdisciplinary learning environment, academic rigour, and integration of theoretical knowledge with practical engineering applications. This experience has broadened my professional perspective and reinforced my commitment to sustainable and resilient infrastructure development.": "सिभिल इन्जिनियरिङको आधार र फ्रान्सको अध्ययनले मेरो प्राविधिक क्षमता, विश्लेषण र समस्या समाधानका सीप विकास गर्‍यो। विभिन्न विषय, वैज्ञानिक विधि र व्यावहारिक अभ्यासले मेरो व्यावसायिक दृष्टिकोण फराकिलो बनायो र दिगो तथा विपद् उत्थानशील पूर्वाधारप्रतिको प्रतिबद्धता बढायो।", "About me": "मेरो परिचय", "I am a civil engineer from Nepal 🇳🇵, a country geographically situated along the southern slopes of the Himalayas, and I relocated to France to pursue studies in water resources engineering with a passion for sustainable water-retaining structures and infrastructure development. After completing my Master's degree in Water Engineering at INSA Toulouse, I am now pursuing another Master's studies in Water & Wind Engineering at École de Centrale Lyon, France 🇫🇷.": "म हिमालयको दक्षिणी काखमा अवस्थित नेपाल 🇳🇵 को सिभिल इन्जिनियर हुँ। दिगो जलधारण संरचना र पूर्वाधार विकासप्रतिको रुचिले मलाई जलस्रोत इन्जिनियरिङ पढ्न फ्रान्स ल्यायो। INSA Toulouse बाट जल इन्जिनियरिङमा स्नातकोत्तर पूरा गरेपछि अहिले फ्रान्स 🇫🇷 को École Centrale de Lyon मा जल तथा वायु इन्जिनियरिङमा दोस्रो स्नातकोत्तर गर्दै छु।", "My interests span fluid mechanics, hydraulics, hydrology, water management, hydraulic structures, river and ocean protection works, wind engineering, and sustainable infrastructure. I’m passionate about developing practical, innovative, and climate-resilient engineering solutions while continuously learning and connecting technical knowledge with real-world challenges.": "मेरा रुचिहरूमा तरल यान्त्रिकी, जलगतिकी, जलविज्ञान, जल व्यवस्थापन, जल संरचना, नदी र समुद्री तट संरक्षण, वायु इन्जिनियरिङ तथा दिगो पूर्वाधार पर्छन्। निरन्तर सिक्दै प्राविधिक ज्ञानलाई वास्तविक चुनौतीसँग जोडेर व्यावहारिक, नवीन र जलवायु परिवर्तन सहन सक्ने समाधान विकास गर्न चाहन्छु।", "Seeking an entry‑level role where these skills can support safe, efficient and sustainable infrastructure and environmental projects.": "सुरक्षित, प्रभावकारी र दिगो पूर्वाधार तथा वातावरणीय परियोजनामा योगदान दिन प्रारम्भिक तहको अवसर खोज्दै छु।", "Water • Wind • Infrastructure • Sustainability • Innovation": "पानी • हावा • पूर्वाधार • दिगोपना • नवप्रवर्तन", "Explore engineering tools": "इन्जिनियरिङ उपकरण हेर्नुहोस्", "International outlook": "अन्तर्राष्ट्रिय अवसर", "France, Europe & Switzerland": "फ्रान्स, युरोप र स्विट्जरल्यान्ड", "I’m looking for graduate roles in water resources, wind engineering and civil infrastructure in France, Switzerland and elsewhere in Europe.": "फ्रान्स, स्विट्जरल्यान्ड र युरोपका अन्य देशमा जलस्रोत, वायु वा सिभिल इन्जिनियरिङमा प्रारम्भिक तहको काम खोज्दै छु।", "I’m particularly interested in designing hydraulic structures, improving flood and coastal protection, and assessing how wind affects bridges and buildings.": "जल संरचना डिजाइन, बाढी र तटीय कटानबाट संरक्षण तथा पुल र भवनमा हावाको प्रभाव मेरा विशेष रुचि हुन्।", "I’d like to join a team where I can use laboratory testing and modelling to help design infrastructure that can withstand a changing climate.": "जलवायु परिवर्तन सहन सक्ने पूर्वाधार डिजाइन गर्न प्रयोगशाला परीक्षण र मोडलिङ जोड्ने टोलीमा काम गर्न चाहन्छु।", "Get in touch": "सम्पर्क गर्नुहोस्", "Laboratory research": "प्रयोगशाला अनुसन्धान", "Beach wave experiment · École de Centrale Lyon": "समुद्रतटमा छालको प्रयोग · École Centrale de Lyon", "Beach waves and coastal dynamics": "समुद्री छाल र तटीय गतिशीलता", "The wave flume at École de Centrale Lyon illustrates how waves travel towards a beach. I studied how waves change shape in shallow water and how breaking waves can move sediment along the coast.": "लियोँको प्रयोगशाला नहरमा छाल किनारतिर सर्ने, उथलो पानीमा रूप बदल्ने र फुट्दा तलछट सार्ने प्रक्रिया अध्ययन गरेँ।", "Rheological analysis": "प्रवाह र विकृतिको विश्लेषण", "I studied how fluids resist deformation by examining the relationship between shear stress and shear rate. This helps explain why some fluids become easier to stir as the stirring speed increases.": "कर्तन प्रतिबल र कर्तन दरबीचको सम्बन्धबाट तरलको विकृति प्रतिरोध र छिटो चलाउँदा केही तरल किन सजिलै मिसिन्छन् भन्ने अध्ययन गरेँ।", "Wind tunnel testing": "वायु सुरुङ परीक्षण", "Wind tunnel tests help explain how air moves around a structure. By varying wind speed and direction, engineers can study where pressure builds up and how the forces on a model change.": "हावाको गति र दिशा परिवर्तन गरी नमुनावरिपरिको प्रवाह, उच्च चापका क्षेत्र र बलमा आउने परिवर्तन अध्ययन गर्न सकिन्छ।", "Membrane filtration and disinfection": "झिल्ली फिल्ट्रेसन र कीटाणुशोधन", "At INSA Toulouse, I studied how microfiltration (MF) removes suspended particles, ultrafiltration (UF) retains smaller particles and large molecules, and reverse osmosis (RO) separates dissolved salts from water. I also explored how disinfection inactivates microorganisms that remain after treatment.": "INSA Toulouse मा निलम्बित कणका लागि माइक्रोफिल्ट्रेसन, सूक्ष्म कण र ठूला अणुका लागि अल्ट्राफिल्ट्रेसन, घुलित नुनका लागि रिभर्स अस्मोसिस तथा बाँकी सूक्ष्मजीवको कीटाणुशोधन अध्ययन गरेँ।", "Flow measurement": "प्रवाह मापन", "I tracked Taylor bubbles across successive video frames to study their speed and shape in vertical and inclined pipes.": "ठाडा र ढल्केका पाइपमा टेलर बबलको गति र आकार अध्ययन गर्न भिडियोका फ्रेमहरूमा तिनलाई पछ्याएँ।", "Water chemistry": "जल रसायन", "At Toulouse Biotechnology Institute, I compared laboratory measurements with model predictions to study how competing ions affect the amount of nitrogen a sorbent can capture.": "टुलुजमा आयनबीचको प्रतिस्पर्धाले नाइट्रोजनको सोर्प्सनमा पार्ने प्रभाव अध्ययन गर्न प्रयोग र मोडलका नतिजा तुलना गरेँ।", "Pause slideshow": "स्लाइड रोक्नुहोस्", "Technical skills": "प्राविधिक सीप", "Engineering Tools": "इन्जिनियरिङ उपकरण", "Design / CAD Software": "डिजाइन र CAD", "Graphic Design": "ग्राफिक डिजाइन", "Simulation": "सिमुलेसन", "Structural & Geotechnical Analysis": "संरचनात्मक र भू–प्राविधिक विश्लेषण", "Programming & GIS Mapping": "प्रोग्रामिङ र GIS नक्साङ्कन", "Office & Productivity": "कार्यालय व्यवस्थापन", "Excel, Word & PowerPoint": "Excel, Word र PowerPoint", "Project and Research Experiences": "परियोजना र अनुसन्धान अनुभव", "Case study · Toulouse, France": "केस अध्ययन · टुलुज, फ्रान्स", "Wastewater treatment plant design": "फोहोरपानी प्रशोधन केन्द्रको डिजाइन", "SUEZ Toulouse · Activated sludge · Anaerobic digestion": "SUEZ Toulouse · सक्रिय लेदो · अवायवीय पाचन", "View case study": "केस अध्ययन हेर्नुहोस्", "At Ginestous-Garonne in Toulouse, two biological processes work together. One cleans the water. The other recovers energy from the sludge left behind. ASTEO, part of the SUEZ group, operates the plant.": "टुलुजको Ginestous-Garonne मा दुई जैविक प्रक्रियाले पानी प्रशोधन र लेदोबाट ऊर्जा उत्पादन गर्छन्। SUEZ समूहको ASTEO ले केन्द्र सञ्चालन गर्छ।", "Activated sludge": "सक्रिय लेदो", "In aerated tanks, microorganisms break down organic matter in wastewater. Settling tanks separate the microbial flocs from the treated water. Returning a portion of this sludge to the aeration tanks keeps enough microorganisms in the system to treat incoming wastewater.": "हावा दिइएका ट्याङ्कीमा सूक्ष्मजीवले जैविक पदार्थ विघटन गर्छन्। थिग्र्याउने ट्याङ्कीले लेदो छुट्याउँछ। केही लेदो फिर्ता पठाउँदा आवश्यक सूक्ष्मजीवको मात्रा कायम रहन्छ।", "Anaerobic digestion": "अवायवीय पाचन", "At the Energibio unit, microorganisms break down organic matter in heated digesters without oxygen. The resulting biogas is purified into biomethane and fed into the local gas network.": "Energibio का तातो ट्याङ्कीमा अक्सिजनबिना सूक्ष्मजीवले जैविक पदार्थ टुक्र्याउँछन्। बायोग्यासलाई शुद्ध गरी बायोमिथेन स्थानीय ग्यास सञ्जालमा पठाइन्छ।", "Toulouse Métropole reported about": "Toulouse Métropole का अनुसार करिब", "39.2 GWh of biomethane": "३९.२ GWh बायोमिथेन", "production in 2021.": "सन् २०२१ मा उत्पादन भयो।", "Plant overview · Toulouse Métropole ↗": "केन्द्रको विवरण · Toulouse Métropole ↗", "Taylor bubbles in vertical and inclined pipes": "ठाडा र ढल्केका पाइपमा टेलर बबल", "Toulouse Biotechnology Institute · Research project · 2026": "Toulouse Biotechnology Institute · अनुसन्धान · 2026", "I trained in image processing to study elongated gas bubbles in liquid-filled pipes. The project focused on how to measure a bubble’s speed and shape as the pipe changes from vertical to inclined.": "तरल भरिएका पाइपमा लामा ग्यासका फोकाको गति र आकार मापन गर्न छवि प्रशोधन प्रयोग गरियो। पाइपको ढलानसँगै यी विशेषता कसरी बदलिन्छन् भन्ने अध्ययन भयो।", "Nitrogen sorption and ionic competition": "नाइट्रोजन सोर्प्सन र आयनिक प्रतिस्पर्धा", "Toulouse Biotechnology Institute · Master’s internship · 2026": "Toulouse Biotechnology Institute · स्नातकोत्तर इन्टर्नसिप · 2026", "I combined experiments and modelling to investigate how other ions in a solution compete with nitrogen compounds for sorption sites. This work explored how the composition of water affects treatment.": "घुलित आयन र नाइट्रोजन यौगिकबीच सोर्प्सन स्थलका लागि हुने प्रतिस्पर्धा प्रयोग र मोडलिङबाट अध्ययन गरियो। पानीको रासायनिक संरचनाले प्रशोधनमा प्रभाव पार्छ।", "Water4Future Hackathon": "Water4Future ह्याकाथन", "European Consortium of Innovative Universities · 2026": "नवीन विश्वविद्यालयहरूको युरोपेली समूह · 2026", "I participated in the Water4Future Hackathon, which brought students together to develop ideas for sustainable water engineering and management.": "Water4Future ह्याकाथनमा विद्यार्थीहरूले जल इन्जिनियरिङ र व्यवस्थापनका दिगो समाधान विकास गरे।", "Experimental Characterization of Fully Developed Turbulent Pipe Flow Using Hot-Wire Anemometry": "हट-वायर एनेमोमेट्रीद्वारा पाइपमा पूर्ण विकसित विक्षुब्ध प्रवाहको प्रयोगात्मक अध्ययन", "National Institute of Applied Sciences of Toulouse · Research project · 2025": "INSA Toulouse · अनुसन्धान परियोजना · 2025", "Hot-wire measurements captured rapid changes in velocity inside a pipe. The flow was fully developed, so its mean velocity profile remained constant along the pipe. Local velocity still fluctuated over time. The size of these fluctuations indicates the intensity of turbulence.": "तातो तारले पाइपभित्र वेगमा हुने तीव्र परिवर्तन मापन गर्‍यो। पूर्ण विकसित प्रवाहमा औसत वेगको प्रोफाइल पाइपको लम्बाइभरि स्थिर रहन्छ। स्थानीय वेग समयसँगै बदलिन्छ। यी उतारचढावले विक्षुब्धताको तीव्रता जनाउँछन्।", "Wind Tunnel Measurements of Aerodynamic Drag on Circular Cylinders": "गोलाकार बेलनमा वायुगतिकीय प्रतिरोधको वायु सुरुङ मापन", "Wind tunnel tests measured the drag force on circular cylinders. As air flows around a cylinder, it separates from the surface and forms a wake. Lower pressure in the wake contributes to drag. This effect matters when estimating wind loads on chimneys and tubular towers.": "वायु सुरुङमा बेलनमाथिको प्रतिरोध मापन गरियो। हावा सतहबाट छुट्टिएपछि पछाडि न्यून चापको क्षेत्र बन्छ। यसले प्रतिरोध बढाउँछ। चिम्नी र नली आकारका टावरमा हावाको भार अनुमान गर्न यो उपयोगी छ।", "Research": "अनुसन्धान", "Academic background": "शैक्षिक पृष्ठभूमि", "M.Sc. in Water and Wind Engineering": "जल तथा वायु इन्जिनियरिङमा स्नातकोत्तर", ", France": ", फ्रान्स", "M.Sc. in Water Engineering and Water Management": "जल इन्जिनियरिङ र जल व्यवस्थापनमा स्नातकोत्तर", "B.Sc. in Civil Engineering": "सिभिल इन्जिनियरिङमा स्नातक", ", Bangladesh": ", बङ्गलादेश", "Diploma in Civil Engineering": "सिभिल इन्जिनियरिङमा डिप्लोमा", ", Nepal": ", नेपाल", "Licenses & Certifications": "इजाजतपत्र र प्रमाणपत्र", "Registered Civil Engineer": "दर्तावाल सिभिल इन्जिनियर", "Nepal Engineering Council · Jan 2024": "Nepal Engineering Council · जनवरी 2024", "Registration No. 89020": "दर्ता नं. 89020", "Verify registration": "दर्ता जाँच्नुहोस्", "View all details": "सबै विवरण", "Python, data science and applied machine learning": "पाइथन, डेटा विज्ञान र मेसिन लर्निङ", "Course details": "पाठ्यक्रम विवरण", "Oct 2026": "अक्टोबर 2026", "Aug 2026": "अगस्ट 2026", "Feb 2026": "फेब्रुअरी 2026", "Dec 2025": "डिसेम्बर 2025", "May 2025": "मे 2025", "Read article": "लेख पढ्नुहोस्", "Jan 2024": "जनवरी 2024", "View ranking profile": "वरीयता हेर्नुहोस्", "Related training": "सम्बन्धित तालिम", "Fundamentals of Traffic Safety": "ट्राफिक सुरक्षाका आधार", "Traffic Safety Management": "सडक सुरक्षा व्यवस्थापन", "Linköping University, Sweden": "लिङ्शोपिङ विश्वविद्यालय, स्विडेन", "Languages": "भाषाहरू", "English": "अङ्ग्रेजी", "French": "फ्रेन्च", "Japanese": "जापानी", "Nepali": "नेपाली", "Native": "मातृभाषा", "Bengali": "बङ्गाली", "Hindi": "हिन्दी", "Have a research question or a project in mind? I’d love to hear from you.": "कुनै अनुसन्धान प्रश्न वा परियोजनाको विचार छ? तपाईँको कुरा सुन्न चाहन्छु।", "For more contact on": "अन्य सम्पर्क माध्यम", "Your name *": "नाम *", "Your email *": "इमेल *", "Subject": "विषय", "Inquiry message *": "सन्देश *", "Send Message": "सन्देश पठाउनुहोस्", "Translate": "अनुवाद", "Text size": "अक्षर आकार", "Standard": "सामान्य", "Large": "ठूलो", "Extra large": "धेरै ठूलो", "Pause animations": "एनिमेसन रोक्नुहोस्", "Reset settings": "सेटिङ रिसेट", "Search portfolio": "पोर्टफोलियो खोज्नुहोस्", "Close search": "खोज बन्द गर्नुहोस्", "Portfolio settings": "सेटिङ", "Save inquiry draft": "मस्यौदा सुरक्षित गर्नुहोस्", "Hide details": "विवरण लुकाउनुहोस्", "Play slideshow": "स्लाइड चलाउनुहोस्", "Ⅱ  Pause flow": "Ⅱ रोक्नुहोस्", "▶  Play flow": "▶ चलाउनुहोस्", "Enter your message here…": "यहाँ सन्देश लेख्नुहोस्…", "Inquiry about water engineering or research collaboration": "जल इन्जिनियरिङ वा अनुसन्धान सहकार्य", "Please enter your name.": "नाम लेख्नुहोस्।", "Sending…": "पठाइँदै…", "Thank you. Your inquiry has been received.": "धन्यवाद। सन्देश प्राप्त भयो।", "Draft saved on this device. To send it, use WhatsApp or LinkedIn in Contact details.": "मस्यौदा सुरक्षित भयो। पठाउन अनलाइन पोर्टफोलियो खोल्नुहोस्।", "Could not confirm submission. Your message is still here. Please try again or contact me on LinkedIn.": "सन्देश पठाएको पुष्टि भएन। पुनः प्रयास वा LinkedIn बाट सम्पर्क गर्नुहोस्।", "Water Resources Engineer | Researcher | Climate Change | Ocean and Coastal Risk Assessment": "जलस्रोत इन्जिनियर · अनुसन्धानकर्ता · जलवायु परिवर्तन · समुद्री तथा तटीय जोखिम मूल्याङ्कन", "Specializing in Fluid Mechanics and Water Resources Engineering": "तरल यान्त्रिकी र जलस्रोत इन्जिनियरिङमा विशेषज्ञता"}, "ja": {"Lyon, France": "フランス・リヨン", "Color mode": "配色", "Default": "標準", "Dark": "ダーク", "White": "白", "Print / Save as PDF": "印刷・PDF保存", "Download CV": "履歴書をダウンロード", "Home": "ホーム", "About": "自己紹介", "Projects": "プロジェクト", "Publications": "論文", "Education": "学歴", "Certifications": "資格", "Contact": "連絡先", "Civil Engineer": "土木技術者", "View Projects": "プロジェクトを見る", "Get in Touch": "お問い合わせ", "Water Engineering": "水工学", "Wind Engineering": "風工学", "Civil Infrastructure": "社会基盤", "Water Engineering and Water Management – INSA Toulouse": "水工学と水管理 – INSA Toulouse", "Studying Water Engineering at INSA Toulouse was a valuable learning experience that enhanced my understanding of hydraulic systems, water treatment, and sustainable water management. I particularly appreciated the combination of theoretical knowledge and practical engineering applications. The course helped me develop my technical and analytical skills while broadening my understanding of environmental challenges and sustainable engineering solutions.": "INSA Toulouseで水理システム、水処理、持続可能な水資源管理を学びました。特に理論を現場でどう生かすかに興味を持ちました。技術力と分析力を磨き、環境問題と持続可能な解決策への理解を深めました。", "Water Resources Engineering – École de Centrale Lyon": "水資源工学 – École Centrale de Lyon", "At École de Centrale Lyon, I studied various aspects of water resources engineering, including ocean and coastal engineering, coastal protection, river training, beach design, river hydraulics, turbulent flow, and open-channel flow. These subjects helped me understand the complex interactions between water, sediment, and engineering structures. I particularly enjoyed learning about coastal erosion, sediment transport, riverbank protection, and the design of coastal and river engineering solutions. The courses were technically enriching and provided a strong foundation for understanding real-world hydraulic and coastal engineering challenges.": "École Centrale de Lyonでは海洋・海岸工学、海岸保全、河川と砂浜の整備、河川水理学、乱流、開水路流れを学びました。水と土砂、構造物の相互作用を学ぶ中で、海岸侵食、土砂輸送、護岸、河川・海岸構造物の設計に関心を持ちました。", "Wind Engineering – École de Centrale Lyon": "風工学 – École Centrale de Lyon", "Studying Wind Engineering at École de Centrale Lyon allowed me to develop a better understanding of atmospheric boundary layers, wind characteristics, turbulence, aerodynamics, and wind-induced forces on structures. I found the application of fluid mechanics to real-world wind engineering problems particularly interesting. The course strengthened my understanding of flow behaviour and the importance of wind effects in the design and safety of engineering structures.": "École Centrale de Lyonで大気境界層、風の特性、乱流、空気力学、構造物に作用する風荷重を学びました。流体力学の実践を通じて、気流が構造設計や安全性に与える影響への理解を深めました。", "My academic background in Civil Engineering, complemented by advanced studies in France, has strengthened my technical expertise, analytical thinking, and problem-solving abilities. I particularly valued the interdisciplinary learning environment, academic rigour, and integration of theoretical knowledge with practical engineering applications. This experience has broadened my professional perspective and reinforced my commitment to sustainable and resilient infrastructure development.": "土木工学の基礎とフランスでの学びを通して、技術力、分析力、問題解決力を磨きました。多分野にわたる厳密な科学的検討と実践を通じて視野が広がり、持続可能で災害に強いインフラづくりに携わりたいという思いが強まりました。", "About me": "自己紹介", "I am a civil engineer from Nepal 🇳🇵, a country geographically situated along the southern slopes of the Himalayas, and I relocated to France to pursue studies in water resources engineering with a passion for sustainable water-retaining structures and infrastructure development. After completing my Master's degree in Water Engineering at INSA Toulouse, I am now pursuing another Master's studies in Water & Wind Engineering at École de Centrale Lyon, France 🇫🇷.": "ヒマラヤ山脈の南麓に位置するネパール🇳🇵出身の土木技術者です。持続可能な貯水構造物やインフラ開発に関心を持ち、水資源工学を学ぶためにフランスに渡りました。INSA Toulouseで水工学の修士号を取得し、現在はフランス🇫🇷のÉcole Centrale de Lyonで水工学と風工学の二つ目の修士課程に在籍しています。", "My interests span fluid mechanics, hydraulics, hydrology, water management, hydraulic structures, river and ocean protection works, wind engineering, and sustainable infrastructure. I’m passionate about developing practical, innovative, and climate-resilient engineering solutions while continuously learning and connecting technical knowledge with real-world challenges.": "流体力学、水理学、水文学、水管理、水理構造物、河川・海岸保全、風工学、持続可能なインフラに関心があります。学び続けながら技術を現場の課題と結び付け、実用的で独創性があり、気候変動に強い解決策を考えています。", "Seeking an entry‑level role where these skills can support safe, efficient and sustainable infrastructure and environmental projects.": "安全で効率的かつ持続可能なインフラ・環境事業に貢献できる若手向けの職を探しています。", "Water • Wind • Infrastructure • Sustainability • Innovation": "水・風・社会基盤・持続可能性・革新", "Explore engineering tools": "使用ツールを見る", "International outlook": "海外での展望", "France, Europe & Switzerland": "フランス、欧州、スイス", "I’m looking for graduate roles in water resources, wind engineering and civil infrastructure in France, Switzerland and elsewhere in Europe.": "フランス、スイス、その他の欧州諸国で、水資源工学、風工学、土木工学の新卒向けの職を探しています。", "I’m particularly interested in designing hydraulic structures, improving flood and coastal protection, and assessing how wind affects bridges and buildings.": "特に水理構造物の設計、洪水や海岸侵食の対策、橋や建物への風の影響に関心があります。", "I’d like to join a team where I can use laboratory testing and modelling to help design infrastructure that can withstand a changing climate.": "実験とモデリングを組み合わせて、気候変動に強いインフラを設計するチームで働きたいです。", "Get in touch": "お問い合わせ", "Laboratory research": "実験研究", "Beach wave experiment · École de Centrale Lyon": "浜辺の波の実験 · École Centrale de Lyon", "Beach waves and coastal dynamics": "波と海岸の変化", "The wave flume at École de Centrale Lyon illustrates how waves travel towards a beach. I studied how waves change shape in shallow water and how breaking waves can move sediment along the coast.": "リヨンの造波水路で、岸に向かう波が浅瀬で形を変え、砕波によって土砂を運ぶ様子を調べました。", "Rheological analysis": "レオロジー分析", "I studied how fluids resist deformation by examining the relationship between shear stress and shear rate. This helps explain why some fluids become easier to stir as the stirring speed increases.": "せん断応力とせん断速度から流体の変形に対する抵抗を調べ、攪拌を速めると混ざりやすくなる流体がある理由を考察しました。", "Wind tunnel testing": "風洞実験", "Wind tunnel tests help explain how air moves around a structure. By varying wind speed and direction, engineers can study where pressure builds up and how the forces on a model change.": "風速と風向を変えて模型周辺の気流や圧力が高い箇所を観察し、作用する力の変化を測ります。", "Membrane filtration and disinfection": "膜ろ過と消毒", "At INSA Toulouse, I studied how microfiltration (MF) removes suspended particles, ultrafiltration (UF) retains smaller particles and large molecules, and reverse osmosis (RO) separates dissolved salts from water. I also explored how disinfection inactivates microorganisms that remain after treatment.": "INSA Toulouseで懸濁物を除く精密ろ過、微粒子や高分子を除く限外ろ過、溶解塩を除く逆浸透、残存微生物の消毒を学びました。", "Flow measurement": "流れの計測", "I tracked Taylor bubbles across successive video frames to study their speed and shape in vertical and inclined pipes.": "垂直管と傾斜管内のテイラー気泡を映像の各コマで追跡し、速度と形状を調べました。", "Water chemistry": "水化学", "At Toulouse Biotechnology Institute, I compared laboratory measurements with model predictions to study how competing ions affect the amount of nitrogen a sorbent can capture.": "トゥールーズでイオンの競合が窒素の収着量に与える影響を、実験とモデル予測の比較から調べました。", "Pause slideshow": "一時停止", "Technical skills": "技術スキル", "Engineering Tools": "使用ツール", "Design / CAD Software": "設計・CAD", "Graphic Design": "グラフィックデザイン", "Simulation": "シミュレーション", "Structural & Geotechnical Analysis": "構造・地盤解析", "Programming & GIS Mapping": "プログラミング・GIS", "Office & Productivity": "オフィスツール", "Excel, Word & PowerPoint": "Excel、Word、PowerPoint", "Project and Research Experiences": "プロジェクト・研究経験", "Case study · Toulouse, France": "事例研究 · フランス、トゥールーズ", "Wastewater treatment plant design": "下水処理場の設計", "SUEZ Toulouse · Activated sludge · Anaerobic digestion": "SUEZ Toulouse · 活性汚泥法 · 嫌気性消化", "View case study": "事例を見る", "At Ginestous-Garonne in Toulouse, two biological processes work together. One cleans the water. The other recovers energy from the sludge left behind. ASTEO, part of the SUEZ group, operates the plant.": "トゥールーズのGinestous-Garonne処理場では、二つの生物処理を組み合わせて下水を浄化し、汚泥からエネルギーを回収します。運営はSUEZ傘下のASTEOです。", "Activated sludge": "活性汚泥法", "In aerated tanks, microorganisms break down organic matter in wastewater. Settling tanks separate the microbial flocs from the treated water. Returning a portion of this sludge to the aeration tanks keeps enough microorganisms in the system to treat incoming wastewater.": "曝気槽で微生物が有機物を分解し、沈殿池で微生物の塊と処理水を分離します。汚泥の一部を戻して処理に必要な微生物濃度を保ちます。", "Anaerobic digestion": "嫌気性消化", "At the Energibio unit, microorganisms break down organic matter in heated digesters without oxygen. The resulting biogas is purified into biomethane and fed into the local gas network.": "Energibioの加温消化槽で微生物が無酸素状態で有機物を分解します。発生したバイオガスをバイオメタンに精製し、地域のガス網に供給します。", "Toulouse Métropole reported about": "Toulouse Métropoleの報告によると、2021年には約", "39.2 GWh of biomethane": "39.2 GWhのバイオメタン", "production in 2021.": "が生産されました。", "Plant overview · Toulouse Métropole ↗": "処理場の概要 · Toulouse Métropole ↗", "Taylor bubbles in vertical and inclined pipes": "垂直管・傾斜管内のテイラー気泡", "Toulouse Biotechnology Institute · Research project · 2026": "Toulouse Biotechnology Institute · 研究 · 2026", "I trained in image processing to study elongated gas bubbles in liquid-filled pipes. The project focused on how to measure a bubble’s speed and shape as the pipe changes from vertical to inclined.": "液体で満たした管の中を移動する細長い気泡を画像処理で追跡し、管の傾きが速度や形状に与える影響を調べました。", "Nitrogen sorption and ionic competition": "窒素の収着とイオン競合", "Toulouse Biotechnology Institute · Master’s internship · 2026": "Toulouse Biotechnology Institute · 修士インターンシップ · 2026", "I combined experiments and modelling to investigate how other ions in a solution compete with nitrogen compounds for sorption sites. This work explored how the composition of water affects treatment.": "溶存イオンと窒素化合物が収着部位を奪い合う現象を実験とモデルで調べ、水質組成が処理に及ぼす影響を検討しました。", "Water4Future Hackathon": "Water4Future ハッカソン", "European Consortium of Innovative Universities · 2026": "欧州革新大学コンソーシアム · 2026", "I participated in the Water4Future Hackathon, which brought students together to develop ideas for sustainable water engineering and management.": "Water4Futureでは学生が協力して水工学と水管理の持続可能な解決策を考えました。", "Experimental Characterization of Fully Developed Turbulent Pipe Flow Using Hot-Wire Anemometry": "熱線流速計による完全発達管内乱流の実験的評価", "National Institute of Applied Sciences of Toulouse · Research project · 2025": "INSA Toulouse · 研究プロジェクト · 2025", "Hot-wire measurements captured rapid changes in velocity inside a pipe. The flow was fully developed, so its mean velocity profile remained constant along the pipe. Local velocity still fluctuated over time. The size of these fluctuations indicates the intensity of turbulence.": "熱線流速計で管内の急速な流速変動を測定しました。完全発達流では平均流速分布が管に沿って変化しません。局所流速は時間とともに変動し、その変動の大きさが乱れの強さを示します。", "Wind Tunnel Measurements of Aerodynamic Drag on Circular Cylinders": "風洞実験による円柱の空気抵抗の測定", "Wind tunnel tests measured the drag force on circular cylinders. As air flows around a cylinder, it separates from the surface and forms a wake. Lower pressure in the wake contributes to drag. This effect matters when estimating wind loads on chimneys and tubular towers.": "風洞で円柱の抗力を測定しました。気流が表面から剥離すると後流が生じ、その低圧域が抗力の一因になります。煙突や鋼管塔の風荷重の推定に関係する現象です。", "Research": "研究", "Academic background": "学歴", "M.Sc. in Water and Wind Engineering": "修士課程（水工学・風工学）", ", France": "（フランス）", "M.Sc. in Water Engineering and Water Management": "修士（水工学・水管理）", "B.Sc. in Civil Engineering": "学士（土木工学）", ", Bangladesh": "（バングラデシュ）", "Diploma in Civil Engineering": "土木工学ディプロマ", ", Nepal": "（ネパール）", "Licenses & Certifications": "免許・資格", "Registered Civil Engineer": "登録土木技術者", "Nepal Engineering Council · Jan 2024": "Nepal Engineering Council · 2024年1月", "Registration No. 89020": "登録番号 89020", "Verify registration": "登録を確認", "View all details": "詳細を表示", "Python, data science and applied machine learning": "Python、データ科学、応用機械学習", "Course details": "講座の詳細", "Oct 2026": "2026年10月", "Aug 2026": "2026年8月", "Feb 2026": "2026年2月", "Dec 2025": "2025年12月", "May 2025": "2025年5月", "Read article": "論文を読む", "Jan 2024": "2024年1月", "View ranking profile": "ランキングを見る", "Related training": "関連研修", "Fundamentals of Traffic Safety": "交通安全の基礎", "Traffic Safety Management": "交通安全管理", "Linköping University, Sweden": "リンショーピング大学（スウェーデン）", "Languages": "言語", "English": "英語", "French": "フランス語", "Japanese": "日本語", "Nepali": "ネパール語", "Native": "母語", "Bengali": "ベンガル語", "Hindi": "ヒンディー語", "Have a research question or a project in mind? I’d love to hear from you.": "研究に関するご質問やプロジェクトのご提案をお待ちしています。", "For more contact on": "その他の連絡先", "Your name *": "お名前 *", "Your email *": "メールアドレス *", "Subject": "件名", "Inquiry message *": "お問い合わせ内容 *", "Send Message": "送信", "Translate": "翻訳", "Text size": "文字サイズ", "Standard": "標準", "Large": "大", "Extra large": "特大", "Pause animations": "動きを停止", "Reset settings": "設定をリセット", "Search portfolio": "ポートフォリオ検索", "Close search": "検索を閉じる", "Portfolio settings": "設定", "Save inquiry draft": "下書きを保存", "Hide details": "詳細を閉じる", "Play slideshow": "再生", "Ⅱ  Pause flow": "Ⅱ 停止", "▶  Play flow": "▶ 再生", "Enter your message here…": "メッセージを入力…", "Inquiry about water engineering or research collaboration": "水工学や共同研究について", "Please enter your name.": "お名前を入力してください。", "Sending…": "送信中…", "Thank you. Your inquiry has been received.": "お問い合わせを受け付けました。", "Draft saved on this device. To send it, use WhatsApp or LinkedIn in Contact details.": "下書きを保存しました。送信にはオンライン版をご利用ください。", "Could not confirm submission. Your message is still here. Please try again or contact me on LinkedIn.": "送信を確認できませんでした。再度お試しいただくか、LinkedInでご連絡ください。", "Water Resources Engineer | Researcher | Climate Change | Ocean and Coastal Risk Assessment": "水資源技術者・研究者・気候変動・海洋沿岸リスク評価", "Specializing in Fluid Mechanics and Water Resources Engineering": "流体力学と水資源工学を専門としています"}, "es": {"Lyon, France": "Lyon, Francia", "Color mode": "Tema", "Default": "Original", "Dark": "Oscuro", "White": "Blanco", "Print / Save as PDF": "Imprimir / Guardar PDF", "Download CV": "Descargar CV", "Home": "Inicio", "About": "Perfil", "Projects": "Proyectos", "Publications": "Publicaciones", "Education": "Formación", "Certifications": "Certificados", "Contact": "Contacto", "Civil Engineer": "Ingeniero civil", "View Projects": "Ver proyectos", "Get in Touch": "Contactar", "Water Engineering": "Ingeniería del agua", "Wind Engineering": "Ingeniería del viento", "Civil Infrastructure": "Infraestructura civil", "Water Engineering and Water Management – INSA Toulouse": "Ingeniería y gestión del agua – INSA Toulouse", "Studying Water Engineering at INSA Toulouse was a valuable learning experience that enhanced my understanding of hydraulic systems, water treatment, and sustainable water management. I particularly appreciated the combination of theoretical knowledge and practical engineering applications. The course helped me develop my technical and analytical skills while broadening my understanding of environmental challenges and sustainable engineering solutions.": "En INSA Toulouse estudié sistemas hidráulicos, tratamiento de aguas y gestión sostenible de los recursos hídricos. Me interesó especialmente aplicar la teoría a problemas reales. Reforcé mis competencias técnicas y analíticas y profundicé en los retos ambientales y sus posibles soluciones.", "Water Resources Engineering – École de Centrale Lyon": "Ingeniería de recursos hídricos – École Centrale de Lyon", "At École de Centrale Lyon, I studied various aspects of water resources engineering, including ocean and coastal engineering, coastal protection, river training, beach design, river hydraulics, turbulent flow, and open-channel flow. These subjects helped me understand the complex interactions between water, sediment, and engineering structures. I particularly enjoyed learning about coastal erosion, sediment transport, riverbank protection, and the design of coastal and river engineering solutions. The courses were technically enriching and provided a strong foundation for understanding real-world hydraulic and coastal engineering challenges.": "En École Centrale de Lyon estudié ingeniería marítima y costera, protección del litoral, gestión de ríos y playas, hidráulica fluvial, turbulencia y flujo en canales abiertos. Al analizar cómo interactúan el agua, los sedimentos y las estructuras, me interesé por la erosión costera, el transporte de sedimentos, la protección de riberas y el diseño de obras fluviales y costeras.", "Wind Engineering – École de Centrale Lyon": "Ingeniería del viento – École Centrale de Lyon", "Studying Wind Engineering at École de Centrale Lyon allowed me to develop a better understanding of atmospheric boundary layers, wind characteristics, turbulence, aerodynamics, and wind-induced forces on structures. I found the application of fluid mechanics to real-world wind engineering problems particularly interesting. The course strengthened my understanding of flow behaviour and the importance of wind effects in the design and safety of engineering structures.": "En École Centrale de Lyon estudié la capa límite atmosférica, las características del viento, la turbulencia, la aerodinámica y las cargas de viento. Las aplicaciones prácticas de la mecánica de fluidos me permitieron comprender mejor el papel del viento en el diseño y la seguridad estructural.", "My academic background in Civil Engineering, complemented by advanced studies in France, has strengthened my technical expertise, analytical thinking, and problem-solving abilities. I particularly valued the interdisciplinary learning environment, academic rigour, and integration of theoretical knowledge with practical engineering applications. This experience has broadened my professional perspective and reinforced my commitment to sustainable and resilient infrastructure development.": "Mi formación en ingeniería civil y mis estudios en Francia reforzaron mi capacidad técnica, de análisis y de resolución de problemas. La diversidad de disciplinas, el rigor científico y la práctica ampliaron mi perspectiva profesional y mi compromiso con las infraestructuras sostenibles y resilientes.", "About me": "Sobre mí", "I am a civil engineer from Nepal 🇳🇵, a country geographically situated along the southern slopes of the Himalayas, and I relocated to France to pursue studies in water resources engineering with a passion for sustainable water-retaining structures and infrastructure development. After completing my Master's degree in Water Engineering at INSA Toulouse, I am now pursuing another Master's studies in Water & Wind Engineering at École de Centrale Lyon, France 🇫🇷.": "Soy ingeniero civil de Nepal 🇳🇵, país situado en la vertiente sur del Himalaya. Mi interés por las obras de retención de agua y las infraestructuras sostenibles me llevó a Francia para estudiar ingeniería de recursos hídricos. Tras completar un máster en Ingeniería del Agua en INSA Toulouse, curso un segundo máster en Ingeniería del Agua y del Viento en École Centrale de Lyon, Francia 🇫🇷.", "My interests span fluid mechanics, hydraulics, hydrology, water management, hydraulic structures, river and ocean protection works, wind engineering, and sustainable infrastructure. I’m passionate about developing practical, innovative, and climate-resilient engineering solutions while continuously learning and connecting technical knowledge with real-world challenges.": "Me interesan la mecánica de fluidos, la hidráulica, la hidrología, la gestión del agua, las estructuras hidráulicas, la protección fluvial y marítima, la ingeniería del viento y la infraestructura sostenible. Busco soluciones prácticas e innovadoras que resistan el cambio climático, con un aprendizaje continuo ligado a los retos del terreno.", "Seeking an entry‑level role where these skills can support safe, efficient and sustainable infrastructure and environmental projects.": "Busco mi primer puesto para contribuir a proyectos ambientales y de infraestructura seguros, eficientes y sostenibles.", "Water • Wind • Infrastructure • Sustainability • Innovation": "Agua • Viento • Infraestructura • Sostenibilidad • Innovación", "Explore engineering tools": "Ver herramientas", "International outlook": "Perspectiva internacional", "France, Europe & Switzerland": "Francia, Europa y Suiza", "I’m looking for graduate roles in water resources, wind engineering and civil infrastructure in France, Switzerland and elsewhere in Europe.": "Busco un puesto para recién graduados en recursos hídricos, ingeniería del viento o ingeniería civil en Francia, Suiza u otros países europeos.", "I’m particularly interested in designing hydraulic structures, improving flood and coastal protection, and assessing how wind affects bridges and buildings.": "Me interesan el diseño hidráulico, la protección ante inundaciones y erosión costera y el efecto del viento en puentes y edificios.", "I’d like to join a team where I can use laboratory testing and modelling to help design infrastructure that can withstand a changing climate.": "Me gustaría combinar ensayos de laboratorio y modelización en un equipo que diseñe infraestructuras resilientes al cambio climático.", "Get in touch": "Ponte en contacto", "Laboratory research": "Investigación en laboratorio", "Beach wave experiment · École de Centrale Lyon": "Ensayo de oleaje en playa · École Centrale de Lyon", "Beach waves and coastal dynamics": "Oleaje y dinámica costera", "The wave flume at École de Centrale Lyon illustrates how waves travel towards a beach. I studied how waves change shape in shallow water and how breaking waves can move sediment along the coast.": "En el canal de oleaje de Lyon estudié cómo las olas se acercan a la playa, cambian de forma en aguas someras y desplazan sedimentos al romper.", "Rheological analysis": "Análisis reológico", "I studied how fluids resist deformation by examining the relationship between shear stress and shear rate. This helps explain why some fluids become easier to stir as the stirring speed increases.": "Estudié la resistencia de los fluidos a la deformación mediante la relación entre tensión y velocidad de cizallamiento. Esto explica por qué algunos fluidos se mezclan más fácilmente al aumentar la agitación.", "Wind tunnel testing": "Ensayos en túnel de viento", "Wind tunnel tests help explain how air moves around a structure. By varying wind speed and direction, engineers can study where pressure builds up and how the forces on a model change.": "Al variar la velocidad y la dirección del viento se observa el flujo alrededor de la maqueta, se identifican zonas de alta presión y se miden cambios en las fuerzas.", "Membrane filtration and disinfection": "Filtración por membranas y desinfección", "At INSA Toulouse, I studied how microfiltration (MF) removes suspended particles, ultrafiltration (UF) retains smaller particles and large molecules, and reverse osmosis (RO) separates dissolved salts from water. I also explored how disinfection inactivates microorganisms that remain after treatment.": "En INSA Toulouse estudié la microfiltración de partículas suspendidas, la ultrafiltración de partículas finas y macromoléculas, la ósmosis inversa para eliminar sales y la desinfección.", "Flow measurement": "Medición de flujo", "I tracked Taylor bubbles across successive video frames to study their speed and shape in vertical and inclined pipes.": "Seguí burbujas de Taylor fotograma a fotograma para estudiar su velocidad y forma en tuberías verticales e inclinadas.", "Water chemistry": "Química del agua", "At Toulouse Biotechnology Institute, I compared laboratory measurements with model predictions to study how competing ions affect the amount of nitrogen a sorbent can capture.": "En Toulouse comparé mediciones con predicciones para estudiar cómo la competencia iónica afecta a la captación de nitrógeno por un sorbente.", "Pause slideshow": "Pausar presentación", "Technical skills": "Competencias técnicas", "Engineering Tools": "Herramientas de ingeniería", "Design / CAD Software": "Diseño y CAD", "Graphic Design": "Diseño gráfico", "Simulation": "Simulación", "Structural & Geotechnical Analysis": "Análisis estructural y geotécnico", "Programming & GIS Mapping": "Programación y cartografía SIG", "Office & Productivity": "Ofimática", "Excel, Word & PowerPoint": "Excel, Word y PowerPoint", "Project and Research Experiences": "Proyectos y experiencia investigadora", "Case study · Toulouse, France": "Caso práctico · Toulouse, Francia", "Wastewater treatment plant design": "Diseño de una depuradora de aguas residuales", "SUEZ Toulouse · Activated sludge · Anaerobic digestion": "SUEZ Toulouse · Lodos activados · Digestión anaerobia", "View case study": "Ver caso práctico", "At Ginestous-Garonne in Toulouse, two biological processes work together. One cleans the water. The other recovers energy from the sludge left behind. ASTEO, part of the SUEZ group, operates the plant.": "En Ginestous-Garonne, Toulouse, dos procesos biológicos depuran el agua y recuperan energía de los lodos. ASTEO, filial de SUEZ, opera la planta.", "Activated sludge": "Lodos activados", "In aerated tanks, microorganisms break down organic matter in wastewater. Settling tanks separate the microbial flocs from the treated water. Returning a portion of this sludge to the aeration tanks keeps enough microorganisms in the system to treat incoming wastewater.": "En las balsas aireadas los microorganismos degradan la materia orgánica. Los decantadores separan los flóculos del agua tratada. La recirculación de lodos mantiene la concentración microbiana necesaria.", "Anaerobic digestion": "Digestión anaerobia", "At the Energibio unit, microorganisms break down organic matter in heated digesters without oxygen. The resulting biogas is purified into biomethane and fed into the local gas network.": "En los digestores climatizados de Energibio, los microorganismos descomponen materia orgánica sin oxígeno. El biogás se purifica para obtener biometano y se inyecta en la red local.", "Toulouse Métropole reported about": "Toulouse Métropole registró unos", "39.2 GWh of biomethane": "39,2 GWh de biometano", "production in 2021.": "en 2021.", "Plant overview · Toulouse Métropole ↗": "Información de la planta · Toulouse Métropole ↗", "Taylor bubbles in vertical and inclined pipes": "Burbujas de Taylor en tuberías verticales e inclinadas", "Toulouse Biotechnology Institute · Research project · 2026": "Toulouse Biotechnology Institute · Investigación · 2026", "I trained in image processing to study elongated gas bubbles in liquid-filled pipes. The project focused on how to measure a bubble’s speed and shape as the pipe changes from vertical to inclined.": "Mediante el procesamiento de imágenes se midieron la velocidad y la forma de burbujas alargadas de gas en tuberías llenas de líquido con distintas inclinaciones.", "Nitrogen sorption and ionic competition": "Sorción de nitrógeno y competencia iónica", "Toulouse Biotechnology Institute · Master’s internship · 2026": "Toulouse Biotechnology Institute · Prácticas de máster · 2026", "I combined experiments and modelling to investigate how other ions in a solution compete with nitrogen compounds for sorption sites. This work explored how the composition of water affects treatment.": "Los experimentos y modelos permitieron estudiar cómo los iones disueltos compiten con los compuestos de nitrógeno por los sitios de sorción y cómo la composición del agua afecta al tratamiento.", "Water4Future Hackathon": "Hackatón Water4Future", "European Consortium of Innovative Universities · 2026": "Consorcio Europeo de Universidades Innovadoras · 2026", "I participated in the Water4Future Hackathon, which brought students together to develop ideas for sustainable water engineering and management.": "En Water4Future, estudiantes colaboraron para proponer soluciones sostenibles de ingeniería y gestión del agua.", "Experimental Characterization of Fully Developed Turbulent Pipe Flow Using Hot-Wire Anemometry": "Caracterización experimental del flujo turbulento plenamente desarrollado en tuberías mediante anemometría de hilo caliente", "National Institute of Applied Sciences of Toulouse · Research project · 2025": "INSA Toulouse · Proyecto de investigación · 2025", "Hot-wire measurements captured rapid changes in velocity inside a pipe. The flow was fully developed, so its mean velocity profile remained constant along the pipe. Local velocity still fluctuated over time. The size of these fluctuations indicates the intensity of turbulence.": "La anemometría de hilo caliente registró variaciones rápidas de velocidad en la tubería. En flujo plenamente desarrollado el perfil medio no cambia a lo largo del tubo. La velocidad local fluctúa y la magnitud de esas fluctuaciones indica la intensidad turbulenta.", "Wind Tunnel Measurements of Aerodynamic Drag on Circular Cylinders": "Medición de la resistencia aerodinámica de cilindros circulares en túnel de viento", "Wind tunnel tests measured the drag force on circular cylinders. As air flows around a cylinder, it separates from the surface and forms a wake. Lower pressure in the wake contributes to drag. This effect matters when estimating wind loads on chimneys and tubular towers.": "En el túnel se midió la resistencia de cilindros circulares. El aire se separa de la superficie y forma una estela de baja presión que contribuye a la resistencia. Este fenómeno influye en el cálculo de las cargas sobre chimeneas y torres tubulares.", "Research": "Investigación", "Academic background": "Trayectoria académica", "M.Sc. in Water and Wind Engineering": "Máster en Ingeniería del Agua y del Viento", ", France": ", Francia", "M.Sc. in Water Engineering and Water Management": "Máster en Ingeniería y Gestión del Agua", "B.Sc. in Civil Engineering": "Grado en Ingeniería Civil", ", Bangladesh": ", Bangladés", "Diploma in Civil Engineering": "Diploma en Ingeniería Civil", ", Nepal": ", Nepal", "Licenses & Certifications": "Licencias y certificados", "Registered Civil Engineer": "Ingeniero civil colegiado", "Nepal Engineering Council · Jan 2024": "Nepal Engineering Council · Ene. 2024", "Registration No. 89020": "Registro n.º 89020", "Verify registration": "Verificar registro", "View all details": "Ver detalles", "Python, data science and applied machine learning": "Python, ciencia de datos y aprendizaje automático aplicado", "Course details": "Detalles del curso", "Oct 2026": "Oct. 2026", "Aug 2026": "Ago. 2026", "Feb 2026": "Feb. 2026", "Dec 2025": "Dic. 2025", "May 2025": "May. 2025", "Read article": "Leer artículo", "Jan 2024": "Ene. 2024", "View ranking profile": "Ver clasificación", "Related training": "Formación relacionada", "Fundamentals of Traffic Safety": "Fundamentos de seguridad vial", "Traffic Safety Management": "Gestión de la seguridad vial", "Linköping University, Sweden": "Universidad de Linköping, Suecia", "Languages": "Idiomas", "English": "Inglés", "French": "Francés", "Japanese": "Japonés", "Nepali": "Nepalí", "Native": "Nativo", "Bengali": "Bengalí", "Hindi": "Hindi", "Have a research question or a project in mind? I’d love to hear from you.": "¿Tienes una pregunta de investigación o un proyecto en mente? Me encantará saber de ti.", "For more contact on": "Más formas de contacto", "Your name *": "Nombre *", "Your email *": "Correo electrónico *", "Subject": "Asunto", "Inquiry message *": "Mensaje *", "Send Message": "Enviar mensaje", "Translate": "Traducir", "Text size": "Tamaño del texto", "Standard": "Normal", "Large": "Grande", "Extra large": "Muy grande", "Pause animations": "Pausar animaciones", "Reset settings": "Restablecer ajustes", "Search portfolio": "Buscar en el portfolio", "Close search": "Cerrar búsqueda", "Portfolio settings": "Ajustes", "Save inquiry draft": "Guardar borrador", "Hide details": "Ocultar detalles", "Play slideshow": "Reproducir", "Ⅱ  Pause flow": "Ⅱ Pausar", "▶  Play flow": "▶ Reanudar", "Enter your message here…": "Escribe tu mensaje…", "Inquiry about water engineering or research collaboration": "Consulta sobre ingeniería del agua o colaboración", "Please enter your name.": "Introduce tu nombre.", "Sending…": "Enviando…", "Thank you. Your inquiry has been received.": "Gracias. Se ha recibido tu mensaje.", "Draft saved on this device. To send it, use WhatsApp or LinkedIn in Contact details.": "Borrador guardado. Usa el portfolio en línea para enviarlo.", "Could not confirm submission. Your message is still here. Please try again or contact me on LinkedIn.": "No se pudo confirmar el envío. El mensaje sigue aquí. Inténtalo de nuevo o contacta por LinkedIn.", "Water Resources Engineer | Researcher | Climate Change | Ocean and Coastal Risk Assessment": "Ingeniero de recursos hídricos · Investigador · Cambio climático · Riesgo marino y costero", "Specializing in Fluid Mechanics and Water Resources Engineering": "Especialización en mecánica de fluidos e ingeniería de recursos hídricos"}}, [["#about", "who is suman jyoti;who are you;introduce yourself;suman jyoti;who is he;who is suman;about suman;about;profile;qui est suman;présentation;सुमन को हुन्;परिचय;自己紹介;どんな人;quién es suman;perfil", "Suman Jyoti is a civil engineer from Nepal based in Lyon, France, specializing in water and wind engineering.", "Suman Jyoti est ingénieur civil népalais à Lyon, spécialisé en ingénierie de l’eau et du vent.", "सुमन ज्योति नेपालका सिभिल इन्जिनियर हुन्। उनी फ्रान्सको लियोँमा जल तथा वायु इन्जिनियरिङमा केन्द्रित छन्।", "スーマン・ジョティはネパール出身で、フランスのリヨンを拠点に水工学と風工学を専門とする土木技術者です。", "Suman Jyoti es ingeniero civil de Nepal, residente en Lyon, Francia, especializado en ingeniería del agua y del viento."], ["#about", "where is he based;location;nationality;country;Where is Suman from;where does suman live;where is he from;où habite;origine;कहाँ बस्छन्;घर;出身;どこに住んで;dónde vive;de dónde es", "Nepal 🇳🇵 → Lyon, France 🇫🇷", "Népal 🇳🇵 → Lyon, France 🇫🇷", "नेपाल 🇳🇵 → लियोँ, फ्रान्स 🇫🇷", "ネパール 🇳🇵 → フランス・リヨン 🇫🇷", "Nepal 🇳🇵 → Lyon, Francia 🇫🇷"], ["#education", "where did suman study;what is his education;where did he complete his masters;academic qualifications;degree;masters;academic background;university;qualifications;where is he studying;what did he study;formation;études;diplômes;où étudie;शिक्षा;कहाँ पढेका;अध्ययन;学歴;大学;何を勉強;どこで学;estudios;formación;dónde estudió;qué estudia", "After a civil engineering degree in Dhaka and a master’s in water engineering at INSA Toulouse, Suman is pursuing a second master’s in water and wind engineering in Lyon.", "Après une licence en génie civil à Dhaka et un master en ingénierie de l’eau à l’INSA Toulouse, Suman prépare un second master en ingénierie de l’eau et du vent à Lyon.", "ढाकामा सिभिल इन्जिनियरिङमा स्नातक र INSA Toulouse मा जल इन्जिनियरिङमा स्नातकोत्तरपछि सुमन लियोँमा जल तथा वायु इन्जिनियरिङमा दोस्रो स्नातकोत्तर गर्दै छन्।", "ダッカで土木工学の学士号、INSA Toulouseで水工学の修士号を取得し、現在はリヨンで水工学と風工学の修士課程に在籍しています。", "Tras graduarse en ingeniería civil en Daca y completar un máster en ingeniería del agua en INSA Toulouse, Suman cursa otro máster en ingeniería del agua y del viento en Lyon."], ["#tools", "what skills does he have;what software does suman use;सुमनका सीप के हुन्;スキルは;tools;software;technical skills;programming;coding;logiciels;compétences;outils;सीप;सफ्टवेयर;कौशल;スキル;ソフト;ツール;habilidades;herramientas;competencias", "AutoCAD · SketchUp · Ansys · HEC-RAS · iRIC Nays · Abaqus · ETABS · GEO5 · Python · MATLAB · ArcGIS"], ["#languages", "languages;what languages does suman speak;langues parlées;कुन भाषा;भाषाहरू;話せる言語;何語;idiomas;qué idiomas habla", "@languages"], ["#contact", "contact;email;how do i reach him;get in touch;collaborate;linkedin;contacter;joindre;सम्पर्क;इमेल;連絡;問い合わせ;メール;contactar;correo;contacto", "Use the contact form at the bottom of the page. It accepts messages of up to 1,001 words.", "Le formulaire en bas de page accepte jusqu’à 1 001 mots.", "पृष्ठको तलको फारमबाट १,००१ शब्दसम्मको सन्देश पठाउन सकिन्छ।", "ページ下部のフォームから1,001語まで送信できます。", "El formulario al pie de página admite hasta 1.001 palabras."], [".outlook-link", "cv;resume;download cv;curriculum vitae;télécharger cv;सीभी;履歴書;descargar cv", "Open International outlook and choose Download CV.", "Ouvrez Perspectives internationales et choisissez Télécharger le CV.", "अन्तर्राष्ट्रिय अवसर खोलेर सीभी डाउनलोड रोज्नुहोस्।", "「海外での展望」を開き「履歴書をダウンロード」を選びます。", "Abre Perspectiva internacional y selecciona Descargar CV."], [".outlook-link", "jobs;availability;what roles is he looking for;career;work opportunities;hire;emploi;poste;काम;जागिर;仕事;就職;empleo;trabajo", "@41"], ["#about", "research interests;what are his interests;specialties;centres intérêt;रुचि;研究分野;intereses", "@35"], ["#projects", "projects;what projects has suman worked on;what research has he done;सुमनका परियोजनाहरू;research projects;experience;projets;अनुभव;परियोजना;研究内容;プロジェクト;proyectos;experiencia", "@projects"], ["#projects details", "taylor bubbles;taylor;bulles de taylor;टेलर;テイラー気泡;burbujas de taylor", "@109"], ["#projects details", "nitrogen sorption;internship;ionic competition;azote;stage;नाइट्रोजन;窒素;インターン;nitrógeno;prácticas", "@112"], ["#projects details", "hackathon;water4future;ह्याकाथन;ハッカソン;hackatón", "@115"], ["#projects details", "hot wire anemometry;pipe flow;turbulence;fil chaud;हट वायर;पाइप;熱線;乱流;hilo caliente;flujo turbulento", "@118"], ["#projects details", "wind tunnel;cylinder drag;aerodynamic drag;soufflerie;वायु सुरुङ;風洞;円柱;túnel de viento;cilindros", "@120"], ["#wastewater", "wastewater;suez;wastewater treatment plant;épuration;फोहोरपानी;下水;aguas residuales", "@98"], ["#wastewater", "activated sludge;boues activées;सक्रिय लेदो;活性汚泥;lodos activados", "@100"], ["#wastewater", "anaerobic digestion;biogas;digestion anaérobie;अवायवीय;嫌気性消化;digestión anaerobia", "@102"], ["#research", "waves;coastal dynamics;beach;houle;छाल;波;oleaje", "@49"], ["#research", "rheology;rheological;rhèologie;विकृति;レオロジー;reología", "@51"], ["#research", "membrane;filtration;osmosis;झिल्ली;ろ過;filtración", "@56"], ["#certifications", "registration;licence;license;registered civil engineer;nepal engineering council;inscription;दर्ता;登録番号;colegiado", "Nepal Engineering Council · 89020 · 2024"], ["#certifications", "certifications;certificates;credentials;प्रमाणपत्र;資格;certificados", "@certs"], ["#publications", "papers;publications;published;articles;प्रकाशन;論文;publicaciones", "@papers"], ["#study-wind", "wind engineering;wind;ingénierie du vent;वायु इन्जिनियरिङ;風工学;ingeniería del viento", "@31"], ["#study-water", "water engineering;water;ingénierie de l'eau;जल इन्जिनियरिङ;水工学;ingeniería del agua", "@27"], ["#seminars", "seminars;conferences;seminars and conferences;workshops;seminaires;conférences;सेमिनार;सम्मेलन;セミナー;学会;seminarios;conferencias", "@events"]], {"17": "Civil Engineer", "27": "Studying Water Engineering at INSA Toulouse was a valuable learning experience that enhanced my understanding of hydraulic systems, water treatment, and sustainable water management. I particularly appreciated the combination of theoretical knowledge and practical engineering applications. The course helped me develop my technical and analytical skills while broadening my understanding of environmental challenges and sustainable engineering solutions.", "31": "Studying Wind Engineering at École de Centrale Lyon allowed me to develop a better understanding of atmospheric boundary layers, wind characteristics, turbulence, aerodynamics, and wind-induced forces on structures. I found the application of fluid mechanics to real-world wind engineering problems particularly interesting. The course strengthened my understanding of flow behaviour and the importance of wind effects in the design and safety of engineering structures.", "35": "My interests span fluid mechanics, hydraulics, hydrology, water management, hydraulic structures, river and ocean protection works, wind engineering, and sustainable infrastructure. I’m passionate about developing practical, innovative, and climate-resilient engineering solutions while continuously learning and connecting technical knowledge with real-world challenges.", "41": "I’m looking for graduate roles in water resources, wind engineering and civil infrastructure in France, Switzerland and elsewhere in Europe.", "49": "The wave flume at École de Centrale Lyon illustrates how waves travel towards a beach. I studied how waves change shape in shallow water and how breaking waves can move sediment along the coast.", "51": "I studied how fluids resist deformation by examining the relationship between shear stress and shear rate. This helps explain why some fluids become easier to stir as the stirring speed increases.", "56": "At INSA Toulouse, I studied how microfiltration (MF) removes suspended particles, ultrafiltration (UF) retains smaller particles and large molecules, and reverse osmosis (RO) separates dissolved salts from water. I also explored how disinfection inactivates microorganisms that remain after treatment.", "98": "At Ginestous-Garonne in Toulouse, two biological processes work together. One cleans the water. The other recovers energy from the sludge left behind. ASTEO, part of the SUEZ group, operates the plant.", "100": "In aerated tanks, microorganisms break down organic matter in wastewater. Settling tanks separate the microbial flocs from the treated water. Returning a portion of this sludge to the aeration tanks keeps enough microorganisms in the system to treat incoming wastewater.", "102": "At the Energibio unit, microorganisms break down organic matter in heated digesters without oxygen. The resulting biogas is purified into biomethane and fed into the local gas network.", "109": "I trained in image processing to study elongated gas bubbles in liquid-filled pipes. The project focused on how to measure a bubble’s speed and shape as the pipe changes from vertical to inclined.", "112": "I combined experiments and modelling to investigate how other ions in a solution compete with nitrogen compounds for sorption sites. This work explored how the composition of water affects treatment.", "115": "I participated in the Water4Future Hackathon, which brought students together to develop ideas for sustainable water engineering and management.", "118": "Hot-wire measurements captured rapid changes in velocity inside a pipe. The flow was fully developed, so its mean velocity profile remained constant along the pipe. Local velocity still fluctuated over time. The size of these fluctuations indicates the intensity of turbulence.", "120": "Wind tunnel tests measured the drag force on circular cylinders. As air flows around a cylinder, it separates from the surface and forms a wake. Lower pressure in the wake contributes to drag. This effect matters when estimating wind loads on chimneys and tubular towers."}],maps={en:{},fr:dict,...extra};
const local=()=>['en','fr','ne','ja','es'].indexOf(lang.value);
const L=(...v)=>v[local()]||v[0],tr=k=>maps[lang.value]?.[k]||k;
const eventWords={
 "Contact details":["Coordonnées","सम्पर्क विवरण","連絡先","Datos de contacto"],
 'Events attended':['Événements suivis','सहभागी भएका कार्यक्रम','参加した行事','Asistencia a eventos'],
 'Seminars and Conferences':['Séminaires et conférences','सेमिनार र सम्मेलनहरू','セミナー・学会','Seminarios y conferencias'],
 'Close seminars':['Fermer les séminaires','सेमिनार सूची बन्द गर्नुहोस्','一覧を閉じる','Cerrar seminarios'],
 'France':['France','फ्रान्स','フランス','Francia'],
 'Bangladesh':['Bangladesh','बङ्गलादेश','バングラデシュ','Bangladés'],
 'Seminar':['Séminaire','सेमिनार','セミナー','Seminario'],
 'Engineering Day':['Journée de l’ingénierie','इन्जिनियरिङ दिवस','工学デー','Día de la Ingeniería'],
 'Training workshop':['Atelier de formation','प्रशिक्षण कार्यशाला','研修会','Taller de formación'],
 'Conference':['Conférence','सम्मेलन','学会','Conferencia'],
 'Water, air and noise pollution':['Pollution de l’eau, pollution atmosphérique et nuisances sonores','जल, वायु र ध्वनि प्रदूषण','水質汚濁・大気汚染・騒音','Contaminación del agua, del aire y acústica'],
 'Water transfer in raw earth materials':['Transfert d’eau dans les matériaux en terre crue','काँचो माटोका सामग्रीमा पानीको स्थानान्तरण','未焼成土材料中の水分移動','Transferencia de agua en materiales de tierra cruda']
};
for(const [k,v] of Object.entries(eventWords))['fr','ne','ja','es'].forEach((l,i)=>maps[l][k]=v[i]);
const eventsPanel=$('#seminars'),projectNav=$('#project-nav'),trigger=projectNav.firstElementChild,sub=$('#project-links');
function dateEvents(){
 const fmt=new Intl.DateTimeFormat(lang.value==='en'?'en-GB':lang.value,{dateStyle:'long',timeZone:'UTC'});
 for(const el of all('[data-event-date]')){
  const d=el.dataset.eventDate;
  if(d.length<=4){el.textContent=d;continue}
  const [a,b]=d.split('/').map(x=>new Date(x));
  el.textContent=b&&fmt.formatRange?fmt.formatRange(a,b):fmt.format(a)+(b?' – '+fmt.format(b):'')
 }
}
function expandProjects(show){
 sub.hidden=!show;trigger.setAttribute('aria-expanded',String(show))
}
trigger.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();expandProjects(sub.hidden)};
trigger.onkeydown=e=>{if(e.key==='ArrowDown'||e.key===' '){e.preventDefault();expandProjects(true);sub.firstElementChild.focus()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sub.hidden){e.stopImmediatePropagation();expandProjects(false);trigger.focus()}},true);
document.addEventListener('click',e=>{if(!trigger.contains(e.target))expandProjects(false)});
projectNav.addEventListener('focusout',e=>{if(e.relatedTarget&&!projectNav.contains(e.relatedTarget))expandProjects(false)});
function showEvents(entry){
 if(!eventsPanel.open)eventsPanel.showModal();
 eventsPanel.scrollTop=0;
 if(entry){entry.focus({preventScroll:true});entry.scrollIntoView({block:'center',behavior:'instant'})}
}
for(const a of all('.events-open'))a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();expandProjects(false);if(a.closest('nav')){const mobile=$('header [aria-controls="links"]');(mobile.offsetWidth?mobile:trigger).focus()}showEvents()};
eventsPanel.querySelector('button').onclick=()=>eventsPanel.close();
eventsPanel.onclick=e=>{if(e.target===eventsPanel&&e.clientX<eventsPanel.getBoundingClientRect().left)eventsPanel.close()};
function eventHash(){if(location.hash==='#seminars')showEvents();else if(eventsPanel.open)eventsPanel.close()}
window.addEventListener('hashchange',eventHash);
eventsPanel.onclose=()=>{if(location.hash==='#seminars')history.replaceState(null,'','#projects')};
eventHash();

const journey=$('#journey'),jOpen=$('#journey-open');
const jLabels={
'View academic journey':['Voir le parcours universitaire','शैक्षिक यात्रा हेर्नुहोस्','学歴を見る','Ver trayectoria académica'],
'Replay animation':['Rejouer l’animation','फेरि हेर्नुहोस्','もう一度再生','Repetir animación'],
'Close academic journey':['Fermer le parcours','बन्द गर्नुहोस्','閉じる','Cerrar trayectoria'],
'Once public, always public!':['Fidèle à l’enseignement public !','सधैँ सार्वजनिक शिक्षासँगै!','ずっと公立校で！','¡Siempre en la educación pública!'],
'From a government high school to a public university, proud of the journey. 🎓':['Du lycée public à l’université publique, fier du chemin parcouru. 🎓','सरकारी विद्यालयदेखि सार्वजनिक विश्वविद्यालयसम्मको यात्रामा गर्व छ। 🎓','公立高校から公立大学までの歩みを誇りに思います。🎓','Del instituto público a la universidad pública, orgulloso de este recorrido. 🎓'],
'M.Sc. I in Water Engineering':['Premier master en ingénierie de l’eau','जल इन्जिनियरिङमा पहिलो स्नातकोत्तर','水工学の修士課程（1回目）','Primer máster en Ingeniería del Agua'],
'Collaboration with':['Collaboration avec','सहकार्य','連携先','Colaboración con'],
'M.Sc. II in Water & Wind Engineering':['Second master en ingénierie de l’eau et du vent','जल तथा वायु इन्जिनियरिङमा दोस्रो स्नातकोत्तर','水工学・風工学の修士課程（2回目）','Segundo máster en Ingeniería del Agua y del Viento']
};
for(const [k,v] of Object.entries(jLabels))['fr','ne','ja','es'].forEach((l,i)=>maps[l][k]=v[i]);
function replayJourney(){
 journey.scrollTop=0;journey.classList.remove('j-run');void journey.offsetWidth;
 journey.classList.add('j-run')
}
jOpen.onclick=()=>{journey.showModal();replayJourney()};
$('#j-close').onclick=()=>journey.close();
$('#j-replay').onclick=replayJourney;
journey.onclick=e=>{if(e.target===journey)journey.close()};
journey.onclose=()=>{journey.classList.remove('j-run');jOpen.focus({preventScroll:true})};

const simLang={
'Lab research highlights':['Recherche en laboratoire','प्रयोगशाला अनुसन्धानका झलक','研究室での研究例','Investigación en el laboratorio'],
'Close gallery':['Fermer la galerie','ग्यालरी बन्द गर्नुहोस्','ギャラリーを閉じる','Cerrar galería'],
'Flood depth and velocity':['Hauteur d’eau et vitesse','बाढीको गहिराइ र वेग','浸水深と流速','Profundidad y velocidad del agua'],
'Study area and model boundary':['Zone d’étude et domaine de calcul','अध्ययन क्षेत्र र मोडलको सीमा','対象地域と解析範囲','Área de estudio y límite del modelo'],
'Measured and simulated depth':['Profondeurs mesurées et simulées','मापन र सिमुलेसनबाट प्राप्त गहिराइ','水深の実測値と計算値','Profundidad medida y simulada'],
'3D room geometry':['Géométrie 3D de la salle','कोठाको त्रिआयामिक स्वरूप','室内の3次元形状','Geometría 3D de la sala'],
'Room acoustics':['Acoustique des salles','कोठाको ध्वनिकी','室内音響','Acústica de salas'],
'Sound pressure level':['Niveau de pression acoustique','ध्वनि दाब स्तर','音圧レベル','Nivel de presión sonora'],
'Helical motion':['Mouvement hélicoïdal','कुण्डलाकार गति','らせん運動','Movimiento helicoidal'],
'Ocean fronts near Kerguelen':['Fronts océaniques près de Kerguelen','केर्गुएलेन नजिकका महासागरीय फ्रन्ट','ケルゲレン諸島付近の海洋前線','Frentes oceánicos cerca de Kerguelen'],
'Colours show water depth. Arrows mark flow direction across the valley.':['Les couleurs indiquent la hauteur d’eau et les flèches le sens de l’écoulement dans la vallée.','रङले पानीको गहिराइ र तीरले उपत्यकामा प्रवाहको दिशा देखाउँछन्।','色は水深を、矢印は谷を流れる水の向きを示します。','Los colores indican la profundidad del agua y las flechas, la dirección del flujo en el valle.'],
'The outline marks the model domain on a satellite image of the valley and bay.':['Le contour délimite le domaine de calcul sur une image satellite de la vallée et de la baie.','उपत्यका र खाडीको उपग्रह तस्बिरमा रेखाले मोडलको क्षेत्र देखाउँछ।','谷と湾の衛星画像に解析領域の境界を示しています。','El contorno delimita el dominio del modelo en una imagen satelital del valle y la bahía.'],
'Each point compares a measured depth with a calculated depth. The diagonal marks equal values.':['Chaque point compare une profondeur mesurée à une valeur calculée. La diagonale indique leur égalité.','प्रत्येक बिन्दुले मापन र गणनाबाट प्राप्त गहिराइ तुलना गर्छ। विकर्णमा दुवै मान बराबर छन्।','各点は水深の実測値と計算値を表し、対角線上では両者が一致します。','Cada punto compara una profundidad medida con una calculada. La diagonal indica valores iguales.'],
'A cutaway view shows the stepped floor, seating rows and ceiling geometry.':['La coupe montre le sol en gradins, les rangées de sièges et le plafond.','यस दृश्यमा तहगत भुइँ, सिटका पङ्क्ति र छतको स्वरूप देखिन्छ।','断面図に段床、座席の列、天井の形状を示しています。','El corte muestra el suelo escalonado, las filas de asientos y la forma del techo.'],
'The colour scale shows sound pressure levels in decibels across the seating area.':['Les couleurs représentent le niveau de pression acoustique en décibels dans la zone des sièges.','रङले सिट क्षेत्रमा ध्वनि दाब स्तर डेसिबलमा देखाउँछ।','客席の音圧レベルをデシベル単位で色分けしています。','Los colores muestran el nivel de presión sonora en decibelios en la zona de asientos.'],
'The diagram shows a helical path, point P and its projections onto the coordinate axes.':['Le schéma montre une hélice, le point P et ses projections sur les axes.','चित्रमा कुण्डलाकार पथ, बिन्दु P र अक्षहरूमा त्यसका प्रक्षेपण देखिन्छन्।','らせん軌道、点P、各座標軸への投影を示しています。','El diagrama muestra una hélice, el punto P y sus proyecciones en los ejes.'],
'The map shows surface geostrophic speed, fronts and an eddy near Kerguelen Island.':['La carte montre la vitesse géostrophique de surface, les fronts et un tourbillon près de Kerguelen.','नक्सामा केर्गुएलेन टापुनजिक सतहको जियोस्ट्रोफिक गति, फ्रन्ट र भुमरी देखिन्छन्।','ケルゲレン島付近の海面地衡流速、前線、渦を示した地図です。','El mapa muestra la velocidad geostrófica superficial, los frentes y un remolino cerca de Kerguelen.'],
'Enlarge figure':['Agrandir la figure','चित्र ठूलो बनाउनुहोस्','図を拡大','Ampliar figura'],
'Previous figure':['Figure précédente','अघिल्लो चित्र','前の図','Figura anterior'],
'Next figure':['Figure suivante','अर्को चित्र','次の図','Figura siguiente'],
'Close figure':['Fermer','बन्द गर्नुहोस्','閉じる','Cerrar figura'],
'Zoom':['Zoom','जुम','ズーム','Zoom']
};
for(const [k,v] of Object.entries(simLang))['fr','ne','ja','es'].forEach((l,i)=>maps[l][k]=v[i]);
const simTabs=all('.sim-item'),simPlots=all('.sim-plot'),simView=$('#sim-view'),simScroll=$('#sim-scroll'),simImg=$('#sim-scroll img'),[prevSim,nextSim,zoomSim,closeSim]=all('#sim-view button');
let currentSim=0;
function zoomFigure(on){
 simScroll.classList.toggle('zoom',on);zoomSim.setAttribute('aria-pressed',String(on));zoomSim.textContent=on?'−':'＋';
 simScroll.scrollTo(0,0)
}
function chooseSim(i){
 currentSim=(i+simTabs.length)%simTabs.length;
 simTabs.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===currentSim));simPlots[j].hidden=j!==currentSim});
 const source=simPlots[currentSim].querySelector('img');
 const title=simTabs[currentSim].querySelector('span').textContent;
 simImg.alt=title;simImg.src=source.src;
 $('#sim-count').textContent=(currentSim+1)+' / '+simTabs.length;
 $('#sim-title').textContent=title+' · '+simPlots[currentSim].querySelector('strong').textContent;
 zoomFigure(false)
}
simImg.onload=()=>{
 simImg.style.setProperty('--original',simImg.naturalWidth+'px');
 simImg.style.setProperty('--tall',simImg.naturalHeight+'px');
 simImg.classList.toggle('portrait',simImg.naturalHeight>simImg.naturalWidth)
};
simTabs.forEach((b,i)=>{
 b.onclick=()=>{chooseSim(i);$('#simulations').scrollTop=0};
 simPlots[i].querySelector('button').onclick=()=>{chooseSim(i);simView.showModal()}
});
prevSim.onclick=()=>chooseSim(currentSim-1);nextSim.onclick=()=>chooseSim(currentSim+1);
zoomSim.onclick=()=>zoomFigure(!simScroll.classList.contains('zoom'));
closeSim.onclick=()=>simView.close();
simView.onclick=e=>{if(e.target===simView)simView.close()};
simView.onkeydown=e=>{if(e.key==='ArrowRight')nextSim.click();if(e.key==='ArrowLeft')prevSim.click()};
simView.onclose=()=>simPlots[currentSim].querySelector('button').focus({preventScroll:true});

const labGallery=$('#simulations'),labButton=$('#projects .lab-open');
function showLab(i=0){
 if(!labGallery.open)labGallery.showModal();
 labGallery.scrollTop=0;
 chooseSim(i)
}
for(const a of all('.lab-open'))a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();expandProjects(false);
 if(a.closest('nav')){const mobile=$('header [aria-controls="links"]');(mobile.offsetWidth?mobile:trigger).focus()}
 showLab()
};
const previews=document.createElement('span');
previews.className='lab-peek';previews.setAttribute('aria-hidden','true');
for(const n of [0,4,6]){
 const preview=new Image();preview.alt='';preview.src=simPlots[n].querySelector('img').src;
 previews.append(preview)
}
labButton.append(previews);
labGallery.querySelector('.sim-head button').onclick=()=>labGallery.close();
labGallery.onclick=e=>{if(e.target===labGallery){const r=labGallery.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)labGallery.close()}};
function resetLabHash(){if(location.hash==='#simulations')history.replaceState(null,'','#projects')}
labGallery.addEventListener('cancel',resetLabHash);
labGallery.addEventListener('click',()=>{if(!labGallery.open)resetLabHash()});
function labHash(){
 if(location.hash==='#simulations'){if(!labGallery.open){$('#projects').scrollIntoView({behavior:'instant'});showLab()}}
 else if(labGallery.open){simView.close();labGallery.close()}
}
addEventListener('hashchange',labHash);
const originals=new WeakMap(),attrs=[];
function textNodes(parent){
 const walker=document.createTreeWalker(parent,NodeFilter.SHOW_TEXT);let node;
 while(node=walker.nextNode()){
  if(node.parentElement.closest('script,style,svg,#locale,#find-list,#find-state,#answer'))continue;
  const raw=originals.get(node)||node.data;
  if(!raw.trim())continue;
  originals.set(node,raw);
  const key=raw.trim();
  let value=tr(key);
  if(/^\d+ of \d+$/.test(key))value=key.replace(' of ',L(' of ',' sur ',' / ',' / ',' de '));
  if(key.endsWith(' / 1,001 words'))value=key.split(' ')[0]+L(' / 1,001 words',' / 1 001 mots',' / १,००१ शब्द',' / 1,001 語',' / 1.001 palabras');
  if(key.startsWith('Please remove '))value=L(key,'Veuillez retirer # mot(s).','# शब्द हटाउनुहोस्।','# 語減らしてください。','Elimina # palabras.').replace('#',key.split(' ')[2]);
  if(value){const next=raw.replace(key,()=>value);if(node.data!==next)node.data=next}
 }
}
for(const el of all('[title],[placeholder],[aria-label]'))for(const k of ['title','placeholder','aria-label']){
 const v=el.getAttribute(k);if(v&&Object.values(maps).some(m=>m[v]))attrs.push([el,k,v]);
}
function translate(){
 root.lang=lang.value;dateEvents();textNodes(document.body);
 for(const [el,k,v] of attrs)el.setAttribute(k,tr(v));
 document.title='Suman Jyoti | '+tr('Civil Engineer');
 input.placeholder=L('Ask about Suman or search…','Posez une question sur Suman…','सुमनबारे सोध्नुहोस्…','スーマンについて質問・検索…','Pregunta sobre Suman…');
 $('#ask').setAttribute('aria-label',L('Ask','Demander','सोध्नुहोस्','質問する','Preguntar'));
 remember('language',lang.value);
}
const watch=new MutationObserver(entries=>{for(const r of entries)textNodes(r.target)});
for(const el of all('#rotate,#photo-count,.flow-control,#cert-list summary,form output,form [role=status]'))watch.observe(el,{childList:true,subtree:true});
lang.value=saved('language','en');lang.onchange=translate;translate();labHash();
function resize(){if(scale.value==='normal')delete root.dataset.scale;else root.dataset.scale=scale.value;remember('scale',scale.value)}
scale.value=saved('scale','normal');scale.onchange=resize;resize();
function pause(){
 root.toggleAttribute('data-still',still.checked);
 window.dispatchEvent(new Event('portfolio-motion'));
 remember('still',String(still.checked))
}
still.checked=saved('still','false')==='true';still.onchange=pause;pause();
$('#prefs-reset').onclick=()=>{lang.value='en';translate();scale.value='normal';resize();still.checked=false;pause();$('.schemes input[value=default]').click()};
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
const rows=[];
function add(selector,title,alias=''){
 for(const el of all(selector)){
  const heading=title?el.querySelector(title):el;
  if(!heading)continue;
  const label=()=>heading.textContent.trim().replace(/\s+/g,' ');
  const tokens=[alias];const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  let n;while(n=walker.nextNode()){
   const key=(originals.get(n)||n.data).trim();
   tokens.push(key,...Object.values(maps).map(m=>m[key]||''));
  }
  rows.push({el,label,words:normalize(tokens.join(' '))})
 }
}
add('#about','.label','profile biography');add('#projects','h2','project');add('#research','h2','laboratoire');
add('#tools','h2','skills logiciels');add('#education','h2','education');add('#publications','h2');add('#certifications','h2');add('#contact','h2','linkedin facebook instagram email whatsapp');
add('.hero','h1','home accueil');add('.study-panels section','h3');add('.lab','h3');add('#wastewater','h3','SUEZ');
add('#projects details','summary');add('#education article','h3');add('#certifications article','h3');add('.tool-group','h3');add('#languages','h2');add('#publications li','span');add('.outlook-link',null,'cv download france switzerland suisse graduate jobs');
add('#seminars','h2','seminar conference workshop events');add('#seminars article','h4');
add('#simulations','h3','hydraulics acoustics simulation results iRIC SPL');
simTabs.forEach((b,i)=>add('#simulations .sim-item:nth-child('+(i+1)+')','span',simPlots[i].textContent));
function go(el){
 dlg.close();
 if(el===labGallery||el.matches('.sim-item')){showLab(Math.max(0,simTabs.indexOf(el)));return}
 if(el.closest('#seminars')){showEvents(el.matches('article')?el:null);return}
 if(el.matches('.outlook-link')){el.click();return}
 if(el.matches('.study-panels section')&&el.hidden)document.getElementById(el.getAttribute('aria-labelledby')).click();
 if(el.matches('details'))el.open=true;
 if(el.id==='languages')$('#lang-list').open=true;
 if(el.closest('#certifications'))$('#cert-list').open=true;
 if(el.id==='wastewater'){$('#plant-study').showModal();return}
 requestAnimationFrame(()=>{
  el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:'instant'});
 });
}
const answer=$('#answer'),ask=$('#ask'),state=$('#find-state');
const examples=[],df=new Map();
const skip=new Set(normalize('a an how what is do are tell me about does the his her has and he you your i can did of in on for which please to where who suman jyoti le la les des de du est il ses son quels quelles que el los las su sus en es que como tiene hay बताउनुहोस् के छन् को बारे').split(' '));
function features(q){
 const v=new Map(),add=(k,w)=>v.set(k,w);
 for(const word of normalize(q).split(' ')){
  if(!word||skip.has(word))continue;
  if(/[ぁ-龯]/u.test(word)){for(let i=1;i<word.length;i++)add(word.slice(i-1,i+1),1);if(word.length===1)add(word,1)}
  else{add(word,2);if(word.length>=4)for(let i=2;i<word.length;i++)add('~'+word.slice(i-2,i+1),.6)}
 }
 return v
}
function train(item,s){
 const v=features(s);if(!v.size)return;
 for(const k of v.keys())df.set(k,(df.get(k)||0)+1);
 examples.push({item,v})
}
let detail=0;
for(const [sel,qs,...a] of data){
 const el=sel==='#projects details'?all(sel)[detail++]:$(sel);
 if(!el)continue;
 const row=rows.find(r=>r.el===el);
 const item={el,row,a};
 for(const q of qs.split(';'))train(item,q)
}
for(const row of rows){
 if(row.el.matches('#education article,#certifications article,#publications li,.tool-group')){
  const item={el:row.el,row};
  train(item,row.label());
  if(row.el.matches('.tool-group'))for(const tool of row.el.querySelectorAll('.tool-name span'))train(item,tool.textContent);
 }
}
function unit(v){
 let length=0;
 for(const [k,n] of v){const w=n*Math.log(1+examples.length/(1+(df.get(k)||0)));v.set(k,w);length+=w*w}
 for(const [k,n] of v)v.set(k,n/Math.sqrt(length));
 return v
}
examples.forEach(e=>unit(e.v));
function nearest(q){
 const v=unit(features(q));let best=.35,match;
 for(const e of examples){
  let sim=0;for(const [k,n] of e.v)sim+=n*(v.get(k)||0);
  if(sim>best){best=sim;match=e.item}
 }
 return match
}
const clean=el=>{const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,parts=[];while(n=walk.nextNode())if(!n.parentElement.closest('svg,style,script'))parts.push(n.data);return parts.join(' ').replace(/\s+/g,' ').trim()};
const join=sel=>all(sel).map(clean).join(' · ');
function respond(hit){
 const {a,el}=hit;
 if(!a)return clean(el);
 const key=a[local()]||a[0];
 if(key==='@languages')return join('#languages dl div');
 if(key==='@events')return all('#seminars h4').slice(0,2).map(clean).join(' · ')+' …';
 if(key==='@projects')return [clean($('#wastewater h3')),...all('#projects details summary').map(clean)].join(' · ');
 if(key==='@papers')return all('#publications li span').slice(0,2).map(clean).join(' · ');
 if(key==='@certs')return all('#certifications article h3').slice(0,4).map(clean).join(' · ');
 if(key.startsWith('@'))return tr(keys[key.slice(1)]);
 return key
}
function search(){
 const term=normalize(input.value);
 const results=term?rows.filter(r=>term.split(' ').every(w=>r.words.includes(w))).sort((a,b)=>score(b)-score(a)):rows.slice(0,8);
 function score(r){return (normalize(r.label()).includes(term)?5:0)+(r.words.includes(term)?2:0)-r.words.length/50000}
 answer.replaceChildren();answer.hidden=!term;
 if(term){
  let hit=nearest(term);if(/^(who is (suman( jyoti)?|he)|suman( jyoti)?|about suman|who are you|tell me about suman( jyoti)?)$/.test(term))hit=nearest('profile');
  if(/phone|telephone|mobile|whatsapp|फोन|電話|telefono|salary|age of|birth/.test(term))hit=null;
  if(!hit&&results.length&&results[0].el.matches('.tool-group,#publications li,#education article,#certifications article,#projects details'))hit={el:results[0].el,row:results[0]};
  if(hit){
   const h=document.createElement('strong');h.textContent=L('From the portfolio','Dans le portfolio','पोर्टफोलियोबाट','ポートフォリオより','Del portfolio');
   const b=document.createElement('button');b.type='button';b.textContent=(hit.row?.label()||L('View source','Voir la source','स्रोत','出典を見る','Ver fuente'))+' →';b.onclick=()=>go(hit.el);
   answer.append(h,respond(hit),b);
  }else if(!results.length)answer.textContent=L('I couldn’t find that in the portfolio. Try “What are Suman’s skills?”','Information introuvable. Essayez « Quelles sont ses compétences ? »','जानकारी भेटिएन। “सुमनका सीप के हुन्?” सोध्नुहोस्।','該当する情報がありません。「スキルは？」などをお試しください。','No encontré esa información. Prueba «¿Qué habilidades tiene?»');
  else answer.hidden=true
 }
 state.textContent=!term?L('Quick links','Accès rapide','द्रुत लिङ्क','クイックリンク','Accesos rápidos'):results.length?L('Results','Résultats','नतिजा','検索結果','Resultados')+' · '+results.length:'';
 list.replaceChildren();list.scrollTop=0;
 for(const r of results){const b=document.createElement('button');b.type='button';b.textContent=r.label();b.onclick=()=>go(r.el);list.append(b)}
}
ask.onclick=()=>{search();if(!input.value.trim())input.focus();else if(!answer.hidden){answer.tabIndex=-1;answer.focus()}else list.firstChild?.focus()};
function openSearch(){if(document.querySelector('dialog[open]'))return;input.value='';search();dlg.showModal();input.focus()}
$('#find-open').onclick=openSearch;
dlg.querySelector('button').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
input.oninput=search;
dlg.onkeydown=e=>{
 const buttons=[...list.children],i=buttons.indexOf(document.activeElement);
 if(e.key==='Enter'&&e.target===input){e.preventDefault();if(answer.hidden)buttons[0]?.click();else ask.click()}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();(buttons[i+(e.key==='ArrowDown'?1:-1)]||input).focus()}
};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}});
})();
;(()=>{
 const link=document.querySelector('header .brand');
 const label=link.lastChild;
 const name=label.textContent.trim();
 const box=document.createElement('span'),typed=document.createElement('span');
 box.className='brand-type';
 box.setAttribute('aria-hidden','true');
 link.setAttribute('aria-label',name);
 label.replaceWith(box);
 box.append(label,typed);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let timer;
 function restart(){
  clearTimeout(timer);
  typed.textContent=name;
  if(reduce.matches||document.documentElement.hasAttribute('data-still')||document.hidden)return;
  let length=0,step=1;
  function tick(){
   length+=step;
   typed.textContent=name.slice(0,length);
   let delay=step>0?135:68;
   if(length===name.length){step=-1;delay=2300}
   if(length===0){step=1;delay=215}
   timer=setTimeout(tick,delay)
  }
  tick()
 }
 reduce.addEventListener('change',restart);
 window.addEventListener('portfolio-motion',restart);
 document.addEventListener('visibilitychange',restart);
 restart()
})();
;(()=>{
 const portrait=document.querySelector('#about .portrait'),dots=[...portrait.querySelectorAll('button')],images=[...portrait.querySelectorAll('img')];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let active=0,visible=false,timer;
 function show(i){
  active=i;
  portrait.classList.toggle('second',i===1);
  dots.forEach((dot,j)=>{
   dot.setAttribute('aria-pressed',String(i===j));
   images[j].setAttribute('aria-hidden',String(i!==j))
  });
 }
 function schedule(){
  clearInterval(timer);
  if(visible&&!document.hidden&&!reduce.matches&&!document.documentElement.hasAttribute('data-still')&&images[1].naturalWidth)
   timer=setInterval(()=>show(1-active),4000)
 }
 dots.forEach((dot,i)=>dot.onclick=()=>{show(i);schedule()});
 images[1].addEventListener('load',schedule);
 document.addEventListener('visibilitychange',schedule);
 window.addEventListener('portfolio-motion',schedule);
 reduce.addEventListener('change',schedule);
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(!visible)show(0);
  schedule()
 }).observe(portrait)
})();
