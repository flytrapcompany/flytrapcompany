;(()=>{
 const root=document.documentElement, logo=document.querySelector('.brand')
 const key='flytrap.entered'
 if(location.hash || !CSS.supports('scale','2'))return
 try {if(sessionStorage.getItem(key))return} catch {}
 const panels=document.querySelectorAll('header,.strip,body>.bar,main,footer')
 root.classList.add('intro')
 panels.forEach(p=>p.inert=true)
 logo.setAttribute('aria-label','Enter Flytrap Company')
 logo.setAttribute('role','button')
 function center(){
   logo.style.translate=logo.style.scale=''
   const r=logo.getBoundingClientRect()
   logo.style.translate=(innerWidth/2-r.x-r.width/2)+'px '+(innerHeight/2-r.y-r.height/2)+'px'
   logo.style.scale=Math.min(innerWidth*.78/r.width,innerHeight*.65/r.height)
 }
 scrollTo(0,0)
 center()
 addEventListener('resize',center)
 let started=false
 function enter(e){
   if(e.type==='click')e.preventDefault()
   if(started)return
   started=true
   removeEventListener('resize',center)
   try{sessionStorage.setItem(key,'1')}catch{}
   const instant=location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches
   if(!instant)root.classList.add('entering')
   logo.style.translate=logo.style.scale=''
   dispatchEvent(new Event('flytrap-enter'))
   if(!instant)setTimeout(()=>root.classList.add('reveal'),850)
   setTimeout(()=>{
     root.classList.remove('intro','entering','reveal')
     panels.forEach(p=>p.inert=false)
     logo.setAttribute('aria-label','Flytrap Company Home')
     logo.removeAttribute('role')
     logo.removeEventListener('click',enter)
     logo.removeEventListener('keydown',space)
     removeEventListener('hashchange',enter)
   },instant?0:1450)
 }
 function space(e){if(e.key===' '){e.preventDefault();enter(e)}}
 logo.addEventListener('keydown',space)
 logo.addEventListener('click',enter)
 addEventListener('hashchange',enter)
})()
