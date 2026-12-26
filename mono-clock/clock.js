const q=s=>document.querySelector(s), face=q('#face'), box=q('main'), panel=q('dialog'), form=q('form'), f=form.elements, hint=q('#hint')
const fields=[...form.querySelectorAll('input,select')]
try{let saved=JSON.parse(localStorage.monoClockV1);for(let el of fields)if(el.name in saved)el[el.type==='checkbox'?'checked':'value']=saved[el.name];}catch{}
let last='',timer,lock,held=false,waiting=false
function draw(){
 const date=new Date(), parts=[date.getHours(),date.getMinutes(),date.getSeconds()].slice(0,f.sec.checked?3:2).map(n=>String(n).padStart(2,'0'))
 const w=box.clientWidth,h=box.clientHeight,mode=f.mode.value,vert=mode==='auto'?h>w:mode==='vertical'
 let angle=mode==='row'?0:vert===(h>w)?0:mode==='left'?-90:90
 if(vert&&w>h&&screen.orientation?.angle===270)angle=-90
 const time=parts.join(vert?'\n':':'), key=[time,w,h,angle,f.bold.value,f.size.value].join('/')
 if(key===last)return
 last=key
 face.textContent=time
 face.setAttribute('aria-label',parts.join(':')+'、長押しで設定')
 face.style.fontWeight=f.bold.value
 face.style.fontSize='100px'
 const ratio=Math.min((angle?h:w)*.94/face.offsetWidth,(angle?w:h)*.94/face.offsetHeight)
 face.style.fontSize=ratio*f.size.value+'px'
 hint.style.bottom=angle===-90?'auto':'0';hint.style.top=angle===-90?'0':'auto';hint.style.right=angle===90?'auto':'0';hint.style.left=angle===90?'0':'auto';face.style.transform='rotate('+angle+'deg)'
}
async function wake(){
 if(!f.awake.checked||document.hidden){if(lock)await lock.release();q('#notice').textContent='';return}
 if(lock||waiting)return
 waiting=true
 try{const ref=await navigator.wakeLock.request('screen');lock=ref;ref.onrelease=()=>{if(lock===ref)lock=null};q('#notice').textContent='';if(!f.awake.checked)await ref.release()}catch{q('#notice').textContent='現在、自動消灯の防止は利用できません。'}finally{waiting=false}
}
function apply(){
 try{localStorage.monoClockV1=JSON.stringify(Object.fromEntries(fields.map(el=>[el.name,el.type==='checkbox'?el.checked:el.value])))}catch{}
 document.body.classList.toggle('light',f.white.checked)
 q('[name="theme-color"]').content=f.white.checked?'#ffffff':'#000000'
 q('output').value=f.size.value+'%'
 draw();wake()
}
function openPanel(){;panel.showModal()}
face.onpointerdown=e=>{held=false;clearTimeout(timer);timer=setTimeout(()=>{held=true;openPanel()},500)}
for(const event of ['pointerup','pointercancel','pointerleave'])face.addEventListener(event,()=>clearTimeout(timer))
face.oncontextmenu=e=>e.preventDefault()
face.onclick=e=>{if(!e.detail)return openPanel();if(f.invert.checked&&!held&&!panel.open){f.white.checked=!f.white.checked;apply()}}
hint.onclick=openPanel

q('#done').onclick=()=>panel.close()
q('#reset').onclick=()=>{form.reset();apply()}
form.oninput=apply
document.onvisibilitychange=apply
window.onpageshow=apply
new ResizeObserver(draw).observe(box)
function tick(){draw();setTimeout(tick,1010-Date.now()%1000)}
apply();tick()

if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{})
