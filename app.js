const $=id=>document.getElementById(id), ids='panel veil drawer list heading reader home saved beginText art stage blur words chapter tag seek count prev nextBtn large num'.split(' '),ui=Object.fromEntries(ids.map(id=>[id,$(id)]))
const gallery=[...new Set(pages.map(p=>p[1]))],src=i=>'cg'+(1+Math.floor(gallery.indexOf(i)/83))+'/'+i+'.webp'
let warm, timer
function prepare(url){
 if(navigator.connection?.saveData || warm?.getAttribute('src')===url)return
 clearTimeout(timer)
 timer=setTimeout(()=>{
  warm=new Image();warm.fetchPriority='low';warm.decoding='async';warm.src=url
  warm.decode?.().catch(()=>{})
 },150)
}
function paint(el,path){
 if(el.dataset.want===path)return
 el.dataset.want=path
 const im=new Image()
 im.decoding='async';im.fetchPriority='high'
 im.onload=async()=>{
  try{await im.decode()}catch{}
  if(el.dataset.want!==path)return
  el.src=path
  if(el===ui.art)ui.blur.style.backgroundImage='url('+path+')'
 }
 im.onerror=()=>{if(el.dataset.want===path){el.dataset.want='';el.src=path}}
 im.src=path
}
let idx=0,g=0,sz=0,resume=false
try{let s=localStorage.getItem('zq-progress');resume=s!==null;idx=Math.min(+s||0,pages.length-1);sz=Number(localStorage.getItem('zq-font'))||0}catch{}
function cover(){
 ui.reader.hidden=ui.panel.hidden=ui.veil.hidden=true;ui.home.hidden=false
 ui.saved.hidden=!resume;ui.beginText.textContent=resume?'继续阅读':'开始阅读'
 ui.saved.textContent=chapters[pages[idx][0]][0]+'  ·  第 '+(idx+1)+' 页'
}
cover()
window.addEventListener('load',()=>{if(ui.home.hidden||!ui.reader.hidden||!ui.panel.hidden)return;prepare(src(pages[idx][1]))})
$('begin').onclick=()=>read(idx)
$('fullBtn').hidden=!document.fullscreenEnabled
$('fullBtn').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
ui.seek.max=pages.length-1
ui.seek.oninput=()=>read(+ui.seek.value)
function font(change=true){if(change)sz=(sz+1)%3;document.body.style.setProperty('--size',['','clamp(20px,2vw,24px)','16px'][sz]);try{localStorage.setItem('zq-font',sz)}catch{}}
font(false)
function clean(){ui.reader.classList.toggle('clean')}
function read(n){
 if(n<0||n>=pages.length)return
 idx=n;resume=true;ui.panel.hidden=ui.home.hidden=true;ui.reader.hidden=false;ui.reader.classList.remove('clean')
 const [c,i,t]=pages[n], [no,title]=chapters[c][0].split(' '),path=src(i)
 ui.chapter.innerHTML='<span>'+no+'</span>'+title
 $('duo').hidden=!/[“”]/.test(t);ui.tag.textContent=$('duo').hidden?'知浅向野':'沈知浅  ·  傅与野'
 ui.words.textContent=t;ui.words.scrollTop=0
 ui.words.classList.remove('flip');void ui.words.offsetWidth;ui.words.classList.add('flip')
 ui.seek.value=n;ui.count.textContent=(n+1)+' / '+pages.length;ui.prev.disabled=n===0
 ui.nextBtn.firstChild.data=n===pages.length-1?'终章':'下页'
 if(ui.art.dataset.want!==path){
 paint(ui.art,path);ui.art.alt=title+' · '+(gallery.indexOf(i)+1)
 }
 let j=n+1;while(j<pages.length&&pages[j][1]===i)j++
 if(j<pages.length)prepare(src(pages[j][1]))
 try{localStorage.setItem('zq-progress',n)}catch{}
}
function step(dir){
 if(!ui.veil.hidden)return show(g+dir)
 if(!ui.panel.hidden||ui.reader.hidden)return
 if(ui.reader.classList.contains('clean'))return clean()
 if(dir>0&&ui.words.scrollTop+ui.words.clientHeight<ui.words.scrollHeight-2){ui.words.scrollBy(0,ui.words.clientHeight*.8);return}
 if(dir>0&&idx===pages.length-1){
 ui.heading.textContent='全书完';ui.drawer.classList.remove('wide');ui.list.innerHTML='<div id="end"><p>知浅向野</p><button onclick="read(0)">从头阅读</button><button onclick="menu(true)">回顾画廊</button><button onclick="cover()">返回封面</button></div>';ui.panel.hidden=false;return
 }
 read(idx+dir)
}
let touch=null,lastSwipe=0
ui.reader.addEventListener('touchcancel',()=>touch=null,{passive:true})
ui.reader.addEventListener('touchstart',e=>{touch=e.touches.length!==1||e.target.closest('nav,header')?null:e.touches[0]},{passive:true})
ui.reader.addEventListener('touchend',e=>{if(!touch)return;let f=e.changedTouches[0],dx=f.clientX-touch.clientX,dy=f.clientY-touch.clientY;if(Math.abs(dx)>48&&Math.abs(dx)>2*Math.abs(dy)){lastSwipe=Date.now();step(dx<0?1:-1)}touch=null},{passive:true})
ui.reader.onclick=e=>{if(e.target.closest('nav,header')||Date.now()-lastSwipe<400)return;step(e.clientX<innerWidth*.22?-1:1)}
function menu(grid=false){
 ui.drawer.classList.toggle('wide',grid);ui.heading.textContent=grid?'画廊 · '+gallery.length:'章节目录'
 const seen=new Set()
 ui.list.innerHTML=chapters.map(([ch,n],c)=>{
 let images=pages.slice(n,chapters[c+1]?.[1]??pages.length).map(p=>p[1]).filter(i=>!seen.has(i)&&seen.add(i))
 return grid?'<h3>'+ch+'</h3><div class="grid">'+images.map((i,j)=>'<button onclick="show('+gallery.indexOf(i)+')"><img loading="lazy" decoding="async" style="object-position:50% '+(100*j/Math.max(1,images.length-1))+'%" src="thumb/'+c+'.webp" alt="'+ch+' 插画"></button>').join('')+'</div>':
 '<button class="item" onclick="read('+n+')"><small>'+String(c+1).padStart(2,'0')+'</small><img loading="lazy" decoding="async" src="'+src(images[0])+'" alt="">'+ch.split(' ')[1]+(resume&&c===pages[idx][0]?'<em>在读</em>':'')+'</button>'
 }).join('')
 ui.panel.hidden=false;ui.drawer.scrollTop=0
}
ui.panel.onclick=e=>{if(e.target===ui.panel)ui.panel.hidden=true}
function show(k){g=(k+gallery.length)%gallery.length;paint(ui.large,src(gallery[g]));prepare(src(gallery[(g+1)%gallery.length]));ui.num.textContent=(g+1)+' / '+gallery.length;ui.veil.hidden=false}
ui.large.onclick=()=>show(g+1)
document.onkeydown=e=>{
 if(e.key==='Escape'){if(!ui.veil.hidden)ui.veil.hidden=true;else if(!ui.panel.hidden)ui.panel.hidden=true;else if(ui.reader.classList.contains('clean'))clean();else cover();return}
 if(e.target.matches('input')||e.target.closest('button')&&[' ','Enter'].includes(e.key))return
 if(['ArrowRight',' ','Enter','ArrowLeft'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
}
ui.seek.addEventListener('change',()=>ui.seek.blur())
if(location.hash==='#gallery')menu(true)
