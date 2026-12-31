(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var C=window.YEAR_CONFIG,E=window.EVENTS,stage=$("#stage"),strip=$("#strip"),pages=$$(".pg"),N=pages.length,PI=Math.PI;
var W=0,H=0,cur=0,pos=0,raf=0,NS="http://www.w3.org/2000/svg",calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
var P_={};pages.forEach(function(p,i){P_[p.classList[1]]=i});
var stat={t0:Date.now(),mine:0,hex:{},cards:{0:1},stroke:[],way:"",want:"",got:{}};
/* 读者的进度只存在自己的手机里：刷新、误触返回都能接着看 */
var KEY="coderaft-2026",old=null;try{old=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(old&&old.stat){for(var ok_ in old.stat)stat[ok_]=old.stat[ok_];stat.t0=Date.now()-(old.ms||0)}
function el(t,a,p){var e=document.createElement(t);for(var k in a)k==="text"?e.textContent=a[k]:e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function sv(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function R(a,b){return a+Math.random()*(b-a)}
pages.forEach(function(p,i){p.style.top="calc(var(--H)*"+i+")";$$(".a",p).forEach(function(a,j){a.style.setProperty("--i",j)})});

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


/* ===== 光点造型 ===== */
var weak=(navigator.deviceMemory&&navigator.deviceMemory<4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<4);
var L=window.Lights($("#gl"),weak?9000:16000);if(L)document.body.classList.add("gl");
var FF='Head,"PingFang SC","Microsoft YaHei",sans-serif',GOLD=[1,.85,.32],CREAM=[1,.95,.82],BLUE=[.55,.72,1],CORAL=[1,.54,.42],MINT=[.56,.9,.82];
function hx(s){return s.match(/\w\w/g).map(function(x){return parseInt(x,16)/255})}
// 天色：上、中、下、太阳[x,y,半径,强度]、太阳颜色。从傍晚走到天亮
var SK=[["171d4d","4d2d63","d8684a",[.72,1.02,.55,.5],"ff9c4a"],["191f50","57305f","b9524c",[.3,1.05,.6,.35],"ff9c4a"],["131a47","3b2a60","834460",[.8,.12,.5,.16],"8a7bff"],["10183f","2a2a60","5b3d6c",[.5,.42,.5,.16],"7a83ff"],["0a1130","121b45","28294f",[.5,.34,.6,.12],"5b7cff"],["0a1233","132154","1b2a63",[.5,.66,.55,.2],"3f6fff"],["080f2c","101b48","1a2c66",[.5,.34,.42,.22],"5b7cff"],["080f2c","131c50","28235c",[.5,.45,.42,.26],"8a6bff"],["0a1130","1c1f4f","33295c",[.5,.5,.6,.16],"ff9c6a"],["10143a","2a2050","4d2a52",[.5,.2,.6,.2],"ffb45a"],["08173a","0b2f56","0c4460",[.5,.55,.4,.25],"2fc3c9"],["13296a","2f3f86","8a5a86",[.5,1.1,.34,.8],"ff9a50"],["1d2a6c","5b4180","c9705f",[.5,1.12,.42,.5],"ff9a50"],["ffc58c","ffe3c0","fff3e0",[.78,.02,.5,.13],"ffe0a0"],["ffcf9c","ffe7c9","fff4e4",[.3,.02,.5,.12],"ffe0a0"],["ffd6a8","ffebd2","fff6e9",[.5,.02,.5,.1],"ffe0a0"],["040819","0a1433","1b2452",[.5,.74,.5,.16],"6a74ff"]]
  .map(function(k){return hx(k[0]).concat(hx(k[1]),hx(k[2]),k[3],hx(k[4]))});
var cv=document.createElement("canvas"),cx=cv.getContext("2d",{willReadFrequently:true});
// 画到隐藏画布上，再把有颜色的像素变成光点的落脚处
function pixels(w,h,q,draw){cv.width=Math.max(2,w*q|0);cv.height=Math.max(2,h*q|0);cx.setTransform(q,0,0,q,0,0);cx.clearRect(0,0,w,h);draw(cx,w,h);var d=cx.getImageData(0,0,cv.width,cv.height).data,o=[];for(var y=0;y<cv.height;y++)for(var x=0;x<cv.width;x++){var i=(y*cv.width+x)*4;if(d[i+3]>90)o.push([x/q,y/q,d[i]/255,d[i+1]/255,d[i+2]/255,d[i+3]/255])}return o}
function box(id){var e=$(id),w=e.offsetWidth,h=e.offsetHeight,x=0,y=0;while(e&&!e.classList.contains("pg")){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return{x:x,y:y,w:w,h:h}}
function dust(set,i,n,o){o=o||{};var c=o.c||[GOLD,CREAM,BLUE,CORAL],k=c[i%c.length],big=i%29===0;if(n>(o.n||900)){set(i,R(0,W),R(0,H),0,1,k[0],k[1],k[2],0);return}set(i,R(-10,W+10),R(o.y0||0,(o.y1||1))*H,0,big?R(9,22):R(1.4,3.4),k[0],k[1],k[2],big?.13:R(.2,.6)*(o.a||1))}
function shape(list,o){return function(set){var n=L.N,m=Math.floor(n*(o.part||.93));for(var i=0;i<n;i++){if(i>=m||!list.length){dust(set,i,i-m,o.dust);continue}var p=list[Math.random()*list.length|0],c=o.col?o.col(p):[p[2],p[3],p[4]];set(i,o.x+p[0]+R(-.5,.5),o.y+p[1]+R(-.5,.5),o.z?R(-o.z,o.z):0,R(o.s0||1.3,o.s1||2.6),c[0],c[1],c[2],(p[5]||1)*(o.al||R(.55,1)))}}}
function word(t,b,size,o){o=o||{};var l=pixels(b.w,b.h,2,function(x,w,h){x.font=size+"px "+FF;x.textBaseline="middle";x.textAlign=o.left?"left":"center";x.fillStyle="#fff";var m=x.measureText(t).width;if(m>w){x.font=size*w/m*.98+"px "+FF}x.fillText(t,o.left?0:w/2,h/2+(x.measureText(t).actualBoundingBoxAscent-x.measureText(t).actualBoundingBoxDescent)/2)});o.x=b.x;o.y=b.y;o.col=o.col||function(p){var k=p[1]/b.h;return[1,.93-.28*k,.55-.3*k]};return shape(l,o)}

/* 19 种题的小盘面，都按规则画 */
var g4="M4 4H36V36H4ZM12 4V36M20 4V36M28 4V36M4 12H36M4 20H36M4 28H36",c_=function(x,y,r){return"M"+(x+r)+" "+y+"a"+r+" "+r+" 0 1 0 "+-2*r+" 0a"+r+" "+r+" 0 1 0 "+2*r+" 0Z"},q_=function(x,y){return"M"+(x-4)+" "+(y-4)+"h8v8h-8z"},st=function(x,y){var s="";for(var i=0;i<10;i++){var a=-PI/2+i*PI/5,r=i%2?1.4:3.4;s+=(i?"L":"M")+(x+r*Math.cos(a)).toFixed(2)+" "+(y+r*Math.sin(a)).toFixed(2)}return s+"Z"};
var G=["g",g4],T=function(t){return["t",t]};
var ICON={
"珍珠":[G,["k","M8 8H32V24H24V32H8Z"],["f",c_(8,8,2.6)],["o",c_(32,16,2.6)]],
"数墙":[G,["f",[[24,8],[8,16],[16,16],[24,16],[32,16],[16,24],[16,32]].map(function(p){return q_(p[0],p[1])}).join("")],T([[8,8,2],[32,8,1],[8,24,2],[24,24,4]])],
"回转滑雪":[G,["k","M8 8H32V32H8Z"],["d","M20 4V12M28 20H36M20 28V36"],["o",c_(8,20,3)]],
"帐篷":[G,["m",c_(8,16,2.8)+c_(32,24,2.8)+c_(16,32,2.8)],["y","M13 19L16 13L19 19ZM29 35L32 29L35 35ZM5 35L8 29L11 35Z"]],
"扫雷":[G,["y",c_(16,16,2.9)+c_(32,32,2.9)],T([[8,8,1],[24,8,1],[24,24,2],[8,24,1],[32,24,1]])],
"温度计":[G,["w","M8 32V8M20 8H32M20 32H32"],["y",c_(8,32,3.2)+c_(20,8,3.2)+c_(20,32,3.2)],["k","M8 32V16M20 8H24"]],
"点灯":[G,["y",c_(16,16,3)],["d","M16 6V10M16 22V34M6 16H10M22 16H34"],["f",q_(32,8)+q_(8,32)]],
"数一":[G,["f",q_(16,8)+q_(32,16)+q_(8,24)+q_(24,32)],T([[8,8,1],[24,8,3],[32,8,4],[8,16,2],[16,16,3],[24,16,4],[16,24,4],[24,24,1],[32,24,3],[8,32,3],[16,32,1],[32,32,2]])],
"开胃菜":[G,["f",q_(24,8)+q_(24,16)+q_(24,24)+q_(24,32)],T([[16,16,3]])],
"星之战":[G,["y",st(16,8)+st(32,16)+st(8,24)+st(24,32)]],
"黑白配":[G,["k","M8 8H32M8 16V32M16 24H32"],["f",c_(8,8,2.8)+c_(8,32,2.8)+c_(32,24,2.8)],["o",c_(32,8,2.8)+c_(8,16,2.8)+c_(16,24,2.8)]],
"数桥":[["k","M8 7H32M8 10H32M8 8V32M32 8V32"],["o",c_(8,8,5)+c_(32,8,5)+c_(8,32,5)+c_(32,32,5)],T([[8,8,3],[32,8,3],[8,32,1],[32,32,1]])],
"周游世界":[G,["f",q_(16,16)+q_(24,16)+q_(16,24)+q_(24,24)],["k","M8 8H32V32H8Z"]],
"出入平安":[G,["w","M4 4H36V36H4ZM4 20H36"],["k","M8 8H32V16H16V24H32V32H8Z"]],
"数回":[["f",[4,12,20,28,36].map(function(x){return[4,12,20,28,36].map(function(y){return c_(x,y,.7)}).join("")}).join("")],["k","M12 4H28V20H36V36H12Z"],T([[16,8,2],[32,24,2],[24,16,1]])],
"四风":[["g","M8 8H32V32H8ZM16 8V32M24 8V32M8 16H32M8 24H32"],["k","M15 12H30M12 15V30M23 20H30M23 28H30"],T([[12,12,4],[20,20,1],[20,28,1]])],
"缝衣服":[G,["w","M4 4H36V36H4ZM20 4V36M20 20H36"],["k","M16 8H24M16 32H24M32 16V24"],["y",c_(16,8,2)+c_(24,8,2)+c_(16,32,2)+c_(24,32,2)+c_(32,16,2)+c_(32,24,2)]],
"填矩形":[["g",g4],["k","M4 4H36V36H4ZM4 12H36M12 12V28M4 28H36M12 20H36M20 20V28M28 28V36"],T([[8,8,4],[8,16,2],[24,16,3],[16,24,1],[32,24,2],[16,32,3],[32,32,1]])],
"回头路":[G,["w","M4 4H36V36H4ZM20 4V36"],["k","M8 8H32V16H16V24H32V32H8Z"]]};
function glyph(t){return function(x,w,h){var s=Math.min(w,h)/43;x.translate((w-40*s)/2,(h-40*s)/2);x.scale(s,s);x.lineCap=x.lineJoin="round";ICON[t].forEach(function(d){var k=d[0];if(k==="t"){x.fillStyle="#14264d";x.font="5.4px "+FF;x.textAlign="center";x.textBaseline="middle";d[1].forEach(function(n){x.fillText(n[2],n[0],n[1]+.3)});return}
  var p=new Path2D(d[1]);x.setLineDash(k==="d"?[1.2,1.4]:[]);if(k==="g"){x.strokeStyle="rgba(20,38,77,.5)";x.lineWidth=.35;x.stroke(p)}else if(k==="k"){x.strokeStyle="#e0562a";x.lineWidth=1.1;x.stroke(p)}else if(k==="w"||k==="d"){x.strokeStyle=k==="d"?"#17857c":"#14264d";x.lineWidth=.9;x.stroke(p)}else if(k==="o"){x.globalCompositeOperation="destination-out";x.fill(p);x.globalCompositeOperation="source-over";x.strokeStyle="#14264d";x.lineWidth=.9;x.stroke(p)}else{x.fillStyle=k==="y"?"#f09a00":k==="m"?"#17857c":"#14264d";x.fill(p)}})}}

/* 开场的三个状态：一个点 → 一片星河 → 封面 */
var stage_=0,DARK=["02030a","04060f","070a18",[.5,.42,.2,.1],"ffb84a"],SPACE=["04050f","0a0b22","0d0a1f",[.5,.42,.42,.3],"7a5cff"];
[DARK,SPACE].forEach(function(k){var v=hx(k[0]).concat(hx(k[1]),hx(k[2]),k[3],hx(k[4]));k.length=0;[].push.apply(k,v)});
var INTRO=[null,function(){return[function(set){for(var i=0;i<L.N;i++){if(i>L.N*.2&&i<L.N*.23){set(i,R(0,W),R(0,H),0,R(.8,1.6),.8,.85,1,R(.1,.4));continue}var a=R(0,6.3),q=7*Math.sqrt(Math.random());set(i,W/2+Math.cos(a)*q,H*.42+Math.sin(a)*q,0,R(1,2),1,.86,.42,.5)}},{amp:.4,sky:DARK,dur:1.4,sw:1}]},
function(){var RR=Math.max(W*.92,H*.5);return[function(set){for(var i=0;i<L.N;i++){var f=i/L.N;if(f<.24){var q=RR*.075*Math.sqrt(-2*Math.log(1-Math.random()*.995)),a=R(0,6.3),t=R(-1,1),y_=Math.sqrt(1-t*t),hot=Math.max(0,1-q/(RR*.16));set(i,W/2+Math.cos(a)*q*y_*1.25,H*.42+Math.sin(a)*q*y_*1.25,t*q*.6,R(1,2.3),1,.62+.34*hot,.4+.5*hot,R(.12,.5)+.3*hot);continue}if(f>.95){set(i,W/2+R(-1,1)*W*1.5,H*.42+R(-1,1)*H*1.4,R(-500,200),R(1,2.4),.85,.9,1,R(.2,.8));continue}
  var u=Math.pow(Math.random(),.62),r=RR*(.1+.9*u),arm=i%2*PI+(i%5===0?R(0,6.3):0),th=arm+Math.log(r/RR*9+1)*2.35+(Math.random()+Math.random()+Math.random()-1.5)*(i%7?.62:1.7),h=R(-1,1)*R(0,1)*RR*.045,k=Math.random(),c=k<.08?[1,.42,.5]:k<.2?[1,.95,.85]:u<.35?[1,.8,.55]:[.45+.2*Math.random(),.6+.15*Math.random(),1];set(i,W/2+Math.cos(th)*r,H*.42+Math.sin(th)*r,h,k<.08?R(2,5):k<.12?R(4,9):R(1,2.6),c[0],c[1],c[2],k>.08&&k<.12?.1:R(.35,1)*(1-.3*u))}},{amp:.4,sky:SPACE,cx:W/2,cy:H*.42,tilt:1.02,spin0:-1.1,spin:.62,sway:.1,dur:2.1,sw:1.5}]}];

/* 每一屏的光点 */
var typeI=0,firstI=0,photoPx=null;
var im0=new Image();im0.src="img/03-20_21.jpg";im0.onload=function(){photoPx=null;if(cur===P_.relief)scene()};
function ambient(o){return function(set){for(var i=0;i<L.N;i++)dust(set,i,i,o)}}
var SCENE={
cover:function(){var b=box("#ttl"),f=parseFloat(getComputedStyle($("#ttl")).fontSize),l=pixels(b.w,b.h,2,function(x,w,h){x.font=f+"px "+FF;x.textBaseline="middle";x.fillStyle="#fff";["这一年，","我们想了","又想"].forEach(function(t,i){x.fillText(t,0,(i+.5)*h/3)})});return[shape(l,{x:b.x,y:b.y,part:.94,s0:1.7,s1:2.9,al:1,col:function(p){var k=p[1]/b.h;return[1,.97-.13*k,.9-.45*k]},dust:{n:800,y0:.45}}),{amp:.35,dur:2.2,solid:.5}]},
first:function(){return[ambient({n:420,c:[GOLD,CORAL,CREAM]}),{amp:16}]},
count:function(){var b=box("#total"),g=Math.max(7.5,b.h/17),l=pixels(b.w,b.h,1,function(x,w,h){x.font=h*1.12+"px "+FF;x.textBaseline="middle";x.fillStyle="#fff";var m=x.measureText("54");x.fillText(String(E.length),0,h/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)}),o={},pt=[];l.forEach(function(p){var k=Math.floor(p[0]/g)+"_"+Math.floor(p[1]/g);o[k]=(o[k]||0)+1});for(var k in o)if(o[k]>g*g*.45){var q=k.split("_");pt.push([b.x+(+q[0]+.5)*g,b.y+(+q[1]+.5)*g])}
  return[function(set){for(var i=0;i<L.N;i++){var p=pt[i%pt.length],c=hx(KINDS[(i*7)%KINDS.length][2]);if(i<pt.length)set(i,p[0],p[1],0,g*1.5,c[0],c[1],c[2],1);else if(i<pt.length*4)set(i,p[0]+R(-1,1)*g*.18-g*.12,p[1]-g*.2,1,R(1,2),1,1,1,.4);else dust(set,i,i-pt.length*4,{n:320})}},{amp:.3,cx:b.x+60,cy:b.y+b.h/2,sway:.14,solid:.7,sw:.7}]},
firsts:function(){return[ambient({n:260,c:[CREAM,BLUE]}),{amp:10,sw:1.6}]},
relief:function(){if(peek)return[big("思",box("#photo")),{amp:.5,cx:W/2,cy:H*.3,sway:.35,dur:1.3,solid:.3}];var b=box("#photo"),n=L.N,as=b.w/b.h,co=Math.floor(Math.sqrt(n*as)),ro=Math.floor(n/co),cell=b.w/co;
  if(!photoPx||photoPx.co!==co){if(!im0.naturalWidth)return[ambient({n:900}),{amp:14}];cv.width=co;cv.height=ro;cx.setTransform(1,0,0,1,0,0);var iw=im0.naturalWidth,ih=im0.naturalHeight,sw=Math.min(iw,ih*as),sh=sw/as;cx.drawImage(im0,(iw-sw)*.5,(ih-sh)*.35,sw,sh,0,0,co,ro);photoPx={co:co,ro:ro,d:cx.getImageData(0,0,co,ro).data}}
  var d=photoPx.d;return[function(set){for(var i=0;i<n;i++){if(i>=co*ro){dust(set,i,i-co*ro,{n:200});continue}var c=i%co,r=i/co|0,j=i*4,R_=d[j]/255,G_=d[j+1]/255,B_=d[j+2]/255,lu=.3*R_+.59*G_+.11*B_,ed=Math.min(1,Math.min(r,ro-1-r)/7);set(i,b.x+(c+.5)*cell,b.y+(r+.5)*b.h/ro,(lu-.4)*64,cell*1.75,Math.min(1,R_*1.12+.015),Math.min(1,G_*1.12+.02),Math.min(1,B_*1.12+.05),ed)}},{amp:.25,cx:W/2,cy:b.y+b.h/2,sway:.3,dur:2,solid:.92}]},
mine:function(){var c=box("#clock"),b=box("#board"),t=won?won+" 秒":"?",l=pixels(c.w,c.h,2,function(x,w,h){x.font=h*(won?.82:1)+"px "+FF;x.textAlign="center";x.textBaseline="middle";x.fillStyle="#fff";x.fillText(t,w/2,h*.54)}),A=shape(l,{x:c.x,y:c.y,part:.42,dust:{n:0},col:function(){return won?GOLD:[.72,.82,1]}});
  return[function(set){A(function(i,x,y,z,s,r,g,bl,a){if(i<L.N*.42){set(i,x,y,z,s,r,g,bl,a);return}if(i<L.N*.78){var k=i%4,u=Math.random(),q=10+R(-1,1)*(i%3?1.2:5),X=k<2?b.x-q+u*(b.w+2*q):k===2?b.x-q:b.x+b.w+q,Y=k<2?(k?b.y+b.h+q:b.y-q):b.y-q+u*(b.h+2*q);set(i,X,Y,0,R(1,2.2),won?1:.55,won?.85:.72,won?.32:1,R(.2,.8));return}dust(set,i,i-L.N*.78,{n:600})})},{amp:1.1,solid:.1}]},
types:function(){var b=box("#glyph"),s=Math.min(b.w,b.h),l=pixels(b.w,b.h,2.6,glyph(TYPES[typeI][0]));return[shape(l,{x:b.x,y:b.y,part:.97,s0:1.1,s1:2,al:.95,dust:{n:0}}),{amp:.12,dur:1,solid:1,sw:.45,paper:[b.x+(b.w-s)/2,b.y+(b.h-s)/2,s,s]}]},
hex:function(){var IN=null,b=box("#hexbox"),r=Math.min(b.w*.31,b.h*.34),X=b.x+b.w/2,Y=b.y+b.h/2,v=[],all=Object.keys(stat.hex).length>5;for(var k=0;k<6;k++)v.push([Math.cos(-PI/2+k*PI/3)*r,Math.sin(-PI/2+k*PI/3)*r]);
  if(all){var z_=r*1.25;IN=pixels(z_,z_,2,function(x,w,h){x.font=z_*.98+"px "+FF;x.textAlign="center";x.textBaseline="middle";x.fillStyle="#fff";x.fillText("不",w/2,h*.54)})}
  return[function(set){var n=L.N;for(var i=0;i<n;i++){var f=i/n,k=i%6,A=v[k],B=v[(k+1)%6],u=Math.random(),on=stat.hex[k];
    if(f<.36){var z=(i/6|0)%2?22:-22;set(i,X+A[0]+(B[0]-A[0])*u+R(-1,1),Y+A[1]+(B[1]-A[1])*u+R(-1,1),z,R(1.2,2.4),.6,.75,1,R(.35,.9))}
    else if(f<.44)set(i,X+A[0],Y+A[1],R(-22,22),R(1.2,2.2),.6,.75,1,.6);
    else if(f<.62){var q=on?R(0,26)*Math.sqrt(Math.random()):R(0,7),a=R(0,6.3);set(i,X+A[0]+Math.cos(a)*q,Y+A[1]+Math.sin(a)*q,R(-14,14),on?R(1.4,3.4):R(1,2),on?1:.6,on?.84:.75,on?.32:1,on?R(.4,1):.5)}
    else if(f<.94&&IN){var t=IN[Math.random()*IN.length|0];set(i,X-z_/2+t[0],Y-z_/2+t[1],R(-7,7),R(1.4,2.7),1,.9,.55,R(.6,1))}
    else if(f<.94){var m=R(0,1),w=R(0,1-m);set(i,X+(A[0]*m+B[0]*w),Y+(A[1]*m+B[1]*w),R(-22,22),R(1,2.6),on?1:.45,on?.8:.55,on?.35:1,on?(all?R(.35,.95):R(.15,.6)):R(0,.16))}
    else dust(set,i,i-n*.94,{n:700})}},{amp:.8,cx:X,cy:Y,sway:all?.4:.75,dur:1.2,solid:.1}]},
deck:function(){return[ambient({n:240,c:[CORAL,GOLD,BLUE]}),{amp:18}]},
contest:function(){var b=box("#stairs"),n=STEPS.length,cw=b.w/n;return[function(set){for(var i=0;i<L.N;i++){var f=i/L.N;if(f>.72){dust(set,i,i-L.N*.72,{n:260});continue}var k=i%n,on=k<=stepI,top=b.y+b.h*(.72-.72*k/(n-1))+16,bt=b.y+b.h,u=Math.random(),edge=i%5<2,x=b.x+k*cw+3+u*(cw-6),y=edge?top+R(0,2.4):top+(bt-top)*Math.pow(Math.random(),.8),c=k===stepI?GOLD:[.72,.66,1];set(i,x,y,0,edge?R(1.6,3):R(1,2.2),c[0],c[1],c[2],on?(edge?R(.7,1):R(.1,.6)*(1-(y-top)/(bt-top+30))):(edge?.3:R(0,.12)))}},{amp:.8,dur:1.2,sw:.5,solid:.1}]},
partners:function(){if(peek)return[big("停",{x:W*.08,y:H*.24,w:W*.84,h:H*.62}),{amp:0,dur:1.1,solid:.2}];return[function(set){var top=H*.24;for(var i=0;i<L.N;i++){var d=Math.pow(Math.random(),.8),y=top+(H*1.04-top)*Math.pow(d,1.35);if(i<500){dust(set,i,i,{n:420,y1:.24,c:[CREAM,BLUE]});continue}var sp=Math.random()<.05;set(i,R(-20,W+20),y,d,R(.9,1.5)+d*1.9,sp?1:.2+.2*d,sp?.88:.62+.2*d,sp?.55:.85,(sp?.9:.5)*R(.4,1))}},{amp:1.5,wave:1,dur:2.1}]},
next:function(){var b=box("#year");if(planI<0)return[word("2027",b,Math.min(b.h*.8,W*.4),{z:15,part:.93,al:.95,s0:1.5,s1:3,col:function(p){return[1,.96-.1*p[1]/b.h,.86-.4*p[1]/b.h]},dust:{n:380,y0:.75}}),{amp:.5,cx:W/2,cy:b.y+b.h/2,sway:.5,dur:2.1,solid:.5}];
  return[shape(pixels(b.w,b.h,2,plan(planI)),{x:b.x,y:b.y,z:5,part:.95,al:.95,s0:1.3,s1:2.5,dust:{n:260,y0:.75}}),{amp:.35,cx:W/2,cy:b.y+b.h/2,sway:.3,dur:1.3,solid:.5}]},
secret:function(){var b=box("#secbox");if(stat.said){var z=Math.min(b.w/2,b.h/2)*1.02,l=pixels(b.w,b.h,2,function(x,w,h){x.font=z+"px "+FF;x.textAlign="center";x.textBaseline="middle";x.fillStyle="#fff";[0,1,2,3].forEach(function(i){x.fillText(stat.said[i],w/2+(i%2?.5:-.5)*z*1.04,h/2+(i>1?.53:-.47)*z)})});return[shape(l,{x:b.x,y:b.y,z:10,part:.95,s0:1.5,s1:2.9,al:.95,col:function(p){var k=p[1]/b.h;return[1,.97-.2*k,.8-.5*k]},dust:{n:420}}),{amp:.45,cx:W/2,cy:b.y+b.h/2,sway:.4,dur:1.8,solid:.4}]}
  var q=Math.min(b.w/4.2,b.h),pl=pixels(b.w,b.h,2,function(x,w,h){x.font=q*.92+"px "+FF;x.textAlign="center";x.textBaseline="middle";MIX.forEach(function(k,i){var n=pickd.indexOf(k);x.fillStyle=n>-1?"#ffd84d":stat.got[k]?"#fff4d8":"#8f9ff0";x.globalAlpha=stat.got[k]?1:.5;x.fillText(stat.got[k]?WORDS[k]:"?",w*(i+.5)/4,h/2)})});return[shape(pl,{x:b.x,y:b.y,part:.9,s0:1.3,s1:2.5,dust:{n:520}}),{amp:.6,dur:1.1,solid:.3}]},
jan:function(){return[ambient({n:500,c:[[1,.62,.2],[1,.8,.35],[1,1,1]]}),{amp:20,solid:1}]}};
SCENE.pick=SCENE.write=SCENE.jan;
/* 海边夜景：远处楼群的灯、会动的水面；最后光点拼成祝福 */
var WISH="恭喜大家\n走过 2026",HZ=.72,city=null;
SCENE.fire=function(){var hz=H*HZ;if(!city||city.w!==W){city=[];city.w=W;for(var x=-6;x<W+6;){var bw=R(12,30),mid=1-Math.abs(x/W-.5)*1.3,bh=H*(.022+.115*Math.pow(Math.random(),1.5)*Math.max(.25,mid));for(var a=2;a<bw-2;a+=3.6)for(var b_=2;b_<bh;b_+=4.6)if(Math.random()<.5)city.push([x+a,hz-b_]);x+=bw+R(1,7)}}
  var T=null;if(fin){var b=box("#wish"),z=Math.min(b.w/4.75,b.h/2.3);T=pixels(b.w,b.h,2,function(x,w,h){x.font=z+"px "+FF;x.textAlign="center";x.textBaseline="middle";x.fillStyle="#fff";WISH.split("\n").forEach(function(t,i){x.fillText(t,w/2,h/2+(i-.5)*z*1.2)})})}
  return[function(set){var n=L.N,m=T?n*.7:0;for(var i=0;i<n;i++){if(i<m){var p=T[Math.random()*T.length|0],k=p[1]/b.h;set(i,b.x+p[0]+R(-.5,.5),b.y+p[1]+R(-.5,.5),0,R(1.6,3),1,.97-.22*k,.8-.55*k,R(.65,1));continue}var j=i-m;if(j<city.length*2){var q=city[j%city.length];j<city.length?set(i,q[0],q[1],0,2.3,1,.84,.55,R(.35,1)):set(i,q[0]+R(-2,2),hz+(hz-q[1])*.7+2,.25,1.5,1,.75,.45,R(.06,.25));continue}if(j<city.length*2+260){set(i,R(0,W),R(0,hz*.9),0,R(.8,1.8),.8,.86,1,R(.1,.5));continue}var d=Math.pow(Math.random(),.9),y=hz+(H*1.03-hz)*Math.pow(d,1.3);if(!T&&j>n*.62){set(i,R(0,W),y,d,1,.3,.4,.8,0);continue}set(i,R(-20,W+20),y,d*.6,R(.9,1.5)+d*1.3,.32+.2*d,.42+.2*d,.85,R(.1,.42))}},{amp:.4,wave:1,cx:W/2,cy:H*.36,sway:fin?.22:0,dur:fin?2.2:1.8,solid:.12}]};
var fin=false,fxOn=false,ready=false,peek=false,planI=-1,pickd=[],WORDS=["思","考","不","停"],MIX=[3,0,2,1];
function big(t,b){var z=Math.min(b.w,b.h);return shape(pixels(b.w,b.h,2,function(x,w,h){x.font=z*.98+"px "+FF;x.textAlign="center";x.textBaseline="middle";x.fillStyle="#fff";x.fillText(t,w/2,h*.54)}),{x:b.x,y:b.y,z:12,part:.95,s0:1.6,s1:3.2,al:.95,col:function(p){return[1,.96-.2*p[1]/b.h,.75-.45*p[1]/b.h]},dust:{n:400}})}
/* 2027 四条计划，各画一幅光点画。画布按 170×100 */
function plan(k){return function(x,w,h){var z=Math.min(w/170,h/100);x.translate((w-170*z)/2,(h-100*z)/2);x.scale(z,z);x.lineCap=x.lineJoin="round";
  function ln(d,c,lw){x.strokeStyle=c;x.lineWidth=lw||2.4;x.stroke(new Path2D(d))}function dot(a,b,q,c){x.fillStyle=c;x.beginPath();x.arc(a,b,q,0,7);x.fill()}
  function hexa(a,b,q,c){x.fillStyle=c;x.beginPath();for(var i=0;i<6;i++)x.lineTo(a+q*Math.cos(-PI/2+i*PI/3),b+q*Math.sin(-PI/2+i*PI/3));x.closePath();x.fill()}
  if(k===0){for(var i=0;i<4;i++)for(var j=0;j<7;j++){var a=22+j*21,b=17+i*22;j===2?hexa(a,b,9.5,"#ff8a6b"):j===5?dot(a,b,8.5,"#8fe3d0"):dot(a,b,2.6,"#aab8f0")}ln("M64 17V83","#ff8a6b",.9);ln("M127 17V83","#8fe3d0",.9)}
  if(k===1){ln("M38 36H104V74Q104 90 88 90H54Q38 90 38 74Z","#fff1cf",3);ln("M104 46H112Q124 46 124 58T112 70H104","#fff1cf",3);ln("M54 48H88V80H54ZM65.3 48V80M76.6 48V80M54 58.6H88M54 69.3H88","#aab8f0",1.1);ln("M59.6 53.3H82.3V74.6H71V64H59.6Z","#ffd84d",2.6);ln("M56 28Q50 20 56 13T56 1M71 28Q65 20 71 13T71 1M86 28Q80 20 86 13T86 1","#ff9d7a",2);ln("M134 88L152 34","#ffd84d",6);ln("M131.5 95L134 88","#fff",2.4)}
  if(k===2){[[36,"#e8ecff"],[85,"#ffd84d"],[134,"#ff9d7a"]].forEach(function(p,i){var a=p[0],c=p[1],y=i===1?34:42;ln("M"+(a-20)+" 94V"+(y+36)+"Q"+(a-20)+" "+(y+20)+" "+a+" "+(y+20)+"T"+(a+20)+" "+(y+36)+"V94",c,3);x.strokeStyle=c;x.lineWidth=3;x.beginPath();x.arc(a,y,13,0,7);x.stroke()});dot(36,24,6,"#e8ecff");ln("M23 40Q28 27 36 27T49 40","#e8ecff",4);ln("M29 43H34M38 43H43","#aab8f0",3.4);ln("M85 56L80 64L85 82L90 64Z","#ff8a6b",2.4);ln("M121 40Q126 26 142 30T147 42","#ff9d7a",4);ln("M56 78H65M105 78H114","#8fe3d0",3)}
  if(k===3){ln("M85 98V60M85 78L52 56M85 70L118 48M85 60L85 26M52 56L28 62M52 56L46 30M118 48L144 56M118 48L122 22M85 26L64 10M85 26L104 8","#ffe9b8",2.2);[[85,60,6,"#ffd84d"],[52,56,7,"#8fe3d0"],[118,48,7,"#ff8a6b"],[85,26,7,"#b9a2ff"],[28,62,5.5,"#ffd84d"],[46,30,5.5,"#ff9d7a"],[144,56,5.5,"#8fe3d0"],[122,22,5.5,"#ffd84d"],[64,10,5,"#e6ebff"],[104,8,5,"#8fe3d0"]].forEach(function(p){dot(p[0],p[1],p[2],p[3])})}}}
function scene(now){if(!L||!ready)return;var r=(stage_?INTRO[stage_]:SCENE[pages[cur].classList[1]])(),o=r[1];o.sky=o.sky||SK[cur];if(calm||now){o.now=true}if(calm){o.sway=0;o.amp=0;o.wave=0}L.to(r[0],o)}
var live=true;function loop(ms){if(L&&ready&&live&&!document.hidden){L.shift(-(pos-cur)*H*.55);L.frame(ms)}requestAnimationFrame(loop)}
function feel(e){if(!L||calm)return;var t=e.touches?e.touches[0]:e.pointerType==="mouse"?e:null;if(!t)return;var r=stage.getBoundingClientRect();L[/start|down/.test(e.type)?"press":"touch"](t.clientX-r.left,t.clientY-r.top)}
var rub=0,rx=null;stage.addEventListener("pointermove",function(e){if(cur!==P_.relief||peek||stat.got[0])return;if(rx!=null)rub+=Math.abs(e.clientX-rx);rx=e.clientX;if(rub>W*1.3){rub=0;reveal(0,3400)}},{passive:true});
stage.addEventListener("touchmove",function(e){if(cur!==P_.relief||peek||stat.got[0])return;var x=e.touches[0].clientX;if(rx!=null)rub+=Math.abs(x-rx);rx=x;if(rub>W*1.3){rub=0;reveal(0,3400)}},{passive:true});
["touchstart","pointerdown"].forEach(function(n){stage.addEventListener(n,function(){rx=null},{passive:true,capture:true})});
["touchstart","touchmove","pointerdown","pointermove"].forEach(function(n){stage.addEventListener(n,feel,{passive:true,capture:true})});

/* ===== 封面：按住圆点，把线画到十二月 ===== */
var COVER="M62 57.5 C93 57.5 96 66 72 69 S6 70 9 78 S70 80 88 84 S70 93 50 100";
function scale(d){var i=0;return d.replace(/-?\d+(\.\d+)?/g,function(n){return i++%2?(n/100*H).toFixed(1):(n/100*W).toFixed(1)})}
var draw=$("#draw"),ds=sv("svg",{},draw),ghost=sv("path",{fill:"none",stroke:"rgba(255,255,255,.5)","stroke-width":2,"stroke-dasharray":"2 9","stroke-linecap":"round"},ds),ink=sv("path",{fill:"none",stroke:"#ffd84d","stroke-width":3.6,"stroke-linecap":"round"},ds),dots=sv("g",{},ds),knob=sv("g",{id:"knob"},ds),prog=0,hold=false;
sv("circle",{r:30,fill:"#ffd84d","class":"halo"},knob);sv("circle",{r:15,fill:"#ffd84d"},knob);sv("circle",{r:34,fill:"transparent"},knob);
var hint=el("div",{"class":"hint",text:"按住圆点，画到 12 月"},draw),END=.93,L0=1;
function setProg(p){var was=Math.floor(prog/END*12),now=Math.floor(p/END*12);if(now>was&&now<=12)note(now-1);prog=p;ink.style.strokeDashoffset=L0*(1-p);var q=ghost.getPointAtLength(L0*p);knob.setAttribute("transform","translate("+q.x+" "+q.y+")");
  $$("g",dots).forEach(function(g,i){g.setAttribute("opacity",p>=END*(i+.2)/12?1:.6)});hint.style.opacity=p>.06?0:1}
function layCover(){var d=scale(COVER);ghost.setAttribute("d",d);ink.setAttribute("d",d);L0=ghost.getTotalLength();ink.style.strokeDasharray=L0;dots.textContent="";
  for(var i=0;i<12;i++){var q=ghost.getPointAtLength(L0*END*(i+1)/12.6),g=sv("g",{},dots);sv("circle",{cx:q.x,cy:q.y,r:4,fill:"#fff"},g);var t=sv("text",{x:q.x,y:q.y-12,fill:"#fff","font-size":14,"text-anchor":"middle"},g);t.textContent=i+1}setProg(prog)}
function xy(e){var r=stage.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
draw.addEventListener("pointerdown",function(e){var p=xy(e),a=ghost.getPointAtLength(L0*prog);if(prog<1&&Math.hypot(a.x-p.x,a.y-p.y)<56){hold=true;if(prog<.05)stat.stroke=[];stat.stroke.push([p.x/W,p.y/H]);draw.setPointerCapture(e.pointerId)}});
draw.addEventListener("pointermove",function(e){if(!hold)return;var p=xy(e),b=prog,bd=1e9;stat.stroke.push([p.x/W,p.y/H]);
  for(var k=Math.max(0,prog-.06);k<=Math.min(1,prog+.09);k+=.004){var q=ghost.getPointAtLength(L0*k),d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;b=k}}
  if(bd<110)setProg(b);if(prog>=END){hold=false;finish()}});
["pointerup","pointercancel"].forEach(function(n){draw.addEventListener(n,function(){hold=false})});
function finish(){stat.drawn=true;var s=prog,t0=performance.now();(function f(t){var k=Math.max(0,Math.min(1,(t-t0)/350));setProg(s+(1-s)*k);if(k<1)requestAnimationFrame(f);else{rail();if(calm){go(1);return}if(L)L.burst();setTimeout(warp,260)}})(t0)}

/* 声音：低沉的一声闷响，再加一点噼啪 */
var nb_=null;function boom(v,crk){if(!want||!ac||ac.state!=="running")return;if(!nb_){nb_=ac.createBuffer(1,ac.sampleRate*1.6,ac.sampleRate);var d=nb_.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  var t=ac.currentTime;function hit(type,f0,f1,g0,at_,len){var n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=nb_;f.type=type;f.frequency.setValueAtTime(f0,t+at_);f.frequency.exponentialRampToValueAtTime(f1,t+at_+len);g.gain.setValueAtTime(.0001,t+at_);g.gain.linearRampToValueAtTime(g0,t+at_+.008);g.gain.exponentialRampToValueAtTime(.0001,t+at_+len);n.connect(f);f.connect(g);g.connect(ac.destination);n.start(t+at_,Math.random()*.4,len+.05)}
  hit("lowpass",420,50,.75*v,0,.9);if(crk)for(var j=0;j<7;j++)hit("highpass",3200,5200,.05*v,.55+Math.random()*.9,.035)}

/* ===== 开场：点一下，一个点炸成一片星河，再聚成标题 ===== */
var inT=0,inEl=$("#intro");
function intro(){stage_=1;stage.classList.add("dark");inEl.hidden=false;inT=setTimeout(function(){bang()},7000)}
function bang(){if(stage_===2){settle();return}if(stage_!==1)return;clearTimeout(inT);stage_=2;ctx();boom(1.1,true);[0,3,5,7,10].forEach(function(n,i){note(n,.25+i*.16)});inEl.classList.add("go");inEl.style.pointerEvents="auto";L.flash(W/2,H*.42,[1,.72,.38],.95);scene();inT=setTimeout(settle,3900)}
function settle(){clearTimeout(inT);if(!stage_)return;stage_=0;inEl.hidden=true;stage.classList.remove("dark");scene()}
inEl.onclick=function(){bang()};

/* ===== 时光隧道：这一年的照片从身边飞过去 ===== */
var REEL=[[1,"01-10_15"],[3,"f-0320"],[3,"03-20_21"],[4,"q-mines"],[5,"f-0525"],[7,"f-0711"],[7,"07-15_07"],[7,"07-25_10"],[8,"08-01_17"],[8,"08-03_15"],[8,"08-09_11"],[8,"08-26_06"],[8,"08-29_20"],[9,"09-19_20"],[10,"f-1009"],[10,"10-30_24"],[10,"f-1031"],[12,"f-1210"],[12,"q-hashi"],[12,"s-1226"]],reel=[];
function loadReel(){if(reel.length)return;REEL.forEach(function(r,i){var m=el("img",{alt:"",src:"img/"+r[1]+".jpg"},$("#tube"));reel.push(m)})}
var wEnd=null;function warp(){loadReel();fxOn=true;var box_=$("#warp"),wm=$("#wm"),wf=$("#wf"),GAP=250,far=1500,all=far+GAP*REEL.length+150,T=4300,t0=performance.now(),mo=0,done=false;box_.hidden=false;$(".cover").classList.add("off");wf.style.opacity=0;if(L)L.to(function(set){for(var i=0;i<L.N;i++){var a=R(0,6.3),q=R(.5,1.1)*H;set(i,W/2+Math.cos(a)*q,H/2+Math.sin(a)*q,0,1.5,1,.85,.5,0)}},{dur:1.1,sw:.3,sky:SPACE});boom(.5);
  wEnd=function(){if(done)return;done=true;fxOn=false;wEnd=null;if(L)L.warp(null);go(1,true);wm.textContent="";$("#tube").style.visibility="hidden";wf.style.opacity=1;boom(.8);wf.animate&&wf.animate([{opacity:1},{opacity:0}],{duration:420,easing:"ease-out"});wf.style.opacity=0;setTimeout(function(){box_.hidden=true;$("#tube").style.visibility="";$(".cover").classList.remove("off")},700)};
  (function f(t){if(done)return;var k=Math.max(0,Math.min(1,(t-t0)/T)),e=k<.18?k*k/.36:.09+(k-.18)*(.91/.82),dist=all*e;if(L)L.warp([dist/1500,.25+k*.9,Math.min(1,k*6)*.8]);
    reel.forEach(function(m,i){var z=dist-far-i*GAP,a=i*2.3999+.6;if(z<-2000||z>600||!m.naturalWidth){m.style.opacity=0;return}m.style.opacity=Math.min(1,(z+2000)/600)*(z>420?Math.max(0,(600-z)/180):1);m.style.transform="translate3d("+(Math.cos(a)*W*.36).toFixed(1)+"px,"+(Math.sin(a)*H*.25).toFixed(1)+"px,"+z.toFixed(1)+"px) rotateY("+(-Math.cos(a)*24).toFixed(1)+"deg) rotateZ("+(Math.sin(i*5)*7).toFixed(1)+"deg)"});
    var n=Math.max(1,Math.min(12,Math.ceil(k*12)));if(n!==mo){mo=n;note(n-1);wm.textContent=n;wm.animate&&wm.animate([{transform:"scale(.4)",opacity:0},{transform:"scale(1)",opacity:.95,offset:.35},{transform:"scale(1.9)",opacity:0}],{duration:T/12*1.25,fill:"forwards"})}
    wf.style.opacity=k>.93?(k-.93)/.07:0;if(k<1)requestAnimationFrame(f);else wEnd()})(t0)}
$("#warp").onclick=function(){if(wEnd)wEnd()};

/* ===== 结尾：54 场，54 朵烟花 ===== */
var shT=[],CAP=[[1,.82,.3],[.5,1,.86],[1,.45,.32],[.72,.55,1],[.9,.94,1]];
function later(f,ms){shT.push(setTimeout(f,ms))}
function shell(x,y,r,type,c1,c2,L_,loud){if(type===2)r*=.62;var s={x:x,y:y,r:r,type:type,c1:c1,c2:c2,L:L_,gx:x+(W/2-x)*.25+R(-14,14),gy:H*HZ,hz:H*HZ};if(L)L.fire(s);else fire2(s);later(function(){boom(loud,type===1||type===4)},1000)}
function endShow(){shT.forEach(clearTimeout);shT=[];if(L)L.clear();shell2=[]}
function show(){endShow();fin=false;var me=mine().map(function(e){return e.id}),c1=$("#fc1"),c2=$("#fc2");$("#fih").textContent=E.length+" 场，"+E.length+" 朵烟花";$("#wish").textContent="";c1.textContent=c2.textContent="";
  if(calm){finale();return}
  var t=700,lx_=.5;E.forEach(function(e,i){var iv=235+600*Math.max(0,1-i/13),hot=me.indexOf(e.id)>-1,ki=KINDS.findIndex(function(k){return k[0]===e.kind}),c=CAP[ki],nx;do{nx=R(.16,.84)}while(Math.abs(nx-lx_)<.2);lx_=nx;
    (function(x,ty){later(function(){shell(x*W,R(.2,.47)*H,W*(hot?.5:R(.27,.42)),hot?1:ty,hot?[1,.8,.32]:c,hot?[1,.45,.12]:CAP[(ki+1+i%3)%5],hot?3.3:R(1.9,2.4),hot?.8:.42)},t);later(function(){c1.textContent=e.m+" 月 "+e.day+" 日　"+e.name;c2.textContent=hot?"第 "+(i+1)+" 朵，那天你也在":"第 "+(i+1)+" 朵"},t+1000)})(nx,e.kind==="hexagon"?3:[0,4,0,1,4,2][i%6]);t+=iv});
  later(finale,t+900)}
function finale(){fin=true;$("#fc1").textContent=$("#fc2").textContent="";
  if(!calm){[[.5,.27,.72],[.18,.36,.5],[.82,.34,.5],[.32,.2,.56],[.7,.19,.56]].forEach(function(p,i){later(function(){shell(p[0]*W,p[1]*H,p[2]*W,1,[1,.82,.38],[1,.42,.1],3.6,.9)},i*170)});for(var i=0;i<10;i++)(function(i){later(function(){shell(R(.1,.9)*W,R(.18,.5)*H,R(.3,.46)*W,[3,0,4,0][i%4],CAP[i%5],CAP[(i+2)%5],2.3,.5)},900+i*150)})(i)}
  later(function(){$("#fih").textContent="谢谢你，陪我们想了这一年";$("#wish").textContent=WISH;if(cur===P_.fire)scene();[0,2,4,5,7,9,11].forEach(function(n,i){note(n,i*.12)});$("#fc1").textContent="新年快乐";$("#fc2").textContent="点一下夜空，再放一朵"},calm?0:2300);
  if(!calm)(function more(){later(function(){shell(R(.12,.88)*W,R(.1,.2)*H+(Math.random()<.4?H*.42:0),R(.2,.32)*W,[0,2,3,4][Math.random()*4|0],CAP[Math.random()*5|0],CAP[Math.random()*5|0],2.1,.22);more()},R(900,1900))})()}
$(".fire").addEventListener("click",function(e){if(calm||e.target.closest("button"))return;ctx();var r=stage.getBoundingClientRect(),h=Math.random();shell(e.clientX-r.left,Math.min(H*.6,Math.max(H*.08,e.clientY-r.top)),W*R(.34,.5),h<.35?1:h<.6?3:4,CAP[Math.random()*5|0],[1,.5,.2],2.6,.6)});
/* 不支持 WebGL 的手机：用普通画布画简单一些的烟花 */
var shell2=[],r2=0;function fire2(s){s.t=performance.now()+1000;s.p=[];for(var i=0;i<54;i++){var a=i/54*6.283,v=s.type===3?.866/Math.cos(a%1.0472-.5236):s.type===2?1:Math.sqrt(Math.random());s.p.push([Math.cos(a)*v,Math.sin(a)*v])}shell2.push(s);if(!r2)r2=requestAnimationFrame(draw2)}
function draw2(t){var c=$("#f2"),x=c.getContext("2d");c.hidden=false;if(c.width!==W){c.width=W;c.height=H}x.clearRect(0,0,W,H);x.globalCompositeOperation="lighter";x.lineCap="round";shell2=shell2.filter(function(s){var a=(t-s.t)/1000;if(a>s.L)return false;x.strokeStyle="rgb("+s.c1.map(function(v){return v*255|0})+")";if(a<0){var q=Math.max(0,1+a),y=s.gy+(s.y-s.gy)*(1-(1-q)*(1-q));x.globalAlpha=.9;x.lineWidth=2;x.beginPath();x.moveTo(s.x,y);x.lineTo(s.x,y+16);x.stroke();return true}
  function at_(p,a){a=Math.max(0,a);var e=(1-Math.exp(-2*a))*s.r;return[s.x+p[0]*e,s.y+p[1]*e+a*a*16]}x.globalAlpha=Math.pow(1-a/s.L,1.2);x.lineWidth=2.2;x.beginPath();s.p.forEach(function(p){var u=at_(p,a-.14),v=at_(p,a);x.moveTo(u[0],u[1]);x.lineTo(v[0],v[1])});x.stroke();return true});r2=shell2.length?requestAnimationFrame(draw2):0;if(!r2)x.clearRect(0,0,W,H)}

/* ===== 翻页 ===== */
function ease(t){return 1-Math.pow(1-t,3)}
function paint(){strip.style.transform="translate3d(0,"+(-pos*H)+"px,0)"}
function enter(i){pages.forEach(function(p,j){p.classList.toggle("on",j===i);p.inert=j!==i});var nb=$("#nextbtn");nb.hidden=i===0||i>=P_.pick;nb.style.color=i>=P_.jan?"#14264d":"#fff";peek=false;planI=-1;endShow();fin=false;if(i===P_.secret)secret();scene();if(i===P_.fire)show();if(L&&ready)flat(typeI);cycle();stage.dataset.p=i;railAt(i);save()}
function go(i,quick){i=Math.max(0,Math.min(N-1,i));if(i>0&&prog<1)setProg(1);cancelAnimationFrame(raf);if(i!==cur&&document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  if(i===P_.write&&cur!==i)askWrite();
  var from=pos,t0=performance.now(),dur=quick||calm?1:Math.max(320,680*Math.min(1,Math.abs(i-from)+.25)),ch=i!==cur;cur=i;if(ch)enter(i);
  (function f(t){var k=Math.max(0,Math.min(1,(t-t0)/dur));pos=from+(i-from)*ease(k);paint();if(k<1)raf=requestAnimationFrame(f)})(t0)}
var g=null;
stage.addEventListener("touchstart",function(e){if(fxOn||stage_||!$("#result").hidden||hold||e.touches.length>1||e.target.closest("#cards,#knob,#fdots,textarea,input"))return;
  var sc=e.target.closest("[data-scroll]");if(sc&&sc.scrollHeight<=sc.clientHeight+2)sc=null;g={y:e.touches[0].clientY,x:e.touches[0].clientX,t:e.timeStamp,p:pos,sc:sc,on:false,top:sc&&sc.scrollTop<2,end:sc&&sc.scrollTop+sc.clientHeight>sc.scrollHeight-3};if(!sc)cancelAnimationFrame(raf)},{passive:true});
stage.addEventListener("touchmove",function(e){if(!$("#result").hidden)return;if(!g){if(!e.target.closest("textarea"))e.preventDefault();return}
  if(g.sc)return;e.preventDefault();if(hold){g=null;return}
  var dx=e.touches[0].clientX-g.x,dy=e.touches[0].clientY-g.y;if(!g.on&&!g.side&&Math.hypot(dx,dy)<8)return;
  if(!g.on&&!g.side&&Math.abs(dx)>Math.abs(dy)&&(cur===P_.firsts||cur===P_.relief)){g.side=true;g.f=fpos}if(g.side){if(cur===P_.firsts)slide(g.f-dx/fstep());return}
  g.on=true;var p=g.p-dy/H;if(p<0)p*=.3;if(p>N-1)p=N-1+(p-N+1)*.3;pos=p;paint()},{passive:false});
stage.addEventListener("touchend",function(e){if(!g)return;var s=g;g=null;var t=e.changedTouches[0],dy=s.y-t.clientY,dt=Math.max(1,e.timeStamp-s.t);
  if(s.sc){if(s.end&&dy>70)go(cur+1);else if(s.top&&dy<-70)go(cur-1);return}
  if(s.side){if(cur===P_.firsts){var dx=t.clientX-s.x,v=Math.abs(dx/dt)>.35;firstTo(Math.abs(dx)>30&&(v||Math.abs(dx)>W*.18)?firstI+(dx<0?1:-1)*Math.max(1,Math.round(Math.abs(dx)/fstep())):firstI)}return}
  if(!s.on){if(Math.abs(pos-cur)>.001)go(cur);return}
  go(cur+(Math.abs(dy)>H*.17||Math.abs(dy/dt)>.35?(dy>0?1:-1):0))});
stage.addEventListener("touchcancel",function(){if(g){if(g.side&&cur===P_.firsts)firstTo(firstI);g=null;go(cur)}});
var wl=0;stage.addEventListener("wheel",function(e){var sc=e.target.closest("[data-scroll]");if(fxOn||stage_||!$("#result").hidden||sc&&sc.scrollHeight>sc.clientHeight+2&&(e.deltaY>0?sc.scrollTop+sc.clientHeight<sc.scrollHeight-3:sc.scrollTop>2)){wl=Date.now();return}if(Date.now()-wl<850||Math.abs(e.deltaY)<12)return;wl=Date.now();go(cur+(e.deltaY>0?1:-1))},{passive:true});
addEventListener("keydown",function(e){if(fxOn||stage_||!$("#result").hidden||/TEXTAREA|INPUT/.test(e.target.tagName))return;var k=e.key,h=k==="ArrowRight"?1:k==="ArrowLeft"?-1:0;if(k==="ArrowDown"||k==="PageDown")go(cur+1);if(k==="ArrowUp"||k==="PageUp")go(cur-1);if(h&&cur===P_.deck)fling(h);if(h&&cur===P_.firsts)firstTo(firstI+h)});
$("#nextbtn").onclick=function(){go(cur+1)};$$("[data-next]").forEach(function(b){b.onclick=function(){go(cur+1)}});

/* ===== 场次 ===== */
function kind(e){return KINDS.filter(function(k){return k[0]===e.kind})[0][2]}
KINDS.forEach(function(k){var n=E.filter(function(e){return e.kind===k[0]}).length,t=el("span",{},$("#key")),i=el("i",{},t);i.style.setProperty("--c",k[2]);t.appendChild(document.createTextNode(k[1]+" "+n))});
$("#total").textContent=E.length;
for(var m=1;m<=12;m++)(function(m){var c=el("div",{},$("#cal"));E.filter(function(e){return e.m===m}).reverse().forEach(function(e){var b=el("button",{"aria-label":e.m+"月"+e.day+"日 "+e.name},c);b.style.setProperty("--d",e.id);b.style.setProperty("--c",kind(e));b.onclick=function(){ctx();note(e.m-1);$$("#cal .sel").forEach(function(x){x.classList.remove("sel")});b.classList.add("sel");var o=$("#calinfo");o.textContent=e.m+" 月 "+e.day+" 日，"+e.host;el("br",{},o);el("b",{text:e.name},o);o.appendChild(document.createTextNode("　"+e.what))}});el("span",{text:m},c)})(m);

/* 换图：新的一张从上面落下来，旧的退场。made = 没有现场照片，用 tools/still 渲染的静物 */
function pic(box_,f,alt,made){var old=$$(".print",box_),d=el("figure",{"class":"print"},box_);d.style.setProperty("--r",(R(-2.4,2.4)).toFixed(1)+"deg");if(made)el("figcaption",{text:"按当天题型做的静物"},d);el("img",{src:"img/"+f+".jpg",alt:alt},d);
  requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.add("in")})});old.forEach(function(o){o.classList.add("out");setTimeout(function(){o.remove()},500)})}

/* ===== 一步一步，办成大赛 ===== */
var stepI=0,sTouched=false,stT=0;
STEPS.forEach(function(s,i){var b=el("button",{"aria-pressed":"false"},$("#stairs"));b.style.setProperty("--k",i/(STEPS.length-1));el("span",{text:s[0]},b);b.onclick=function(){sTouched=true;clearInterval(stT);ctx();note(i*3);step(i)}});
function step(i){stepI=i;var s=STEPS[i];$("#st").textContent=s[1];$("#sd").textContent=s[2];$$("#stairs button").forEach(function(b,j){b.setAttribute("aria-pressed",String(j===i))});pic($("#spic"),s[3],s[4]);if(cur===P_.contest)scene()}step(0);

/* ===== 第一次：照片横着滑，时间轴可以拖 ===== */
$("#fn").textContent=FIRSTS.length;var fpos=0,fraf=0,frs=FIRSTS.map(function(f,i){var d=el("figure",{"class":"fr"},$("#fpic"));if(f[4])el("figcaption",{text:"按当天题型做的静物"},d);el("img",{alt:f[4]||f[1],draggable:"false"},d);d.style.setProperty("--r",[-1.6,1.2,-.8,1.7][i%4]+"deg");
  var b=el("button",{"aria-label":f[0].replace(".","月")+"日，"+f[1]},$("#fdots"));el("i",{},b);var mo=f[0].split(".")[0];el("span",{text:i&&FIRSTS[i-1][0].split(".")[0]===mo?"":mo+"月"},b);b.onclick=function(){firstTo(i)};return d});
function fstep(){return (frs[0].offsetWidth||W*.7)*1.06}
function slide(p){fpos=Math.max(-.35,Math.min(FIRSTS.length-.65,p));var w=fstep();frs.forEach(function(d,i){var k=i-fpos,a=Math.abs(k);if(a<2.6&&!d.lastChild.src)d.lastChild.src="img/"+FIRSTS[i][3]+".jpg";d.style.visibility=a<1.7?"visible":"hidden";d.style.transform="translate(-50%,-50%) translateX("+k*w+"px) translateY("+Math.min(a,1)*10+"px) rotate("+k*3+"deg) scale("+(1-Math.min(a,1)*.1)+")";d.style.opacity=1-Math.min(a,1.6)*.38})}
function firstTo(i){i=Math.max(0,Math.min(FIRSTS.length-1,i));if(i!==firstI){ctx();note(i)}firstI=i;var f=FIRSTS[i];$("#fdate").textContent=f[0].replace("."," 月 ")+" 日";$("#ft").textContent=f[1];$("#fd").textContent=f[2];$$("#fdots button").forEach(function(x,j){x.className=j===i?"on now":j<i?"on":""});cancelAnimationFrame(fraf);var a=fpos,t0=performance.now();if(calm){slide(i);return}(function go_(t){var k=Math.max(0,Math.min(1,(t-t0)/420));slide(a+(i-a)*ease(k));if(k<1)fraf=requestAnimationFrame(go_)})(t0)}
var fdrag=false,fd=$("#fdots");function scrub(e){var q=fd.getBoundingClientRect();firstTo(Math.floor((e.clientX-q.left)/q.width*FIRSTS.length))}
fd.addEventListener("pointerdown",function(e){fdrag=true;fd.setPointerCapture(e.pointerId);scrub(e)});fd.addEventListener("pointermove",function(e){if(fdrag){var i=Math.floor((e.clientX-fd.getBoundingClientRect().left)/fd.offsetWidth*FIRSTS.length);if(i!==firstI)scrub(e)}});["pointerup","pointercancel"].forEach(function(n){fd.addEventListener(n,function(){fdrag=false})});firstTo(0);
if(L)$("#pcount").textContent=(L.N/10000).toFixed(1).replace(".0","");else $(".relief p").textContent="3 月 20 日，帆书。大屏上的扫雷，一步一步讲清楚。用手指在照片上来回擦擦看。";

/* ===== 扫雷：先给 4×4 入门题，解开后可以再试 3 月 20 日帆书大屏上的原题。两道都只有一个解 =====
   点一下放雷，点两下打叉，点三下清空 */
var LV=[{n:4,c:{"0,0":1,"0,1":2,"1,0":2,"1,2":3,"2,0":3,"2,2":3,"3,0":2},h:"轮到你了，<br>解一道小的",i:"从左上角的 1 开始，它旁边只有一个空格"},{n:5,c:{"0,0":1,"0,3":1,"1,4":1,"2,1":3,"2,2":3,"2,3":3,"3,4":2,"4,0":1,"4,1":1,"4,2":1},h:"他解的那道，<br>换你来",i:"当天大屏上的原题，也只有一个解"}];
var lv=0,MN,mark,won=0,t1=0,bd=$("#board"),cell;
function near(k,f){var p=k.split(",").map(Number);for(var i=-1;i<2;i++)for(var j=-1;j<2;j++)if(i||j){var q=(p[0]+i)+","+(p[1]+j);if(cell[q]&&!(q in MN))f(mark[q]||0)}}
function deal(l){lv=l;MN=LV[l].c;mark={};cell={};won=0;t1=0;bd.textContent="";bd.style.setProperty("--n",LV[l].n);$(".mine h2").innerHTML=LV[l].h;$("#mineinfo").textContent=LV[l].i;$("#clock").textContent="?";
  for(var r=0;r<LV[l].n;r++)for(var c=0;c<LV[l].n;c++)(function(k,nm){if(k in MN){cell[k]=el("span",{text:MN[k]},bd);return}var b=cell[k]=el("button",{"data-s":0,"aria-label":nm+"，空"},bd);el("i",{},b);b.onclick=function(){if(won)return;if(!t1)t1=Date.now();var m=mark[k]=((mark[k]||0)+1)%3;ctx();note([1,5,3][m]);b.setAttribute("data-s",m);b.setAttribute("aria-label",nm+"，"+["空","雷","排除"][m]);check()}})(r+","+c,"第"+(r+1)+"行第"+(c+1)+"列")}
function put(k,m){mark[k]=m;cell[k].setAttribute("data-s",m)}
function tally(){var q={ok:true,bad:false};for(var k in MN){var n=0,e=0;near(k,function(m){if(m===1)n++;else if(!m)e++});var no=n>MN[k]||n+e<MN[k];cell[k].className=no?"over":n===MN[k]?"met":"";if(n!==MN[k])q.ok=false;if(no)q.bad=true}return q}
function won_(){var o=$("#mineinfo");$("#clock").textContent=won+" 秒";o.textContent="";el("b",{text:lv?"全对。你也可以上台讲了。":"全对！"},o);if(!lv){var b=el("button",{text:"再试台上那道"},o);b.onclick=function(){ctx();note(6);deal(1);keep();if(cur===P_.mine)scene();nudge()}}}
function keep(){stat.bd={lv:lv,mark:mark,won:won,t:t1?Date.now()-t1:0};save()}
function check(){var q=tally();nudge();if(!q.ok){$("#mineinfo").textContent=q.bad?"红色的数字对不上了，看看它周围":"数字变灰，说明它周围的雷找齐了";keep();return}
  won=Math.max(1,Math.round((Date.now()-t1)/1000));stat.mine=won;stat.mineLv=lv;clearTimeout(nt);[4,5,7,8,10].forEach(function(n,i){note(n,.1+i*.09)});won_();keep();setTimeout(function(){found(1)},900);
  if(L){L.burst();setTimeout(function(){if(cur===P_.mine)scene()},420)}}
/* 停住 15 秒，就指出下一个能推出来的数字。答案由程序当场解出来，标错的格子也会指出来 */
var nt=0;function solve(){var f=[],q=Object.keys(MN);for(var k in cell)if(!(k in MN))f.push(k);var nb=q.map(function(c){var p=c.split(",").map(Number),b=0;f.forEach(function(k,i){var z=k.split(",").map(Number);if(Math.abs(z[0]-p[0])<2&&Math.abs(z[1]-p[1])<2)b|=1<<i});return b});for(var m=0;m<1<<f.length;m++){var good=q.every(function(c,i){var v=m&nb[i],n=0;while(v){v&=v-1;n++}return n===MN[c]});if(good){var o={};f.forEach(function(k,i){o[k]=m>>i&1});return o}}return{}}
function hint_(){if(cur!==P_.mine||won)return;var A=solve(),at_=null,t="";for(var k in A)if(mark[k]&&(mark[k]===1)!==!!A[k]){at_=k;t="闪动的这一格，再想想"}
  if(!at_)for(var c in MN){var n=0,e=0;near(c,function(m){if(m===1)n++;else if(!m)e++});if(!e)continue;if(MN[c]-n===e){at_=c;t="看闪动的 "+MN[c]+"：剩下的空格正好都是雷";break}if(MN[c]===n&&!at_){at_=c;t="看闪动的 "+MN[c]+"：雷已经找齐，剩下的可以打叉"}}
  if(!at_){var best=99;for(c in MN){e=0;near(c,function(m){if(!m)e++});if(e&&e<best){best=e;at_=c}}t="从闪动的数字入手，和旁边的数字比一比"}
  if(at_){var d=cell[at_];d.classList.remove("blink");void d.offsetWidth;d.classList.add("blink");setTimeout(function(){d.classList.remove("blink")},3300);$("#mineinfo").textContent=t}nudge()}
function nudge(){clearTimeout(nt);if(cur===P_.mine&&!won)nt=setTimeout(hint_,15000)}
deal(0);if(stat.bd){deal(stat.bd.lv);for(var bk in stat.bd.mark)if(cell[bk]&&!(bk in MN))put(bk,stat.bd.mark[bk]);won=stat.bd.won;t1=stat.bd.t?Date.now()-stat.bd.t:0;tally();if(won)won_()}

/* ===== 题型：点一个，光点就拼出它 ===== */
var cyc=0,touched=false;$("#tn").textContent=TYPES.length;
TYPES.forEach(function(t,i){el("button",{text:t[0],"aria-pressed":"false"},$("#types")).onclick=function(){touched=true;clearInterval(cyc);ctx();note(i%12);type(i)}});el("span",{text:"明年继续…"},$("#types"));
function type(i){typeI=i;$("#yt").textContent=TYPES[i][0];$("#yd").textContent=TYPES[i][1];$$("#types button").forEach(function(b,j){b.setAttribute("aria-pressed",String(j===i))});flat(i);if(cur===P_.types)scene()}
// 不支持 WebGL 的手机：题型和六边形改用普通画布和线条
function flat(i){var g=$("#glyph"),w=g.clientWidth,h=g.clientHeight,c=$("canvas",g)||el("canvas",{},g);if(!w)return;w=h=Math.min(w,h);c.width=c.height=w*2;var x=c.getContext("2d");x.scale(2,2);glyph(TYPES[i][0])(x,w,h);if(L){c.classList.remove("dry");void c.offsetWidth;if(cur===P_.types)c.classList.add("dry")}}type(0);
function cycle(){clearInterval(cyc);clearInterval(stT);clearInterval(plT);nudge();if(cur===P_.next){goPlan(-1);if(!plTouched&&!calm)plT=setInterval(function(){if(planI<PL.length-1)goPlan(planI+1);else{clearInterval(plT);goPlan(-1)}},3600)}if(cur===P_.contest&&!sTouched&&!calm){if(stepI)step(0);stT=setInterval(function(){if(stepI<STEPS.length-1)step(stepI+1);else clearInterval(stT)},3000)}if(cur===P_.types&&!touched&&!calm)cyc=setInterval(function(){type((typeI+1)%TYPES.length)},3200)}

/* ===== 2027：点一条，光点画一幅 ===== */
var plT=0,plTouched=false,PL=$$("#plans button");PL.forEach(function(b,i){b.onclick=function(){plTouched=true;clearInterval(plT);ctx();note(i*2+1);goPlan(planI===i?-1:i)}});
function goPlan(i){planI=i;PL.forEach(function(b,j){b.setAttribute("aria-pressed",String(j===i))});$("#plans").classList.toggle("sel",i>-1);if(!L){var y=$("#year"),c=$("canvas",y)||el("canvas",{},y),w=y.clientWidth,h=y.clientHeight;c.width=w*2;c.height=h*2;var x=c.getContext("2d");if(i>-1){x.scale(2,2);plan(i)(x,w,h)}y.classList.toggle("pic",i>-1)}if(cur===P_.next)scene()}

/* ===== 藏起来的四个字：思（擦照片）考（解扫雷）不（点亮六边形）停（按住海面） ===== */
var CLUE=[["relief","照片","用手指在照片上来回擦"],["mine","扫雷","解开那道小的"],["hex","六边形","六个角都点亮"],["partners","合作伙伴","按住海面不放，让它停下来"]],back_=false;
function cnt(){return WORDS.filter(function(x,k){return stat.got[k]}).length}
function found(k){if(stat.got[k])return;stat.got[k]=1;var n=cnt(),q=$("#got");$("b",q).textContent=WORDS[k];$("span",q).textContent=n<4?"找到第 "+n+" 个字，还藏着 "+(4-n)+" 个":"四个字都找齐了";q.classList.toggle("soft",!!L&&k!==1);q.classList.remove("go");void q.offsetWidth;q.classList.add("go");[3,7,10].forEach(function(x,i){note(x,i*.12)});setTimeout(function(){railAt(cur)},1500);save();if(back_){back_=false;setTimeout(function(){go(P_.secret)},2700)}}
function reveal(k,ms){peek=true;scene();setTimeout(function(){found(k)},1300);setTimeout(function(){if(peek){peek=false;scene()}},ms)}
var hT=0,hp=null,sea=$(".partners");function lift(){clearTimeout(hT);hp=null;if(peek&&cur===P_.partners){peek=false;sea.classList.remove("still");scene()}}
sea.addEventListener("pointerdown",function(e){hp=[e.clientX,e.clientY];clearTimeout(hT);hT=setTimeout(function(){if(!hp||cur!==P_.partners)return;ctx();note(0);peek=true;sea.classList.add("still");scene();hT=setTimeout(function(){if(peek)found(3)},1200)},650)});
sea.addEventListener("pointermove",function(e){if(hp&&Math.hypot(e.clientX-hp[0],e.clientY-hp[1])>14)lift()});["pointerup","pointercancel","pointerleave"].forEach(function(n){sea.addEventListener(n,lift)});
stage.addEventListener("contextmenu",function(e){if(!e.target.closest("#result,textarea,input"))e.preventDefault()});
MIX.forEach(function(k,i){var b=el("button",{},$("#slots"));b.onclick=function(){ctx();if(stat.said)return;if(!stat.got[k]){clue(k);return}if(cnt()<4||pickd.indexOf(k)>-1)return;pickd.push(k);note(pickd.length*2+1);secret();if(pickd.length===4){var t=pickd.map(function(x){return WORDS[x]}).join("");if(t==="思考不停"||t==="不停思考"){setTimeout(function(){stat.said=t;save();secret();[0,2,4,7,9,11].forEach(function(x,j){note(x,j*.09)});if(L)L.burst();setTimeout(function(){if(cur===P_.secret)scene()},380)},350)}else setTimeout(function(){pickd=[];secret();$("#sp").textContent="差一点，换个顺序再连";if(cur===P_.secret)scene()},600)}if(!stat.said)scene()}});
function clue(k){$("#sp").textContent="这个字藏在「"+CLUE[k][1]+"」那一页："+CLUE[k][2];var b=$("#sgo");b.hidden=false;b.textContent="回去找";b.onclick=function(){ctx();back_=true;go(P_[CLUE[k][0]])}}
function secret(){var n=cnt(),b=$("#sgo");$("#secword").textContent=stat.said||"";$(".secret").classList.toggle("done",!!stat.said);$$("#slots button").forEach(function(e,i){var k=MIX[i],o=pickd.indexOf(k);e.textContent=stat.got[k]?WORDS[k]:"?";e.setAttribute("aria-label",stat.got[k]?WORDS[k]:"还没找到的字");e.setAttribute("data-o",o>-1?o+1:"")});b.hidden=true;
  if(stat.said){$("#sh").textContent="你把它解开了";$("#sp").textContent=stat.said==="思考不停"?"这也是我们想对 2027 说的话。你的海报已经换成隐藏款":"反过来也对：不停思考，思考不停。你的海报已经换成隐藏款";return}
  if(n===4){$("#sh").textContent="四个字，齐了";$("#sp").textContent="按顺序点，把它们连成一句话"}else{clue([0,1,2,3].filter(function(k){return!stat.got[k]})[0]);$("#sh").textContent=n?"找到 "+n+" 个，还差 "+(4-n)+" 个":"这份回顾里，藏了四个字"}}

/* ===== 进度：读者在封面画的那条线，竖起来贴在屏幕边上 ===== */
var rl=$("#rail"),rp=sv("path",{"class":"bg"},rl),rg=sv("path",{"class":"fg"},rl),rs=CLUE.map(function(c,k){var q=sv("g",{},rl);sv("circle",{r:3},q);var t=sv("text",{"text-anchor":"middle",y:4.5},q);t.textContent=WORDS[k];return q}),RL=1;
function rail(){var h=H-132,q=stat.stroke.length>12?stat.stroke:null,n=36,p=[],i;if(!q){q=[];for(i=0;i<=n;i++){var o=ghost.getPointAtLength(L0*END*i/n);q.push([o.x/W,o.y/H])}}for(i=0;i<=n;i++){var a=q[Math.round(i/n*(q.length-1))];p.push([5+a[0]*9,i/n*h])}
  var d="M"+p[0].join(" ");for(i=1;i<=n;i++)d+="Q"+p[i-1].map(function(v){return v.toFixed(1)}).join(" ")+" "+((p[i-1][0]+p[i][0])/2).toFixed(1)+" "+((p[i-1][1]+p[i][1])/2).toFixed(1);rl.setAttribute("height",h);rp.setAttribute("d",d);rg.setAttribute("d",d);RL=rg.getTotalLength();rg.style.strokeDasharray=RL;
  rs.forEach(function(e,k){var t=rg.getPointAtLength(RL*P_[CLUE[k][0]]/(N-1));e.setAttribute("transform","translate("+t.x+" "+t.y+")")});railAt(cur)}
function railAt(i){rg.style.strokeDashoffset=RL*(1-i/(N-1));rl.classList.toggle("off",i===0||i===P_.fire);rl.classList.toggle("dk",i>=P_.jan&&i<P_.fire);rs.forEach(function(e,k){e.setAttribute("class",stat.got[k]?"got":"")})}

/* ===== 六边形 ===== */
HEX.forEach(function(h,k){var b=el("button",{text:h[0],"aria-pressed":"false"},$("#hexbox"));if(stat.hex[k])b.setAttribute("aria-pressed","true");b.onclick=function(){stat.hex[k]=1;ctx();note(k*2);b.setAttribute("aria-pressed","true");$("#ht").textContent=h[1];$("#hd").textContent=h[3].replace("."," 月 ")+" 日。"+h[2];var n=Object.keys(stat.hex).length;$("#hn").textContent=n>5?"六个角都亮了":"还有 "+(6-n)+" 个角没亮";if(n>5&&!stat.hexAll){stat.hexAll=1;[0,2,4,5,7,9].forEach(function(x,i){note(x,.15+i*.08)});setTimeout(function(){found(2)},1500)}save();scene()}});
function layHex(){var b=box("#hexbox");if(!L){var o=$("#hexbox svg");if(o)o.remove();var q=Math.min(b.w*.31,b.h*.34),pt=[];for(var k=0;k<6;k++)pt.push((b.w/2+Math.cos(-PI/2+k*PI/3)*q)+","+(b.h/2+Math.sin(-PI/2+k*PI/3)*q));sv("polygon",{points:pt.join(" "),fill:"rgba(255,216,77,.14)",stroke:"#ffd84d","stroke-width":2.5},sv("svg",{},$("#hexbox")));flat(typeI)}var r=Math.min(b.w*.31,b.h*.34)+Math.min(36,b.h*.1);$$("#hexbox button").forEach(function(e,k){var a=-PI/2+k*PI/3;e.style.left=b.w/2+Math.cos(a)*(r+(k%3?12:0))+"px";e.style.top=b.h/2+Math.sin(a)*r+"px"})}

/* 照片堆 */
var cards=$("#cards"),top_=0,cd=null;
DECK.forEach(function(d){var f=el("figure",{},cards);el("img",{src:"img/"+d[0]+".jpg",alt:d[1]+"，"+d[2],draggable:"false"},f)});
var figs=$$("figure",cards);
function stack(dx,anim){var n=figs.length;figs.forEach(function(f,i){var z=(i-top_+n)%n,k=z===0?0:Math.min(z,3)-Math.min(1,Math.abs(dx)/160);f.style.transition=anim?"transform .45s cubic-bezier(.2,.8,.2,1),opacity .3s":"none";f.style.zIndex=n-z;f.style.opacity=z>3?0:1;
  f.style.transform=z===0?"translate("+dx+"px,"+Math.abs(dx)*.06+"px) rotate("+dx*.045+"deg)":"translate("+(z%2?1:-1)*k*3+"px,"+k*9+"px) rotate("+(z%2?1:-1)*k*1.5+"deg) scale("+(1-k*.025)+")"});
  $("#ct").textContent=DECK[top_][1];$("#cd").textContent=DECK[top_][2]}
var fly=false;
function fling(s){if(fly)return;fly=true;var f=figs[top_];f.style.transition="transform .3s ease-in";f.style.transform="translate("+(-s*W*1.25)+"px,30px) rotate("+(-s*18)+"deg)";setTimeout(function(){top_=(top_+1)%figs.length;stack(0,true);f.style.transition="none";fly=false;stat.cards[top_]=1},calm?10:270)}
cards.addEventListener("pointerdown",function(e){if(fly)return;cd={x:e.clientX,y:e.clientY,t:e.timeStamp};cards.setPointerCapture(e.pointerId)});
cards.addEventListener("pointermove",function(e){if(!cd||fly)return;var dx=e.clientX-cd.x,dy=e.clientY-cd.y;if(!cd.ax&&Math.hypot(dx,dy)>8)cd.ax=Math.abs(dx)>=Math.abs(dy)?"x":"y";if(cd.ax==="x")stack(dx,false);else if(cd.ax==="y"){pos=cur-dy/H;cancelAnimationFrame(raf);paint()}});
cards.addEventListener("pointerup",function(e){if(!cd)return;var s=cd;cd=null;var dx=e.clientX-s.x,dy=e.clientY-s.y,dt=Math.max(1,e.timeStamp-s.t);
  if(s.ax==="y"){go(cur+(Math.abs(dy)>H*.17||Math.abs(dy/dt)>.35?(dy<0?1:-1):0));return}
  if(!s.ax||Math.abs(dx)>70||Math.abs(dx/dt)>.4)fling(dx>0?-1:1);else stack(0,true)});
cards.addEventListener("pointercancel",function(){cd=null;stack(0,true);go(cur)});

/* 伙伴：数桥 */
var P=[["好奇象图书馆",50,48,["curious-elephant.png"],"","#fff100"],["帆书",50,8,["fanshu.png"],"","#f3eee6"],["新公园",85,8,["new-park.webp"]],["桃源村",15,8],["海底捞",15,48,["haidilao.webp"]],["USANA",85,48,["usana.webp"],"更年期咖啡馆社区","#0a4a9e"],["宇宙客厅",85,86,["universe-living-room.webp"]],["福州鼓山新区教育集团",50,86,["gushan-education-1.webp","gushan-education-2.webp"],"福州鼓山新区\n教育集团"],["小彼恩",15,86,["littlebean.png"],"","#b01e1d"]],BR=[[0,1],[1,2],[1,3],[0,4],[0,5],[5,6],[0,7],[4,8]];
var is=$("#isles"),isv=sv("svg",{viewBox:"0 0 100 100",preserveAspectRatio:"none"},is);
BR.forEach(function(b,i){var p=P[b[0]],q=P[b[1]];sv("line",{x1:p[1],y1:p[2],x2:q[1],y2:q[2],pathLength:1,style:"--d:"+i+";stroke-width:.7"},isv)});
P.forEach(function(p,i){var n=E.filter(function(e){return e.host===p[0]||e.co===p[0]}).length;if(!n)return;var d=el("div",{"class":"isle"+(i?"":" hub"),style:"left:"+p[1]+"%;top:"+p[2]+"%;--d:"+i,role:"img","aria-label":p[0]+"，"+n+" 场"},is),t=el("div",{"class":"tile"},d);if(p[5])t.style.background=p[5];if(p[3])p[3].forEach(function(f){el("img",{src:"logo/"+f,alt:""},t)});else el("strong",{text:p[0]},t);el("b",{text:n},t);if(p[4])el("span",{text:p[4]},d)});


/* ===== 一月 ===== */
var now=new Date(),today=now.getFullYear()<2027?"00-00":now.getFullYear()>2027||now.getMonth()>0?"99-99":"01-"+("0"+now.getDate()).slice(-2),NEXT=JAN.filter(function(j){return j[0]>=today});
var booted=false;function save(){if(!booted)return;try{localStorage.setItem(KEY,JSON.stringify({stat:stat,ms:Date.now()-stat.t0,picked:picked,msg:msg.value,nick:nick.value,p:cur}));sessionStorage.setItem(KEY,cur)}catch(e){}}addEventListener("pagehide",function(){if(t1&&!won)keep();save()});
function md(s){return +s.slice(0,2)+"."+(+s.slice(3))}
if(NEXT.length)NEXT.forEach(function(j){var d=el("div",{},$("#jans"));el("b",{text:md(j[0])},d);var t=el("span",{},d);el("strong",{text:j[1]},t);el("small",{text:j[2]+"。"+j[3]},t)});
else{$("#jh").textContent="新一期活动，正在排";$("#jp").textContent="日期会先发在 CodeRaft 公众号，最后一页可以扫码关注";JAN.forEach(function(j){var d=el("div",{},$("#jans"));el("b",{text:md(j[0])},d);var t=el("span",{},d);el("strong",{text:j[1]},t);el("small",{text:j[2]},t)})}

/* ===== 来过，或第一次来 ===== */
var picked=old&&old.picked||{};
function way(w){stat.way=w;$("#ask").hidden=!!w;$("#old").hidden=w!=="old";$("#new").hidden=w!=="new"}
$$("[data-way]").forEach(function(b){b.onclick=function(){way(b.dataset.way)}});$$("[data-back]").forEach(function(b){b.onclick=function(){way("")}});
for(m=1;m<=12;m++){var list=E.filter(function(e){return e.m===m});if(!list.length)continue;el("h3",{text:m+" 月"},$("#picks"));list.forEach(function(e){var b=el("button",{"aria-pressed":"false"},$("#picks"));el("i",{},b);el("em",{text:e.day},b);el("span",{text:e.name},b);function show(){b.setAttribute("aria-pressed",String(!!picked[e.id]));var n=E.filter(function(q){return picked[q.id]}).length;$("#pn").textContent=n?"你来过 "+n+" 场":"点亮你来过的场次"}show();b.onclick=function(){picked[e.id]=!picked[e.id];if(picked[e.id]){ctx();note(mine().length+1)}show();save()}})}
function mine(){return stat.way==="new"?[]:E.filter(function(e){return picked[e.id]})}
function rec(){return NEXT.filter(function(j){return j[4]===stat.want})[0]||NEXT[0]}
WANTS.forEach(function(w){var b=el("button",{text:w[1],"aria-pressed":"false"},$("#wants"));b.onclick=function(){stat.want=w[0];ctx();note(6);$$("#wants button").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});var r=rec();$("#wn").textContent=r?md(r[0]).replace("."," 月 ")+" 日，"+r[3]+"：「"+r[1]+"」":"新一期活动会先发在公众号"}});
function askWrite(){var n=!mine().length;$("#wh").innerHTML=n?"给 2027 的自己，<br>留一句话":"哪个瞬间，<br>你到现在还记得？";$("#msg").placeholder=n?"比如：今年想学会一种新的谜题":"比如：卡了二十分钟，旁边的人说「你看左上角」"}

/* ===== 写一句，生成海报 ===== */
var msg=$("#msg"),nick=$("#nick");if(old){msg.value=old.msg||"";nick.value=old.nick||""}msg.oninput=function(){$("#left").textContent=80-msg.value.length;save()};nick.oninput=function(){save()};msg.oninput();
$("#note").textContent=C.submitUrl?"写下的话会发给 CodeRaft，不写也能生成":"写下的话只留在你的手机里，不会上传";if(!C.submitUrl)$("#okrow").hidden=true;
function img(s){return new Promise(function(ok){var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=s})}
function wrap(x,t,w){var out=[],l="";Array.from(t).forEach(function(ch){if(ch==="\n"){out.push(l);l="";return}if(x.measureText(l+ch).width>w&&!/[，。！？、；：」』）]/.test(ch)){out.push(l);l=ch}else l+=ch});if(l)out.push(l);return out}
function dots_(x,n,f){for(var i=0;i<n;i++)f(i)}
function facts(){var a=[];if(stat.mine)a.push([stat.mine<600?stat.mine+" 秒":Math.round(stat.mine/60)+" 分钟",stat.mineLv?"解开帆书那道扫雷":"解开一道扫雷"]);var h=Object.keys(stat.hex).length;if(h)a.push([h+" 个角","在六边形上点亮"]);var c=Object.keys(stat.cards).length;if(c>2)a.push([c+" 张","翻过的现场照片"]);if(a.length<3)a.push([Math.max(1,Math.round((Date.now()-stat.t0)/60000))+" 分钟","陪我们走完这一年"]);if(cnt()===4&&a.length>2)a[2]=["4 个字","藏在回顾里，全找到"];return a.slice(0,3)}
async function poster(){
  try{await document.fonts.load("60px Head","年")}catch(e){}
  var im=await Promise.all([img("img/logo.png"),img("img/qr-page.png")]),gold=!!stat.said,c=document.createElement("canvas"),x=c.getContext("2d"),w=1080,h=1680,F=FF,U='"PingFang SC","HarmonyOS Sans SC","MiSans","Microsoft YaHei",sans-serif',sel=mine(),name=nick.value.trim(),say=msg.value.trim(),i;c.width=w;c.height=h;
  var gr=x.createLinearGradient(0,0,0,h);(gold?[[0,"#1c0f2e"],[.34,"#5b2350"],[.6,"#b84a3a"],[.8,"#f59a3c"],[1,"#ffe08a"]]:[[0,"#0b1433"],[.36,"#232a66"],[.62,"#6a4a86"],[.82,"#ea8a62"],[1,"#ffd27a"]]).forEach(function(s){gr.addColorStop(s[0],s[1])});x.fillStyle=gr;x.fillRect(0,0,w,h);
  x.globalCompositeOperation="lighter";for(i=0;i<420;i++){x.globalAlpha=R(.1,.7)*(i%17?1:.3);x.fillStyle=["#ffd84d","#ffffff","#9db8ff","#ff9d7a"][i%4];x.beginPath();x.arc(R(0,w),Math.pow(Math.random(),1.3)*h*.92,i%17?R(.8,2.6):R(8,20),0,7);x.fill()}x.globalAlpha=1;x.globalCompositeOperation="source-over";
  if(im[0])x.drawImage(im[0],80,72,270,270*im[0].height/im[0].width);
  x.fillStyle="#fff";x.font=name?"600 72px "+U:"78px "+F;x.fillText(name?name+" 的":"我的",80,288);x.font="78px "+F;x.fillText("2026 成长思绪",80,386);
  if(gold){x.strokeStyle="#ffe08a";x.lineWidth=5;x.strokeRect(28,28,w-56,h-56);x.lineWidth=1.5;x.strokeRect(40,40,w-80,h-80);x.save();x.translate(892,212);x.rotate(.12);x.beginPath();for(i=0;i<6;i++)x.lineTo(118*Math.cos(-PI/2+i*PI/3),118*Math.sin(-PI/2+i*PI/3));x.closePath();x.fillStyle="#ffd84d";x.shadowColor="rgba(255,200,80,.8)";x.shadowBlur=50;x.fill();x.shadowBlur=0;x.strokeStyle="#7a2a3a";x.lineWidth=3;x.scale(.9,.9);x.stroke();x.fillStyle="#7a2a3a";x.textAlign="center";x.font="66px "+F;x.fillText(stat.said.slice(0,2),0,-4);x.fillText(stat.said.slice(2),0,64);x.restore();x.textAlign="left"}
  function glow(path,lw){x.save();x.strokeStyle="#ffd84d";x.lineJoin=x.lineCap="round";x.shadowColor="rgba(255,190,60,.9)";x.shadowBlur=38;x.lineWidth=lw;x.stroke(path);x.shadowBlur=12;x.stroke(path);x.strokeStyle="#fff6d2";x.shadowBlur=0;x.lineWidth=lw*.35;x.stroke(path);x.restore()}
  var head,sub="";
  if(sel.length){ /* 来过：场次连成线 */
    var X0=104,DX=79.3,BASE=812,DY=36,by={},pt={};E.forEach(function(e){var n=by[e.m]=(by[e.m]||0)+1;pt[e.id]={x:X0+(e.m-1)*DX,y:BASE-(n-1)*DY}});
    x.fillStyle="#d5dcf7";x.font="26px "+F;x.textAlign="center";for(i=1;i<=12;i++)x.fillText(i,X0+(i-1)*DX,BASE+54);x.textAlign="left";
    E.forEach(function(e){var p=pt[e.id];x.fillStyle=kind(e);x.globalAlpha=.62;x.beginPath();x.arc(p.x,p.y,8,0,7);x.fill();x.globalAlpha=1});
    var ln=new Path2D();sel.forEach(function(e,i){var p=pt[e.id];i?ln.lineTo(p.x,p.y):ln.moveTo(p.x,p.y)});if(sel.length>1)glow(ln,9);
    sel.forEach(function(e){var p=pt[e.id];x.fillStyle="#ffd84d";x.beginPath();x.arc(p.x,p.y,16,0,7);x.fill();x.fillStyle="#fff6d2";x.beginPath();x.arc(p.x,p.y,7,0,7);x.fill()});
    head="来过 "+sel.length+" 场，画出了这条线"}
  else{ /* 第一次来：用封面上亲手画的那条线 */
    var q=stat.drawn&&stat.stroke.length>12?stat.stroke:null;if(!q){q=[];for(i=0;i<=60;i++){var o=ghost.getPointAtLength(L0*END*i/60);q.push([o.x/W,o.y/H])}}
    var xs=q.map(function(p){return p[0]}),ys=q.map(function(p){return p[1]}),x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys),mp=function(p){return[110+(p[0]-x0)/(x1-x0||1)*860,480+(p[1]-y0)/(y1-y0||1)*350]};
    var pa=new Path2D(),pr=mp(q[0]);pa.moveTo(pr[0],pr[1]);for(i=1;i<q.length;i++){var n=mp(q[i]);pa.quadraticCurveTo(pr[0],pr[1],(pr[0]+n[0])/2,(pr[1]+n[1])/2);pr=n}pa.lineTo(pr[0],pr[1]);glow(pa,11);
    x.textAlign="center";for(i=0;i<12;i++){var d=mp(q[Math.round((q.length-1)*(i+.6)/12)]);x.fillStyle="#fff";x.beginPath();x.arc(d[0],d[1],11,0,7);x.fill();x.font="26px "+F;x.fillText(i+1,d[0],d[1]-24)}x.textAlign="left";
    var re=rec();head=re?"下一站，"+re[1]:"2027，我也来解一题";sub=re?md(re[0]).replace("."," 月 ")+" 日，"+re[3]:""}
  x.fillStyle="#ffd84d";x.font="46px "+F;x.fillText(head,80,944);if(sub){x.fillStyle="#fff";x.font="500 32px "+U;x.fillText(sub,80,992)}
  /* 成绩是主角：第一个最大，另外两个跟在旁边 */
  var fy=sub?1136:1104,fx=80;facts().forEach(function(f,i){var n=f[0].split(" "),z=i?84:148;x.fillStyle=i?"#fff":"#ffe98f";x.font=z+"px "+F;x.fillText(n[0],fx,fy);var nw=x.measureText(n[0]).width;x.font=(i?36:54)+"px "+F;x.fillText(n[1],fx+nw+10,fy);nw+=10+x.measureText(n[1]).width;x.font="500 "+(i?27:30)+"px "+U;x.fillStyle="#fff";var ll=wrap(x,f[1],i?250:360);ll.forEach(function(t,j){x.fillText(t,fx,fy+48+j*36)});fx=i?760:Math.max(480,fx+nw+50)});
  if(say){x.font="500 36px "+U;var ls=wrap(x,say,830).slice(0,4),bh=ls.length*50+44,cy=fy+116;x.fillStyle="rgba(255,250,238,.95)";x.beginPath();x.rect(80,cy,920,bh);x.fill();x.fillStyle="#14264d";ls.forEach(function(l,i){x.fillText(l,122,cy+58+i*50)})}
  if(im[1]){x.fillStyle="#fff";x.imageSmoothingEnabled=false;x.fillRect(820,1470,180,180);x.drawImage(im[1],823,1473,174,174)}
  x.fillStyle="#14264d";x.font="38px "+F;x.fillText("2027 思考不停",80,1580);x.font="28px "+F;x.fillText("扫码，画出你的 2026",80,1630);
  return c.toDataURL("image/jpeg",.9)}
