(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var C=window.YEAR_CONFIG,E=window.EVENTS,stage=$("#stage"),strip=$("#strip"),pages=$$(".pg"),N=pages.length,PI=Math.PI;
var W=0,H=0,cur=0,pos=0,raf=0,NS="http://www.w3.org/2000/svg",calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
var P_={};pages.forEach(function(p,i){P_[p.classList[1]]=i});
var stat={t0:Date.now(),mine:0,hex:{},cards:{0:1},stroke:[],way:"",want:""};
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
var SK=[["171d4d","4d2d63","d8684a",[.72,1.02,.55,.5],"ff9c4a"],["191f50","57305f","b9524c",[.3,1.05,.6,.35],"ff9c4a"],["131a47","3b2a60","834460",[.8,.12,.5,.16],"8a7bff"],["10183f","2a2a60","5b3d6c",[.5,.42,.5,.16],"7a83ff"],["0a1130","121b45","28294f",[.5,.34,.6,.12],"5b7cff"],["0a1233","132154","1b2a63",[.5,.66,.55,.2],"3f6fff"],["080f2c","101b48","1a2c66",[.5,.34,.42,.22],"5b7cff"],["080f2c","131c50","28235c",[.5,.45,.42,.26],"8a6bff"],["0a1130","1c1f4f","33295c",[.5,.5,.6,.16],"ff9c6a"],["10143a","2a2050","4d2a52",[.5,.2,.6,.2],"ffb45a"],["08173a","0b2f56","0c4460",[.5,.55,.4,.25],"2fc3c9"],["13296a","2f3f86","8a5a86",[.5,1.1,.34,.8],"ff9a50"],["ffc58c","ffe3c0","fff3e0",[.78,.02,.5,.13],"ffe0a0"],["ffcf9c","ffe7c9","fff4e4",[.3,.02,.5,.12],"ffe0a0"],["ffd6a8","ffebd2","fff6e9",[.5,.02,.5,.1],"ffe0a0"]]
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
relief:function(){var b=box("#photo"),n=L.N,as=b.w/b.h,co=Math.floor(Math.sqrt(n*as)),ro=Math.floor(n/co),cell=b.w/co;
  if(!photoPx||photoPx.co!==co){if(!im0.naturalWidth)return[ambient({n:900}),{amp:14}];cv.width=co;cv.height=ro;cx.setTransform(1,0,0,1,0,0);var iw=im0.naturalWidth,ih=im0.naturalHeight,sw=Math.min(iw,ih*as),sh=sw/as;cx.drawImage(im0,(iw-sw)*.5,(ih-sh)*.35,sw,sh,0,0,co,ro);photoPx={co:co,ro:ro,d:cx.getImageData(0,0,co,ro).data}}
  var d=photoPx.d;return[function(set){for(var i=0;i<n;i++){if(i>=co*ro){dust(set,i,i-co*ro,{n:200});continue}var c=i%co,r=i/co|0,j=i*4,R_=d[j]/255,G_=d[j+1]/255,B_=d[j+2]/255,lu=.3*R_+.59*G_+.11*B_,ed=Math.min(1,Math.min(r,ro-1-r)/7);set(i,b.x+(c+.5)*cell,b.y+(r+.5)*b.h/ro,(lu-.4)*64,cell*1.75,Math.min(1,R_*1.12+.015),Math.min(1,G_*1.12+.02),Math.min(1,B_*1.12+.05),ed)}},{amp:.25,cx:W/2,cy:b.y+b.h/2,sway:.3,dur:2,solid:.92}]},
mine:function(){var c=box("#clock"),b=box("#board"),t=won?won+" 秒":"?",l=pixels(c.w,c.h,2,function(x,w,h){x.font=h*(won?.82:1)+"px "+FF;x.textAlign="center";x.textBaseline="middle";x.fillStyle="#fff";x.fillText(t,w/2,h*.54)}),A=shape(l,{x:c.x,y:c.y,part:.42,dust:{n:0},col:function(){return won?GOLD:[.72,.82,1]}});
  return[function(set){A(function(i,x,y,z,s,r,g,bl,a){if(i<L.N*.42){set(i,x,y,z,s,r,g,bl,a);return}if(i<L.N*.78){var k=i%4,u=Math.random(),q=10+R(-1,1)*(i%3?1.2:5),X=k<2?b.x-q+u*(b.w+2*q):k===2?b.x-q:b.x+b.w+q,Y=k<2?(k?b.y+b.h+q:b.y-q):b.y-q+u*(b.h+2*q);set(i,X,Y,0,R(1,2.2),won?1:.55,won?.85:.72,won?.32:1,R(.2,.8));return}dust(set,i,i-L.N*.78,{n:600})})},{amp:1.1,solid:.1}]},
types:function(){var b=box("#glyph"),s=Math.min(b.w,b.h),l=pixels(b.w,b.h,2.6,glyph(TYPES[typeI][0]));return[shape(l,{x:b.x,y:b.y,part:.97,s0:1.1,s1:2,al:.95,dust:{n:0}}),{amp:.12,dur:1,solid:1,sw:.45,paper:[b.x+(b.w-s)/2,b.y+(b.h-s)/2,s,s]}]},
hex:function(){var b=box("#hexbox"),r=Math.min(b.w*.31,b.h*.34),X=b.x+b.w/2,Y=b.y+b.h/2,v=[],all=Object.keys(stat.hex).length>5;for(var k=0;k<6;k++)v.push([Math.cos(-PI/2+k*PI/3)*r,Math.sin(-PI/2+k*PI/3)*r]);
  return[function(set){var n=L.N;for(var i=0;i<n;i++){var f=i/n,k=i%6,A=v[k],B=v[(k+1)%6],u=Math.random(),on=stat.hex[k];
    if(f<.36){var z=(i/6|0)%2?22:-22;set(i,X+A[0]+(B[0]-A[0])*u+R(-1,1),Y+A[1]+(B[1]-A[1])*u+R(-1,1),z,R(1.2,2.4),.6,.75,1,R(.35,.9))}
    else if(f<.44)set(i,X+A[0],Y+A[1],R(-22,22),R(1.2,2.2),.6,.75,1,.6);
    else if(f<.62){var q=on?R(0,26)*Math.sqrt(Math.random()):R(0,7),a=R(0,6.3);set(i,X+A[0]+Math.cos(a)*q,Y+A[1]+Math.sin(a)*q,R(-14,14),on?R(1.4,3.4):R(1,2),on?1:.6,on?.84:.75,on?.32:1,on?R(.4,1):.5)}
    else if(f<.94){var m=R(0,1),w=R(0,1-m);set(i,X+(A[0]*m+B[0]*w),Y+(A[1]*m+B[1]*w),R(-22,22),R(1,2.6),on?1:.45,on?.8:.55,on?.35:1,on?(all?R(.35,.95):R(.15,.6)):R(0,.16))}
    else dust(set,i,i-n*.94,{n:700})}},{amp:.8,cx:X,cy:Y,sway:.75,dur:1.2,solid:.1}]},
deck:function(){return[ambient({n:240,c:[CORAL,GOLD,BLUE]}),{amp:18}]},
contest:function(){var b=box("#stairs"),n=STEPS.length,cw=b.w/n;return[function(set){for(var i=0;i<L.N;i++){var f=i/L.N;if(f>.72){dust(set,i,i-L.N*.72,{n:260});continue}var k=i%n,on=k<=stepI,top=b.y+b.h*(.72-.72*k/(n-1))+16,bt=b.y+b.h,u=Math.random(),edge=i%5<2,x=b.x+k*cw+3+u*(cw-6),y=edge?top+R(0,2.4):top+(bt-top)*Math.pow(Math.random(),.8),c=k===stepI?GOLD:[.72,.66,1];set(i,x,y,0,edge?R(1.6,3):R(1,2.2),c[0],c[1],c[2],on?(edge?R(.7,1):R(.1,.6)*(1-(y-top)/(bt-top+30))):(edge?.3:R(0,.12)))}},{amp:.8,dur:1.2,sw:.5,solid:.1}]},
partners:function(){return[function(set){var top=H*.24;for(var i=0;i<L.N;i++){var d=Math.pow(Math.random(),.8),y=top+(H*1.04-top)*Math.pow(d,1.35);if(i<500){dust(set,i,i,{n:420,y1:.24,c:[CREAM,BLUE]});continue}var sp=Math.random()<.05;set(i,R(-20,W+20),y,d,R(.9,1.5)+d*1.9,sp?1:.2+.2*d,sp?.88:.62+.2*d,sp?.55:.85,(sp?.9:.5)*R(.4,1))}},{amp:1.5,wave:1,dur:2.1}]},
next:function(){var b=box("#year");return[word("2027",b,Math.min(b.h*.98,W*.4),{z:15,part:.93,al:.95,s0:1.5,s1:3,col:function(p){return[1,.96-.1*p[1]/b.h,.86-.4*p[1]/b.h]},dust:{n:380,y0:.75}}),{amp:.5,cx:W/2,cy:b.y+b.h/2,sway:.5,dur:2.3,solid:.5}]},
jan:function(){return[ambient({n:500,c:[[1,.62,.2],[1,.8,.35],[1,1,1]]}),{amp:20,solid:1}]}};
SCENE.pick=SCENE.write=SCENE.jan;
var ready=false;
function scene(now){if(!L||!ready)return;var r=SCENE[pages[cur].classList[1]](),o=r[1];o.sky=SK[cur];if(calm||now){o.now=true}if(calm){o.sway=0;o.amp=0;o.wave=0}L.to(r[0],o)}
var live=true;function loop(ms){if(L&&ready&&live&&!document.hidden){L.shift(-(pos-cur)*H*.55);L.frame(ms)}requestAnimationFrame(loop)}
function feel(e){if(!L||calm)return;var t=e.touches?e.touches[0]:e.pointerType==="mouse"?e:null;if(!t)return;var r=stage.getBoundingClientRect();L[/start|down/.test(e.type)?"press":"touch"](t.clientX-r.left,t.clientY-r.top)}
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
function finish(){stat.drawn=true;var s=prog,t0=performance.now();(function f(t){var k=Math.max(0,Math.min(1,(t-t0)/350));setProg(s+(1-s)*k);if(k<1)requestAnimationFrame(f);else{if(L)L.burst();setTimeout(function(){go(1)},calm?0:260)}})(t0)}

