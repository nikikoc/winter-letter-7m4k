// Здесь можно заменить все личные детали.
const data = {
  name:'Юлия,',
  letter:[
    'Я думал о том, что ты сказала. Я и правда давно не звал тебя на свидание. Прости, что так редко радовал тебя сюрпризами.',
    'Ты мне очень дорога. Хочу чаще делать для тебя что-то приятное просто так.',
    'Я придумал, как нам провести вечер вдвоём. С чего начнём — пока секрет.'
  ],
  date:'2027-01-10T15:00',
  place:'Я заеду за тобой',
  clue:'Знаешь тех пингвинов, за которых держатся на льду? Можно ты побудешь моим? Обещаю, если упаду, руку отпущу. Наверное.',
  plan:'Сначала поедем на каток, потом поужинаем в ресторане, а в конце вечера прогуляемся по вечернему городу.',
  telegram:'nikikoc', // без @
  music:'', // assets/music/song.mp3

  yes:['Тогда до встречи ❤️','','В три жду тебя. Твой пингвин 🐧'],
  later:['Конечно, давай ♡','Я подожду. Главное, что мы пойдём вместе.','Я за, только давай в другой день ❤️']
}
const $=id=>document.getElementById(id)
const put=(id,t)=>$(id).textContent=t
const screens=[...document.querySelectorAll('section')]
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let page=0,delay
const dots=screens.map(()=>document.querySelector('footer').appendChild(document.createElement('i')))
function show(n){
  clearTimeout(delay)
  document.querySelectorAll('b').forEach(el=>el.remove())
  page=n
  screens.forEach((s,i)=>{
    s.hidden=i!==n
    dots[i].classList.toggle('active',i===n)
  })
  $('back').style.visibility=n?'visible':'hidden'
  screens[0].classList.remove('open')
  if(n===1)letter()
  if(n===2)turnTicket(false)
  screens[n].tabIndex=-1
  screens[n].focus({preventScroll:true})
  window.scrollTo(0,0)
}
$('cover').onclick=()=>{
  if(screens[0].classList.contains('open'))return
  screens[0].classList.add('open')
  delay=setTimeout(()=>show(1),reduced?0:1450)
}
$('back').onclick=()=>show(Math.max(0,page-1))
$('again').onclick=()=>{show(0)}
put('name',data.name)
function letter(all=reduced){
  clearTimeout(delay)
  const a=document.querySelector('article')
  a.replaceChildren()
  let i=0
  function line(){
    const p=a.appendChild(document.createElement('p'))
    p.textContent=data.letter[i++]
    if(!all)p.style.animation='appear .7s both'
    const done=i===data.letter.length
    $('skip').hidden=done
    $('next').hidden=!done
    if(!done)all?line():delay=setTimeout(line,1400)
  }
  line()
}
$('skip').onclick=()=>letter(true)
$('next').onclick=()=>show(2)
function turnTicket(flipped){
  $('ticket').setAttribute('aria-pressed',String(flipped))
  $('ticket').firstElementChild.setAttribute('aria-hidden',String(flipped))
  $('ticket').lastElementChild.setAttribute('aria-hidden',String(!flipped))
  put('turn',flipped?'Нажми ещё раз, чтобы перевернуть билет':'Нажми на билет, чтобы узнать подсказку')
}
put('clue',data.clue)
$('ticket').onclick=()=>turnTicket($('ticket').getAttribute('aria-pressed')!=='true')
$('invite').onclick=()=>show(3)
put('place',data.place)
put('plan',data.plan)
const date=new Date(data.date+'+03:00')
if(Number.isFinite(+date)){
  put('when',date.toLocaleString('ru-RU',{timeZone:'Europe/Minsk',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}))
  put('stamp',date.toLocaleString('ru-RU',{timeZone:'Europe/Minsk',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}))
  function tick(){
    const s=Math.floor((date-Date.now())/1000)
    put('timer',s<=0?'Время встречи настало':Math.floor(s/86400)+' д '+[Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':'))
  }
  tick()
  setInterval(tick,1000)
}else put('when','В 15:00')
for(const key of ['yes','later'])$(key).onclick=()=>{
  const [title,end,msg]=data[key]
  put('title',title)
  put('ending',end)
  $('ending').hidden=!end
  $('choice').hidden=key==='yes'
  const day=$('day')
  day.min=new Date(Date.now()+10800000).toISOString().slice(0,10)
  day.value=''
  $('tg').hidden=!data.telegram
  day.oninput=()=>{
    const invalid=!day.validity.valid || day.value===data.date.slice(0,10)
    $('copy').disabled=invalid
    $('tg').hidden=invalid||!data.telegram
    const reply=day.value?'Давай встретимся '+day.valueAsDate.toLocaleDateString('ru-RU',{timeZone:'UTC',day:'numeric',month:'long'})+'? ♡':msg
    document.querySelector('blockquote').textContent=invalid?'Выбери другой день, который ещё не прошёл.':reply
    $('tg').href='https://t.me/'+data.telegram+'?text='+encodeURIComponent(reply)
    put('status',invalid?'':'Нажми «Отправить» в Telegram ♡')
  }
  day.oninput()
  show(4)
  if(key==='yes'&&!reduced)for(let i=0;i<26;i++){
    const el=document.body.appendChild(document.createElement('b'))
    el.textContent=i%2?'♥':'✦'
    el.style.left=Math.random()*92+'%'
    el.style.animationDelay=Math.random()+'s'
    el.onanimationend=()=>el.remove()
  }
}
$('copy').onclick=async()=>{
  const q=document.querySelector('blockquote')
  try{
    await navigator.clipboard.writeText(q.textContent)
    put('status','Скопировано. Вставь ответ в чат и отправь.')
  }catch{
    getSelection().selectAllChildren(q)
    put('status','Скопируй выделенный текст и отправь его в чат.')
  }
}
if(data.music){
  const audio=new Audio(data.music)
  audio.loop=true
  $('sound').hidden=false
  audio.onerror=()=>$('sound').hidden=true
  $('sound').onclick=async()=>{
    try{
      if(audio.paused)await audio.play()
      else audio.pause()
      put('sound',audio.paused?'♫ Музыка':'♫ Выключить')
    }catch{put('sound','Звук недоступен')}
  }
}
show(0)