async function send(){if(!C.submitUrl||!msg.value.trim())return null;
  try{var r=await fetch(C.submitUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:msg.value.trim(),nick:nick.value.trim(),events:mine().map(function(e){return e.date+" "+e.name}),allowPublic:$("#ok").checked})});return r.ok}catch(e){return false}}
function told(s){$("#rs").textContent=s===false?"图做好了，但留言没有送达":s?"留言收到了，谢谢。长按图片保存":"长按图片，保存或转发";$("#retry").hidden=s!==false}
var busy=false,made="";$("#fol").onclick=function(){var q=this.textContent==="关注公众号";$("#poster").src=q?"img/qr.jpg":made;$("#rs").textContent=q?"长按识别，关注 CodeRaft 泛编程":"长按图片，保存或转发";this.textContent=q?"回到海报":"关注公众号"};
var sent=null;
async function unveil(){if(busy)return;busy=true;var b=$("#seal"),t=b.textContent;try{if(!made){b.textContent="正在画…";made=await poster()}$("#poster").src=made;$("#fol").textContent="关注公众号";told(sent);$("#result").hidden=false;live=false}finally{busy=false;b.textContent=t}}
$("#seal").onclick=unveil;
$("#form").onsubmit=async function(e){e.preventDefault();if(busy)return;busy=true;var b=$("#form .btn"),t=b.textContent;b.textContent="正在画…";msg.blur();nick.blur();try{var r=await Promise.all([poster(),send()]);made=r[0];sent=r[1]}finally{busy=false;b.textContent=t}go(P_.fire)};
$("#retry").onclick=async function(){told(await send())};$("#edit").onclick=function(){$("#result").hidden=true;live=true;made="";go(P_.write)};$("#again").onclick=function(){$("#result").hidden=true;live=true;go(0,true)};