/* ===== 翻页 ===== */
function ease(t){return 1-Math.pow(1-t,3)}
function paint(){strip.style.transform="translate3d(0,"+(-pos*H)+"px,0)"}
function enter(i){pages.forEach(function(p,j){p.classList.toggle("on",j===i);p.inert=j!==i});var nb=$("#nextbtn");nb.hidden=i===0||i>=P_.pick;nb.style.color=i>=P_.jan?"#14264d":"#fff";scene();if(L&&ready)flat(typeI);cycle();history.replaceState(null,"","#"+i)}
function go(i,quick){i=Math.max(0,Math.min(N-1,i));if(i>0&&prog<1)setProg(1);cancelAnimationFrame(raf);if(i!==cur&&document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  if(i===P_.write&&cur!==i)askWrite();
  var from=pos,t0=performance.now(),dur=quick||calm?1:Math.max(320,680*Math.min(1,Math.abs(i-from)+.25)),ch=i!==cur;cur=i;if(ch)enter(i);
  (function f(t){var k=Math.max(0,Math.min(1,(t-t0)/dur));pos=from+(i-from)*ease(k);paint();if(k<1)raf=requestAnimationFrame(f)})(t0)}
var g=null;
stage.addEventListener("touchstart",function(e){if(!$("#result").hidden||hold||e.touches.length>1||e.target.closest("#cards,#knob,textarea,input"))return;
  var sc=e.target.closest("[data-scroll]");if(sc&&sc.scrollHeight<=sc.clientHeight+2)sc=null;g={y:e.touches[0].clientY,x:e.touches[0].clientX,t:e.timeStamp,p:pos,sc:sc,on:false,top:sc&&sc.scrollTop<2,end:sc&&sc.scrollTop+sc.clientHeight>sc.scrollHeight-3};if(!sc)cancelAnimationFrame(raf)},{passive:true});
stage.addEventListener("touchmove",function(e){if(!$("#result").hidden)return;if(!g){if(!e.target.closest("textarea"))e.preventDefault();return}
  if(g.sc)return;e.preventDefault();if(hold){g=null;return}
  var dx=e.touches[0].clientX-g.x,dy=e.touches[0].clientY-g.y;if(!g.on&&!g.side&&Math.hypot(dx,dy)<8)return;
  if(!g.on&&!g.side&&Math.abs(dx)>Math.abs(dy)&&cur===P_.firsts)g.side=true;if(g.side)return;
  g.on=true;var p=g.p-dy/H;if(p<0)p*=.3;if(p>N-1)p=N-1+(p-N+1)*.3;pos=p;paint()},{passive:false});
stage.addEventListener("touchend",function(e){if(!g)return;var s=g;g=null;var t=e.changedTouches[0],dy=s.y-t.clientY,dt=Math.max(1,e.timeStamp-s.t);
  if(s.sc){if(s.end&&dy>70)go(cur+1);else if(s.top&&dy<-70)go(cur-1);return}
  if(s.side){var dx=t.clientX-s.x;if(Math.abs(dx)>30)first(dx<0?1:-1);return}
  if(!s.on){if(Math.abs(pos-cur)>.001)go(cur);return}
  go(cur+(Math.abs(dy)>H*.17||Math.abs(dy/dt)>.35?(dy>0?1:-1):0))});
stage.addEventListener("touchcancel",function(){if(g){g=null;go(cur)}});
var wl=0;stage.addEventListener("wheel",function(e){var sc=e.target.closest("[data-scroll]");if(!$("#result").hidden||sc&&sc.scrollHeight>sc.clientHeight+2&&(e.deltaY>0?sc.scrollTop+sc.clientHeight<sc.scrollHeight-3:sc.scrollTop>2)){wl=Date.now();return}if(Date.now()-wl<850||Math.abs(e.deltaY)<12)return;wl=Date.now();go(cur+(e.deltaY>0?1:-1))},{passive:true});
addEventListener("keydown",function(e){if(!$("#result").hidden||/TEXTAREA|INPUT/.test(e.target.tagName))return;var k=e.key,h=k==="ArrowRight"?1:k==="ArrowLeft"?-1:0;if(k==="ArrowDown"||k==="PageDown")go(cur+1);if(k==="ArrowUp"||k==="PageUp")go(cur-1);if(h&&cur===P_.deck)fling(h);if(h&&cur===P_.firsts)first(h)});
$("#nextbtn").onclick=function(){go(cur+1)};$$("[data-next]").forEach(function(b){b.onclick=function(){go(cur+1)}});

/* ===== 场次 ===== */
function kind(e){return KINDS.filter(function(k){return k[0]===e.kind})[0][2]}
KINDS.forEach(function(k){var n=E.filter(function(e){return e.kind===k[0]}).length,t=el("span",{},$("#key")),i=el("i",{},t);i.style.setProperty("--c",k[2]);t.appendChild(document.createTextNode(k[1]+" "+n))});
$("#total").textContent=E.length;
for(var m=1;m<=12;m++)(function(m){var c=el("div",{},$("#cal"));E.filter(function(e){return e.m===m}).reverse().forEach(function(e){var b=el("button",{"aria-label":e.m+"月"+e.day+"日 "+e.name},c);b.style.setProperty("--d",e.id);b.style.setProperty("--c",kind(e));b.onclick=function(){ctx();note(e.m-1);$$("#cal .sel").forEach(function(x){x.classList.remove("sel")});b.classList.add("sel");var o=$("#calinfo");o.textContent=e.m+" 月 "+e.day+" 日，"+e.host;el("br",{},o);el("b",{text:e.name},o);o.appendChild(document.createTextNode("　"+e.what))}});el("span",{text:m},c)})(m);

/* 换图：新的一张从上面落下来，旧的退场。made = 没有现场照片，用 tools/still 渲染的静物 */
function pic(box_,f,alt,made){var old=$$(".print",box_),d=el("figure",{"class":"print"},box_);d.style.setProperty("--r",(R(-2.4,2.4)).toFixed(1)+"deg");if(made)el("figcaption",{text:"按当天题型做的静物"},d);el("img",{src:"img/"+f+".jpg",alt:alt},d);
  [1,2].forEach(function(n){var q=(firstI+n)%FIRSTS.length;if(FIRSTS[q])new Image().src="img/"+FIRSTS[q][3]+".jpg"});requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.add("in")})});old.forEach(function(o){o.classList.add("out");setTimeout(function(){o.remove()},500)})}

