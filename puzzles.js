const shuffle=a=>{a=[...a];for(let j=a.length-1;j>0;j--){let k=floor(Math.random()*(j+1));[a[k],a[j]]=[a[j],a[k]]}return a}
let tickPuzzle=null,puzClose=null
function puzzle(spec,success,cancel=resume){
 let [kind,name,n]=spec.split(':'),done=false,step=0,local=0,active=true
 function stop(){active=false;tickPuzzle=null;puzClose=null}
 function finish(){if(done||!active)return;done=true;stop();tone(660,.36);setTimeout(()=>{if($('puz')){closePanel();success()}},280)}
 function quit(){if(done)return;stop();cancel()}
 const names={order:'Последовательность',trade:'Честная доля',flock:'Вечерняя отара'}
 panel(names[kind]||name,'<div id="puz"><p id="rule"></p><div id="field"></div><div id="msg"></div><div class="row center" id="cmd"></div></div>',quit)
 puzClose=quit
 const field=$('field'),cmd=$('cmd'),msg=v=>{if(active)$('msg').textContent=v},rule=v=>$('rule').textContent=v
 function btn(parent,label,fn,cl='soft'){let a=document.createElement('button');a.className=cl;a.innerHTML=label;a.onclick=e=>{if(active){tone(324,.05);fn(a,e)}};parent.append(a);return a}
 function grid(cols,rows,s=52){field.className='pgame';field.style.gridTemplateColumns='repeat('+cols+', min('+s+'px,'+floor(79/cols)+'vw,'+max(9,floor(44/rows))+'vh))';field.style.gridAutoRows='min('+s+'px,'+max(10,floor(44/rows))+'vh)'}
 function flash(m){msg(m);tone(176,.15)}
 function pad(draw,click,drag=false){
 field.innerHTML='<canvas class="play" width=240 height=96></canvas>'
 let cv=field.firstChild,ct=cv.getContext('2d')
 function event(e){let r=cv.getBoundingClientRect();return [(e.clientX-r.left)*240/r.width,(e.clientY-r.top)*96/r.height]}
 cv.onpointerdown=e=>{if(!active)return;cv.setPointerCapture(e.pointerId);click(...event(e))}
 if(drag)cv.onpointermove=e=>{if(active&&cv.hasPointerCapture(e.pointerId))click(...event(e))}
 tickPuzzle=dt=>{if(!active)return;let old=c;c=ct;local+=dt;box(0,0,240,96,'#21152f');draw(dt);c=old};tickPuzzle(0)
 }
 if(kind==='pairs'){
 rule('Откройте две одинаковые печати. Найдите все пары.')
 let icons=shuffle(['☼','✦','☾','♢','☼','✦','☾','♢']),last=-1,lock=false,els=[]
 grid(4,2,68)
 icons.forEach((v,i)=>els.push(btn(field,'?',el=>{
 if(lock||i===last||el.disabled)return;el.textContent=v
 if(last<0){last=i;return}
 let p=last;last=-1
 if(icons[p]===v){[el,els[p]].forEach(a=>{a.className='done';a.disabled=true});if(++step===4)finish();else msg('Пар найдено · '+step+' / 4')}
 else{lock=true;setTimeout(()=>{el.textContent=els[p].textContent='?';lock=false},550)}
 })))
 }else if(kind==='order'){
 rule('Выберите действия по порядку, начиная с первого.')
 let words=name.split(',');field.className='row center';field.style.margin='.8em auto';let buttons={}
 shuffle(words).forEach(w=>{buttons[w]=btn(field,w,b=>{if(w===words[step]){b.disabled=true;b.textContent=(step+1)+' · '+w;step++;msg(words.slice(0,step).join(' · '));if(step===words.length)finish()}else flash('Чуть раньше нужно другое действие.')})})
 btn(cmd,'Подсказка',()=>msg('Сейчас · '+words[step]))
 }else if(kind==='trade'){
 let q=0;rule(+name===60?'Из 60 овец оставьте царю десятую часть. Остальных купит приятель.':'Разделите диск поровну на четыре части. Сколько четвертей получит монах за гостеприимство?')
 field.className='row center';field.style.margin='.95em 0';let read=document.createElement('b')
 function update(d){q=clamp(q+d,0,+name);read.textContent=q+' из '+name;msg(+name===60?'На продажу · '+(60-q):'Останется · '+(4-q))}
 btn(field,'−',()=>update(-1));field.append(read);btn(field,'+',()=>update(1));update(0)
 btn(cmd,'Разделить',()=>q===+n?finish():flash(q>+n?'Слишком много':'Пока мало'),'gold')
 }else if(kind==='tiles'){
 rule('Поворачивайте фрагменты. Соедините все линии в один замкнутый узор.')
 grid(3,2,70)
 let pieces=[1,4,2,0,4,3],turns=pieces.map(()=>1+floor(Math.random()*3)),els=[]
 function test(){let score=turns.filter((v,j)=>v%(pieces[j]===4?2:4)===0).length;msg('Совпало · '+score+' / 6');if(score===6)finish()}
 pieces.forEach((p,i)=>{let b=btn(field,'<svg style="width:100%;height:100%" viewBox="0 0 40 40"><path d="'+(p===4?'M0 20H40':'M20 0V20H40')+'" fill="none" stroke="#ffce72" stroke-width="4"/><circle cx="20" cy="20" r="4" fill="#ff9546"/></svg>',()=>{turns[i]++;rot();test()});els.push(b)
 function rot(){b.firstChild.style.transform='rotate('+90*((p===4?0:p)+turns[i])+'deg)'}rot()})
 btn(cmd,'Подсказка',()=>{let i=turns.findIndex((v,j)=>v%(pieces[j]===4?2:4));if(i>=0)els[i].click()});test()
 }else if(kind==='timing'){
 let pos=0,center=116,width=30,miss=0
 rule('Нажмите в момент, когда бегунок окажется в золотой области.')
 msg('Успехи · 0 / '+n)
 function hit(){if(abs(center-pos)<=width+2){step++;if(step>=+n){finish();return}center=step%2?70:158;msg('Успехи · '+step+' / '+n);tone(630,.15)}
 else {width=min(100,width+5);flash('Ещё раз. Поймайте золотую полосу.');miss++}}
 pad(()=>{let i=local*(2.5-min(miss*.12,1.3));pos=120+98*sin(i);box(14,39,212,16,ink);box(16,42,208,10,'#81505b');box(center-width,40,width*2,14,gold);box(pos-2,33,5,27,cream);star(pos,26,cream,3);for(let j=0;j<n;j++)oval(120+(j-(n-1)/2)*17,76,4,4,j<step?honey:'#705275')},hit)
 btn(cmd,'Поймать момент',hit,'gold')
 }else if(kind==='route'){
 rule('Проведите путника к флажку, обходя камни. Касайтесь свободных клеток по соседству.')
 let rows=5,cols=10,cur=40,map=[...Array(50)].map(()=>0),road=[40,41,31,21,22,23,33,34,35,25,15,16,17,7,8,9]
 let flip=g.i%2;let mirror=i=>flip?floor(i/10)*10+9-i%10:i
 road=road.map(mirror);cur=road[0];for(let i=0;i<50;i++)if(!road.includes(i)&&Math.random()<.54)map[i]=1;
 let trail=[cur]
 function go(i){if(i<0||i>49||map[i]||abs(i%10-cur%10)+abs(floor(i/10)-floor(cur/10))!==1)return;cur=i;trail.push(i);if(i===road.at(-1))finish()}
 pad(()=>{box(0,0,240,96,'#c27a50');for(let i=0;i<50;i++){let x=i%10*24,y=floor(i/10)*19;box(x+1,y+1,23,18,trail.includes(i)?'#ffc052':'#f1ba73');if(map[i])peb(x+12,y+11,9);if(i===road.at(-1)){box(x+8,y+2,2,15,ink);box(x+9,y+2,11,7,red)}if(i===cur){oval(x+12,y+10,6,6,ink);oval(x+12,y+9,4,4,red);box(x+10,y+9,4,2,honey)}}},(x,y)=>go(floor(x/24)+floor(y/19)*10),true)
 btn(cmd,'В начало',()=>{cur=road[0];trail=[cur]});btn(cmd,'Подсказка',()=>{let i=road.indexOf(cur);if(i<0){cur=road[0];trail=[cur]}else go(road[i+1])})
 }else if(kind==='wipe'){
 rule('Проведите пальцем по потускневшей поверхности, чтобы очистить её.')
 let dirt=new Set(Array.from({length:200},(_,i)=>i))
 pad(()=>{for(let i=-2;i<3;i++){at(120+i*43,76,()=>{c.scale(2.7,2.7);item(name==='Хрусталь'?'glass':'scroll',0,0)})}
 for(let i of dirt){let x=i%20*12,y=floor(i/20)*10;box(x,y,12,10,i%3?'#99644ef3':'#955a4bfa');box(x+3,y+3,4,1,'#da9a68')}
 },(x,y)=>{for(let i of dirt)if(hypot(x-(i%20*12+6),y-(floor(i/20)*10+5))<22)dirt.delete(i);msg('Очищено · '+min(100,round((200-dirt.size)/1.62))+'%');if(dirt.size<=38)finish()},true)
 }else if(kind==='flock'){
 rule('Касайтесь отставших овец, чтобы направить их в загон справа.')
 let flock=Array.from({length:6},(_,i)=>({x:27+i%3*49,y:30+floor(i/3)*40,k:i,go:false}))
 pad(dt=>{box(0,0,240,96,'#46714c');for(let i=0;i<40;i++)box(i*41%240,i*37%96,3,2,'#90ad58');box(170,8,67,81,'#a4784b');for(let y of [8,87])box(170,y,66,3,honey);box(234,7,3,80,honey)
 for(let o of flock){if(o.go){o.x+=(182+o.k%3*18-o.x)*min(1,dt*6);o.y+=(36+floor(o.k/3)*34-o.y)*min(1,dt*6)}animal('sheep',o.x,o.y+sin(o.k+local*2)*4)}
 if(flock.every(o=>o.x>166))finish()
 },(x,y)=>{let o=flock.filter(q=>!q.go).sort((a,b)=>hypot(a.x-x,a.y-y-8)-hypot(b.x-x,b.y-y-8))[0];if(o&&hypot(o.x-x,o.y-y-8)<27){o.go=true;tone(497,.17);msg('В пути · '+ ++step+' / 6')}})
 }else if(kind==='catch'){
 rule('Коснитесь движущейся цели трижды. Следите за её тенью.')
 let x=0,y=0,last=-1,spd=1.1,k=({Бабочка:'butterfly',Скарабей:'beetle'})[name]||'hawk';
 pad(()=>{x=120+88*sin(local*spd);y=56+23*cos(local*1.9);for(let i=0;i<10;i++)box(i*47%240,i*61%96,14,1,'#744351');oval(x,y+9,10,2,'#91655a');glow(x,y-8,32,'#ffb657bb');item(k,x,y);if(name==='Ястребы')item(k,240-x,110-y)},(a,b)=>{if(local-last<.33)return;if(hypot(x-a,y-10-b)<27||name==='Ястребы'&&hypot(240-x-a,100-y-b)<27){last=local;tone(659,.14);msg('Замечено · '+ ++step+' / 3');if(step>=3)finish()}else spd=max(.4,spd-.08)})
 }else if(kind==='dig'){
 rule('Ищите под песком. Число подскажет, сколько шагов до цели по горизонтали и вертикали вместе.')
 let target=floor(Math.random()*15);grid(5,3,54)
 for(let j=0;j<15;j++)btn(field,'·',b=>{let d=abs(target%5-j%5)+abs(floor(target/5)-floor(j/5));b.textContent=d||'✦';b.className='done';b.disabled=true;msg(d?'До цели · '+d:'Найдено');if(!d)finish()})
 }else if(kind==='stars'){
 rule('Запомните, как загораются огни, и коснитесь их в том же порядке.')
 let order=shuffle([0,1,2,3,4,5]).slice(0,4),start=0,points=Array.from({length:6},(_,i)=>[34+34*i,47+sin(i*4+g.i)*22])
 pad(()=>{let elapsed=local-start;for(let i=0;i<50;i++)box(83*i%240,127*i%96,1,1,'#91689d')
 points.forEach(([x,y],j)=>{let lit=elapsed<3.2?order[floor(elapsed/.8)]===j:order.slice(0,step).includes(j);if(lit)glow(x,y,23,'#ffa331');star(x,y,lit?honey:'#9fcddd',lit?9:5)})
 if(elapsed<3.2)msg('Смотрите · '+(1+floor(elapsed/.8))+' / 4');else msg('Повторите · '+step+' / 4')
 },(x,y)=>{if(local-start<3.2)return;let id=points.findIndex(([a,b])=>hypot(a-x,b-y)<19);if(id===-1)return;if(order[step]===id){tone(395+step*94,.22);if(++step===4)finish()}else{step=0;start=local;tone(169,.22)}})
 btn(cmd,'Показать ещё раз',()=>{step=0;start=local})
 btn(cmd,'Подсказка',()=>{if(local-start>=3.2){tone(470,.18);if(++step===4)finish()}})
 }else if(kind==='ring'||kind==='wind'){
 let ring=kind==='ring',pts=Array.from({length:ring?9:8},(_,i)=>ring?[120+74*cos(PI*i/4),48+35*sin(PI*i/4)]:[21+i*28,49+24*sin(i*1.3+g.i)])
 rule(ring?'Соедините огни по кругу. Вернитесь к первой точке.':'Ведите пальцем вдоль потока от одного золотого огня к следующему.')
 pad(()=>{pts.forEach(([x,y],j)=>{if(j>0)line(...pts[j-1],x,y,j<=step?gold:'#69465a',2);if(j<8)oval(x,y,4,4,j<=step?honey:'#a27a79')});if(pts[step]){glow(...pts[step],18,'#ffb32f');star(...pts[step],cream,7)}if(ring)item(name.startsWith('Круг')?'snake':'heart',120,55)},(x,y)=>{if(pts[step]&&hypot(pts[step][0]-x,pts[step][1]-y)<16){tone(235+step*49,.12);step++;if(step===pts.length)finish()}},true)
 }
}
