function insect(size,i){return `<svg width="${size}" height="${size}" viewBox="-50 -50 100 100" aria-hidden="true">
   <defs><radialGradient id="shell${i}" cx=".33" cy=".25"><stop stop-color="#706d60"/><stop offset=".33" stop-color="#303633"/><stop offset=".78" stop-color="#171413"/><stop offset="1" stop-color="#080607"/></radialGradient></defs>
   ${[1,-1].map(d=>`<path transform="scale(${d} 1)" d="M6 -10L19 -18L18 -30L25 -37 M10 -3L26 -5L34 6L43 9 M9 5L22 14L25 30L34 39" fill="none" stroke="#201b17" stroke-width="2.3"/>`).join('')}
   <g fill="url(#shell${i})"><ellipse cy="18" rx="13" ry="20"/><ellipse cy="-5" rx="15" ry="17"/><ellipse cy="-26" rx="12" ry="9"/></g>
   <path d="M-11 16Q0 22 11 16 M-10 24Q0 30 10 24 M-4 -18V4 M3 -18V4" stroke="#0c0908" stroke-width="2.5" fill="none"/>
   ${[1,-1].map(d=>`<g transform="scale(${d} 1)"><ellipse cx="8" cy="-26" rx="6" ry="8" fill="#661d13" stroke="#21100a" stroke-width="2"/><circle cx="7" cy="-30" r="1.5" fill="#e49772"/>
   <g transform="translate(9 -6)"><g class="wing" style="animation-duration:${54+i*3}ms" fill="none" stroke="#4a403790" stroke-width="1.4"><path d="M0 0Q14 -2 36 22C49 40 21 46 0 0" fill="#d5cbb965"/><path d="M1 0L31 22L35 36M7 9L31 22L36 22"/></g></g></g>`).join('')}
  </svg>`}
(()=>{
 // Sample the red DOUBLE TAP from the catalog, with the net centered on the hotspot.
 const root=document.documentElement
 const photo=new Image()
 photo.onload=()=>{
  const cut=document.createElement('canvas'), ctx=cut.getContext('2d')
  cut.width=378;cut.height=1190
  ctx.drawImage(photo,1037,180,378,1190,0,0,378,1190)
  const pixels=ctx.getImageData(0,0,378,1190), p=pixels.data
  for(let i=0;i<p.length;i+=4) p[i+3]=(p[i]-Math.max(p[i+1],p[i+2])-12)*2.9
  ctx.putImageData(pixels,0,0)
  function cursor(angle,length){
   const c=document.createElement('canvas'), g=c.getContext('2d')
   c.width=76;c.height=84
   g.translate(18,18);g.rotate(angle)
   g.imageSmoothingQuality='high'
   g.drawImage(cut,-12,-12,24,length)
   return 'url('+c.toDataURL()+') 18 18, auto'
  }
  const idle=cursor(-.43,75), hit=cursor(-.98,64)
  const set=v=>root.style.setProperty('--bat',v)
  set(idle);root.classList.add('armed')
  let timer
  addEventListener('pointerdown',e=>{
   if(e.pointerType!=='mouse'||e.button)return
   set(hit);clearTimeout(timer);timer=setTimeout(()=>set(idle),108)
  },true)
 }
 photo.src='1.webp'
 const rand=(a,b)=>a+Math.random()*(b-a)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const swarm=new Set()
 function spawn(i,enter=false){
  const b=document.createElement('button')
  b.className='housefly'
  b.setAttribute('aria-label','파리 잡기 '+(i+1))
  const size=rand(26,40)
  b.innerHTML=insect(size,i)
  document.body.append(b)
  const f={b,x:rand(25,innerWidth-25),y:rand(25,innerHeight-25),angle:rand(0,6.28),speed:110,next:0}
  if(enter){
   const left=Math.random()<.5
   f.x=left?24:innerWidth-24
   f.angle=(left?0:Math.PI)+rand(-.65,.65)
   b.style.transform="translate("+(f.x-23)+"px,"+(f.y-23)+"px)"
  }
  swarm.add(f)
  function swat(e){
   if(e.button>0||!swarm.delete(f))return
   b.style.transform=b.style.transform.split(' rotate')[0];b.classList.add('down')
   b.tabIndex=-1
   b.style.pointerEvents='none'
   setTimeout(()=>b.remove(),reduced.matches?0:535)
   setTimeout(()=>spawn(i,true),rand(1200,2600))
  }
  b.onpointerdown=e=>{if(e.button===0)b.setPointerCapture(e.pointerId);swat(e)}
  b.onclick=swat
 }
 const limit=10
 const intro=root.classList.contains('intro')
 const initial=innerWidth<650?3:intro?4:5
 for(let i=0;i<initial;i++){
  spawn(i)
  if(intro){
   const f=[...swarm][i]
   f.b.inert=true
   f.x=innerWidth*(i%2?.73:.27)
   f.y=innerHeight*(i<2?.32:.68)
  }
 }
 function populate(){
  for(let i=initial;i<limit;i++)setTimeout(()=>spawn(i,true),(i-initial+1)*700)
 }
 if(intro)addEventListener('flytrap-enter',()=>{
  for(const f of swarm){
   f.b.inert=false
   f.angle=Math.atan2(f.y-innerHeight/2,f.x-innerWidth/2)
   f.next=performance.now()+380
   f.turn=0
   f.speed=f.target=innerWidth<650?440:820
  }
  populate()
 },{once:true})
 else populate()
 let last=0
 function frame(t){
  const dt=Math.min(.04,(t-last)/1000)
  last=t
  if(!document.querySelector('dialog[open]'))for(const f of swarm){
   if(!reduced.matches&&document.activeElement!==f.b){
    if(t>f.next){
     f.next=t+rand(240,900);f.turn=rand(-3,3);f.target=rand(82,innerWidth<650?215:345)
    }
    f.speed+=(f.target-f.speed)*dt*6
    f.angle+=(f.turn+1.4*Math.sin(t*.012+f.next))*dt
    f.x+=Math.cos(f.angle)*f.speed*dt
    f.y+=Math.sin(f.angle)*f.speed*dt
    if(f.x<24||f.x>innerWidth-24){f.angle=Math.PI-f.angle;f.turn=0}
    if(f.y<24||f.y>innerHeight-24){f.angle=-f.angle;f.turn=0}
   }
   f.x=Math.max(24,Math.min(innerWidth-24,f.x));f.y=Math.max(24,Math.min(innerHeight-24,f.y))
   f.b.style.transform='translate3d('+(f.x-23)+'px,'+(f.y-23)+'px,0) rotate('+(f.angle+Math.PI/2)+'rad)'
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
})()
