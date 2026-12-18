const $=id=>document.getElementById(id), W=640,H=360, canvas=$('world'), screenC=canvas.getContext('2d'),bg=document.createElement('canvas'),floorC=bg.getContext('2d');
bg.width=W;bg.height=H;
const cover=new Image();cover.src='dusk.png';
const {floor,round,abs,sin,cos,min,max,hypot,PI}=Math, clamp=(n,l,h)=>max(l,min(n,h)), dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
let c=screenC,t=0,V=450,U=210,cx=0,cy=0,objects=[],targets=[],hero={x:320,y:250},goalPath=[],pending=null,focus=false,keys={},joy=[0,0],foot=[],seed=1,sceneKind='',amber=false,indoors=false,forest=false,oasis=false,town=false,sand=false,water=[],fx=[],startT=0,fade=0,gate=[],moveCount=0,face=1,up=false,run=false,prevGoal=0;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function resize(){
 let r=innerWidth/innerHeight;U=round(clamp(440/r,202,350));V=round(U*r);if(V>625){V=625;U=round(V/r)}
 canvas.width=V;canvas.height=U;screenC.imageSmoothingEnabled=false
}
resize();addEventListener('resize',resize)
const ink='#281a32',honey='#ffe095',cream='#fff4c9',red='#be3031',soil='#844332',wood='#ae6040',gold='#efaa4b',pine='#174044',leaf='#26705a',shade='#251c403d';
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function oval(x,y,a,b,q){for(let j=-floor(b);j<=b;j++){let v=round(a*Math.sqrt(1-(j/b)**2));box(x-v,y+j,2*v+1,1,q)}}
function line(x,y,w,h,q,z=1){let l=max(abs(w-x),abs(h-y),1);for(let i=0;i<=l;i++)box(x+(w-x)*i/l,y+(h-y)*i/l,z,z,q)}
function star(x,y,q,s=3){box(x-s,y,2*s+1,1,q);box(x,y-s,1,2*s+1,q);box(x-1,y-1,3,3,q);box(x,y,1,1,cream)}
function glow(x,y,r,col='#ffab4255'){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffb04000');box(x-r,y-r,2*r,2*r,g)}
function at(x,y,fn){c.save();c.translate(round(x),round(y));fn();c.restore()}
function peb(x,y,n){oval(x,y,n,n*.58,ink);oval(x,y-1,n-1,n*.55,'#956057');oval(x-1,y-2,n*.72,n*.38,'#ce8664');box(x-n*.55,y-n*.5,n,1,'#ffd593')}
function palmTree(x,y){at(x,y,()=>{
 for(let j=0;j<39;j++) {let d=sin(j*.085)*4;box(d-4,-j,8,1,ink);box(d-2,-j,5,1,j%5===0?soil:'#bb7240');box(d-2,-j,1,1,honey)}
 for(let i=0;i<11;i++){let dx=(i%2?1:-1)*(10+(i*7)%21),dy=(i%5)*6-12;
 for(let j=0;j<23;j++){let k=j/23,X=k*dx,Y=-39+dy*k-10*sin(k*PI),h=1+6*sin(PI*k)+(j%3);box(X,Y,2,h,pine);box(X,Y,2,h*.6,i%2?leaf:'#41824a');box(X,Y,2,1,'#96ac40')}}
 for(let j=0;j<5;j++)oval(j*2-5,-35+j%2*4,2,3,j%2?soil:gold)
})}
function oak(x,y){
 at(x,y,()=>{for(let i=-1;i<=1;i++){line(-4,0,i*16-4,-3,ink,6);line(-4,-10,i*17-4,-39,ink,9);line(-2,-10,i*17-2,-39,soil,6);line(-2,-10,i*17-2,-39,'#c27a49',2)}
 for(let j=0;j<27;j++){let X=sin(j*3.67)*min(27,j*2),Y=-36-abs(cos(j*2.7))*17+j%3*3;
 oval(X,Y,13,10,pine);oval(X,Y-3,12,8,leaf);oval(X-2,Y-6,9,5,'#61903e');oval(X-4,Y-8,6,3,'#acc04d');box(X+4,Y-3,3,2,'#90ad42');box(X-2,Y-9,3,1,honey)
 }})
}
function person(n,x,y,motion=0,dir=1,back=false){
 let tones=['#ca3735','#eaa537','#a23342','#f2a13c','#946340','#527449','#395b9a','#814c39','#be732e','#129a99','#35304a','#d7bb8c','#315395','#383144','#984439','#e04332'];
 let cloth=tones[n]||'#449d91',hair=n===1||n===6||n===11||n===15?cream:n===7?'#da8139':n===2||n===4||n===5||n===8||n>=9?cloth:'#46212a',skin=n===8||n===14?'#bf6740':'#ed995a',u=round(motion*2);
 at(x,y,()=>{
 c.scale(dir,1);
 for(let i of [-1,1]){box(i*3-2,-7+u*i,4,7,ink);box(i*3-1,-6+u*i,3,4,soil);box(i*3-1,-2+u*i,4,2,ink)}
 c.translate(0,-abs(u));
 if(n===0||n===15){for(let j=0;j<18;j++){box(-5-j,-16+sin(j*.4+t*6)*1.6+j/4,2,4,'#891c3b');box(-5-j,-16+sin(j*.4+t*6)*1.6+j/4,2,2,'#f44934')}}
 for(let j=0;j<=10;j++){let w=(n===0||n===15?6:8)-floor(j/5);box(-w,-6-j,2*w+1,1,ink);box(-w+1,-6-j,w*2-1,1,j<2?soil:n===0?'#874532':cloth);box(-w+2,-6-j,2,1,n===10||n===13?'#63506a':'#ffe0a2')}
 box(-6,-9,12,2,ink);box(1,-9,3,2,gold)
 for(let i of [-1,1]){let Y=-15-u*i;box(i*7-2,Y,5,8,ink);box(i*7-1,Y+1,3,6,n===0||n===15?cream:cloth);box(i*7-1,Y+6,3,2,skin)}
 if(n===0||n===15){line(4,-15,-4,-8,wood,2);box(-7,-10,6,5,soil);box(-7,-10,6,2,gold);line(10,-2,10,-22,ink,2);line(10,-2,10,-22,wood);box(10,-23,5,2,soil);box(13,-22,2,3,wood)}
 oval(0,-22,9,8,ink);oval(0,-23,8,7,hair);
 if(!back){box(-5,-24,12,8,skin);box(-3,-23,10,5,'#ffbf74');box(-3,-21,2,3,ink);box(4,-21,2,3,ink);box(1,-17,2,1,soil);
 if([1,4,6,8,11,13,14].includes(n)){oval(1,-16,5,3,n===1||n===11||n===13?'#ded2ba':hair===cream?'#6c4a4b':ink);box(0,-17,3,1,soil)}
 if(n===10||n===12)box(-6,-18,14,4,cloth)
 }
 if([0,3,7].includes(n)){for(let i=-2;i<=2;i++){let y=-26+i%2;oval(i*3,y,4,4,ink);oval(i*3,y,3,3,hair);box(i*3-1,y-2,3,1,n===7?honey:soil)}}
 else{box(-8,-26,17,3,hair);box(-6,-28,11,1,n===10?'#716585':honey);box(-9,-25,3,9,hair)}
 if(n===1){box(-7,-30,14,4,gold);for(let j=-1;j<2;j++)box(j*6-1,-33,3,4,honey);box(-1,-30,3,3,red)}
 if(n===4){box(-10,-25,21,2,wood)}
 if(n===0||n===15){box(-6,-16,13,3,red);box(-5,-16,9,1,'#ff7643')}
 })
}
function animal(k,x,y,m=0){at(x,y,()=>{
 let sheep=k==='sheep',camel=k==='camel',cl=sheep?cream:camel?'#d38a4a':k==='white'?cream:'#944433',a=sheep?9:14,h=sheep?8:15
 for(let j=0;j<4;j++)box((j<2?-a:a-4)+j%2*4,-h,3,h+round(sin(j*2)*m*2),ink)
 oval(0,-h,a+1,7,ink);oval(0,-h,a,6,cl)
 if(sheep){for(let j=0;j<3;j++)oval(j*5-6,-h-4,4,4,cream);oval(8,-h,4,5,ink);box(9,-h-1,1,1,cream);box(4,-h-6,8,2,'#dad1bb')}
 else {line(10,-h,15,-h-10,ink,6);line(11,-h,16,-h-9,cl,4);oval(20,-h-10,6,4,ink);oval(20,-h-11,6,3,cl);box(17,-h-16,2,4,ink);box(20,-h-12,2,2,ink);if(camel)oval(-3,-h-6,8,6,cl);box(-9,-h-6,16,8,red);box(-9,-h,16,2,honey);line(-14,-h-2,-18,-4,ink,3)}
})}
function masonry(x,y,w,h,color='#c98661'){box(x,y,w,h,soil);for(let i=0;i<h;i+=6)for(let j=0;j<w;j+=11){let b=(floor(i/6)%2)*5;box(x+j-b,y+i,10,5,color);box(x+j-b,y+i,10,1,'#efb975')}}
function structure(kind,x,y,v=0){at(x,y,()=>{
 let col=['#c43e43','#207777','#883858','#9c5037'][v%4];
 if(kind==='tent'){for(let i=0;i<39;i++){let a=round(4+i*.99);box(-a,-42+i,2*a,1,ink);box(-a+2,-42+i,a+8,1,col);if(i>13)box(-a,-42+i,2*a,1,i%10===0?honey:shade);if(i>16)box(-a/3,-42+i,a*.65,1,ink)}box(0,-53,2,14,ink);box(2,-53,13,6,col);line(-41,-5,-49,0,ink);line(41,-5,49,0,ink);box(-12,-5,24,7,wood);box(-9,-4,18,4,honey)}
 else if(kind==='house'||kind==='chapel'){masonry(-37,-49,74,47,kind==='house'?'#efa56d':'#ac7560');box(-37,-47,74,9,shade);
 if(kind==='house'){for(let i=0;i<22;i++){let a=round(25+i*.95);box(-a,-68+i,a*2,1,i%5===0?soil:'#b53835');for(let j=3;j<a*2;j+=6)box(-a+j,-68+i,1,1,'#e46d40')}}
 else {masonry(-13,-78,29,30);oval(1,-65,7,10,ink);box(-17,-80,36,4,soil);box(0,-94,3,15,wood);box(-5,-90,13,3,wood);box(-37,-53,75,5,'#fed287')}
 oval(0,-22,11,13,soil);box(-11,-22,23,22,ink);oval(0,-22,9,11,ink);box(-5,-22,2,17,'#724050');box(-15,-4,30,4,'#df9f78');box(-17,0,34,2,soil)
 for(let i of [-1,1]){box(i*24-5,-33,10,16,soil);box(i*24-4,-32,7,12,ink);box(i*24-3,-31,2,11,gold);box(i*24-5,-21,12,2,wood);box(i*24-8,-18,16,3,leaf)}}
 else if(kind==='stall'){for(let i of [-22,22])box(i,-31,3,31,soil);for(let j=-4;j<=4;j++){let clr=j%2?cream:col;box(j*6-3,-38,6,14,clr);oval(j*6,-25,3,3,clr)}box(-24,-10,50,10,soil);box(-25,-11,52,3,'#da884e');for(let i=-3;i<4;i++){box(i*6,-8,1,8,wood);oval(i*6,-14,3,3,i%2?gold:red)}}
 else if(kind==='well'){oval(0,-2,15,5,soil);box(-15,-13,30,12,'#bc8166');oval(0,-12,16,6,honey);oval(0,-12,12,4,'#26536a');for(let i of [-13,12])box(i,-35,3,23,soil);box(-16,-35,33,3,wood);box(1,-34,1,23,honey);box(-4,-21,10,8,soil);box(-5,-21,12,2,gold)}
 else if(kind==='shelf'){box(-33,-45,66,45,soil);for(let j=0;j<3;j++){box(-32,-44+j*14,64,12,ink);for(let i=-3;i<=3;i++){box(i*9-3,-40+j*14,6,8,i%2?'#6ba5ae':gold);box(i*9-3,-40+j*14,2,7,cream);box(i*9-4,-41+j*14,8,2,honey)}}}
})}
function item(k,x,y){
 if(!isNaN(+k)){person(+k,x,y);return}
 if(['camel','horse','sheep'].includes(k)){animal(k,x,y);return}
 if(k==='tree'){cached('oak',x,y,oak);return}
 if(k==='stall'||k==='tent'){structure(k,x,y,1);return}
 if(k==='water'&&!forest){structure('well',x,y);return}
 at(x,y,()=>{let bob=round(1.7*sin(t*3));
 switch(k){
 case 'book':case 'scroll':case 'note':
 box(-13,-13,26,13,soil);box(-11,-15,22,12,honey);box(-10,-13,20,10,cream);box(0,-14,1,12,wood);for(let i=0;i<3;i++){box(-8,-12+3*i,6,1,wood);box(3,-12+3*i,6,1,wood)}break
 case 'rock':peb(0,-6,12);peb(10,-3,6);break
 case 'heart':oval(-4,-13,5,5,red);oval(4,-13,5,5,red);for(let j=0;j<10;j++)box(-9+j,-12+j,19-2*j,1,red);box(-6,-16,3,2,cream);break
 case 'flower':case 'herb':line(0,0,2,-13,leaf,2);oval(-3,-7,4,2,leaf);oval(4,-5,4,2,pine);for(let i=0;i<6;i++)oval(1+5*sin(i*PI/3),-15+5*cos(i*PI/3),3,3,k==='herb'?'#f99184':cream);oval(1,-15,3,3,gold);break
 case 'glass':case 'pot':oval(0,-8,9,8,k==='pot'?soil:'#59a9bd');box(-5,-19,10,7,k==='pot'?wood:'#97e7e2');box(-7,-19,14,2,honey);box(-5,-12,3,6,cream);box(-7,-6,15,2,gold);break
 case 'bag':case 'money': oval(0,-7,9,7,soil);oval(0,-9,8,7,'#cd793b');box(-5,-19,10,5,wood);box(-6,-15,12,2,ink);oval(0,-8,3,3,honey);break
 case 'flag':case 'sign':box(-1,-30,3,30,soil);if(k==='sign'){box(-11,-24,26,8,wood);box(-9,-23,21,2,honey)}else for(let i=0;i<18;i++)box(i,-30+sin(i*.28+t*4),1,10,i%6===0?gold:red);break
 case 'stones':oval(-5,-5,5,5,ink);oval(-5,-6,4,4,cream);oval(5,-5,5,5,ink);box(3,-8,3,2,'#897391');break
 case 'sword':line(-9,-1,8,-21,ink,4);line(-9,-1,8,-21,cream,2);line(-11,-11,-1,-1,gold,2);break
 case 'chest':case 'wood':box(-13,-14,26,14,ink);for(let i=0;i<3;i++)box(-12,-13+i*4,24,3,wood);box(-9,-14,3,14,gold);box(6,-14,3,14,gold);if(k==='chest')box(-2,-9,5,5,honey);break
 case 'boat':box(-23,-10,46,8,soil);box(-19,-3,38,4,wood);box(0,-42,2,33,ink);for(let j=0;j<25;j++)box(-j*.7,-40+j,round(.7*j),1,cream);break
 case 'fire':for(let i of [-1,1])line(-10,-5+i*4,10,-5-i*4,soil,3);for(let j=0;j<6;j++){let h=5+sin(t*9+j*2)*4;oval(j*3-7,-9,3,h,'#fa5c23');oval(j*3-7,-7,2,h*.6,'#ffe475')}glow(0,-8,40);break
 case 'hawk':case 'butterfly':case 'beetle':for(let i of [-1,1]){let b=k==='hawk'?ink:k==='beetle'?pine:'#f2803f';oval(i*5,-12+bob,5,k==='beetle'?3:4+2*sin(9*t),b);box(i*4,-13+bob,2,1,honey)}oval(0,-11+bob,2,5,ink);break
 case 'snake':oval(0,-4,11,4,pine);oval(5,-13,4,7,leaf);box(5,-16,2,1,gold);break
 case 'wind':for(let i=0;i<3;i++)line(-11+sin(t*4+i)*4,-16+i*5,10,-16+i*5,cream,2);break
 case 'sun':oval(0,-13,10,10,honey);glow(0,-13,24);break
 case 'water':oval(0,-3,17,5,'#1b79a0');box(-10,-4,17,1,cream);break
 case 'shell':oval(0,-7,9,7,cream);for(let j=-2;j<3;j++)line(0,-1,j*4,-11,wood);break
 default:star(0,-12+bob,cream,9);star(0,-12+bob,gold,5)
 }
 })
}
const safe=(x,y)=>x>12&&x<W-12&&y>65&&y<H-14&&!gate.some(g=>((x-g.x)/g.w)**2+((y-g.y)/g.h)**2<1)
function backdrop(){
 c=floorC;let bgcol=forest?'#4b9562':town?'#dc9966':indoors?'#93573f':oasis?'#e4b369':'#efb568';
 box(0,0,W,H,bgcol);
 if(indoors||town){for(let y=0;y<H;y+=indoors?12:9)for(let x=0;x<W+30;x+=indoors?34:18){let q=x-(y%2)*9;box(q,y,indoors?33:17,indoors?11:8,rnd()<.5?'#ffde9322':'#6d354219');box(q,y,14,1,'#ffe29733')}}
 if(indoors){for(let x=22;x<630;x+=211){box(x,130,162,165,soil);box(x+3,133,156,159,'#963748');for(let j=0;j<4;j++){let s=6+j*3;for(let i=0;i<2;i++){box(x+s,130+(i?164-s:s),162-s*2,1,honey);box(x+(i?161-s:s),130+s,1,165-s*2,honey)}}for(let i=0;i<9;i++){let X=x+41+(i%3)*40,Y=171+floor(i/3)*40;for(let k=-15;k<=15;k++)box(X-15+abs(k),Y+k,31-abs(k)*2,1,abs(k)%4?soil:gold)}}masonry(0,0,640,65);box(0,0,W,13,ink)}
 else{
 for(let i=0;i<470;i++){let x=rnd()*W,y=rnd()*H;oval(x,y,5+rnd()*40,1+rnd()*10,rnd()<.5?'#ffdf851a':'#8126590d')}
 if(forest||oasis||town)for(let i=-4;i<W+4;i++){let y=213+42*sin(i/78+g.i%5);box(i,y+rnd()*5,1,29+rnd()*5,forest?'#bf9154':'#ffc17e80');box(i,y+6,1,20,forest?'#d8a560':'#ffd89344')}
 for(let j=0;j<3500;j++){let x=rnd()*W,y=rnd()*H;box(x,y,rnd()*3+1,1,rnd()<.5?'#fff69966':'#7b34463d');if(forest&&j%6===0) {box(x,y,2,3,'#30673e88');box(x+2,y-2,1,4,'#e7e87599');if(j%18===0)box(x,y-2,2,2,j%4?cream:'#f8998b')}}
 for(let i=0;i<W;i++){
 let h=35+6*sin(i*.035);box(i,0,1,h,'#ffc586');box(i,0,1,h*.5,'#ec9379');box(i,h+8*sin(i*.07),1,32,forest?'#346562':'#bd6c55');let y=47+sin(i/27)*7;box(i,y,1,20,forest?'#428053':'#db8053');box(i,y,1,2,forest?'#80a04d':honey);box(i,y+12,1,15,bgcol)
 }
 if(sand&&!oasis){
 for(let f=0;f<6;f++){
 let dx=(f*391+g.i*127)%720-85,dy=106+(f*73+g.i*13)%218
 for(let x=-110;x<120;x++){
 let h=Math.round(Math.cos(x/73)*Math.cos(x/73)*24),y=dy-h
 box(dx+x,y,1,h,'#b743391a');box(dx+x,y,1,1,'#ffecad88')
 if(x%7<3)box(dx+x,y+4,1,1,'#ce55422e')
 }}
 for(let j=0;j<620;j++){let x=rnd()*W,y=rnd()*H;box(x,y,3+rnd()*6,1,'#ffe38940')}
 }
 if(sceneKind==='pyramid')for(let [x,h] of [[85,49],[249,67],[412,58],[548,36]])for(let i=0;i<h;i++){box(x-i,69-h+i,i*2,1,'#9b5654');box(x-i,69-h+i,i*1.38,1,i%4?'#e7995b':gold)}
 if(sceneKind==='port'){box(0,0,W,68,'#2d8d9f');for(let j=0;j<200;j++)box(rnd()*W,rnd()*68,2+rnd()*13,1,'#afe7cf99');box(0,61,W,6,soil);box(0,60,W,2,honey);for(let i=0;i<5;i++)item('boat',80+124*i,55)}
 if(sceneKind==='forest'||oasis){let k=sceneKind==='forest'?1:0;for(let y=0;y<H;y++){let x=round(265+sin(y/45)*31);if(k||y<163){let w=k?33:round(48*Math.sqrt(1-((y-63)/100)**2));if(y<185||y>222)gate.push(...(y%10===0?[{x,y,w:w+2,h:11}]:[]));box(x-w-5,y,2*w+10,1,'#3b7657');box(x-w,y,2*w,1,'#1f858e');box(x-w+6,y,2*w-12,1,'#216482');if(y%3===0){box(x-w+rnd()*w,y,rnd()*w,1,'#6ad9ca');water.push([x,y])}}}
 if(k)for(let i=0;i<10;i++){box(179,184+i*4,128,4,soil);box(179,184+i*4,128,2,'#c47849')}
 }
 }
 if(forest||oasis){
 for(let j=0;j<90;j++){let X=rnd()*W,Y=92+rnd()*276
 if((oasis||sceneKind==='forest')&&abs(X-266)<86)continue
 for(let v=0;v<7;v++){let x=X+rnd()*23,y=Y+rnd()*11;box(x,y,2,2,'#204b4080');box(x,y-2,1,3,'#aabb55');box(x+1,y-1,2,1,'#7c9932')
 if(v%3===0){box(x,y-3,3,2,j%2?'#ff9b72':'#ffe189');box(x+1,y-4,1,2,cream)}}
 }
 }
 c=screenC
}
function build(){
 let a=story[g.i];seed=17+g.i*331;sceneKind=a.land;let is=s=>s.split(' ').includes(sceneKind);
 forest=is('forest green village ruin');oasis=is('oasis well edge');indoors=is('room cafe shop warehouse council abbey tentroom palace');town=is('market empty port town wall');sand=!indoors&&!town&&!forest;
 gate=[];objects=[];water=[];foot=[];goalPath=[];pending=null;focus=false;fx=[];targets=[];backdrop()
 function add(k,x,y,w=0,h=0,v=0){if(w)gate.push({x,y:y-h*.5,w,h});let o={k,x,y,v};objects.push(o);return o}
 function mark(k,x,y,type){let o=add(k,x,y);o.type=type;targets.push(o);return o}
 if(indoors){for(let i=0;i<7;i++)add(i%3===0||is('shop warehouse')?'shelf':'fire',45+i*92,73);for(let i=0;i<4;i++)add('pot',88+i*143,332,11,9)}
 else{
 for(let i=0;i<7;i++){let x=42+i*93,y=70+floor(rnd()*18);
 if((oasis||is('forest'))&&i===2)continue;
 if(is('village market town wall'))add(is('wall')?'chapel':i%3?'house':'stall',x,y,35,13,i)
 else if(is('empty'))add('wood',x,y,15,8)
 else if(is('ruin')&&i===4)add('chapel',x,98,36,16)
 else if(forest)add('tree',x,y,12,8)
 else if(is('war camp oasis well'))add(i%2?'tent':'palm',x,y,i%2?38:9,10,i)
 else if(!is('pyramid port'))add('rock',x,y,12,6)
 }
 for(let i=0;i<11;i++) {let x=15+i*62,y=340+rnd()*19;if(is('forest')&&abs(x-295)<50)continue;add(forest?'tree':oasis||town?'palm':i%3?'rock':'bush',x,y,8,5)}
 if(is('pyramid ridge desert night storm'))for(let i=0;i<14;i++){add(i%3?'bush':'rock',rnd()*610+15,110+rnd()*215,9,6)}
 if(is('green ruin village')&&g.i<5)for(let i=0;i<8;i++)add('sheep',70+rnd()*190,103+rnd()*80)
 if(is('camp night desert')&&g.i<23)for(let i=0;i<5;i++)add('camel',60+i*49,115+sin(i)*10)
 }
 function free(x,y,d=42){for(let i=0;i<400;i++){if(safe(x,y)&&!targets.some(o=>hypot(x-o.x,y-o.y)<d))break;x=40+rnd()*560;y=114+rnd()*193}return [round(x),round(y)]}
 let coords=sceneKind==='forest'?[[158,172],[352,134],[312,240]]:sceneKind==='ruin'?[[150,214],[380,157],[472,217]]:[[117,154],[344,266],[529,144]];
 if(g.i>1&&!is('ruin')){coords=coords.map(([x,y])=>[x-30+floor(rnd()*60),y-23+floor(rnd()*46)]);if(g.i%2)coords.reverse();if(g.i%3===0)coords.push(coords.shift())}
 a.steps.forEach((s,j)=>{let pt=coords[j];if(is('ruin')&&s.who==='tree')pt=[457,149];if(is('ruin')&&s.who==='chest')pt=[424,188];if(is('ruin')&&s.who==='wind')pt=[256,224];mark(s.who,...free(...pt),'main').index=j})
 if(g.i>0){
 if(is('village market town well oasis')){for(let j=0;j<4;j++){let [x,y]=free(75+j*143,120+j%2*142,66);add('stall',x,y,24,7,j)}}
 if(side[g.i])mark('note',...free(63,277,61),'side')
 if(g.i<45)mark('herb',...free(576,284),'herb')
 if(g.i<45)mark('fire',...free(325,150,60),'rest')
 if(is('village town market shop port oasis well camp warehouse green'))mark('stall',...free(200,265,54),'trade')
 if(is('village market town wall oasis well camp war'))mark('door',...free(443,245,65),'door')
 }
 for(let i=0;i<(indoors?2:12);i++){
 let [x,y]=free(26+rnd()*588,118+rnd()*201,41)
 if(is('forest')&&abs(x-260)<70||hypot(x-g.x,y-g.y)<74)continue;
 if(i<3&&(!is('empty wall')&&town||is('oasis well war market')))add('npc',x,y,0,0,[8,5,12][i])
 else add(indoors?'wood':forest?i%2?'bush':'tree':oasis||town?'palm':i%2?'bush':'rock',x,y,9,6)
 }
 hero={x:g.x,y:g.y};if(!safe(hero.x,hero.y)) [hero.x,hero.y]=free(320,220,16);
 up=false;face=1;moveCount=0;camera(true);fade=1;startT=t;
}
function camera(snap=false){let a=snap?1:.16;cx+=a*(clamp(hero.x-V/2,0,W-V)-cx);cy+=a*(clamp(hero.y-U*.57,0,H-U)-cy)}
function current(){return targets[g.j]}
function active(o){return o.type==='main'?o.index===g.j:o.type==='side'?!g.side[g.i]:o.type==='herb'?!g.picked[g.i]:!!o.type}
function shown(o){return !o.type||active(o)}
function near(){return targets.filter(o=>active(o)&&dist(o,hero)<35).sort((a,b)=>dist(a,hero)-dist(b,hero))[0]}
function route(x,y,hit=null){
 goalPath=[];pending=null
 let step=6,n=108, idx=(x,y)=>round(y/step)*n+round(x/step),orig=idx(hero.x,hero.y),Q=[orig],back=new Int32Array(n*62),best=orig,bd=Infinity;back[orig]=-1
 for(let i=0;i<Q.length;i++){
 let p=Q[i],a=p%n*step,b=floor(p/n)*step,d=(x-a)**2+(y-b)**2
 if(d<bd){bd=d;best=p;if(bd<14)break}
 for(let k of [1,-1,n,-n,n+1,n-1,1-n,-n-1]){let z=p+k;if(!back[z]&&safe(z%n*step,floor(z/n)*step)&&safe((a+z%n*step)*.5,(b+floor(z/n)*step)*.5)){back[z]=p;Q.push(z)}}
 }
 for(let p=best;p!==orig;p=back[p])goalPath.unshift({x:p%n*step,y:floor(p/n)*step})
 if(hit&&bd<34*34)pending=hit
}
function control(dt){
 let x=joy[0]+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),y=joy[1]+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),d=hypot(x,y),auto=d<.12;
 if(!auto){goalPath=[];pending=null}
 while(auto&&goalPath.length&&dist(hero,goalPath[0])<.2)goalPath.shift();if(auto&&goalPath.length){x=goalPath[0].x-hero.x;y=goalPath[0].y-hero.y;d=hypot(x,y)}
 run=d>.12;
 if(run){
 let speed=(g.mount?117:auto||d>.74?87:49)*(g.stam<4||g.water<3?.69:1)*(focus?.72:1),l=speed*dt;
 if(auto)l=min(l,d);
 let dx=x*l/d,dy=y*l/d;if(abs(dx)>.05)face=Math.sign(dx);up=dy<-.25*l
 if(auto||safe(hero.x+dx,hero.y+dy)){hero.x+=dx;hero.y+=dy}
 else if(auto){goalPath=[];pending=null}
 else{if(safe(hero.x+dx,hero.y))hero.x+=dx;if(safe(hero.x,hero.y+dy))hero.y+=dy}
 if(auto&&d<=l+.05)goalPath.shift()
 g.x=hero.x;g.y=hero.y;g.stam=max(0,g.stam-dt*(speed>70?3:.2));g.water=max(0,g.water-dt*(sand?1.15:.4));if(!g.water)g.hp=max(15,g.hp-dt*1.5)
 moveCount+=l;
 if(!foot.length||dist(foot.at(-1),hero)>9){foot.push({x:hero.x,y:hero.y,t});if(foot.length>24)foot.shift();stepSound()}
 }else g.stam=min(100,g.stam+dt*11)
 if(pending&&dist(hero,pending)<27){let o=pending;goalPath=[];pending=null;interact(o)}
 else if(!goalPath.length&&pending){let o=pending;pending=null;if(dist(hero,o)<35)interact(o)}
 camera();fade=max(0,fade-dt*1.9)
}
function drawObj(o){let {x,y,k,v}=o;if(k==='npc'){person(v,x+sin(t*.72+y)*12,y,sin(t*4),cos(t*.72+y)>0?1:-1);return}
 if(k==='palm'){cached('palm',x,y,palmTree);return}
 if(k==='bush'){for(let j=-2;j<=2;j++)line(x,y,x+j*4,y-8+abs(j)*2+sin(t*2+x),j%2?leaf:'#939843',2);return}
 if(k==='door'){structure(oasis||sand?'tent':'house',x,y,v);return}
 if(['house','shelf','chapel'].includes(k))structure(k,x,y,v);else item(k,x,y)
}
function markAt(o){let h=o.k==='tree'?72:o.k==='door'?70:['tent','stall','water'].includes(o.k)?43:!isNaN(+o.k)||o.k==='camel'||o.k==='horse'?36:27;
 let x=round(o.x),y=round(o.y-h+sin(t*3)*2),main=o.type==='main',col=main?honey:o.type==='side'?'#7af7e7':'#fde8c6';
 if(main){glow(x,y,20);if(focus){glow(o.x,o.y,45);for(let j=0;j<6;j++)star(x+19*sin(j*1.04+t),o.y-14+12*cos(j*1.04+t),cream,2)}}
 if(main||o.type==='side')for(let j=-7;j<=7;j++){let r=7-abs(j);box(x-r,y+j,r*2+1,1,ink);if(r>1)box(x-r+1,y+j,2*r-1,1,col);if(r>3)box(x-r+3,y+j,2*r-5,1,main?red:pine)}
 else star(x,y,col,2)
}
function render(){
 c=screenC;let X=round(cx),Y=round(cy);
 c.drawImage(bg,X,Y,V,U,0,0,V,U);c.save();c.translate(-X,-Y)
 for(let [x,y] of water)box(x+sin(t*.7+y)*13,y,6,1,'#96e9cd')
 for(let f of foot)if(t-f.t<4)box(f.x,f.y,3,2,shade)
 for(let j=0;j<goalPath.length;j+=3)box(goalPath[j].x,goalPath[j].y,2,2,cream)
 let visible=objects.filter(o=>shown(o)&&o.x>=X-60&&o.x<X+V+60&&o.y>=Y-5&&o.y<Y+U+96);
 let all=visible.concat(hero).sort((a,b)=>a.y-b.y)
 for(let o of all){let large=['door','tree','house','tent','stall','chapel','palm'].includes(o.k);oval(o.x+(large?8:2),o.y,large?24:10,large?6:3,shade)}
 for(let o of all){if(o===hero){let m=run?sin(moveCount*.35):0;
 if(g.mount)at(o.x,o.y,()=>{c.scale(face,1);animal(g.items.includes('Конь')?'horse':'camel',0,0,m)})
 person(g.i===0?10:g.i>=16?15:0,o.x,o.y-(g.mount?18:0),m,face,up)
 }else{if(o.y>=hero.y&&abs(o.x-hero.x)<43&&o.y-hero.y<85)c.globalAlpha=.27;drawObj(o);c.globalAlpha=1}}
 let hour=clock(),night=hour<6||hour>=20
 if(night)box(X,Y,V,U,'#1410447a');else if(hour>=17||hour<8)box(X,Y,V,U,'#b031422d')
 if(focus)box(X,Y,V,U,'#19204477')
 for(let o of visible)if(['fire','tent','door','house'].includes(o.k))glow(o.x,o.y-12,33+sin(t*6)*3)
 if(night||focus)glow(hero.x,hero.y-12,45,'#ffba6222')
 let a=current(),dx=a.x-hero.x,dy=a.y-hero.y;
 if(focus){let n=hypot(dx,dy);for(let i=10+t*20%9;i<n;i+=9)box(hero.x+dx*i/n,hero.y+dy*i/n,2,2,honey)}
 if(!indoors&&!night&&g.i<38){
 for(let j=0;j<4;j++){
 let x=(t*20+j*15)%820-68+X,y=Y+63+sin(t*.8+j)*6+j*4
 for(let a of [-1,1])line(x,y,x+5*a,y+sin(t*7+j)*3-1,ink)
 }
 }
 if(forest||oasis){for(let j=0;j<23;j++){let x=(j*167+sin(t+j)*8)%W,y=(j*129+cos(t*.71+j)*5)%H;if(night&&sin(t*2+j)>.12){box(x,y,2,1,honey);glow(x,y,6)}else if(!night)box(x,y,2,1,'#fff797')}}
 for(let o of visible)if(active(o))markAt(o)
 c.restore()
 let storm=sceneKind==='storm';if(storm)box(0,0,V,U,'#fbb44739')
 for(let i=0;i<(storm?250:32);i++){let x=(i*173+t*(storm?142:6+i%8))%V,y=(i*391+sin(t*1.2+i)*6)%U;box(x,y,storm?11:1,1,(i%3===0||storm)?'#fff59caa':'#fff6bb55')}
 let ax=a.x-X,ay=a.y-Y-22;
 if(ax<14||ay<36||ax>V-14||ay>U-15){
 let ratio=min((V/2-26)/abs(ax-V/2),(U/2-44)/abs(ay-U/2))
 at(V/2+(ax-V/2)*ratio,U/2+(ay-U/2)*ratio,()=>{c.rotate(Math.atan2(ay-U/2,ax-V/2));oval(0,0,8,8,ink);for(let i=-4;i<=4;i++)box(-2,i,7-abs(i)*1.4,1,honey)})
 }
 if(fade)box(0,0,V,U,'rgba(24,12,40,'+fade+')')
}
let coverCache=null;function titleDraw(){
 c=screenC;box(0,0,V,U,'#190d29')
 let portrait=V<U,ratio=cover.naturalWidth/cover.naturalHeight
 if(cover.naturalWidth){
 let w=max(U*ratio*.95,V),h=U;
 if(!coverCache||coverCache.width!==V||coverCache.height!==U){
 coverCache=document.createElement('canvas');coverCache.width=V;coverCache.height=U;let painter=coverCache.getContext('2d');painter.imageSmoothingEnabled=false;painter.drawImage(cover,round((V-w)*.733),0,round(w),h)
 }
 c.drawImage(coverCache,0,0)
 }
 for(let i=0;i<56;i++){
 let x=i*157%V,y=i*319%round(U*.29);
 if(sin(i*239+t*1.5)>.74){if(i%6===0)star(x,y,'#ffe3bd',2);else box(x,y,1,1,'#ffdc9cbd')}
 }
 for(let i=0;i<55;i++){let x=((i*173-t*(7+i%9))%V+V)%V,y=U*.64+(i*157%(U*.36))+sin(t+i)*4;box(x,y,i%9===1?2:1,1,i%3?'#ffc0697d':'#ffb35a45')}
}

const spriteCache={}
function cached(key,x,y,draw){
 if(!spriteCache[key]){const cv=document.createElement('canvas'),prior=c;cv.width=104;cv.height=85;c=cv.getContext('2d');draw(52,76);c=prior;spriteCache[key]=cv}
 c.drawImage(spriteCache[key],round(x)-52,round(y)-76)
}