/* ===== 一步一步，办成大赛 ===== */
var stepI=0,sTouched=false,stT=0;
STEPS.forEach(function(s,i){var b=el("button",{"aria-pressed":"false"},$("#stairs"));b.style.setProperty("--k",i/(STEPS.length-1));el("span",{text:s[0]},b);b.onclick=function(){sTouched=true;clearInterval(stT);ctx();note(i*3);step(i)}});
function step(i){stepI=i;var s=STEPS[i];$("#st").textContent=s[1];$("#sd").textContent=s[2];$$("#stairs button").forEach(function(b,j){b.setAttribute("aria-pressed",String(j===i))});pic($("#spic"),s[3],s[4]);if(cur===P_.contest)scene()}step(0);

/* ===== 第一次 ===== */
$("#fn").textContent=FIRSTS.length;FIRSTS.forEach(function(){el("i",{},$("#fdots"))});
function first(d){firstI=(firstI+d+FIRSTS.length)%FIRSTS.length;showFirst();if(d){ctx();note(firstI);}}
function showFirst(){var f=FIRSTS[firstI];$("#fdate").textContent=f[0].replace("."," 月 ")+" 日";pic($("#fpic"),f[3],f[4]||f[1],!!f[4]);$("#ft").textContent=f[1];$("#fd").textContent=f[2];$$("#fdots i").forEach(function(x,i){x.classList.toggle("on",i<=firstI)})}
$("#fp").onclick=function(){first(-1)};$("#fx").onclick=function(){first(1)};showFirst();if(L)$("#pcount").textContent=(L.N/10000).toFixed(1).replace(".0","");else $(".relief p").textContent="3 月 20 日，帆书。大屏上的扫雷，一步一步讲清楚。";