/* 微信分享卡片：签名接口配好后才启用 */
if(C.wxSignUrl&&/MicroMessenger/i.test(navigator.userAgent)){var s=el("script",{src:"https://res.wx.qq.com/open/js/jweixin-1.6.0.js"},document.head);s.onload=function(){var u=location.href.split("#")[0];fetch(C.wxSignUrl+"?url="+encodeURIComponent(u)).then(function(r){return r.json()}).then(function(k){wx.config({appId:k.appId,timestamp:k.timestamp,nonceStr:k.nonceStr,signature:k.signature,jsApiList:["updateAppMessageShareData","updateTimelineShareData"]});wx.ready(function(){var o={title:C.share.title,desc:C.share.desc,link:u,imgUrl:C.share.img};wx.updateAppMessageShareData(o);wx.updateTimelineShareData(o)})}).catch(function(){})}}

/* 高度只在宽度变化时重算，键盘弹出不跳版 */
function lay(force){if(!force&&stage.clientWidth===W&&/TEXTAREA|INPUT/.test(document.activeElement.tagName))return;H=innerHeight;document.documentElement.style.setProperty("--H",H+"px");W=stage.clientWidth;layCover();layHex();slide(fpos);if(booted)rail();if(L){photoPx=null;L.size(W,H);scene(true)}paint()}
var rz=0;addEventListener("resize",function(){clearTimeout(rz);rz=setTimeout(lay,120)});
lay(true);stack(0,false);
/* 同一个窗口里刷新：回到原来那页。重新打开：从封面开始，给一个「接着上次看」。网址里不留页码，转发出去永远从头开始 */
var st0=0,seen=null;try{seen=sessionStorage.getItem(KEY)}catch(e){}if(seen!=null)st0=+seen||0;if(/^(127|192|localhost)/.test(location.hostname)&&location.hash)st0=parseInt(location.hash.slice(1),10)||0;st0=Math.max(0,Math.min(N-1,st0));if(location.hash&&!/^(127|192|localhost)/.test(location.hostname))history.replaceState(null,"",location.pathname+location.search);
if(stat.way)way(stat.way);if(stat.want)$$("#wants button")[WANTS.findIndex(function(w){return w[0]===stat.want})].click();
if(!st0&&old&&old.p>1){var rs_=el("button",{id:"resume",text:"接着上次看"},$(".cover"));$(".sub").after(rs_);rs_.onclick=function(){ctx();rs_.remove();go(old.p)}}
rail();if(!st0&&L&&!calm)intro();if(st0)go(st0,true);else enter(0);booted=true;save();setTimeout(loadReel,st0?6000:900);
function start(){if(ready)return;ready=true;if(L){L.to(function(set){for(var i=0;i<L.N;i++)set(i,R(-.2,1.2)*W,R(-.2,1.2)*H,0,R(1,3),1,.8,.5,R(0,.5))},{now:true,sky:SK[cur]});scene();requestAnimationFrame(loop)}}
Promise.race([document.fonts?document.fonts.load("60px Head","这一年想了又0123456789"):0,new Promise(function(r){setTimeout(r,2500)})]).then(start,start);
})();
