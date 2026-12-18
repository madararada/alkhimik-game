// Короткие сцены с отдельными движущимися спрайтами и слоями ландшафта
const moments={
 '1.2':['dream','И снова знакомый сон…'],
 '9.2':['sail','Два часа через пролив'],
 '11.0':['market','Только на миг…'],
 '16.1':['stones','На пол упали два камня'],
 '18.0':['caravan','Караван идёт на восток'],
 '20.2':['palms','Звезду закрыли пальмы'],
 '22.2':['well','Время остановилось'],
 '24.2':['hawks','Видение'],
 '26.0':['rider','Из облака пыли'],
 '27.1':['attack','Под белыми бурнусами'],
 '29.2':['cobra','На лунном песке'],
 '31.2':['farewell','Первый свет'],
 '39.2':['storm','Самум'],
 '40.2':['gold','Великое Творение'],
 '43.1':['moon','В свете полной луны'],
 '44.2':['return','За морем'],
 '46.0':['treasure','Под корнями сикомора'],
 '46.2':['kiss','Левантинец']
}
let cutTick=null
function movie(moment,fn){
 let [key,caption]=moment,filmEl=$('film'),time=0
 $('hud').hidden=true;filmEl.hidden=false
 filmEl.innerHTML='<canvas id="cut" width="428" height="192"></canvas><div class="caption">'+caption+'</div><button class="skip">Пропустить</button>'
 let cc=$('cut').getContext('2d')
 function end(){if(!cutTick)return;cutTick=null;filmEl.onclick=cinemaClick=null;filmEl.hidden=true;fn()}
 filmEl.onclick=cinemaClick=end
 let endTime=key==='storm'?5.4:3.85;
 cutTick=dt=>{
 time+=dt;let f=min(1,time/endTime),z=(1-cos(f*PI))/2
 c=cc;c.save();let moon=['moon','dream','rider','cobra','palms','stones'].includes(key),green=['dream','treasure','kiss','return'].includes(key),city=['market','stones'].includes(key),sea=key==='sail'
 let colors=moon?['#130d38','#302468','#5f4e9a','#b9789a']:['#442766','#b94c71','#f68b58','#ffdb81']
 let gradient=c.createLinearGradient(0,0,0,115);colors.forEach((v,i)=>gradient.addColorStop(i/3,v));box(0,0,428,192,gradient)
 for(let j=0;j<90;j++){let x=j*173%430,y=j*119%95;if(moon&&sin(time+j)>-.4)box(x,y,1,1,cream);if(j%4===0)box((x+time*5)%430,y,9+j%44,1+j%2,'#ffd68845')}
 let sunX=key==='storm'?214:303-z*18;glow(sunX,61,64);oval(sunX,61,moon?17:34,moon?17:34,moon?cream:'#ffefaa')
 for(let j=0;j<3;j++)for(let i=0;i<428;i++){let y=84+j*14+sin(i/36+j+z)*10+cos(i/21+z)*5;box(i,y,1,192-y,(green?['#73505c','#55515a','#304543']:moon?['#645390','#393363','#242448']:['#c86a5f','#9f4b51','#662e48'])[j])}
 if(key==='moon'||key==='dream'||key==='return'){
 let op=key==='return'?1-z:key==='dream'?z:1;c.globalAlpha=op
 for(let [xx,h] of [[291,66],[354,39],[190,48]])for(let j=0;j<h;j++){box(xx-j+z*8,114-h+j,2*j,1,'#392953');box(xx-j+z*8,114-h+j,j*1.35,1,j%5?'#947593':'#ab8c98')}
 c.globalAlpha=1
 }
 if(sea){box(0,98,428,94,'#423956');for(let i=0;i<150;i++){let y=i*73%94,x=(i*173+sin(time+y)*9)%430;box(x,98+y,3+i%19,1,abs(x-sunX)<y*.4+12?gold:'#786085')}
 for(let j=0;j<2;j++)at(80+(1-j)*198*z+j*74+90*j*z,149-j*32+sin(time*2+j)*2,()=>{let s=j?.62:1.55;c.scale(s,s);item('boat',0,0)})}
 if(city){for(let j=0;j<6;j++)structure('house',j*84,123,j);for(let j=0;j<7;j++)structure('stall',16+j*69,144,j);if(key==='market'){person(5,248+z*200,157,sin(10*time));for(let j=0;j<7;j++)person([6,8,7][j%3],(j*85+time*55)%486-28,160+10*sin(j),sin(10*time));item('sword',223,164)}
 else for(let j of [-1,1]){let y=159-(1-z)*abs(cos(f*9))*78;oval(207+j*z*85,y,6,6,j>0?cream:ink);glow(207+j*z*85,y,22)}}
 if(green){structure('chapel',316,117);cached('oak',268,125,oak);if(key==='dream')for(let j=0;j<6;j++)animal('sheep',j*31+43,143+sin(j)*9)}
 if(['palms','well','farewell','attack','hawks','rider'].includes(key)){
 for(let i=0;i<9;i++)at(i*56-14,127+sin(i)*6,()=>{let s=.6+.5*abs(cos(i));c.scale(s,s);cached('palm',0,0,palmTree)})
 structure('tent',321,125,2);structure('tent',64,124);if(key==='well')structure('well',218,142)
 }
 if(key==='caravan'||key==='palms')for(let j=0;j<8;j++){let x=235-j*57+z*201;at(x,146+sin(x/48)*7,()=>{animal('camel',0,0,sin(time*9));person(j%3===0?8:j===2?15:7,0,-18)})}
 if(['hawks','attack','rider'].includes(key)){
 let vis=key==='hawks'&&z>.54;
 if(key==='hawks'){for(let j of [-1,1]){let x=215+j*78*cos(z*2.35),y=45+j*18+(j<0?max(0,z-.38)*90:0);for(let a of [-1,1]){line(x,y,x+12*a,y-6+sin(time*8)*7,ink,3);line(x+12*a,y-6+sin(time*8)*7,x+20*a,y-7+sin(time*8)*8,ink,2)}oval(x,y,3,2,ink)}}
 if(vis||key!=='hawks')for(let j=0;j<(key==='rider'?1:10);j++){let x=key==='rider'?415-180*z:460+j*49-z*429,y=142+j%3*8;at(x,y,()=>{c.scale(-1,1);animal(key==='rider'?'white':'horse',0,0,sin(time*15));person(key==='rider'?10:12,0,-17);if(key==='rider')item('sword',12,-28)})
 for(let k=0;k<8;k++)box(x+(k*13+time*67)%55,y-k*2,8,2,'#ffb25f88')}
 if(vis)box(0,0,428,192,'#b4252866')
 }
 if(key==='gold'||key==='treasure'){
 at(214,150,()=>{c.scale(2,2);if(key==='gold'){item('fire',0,1);item('pot',0,-7);person(13,40,-1);person(10,-35,1)}else item('chest',0,0)})
 glow(214,116,76,'#ffb94cca')
 for(let k=0;k<24;k++){let d=(k*7+time*22)%45;star(214+sin(k*3+d/31)*d,126-d,cream,2)}
 if(z>.5){oval(214,103-(z-.5)*68,22,10,gold);oval(214,101-(z-.5)*68,22,9,honey);star(204,97-(z-.5)*68,cream,4)}
 }
 if(key==='cobra'){item('snake',225,139);for(let j=0;j<z*120;j++){let q=j*2*PI/120;box(224+cos(q)*47,140+sin(q)*15,2,2,honey)}person(10,281,140)}
 if(!['caravan','palms','sail','attack'].includes(key)){
 let x=(key==='well'?138+z*54:key==='farewell'?204-z*78:key==='storm'?110+z*219:144),heroID=g.i>=16?15:0
 at(x,166,()=>{c.scale(1.48,1.48);if(key==='storm')c.globalAlpha=clamp(abs(.5-f)*4- .3,0,1);person(heroID,0,0,sin(time*7)*(key==='well'||key==='farewell'?1:0),key==='farewell'?-1:1,key==='moon'||key==='return')})
 if(key==='well'||key==='farewell'){at(234,166,()=>{c.scale(1.5,1.5);person(9,0,0,0,-1)});item('pot',225,168)}
 if(key==='storm')person(12,377,159)
 }
 if(key==='kiss'||key==='storm'){
 let storm=key==='storm',amount=storm?600:100
 if(storm){c.globalAlpha=sin(f*PI)*.92;box(0,0,428,192,'#e28b44');c.globalAlpha=1}
 for(let i=0;i<amount;i++){let x=430-((i*73+time*(storm?250:79)+i%37*time)%430),y=storm?(i*131+sin(time*6+i)*22)%202:122+sin(x/32+i)*13+cos(time+i)*8;box(x,y,storm?8+i%22:i%5,1,i%2?'#ffe9a7ba':storm?'#ac4f3766':'#ffb699')}
 if(!storm)glow(146,129,60*z,'#ffddd799')
 }
 for(let i=0;i<75;i++){let x=i*137%428;box(x,177+sin(x/58)*8+(i%11),16,21,'#191329')}
 if(f<.08||f>.94)box(0,0,428,192,'rgba(20,10,36,'+clamp(f<.08?1-f/.08:(f-.94)/.06,0,1)+')')
 c.restore();c=screenC;if(f>=1)end()
 }
 cutTick(0)
}