/* ===== 扫雷：先给 4×4 入门题，解开后可以再试 3 月 20 日帆书大屏上的原题。两道都只有一个解 =====
   点一下放雷，点两下打叉，点三下清空 */
var LV=[{n:4,c:{"0,0":1,"0,1":2,"1,0":2,"1,2":3,"2,0":3,"2,2":3,"3,0":2},h:"轮到你了，<br>解一道小的",i:"从左上角的 1 开始，它旁边只有一个空格"},{n:5,c:{"0,0":1,"0,3":1,"1,4":1,"2,1":3,"2,2":3,"2,3":3,"3,4":2,"4,0":1,"4,1":1,"4,2":1},h:"他解的那道，<br>换你来",i:"当天大屏上的原题，也只有一个解"}];
var lv=0,MN,mark,won=0,t1=0,bd=$("#board"),cell;
function near(k,f){var p=k.split(",").map(Number);for(var i=-1;i<2;i++)for(var j=-1;j<2;j++)if(i||j){var q=(p[0]+i)+","+(p[1]+j);if(cell[q]&&!(q in MN))f(mark[q]||0)}}
function deal(l){lv=l;MN=LV[l].c;mark={};cell={};won=0;t1=0;bd.textContent="";bd.style.setProperty("--n",LV[l].n);$(".mine h2").innerHTML=LV[l].h;$("#mineinfo").textContent=LV[l].i;$("#clock").textContent="?";
  for(var r=0;r<LV[l].n;r++)for(var c=0;c<LV[l].n;c++)(function(k,nm){if(k in MN){cell[k]=el("span",{text:MN[k]},bd);return}var b=cell[k]=el("button",{"data-s":0,"aria-label":nm+"，空"},bd);el("i",{},b);b.onclick=function(){if(won)return;if(!t1)t1=Date.now();var m=mark[k]=((mark[k]||0)+1)%3;ctx();note([1,5,3][m]);b.setAttribute("data-s",m);b.setAttribute("aria-label",nm+"，"+["空","雷","排除"][m]);check()}})(r+","+c,"第"+(r+1)+"行第"+(c+1)+"列")}
