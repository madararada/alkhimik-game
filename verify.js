const fs=require('fs'),vm=require('vm'),assert=require('assert')
let cache={},elements={},timers=[]
const noop=()=>{},ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
class El{
 constructor(id){this.id=id;this.hidden=true;this.style={setProperty:noop};this.classList={toggle:noop};this.children=[];this.getContext=()=>ctx;this.textContent='';this.offsetHeight=50;this.setPointerCapture=noop}
 getBoundingClientRect(){return {width:240,height:96,left:0,top:0}}
 set innerHTML(val){this.html=val;this.children=[];this.nodes={};for(let match of val.matchAll(/id="(\w+)"/g))elements[match[1]]=new El(match[1]);if(val.includes('<canvas')||val.includes('<svg'))this.append(new El())}
 get innerHTML(){return this.html||''}
 get firstChild(){return this.children[0]}
 append(x){this.children.push(x)}
 querySelector(k){return this.nodes[k]||(this.nodes[k]=new El())}
 click(){if(!this.disabled&&this.onclick)this.onclick({stopPropagation:noop})}
}
let D={getElementById:k=>elements[k]||(elements[k]=new El(k)),createElement:()=>new El(),addEventListener:noop,documentElement:new El()}
let box={assert,console,Image:class {},addEventListener:noop,requestAnimationFrame:noop,document:D,innerWidth:812,innerHeight:375,navigator:{},localStorage:{getItem:k=>cache[k]||null,setItem:(k,v)=>cache[k]=v},clearInterval:noop,clearTimeout:noop,setTimeout:(cb,ms)=>{if(ms<2000)timers.push(cb)},flush:()=>{while(timers.length)timers.shift()()},setInterval:noop}
let s=['story.js','world.js','puzzles.js','moments.js','game.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n;')
s=s.replace("let icons=shuffle(","let icons=globalThis.icons=shuffle(")
vm.runInNewContext(s+'\n;('+play.toString()+')()',box)
function play(){
prefs.fast=true
function solve(spec){
 let [kind,name,n]=spec.split(':'),a=$('field').children,b=$('cmd').children
 function tap(x,y){if(tickPuzzle)a[0].onpointerdown({clientX:x,clientY:y})}
 function tick(h){if(tickPuzzle)tickPuzzle(h)}
 let local=0
 if(kind==='pairs')for(let v of new Set(icons))icons.forEach((w,i)=>{if(w===v)a[i].click()})
 else if(kind==='tiles')for(let i=0;i<20;i++)b[0].click()
 else if(kind==='order')name.split(',').forEach(w=>a.find(el=>el.innerHTML===w).click())
 else if(kind==='trade'){for(let i=0;i<+n;i++)a[2].click();b[0].click()}
 else if(kind==='timing'){for(let j=0;j<90&&tickPuzzle;j++){tick(.2);b[0].click()}}
 else if(kind==='route'){for(let j=0;j<20&&tickPuzzle;j++)b[1].click()}
 else if(kind==='wipe'){for(let x=0;x<240;x+=15)for(let y=0;y<96;y+=15)tap(x,y)}
 else if(kind==='flock'){for(let i=0;i<6;i++)tap(27+i%3*49,22+floor(i/3)*40);for(let i=0;i<30;i++)tick(.05)}
 else if(kind==='catch'){for(let i=0;i<3;i++){tick(.6);local+=.6;tap(120+88*sin(local*1.1),46+23*cos(local*1.9))}}
 else if(kind==='dig')a.forEach(e=>e.click())
 else if(kind==='stars'){tick(3.4);for(let j=0;j<4;j++)b[1].click()}
 else if(kind==='ring'||kind==='wind'){for(let i=0;i<9;i++)if(kind==='ring')tap(120+74*cos(PI*i/4),48+35*sin(PI*i/4));else tap(21+i*28,49+24*sin(i*1.3+g.i))}
 else throw Error(spec)
 flush();assert($('modal').hidden,'Puzzle failed '+spec)
}
for(let fps of [30,60,19]){
 let count=0,puzzles=0,sideN=0,lines=0;
 startFresh()
 while(!g.ends){
 let i=g.i,j=g.j,s=story[i].steps[j];if(cinemaClick)cinemaClick()
 assert(!blocked(),i+':'+j)
 if(j===0&&side[i]){
 let o=targets.find(o=>o.type==='side');route(o.x,o.y,o)
 for(let z=0;z<fps*16&&!blocked();z++)control(1/fps)
 assert(!$('modal').hidden,'side '+i);helpSide();solve(side[i][2]);dialogClick();sideN++
 }
 let actTarget=current()
 travel()
 for(let z=0;z<fps*16&&!blocked();z++){control(1/fps);t+=1/fps}
 assert(blocked(),[i,j,hero.x,hero.y,actTarget.x,actTarget.y]);render()
 if(s.game){puzzles++;solve(s.game)}
 while(cutTick)cutTick(.3);while(!$('talk').hidden){
 if(dialogClick)dialogClick();else $('talk').querySelector('.row').children[0].click()
 if(++lines>1000)throw Error('dialog loop')
 }
 count++;assert(g.i!==i||g.j!==j||g.ends,'progress '+i+' '+j);assert(valid(read('auto')),'save '+i+' '+j);assert(valid(g))
 if(count%10===0&&!g.ends){save('s1');loadSlot('s1')}
 }
 assert(g.items.includes('Ларец')&&!g.items.includes('Урим'));assert(count===140);assert(g.ends)
 console.log({fps,count,puzzles,sideN,lines,items:g.items});home()
}
}
