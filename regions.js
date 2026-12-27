const editions = {
 all:['ko','SEOUL, KR','Asia/Seoul'],
 kr:['ko','SEOUL, KR','Asia/Seoul'],
 jp:['ja','TOKYO, JP','Asia/Tokyo'],
 us:['en','NEW YORK, US','America/New_York']
}
const selector=document.querySelector('.region select')
const regionURL=new URL(location.href)
let region=regionURL.searchParams.get('region')
if(!Object.prototype.hasOwnProperty.call(editions,region)){
 try{region=localStorage.ftRegion}catch{}
}
if(!Object.prototype.hasOwnProperty.call(editions,region))region='all'
const [language,city,zone]=editions[region]
document.documentElement.dataset.region=region
document.documentElement.lang=language
selector.value=region
document.querySelector('#edition').textContent=selector.selectedOptions[0]?.textContent || 'ALL'
selector.onchange=()=>{
 try{localStorage.ftRegion=selector.value}catch{}
 const url=new URL(location.href)
 url.searchParams.set('region',selector.value)
 location.replace(url.href)
}
const descriptions={
 en:{
  products:[
   ['A Venus flytrap plush inspired by the FLYTRAP COMPANY emblem.',['Soft plush fabric','Sculpted teeth and leaves','Fabric tag printed with the brand logo']],
   ['A fly swatter featuring the signature FLYTRAP COMPANY logo.',['Raised logo on the front','Grid-patterned head','Ribbed handle for a secure grip','Hanging loop','Two colors: lime green and red']],
   ['Fly repellent coils featuring the signature FLYTRAP COMPANY graphic.',['Spiral coil design','Outdoor Fresh scent','Metal coil stand included','10 coils per pack']],
   ['An aerosol insecticide featuring the signature FLYTRAP COMPANY graphic.',['Spray nozzle','Outdoor Fresh scent','Two 567 g cans']]
  ],
  about:['We catch flies.','To do that, we started a company, hired staff, designed uniforms and built a research facility.','Whether it takes all that to catch a single fly is still a matter of internal debate.','One thing is certain. We take it very seriously.'],
  guide:['This website is a lie.'],
  empty:'Your bag is empty.',review:'This is a simulated order. No payment or shipment will be made.',done:'Your simulated order is complete. No payment was taken.'
 },
 ja:{
  products:[
   ['FLYTRAP COMPANYのシンボルをモチーフにしたハエトリグサのぬいぐるみ',['やわらかな手触りのファー生地','立体的に仕上げた歯と葉','ブランドロゴをプリントしたタグ付き']],
   ['FLYTRAP COMPANYのシグネチャーロゴをあしらったハエたたき',['表面に浮き彫りのロゴ','格子状のヘッド','滑りにくいリブ付きグリップ','壁掛け用ループ付き','ライムグリーンとレッドの2色']],
   ['FLYTRAP COMPANYのシグネチャーグラフィックをあしらったハエよけ線香',['渦巻き型','アウトドアフレッシュの香り','金属製の線香立て付き','10巻入り']],
   ['FLYTRAP COMPANYのシグネチャーグラフィックをあしらったエアゾールタイプの殺虫剤',['スプレー式ノズル','アウトドアフレッシュの香り','567g × 2本入り']]
  ],
  about:['私たちは、ハエを捕まえます。','そのために会社を設立し、社員を採用し、制服を作り、研究施設を整えました。','ハエを一匹捕まえるのに、ここまでする必要があったのか。今も社内で議論が続いています。','ただ、私たちは本気です。'],
  guide:['このサイトは嘘です。'],
  empty:'カートは空です。',review:'模擬注文です。実際の決済や発送は行いません。',done:'模擬注文が完了しました。実際の決済は行われていません。'
 }
}
const translation=descriptions[language]
function paragraphs(section,original){
 return (translation?.[section]||original).map(line=>'<p>'+line+'</p>').join('')
}