function check(){var ok=true,bad=false;for(var k in MN){var n=0,e=0;near(k,function(m){if(m===1)n++;else if(!m)e++});var no=n>MN[k]||n+e<MN[k];cell[k].className=no?"over":n===MN[k]?"met":"";if(n!==MN[k])ok=false;if(no)bad=true}
  var o=$("#mineinfo");if(!ok){o.textContent=bad?"红色的数字对不上了，看看它周围":"数字变灰，说明它周围的雷找齐了";return}
  won=Math.max(1,Math.round((Date.now()-t1)/1000));stat.mine=won;stat.mineLv=lv;[4,5,7,8,10].forEach(function(n,i){note(n,.1+i*.09)});$("#clock").textContent=won+" 秒";o.textContent="";el("b",{text:lv?"全对。你也可以上台讲了。":"全对！"},o);if(!lv){var b=el("button",{text:"再试台上那道"},o);b.onclick=function(){ctx();note(6);deal(1);if(cur===P_.mine)scene()}}
  if(L){L.burst();setTimeout(function(){if(cur===P_.mine)scene()},420)}}
deal(0);

/* ===== 题型：点一个，光点就拼出它 ===== */
var cyc=0,touched=false;$("#tn").textContent=TYPES.length;
TYPES.forEach(function(t,i){el("button",{text:t[0],"aria-pressed":"false"},$("#types")).onclick=function(){touched=true;clearInterval(cyc);ctx();note(i%12);type(i)}});el("span",{text:"明年继续…"},$("#types"));
function type(i){typeI=i;$("#yt").textContent=TYPES[i][0];$("#yd").textContent=TYPES[i][1];$$("#types button").forEach(function(b,j){b.setAttribute("aria-pressed",String(j===i))});flat(i);if(cur===P_.types)scene()}
// 不支持 WebGL 的手机：题型和六边形改用普通画布和线条
function flat(i){var g=$("#glyph"),w=g.clientWidth,h=g.clientHeight,c=$("canvas",g)||el("canvas",{},g);if(!w)return;w=h=Math.min(w,h);c.width=c.height=w*2;var x=c.getContext("2d");x.scale(2,2);glyph(TYPES[i][0])(x,w,h);if(L){c.classList.remove("dry");void c.offsetWidth;if(cur===P_.types)c.classList.add("dry")}}type(0);
function cycle(){clearInterval(cyc);clearInterval(stT);if(cur===P_.contest&&!sTouched&&!calm){if(stepI)step(0);stT=setInterval(function(){if(stepI<STEPS.length-1)step(stepI+1);else clearInterval(stT)},3000)}if(cur===P_.types&&!touched&&!calm)cyc=setInterval(function(){type((typeI+1)%TYPES.length)},3200)}

