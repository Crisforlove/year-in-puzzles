// 光点引擎：一批光点从头活到尾，在各屏之间变形。原生 WebGL，不依赖任何库。
window.Lights=function(canvas,N){
var gl=canvas.getContext("webgl",{alpha:false,antialias:false,powerPreference:"high-performance"});if(!gl)return null;
function prog(v,f){var p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(function(x){var s=gl.createShader(x[0]);gl.shaderSource(s,x[1]);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)});gl.linkProgram(p);p.u={};var n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var u=gl.getActiveUniform(p,i).name;p.u[u]=gl.getUniformLocation(p,u)}return p}
var sky,pts;try{
sky=prog("attribute vec2 q;varying vec2 v;void main(){v=q*.5+.5;gl_Position=vec4(q,0.,1.);}",
"precision mediump float;varying vec2 v;uniform vec3 c0,c1,c2;uniform vec4 sun;uniform vec3 sc;uniform float asp,tm;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){float y=1.-v.y;vec3 c=y<.58?mix(c0,c1,smoothstep(0.,.58,y)):mix(c1,c2,smoothstep(.58,1.,y));vec2 d=vec2(v.x-sun.x,(y-sun.y)*asp);float g=exp(-dot(d,d)/(sun.z*sun.z));c+=sc*g*sun.w;c+=(h(gl_FragCoord.xy+fract(tm))-.5)*.022;gl_FragColor=vec4(c,1.);}");
pts=prog("precision highp float;attribute vec4 a,b,ca,cb;attribute vec2 s;uniform vec2 R;uniform vec4 A,B;uniform float t,tm,dpr,burst;uniform vec2 amp,wav;uniform vec3 touch;uniform float shift;varying vec4 c;"+
"vec3 rot(vec3 p,vec4 o){float cs=cos(o.z),sn=sin(o.z);vec3 q=vec3(p.xy-o.xy,p.z);q=vec3(q.x*cs+q.z*sn,q.y,-q.x*sn+q.z*cs);float f=640./(640.-q.z);return vec3(o.xy+q.xy*f,f);}"+
"void main(){float e=clamp((t-s.x*.42)/.58,0.,1.);e=e*e*(3.-2.*e);vec3 p0=rot(a.xyz,A),p1=rot(b.xyz,B);vec3 p=mix(p0,p1,e);float w=sin(3.14159*e),g=s.y*6.2832;p.xy+=w*vec2(cos(g+e*3.),sin(g+e*3.))*(26.+70.*s.x);"+
"float m=mix(amp.x,amp.y,e);p.xy+=m*vec2(sin(tm*.55+g*3.),cos(tm*.47+g*5.));float wv=mix(wav.x,wav.y,e);p.y+=wv*b.z*(sin(p.x*.017+tm*1.1+b.z*8.)+.6*sin(p.x*.031-tm*.8+b.z*15.))*11.;"+
"p.xy+=burst*vec2(cos(g),sin(g)-.25)*(30.+330.*s.x);vec2 d=p.xy-touch.xy;float l=length(d)+.01;float k=max(0.,1.-l/92.);p.xy+=d/l*k*k*touch.z*78.;p.y+=shift;"+
"vec4 col=mix(ca,cb,e);float tw=.82+.18*sin(tm*1.7+g*7.);c=vec4(col.rgb,col.a*tw);gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);gl_PointSize=max(1.,mix(a.w,b.w,e)*p.z*dpr);if(c.a<.01)gl_Position=vec4(9.);}",
"precision mediump float;varying vec4 c;uniform float solid;void main(){float d=length(gl_PointCoord-.5)*2.;float k=1.-smoothstep(.35,1.,d);if(k<=0.)discard;float al=c.a*k;gl_FragColor=vec4(c.rgb*al,al*solid);}");
}catch(e){console.warn(e.message);return null}
var F=Float32Array,a=new F(N*4),b=new F(N*4),ca=new F(N*4),cb=new F(N*4),s=new F(N*2),B={};
for(var i=0;i<N*2;i++)s[i]=Math.random();
function buf(n,d){B[n]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,B[n]);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW)}
buf("a",a);buf("b",b);buf("ca",ca);buf("cb",cb);buf("s",s);buf("q",new F([-1,-1,3,-1,-1,3]));
var W=1,H=1,dpr=1,o={t:1,dur:1,A:[0,0,0,0],B:[0,0,0,0],sway:0,amp:[0,0],wav:[0,0],solid:0,solidTo:0,sky:null,skyTo:null,burst:0,shift:0},touch=[-999,-999,0],tt=0,last=0,run=false;
function rot(p,j,O,out){var cs=Math.cos(O[2]),sn=Math.sin(O[2]),x=p[j]-O[0],y=p[j+1]-O[1],z=p[j+2],X=x*cs+z*sn,Z=-x*sn+z*cs,f=640/(640-Z);out[0]=O[0]+X*f;out[1]=O[1]+y*f}
function up(n,d){gl.bindBuffer(gl.ARRAY_BUFFER,B[n]);gl.bufferSubData(gl.ARRAY_BUFFER,0,d)}
function at(p,n,z){var l=gl.getAttribLocation(p,n);gl.bindBuffer(gl.ARRAY_BUFFER,B[n]);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,z,gl.FLOAT,false,0,0)}
var api={N:N,touch:function(x,y){touch[0]=x;touch[1]=y;tt=1},shift:function(v){o.shift=v},burst:function(){o.burst=1},
size:function(w,h){W=w;H=h;dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)},
// fill(set) 用 set(i,x,y,z,大小,r,g,b,透明度) 写目标位置
to:function(fill,opt){var p=[0,0],q=[0,0],i,j,k;for(i=0;i<N;i++){j=i*4;var e=Math.max(0,Math.min(1,(o.t-s[i*2]*.42)/.58));e=e*e*(3-2*e);rot(a,j,o.A,p);rot(b,j,o.B,q);a[j]=p[0]+(q[0]-p[0])*e;a[j+1]=p[1]+(q[1]-p[1])*e;a[j+2]=0;a[j+3]+=(b[j+3]-a[j+3])*e;for(k=0;k<4;k++)ca[j+k]+=(cb[j+k]-ca[j+k])*e;cb[j+3]=0}
  fill(function(i,x,y,z,sz,r,g,bl,al){var j=i*4;b[j]=x;b[j+1]=y;b[j+2]=z;b[j+3]=sz;cb[j]=r;cb[j+1]=g;cb[j+2]=bl;cb[j+3]=al});
  up("a",a);up("b",b);up("ca",ca);up("cb",cb);o.A=[0,0,0,0];o.B=[opt.cx||0,opt.cy||0,0,0];o.sway=opt.sway||0;o.amp=[o.amp[1],opt.amp==null?1.2:opt.amp];o.wav=[o.wav[1],opt.wave||0];o.solidTo=opt.solid||0;o.t=opt.now?1:0;o.dur=opt.dur||1.5;if(opt.sky){o.skyTo=opt.sky;if(!o.sky)o.sky=opt.sky.slice()}},
