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
 keys.forEach((k,i)=>{
  k.onpointerdown=e=>{
   if(e.button===0 && e.isPrimary!==false)selectWeapon(i)
  }
  // Keyboard and assistive activation have no preceding pointer.
  k.onclick=e=>{if(e.detail===0)selectWeapon(i)}
 })
 area.tabIndex=-1
 area.focus({preventScroll:true})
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
 function blast(p,r,t,kind){
  if(inReach(p,r))damage(t,kind===1)
  for(const f of flies)if(!f.until&&dist(f,p)<r)kill(f,t,kind)}
 function fire(t){
  if(hunt||t<cool)return
  cool=t+[150,32,690,240][tool]
  const p={...aim,start:t,kind:tool}
  if(tool===0)blast(p,50,t,0)
  if(tool===1){
   for(let j=-3;j<=2;j++)blast({x:p.x+j*16,y:p.y+j*20},38-j*5,t,1)
   flame=t+100;return
  }
  if(tool===3){
   if(plant)return
   const target=boss?.hp&&dist(boss,p)<bossWidth()*.65?boss:flies.filter(f=>!f.until).sort((a,b)=>dist(a,p)-dist(b,p))[0]
   if(target||boss?.hp)plant={...p,target:target||boss,head:{...p}}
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
 const sheet=new Image()
 sheet.src='data:image/png;base64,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'
 const command='432432432'
 let combo='',hunt=null
 function selectWeapon(i){
  choose(i)
  if(hunt)return
  // Retain a valid prefix even if the player started with an extra 4.
  combo+=String(i+1)
  while(!command.startsWith(combo))combo=combo.slice(1)
  if(combo!==command)return
  combo=''
  plant=null;fx=[];flame=0
  hunt={elapsed:0,targets:[],caught:false}
 }
 const keyboard=e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  const physical=/^(?:Digit|Numpad)([0-9])$/.exec(e.code)
  const code=e.keyCode||e.which
  const digit=physical?.[1]||(/^[0-9]$/.test(e.key)?e.key:
    code>=48&&code<=57?String(code-48):code>=96&&code<=105?String(code-96):'')
  if(!digit)return
  if(!/^[1-4]$/.test(digit)){combo='';return}
  e.preventDefault()
  selectWeapon(Number(digit)-1)
 }
 window.addEventListener('keydown',keyboard,true)
 function tongue(x,y,tx,ty,size){
  const n=Math.ceil(Math.hypot(tx-x,ty-y)/size)
  for(const [width,color,dy] of [[5,'#591330',0],[3,'#fc476f',0],[1,'#ffb8aa',-1]]){
   g.fillStyle=color
   for(let j=0;j<=n;j++){
    const u=j/(n||1),s=size*width
    g.fillRect(Math.round(x+(tx-x)*u-s/2),Math.round(y+(ty-y)*u-s/2+dy*size),s,s)
   }
   g.fillRect(Math.round(tx-(width+3)*size/2),Math.round(ty-(width+3)*size/2+dy*size),(width+3)*size,(width+3)*size)
  }
 }
 const walk=720,impact=walk+260,retract=340,leave=impact+retract+300
 function advanceHunt(dt,t){
  const h=hunt
  if(!sheet.naturalWidth){if(sheet.complete)hunt=null;return}
  h.elapsed+=dt*1000
  if(h.elapsed>=walk&&!h.locked){
   h.locked=true
   if(boss?.hp)h.bossTarget=boss
   else {
    const live=flies.filter(f=>!f.until).sort((a,b)=>a.x-b.x)
    // Split targets between both banks, ordered vertically to avoid tangled tongues.
    for(let side=0;side<2;side++){
     const n=Math.min(5,side?live.length:Math.ceil(live.length/2))
     const group=live.splice(side?0:live.length-n,n).sort((a,b)=>a.y-b.y)
     group.forEach((f,j)=>h.targets[side*5+Math.floor((j+.5)*5/n)]=f)
    }
   }
  }
  if(!h.caught&&h.elapsed>=impact){
   h.caught=true
   if(h.bossTarget){
    h.contact={x:h.bossTarget.x,y:h.bossTarget.y,width:bossWidth()}
    if(h.bossTarget===boss)damage(t,false,10)
   }
   for(const f of h.targets)if(f)f.until=Infinity
  }
  if(h.elapsed>=leave+walk){
   for(const f of h.targets)if(f)f.until=t+random(150,1600)
   hunt=null;held=false
  }
 }
 function chameleons(){
  if(!sheet.naturalWidth)return
  const {elapsed:e,targets,bossTarget,contact}=hunt
  const focus=contact||bossTarget
  const pull=impact+(focus?120:0)
  const travel=Math.min(1,e/walk,(leave+walk-e)/walk)
  const w=Math.min(W*.235,H*.27,212),k=w/260
  const crops=[[18,16,104,53],[150,15,103,54],[18,86,102,55],[150,88,101,53]]
  const reach=e<impact?Math.sin(Math.max(0,e-walk)/260*Math.PI/2):Math.max(0,1-(Math.max(0,e-pull)/retract)**2)
  for(let i=0;i<10;i++){
   const right=i>=5,f=targets[i],stride=Math.sin(e*.026+i*1.6)
   const angle=(i%5-2)*.47
   const radius=focus?(contact?.width||bossWidth())*.095:0
   const target=focus?{
    x:focus.x+(right?1:-1)*Math.cos(angle)*radius,
    y:focus.y+(.5+Math.sin(angle))*radius
   }:f
   const pose=travel<1?Number(stride>0):target&&reach>0?2:3
   const [sx,sy,sw,sh]=crops[pose]
   const front=Math.round((w+W*.055)*travel-2)
   const base=Math.round(H*(.17+.181*(i%5))+65*k-(travel<1?Math.abs(stride)*4:0))
   g.save()
   if(right){g.translate(W,0);g.scale(-1,1)}
   g.drawImage(sheet,sx,sy,sw,sh,front-w,base-137*k,w,137*k)
   if(pose===2){
    const x=front-39*k,y=base-62*k
    const tx=x+((right?W-target.x:target.x)-x)*reach,ty=y+(target.y-y)*reach
    tongue(x,y,tx,ty,Math.max(1,Math.round(k*3)))
    if(f?.until)sprite(0,tx,ty,f.s*reach,f.s*.76*reach,f.a)
   }
   g.restore()
  }
 }
 const king=new Image()
 king.src='pix/king.png?v=6'
 const feedingSheet=new Image()
 feedingSheet.src='pix/feed.png?v=6'
 // Crops with a local needle anchor, so the bite stays fixed across poses.
 const biteFrames=[
  [35,23,265,203,4,191],
  [332,60,272,172,4,167],
  [36,247,270,204,4,190],
  [329,292,274,161,4,145]
 ]
 const bossDelay=10,idleDelay=3
 let boss=null,played=0,nextBoss=bossDelay,lastBossHit=0
 const bossWidth=()=>Math.min(200,W*.31,H*.37)*(1+1.08*(boss?.zoom||0))
 function inReach(p,r){
  if(!boss?.hp)return false
  const w=bossWidth()
  if(dist(p,boss)<r+w*.32)return true
  // The enlarged needle and abdomen can also be struck.
  if(!boss.zoom)return false
  return [[-.47,.31],[-.31,.12],[.34,.07]].some(([x,y])=>
   Math.hypot(p.x-boss.x-x*w,p.y-boss.y-y*w)<r+w*.14)
 }
 function damage(t,spray=false,amount=1){
  if(!boss?.hp||spray&&t<boss.nextSpray)return
  if(spray)boss.nextSpray=t+180
  boss.hp=Math.max(0,boss.hp-amount)
  boss.hit=t
  lastBossHit=played
  boss.latched=false
  if(!boss.hp){
   nextBoss=played+bossDelay
   fx.push({x:boss.x,y:boss.y,start:t,kind:5})
  }
 }
 function drawBoss(t){
  if(!boss?.hp)return
  const w=bossWidth(),h=w*190/260
  const feeding=boss.latched&&boss.zoom===1
  const age=played-boss.contact
  const pulse=feeding?Math.pow(.5-.5*Math.cos(age*9),2):0
  const x=boss.x-w/2,y=boss.y+84*w/260
  if(feeding){
   g.save()
   const tint=g.createRadialGradient(x,y,0,x,y,Math.hypot(W,H)*.68)
   tint.addColorStop(0,'rgba(155,0,26,0)')
   tint.addColorStop(1,'rgba(155,0,26,'+(.12+.21*pulse)+')')
   g.fillStyle=tint;g.fillRect(0,0,W,H)
   // Pixel rings spread from the tip of the proboscis.
   for(let j=0;j<2;j++){
    const phase=(age*1.43+j*.5)%1
    g.globalAlpha=.82*(1-phase)
    g.fillStyle=j?'#ff6360':'#a60024'
    const radius=6+phase*w*.19
    for(let i=0;i<60;i++){
     g.fillRect(x+3*Math.round(Math.cos(i*Math.PI/30)*radius/3)-2,y+3*Math.round(Math.sin(i*Math.PI/30)*radius/3)-2,4,4)
    }
   }
   g.restore()
  }
  g.save()
  g.translate(x,y)
  if(t-boss.hit<110){g.filter='brightness(2.4)';g.translate(4*Math.sin(t*.15),-4)}
  if(feedingSheet.naturalWidth && boss.zoom>.65){
   const sequence=[2,2,3,3,3,3,3,2]
   const frame=!feeding?0:age<.18?1:age<.48?2:sequence[Math.floor((age-.48)*10)%sequence.length]
   const [sx,sy,sw,sh,ax,ay]=biteFrames[frame]
   g.scale(w/268,w/268)
   g.rotate(.032*pulse)
   g.drawImage(feedingSheet,sx,sy,sw,sh,-ax,-ay,sw,sh)
  }else if(king.naturalWidth){
   g.drawImage(king,0,-179*w/260,w,h)
  }else sprite(0,w/2,-h/2,w,h)
  g.restore()
  const step=Math.max(4,Math.min(15,Math.floor((W-48)/20)))
  const left=Math.floor(W/2)-10*step,top=H<450?46:60
  g.fillStyle='#121116';g.fillRect(left-4,top-4,step*20+7,20)
  for(let i=0;i<20;i++){
   g.fillStyle=i<boss.hp?(t-boss.hit<90?'white':'#ff3935'):'#413438'
   g.fillRect(left+i*step,top,step-1,12)
   if(i<boss.hp){g.fillStyle='#ffac79';g.fillRect(left+i*step,top,step-1,3)}
  }
 }
 function updateBoss(dt){
  played=Math.round((played+dt)*1e6)/1e6
  if(!boss?.hp&&played>=nextBoss){
   boss={hp:20,hit:-500,nextSpray:0,born:played,zoom:0,latched:false,contact:0}
   lastBossHit=played
  }
  if(!boss?.hp)return
  if(!boss.latched&&played-lastBossHit>=idleDelay)boss.latched=true
  if(hunt?.contact&&hunt.elapsed<impact+120)return
  const prevZoom=boss.zoom
  boss.zoom=boss.latched?Math.min(1,prevZoom+dt/.53):Math.max(0,prevZoom-dt/.29)
  if(prevZoom<1&&boss.zoom===1)boss.contact=played

  const u=played-boss.born,z=boss.zoom,b=z*z*(3-2*z)
  const w=bossWidth()
  const tipX=W*.5-w*.39,tipY=H*.5+w*.36
  boss.x=W*(.5+.26*Math.sin(u*1.04))*(1-b)+(tipX+w/2)*b
  boss.y=(H*(.51+.15*Math.sin(u*1.64))+6*Math.sin(u*11))*(1-b)+(tipY-w*95/260)*b
 }
 function sprite(i,x,y,w,h,angle=0){
  const img=pics[i];if(!img.naturalWidth)return
  g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle)
  g.drawImage(img,-w/2,-h/2,w,h);g.restore()
 }
 function attack(p,t){
  if(p.kind===5){
   const u=(t-p.start)/420
   if(u>=1)return false
   sprite(9,p.x,p.y,120+u*95,120+u*95)
   return true
  }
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
   if(u===1||f.until){p.bite=t;if(f===boss)damage(t);else kill(f,t,3)}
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
  const elapsed=last&&!document.hidden?(t-last)/1000:0
  const dt=Math.min(.04,elapsed);last=t
  updateBoss(elapsed)
  g.clearRect(0,0,W,H);track(t)
  if(held&&tool===1)fire(t)
  if(hunt)advanceHunt(dt,t)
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
  drawBoss(t)
  if(hunt){chameleons();fx=fx.filter(p=>attack(p,t));raf=requestAnimationFrame(frame);return}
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
 const hide=()=>{last=0;if(document.hidden)stopCam()}
 document.addEventListener('visibilitychange',hide)
 endGame=()=>{closed=true;cancelAnimationFrame(raf);observer.disconnect();stopCam();window.removeEventListener('keydown',keyboard,true);document.removeEventListener('visibilitychange',hide);endGame=()=>{}}
}