/* ===== 六边形 ===== */
HEX.forEach(function(h,k){var b=el("button",{text:h[0],"aria-pressed":"false"},$("#hexbox"));b.onclick=function(){stat.hex[k]=1;ctx();note(k*2);b.setAttribute("aria-pressed","true");$("#ht").textContent=h[1];$("#hd").textContent=h[3].replace("."," 月 ")+" 日。"+h[2];var n=Object.keys(stat.hex).length;$("#hn").textContent=n>5?"六个角都亮了":"还有 "+(6-n)+" 个角没亮";if(n>5&&!stat.hexAll){stat.hexAll=1;[0,2,4,5,7,9].forEach(function(x,i){note(x,.15+i*.08)})}scene()}});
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
function md(s){return +s.slice(0,2)+"."+(+s.slice(3))}
if(NEXT.length)NEXT.forEach(function(j){var d=el("div",{},$("#jans"));el("b",{text:md(j[0])},d);var t=el("span",{},d);el("strong",{text:j[1]},t);el("small",{text:j[2]+"。"+j[3]},t)});
else{$("#jh").textContent="新一期活动，正在排";$("#jp").textContent="日期会先发在 CodeRaft 公众号，生成海报后可以扫码关注";JAN.forEach(function(j){var d=el("div",{},$("#jans"));el("b",{text:md(j[0])},d);var t=el("span",{},d);el("strong",{text:j[1]},t);el("small",{text:j[2]},t)})}

/* ===== 来过，或第一次来 ===== */
var picked={};
function way(w){stat.way=w;$("#ask").hidden=!!w;$("#old").hidden=w!=="old";$("#new").hidden=w!=="new"}
$$("[data-way]").forEach(function(b){b.onclick=function(){way(b.dataset.way)}});$$("[data-back]").forEach(function(b){b.onclick=function(){way("")}});
for(m=1;m<=12;m++){var list=E.filter(function(e){return e.m===m});if(!list.length)continue;el("h3",{text:m+" 月"},$("#picks"));list.forEach(function(e){var b=el("button",{"aria-pressed":"false"},$("#picks"));el("i",{},b);el("em",{text:e.day},b);el("span",{text:e.name},b);b.onclick=function(){picked[e.id]=!picked[e.id];if(picked[e.id]){ctx();note(mine().length+1)}b.setAttribute("aria-pressed",String(!!picked[e.id]));var n=mine().length;$("#pn").textContent=n?"你来过 "+n+" 场":"点亮你来过的场次"}})}
function mine(){return stat.way==="new"?[]:E.filter(function(e){return picked[e.id]})}
function rec(){return NEXT.filter(function(j){return j[4]===stat.want})[0]||NEXT[0]}
WANTS.forEach(function(w){var b=el("button",{text:w[1],"aria-pressed":"false"},$("#wants"));b.onclick=function(){stat.want=w[0];ctx();note(6);$$("#wants button").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});var r=rec();$("#wn").textContent=r?md(r[0]).replace("."," 月 ")+" 日，"+r[3]+"：「"+r[1]+"」":"新一期活动会先发在公众号"}});
function askWrite(){var n=!mine().length;$("#wh").innerHTML=n?"给 2027 的自己，<br>留一句话":"哪个瞬间，<br>你到现在还记得？";$("#msg").placeholder=n?"比如：今年想学会一种新的谜题":"比如：卡了二十分钟，旁边的人说「你看左上角」"}