frame:function(ms){var tm=ms/1000,dt=Math.min(.05,tm-last);last=tm;o.t=Math.min(1,o.t+dt/o.dur);o.burst*=Math.pow(.16,dt);if(o.burst<.002)o.burst=0;tt*=Math.pow(.12,dt);touch[2]+=(tt-touch[2])*.2;var k=1-Math.pow(.09,dt);o.solid+=(o.solidTo-o.solid)*k;for(var i=0;i<o.sky.length;i++)o.sky[i]+=(o.skyTo[i]-o.sky[i])*k;o.B[2]=o.sway*Math.sin(tm*.62);
  gl.viewport(0,0,canvas.width,canvas.height);gl.disable(gl.BLEND);gl.useProgram(sky);var u=sky.u,c=o.sky;gl.uniform3f(u.c0,c[0],c[1],c[2]);gl.uniform3f(u.c1,c[3],c[4],c[5]);gl.uniform3f(u.c2,c[6],c[7],c[8]);gl.uniform4f(u.sun,c[9],c[10],c[11],c[12]);gl.uniform3f(u.sc,c[13],c[14],c[15]);gl.uniform1f(u.asp,H/W);gl.uniform1f(u.tm,tm);at(sky,"q",2);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(pts);u=pts.u;gl.uniform2f(u.R,W,H);gl.uniform4fv(u.A,o.A);gl.uniform4fv(u.B,o.B);gl.uniform1f(u.t,o.t);gl.uniform1f(u.tm,tm%3600);gl.uniform1f(u.dpr,dpr);gl.uniform1f(u.burst,o.burst);gl.uniform2fv(u.amp,o.amp);gl.uniform2fv(u.wav,o.wav);gl.uniform3fv(u.touch,touch);gl.uniform1f(u.shift,o.shift);gl.uniform1f(u.solid,o.solid);
  at(pts,"a",4);at(pts,"b",4);at(pts,"ca",4);at(pts,"cb",4);at(pts,"s",2);gl.drawArrays(gl.POINTS,0,N)}};
return api};
