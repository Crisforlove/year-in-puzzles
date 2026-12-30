(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var C=window.YEAR_CONFIG,E=window.EVENTS,stage=$("#stage"),strip=$("#strip"),pages=$$(".pg"),N=pages.length;
var W=0,H=0,cur=0,pos=0,raf=0,NS="http://www.w3.org/2000/svg",calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
function el(t,a,p){var e=document.createElement(t);for(var k in a)k==="text"?e.textContent=a[k]:e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function sv(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
strip.style.setProperty("--n",N);
pages.forEach(function(p,i){p.style.top="calc(var(--H)*"+i+")";$$(".a",p).forEach(function(a,j){a.style.setProperty("--i",j)})});

/* 一条线从封面走到最后。每屏一段，坐标是该屏的百分比，首尾相接。 */
var COVER="M62 57.5 C93 57.5 96 66 72 69 S6 70 9 78 S70 80 88 84 S70 93 50 100";
var SEG=[null,
"M50 0 C50 4 3 2 3 12 S2.5 60 3 76 S2.5 94 3 100",
"M3 0 C3 5 97 0 97.5 10 S97 60 97.5 78 S97 94 97 100",
"M97 0 C97.5 30 98 60 97.5 80 S97 94 97 100",
"M97 0 C97.5 30 97 60 97.5 80 S97 94 97 100",
"M97 0 C97 5 88 3 80 8 S70 16 78 16 S88 7 93 12 S97.5 60 97.5 78 S97 94 97 100",
"M97 0 C97.5 30 97 60 97.5 80 S97 94 97 100",
"M97 0 C97.5 30 97 60 97.5 80 S97 94 97 100",
"M97 0 C97 5 3 0 3 8 L3 90 C3 95 3 97 3 100",
"M3 0 C3 5 92 1 95 8","M95 0"];
var line=sv("svg",{id:"line"},strip),LC=["","","","","#1259af","","","","#0a1c33",""],segs=SEG.map(function(d,i){return sv("path",LC[i]?{style:"stroke:"+LC[i]}:{},line)}),lens=[];
function scale(d,oy){var i=0;return d.replace(/-?\d+(\.\d+)?/g,function(n){return i++%2?(n/100*H+oy).toFixed(1):(n/100*W).toFixed(1)})}

/* 音乐：手机浏览器要等第一次触摸才允许出声；点右上角可关 */
var bgm=$("#bgm"),snd=$("#snd"),want=true,ac=null,vt=0;bgm.volume=.8;
function ctx(){if(!ac){var A=window.AudioContext||window.webkitAudioContext;if(A)ac=new A()}if(ac&&ac.state!=="running")ac.resume();return ac}
function play(){if(!want||document.hidden)return;var p=bgm.play();if(p&&p.catch)p.catch(function(){})}
["playing","pause"].forEach(function(n){bgm.addEventListener(n,function(){snd.setAttribute("aria-pressed",String(!bgm.paused))})});
["touchend","click","keydown"].forEach(function(n){document.addEventListener(n,function(e){if(e.target.closest&&e.target.closest("#snd"))return;if(want){ctx();if(bgm.paused)play()}},true)});
snd.onclick=function(){want=bgm.paused;if(want){ctx();play()}else bgm.pause()};
document.addEventListener("visibilitychange",function(){if(document.hidden)bgm.pause();else play()});
document.addEventListener("WeixinJSBridgeReady",play);play();
var SC=[62,64,66,69,71,74,76,78,81,83,86,88];
function note(i,dl){if(!want||!ac||ac.state!=="running")return;var t=ac.currentTime+(dl||0),f=440*Math.pow(2,(SC[(i%12+12)%12]-69)/12);[[1,.2,1.1],[3.93,.045,.2]].forEach(function(h){var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*h[0];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(h[1],t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+h[2]);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+h[2]+.02)})}

/* 封面：按住圆点，把线画到十二月 */
var draw=$("#draw"),ds=sv("svg",{},draw),ghost=sv("path",{fill:"none",stroke:"rgba(169,189,214,.45)","stroke-width":2,"stroke-dasharray":"2 9","stroke-linecap":"round"},ds),ink=sv("path",{fill:"none",stroke:"#ffd84d","stroke-width":3.2,"stroke-linecap":"round"},ds),dots=sv("g",{},ds),knob=sv("g",{id:"knob"},ds),prog=0,hold=false;
sv("circle",{r:30,fill:"#ffd84d","class":"halo"},knob);sv("circle",{r:15,fill:"#ffd84d"},knob);sv("circle",{r:34,fill:"transparent"},knob);
var hint=el("div",{"class":"hint",text:"按住圆点，画到 12 月"},draw),END=.93,L0=1;
function setProg(p){var was=Math.floor(prog/END*12),now=Math.floor(p/END*12);if(now>was&&now<=12)note(now-1);prog=p;ink.style.strokeDashoffset=L0*(1-p);var q=ghost.getPointAtLength(L0*p);knob.setAttribute("transform","translate("+q.x+" "+q.y+")");
  $$("g",dots).forEach(function(g,i){g.setAttribute("opacity",p>=END*(i+.2)/12?1:.45)});hint.style.opacity=p>.06?0:1}
function layCover(){var d=scale(COVER,0);ghost.setAttribute("d",d);ink.setAttribute("d",d);L0=ghost.getTotalLength();ink.style.strokeDasharray=L0;dots.textContent="";
  for(var i=0;i<12;i++){var q=ghost.getPointAtLength(L0*END*(i+1)/12.6),g=sv("g",{},dots);sv("circle",{cx:q.x,cy:q.y,r:4,fill:"#fff"},g);var t=sv("text",{x:q.x,y:q.y-12,fill:"#fff","font-size":14,"text-anchor":"middle"},g);t.textContent=i+1}
  setProg(prog)}
function xy(e){var r=stage.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function near(p){var a=ghost.getPointAtLength(L0*prog);return Math.hypot(a.x-p.x,a.y-p.y)<56}
draw.addEventListener("pointerdown",function(e){if(near(xy(e))){hold=true;draw.setPointerCapture(e.pointerId);e.stopPropagation()}});
draw.addEventListener("pointermove",function(e){if(!hold)return;var p=xy(e),b=prog,bd=1e9;
  for(var k=Math.max(0,prog-.06);k<=Math.min(1,prog+.09);k+=.004){var q=ghost.getPointAtLength(L0*k),d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;b=k}}
  if(bd<110)setProg(b);if(prog>=END){hold=false;finish()}});
["pointerup","pointercancel"].forEach(function(n){draw.addEventListener(n,function(){hold=false})});
function finish(){var s=prog,t0=performance.now();(function f(t){var k=Math.max(0,Math.min(1,(t-t0)/350));setProg(s+(1-s)*k);if(k<1)requestAnimationFrame(f);else go(1)})(t0)}

function ease(t){return 1-Math.pow(1-t,3)}
function paint(){strip.style.transform="translate3d(0,"+(-pos*H)+"px,0)"}
var seen={};
function trace(i){if(!SEG[i]||seen[i]||!lens[i])return;seen[i]=1;var p=segs[i];p.style.visibility="visible";p.style.transition="none";p.style.strokeDashoffset=lens[i];p.getBoundingClientRect();p.style.transition="stroke-dashoffset "+(calm?.01:1.9)+"s cubic-bezier(.45,.05,.3,1)";p.style.strokeDashoffset=0}
function enter(i){pages.forEach(function(p,j){p.classList.toggle("on",j===i);p.inert=j!==i});trace(i);$("#nextbtn").hidden=i===0||i>=N-2;$("#nextbtn").style.color=i===4||i===8?"#0a1c33":"#fff";if(i===2)countUp();if(location.hash.slice(1)!=i)history.replaceState(null,"","#"+i)}
function go(i,quick){i=Math.max(0,Math.min(N-1,i));if(i>0&&prog<1)setProg(1);cancelAnimationFrame(raf);if(document.activeElement&&document.activeElement.blur&&i!==cur)document.activeElement.blur();
  var from=pos,t0=performance.now(),dur=quick||calm?1:Math.max(320,620*Math.min(1,Math.abs(i-from)+.25)),ch=i!==cur;cur=i;if(ch)enter(i);
  (function f(t){var k=Math.max(0,Math.min(1,(t-t0)/dur));pos=from+(i-from)*ease(k);paint();if(k<1)raf=requestAnimationFrame(f)})(t0)}

/* 翻页：跟手，松手带速度 */
var g=null;
stage.addEventListener("touchstart",function(e){if(!$("#result").hidden||hold||e.touches.length>1||e.target.closest("#cards,#knob,textarea,input"))return;
  g={y:e.touches[0].clientY,x:e.touches[0].clientX,t:e.timeStamp,p:pos,sc:e.target.closest("[data-scroll]"),on:false};if(!g.sc)cancelAnimationFrame(raf)},{passive:true});
stage.addEventListener("touchmove",function(e){if(!$("#result").hidden)return;if(!g){if(!e.target.closest("textarea"))e.preventDefault();return}
  if(g.sc)return;e.preventDefault();if(hold){g=null;return}
  var dy=e.touches[0].clientY-g.y;if(!g.on&&Math.abs(dy)<8)return;g.on=true;var p=g.p-dy/H;if(p<0)p*=.3;if(p>N-1)p=N-1+(p-N+1)*.3;pos=p;paint()},{passive:false});
stage.addEventListener("touchend",function(e){if(!g)return;var s=g;g=null;if(s.sc)return;if(!s.on){if(Math.abs(pos-cur)>.001)go(cur);return}
  var dy=s.y-e.changedTouches[0].clientY,v=dy/Math.max(1,e.timeStamp-s.t);go(cur+(Math.abs(dy)>H*.17||Math.abs(v)>.35?(dy>0?1:-1):0))});
stage.addEventListener("touchcancel",function(){if(g){g=null;go(cur)}});
var wl=0;stage.addEventListener("wheel",function(e){if(!$("#result").hidden||e.target.closest("[data-scroll]"))return;if(Date.now()-wl<850||Math.abs(e.deltaY)<12)return;wl=Date.now();go(cur+(e.deltaY>0?1:-1))},{passive:true});
addEventListener("keydown",function(e){if(!$("#result").hidden||/TEXTAREA|INPUT/.test(e.target.tagName))return;if(e.key==="ArrowDown"||e.key==="PageDown")go(cur+1);if(e.key==="ArrowUp"||e.key==="PageUp")go(cur-1);if(cur===5&&e.key==="ArrowRight")fling(1);if(cur===5&&e.key==="ArrowLeft")fling(-1)});
$("#nextbtn").onclick=function(){go(cur+1)};$("[data-next]").onclick=function(){go(cur+1)};

/* 场次 */
function kind(e){return e.host!=="好奇象图书馆"?"#8fe3d0":/谜题/.test(e.name)?"#ffd84d":"#ff8a6b"}
var counted=false;
function countUp(){if(counted)return;counted=true;var t0=performance.now()+350,o=$("#total");if(calm){o.textContent=E.length;return}(function f(t){var k=Math.max(0,Math.min(1,(t-t0)/1500));o.textContent=Math.round(E.length*ease(k));if(k<1)requestAnimationFrame(f)})(t0)}
$("#total").textContent=E.length;
for(var m=1;m<=12;m++)(function(m){var c=el("div",{},$("#cal"));E.filter(function(e){return e.m===m}).reverse().forEach(function(e){var b=el("button",{"aria-label":e.m+"月"+e.day+"日 "+e.name},c);b.style.setProperty("--d",e.id);b.style.setProperty("--c",kind(e));b.onclick=function(){ctx();note(e.m-1);$$("#cal .sel").forEach(function(x){x.classList.remove("sel")});b.classList.add("sel");var o=$("#calinfo");o.textContent=e.m+" 月 "+e.day+" 日，"+e.host;o.appendChild(el("br"));o.appendChild(el("b",{text:e.name}));o.appendChild(document.createTextNode("　"+e.what))}});el("span",{text:m},c)})(m);

/* 扫雷：3 月 20 日帆书现场大屏上的原题，唯一解 */
var MN={"0,0":1,"0,3":1,"1,4":1,"2,1":3,"2,2":3,"2,3":3,"3,4":2,"4,0":1,"4,1":1,"4,2":1},mines={},won=false,bd=$("#board"),cell={};
for(var r=0;r<5;r++)for(var c=0;c<5;c++)(function(k){if(MN[k])cell[k]=el("span",{text:MN[k]},bd);else{var b=cell[k]=el("button",{"aria-pressed":"false","aria-label":"第"+(r+1)+"行第"+(c+1)+"列"},bd);el("i",{},b);b.onclick=function(){if(won)return;mines[k]=!mines[k];ctx();note(mines[k]?Object.keys(mines).length+3:1);b.setAttribute("aria-pressed",String(!!mines[k]));check()}}})(r+","+c);
function check(){var ok=true,over=false;for(var k in MN){var p=k.split(",").map(Number),n=0;for(var i=-1;i<2;i++)for(var j=-1;j<2;j++)if(mines[(p[0]+i)+","+(p[1]+j)])n++;cell[k].className=n===MN[k]?"met":n>MN[k]?"over":"";if(n!==MN[k])ok=false;if(n>MN[k])over=true}
  var o=$("#mineinfo");if(ok){won=true;[4,5,7,8,10].forEach(function(n,i){note(n,.1+i*.09)});bd.classList.add("win");burst();o.innerHTML="<b>全对。你也可以上台讲了。</b>"}else o.textContent=over?"红色的数字，周围雷太多了":"数字变灰，说明它周围的雷数对了"}


function burst(){if(calm)return;var b=bd.getBoundingClientRect(),o=stage.getBoundingClientRect(),cs=["#ffd84d","#ff8a6b","#8fe3d0","#fff","#4b9bff"];for(var i=0;i<56;i++)(function(i){var e=el("i",{"class":"conf"},stage),a=Math.random()*6.3,d=70+Math.random()*190;e.style.cssText="left:"+(b.left-o.left+b.width/2)+"px;top:"+(b.top-o.top+b.height/2)+"px;background:"+cs[i%5]+";width:"+(6+i%4*2)+"px;height:"+(i%3?7:12)+"px";
  e.animate([{transform:"translate(0,0)",opacity:1},{transform:"translate("+Math.cos(a)*d+"px,"+(Math.sin(a)*d-90)+"px) rotate("+a*200+"deg)",opacity:1,offset:.45,easing:"ease-in"},{transform:"translate("+Math.cos(a)*d*1.25+"px,"+(Math.sin(a)*d+260)+"px) rotate("+a*420+"deg)",opacity:0}],{duration:1700+Math.random()*700,easing:"cubic-bezier(.1,.8,.3,1)"}).onfinish=function(){e.remove()}})(i)}

/* 每种题型一个小图案，40x40 */
var G='<path d="M5 5h30v30H5zM15 5v30M25 5v30M5 15h30M5 25h30" opacity=".35"/>',
D=function(x,y,t){return '<text x="'+x+'" y="'+(y+3.4)+'">'+t+'</text>'},O=function(x,y,r,f){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+(f?' class="'+f+'"':'')+'/>'},B=function(x,y,w,h){return '<path class="f" d="M'+x+' '+y+'h'+(w||10)+'v'+(h||10)+'h-'+(w||10)+'z"/>'};
var ICON={
"珍珠":G+'<path class="k" d="M10 10H30V20H20V30H10z"/>'+O(10,10,4,"f")+O(30,15,0)+O(20,30,4,"w"),
"数墙":G+B(15,5)+B(15,15)+B(5,15)+B(25,25)+D(10,10,2)+D(30,20,3),
"回转滑雪":G+'<path class="k" d="M5 5l10 10M25 5l-10 10M25 5l10 10M15 15l-10 10M15 25l10-10M35 15l-10 10M5 25l10 10M25 25l-10 10M25 35l10-10"/>',
"帐篷":'<path class="k" d="M4 32L15 13l11 19zM15 13v19"/><path d="M31 33v-9"/>'+O(31,16,7,"y"),
"扫雷":G+O(20,20,5,"f")+'<path class="k" d="M20 12v16M12 20h16"/>'+D(10,10,1)+D(30,30,1),
"温度计":'<path class="k" d="M10 30V12a5 5 0 0 1 10 0"/><path d="M6 25V12a9 9 0 0 1 18 0h-6"/>'+O(10,30,6,"f")+'<path d="M30 8v24M27 12h6M27 20h6M27 28h6"/>',
"点灯":O(20,20,6,"y")+'<path class="k" d="M20 4v7M20 29v7M4 20h7M29 20h7"/>'+B(4,4,8,8)+B(28,28,8,8),
"数一":G+B(5,5)+B(25,15)+B(15,25)+D(20,10,3)+D(10,20,1)+D(30,30,2)+D(20,20,4),
"开胃菜":G+B(5,5)+B(5,15)+B(5,25)+B(15,25)+D(20,15.5,3)+D(27,20,1),
"星之战":'<path d="M5 5h30v30H5z" opacity=".35"/><path class="y" d="M20 8l3.6 7.8 8.4 1-6.200 5.800 1.700 8.400L20 26.800 12.500 31l1.700-8.400L8 16.800l8.400-1z"/>',
"黑白配":G+O(10,10,3.6,"f")+O(20,10,3.6,"w")+O(30,10,3.6,"f")+O(10,20,3.6,"w")+O(20,20,3.6,"f")+O(30,20,3.6,"w")+O(10,30,3.6,"f")+O(20,30,3.6,"w")+O(30,30,3.6,"w"),
"数桥":'<path class="k" d="M10 9h20M10 12h20M10 10v20M30 10v20"/>'+O(10,10,6,"w")+O(30,10,6,"w")+O(10,30,6,"w")+O(30,30,6,"w")+D(10,10,3)+D(30,10,3)+D(10,30,1)+D(30,30,1),
"周游世界":G+B(15,15)+'<path class="k" d="M10 10H30V30H10z"/>',
"出入平安":'<path d="M5 5h30v30H5zM20 5v12H5M20 17v18" opacity=".6"/><path class="k" d="M10 12h20v16H12v-5"/>',
"数回":O(10,10,1.300,"f")+O(20,10,1.300,"f")+O(30,10,1.300,"f")+O(10,30,1.300,"f")+O(30,30,1.300,"f")+'<path class="k" d="M10 10H20V20H30V30H10z"/>'+D(15,25,2)+D(25,14,2),
"四风":G+O(20,20,5.500,"w")+D(20,20,4)+'<path class="k" d="M20 14V6M20 26v8M14 20H6M26 20h8"/>',
"缝衣服":'<path d="M5 5h30v30H5zM19 5v14h-6v16" opacity=".6"/><path class="k" d="M14 12h11M9 27h11"/>'+O(13,12,3,"f")+O(26,12,3,"f")+O(8.500,27,3,"f")+O(20,27,3,"f"),
"填矩形":'<path class="k" d="M5 5h30v30H5zM25 5v20M5 25h30M15 25v10"/>'+D(15,15,4)+D(30,15,2)+D(10,30,1)+D(25,30,2),
"回头路":'<path class="k" d="M6 33V12a7 7 0 0 1 14 0v14a7 7 0 0 0 14 0V10M29 14l5-6 5 6"/>'};
$("#tn").textContent=TYPES.length;TYPES.concat("明年继续").forEach(function(t,i){var c=el("div",{},$("#types"));c.style.setProperty("--d",i);if(ICON[t])c.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true">'+ICON[t]+'</svg>';else el("b",{text:"?"},c);el("span",{text:t},c)});

/* 灯笼：点一下会晃 */
[["#ffd84d",12,46,1],["#ff9d7a",34,80,.8],["#fff0c2",57,38,.9],["#8fe3d0",76,86,.72],["#ffd84d",91,44,.86]].forEach(function(l,i){var b=el("div",{"class":"lamp",style:"left:"+l[1]+"%;--l:"+l[2]+"px;--k:"+l[3]+";--c:"+l[0]+";--d:"+i},$("#lamps"));b.innerHTML="<u></u><b></b><s></s>";b.addEventListener("click",function(){b.animate([{rotate:"0deg"},{rotate:"16deg"},{rotate:"-12deg"},{rotate:"7deg"},{rotate:"-3deg"},{rotate:"0deg"}],{duration:1800,easing:"ease-in-out"})})});

/* 照片堆 */
var cards=$("#cards"),top_=0,cd=null;
DECK.forEach(function(d){var f=el("figure",{},cards);el("img",{src:"img/"+d[0]+".jpg",alt:d[1]+"，"+d[2],draggable:"false"},f)});
var figs=$$("figure",cards);
function stack(dx,anim){var n=figs.length;figs.forEach(function(f,i){var z=(i-top_+n)%n,k=z===0?0:Math.min(z,3)-Math.min(1,Math.abs(dx)/160);f.style.transition=anim?"transform .45s cubic-bezier(.2,.8,.2,1),opacity .3s":"none";f.style.zIndex=n-z;f.style.opacity=z>3?0:1;
  f.style.transform=z===0?"translate("+dx+"px,"+Math.abs(dx)*.06+"px) rotate("+dx*.045+"deg)":"translate("+(z%2?1:-1)*k*3+"px,"+k*9+"px) rotate("+(z%2?1:-1)*k*1.5+"deg) scale("+(1-k*.025)+")"});
  $("#blur").style.backgroundImage="url(img/b"+DECK[top_][0]+".jpg)";$("#ct").textContent=DECK[top_][1];$("#cd").textContent=DECK[top_][2]}
var fly=false;
function fling(s){if(fly)return;fly=true;var f=figs[top_];f.style.transition="transform .3s ease-in";f.style.transform="translate("+(-s*W*1.25)+"px,30px) rotate("+(-s*18)+"deg)";setTimeout(function(){top_=(top_+1)%figs.length;stack(0,true);f.style.transition="none";fly=false},calm?10:270)}
cards.addEventListener("pointerdown",function(e){if(fly)return;cd={x:e.clientX,y:e.clientY,t:e.timeStamp};cards.setPointerCapture(e.pointerId)});
cards.addEventListener("pointermove",function(e){if(!cd||fly)return;var dx=e.clientX-cd.x,dy=e.clientY-cd.y;if(!cd.ax&&Math.hypot(dx,dy)>8)cd.ax=Math.abs(dx)>=Math.abs(dy)?"x":"y";if(cd.ax==="x")stack(dx,false);else if(cd.ax==="y"){pos=cur-dy/H;cancelAnimationFrame(raf);paint()}});
cards.addEventListener("pointerup",function(e){if(!cd)return;var s=cd;cd=null;var dx=e.clientX-s.x,dy=e.clientY-s.y,dt=Math.max(1,e.timeStamp-s.t);
  if(s.ax==="y"){go(cur+(Math.abs(dy)>H*.17||Math.abs(dy/dt)>.35?(dy<0?1:-1):0));return}
  if(!s.ax||Math.abs(dx)>70||Math.abs(dx/dt)>.4)fling(dx>0?-1:1);else stack(0,true)});
cards.addEventListener("pointercancel",function(){cd=null;stack(0,true);go(cur)});

/* 伙伴：数桥 */
var P=[["好奇象图书馆",50,48,1],["帆书",50,8],["新公园",86,8],["桃源村",14,8],["海底捞",14,48],["USANA",86,48],["宇宙客厅",86,86],["福州鼓山新区教育集团",50,86,0,"福州鼓山新区\n教育集团"],["更年期咖啡馆社区",14,86,0,"更年期\n咖啡馆社区"]],BR=[[0,1],[1,2],[1,3],[0,4],[0,5],[5,6],[0,7],[4,8]];
var is=$("#isles"),isv=sv("svg",{viewBox:"0 0 100 100",preserveAspectRatio:"none"},is);
BR.forEach(function(b,i){var p=P[b[0]],q=P[b[1]];sv("line",{x1:p[1],y1:p[2],x2:q[1],y2:q[2],pathLength:1,style:"--d:"+i+";stroke-width:.7"},isv)});
P.forEach(function(p,i){var n=E.filter(function(e){return e.host===p[0]}).length;if(!n)return;var d=el("div",{"class":"isle"+(p[3]?" hub":""),style:"left:"+p[1]+"%;top:"+p[2]+"%;--d:"+i},is);el("b",{text:n},d);el("span",{text:p[4]||p[0]},d)});

/* 选场次 */
var picked={};
for(m=1;m<=12;m++){var list=E.filter(function(e){return e.m===m});if(!list.length)continue;el("h3",{text:m+" 月"},$("#picks"));list.forEach(function(e){var b=el("button",{"aria-pressed":"false"},$("#picks"));el("i",{},b);el("em",{text:e.day},b);el("span",{text:e.name},b);b.onclick=function(){picked[e.id]=!picked[e.id];if(picked[e.id]){ctx();note(mine().length+1)}b.setAttribute("aria-pressed",String(!!picked[e.id]));var n=mine().length;$("#pn").textContent=n?"你来过 "+n+" 场":"点亮你来过的场次，没来过也可以直接往下"}})}
function mine(){return E.filter(function(e){return picked[e.id]})}

/* 写一句 + 海报 */
var msg=$("#msg"),nick=$("#nick");msg.oninput=function(){$("#left").textContent=80-msg.value.length};
$("#note").textContent=C.submitUrl?"写下的话会发给 CodeRaft，不写也能生成":"预览版：写下的话只留在这张图里，不会上传";
if(!C.submitUrl)$("#okrow").hidden=true,$("#okrow").style.display="none";
function img(s){return new Promise(function(ok){var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=s})}
function wrap(x,t,w){var out=[],l="";Array.from(t).forEach(function(ch){if(ch==="\n"){out.push(l);l="";return}if(x.measureText(l+ch).width>w&&!/[，。！？、；：」』）]/.test(ch)){out.push(l);l=ch}else l+=ch});if(l)out.push(l);return out}
async function poster(){
  try{await document.fonts.load("60px Head","年")}catch(e){}
  var im=await Promise.all([img("img/logo.png"),img("img/qr.jpg"),img("img/library.jpg")]),cv=document.createElement("canvas"),x=cv.getContext("2d"),w=1080,h=1680,F='Head,"PingFang SC","Microsoft YaHei",sans-serif',U='"PingFang SC","HarmonyOS Sans SC","MiSans","Microsoft YaHei",sans-serif',sel=mine(),name=nick.value.trim(),say=msg.value.trim();cv.width=w;cv.height=h;
  x.fillStyle="#0d4c98";x.fillRect(0,0,w,h);if(im[2]){x.globalAlpha=.9;x.drawImage(im[2],0,0,im[2].width,im[2].height,-60,0,1200,1200*im[2].height/im[2].width);x.globalAlpha=1}
  var gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,"rgba(24,11,4,.35)");gr.addColorStop(.2,"rgba(12,40,84,.72)");gr.addColorStop(.33,"#0d478f");gr.addColorStop(.42,"#0f51a1");gr.addColorStop(1,"#0a3568");x.fillStyle=gr;x.fillRect(0,0,w,h);x.fillStyle="rgba(255,255,255,.13)";for(var i=0;i<=18;i++)for(var j=0;j<=28;j++){x.beginPath();x.arc(i*60,j*60,2,0,7);x.fill()}
  if(im[0])x.drawImage(im[0],80,72,270,270*im[0].height/im[0].width);
  x.textBaseline="alphabetic";x.fillStyle="#fff";x.font=name?"600 72px "+U:"78px "+F;x.fillText(name?name+" 的":"我的",80,292);x.font="78px "+F;x.fillText("2026 题纸",80,392);
  /* 54 个点排成年历，来过的连成一条线：每个人的形状都不一样 */
  var X0=104,DX=79.3,BASE=900,DY=44,by={},pt={};E.forEach(function(e){var n=by[e.m]=(by[e.m]||0)+1;pt[e.id]={x:X0+(e.m-1)*DX,y:BASE-(n-1)*DY}});
  x.fillStyle="#cfe0f5";x.font="26px "+F;x.textAlign="center";for(i=1;i<=12;i++)x.fillText(i,X0+(i-1)*DX,BASE+56);x.textAlign="left";
  E.forEach(function(e){var p=pt[e.id];x.fillStyle=kind(e);x.globalAlpha=.6;x.beginPath();x.arc(p.x,p.y,8,0,7);x.fill();x.globalAlpha=1});
  if(sel.length>1){x.strokeStyle="#ffd84d";x.shadowColor="rgba(255,216,77,.7)";x.shadowBlur=26;x.lineWidth=8;x.lineJoin=x.lineCap="round";x.beginPath();sel.forEach(function(e,i){var p=pt[e.id];i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y)});x.stroke()}
  x.shadowBlur=0;sel.forEach(function(e){var p=pt[e.id];x.fillStyle="#ffd84d";x.beginPath();x.arc(p.x,p.y,16,0,7);x.fill()});
  x.fillStyle="#ffd84d";x.font="46px "+F;x.fillText(sel.length?"来过 "+sel.length+" 场，画出了这条线":"2027，我也来解一题",80,1046);
  var y=1090;if(say){x.font="500 42px "+U;var ls=wrap(x,say,820).slice(0,5),bh=ls.length*62+66;x.fillStyle="#f3f1ea";x.fillRect(80,y,920,bh);x.fillStyle="#0d223c";ls.forEach(function(l,i){x.fillText(l,124,y+76+i*62)})}
  else if(sel.length){x.fillStyle="#dbe5f1";x.font="500 36px "+U;sel.slice(0,5).forEach(function(e,i){x.fillText(e.m+"."+e.day+"　"+e.name,80,y+46+i*58)})}
  if(im[1]){x.fillStyle="#fff";x.fillRect(826,1470,174,174);x.drawImage(im[1],832,1476,162,162)}
  x.fillStyle="#fff";x.font="38px "+F;x.fillText("这一年，我们想了又想",80,1560);x.fillStyle="#cfe0f5";x.font="28px "+F;x.fillText("扫码关注 CodeRaft 泛编程",80,1612);
  return cv.toDataURL("image/jpeg",.9)}
async function send(){
  if(!C.submitUrl||!msg.value.trim())return null;
  try{var r=await fetch(C.submitUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:msg.value.trim(),nick:nick.value.trim(),events:mine().map(function(e){return e.date+" "+e.name}),allowPublic:$("#ok").checked})});return r.ok}catch(e){return false}}
