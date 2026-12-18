'use strict';
const paths={
 play:'M6 4l13 8-13 8z',save:'M4 3h13l4 4v14H3V3zm3 0v7h9V3M7 21v-7h10v7',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 bag:'M8 6V3h8v3M5 9q0-3 3-3h8q3 0 3 3v11H5zM5 12h14M10 12v3h4v-3M2 12v6m20-6v6',
 eye:'M2 12Q12-3 22 12 12 27 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 7l-2 7-6 3 2-7z',
 x:'M6 6l12 12M6 18L18 6',pause:'M8 5v14m8-14v14',check:'M4 13l5 5L21 5',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
 gear:'M10 2h4l1 3 2 1 3-1 2 4-3 2v2l3 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 3-2v-2L2 9l2-4 3 1 2-1zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 heart:'M12 21L3 12V6l3-3h4l2 3 2-3h4l3 3v6z',drop:'M12 2Q-4 21 12 21T12 2',bolt:'M14 2L5 14h6l-1 8 9-13h-6z',
 hand:'M5 13V6a1.6 1.6 0 0 1 3 0v5-7a1.6 1.6 0 0 1 3 0v7-8a1.6 1.6 0 0 1 3 0v8-6a1.6 1.6 0 0 1 3 0v9l3-3q3-1 2 2l-5 8H8l-6-8q0-3 3 0z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7v1m0 4v5',
 more:'M3 10V4h6m6 0h6v6M3 14v6h6m6 0h6v-6',
 star:'M12 1L15 9l7 3-7 3-3 8-3-8-7-3 7-3z'
}
function ico(k){return '<svg viewBox="0 0 24 24" fill="'+(['heart','drop','bolt','play'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?4:1.75)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
const btn=(label,fn,cl='soft',icon='')=>'<button class="'+cl+'" onclick="'+fn+'">'+(icon?ico(icon):'')+label+'</button>',roundBtn=(label,fn,k,id='')=>'<button id="'+id+'" class="round" title="'+label+'" aria-label="'+label+'" onclick="'+fn+'">'+ico(k)+'</button>'
function logo(){
 const chars={А:[28,62,54,99,99,99,127,99,99,99,99],Л:[31,63,51,51,51,51,51,51,51,115,99],Х:[99,99,99,54,54,28,54,54,99,99,99],И:[99,99,99,103,103,107,115,115,99,99,99],М:[99,119,119,127,107,107,99,99,99,99,99],К:[99,99,102,108,120,112,120,108,102,99,99]}
 let cv=$('logo');cv.width=169;cv.height=39;let q=cv.getContext('2d')
 for(let [d,col] of [[5,'#4e142c'],[4,'#a23724'],[2,'#d97827'],[0,null]]){
 ;[...'АЛХИМИК'].forEach((ch,j)=>chars[ch].forEach((row,i)=>{for(let k=0;k<7;k++)if(row&(64>>k)){
 let x=j*24+k*3+2,y=i*3+d;q.fillStyle=col||['#fffcd6','#fff4ba','#ffeda3','#ffe296','#ffda7c','#ffd472','#ffca62','#ffc153','#ffb54a','#ffad45','#ff9e38'][i];q.fillRect(x,y,3,3)
 if(!d&&!(chars[ch][i-1]&(64>>k))){q.fillStyle='#fffee2';q.fillRect(x,y,3,1)}
 if(!d&&!(row&(128>>k))){q.fillStyle='#fff4ae';q.fillRect(x,y,1,3)}
 }}))
 }
}
let mode='home',g=null,elapsed=0,lastTime=0,closeAction=null,dialogClick=null,showing=false,lastStats='',toastID,cinemaClick,cinemaTimeout,ready=false,storageOK=true
const prefix='camino-v1:',read=k=>{try{return JSON.parse(localStorage.getItem(prefix+k))}catch{return null}},
write=(k,v)=>{try{localStorage.setItem(prefix+k,JSON.stringify(v));return true}catch{storageOK=false;return false}},
fresh=()=>({version:1,i:0,j:0,x:101,y:220,hp:100,stam:100,water:100,gold:0,items:[],side:{},picked:{},visited:{},choices:[],mount:false,elapsed:0,ends:false,marks:{},stock:[],favor:0}),
prefs=Object.assign({sound:true,scale:1,opa:.9,fast:false,low:false},read('prefs')||{})
function valid(s){return s&&s.version===1&&Number.isInteger(s.i)&&Number.isInteger(s.j)&&story[s.i]?.steps[s.j]&&[s.x,s.y,s.hp,s.stam,s.water,s.gold,s.elapsed,s.favor].every(Number.isFinite)&&[s.side,s.picked,s.visited,s.marks].every(x=>x&&typeof x==='object')&&[s.stock,s.items,s.choices].every(a=>Array.isArray(a)&&a.every(x=>typeof x==='string'&&x.length<600))&&s.items.every(k=>Object.hasOwn(items,k))&&s.stock.every(k=>['Вода','Травы','Лепёшка'].includes(k))}
const esc=s=>String(s).replace(/[&<>"']/g,a=>'&#'+a.charCodeAt(0)+';')
function save(slot='auto'){if(!g)return;g.date=Date.now();if(slot==='auto'){let old=read('auto');if(old&&old.date!==g.date&&(old.i!==g.i||old.j!==g.j||!read('backup')))write('backup',old)}
 if(!write(slot,g))toast('Память браузера недоступна. Экспортируйте прогресс.')}
function updatePrefs(){document.documentElement.style.setProperty('--scale',prefs.scale);document.documentElement.style.setProperty('--opa',prefs.opa);write('prefs',prefs)}
function toast(v){clearTimeout(toastID);$('toast').hidden=false;$('toast').textContent=v;toastID=setTimeout(()=>$('toast').hidden=true,2500)}
const side={
 1:['Отбившаяся овца','Следы ведут от каменной стены. Проведите заблудившуюся овцу обратно к стаду.','route:Следы копыт','Она отозвалась на собственное имя.'],
 2:['Узор на ткани','Восстановите вышитую кайму на образце сукна.','tiles:Кайма','Теперь видно, где начинается узор.'],
 3:['Завтрак в поле','Приготовьте хлеб на углях для пастухов.','order:Хворост,Искра,Угли,Тесто,Хлеб','Зола хрустит на зубах, но никто не жалуется.'],
 5:['Чьи письма?','Разберите письма по одинаковым печатям.','pairs:Письма','Каждый конверт теперь в нужной сумке.'],
 6:['Початки','Помогите торговцу вовремя снять котелок с огня.','timing:Воздушная кукуруза:3','Последнее зерно лопнуло точно вовремя.'],
 7:['Матросский узел','Распутайте снасти у причала.','tiles:Морской узел','Баркас сможет выйти с приливом.'],
 8:['Пропавший колокольчик','Найдите в пыли колокольчик хромой овцы.','dig:Медный звон','Теперь её слышно издали.'],
 9:['Окно во двор','Очистите цветное стекло от пыли.','wipe:Витраж','На полу загорелись синие и красные пятна.'],
 10:['Заказ без слов','Соберите заказ от посетителя по жестам. Сначала вода, затем заварка.','order:Вода,Листья,Мята,Стакан','Человек за соседним столом улыбнулся.'],
 11:['Базарный лабиринт','Помогите носильщику найти короткую дорогу к выходу.','route:Между прилавками','С тяжёлым тюком каждый шаг на счету.'],
 13:['На склоне','Соберите осколки, подберите одинаковые.','pairs:Цветное стекло','Никто больше не порежется на лестнице.'],
 14:['Пыльный поднос','Отполируйте старый поднос из меди.','wipe:Медный поднос','Вмятины остались. Зато в нём отражается небо.'],
 15:['Лишняя пара рук','Примите заказы четырёх путников.','timing:Гости:4','Впервые чай пили стоя. Все скамьи заняты.'],
 16:['Последняя поставка','Соберите орнамент на ставне лавки перед уходом.','tiles:Ставни','Оставил хозяину на память.'],
 17:['Разорванная карта','Состыкуйте дороги на фрагментах карты.','tiles:Карта','Склад стал началом большой дороги.'],
 18:['Забытый бурдюк','Отыщите занесённый песком запас воды.','dig:Кожаная фляга','Вода ещё прохладная.'],
 19:['Круг на ночь','Покажите погонщику, как расположить животных на ночь.','ring:Защита от холода','В центре почти не чувствуется ветер.'],
 20:['Ночной дозор','Запомните сигналы дальних караванов.','stars:Сигналы','Вдали тоже кто-то не спит.'],
 21:['Старый арык','Восстановите канал от колодца к роще.','tiles:Вода в роще','Вода дошла до самых старых пальм.'],
 22:['Кувшины','Верните глиняным сосудам парные крышки.','pairs:Метки гончара','Хозяйки узнали свой узор.'],
 23:['Рассыпанное ожерелье','Найдите бирюзовую бусину в песке.','dig:Бирюза','Её цвет напоминает мне о воде.'],
 24:['Второй огонь','Помогите ученику удержать ровный огонь в печи.','timing:Горн:4','Его руки больше не дрожат.'],
 30:['Сброшенная кожа','Пройдите между скалами к старой змеиной коже.','route:Тропа змеи','Кобра давно ушла. Кожа осталась в камнях.'],
 33:['Вечерний след','Различите возвращение сокола в лучах заката.','catch:Сокол','Крылья почти не шевелятся.'],
 35:['Древнее дно','Отыщите в песке окаменелость.','dig:Каменный лист','Камень хранит след давно ушедшей жизни.'],
 40:['Фонарь странника','Очистите светильник в обители.','wipe:Стекло фонаря','Отблеск стал виден издалека.']
}
const items={Книга:'Подушка пастуха и окно в мир.',Куртка:'Спасает от ночного холода.',Посох:'Верный спутник пастуха.',Клятва:'Отдать десятую часть сокровища гадалке.',Урим:'Белый камень царя. Да.',Туммим:'Чёрный камень царя. Нет.',Пирожок:'Первый пирожок с рынка. Восстанавливает силы.',Чай:'Мята и хрусталь. Утоляет жажду.',Бурнус:'Белая одежда, купленная перед отъездом.',Верблюд:'Ускоряет переходы по пескам.',Лепёшка:'Восстанавливает здоровье и силы.',Советник:'Доверие вождей Эль-Фаюма.',Конь:'Чувствует жизнь среди камней.',Обещание:'Вернуться к Фатиме.',Сердце:'Предупреждает об опасности.',Раковина:'В ней всё ещё слышно море.',Самум:'Память о дне, когда стих ветер.',Диск:'Золото из монастырской кухни.',Слиток:'Четверть золотого диска.',Запас:'Вторая доля оставлена у монаха.',Лопата:'Для старых корней.',Ларец:'Золотые маски, монеты и драгоценные камни.',Вода:'Утоляет жажду.',Травы:'Восстанавливают здоровье.'}
let audio,master,air,note=0,nextNote=0,lastFoot=0
function wake(){
 if(!prefs.sound)return
 try{
 if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=.45;master.connect(audio.destination)
 let buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),arr=buf.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=Math.random()*.6-.3
 let src=audio.createBufferSource(),pass=audio.createBiquadFilter();pass.type='lowpass';pass.frequency.value=490;src.buffer=buf;src.loop=true;air=audio.createGain();air.gain.value=.06;src.connect(pass);pass.connect(air);air.connect(master);src.start()
 }
 if(audio.state!=='running')audio.resume().catch(()=>{})
 }catch{}
}
document.addEventListener('pointerdown',wake,{passive:true})
function tone(freq,d=.2,v=.12,type='sine',delay=0,end=0){
 if(!audio||!prefs.sound||document.hidden)return
 let now=audio.currentTime+delay,amp=audio.createGain(),o=audio.createOscillator();o.type=type;o.frequency.value=freq;if(end)o.frequency.exponentialRampToValueAtTime(end,now+d)
 amp.gain.setValueAtTime(.0001,now);amp.gain.exponentialRampToValueAtTime(v,now+min(.025,d/4));amp.gain.exponentialRampToValueAtTime(.0001,now+d);o.connect(amp);amp.connect(master);o.start(now);o.stop(now+d+.025)
}
function stepSound(){if(t-lastFoot>.21){tone(sand?98:147,.085,.075,'triangle',0,50);lastFoot=t}}
function music(){
 if(!audio||!prefs.sound||audio.state!=='running'||audio.currentTime<nextNote)return
 let region=mode==='home'?0:story[g.i].art;let minor=region>2?[0,1,4,5,7,8,10,12,13,16]:[0,2,3,5,7,8,10,12,14,15],
 pattern=[[4,7,6,4,2,3,1,0],[0,2,4,7,8,7,4,2],[7,4,2,3,4,1,2,0],[2,3,4,6,7,6,4,1],[0,4,3,2,1,0,1,2],[7,9,8,7,4,6,3,4],[0,1,4,1,3,1,0,0],[7,6,4,2,4,3,1,0]][region],
 j=note%16,k=pattern[floor(j/2)],pitch=196*2**(minor[k]/12),speed=region===6?.21:.31
 nextNote=audio.currentTime+speed
 air.gain.setTargetAtTime(focus?.025:sceneKind==='storm'?.5:sand?.15:.045,audio.currentTime,.5)
 if(j%2===0&&note%64<55){tone(pitch,1,.082,'triangle');tone(pitch*2,.55,.038,'sine',.012);tone(pitch,.85,.025,'sine',.23)}
 if(j%4===0){let root=[98,73.42,87.31,73.42][floor(note/16)%4];tone(root,2.2,.12);tone(root*1.5,1.8,.046);if(region>2)tone(109,.2,.1,'sine',0,46)}
 if(note%32===12)tone(pitch*2,1.9,.05,'sine',.1,pitch*2.013);
 if(note%48===2&&forest){tone(1400,.14,.025,'sine',0,2100);tone(1750,.12,.02,'sine',.18,1270)}note++
}
function toggleSound(){prefs.sound=!prefs.sound;if(prefs.sound)wake();if(master)master.gain.value=prefs.sound?.45:0;updatePrefs();if(mode==='home')homeTools();if(!$('modal').hidden)settings()}
function panel(name,body,close=resume){
 closeAction=close;joy=[0,0];keys={};$('knob').style.transform='none';$('modal').hidden=false;
 $('modal').innerHTML='<div class="panel"><header><h2>'+name+'</h2>'+roundBtn('Закрыть','dismiss()','x')+'</header><div class="scroll">'+body+'</div></div>'
}
function closePanel(){closeAction=null;$('modal').hidden=true;$('modal').innerHTML='';tickPuzzle=null;puzClose=null}
function dismiss(){if(closeAction)closeAction();else closePanel()}
function homeTools(){$('tools').innerHTML=roundBtn('Об игре','about()','info')+roundBtn('Настройки','settings()','gear')+roundBtn('Звук','toggleSound()',prefs.sound?'sound':'mute')+(document.fullscreenEnabled?roundBtn('Во весь экран','full()','more'):'')}
function full(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>toast('Используйте горизонтальную ориентацию'))}
function home(){
 if(g&&mode!=='home')save();mode='home';closePanel();cinemaClick=null;dialogClick=null;clearTimeout(cinemaTimeout);$('film').hidden=$('hud').hidden=$('talk').hidden=true;$('title').hidden=false;focus=false;let ongoing=read('auto');
 $('mainButtons').innerHTML=btn(valid(ongoing)?ongoing.ends?'Финал':'Продолжить':'Новая игра',valid(ongoing)?"loadSlot('auto')":'newGame()','','play')+btn('Загрузить игру','slots()','','save')+btn('Главы','chapters()','','book');homeTools()
}
function newGame(){
 if(valid(read('auto'))){panel('Новая игра','<p>Начать с пролога? Автосохранение будет заменено. Ручные слоты останутся.</p>'+btn('Начать заново','startFresh()','gold')+btn('Отмена','closePanel()'),closePanel)}
 else startFresh()
}
function startFresh(){g=fresh();enter()}
function enter(){closePanel();mode='play';$('title').hidden=true;$('film').hidden=$('talk').hidden=true;$('hud').hidden=false;keys={};joy=[0,0];g.x=g.i===0?102:g.i%2?334:243;g.y=g.i===0?211:214;g.j=0;g.ends=false;g.stam=100;g.water=max(57,g.water);g.hp=max(60,g.hp);if(g.i===45)g.hp=100;if(g.i===39)g.mount=false;
 build();hud();save();write('start'+g.i,g)
 let s=story[g.i]
 film(s.art,s.name,s.intro,()=>{if(g.i===0||g.i===1)toast('Коснитесь золотого ромба или идите к нему джойстиком.')})
}
function film(art,name,line,fn,label='В путь'){
 let el=$('film');el.hidden=false;el.innerHTML='<div class="shot" style="background-position:'+(art%2*100)+'% '+(floor(art/2)*100/3)+'%;background-size:200% 400%"></div><div class="intro"><div class="kicker">'+(g.ends?'Эпилог':chapterNo(g.i)+' · '+story[g.i].place)+'</div><h1>'+name+'</h1><p>'+line+'</p><button>'+label+ico('star')+'</button></div>'
 cinemaClick=()=>{cinemaClick=null;el.hidden=true;el.onclick=null;tone(523,.5);fn()};el.onclick=cinemaClick
}
function chapterNo(i){return i===0?'Пролог':i>=45?'Эпилог '+(i-44):'Глава '+i}
function loadSlot(k){
 let s=read(k);if(!valid(s))return toast('Нет сохранения');g=s;closePanel();mode='play';$('title').hidden=$('talk').hidden=$('film').hidden=true;$('hud').hidden=false;build();hud();save();if(g.ends)credits()
}
function chapters(){
 let b='<p class="dim">Пройденные эпизоды можно начать заново. Это заменит автосохранение.</p>'
 story.forEach((s,i)=>{let has=!!read('start'+i);b+='<button '+(has?'':'disabled')+' class="entry" onclick="jump('+i+')"><span style="color:var(--sun);min-width:2em">'+String(i+1).padStart(2,'0')+'</span><span>'+(has?s.name:'Закрыто')+'<br><small>'+(has?s.place:chapterNo(i))+'</small></span></button>'})
 panel('Главы · '+story.length,b,mode==='home'?closePanel:pause)
}
function jump(i){panel(story[i].name,'<p>Перейти к началу эпизода? Прогресс в ручных слотах сохранится.</p>'+btn('Перейти','playFrom('+i+')','gold'),chapters)}
function playFrom(i){g=read('start'+i);enter()}
function slots(){
 let b='<div class="row">'+btn('Новая игра','newGame()','gold')+btn('Импорт','importSave()')+(valid(g)||valid(read('auto'))?btn('Экспорт','exportSave()'):'')+'</div>';
 for(let k of ['auto','s1','s2','s3','backup']){let s=read(k),manual=k.startsWith('s'),title=k==='auto'?'Авто':k==='backup'?'Резерв':'Слот '+k[1]
 b+='<div class="entry"><div><b>'+title+'</b><br><small>'+(valid(s)?(s.ends?'Финал':story[s.i].name)+' · '+new Date(s.date).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'Пусто')+'</small></div><div class="row">'+(manual&&mode!=='home'?btn('Записать',"manualSave('"+k+"')"):'')+(valid(s)?btn('Играть',"loadSlot('"+k+"')"):'')+'</div></div>'}
 panel('Сохранения',b,mode==='home'?closePanel:pause)
}
function manualSave(k){if(valid(read(k)))panel('Заменить запись?',btn('Записать',"commitSave('"+k+"')",'gold'),slots);else commitSave(k)}
function commitSave(k){save(k);slots();if(storageOK)toast('Путь сохранён')}
function exportSave(){let a=document.createElement('a'),data=mode==='home'?read('auto'):g;if(!valid(data))return;let url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.href=url;a.download='Santiago-'+(data.i+1)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),4000)}
function importSave(){$('file').value='';$('file').click()}
$('file').onchange=async e=>{try{let f=e.target.files[0];if(!f)return;if(f.size>150000)throw 0;let data=JSON.parse(await f.text());if(!valid(data))throw 0;write('s4',data);panel('Перенос пути','<p>'+story[data.i].name+'. Сделать этот путь текущим?</p>'+btn('Загрузить',"loadSlot('s4')",'gold'),slots)}catch{toast('Не удалось прочитать сохранение')}}
function settings(){
 panel('Настройки','<div class="entry">Музыка и звуки'+btn(prefs.sound?'Включены':'Выключены','toggleSound()','soft',prefs.sound?'sound':'mute')+'</div><div class="entry">Текст'+btn(prefs.fast?'Сразу':'По буквам','prefs.fast=!prefs.fast;updatePrefs();settings()')+'</div><div class="entry">Графика'+btn(prefs.low?'Экономная · 30':'Плавная · 60','prefs.low=!prefs.low;updatePrefs();settings()')+'</div>'+['scale','opa'].map((k,i)=>'<label class="entry">'+(i?'Прозрачность кнопок':'Размер управления')+'<input type="range" min="'+(i?.35:.72)+'" max="'+(i?1:1.4)+'" step=".05" value="'+prefs[k]+'" oninput="prefs.'+k+'=+this.value;updatePrefs()"></label>').join('')+'<p class="dim">На iPhone удобнее играть горизонтально. Для установки откройте ссылку в Safari и выберите «Поделиться» → «На экран Домой».</p>',mode==='home'?closePanel:pause)
}
function about(){panel('Алхимик','<h3>Путь Сантьяго</h3><p>Игровая адаптация романа Пауло Коэльо. Сюжет и герои следуют русскому тексту предоставленной книги. Разговоры сокращены и переработаны. Поручения с бирюзовым ромбом придуманы для игры.</p><h3>Как играть</h3><p>Коснитесь земли, чтобы идти. Нажмите на золотой ромб или подойдите к нему и нажмите ладонь. Глаз показывает путь. Нажатие на задание ведёт прямо к цели. На привале можно отдохнуть и пополнить воду.</p><p>Клавиатура — WASD или стрелки, E для действия, F для концентрации, пробел для диалога, Esc для паузы.</p><h3>Авторы</h3><p>Литературная основа — Пауло Коэльо. Притча пролога — по Оскару Уайльду. Сценарий адаптации, игровой движок, пиксельные карты, графика и музыка созданы с помощью ChatGPT.</p><p class="dim">Версия 1.0 · '+(ready?'Ресурсы сохранены для офлайн-игры.':'Для сохранения прогресса используется память браузера.')+'</p>',mode==='home'?closePanel:pause)}
function pause(){
 save();goalPath=[];pending=null
 panel('Пауза','<p>'+chapterNo(g.i)+' · '+story[g.i].name+'</p><div class="grid">'+btn('Продолжить','resume()','gold','play')+btn('Сохранения','slots()','soft','save')+btn('Настройки','settings()','soft','gear')+btn('Главы','chapters()','soft','book')+btn('Как играть','about()','soft','info')+btn('Главное меню','home()')+'</div>',resume)
}
function resume(){closePanel();joy=[0,0];keys={};goalPath=[];pending=null;hud()}
function clock(){let s=story[g.i];return g.i===1&&g.j===2?20:g.i===26?23:g.i===45&&g.j===2?10:g.i===37?[16,18,10][g.j]:(s.hour+floor((t-startT)/95))%24}
function hud(){
 let a=story[g.i],s=a.steps[g.j]
 $('task').innerHTML='<button onclick="travel()" aria-label="Идти к цели">'+ico('compass')+'<span><small>'+chapterNo(g.i)+' · '+a.place+'</small>'+s.goal+'</span></button><div id="stats"></div>'
 $('top').innerHTML='<canvas id="map" width="100" height="55" aria-label="Карта"></canvas>'+roundBtn('Дневник','journal()','book')+roundBtn('Сумка','bag()','bag')+roundBtn('Пауза','pause()','pause')
 $('map').onclick=mapView
 $('actionset').innerHTML=roundBtn('Концентрация','see()','eye','eye')+roundBtn('Действие','act()','hand','act')
 $('eye').classList.toggle('on',focus);lastStats='';stats()
}
function stats(){
 let id=[g.hp,g.stam,g.water].map(n=>round(n/3)).join();if(id!==lastStats){lastStats=id;$('stats').innerHTML=['heart','bolt','drop'].map((k,j)=>'<span style="color:'+['#ff7872','#ffd569','#80dbff'][j]+'">'+ico(k)+'<i><b style="background:currentColor;width:'+clamp([g.hp,g.stam,g.water][j],0,100)+'%"></b></i></span>').join('')}
 let o=near(),v=o?(o===current()?story[g.i].steps[g.j].goal:({rest:'Отдых и вода',trade:'Торговля',herb:'Собрать травы',side:'Поручение',door:'Войти'})[o.type]):focus?'Следуйте золотому следу':g.water<15?'Пополните воду у костра':g.i<2?'Коснитесь задания, чтобы идти к цели':''
 if($('hint').textContent!==v)$('hint').textContent=v;$('hint').hidden=!v
 let q=$('map').getContext('2d');q.drawImage(bg,0,0,100,55);q.fillStyle='#21102960';q.fillRect(0,0,100,55)
 for(let m of targets.filter(active).concat(hero)){q.fillStyle=m===hero?'white':m.type==='main'?'#ffcd4e':m.type==='side'?'#61ffea':'#e2af93';let size=m===hero||m.type==='main'?5:3;q.fillRect(round(m.x/6.4)-2,round(m.y/6.55)-2,size,size)}
}
function travel(){let a=current();route(a.x,a.y,a)}
function see(){focus=!focus;$('eye').classList.toggle('on',focus);tone(focus?587:294,.6)}
function mapView(){
 panel(story[g.i].place,'<p class="dim">'+String(clock()).padStart(2,0)+':00 · Выберите место, чтобы подойти к нему.</p><div class="grid">'+targets.map((o,i)=>active(o)?btn(({side:'Поручение',main:story[g.i].steps[g.j].goal,herb:'Лечебные травы',trade:'Торговец',rest:'Привал',door:'Войти в дом'})[o.type],'mapGo('+i+')',o.type==='main'?'gold':'soft'):'').join('')+'</div>',resume)
}
function mapGo(i){resume();let a=targets[i];route(a.x,a.y,a)}
function journal(){
 let s=story[g.i],b='<div class="kicker">'+s.place+' · '+(g.j+1)+' / '+s.steps.length+'</div><h3>'+s.steps[g.j].goal+'</h3><p>'+s.intro+'</p>'
 if(side[g.i])b+='<h3>Поручение · '+side[g.i][0]+'</h3><p>'+(g.side[g.i]?side[g.i][3]:side[g.i][1])+'</p>'
 b+=(window.novelPages?btn('Страницы романа','libraryList()','soft','book')+' ':'')+btn('Достижения','achievements()','soft','star')+'<h3>Мои решения</h3><p>'+(g.choices.map(esc).reverse().join(' · ')||'Здесь появятся ответы, которые я дал в пути.')+'</p><h3>Пройденный путь</h3>'
 for(let i=g.i;i>=0;i--){let a=story[i];b+='<details><summary style="padding:.5em;cursor:pointer">'+(i+1)+'. '+a.name+'</summary><p>'+a.intro+'</p>'+a.steps.slice(0,i===g.i?g.j:3).map(z=>'<p>'+z.script.filter(l=>l[0]!=='?').map(l=>l.replace(/^(\d+):/,(_,num)=>people[num]+': ')).join('<br>')+'</p>').join('')+'</details>'}
 panel('Дневник · '+(g.i+1)+' / '+story.length,b,resume)
}
function achievements(){
 let list=[['Свой путь',g.i>=10],['Мастер хрусталя',g.i>=16],['Голос сердца',g.items.includes('Сердце')],['Сын ветра',g.items.includes('Самум')],['Сокровище',g.ends],['Добрый спутник',Object.keys(g.side).length>=5],['Без слов',g.favor>=3],['Исследователь',Object.keys(g.visited).length>=3]]
 panel('Достижения',list.map(([name,ok])=>'<div class="entry">'+name+(ok?ico('check'):'<small>Закрыто</small>')+'</div>').join('')+'<p>Поручений выполнено · '+Object.keys(g.side).length+' / '+Object.keys(side).length+'</p>',g.ends?credits:journal)
}
function bag(){
 let all=g.items.concat(g.stock),b='<div class="row"><b style="color:var(--sun)">Монеты · '+g.gold+'</b><span>Здоровье '+round(g.hp)+' · Силы '+round(g.stam)+' · Вода '+round(g.water)+'</span></div>'
 if(!all.length)b+='<p>Пока здесь пусто.</p>'
 all.forEach((v,i)=>{let use=['Пирожок','Лепёшка','Вода','Травы','Чай','Конь','Верблюд'].includes(v)
 b+='<div class="entry"><div class="row"><canvas width="42" height="38" id="inv'+i+'"></canvas><div><b>'+v+'</b><br><small>'+items[v]+'</small></div></div>'+(use?btn(['Конь','Верблюд'].includes(v)&&!indoors?g.mount?'Спешиться':'Верхом':'Применить','useItem('+i+')'):'')+'</div>'})
 panel('Сумка',b,resume)
 all.forEach((v,i)=>{c=$('inv'+i).getContext('2d');item(({Конь:'horse',Верблюд:'camel',Сердце:'heart',Урим:'stones',Туммим:'stones',Книга:'book',Ларец:'chest',Чай:'glass',Вода:'glass',Травы:'herb',Слиток:'money',Диск:'sun',Раковина:'shell',Клятва:'scroll',Обещание:'flower',Самум:'wind',Советник:'flag',Посох:'sign'})[v]||'bag',18,32);c=screenC})
}
function useItem(i){let a=i<g.items.length?g.items:g.stock,j=a===g.stock?i-g.items.length:i,k=a[j];
 if(k==='Конь'||k==='Верблюд'){if(indoors)return toast('В помещении идти можно только пешком.');g.mount=!g.mount;resume()}
 else{if(k==='Вода'||k==='Чай')g.water=100;else{g.hp=100;g.stam=100}a.splice(j,1);bag()}
 save()
}
function shop(){
 let price= max(1,(g.i>17?4:3)-(g.marks[g.i]?1:0)-(g.favor>=3?1:0))
 panel('Рынок · '+g.gold+' монет',''+(g.favor>=3?'<p>Скидка за доверие · 1 монета</p>':'')+'<p>Запасов в сумке · '+g.stock.length+' / 12</p><div class="row">'+btn('Вода · '+price,'buy(0,'+price+')')+btn('Лепёшка · '+(price+1),'buy(1,'+(price+1)+')')+(g.marks[g.i]?'':btn('Торговаться','haggle()'))+'</div><h3>Продать</h3>'+g.stock.map((it,j)=>btn(it+' · '+(it==='Травы'?4:2),'sell('+j+')')).join(' ')+(g.stock.length?'':'<p>Соберите травы в окрестностях.</p>'),resume)
}
function buy(i,n){if(g.gold<n)return toast('Не хватает монет');if(g.stock.length>=12)return toast('Сумка полна');g.gold-=n;g.stock.push(i?'Лепёшка':'Вода');save();shop()}
function sell(j){g.gold+=g.stock[j]==='Травы'?4:2;g.stock.splice(j,1);save();shop()}
function haggle(){puzzle('timing:Торг:3',()=>{g.marks[g.i]=1;save();shop()},shop)}
function act(){let o=near();if(o)interact(o);else travel()}
function interact(o){
 if(!o||!active(o)||blocked())return
 goalPath=[];pending=null;joy=[0,0];keys={};$('knob').style.transform='none';tone(440,.13)
 if(o.type==='main'){let s=story[g.i].steps[g.j],m=moments[g.i+'.'+g.j],say=()=>dialog(s.script,advance),fn=()=>m?movie(m,say):say()
 if(s.game)puzzle(s.game,fn);else fn()
 }else if(o.type==='side'){let a=side[g.i]
 panel(a[0],'<p>'+a[1]+'</p><p class="dim">Награда · 5 монет и отдых</p>'+btn('Помочь','helpSide()','gold'),resume)
 }else if(o.type==='herb'){if(g.stock.length>=12)return toast('Сумка полна');g.stock.push('Травы');g.picked[g.i]=1;save();toast('В сумке · Травы')}
 else if(o.type==='trade')shop()
 else if(o.type==='rest'){g.hp=g.stam=g.water=100;save();tone(392,.5);toast('Силы восстановлены. Бурдюк полон.')}
 else if(o.type==='door'){visit()}
}
function visit(){
 let freshVisit=!g.visited[g.i];if(freshVisit){g.visited[g.i]=1;g.gold+=2;save()}
 panel(sand?'Гостевой шатёр':'Дом у дороги','<canvas id="inside" width="300" height="94" style="width:min(100%,65vh);margin:auto"></canvas><p>'+(freshVisit?'Вы помогли хозяину занести воду. Получено 2 монеты.':'Здесь можно передохнуть и набрать воды.')+'</p>'+btn('Отдохнуть','g.hp=g.stam=g.water=100;save();resume()','gold')+btn('Выйти','resume()'),resume)
 c=$('inside').getContext('2d');box(0,0,300,94,soil);masonry(0,0,300,50);box(90,60,125,32,red);box(95,63,115,26,'#d87439');structure('shelf',42,52);item('fire',237,66);person(8,185,69);person(g.i>=16?15:0,121,84);c=screenC
}
function helpSide(){let a=side[g.i];puzzle(a[2],()=>{g.side[g.i]=1;g.gold+=5;g.hp=g.water=g.stam=100;save();dialog(['Дневник:'+a[3]+' Получено 5 монет.'],resume)})}
function dialog(lines,fn){
 let i=-1,el=$('talk'),timer=0,fullLine,typing=false,chosen=false
 el.hidden=false;$('hud').hidden=true;el.onclick=null;
 function stop(){clearInterval(timer);el.hidden=true;el.onclick=null;dialogClick=null;$('hud').hidden=false;fn()}
 function skip(e){e.stopPropagation();let j=lines.findIndex((v,j)=>j>i&&v.startsWith('?'));if(j===-1)stop();else{i=j-1;next()}}
 function next(){
 clearInterval(timer);typing=false
 let l=lines[++i];if(!l)return stop()
 if(l.startsWith('?')){
 el.innerHTML='<div class="dialog"><div><b>Как ответить?</b><div class="row" style="margin-top:.6em"></div></div></div>'
 el.onclick=dialogClick=null;chosen=true;
 l.slice(1).split(';').forEach((str,k)=>{let [ans,rep]=str.split('>'),button=document.createElement('button');button.textContent=ans;button.className='soft';el.querySelector('.row').append(button);button.onclick=e=>{e.stopPropagation();if(!g.choices.includes(ans)){g.choices.push(ans);if(k===0)g.favor++}lines=lines.slice();lines.splice(i+1,0,(g.i===5?'1':g.i===10?'5':g.i===42?'10':g.i>=16?'15':'0')+':'+rep);next()}})
 return
 }
 let j=l.indexOf(':'),k=l.slice(0,j),name=people[k]||k;fullLine=l.slice(j+1)
 el.innerHTML='<button class="skip">Пропустить</button><div class="dialog">'+(people[k]?'<div class="portrait" style="background-position:'+((+k%4)*100/3)+'% '+(floor(k/4)*100/3)+'%"></div>':'')+'<div style="flex:1"><b>'+name+'</b><p></p></div><span class="next">▾</span></div>'
 el.querySelector('button').onclick=skip
 let p=el.querySelector('p');p.textContent=fullLine;p.style.minHeight=p.offsetHeight+'px'
 if(!prefs.fast){let u=0;p.textContent='';typing=true;timer=setInterval(()=>{u+=2;p.textContent=fullLine.slice(0,u);if(u>=fullLine.length){clearInterval(timer);typing=false}},24)}
 dialogClick=el.onclick=()=>{if(typing){clearInterval(timer);p.textContent=fullLine;typing=false}else{tone(369,.07,.07);next()}}
 }
 next()
}
function advance(){
 let s=story[g.i].steps[g.j]
 for(let w of s.award.split(' ')){let k=w.slice(1);if(w[0]==='+')g.items.push(k);if(w[0]==='-')g.items=g.items.filter(x=>x!==k);if(w[0]==='$')g.gold=k[0]==='='?+k.slice(1):max(0,g.gold+Number(k))}
 if(g.i===44&&g.j===1)g.hp=22
 
 if(g.j+1<story[g.i].steps.length){g.j++;hud();save();tone(494,.25);tone(740,.45,.11,'sine',.12);if(g.i===39&&g.j===2)toast('Самум усиливается')}
 else if(g.i+1<story.length){g.i++;g.mount=!!((g.items.includes('Верблюд')&&[18,20].includes(g.i))||(g.items.includes('Конь')&&['night','ridge','desert','pyramid','edge'].includes(story[g.i].land)));enter()}
 else {g.ends=true;save();credits()}
}
function credits(){
 closePanel();mode='play';$('hud').hidden=true
 film(5,'Я иду к тебе, Фатима','Конец · '+story.length+' эпизодов · '+Object.keys(g.side).length+' поручений · '+floor(g.elapsed/60)+' мин в пути',()=>{
 panel('Финальные титры','<p>«Алхимик» · Пауло Коэльо<br>Притча о Нарциссе · по Оскару Уайльду</p><p>Сценарная адаптация, программирование, пиксельная графика и музыка · ChatGPT</p><p>Спасибо, что прошли путь Сантьяго.</p><div class="row">'+btn('В меню','home()','gold')+btn('Достижения','achievements()')+(window.novelPages?btn('Читать роман','libraryList()'):'')+btn('Главы','home();chapters()')+'</div>',home)
 },'Титры')
}
function blocked(){return mode!=='play'||!$('modal').hidden||!$('talk').hidden||!$('film').hidden}
canvas.onpointerdown=e=>{
 if(blocked())return
 let x=cx+e.clientX*V/innerWidth,y=cy+e.clientY*U/innerHeight
 let o=targets.filter(active).map(a=>[a,hypot(x-a.x,y-a.y+16),hypot(x-a.x,y-a.y+(a.k==='tree'||a.k==='door'?72:32))]).filter(a=>min(a[1],a[2])<24).sort((a,b)=>a[1]-b[1])[0]?.[0]
 if(o)route(o.x,o.y,o);else route(x,y)
}
let stick=$('stick'),finger=null
function joystick(e){
 if(finger!==e.pointerId||blocked())return;let r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,m=r.width*.32,q=max(m,hypot(x,y))
 joy=[x/q,y/q];$('knob').style.transform='translate('+joy[0]*m+'px,'+joy[1]*m+'px)'
}
stick.onpointerdown=e=>{finger=e.pointerId;stick.setPointerCapture(finger);joystick(e)}
stick.onpointermove=joystick
stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{if(finger===e.pointerId){joy=[0,0];finger=null;$('knob').style.transform='none'}}
addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT')return;wake()
 if(e.code==='Escape'){if(!$('modal').hidden)dismiss();else if(!blocked())pause();return}
 if(e.code==='Space'||e.code==='Enter'){if(!$('modal').hidden)return;e.preventDefault();if(e.repeat)return;if(cinemaClick)cinemaClick();else if(dialogClick)dialogClick();else if(!blocked())act();else if(mode==='home')$('mainButtons').firstChild.click();return}
 if(blocked())return;keys[e.code]=1;if(!e.repeat&&e.code==='KeyE')act();if(!e.repeat&&e.code==='KeyF')see()
})
addEventListener('keyup',e=>keys[e.code]=0)
function suspend(){joy=[0,0];keys={};if(mode==='play')save();if(audio)audio.suspend().catch(()=>{})}
addEventListener('pagehide',suspend);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else if(audio)wake()})
let hudClock=0,lastSave=0;
function frame(now){
 requestAnimationFrame(frame);let ms=now-lastTime;if(ms<(prefs.low||mode==='home'?31:15))return;let dt=min(ms/1000,.19);lastTime=now;t+=dt;music()
 if(mode==='home'){titleDraw();return}
 if(!document.hidden&&!g.ends&&($('modal').hidden||tickPuzzle))g.elapsed+=dt
 if(cutTick)cutTick(dt);if(tickPuzzle)tickPuzzle(min(.08,dt))
 if(!blocked()){if(dt>.034){let steps=Math.ceil(dt/.034);for(let z=0;z<steps&&!blocked();z++)control(dt/steps)}else control(dt);render();if(t-hudClock>.125){hudClock=t;stats()}if(t-lastSave>14){lastSave=t;save()}}
}
logo();updatePrefs();home();requestAnimationFrame(frame)
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>ready=true).catch(()=>{})
function libraryList(){
 let count=g.ends?story.length:g.i;
 let b='<p class="dim">Пауло Коэльо · «Алхимик»<br>Оригинальный текст пройденных эпизодов из вашей книги. Список открывается по мере путешествия.</p>'
 if(!count)b+='<p>Закончите пролог, чтобы прочесть притчу о Нарциссе.</p>'
 for(let i=count-1;i>=0;i--)b+='<button class="entry" onclick="readChapter('+i+')">'+ico('book')+'<span>'+story[i].name+'<br><small>'+chapterNo(i)+' · '+story[i].place+'</small></span></button>'
 panel('Страницы романа · '+count+' / 47',b,g.ends?credits:journal)
}
function readChapter(i){
 if(!window.novelPages||i<0||i>=(g.ends?story.length:g.i))return
 const controls='<div class="row center">'+(i>0?btn('Назад','readChapter('+(i-1)+')'):'')+btn('Оглавление','libraryList()')+(i+1<(g.ends?story.length:g.i)?btn('Дальше','readChapter('+(i+1)+')','gold'):'')+'</div>'
 panel(story[i].name,'<article class="page"><div class="kicker">Пауло Коэльо · Алхимик</div>'+window.novelPages[i].map(p=>'<p>'+esc(p)+'</p>').join('')+'<div style="text-align:center">✦</div></article>'+controls,libraryList)
 let sc=$('modal').querySelector('.scroll')
 sc.scrollTop=Number(read('page'+i))||0
 let timer;sc.onscroll=()=>{clearTimeout(timer);timer=setTimeout(()=>write('page'+i,sc.scrollTop),300)}
}