/* ===== 写一句，生成海报 ===== */
var msg=$("#msg"),nick=$("#nick");msg.oninput=function(){$("#left").textContent=80-msg.value.length};
$("#note").textContent=C.submitUrl?"写下的话会发给 CodeRaft，不写也能生成":"预览版：写下的话只留在这张图里，不会上传";if(!C.submitUrl)$("#okrow").hidden=true;
function img(s){return new Promise(function(ok){var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=s})}
function wrap(x,t,w){var out=[],l="";Array.from(t).forEach(function(ch){if(ch==="\n"){out.push(l);l="";return}if(x.measureText(l+ch).width>w&&!/[，。！？、；：」』）]/.test(ch)){out.push(l);l=ch}else l+=ch});if(l)out.push(l);return out}
function dots_(x,n,f){for(var i=0;i<n;i++)f(i)}
function facts(){var a=[];if(stat.mine)a.push([stat.mine<600?stat.mine+" 秒":Math.round(stat.mine/60)+" 分钟",stat.mineLv?"解开帆书那道扫雷":"解开一道扫雷"]);var h=Object.keys(stat.hex).length;if(h)a.push([h+" 个角","在六边形上点亮"]);var c=Object.keys(stat.cards).length;if(c>2)a.push([c+" 张","翻过的现场照片"]);if(a.length<3)a.push([Math.max(1,Math.round((Date.now()-stat.t0)/60000))+" 分钟","陪我们走完这一年"]);return a.slice(0,3)}
async function poster(){
  try{await document.fonts.load("60px Head","年")}catch(e){}
  var im=await Promise.all([img("img/logo.png"),img("img/qr.jpg")]),c=document.createElement("canvas"),x=c.getContext("2d"),w=1080,h=1680,F=FF,U='"PingFang SC","HarmonyOS Sans SC","MiSans","Microsoft YaHei",sans-serif',sel=mine(),name=nick.value.trim(),say=msg.value.trim(),i;c.width=w;c.height=h;
  var gr=x.createLinearGradient(0,0,0,h);[[0,"#0b1433"],[.36,"#232a66"],[.62,"#6a4a86"],[.82,"#ea8a62"],[1,"#ffd27a"]].forEach(function(s){gr.addColorStop(s[0],s[1])});x.fillStyle=gr;x.fillRect(0,0,w,h);
  x.globalCompositeOperation="lighter";for(i=0;i<420;i++){x.globalAlpha=R(.1,.7)*(i%17?1:.3);x.fillStyle=["#ffd84d","#ffffff","#9db8ff","#ff9d7a"][i%4];x.beginPath();x.arc(R(0,w),Math.pow(Math.random(),1.3)*h*.92,i%17?R(.8,2.6):R(8,20),0,7);x.fill()}x.globalAlpha=1;x.globalCompositeOperation="source-over";
  if(im[0])x.drawImage(im[0],80,72,270,270*im[0].height/im[0].width);
  x.fillStyle="#fff";x.font=name?"600 72px "+U:"78px "+F;x.fillText(name?name+" 的":"我的",80,288);x.font="78px "+F;x.fillText("2026 成长思绪",80,386);
  function glow(path,lw){x.save();x.strokeStyle="#ffd84d";x.lineJoin=x.lineCap="round";x.shadowColor="rgba(255,190,60,.9)";x.shadowBlur=38;x.lineWidth=lw;x.stroke(path);x.shadowBlur=12;x.stroke(path);x.strokeStyle="#fff6d2";x.shadowBlur=0;x.lineWidth=lw*.35;x.stroke(path);x.restore()}
  var head,sub="";
  if(sel.length){ /* 来过：场次连成线 */
    var X0=104,DX=79.3,BASE=880,DY=42,by={},pt={};E.forEach(function(e){var n=by[e.m]=(by[e.m]||0)+1;pt[e.id]={x:X0+(e.m-1)*DX,y:BASE-(n-1)*DY}});
    x.fillStyle="#d5dcf7";x.font="26px "+F;x.textAlign="center";for(i=1;i<=12;i++)x.fillText(i,X0+(i-1)*DX,BASE+54);x.textAlign="left";
    E.forEach(function(e){var p=pt[e.id];x.fillStyle=kind(e);x.globalAlpha=.62;x.beginPath();x.arc(p.x,p.y,8,0,7);x.fill();x.globalAlpha=1});
    var ln=new Path2D();sel.forEach(function(e,i){var p=pt[e.id];i?ln.lineTo(p.x,p.y):ln.moveTo(p.x,p.y)});if(sel.length>1)glow(ln,9);
    sel.forEach(function(e){var p=pt[e.id];x.fillStyle="#ffd84d";x.beginPath();x.arc(p.x,p.y,16,0,7);x.fill();x.fillStyle="#fff6d2";x.beginPath();x.arc(p.x,p.y,7,0,7);x.fill()});
    head="来过 "+sel.length+" 场，画出了这条线"}
  else{ /* 第一次来：用封面上亲手画的那条线 */
    var q=stat.drawn&&stat.stroke.length>12?stat.stroke:null;if(!q){q=[];for(i=0;i<=60;i++){var o=ghost.getPointAtLength(L0*END*i/60);q.push([o.x/W,o.y/H])}}
    var xs=q.map(function(p){return p[0]}),ys=q.map(function(p){return p[1]}),x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys),mp=function(p){return[110+(p[0]-x0)/(x1-x0||1)*860,490+(p[1]-y0)/(y1-y0||1)*400]};
    var pa=new Path2D(),pr=mp(q[0]);pa.moveTo(pr[0],pr[1]);for(i=1;i<q.length;i++){var n=mp(q[i]);pa.quadraticCurveTo(pr[0],pr[1],(pr[0]+n[0])/2,(pr[1]+n[1])/2);pr=n}pa.lineTo(pr[0],pr[1]);glow(pa,11);
    x.textAlign="center";for(i=0;i<12;i++){var d=mp(q[Math.round((q.length-1)*(i+.6)/12)]);x.fillStyle="#fff";x.beginPath();x.arc(d[0],d[1],11,0,7);x.fill();x.font="26px "+F;x.fillText(i+1,d[0],d[1]-24)}x.textAlign="left";
    var re=rec();head=re?"下一站，"+re[1]:"2027，我也来解一题";sub=re?md(re[0]).replace("."," 月 ")+" 日，"+re[3]:""}
  x.fillStyle="#ffd84d";x.font="46px "+F;x.fillText(head,80,1010);if(sub){x.fillStyle="#fff";x.font="500 32px "+U;x.fillText(sub,80,1060)}
  var fy=sub?1142:1096;facts().forEach(function(f,i){var X=80+i*312;x.fillStyle="#fff";x.font="48px "+F;x.fillText(f[0],X,fy);x.font="500 27px "+U;x.fillStyle="#f6e9f2";x.fillText(f[1],X,fy+42)});
  if(say){x.font="500 38px "+U;var ls=wrap(x,say,830).slice(0,4),bh=ls.length*54+56,cy=fy+78;x.fillStyle="rgba(255,250,238,.95)";x.beginPath();x.rect(80,cy,920,bh);x.fill();x.fillStyle="#14264d";ls.forEach(function(l,i){x.fillText(l,122,cy+64+i*54)})}
  if(im[1]){x.fillStyle="#fff";x.fillRect(838,1488,162,162);x.drawImage(im[1],844,1494,150,150)}
  x.fillStyle="#14264d";x.font="38px "+F;x.fillText("2027 思考不停",80,1580);x.font="28px "+F;x.fillText("扫码关注 CodeRaft 泛编程",80,1630);
  return c.toDataURL("image/jpeg",.9)}
