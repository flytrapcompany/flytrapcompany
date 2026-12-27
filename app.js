const $=q=>document.querySelector(q),main=$('main'),modal=$('dialog')
const products=[
['VENUS FLYTRAP PLUSH',48000,'파리지옥 봉제 인형','FLYTRAP COMPANY의 심볼을 모티브로 제작한 파리지옥 봉제 인형',['부드러운 촉감의 퍼 원단','입체적인 이빨과 잎사귀 디테일','브랜드 로고가 인쇄된 라벨 부착'],'입 주변의 봉제선|뒷모습|케어 라벨|정면'],
['FLY SWATTER',16000,'파리채','FLYTRAP COMPANY의 시그니처 로고가 적용된 파리채',['전면 로고 양각 디테일','격자형 헤드 디자인','미끄럼 방지를 위한 리브드 핸들','벽걸이용 고리 디테일','라임 그린, 레드 2가지 컬러'],'라임 양각 로고|손잡이|교차한 파리채|레드 그물망'],
['FLY REPELLENT COILS',12000,'파리 퇴치향','FLYTRAP COMPANY의 시그니처 그래픽이 적용된 파리 퇴치향',['나선형 코일 디자인','아웃도어 프레시 향','메탈 향 받침대 포함','10개입 구성'],'연기|나선형 코일|개봉한 상자와 세로로 담긴 코일'],
['FLYING INSECT KILLER',24000,'에어로졸 살충제','FLYTRAP COMPANY의 시그니처 그래픽이 적용된 에어로졸 살충제',['스프레이 타입의 분사 노즐','아웃도어 프레시 향','567g × 2개입 구성'],'분사구|라벨|포장|뚜껑 윗면']
]
// Keep existing image, cart and deep-link IDs stable.
const catalog=[2,3,0,1],number=i=>String(catalog.indexOf(i)+1).padStart(2,'0')
const money=v=>'₩'+v.toLocaleString('ko-KR'),code=i=>'DROP #0'+number(i)
let cart=[0,0,0,0],qty=1,active=-1,slide=0
try{const saved=JSON.parse(localStorage.getItem('ftBag')||'[0,0,0,0]');if(Array.isArray(saved)&&saved.length===4&&saved.every(n=>Number.isInteger(n)&&n>=0))cart=saved}catch{}
function count(){ $('#bag span').textContent='BAG ('+cart.reduce((a,b)=>a+b,0)+')';try{localStorage.ftBag=JSON.stringify(cart)}catch{} }
count()
function clock(){$('time').textContent=city+' '+new Date().toLocaleTimeString('en-GB',{timeZone:zone})}
clock();setInterval(clock,1000)
$('.belt').innerHTML='<span>PEST CONTROL SERVICE <img src="control.webp" alt=""></span>'.repeat(24)
function layout(list){main.classList.toggle('list',list);document.querySelectorAll('body>.bar button').forEach((b,i)=>b.setAttribute('aria-pressed',+list===i))}
main.innerHTML=catalog.map(i=>{const [name,price]=products[i];return `<article><a href="#drop${4-i}"><div class="mono">${code(i)}</div><div class="photo i${i}"><img src="${i}.webp" alt="${products[i][2]}"><img src="d${i*5}.webp" alt=""></div><strong>${name}</strong><small>${money(price)}</small></a><button aria-label="${name} 바로 담기" onclick="add(${i},1)">+</button></article>`}).join('')
function add(i,n){cart[i]+=n;count();location.hash='bag'}
function step(i,n){return `<div class="step"><button aria-label="수량 줄이기" onclick="change(${i},-1)">−</button><span>${n}</span><button aria-label="수량 늘리기" onclick="change(${i},1)">+</button></div>`}
function change(i,d){if(i<0){qty=Math.max(1,qty+d);$('#quantity').innerHTML=step(-1,qty);$('#total').textContent=money(products[active][1]*qty)}else{cart[i]+=d;count();route()}}
function show(title,html,cls=''){modal.className=cls;if(title.startsWith("SHOPPING "))title='<span class="shopping-title">'+title.replace("PPI","P<span>P</span><i>I</i>").replace("GUIDE","GU<i>I</i>DE")+"</span>";modal.innerHTML=`<div class="bar">${title}<button aria-label="닫기" onclick="closePanel()">×</button></div>`+html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function closePanel(){modal.querySelector(".film video")?.pause();endGame();markNav("");try{history.replaceState(null,'',location.pathname+location.search)}catch{};modal.close();active=-1}
modal.oncancel=e=>{e.preventDefault();closePanel()}
modal.onclick=e=>{if(e.target===modal)closePanel()}
function select(j){const thumbs=document.querySelectorAll('.thumbs button');slide=(j+thumbs.length)%thumbs.length;thumbs.forEach((t,k)=>t.classList.toggle('sel',slide===k));$('.hero').src=thumbs[slide].firstChild.src;$('.hero').alt=thumbs[slide].firstChild.alt}
document.onkeydown=e=>{if(active>=0&&['ArrowLeft','ArrowRight'].includes(e.key))select(slide+(e.key==='ArrowRight'?1:-1))}
function route(){
modal.querySelector(".film video")?.pause()
endGame()
active=-1
let key=location.hash.slice(1)
markNav(key);if(key==="game"){startGame();return}
if(/^drop[1-4]$/.test(key)){
let i=active=4-Number(key.at(-1));qty=1
let [name,price,korean,story,spec,labels]=products[i]
if(translation)[story,spec]=translation.products[i]
show(code(i),`<div class="detail"><div class="gallery"><button style="width:100%" aria-label="다음 사진" onclick="select(slide+1)"><img class="hero"></button><div class="thumbs">${[korean,...labels.split('|')].map((label,j)=>`<button onclick="select(${j})"><img alt="${label}" src="${j?'d'+(5*i+j-1):i}.webp"></button>`).join('')}</div></div><div class="info"><section class="copy"><h1>${number(i)}. ${name}</h1><p>${story}</p><p>${spec.join("<br>")}</p></section><div class="purchase"><div class="row"><div id="quantity">${step(-1,1)}</div><b id="total">${money(price)}</b></div><button class="cta" onclick="add(${i},qty)">ADD TO BAG</button></div></div></div>`)
select(0);let x;$('.hero').ontouchstart=e=>x=e.touches[0].clientX;$('.hero').ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>40){e.preventDefault();select(slide-Math.sign(dx))}}
}else if(key==='about'){
show('ABOUT',`<div class="detail about"><div class="film"><video hidden controls playsinline preload="none" aria-label="FLYTRAP COMPANY 브랜드 영상" src="flytrap-film.mp4"></video><button class="play-film" aria-label="브랜드 영상 재생"><img src="team.webp" alt="방호복 차림의 플라이트랩 컴퍼니 팀"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="29" fill="var(--lime)" stroke="currentColor" stroke-width="1.5"/><path d="M24 18L43 30 24 42Z" fill="currentColor"/></svg></button></div><div class="info"><section><h1>VENUS FLYTRAP</h1>${paragraphs('about',["우리는 파리를 잡습니다.","이를 위해 회사를 설립하고, 직원을 채용하고, 유니폼을 제작하고, 연구 시설을 마련했습니다.","파리 한 마리를 잡기 위해 이 모든 과정이 필요했는지는 아직도 내부적으로 논의 중입니다.","다만, 우리는 이 일에 진심입니다."])}</section><button class="cta" onclick="closePanel()">SHOP ALL DROPS</button></div></div>`)
const play=$('.play-film'),film=$('.film video')
play.onclick=()=>{
 play.hidden=true;film.hidden=false
 film.focus({preventScroll:true})
 film.play().catch(()=>{ /* Native play control remains available. */ })
}
film.onended=()=>{film.hidden=true;play.hidden=false}
}else if(key==='guide'){show('SHOPPING GUIDE','<div class="info"><section class="copy guide-copy"><h1>STORE INFO</h1>'+paragraphs('guide',["이 사이트는 거짓입니다."])+'</section></div>','cart')
}else if(key==='bag'||key==='checkout'){
let review=key==='checkout',sum=cart.reduce((v,n,i)=>v+n*products[i][1],0)
show(review?'CHECKOUT':'SHOPPING BAG',`<div class="info">${sum?cart.map((n,i)=>n?`<div class="line row"><img src="${i}.webp" alt=""><b><a href="#drop${4-i}">${products[i][0]}</a><small>${money(products[i][1]*n)}</small></b>${review?'× '+n:step(i,n)}</div>`:'').join('')+`<p class="row"><b>TOTAL</b><b>${money(sum)}</b></p>${review?'<p>'+(translation?.review||'모의 주문입니다. 실제 결제나 배송은 발생하지 않습니다.')+'</p><button onclick="location.hash=&quot;bag&quot;">EDIT BAG</button><button class="cta" onclick="finish()">CONFIRM DEMO ORDER</button>':'<button class="cta" onclick="location.hash=&quot;checkout&quot;">CHECKOUT</button>'}`:'<p>'+(translation?.empty||'장바구니가 비어 있어요.')+'</p>'}<p><button onclick="closePanel()">CONTINUE SHOPPING</button></p></div>`,'cart')
}else closePanel()
}
function finish(){cart.fill(0);count();try{history.replaceState(null,'',location.pathname+location.search)}catch{};show('ORDER COMPLETE','<div class="info"><h1>THANK YOU!</h1><p>'+(translation?.done||'모의 주문을 완료했어요. 실제 결제 내역은 없습니다.')+'</p><button class="cta" onclick="closePanel()">BACK TO SHOP</button></div>','cart')}
window.onhashchange=route;route()
