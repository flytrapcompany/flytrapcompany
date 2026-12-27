let endGame=()=>{}
function markNav(key){
 const page=['about','game'].includes(key)?key:''
 document.querySelectorAll('header nav a').forEach(a=>{
  if(a.getAttribute('href')==='#'+page)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 })
}
function startGame(){
 const names=['파리채','살충제','모기향','파리지옥'],ids=[1,2,4,7]
 show('<button class="cam">CAMERA ON</button>',`<div class="arena"><video muted playsinline autoplay></video><canvas></canvas></div><div class="brief" role="status"></div><div class="tools">${names.map((n,i)=>`<button aria-label="${n}"><img src="pix/${ids[i]}.png" draggable="false" alt=""></button>`).join('')}</div>`,'arcade')
 const area=$('.arena'),cv=$('.arena canvas'),g=cv.getContext('2d'),video=$('.arena video'),cam=$('.cam'),keys=[...document.querySelectorAll('.tools button')]
 const pics=Array.from({length:10},(_,i)=>{const img=new Image();img.src='pix/'+i+'.png';return img})
 const random=(a,b)=>a+Math.random()*(b-a),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 let W,H,raf,closed=false,tool=0,flies=[],fx=[],plant=null,held=false,last=0,cool=0,stream,token=0,manual=0
 const aim={x:0,y:0}
 function resize(){
  W=area.clientWidth;H=area.clientHeight
  const k=Math.min(devicePixelRatio,2)
  cv.width=W*k;cv.height=H*k;g.scale(k,k);g.imageSmoothingEnabled=false
  aim.x=W/2;aim.y=H/2
 }
 resize()
 const observer=new ResizeObserver(resize);observer.observe(area)
 function spawn(edge){
  const f={x:random(24,W-24),y:random(24,H-24),a:random(0,6.28),v:random(76,165),turn:random(-2,2),s:random(32,49)}
  if(edge){f.x=Math.random()<.5?26:W-26;f.a=(f.x===26?0:Math.PI)+random(-1,1)}
  return f
 }
 flies=Array.from({length:20},()=>spawn(false))
 function choose(i){
  held=false;tool=i;cool=0
  keys.forEach((k,n)=>k.setAttribute('aria-pressed',i===n))
  $('.brief').textContent=''
 }
 keys.forEach((k,i)=>k.onclick=()=>choose(i))
 choose(0)
 function stopCam(){
  token++;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;cam.textContent='CAMERA ON';choose(tool)
 }
 cam.onclick=async()=>{
  if(stream||cam.textContent==='CANCEL'){stopCam();return}
  let n=++token;cam.textContent='CANCEL'
  try{
   const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false})
   if(n!==token||closed){media.getTracks().forEach(t=>t.stop());return}
   stream=media;video.srcObject=media;await video.play()
   if(n!==token)return
   prev=null;cam.textContent='CAMERA OFF';choose(tool)
  }catch{
   if(n!==token)return
   stopCam();$('.brief').textContent=language==='en'?'Camera unavailable. Use your mouse or touchscreen.':language==='ja'?'カメラを使えません。マウスまたはタッチで遊べます。':'카메라를 열 수 없어요. 마우스나 터치로 플레이하세요.'
  }
 }
 const sample=document.createElement('canvas'),m=sample.getContext('2d',{willReadFrequently:true})
 sample.width=64;sample.height=48
 let prev,scan=0
 function track(t){
  if(!stream||video.readyState<2||t<scan)return
  scan=t+85
  let w=video.videoWidth,h=video.videoHeight,k=Math.min(w/W,h/H)
  m.drawImage(video,(w-W*k)/2,(h-H*k)/2,W*k,H*k,0,0,64,48)
  const p=m.getImageData(0,0,64,48).data
  let count=0,x=0,y=0
  if(prev&&manual<t&&!held)for(let i=0;i<p.length;i+=4){
   if(Math.abs(p[i+1]-prev[i+1])>40){x+=i/4%64;y+=Math.floor(i/256);count++}
  }
  prev=p
  if(count>12&&count<900){aim.x=W*(1-x/count/64);aim.y=H*y/count/48;fire(t)}
 }
 function kill(f,t,kind){
  if(f.until)return
  f.until=t+random(850,1850)
  if(kind===0)fx.push({...f,kind:4,start:t})
 }
 function blast(p,r,t,kind){for(const f of flies)if(!f.until&&dist(f,p)<r)kill(f,t,kind)}
 function fire(t){
  if(t<cool)return
  cool=t+[150,32,690,240][tool]
  const p={...aim,start:t,kind:tool}
  if(tool===0)blast(p,50,t,0)
  if(tool===1){
   for(let j=-3;j<=2;j++)blast({x:p.x+j*16,y:p.y+j*20},38-j*5,t,1)
   flame=t+100;return
  }
  if(tool===3){
   if(plant)return
   const target=flies.filter(f=>!f.until).sort((a,b)=>dist(a,p)-dist(b,p))[0]
   if(target)plant={...p,target,head:{...p}}
   return
  }
  fx.push(p)
 }
 let flame=0
 function move(e){
  const r=area.getBoundingClientRect();aim.x=e.clientX-r.left;aim.y=e.clientY-r.top;manual=performance.now()+850
 }
 area.onpointermove=move
 area.onpointerdown=e=>{
  if(e.button!==0)return
  area.setPointerCapture(e.pointerId);move(e);held=true;fire(performance.now())
 }
 area.onpointerup=area.onpointercancel=area.onlostpointercapture=()=>held=false
 const keyboard=e=>{if(/^[1-4]$/.test(e.key))choose(+e.key-1)}
 window.addEventListener('keydown',keyboard)
 function sprite(i,x,y,w,h,angle=0){
  const img=pics[i];if(!img.naturalWidth)return
  g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle)
  g.drawImage(img,-w/2,-h/2,w,h);g.restore()
 }
 function attack(p,t){
  const u=Math.max(0,(t-p.start)/[215,0,940,0,490][p.kind])
  if(p.kind===2&&u>=.42&&!p.hit){blast(p,133,t,2);p.hit=true}
  if(u>=1)return false
  g.save();g.translate(p.x,p.y)
  if(p.kind===0){
   sprite(9,0,0,70,70)
   g.rotate(-.4-Math.sin(Math.PI*u)*.95);sprite(1,0,45,52,144)
  }else if(p.kind===4){
   g.globalAlpha=1-u*u
   for(const d of [-1,1]){
    g.save();g.translate(d*58*u,112*u*u-25*u);g.rotate(d*u*3)
    g.beginPath();g.rect(d<0?-30:0,-30,30,60);g.clip()
    sprite(0,0,0,p.s,p.s*.75);g.restore()
   }
  }else if(u<.42){
   const a=u/.42,img=pics[5],w=img.naturalWidth/2
   g.globalAlpha=Math.min(1,a*4)
   for(const d of [-1,1]){
    const gap=66*(1-a*a*a)-9
    if(w)g.drawImage(img,d<0?0:w,0,w,img.naturalHeight,d<0?-109-gap:gap,40*(1-a)-110,109,220)
   }
  }else{
   const a=(u-.42)/.58
   g.globalAlpha=1-a*a
   sprite(6,0,-a*36,161+a*44,222+a*50)
   if(a<.31)sprite(9,0,0,104,104)
   for(let j=0;j<64;j++){
    g.fillStyle=['#fff','#dae0ef','#abb3be'][j%3]
    g.fillRect(Math.floor(Math.sin(7*j)*(50+130*a)),Math.floor(Math.cos(j*5)*(84+a*62)-a*58),6,6)
   }
  }
  g.restore();return true
 }
 function vine(t){
  const p=plant,f=p.target,h=p.head
  if(!p.bite){
   const u=Math.min(1,(t-p.start)/275)
   h.x=p.x+(f.x-p.x)*u*u;h.y=p.y+(f.y-p.y)*u*u
   if(u===1||f.until){p.bite=t;kill(f,t,3)}
  }
  const r=p.bite?Math.max(0,(t-p.bite-125)/245):0
  const x=h.x+(p.x-h.x)*r,y=h.y+(p.y-h.y)*r
  for(const [s,c] of [[16,'#1e3014'],[10,'#659423'],[4,'#acc532']]){
   g.fillStyle=c
   for(let i=0,n=Math.ceil(Math.hypot(x-p.x,y-p.y)/3)+25;i<=n;i++){
    const u=i/n
    g.fillRect(Math.round(p.x+(x-p.x)*u)-s/2,Math.round(p.y+(y-p.y)*u+Math.sin(Math.PI*u)*28)-s/2,s,s)
   }
  }
  const b=1+.26*Math.sin(Math.PI*Math.min(1,(t-p.start)/370))
  sprite(p.bite?8:7,x,y,82*b,(p.bite?62:85)*b,Math.atan2(p.y-h.y,p.x-h.x))
  if(r>=1)plant=null
 }
 function frame(t){
  const dt=Math.min(.04,(t-last)/1000);last=t
  g.clearRect(0,0,W,H);track(t)
  if(held&&tool===1)fire(t)
  for(const f of flies){
   if(f.until){
    if(t<f.until)continue
    Object.assign(f,spawn(true),{until:0})
   }
   if(Math.random()<dt*2)f.turn=random(-3,3)
   f.a+=dt*f.turn
   f.x+=dt*f.v*Math.cos(f.a);f.y+=dt*f.v*Math.sin(f.a)
   if(f.x<25||f.x>W-25)f.a=Math.PI-f.a
   if(f.y<25||f.y>H-25)f.a=-f.a
   f.x=Math.min(W-25,Math.max(25,f.x));f.y=Math.min(H-25,Math.max(25,f.y))
   sprite(0,f.x,f.y,f.s*(.82+.18*Math.sin(t*.066+f.v)),f.s*.76,f.a+Math.PI/2)
  }
  const {x,y}=aim
  if(tool===0&&!fx.some(p=>p.kind===0))sprite(1,x+19,y+41,52,144,-.43)
  if(tool===1){
   sprite(2,x+66,y+83,41,111,-.67)
   if(t<flame)sprite(3,x-8,y-10,165+10*Math.sin(t*.08),103+14*Math.cos(t*.09),-2.243)
  }
  if(tool===2)sprite(4,x,y+26,85,55)
  if(tool===3&&!plant)sprite(7,x,y,76,80)
  fx=fx.filter(p=>attack(p,t))
  if(plant)vine(t)
  raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
 const hide=()=>{if(document.hidden)stopCam()}
 document.addEventListener('visibilitychange',hide)
 endGame=()=>{closed=true;cancelAnimationFrame(raf);observer.disconnect();stopCam();window.removeEventListener('keydown',keyboard);document.removeEventListener('visibilitychange',hide);endGame=()=>{}}
}