async function send(){if(!C.submitUrl||!msg.value.trim())return null;
  try{var r=await fetch(C.submitUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:msg.value.trim(),nick:nick.value.trim(),events:mine().map(function(e){return e.date+" "+e.name}),allowPublic:$("#ok").checked})});return r.ok}catch(e){return false}}
function told(s){$("#rs").textContent=s===false?"图做好了，但留言没有送达":s?"留言收到了，谢谢。长按图片保存":"长按图片，保存或转发";$("#retry").hidden=s!==false}
var busy=false;
$("#form").onsubmit=async function(e){e.preventDefault();if(busy)return;busy=true;var b=$("#form .btn"),t=b.textContent;b.textContent="正在画…";msg.blur();nick.blur();try{var r=await Promise.all([poster(),send()]);$("#poster").src=r[0];told(r[1]);$("#result").hidden=false;live=false}finally{busy=false;b.textContent=t}};
$("#retry").onclick=async function(){told(await send())};$("#edit").onclick=function(){$("#result").hidden=true;live=true};$("#again").onclick=function(){$("#result").hidden=true;live=true;go(0,true)};

/* 微信分享卡片：签名接口配好后才启用 */
if(C.wxSignUrl&&/MicroMessenger/i.test(navigator.userAgent)){var s=el("script",{src:"https://res.wx.qq.com/open/js/jweixin-1.6.0.js"},document.head);s.onload=function(){var u=location.href.split("#")[0];fetch(C.wxSignUrl+"?url="+encodeURIComponent(u)).then(function(r){return r.json()}).then(function(k){wx.config({appId:k.appId,timestamp:k.timestamp,nonceStr:k.nonceStr,signature:k.signature,jsApiList:["updateAppMessageShareData","updateTimelineShareData"]});wx.ready(function(){var o={title:C.share.title,desc:C.share.desc,link:u,imgUrl:C.share.img};wx.updateAppMessageShareData(o);wx.updateTimelineShareData(o)})}).catch(function(){})}}

/* 高度只在宽度变化时重算，键盘弹出不跳版 */
function lay(force){if(!force&&stage.clientWidth===W&&/TEXTAREA|INPUT/.test(document.activeElement.tagName))return;H=innerHeight;document.documentElement.style.setProperty("--H",H+"px");W=stage.clientWidth;layCover();layHex();if(L){photoPx=null;L.size(W,H);scene(true)}paint()}
var rz=0;addEventListener("resize",function(){clearTimeout(rz);rz=setTimeout(lay,120)});
lay(true);stack(0,false);
var st0=Math.max(0,Math.min(N-1,parseInt(location.hash.slice(1),10)||0));
if(st0)go(st0,true);else enter(0);
function start(){if(ready)return;ready=true;if(L){L.to(function(set){for(var i=0;i<L.N;i++)set(i,R(-.2,1.2)*W,R(-.2,1.2)*H,0,R(1,3),1,.8,.5,R(0,.5))},{now:true,sky:SK[cur]});scene();requestAnimationFrame(loop)}}
Promise.race([document.fonts?document.fonts.load("60px Head","这一年想了又0123456789"):0,new Promise(function(r){setTimeout(r,2500)})]).then(start,start);
})();