function told(s){$("#rs").textContent=s===false?"图做好了，但留言没有送达":s?"留言收到了，谢谢。长按图片保存":"长按图片，保存或转发";$("#retry").hidden=s!==false}
var busy=false;
$("#form").onsubmit=async function(e){e.preventDefault();if(busy)return;busy=true;var b=$("#form .btn"),t=b.textContent;b.textContent="正在画…";msg.blur();nick.blur();try{var r=await Promise.all([poster(),send()]);$("#poster").src=r[0];told(r[1]);$("#result").hidden=false}finally{busy=false;b.textContent=t}};
$("#retry").onclick=async function(){told(await send())};$("#edit").onclick=function(){$("#result").hidden=true};$("#again").onclick=function(){$("#result").hidden=true;go(0,true)};

/* 微信分享卡片：签名接口配好后才启用 */
if(C.wxSignUrl&&/MicroMessenger/i.test(navigator.userAgent)){var s=el("script",{src:"https://res.wx.qq.com/open/js/jweixin-1.6.0.js"},document.head);s.onload=function(){var u=location.href.split("#")[0];fetch(C.wxSignUrl+"?url="+encodeURIComponent(u)).then(function(r){return r.json()}).then(function(k){wx.config({appId:k.appId,timestamp:k.timestamp,nonceStr:k.nonceStr,signature:k.signature,jsApiList:["updateAppMessageShareData","updateTimelineShareData"]});wx.ready(function(){var o={title:C.share.title,desc:C.share.desc,link:u,imgUrl:C.share.img};wx.updateAppMessageShareData(o);wx.updateTimelineShareData(o)})}).catch(function(){})}}

/* 高度只在宽度变化时重算，键盘弹出不跳版 */
function lay(force){if(!force&&stage.clientWidth===W&&Math.abs(innerHeight-H)<220&&/TEXTAREA|INPUT/.test(document.activeElement.tagName))return;H=innerHeight;document.documentElement.style.setProperty("--H",H+"px");W=stage.clientWidth;line.setAttribute("width",W);line.setAttribute("height",H*N);
  SEG.forEach(function(d,i){if(!d||d.length<9){lens[i]=0;return}segs[i].setAttribute("d",scale(d,i*H));var l=lens[i]=Math.ceil(segs[i].getTotalLength());segs[i].style.transition="none";segs[i].style.strokeDasharray=l;segs[i].style.strokeDashoffset=seen[i]?0:l;segs[i].style.visibility=seen[i]?"visible":"hidden"});layCover();paint()}
addEventListener("resize",function(){lay()});
lay(true);stack(0,false);var st=Math.max(0,Math.min(N-1,parseInt(location.hash.slice(1),10)||0));if(st){for(var q=1;q<st;q++){seen[q]=1}lay(true);go(st,true)}else enter(0);
})();
