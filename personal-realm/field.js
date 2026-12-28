// Five independent drawings share a viewport, pointer and animation clock.
const $=selector=>document.querySelector(selector),all=selector=>Array.from(document.querySelectorAll(selector))
const art=$('#art'),c=art.getContext('2d',{alpha:false})
const {sin,cos,PI,abs,hypot,exp,sqrt,max,min,pow}=Math,T=PI*2
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>max(0,min(x,1))
const v={t:0,x:0,y:0,yaw:0,pitch:0,vel:0,power:0,progress:1,sub:0}
let W,H,X,Y,R,mobile,dpr,seed=49619
const rand=()=>{seed=(16807*seed)%2147483647;return seed/2147483647}
const dust=Array.from({length:3400},()=>[rand(),rand(),rand(),rand()])
function measure(){
 W=innerWidth;H=innerHeight;mobile=matchMedia('(max-width: 820px) and (orientation: portrait), (max-width: 550px)').matches
 dpr=min(devicePixelRatio,2,sqrt(3400000/W/H))
 art.width=Math.round(W*dpr);art.height=Math.round(H*dpr)
 c.setTransform(dpr,0,0,dpr,0,0)
 const p=$('#touch').getBoundingClientRect()
 X=p.left+p.width/2;Y=p.top+p.height/2;R=min(p.width,p.height)/2
}
const ink=(a=1)=>'rgba(255,255,255,'+clamp(a)+')'
function stroke(a=1,w=1){c.lineWidth=w;c.strokeStyle=ink(a);c.stroke()}
function path(points,a,w=1){
 c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);stroke(a,w)
}
const line=(x,y,u,b,a=.3,w=1)=>path([x,y,u,b],a,w)
function dot(x,y,r=1,a=1){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=ink(a);c.fill()}
function plus(x,y,r=4,a=.6){line(x-r,y,x+r,y,a);line(x,y-r,x,y+r,a)}
function ring(x,y,r,a=.4,from=0,to=T,w=.8){c.beginPath();c.arc(x,y,r,from,to);stroke(a,w)}
function type(text,x,y,a=.65,align='left',size=9){
 c.textAlign=align;c.font=size+'px Mono,monospace';c.fillStyle=ink(a);c.fillText(text,x,y)
}
function scaleTicks(r,n,base,ang=0,portion=1){
 c.save();c.rotate(ang)
 for(let k=0;k<n*portion;k++){
   c.rotate(T/n)
   let h=k%10===0?base:k%5===0?base*.59:base*.26
   c.fillStyle=ink(k%10===0?.8:.37)
   c.fillRect(r,0,h,k%10===0?1.2:.75)
 }
 c.restore()
}
function dial(radius,theta){
 ring(0,0,radius,.23)
 ring(0,0,radius*.973,.56,theta,theta+1.16)
 ring(0,0,radius*.973,.56,theta+PI,theta+PI+1.16)
 scaleTicks(radius*1.018,mobile?100:220,mobile?7:12,theta*.16)
 for(let k=0;k<4;k++){
  let t=theta+k*PI/2,xx=radius*cos(t),yy=radius*sin(t)
  plus(xx,yy,4,.95);ring(xx,yy,6,.42)
 }
}
function grid(size,a){
 c.save();c.translate(v.x*6,v.y*5)
 for(let x=X%size;x<W;x+=size)line(x,0,x,H,a,.65)
 for(let y=Y%size;y<H;y+=size)line(0,y,W,y,a,.65)
 c.restore()
}
function base(){
 c.globalCompositeOperation='source-over';c.fillStyle='#060606';c.fillRect(0,0,W,H)
 const g=c.createRadialGradient(X,Y,0,X,Y,R*1.58)
 g.addColorStop(0,'#1b1b1b');g.addColorStop(1,'#060606')
 c.fillStyle=g;c.fillRect(0,0,W,H)
 const step=mobile?16:21
 c.fillStyle=ink(page===1?.21:.16)
 for(let x=(X+v.x*7)%step;x<W;x+=step)
  for(let y=(Y+v.y*7)%step;y<H;y+=step)c.fillRect(x,y,1,1)
 if(page!==2)grid(page===1?42:84,page===1?.13:.065)
 if(mobile)return
 // Small registration marks arranged in strips outside the reading area
 for(let side of [-1,1]){
   let left=side<0,px=left?W*.024:W*.976
   for(let i=1;i<=9;i++){
     let py=H*(.1+i*.08)
     type(String((left?i:10-i)*10).padStart(2,'0'),px,py,.48,'center',8)
     line(px-3,py+6,px+3,py+6,.57)
   }
   let x=left?W*.046:W*.954,y=left?H*.84:H*.16
   c.save();c.translate(x,y);c.rotate(side*PI/2)
   for(let i=0;i<36;i++)c.fillRect(i*3,0,1,1+abs(9*sin(i*.59+v.t*1.9)*cos(i*.14)))
   type(left?'SC  /  001':'UNIT  0'+(page+1),122,6,.56,'left',8);c.restore()
 }
}
function stars(span,density,drift=0){
 let count=mobile?Math.round(density*.35):density
 for(let i=0;i<count;i++){
   let [a,b,h,s]=dust[i]
   let x=(a-.5)*span+v.x*h*18,y=(b-.5)*H+v.y*h*16+sin(v.t*.35+i)*drift
   let light=h*h*(.7+.3*sin(i+v.t*1.5))
   if(i%57===0)plus(x,y,3+h*2,light)
   else{c.fillStyle=ink(light);c.fillRect(x,y,1+s*.7,1+s*.7)}
 }
}
function annotation(x,y,dir,text,b){
 if(mobile||solo)return
 path([x,y,x+dir*22,y-22,x+dir*94,y-22],.55,.75)
 ring(x,y,4,.87);dot(x,y,1.3)
 let align=dir>0?'left':'right'
 type(text,x+dir*27,y-28,.86,align,9);type(b,x+dir*27,y-10,.49,align,8)
}
function halo(){
 const t=v.t,k=t*.18+v.yaw
 stars(R*2.7,900,6)
 line(-R*1.36,0,R*1.36,0,.24);line(0,-R*1.28,0,R*1.28,.22)
 dial(R*.925,k*.43)
 c.save();c.rotate(-.32+sin(t*.23)*.07+v.y*.22)
 for(let m=0;m<3;m++){
   const rx=R*(1.21+.084*m),ry=R*(.25+.069*m)
   c.beginPath();c.ellipse(0,0,rx,ry,0,0,T);stroke(m?.19:.57,.7)
   const a=k*(m-1.35)+m*2
   dot(rx*cos(a),ry*sin(a),m?1.6:3)
 }
 c.restore()
 // Two sets of luminous contour filaments bending into a dark core.
 c.save()
 c.rotate(-.49+v.yaw*.46+v.x*.21)
 c.scale(1,.91+.075*sin(v.pitch+t*.48)+v.y*.083)
 c.globalCompositeOperation='lighter'
 let lines=mobile?48:95,segments=mobile?76:145
 for(let j=0;j<lines;j++){
   let u=j/lines,phase=u*T
   c.beginPath()
   for(let i=0;i<=segments;i++){
     let a=i*T/segments
     let r=.505+.231*u+.065*sin(a*3+t*.66+phase)+.056*cos(a*2-phase-k)+.047*sin(a*5+u*3+t*.28)
     r+=.112*cos(a*2+phase*.7+k)+v.power*.10*sin(6*a-phase+t)
     let angle=a+u*.41
     c.lineTo(R*r*cos(angle),R*r*sin(angle))
   }
   stroke(.14+.24*(1-u)+.22*pow(.5+.5*sin(phase*2-t),5),mobile?.74:.86)
 }
 c.globalCompositeOperation='source-over'
 let n=mobile?420:1350
 for(let i=0;i<n;i++){
   let [u,r,j,b]=dust[i],a=T*u+k*(.4+j)
   let d=R*(.61+.29*r+.08*sin(a*3+r*4+t*.42)+.13*cos(a*2+k))
   c.fillStyle=ink(j*j*.9)
   c.fillRect(cos(a)*d,sin(a)*d,b*1.45+.2,b*1.45+.2)
 }
 c.restore()
 // Central alignment reticle
 c.save();c.rotate(k*.34)
 ring(0,0,R*.167,.55,0,1.5);ring(0,0,R*.167,.55,PI,PI+1.5)
 scaleTicks(R*.18,60,6)
 c.rotate(PI/4)
 const q=R*.042
 c.strokeStyle='#ddd';c.lineWidth=.9;c.strokeRect(-q,-q,2*q,2*q)
 c.restore();plus(0,0,5,.95)
 annotation(-R*.72,-R*.56,-1,'S / 01','ORIGIN')
 annotation(R*.65,R*.58,1,'φ '+(k%T).toFixed(2),'CONTOUR')
}

const shapeState={project:{from:[1,0,0,0],to:[1,0,0,0],started:0},skill:{from:[1,0,0,0],to:[1,0,0,0],started:0}};
function shapeNow(key,now=performance.now()){
 const s=shapeState[key],f=clamp((now-s.started)/720),q=f*f*(3-2*f);
 return s.from.map((a,i)=>mix(a,s.to[i],q))
}
function setShape(key,i,immediate=false){
 const s=shapeState[key],to=[0,0,0,0];to[i]=1;
 if(s.to[i]===1&&!immediate)return;
 s.from=immediate||!active?to:shapeNow(key);s.to=to;s.started=performance.now()
}
function finishShape(key){const s=shapeState[key];s.from=s.to.slice()}
const blend=(weights,values)=>weights.reduce((sum,w,i)=>sum+w*values[i],0);

function strata(){
 const t=v.t,weights=shapeNow('project'),z=blend(weights,[0,1,2,3])
 // Oblique drafting grid and an exploded stack of sampled data surfaces
 c.save()
 let a=-.34+v.x*.16+v.yaw*.28
 c.rotate(a)
 for(let i=-12;i<=12;i++){
    line(-R*2,i*R*.14,R*2,i*R*.14,.13,.65)
    if(i%2===0)line(i*R*.24,-R*2,i*R*.24,R*2,.13,.65)
 }
 c.restore()
 const w=R*1.05,depth=R*.33,angle=.45+sin(t*.25)*.12+v.yaw*.43+v.x*.18
 function map(x,y,h){return [w*(x*cos(angle)-y*sin(angle))*.88,depth*(x*sin(angle)+y*cos(angle))*(1+v.y*.19)+h*R]}
 const outline=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]]
 for(let [x,y] of outline.slice(1)){
   let p=map(x,y,-.63),q=map(x,y,.73)
   c.setLineDash([3,5]);path([...p,...q],.46);c.setLineDash([])
   plus(...p,5,.8);plus(...q,5,.8)
 }
 const stack=.43+.07*cos(t*1.28)+v.power*.18
 for(let l=2;l>=0;l--){
   let h=(l-1)*stack
   const pts=outline.map(([x,y])=>map(x,y,h)).flat()
   path(pts,.84,1)
   if(l===2){
     for(let j=0;j<=27;j++)for(let i=0;i<=27;i++){
      let x=i/13.5-1,y=j/13.5-1
      const [dx,dy]=map(x,y,h)
      dot(dx,dy,1+.69*cos(x*7+y*4+t),.68)
     }
   }else if(l===1){
    for(let i=0;i<22;i++){
      let u=i/11-1;path([...map(u,-1,h),...map(u,1,h)],.43,.8)
      path([...map(-1,u,h),...map(1,u,h)],.43,.8)
    }
   }else{
     const n=mobile?44:78
     for(let j=0;j<=n;j++){
       const y=j/n*2-1
       c.beginPath()
       for(let k=0;k<=110;k++){
        const x=k/55-1,d=x*x+y*y
        let val=blend(weights,[.38*exp(-3*d)*sin(x*5-y*3+t),.21*cos(7*x+t)*cos(y*4),.23*cos(10*sqrt(d)-t),.21*cos(x*6+t)*sin(y*6+t)])
        const lift=(1-x*x)*(1-y*y)*(.19+val+.045*cos(t+z))
        c.lineTo(...map(x,y,h-lift))
       }
       stroke(.82,.95)
     }
   }
   const p=map(1,-1,h)
   if(!mobile){line(...p,p[0]+21,p[1],.6);type('L'+(3-l),p[0]+24,p[1]+3,.9)}
 }
}
function ridges(){
 const t=v.t,dx=-X,dy=-Y
 // The horizon and sun are anchored to the selected article
 const sx=R*.07+v.x*R*.15,sy=-R*.17+v.y*18
 c.save();c.translate(sx,sy);c.rotate(v.yaw*.2)
 const rad=R*(.48+.046*sin(t*.74))
 ring(0,0,rad*1.18,.36);scaleTicks(rad*1.2,140,8,t*.03)
 ring(0,0,rad*1.3,.55,-1.3,-.47)
 for(let y=-rad;y<rad;y+=mobile?2:3){
   let x=sqrt(rad*rad-y*y)
   line(-x,y,x,y,.94,(mobile?1.7:2.85)*(.63-.35*y/rad))
 }
 c.restore()
 stars(R*3,420,3)
 for(let l=0;l<4;l++){
   let n=mobile?20:34
   for(let j=0;j<n;j++){
     let p=j/n
     c.beginPath()
     for(let i=0;i<=230;i++){
       const u=i/230,x=dx+W*u
       const f=x/R*2.6+v.yaw*.73+v.sub*.55+v.x*(.16+l*.08)
       let y=R*(-.05+l*.29+.40*p+.16*sin(f+2*l+t*.32+p*1.8)+.103*cos(2.31*f+t*.46+l-p*.67)+.039*sin(f*5+l*2+t*.7)+.02*sin(f*9+2*p))
       c.lineTo(x,y)
     }
     if(j===0){c.lineTo(dx+W,H+dy);c.lineTo(dx,H+dy);c.fillStyle='#070707';c.fill()}
     stroke((1-p*.79)*(.7-l*.058),j? .73:1)
   }
 }
 for(let j=0;j<3;j++){
   const x=R*(-.78+.5*j),y=R*(.31-.24*sin(j*3+v.t*.22))
   line(x,y,x,y-R*.42,.58);ring(x,y,3,.84);type('0'+(j+1),x+5,y-R*.42,.73)
 }
}
function lattice(){
 const k=v.t*.17+v.yaw*.33,weights=shapeNow('skill'),z=blend(weights,[0,1,2,3])
 const radius=R*.94
 for(let i=-5;i<=5;i++){
    line(i*R*.2,-R*1.14,i*R*.2,R*1.14,.18)
    line(-R*1.14,i*R*.2,R*1.14,i*R*.2,.18)
 }
 for(let a of [-1,1])for(let b of [-1,1])plus(a*R,b*R,8,.84)
 dial(radius,k)
 c.save();c.rotate(k*.25)
 for(let i=0;i<12;i++){
   c.rotate(T/12)
   line(R*.13,0,R*1.07,0,.48,.74)
   if(!mobile)type((i*30)+'°',R*1.085,2,.83)
 }
 c.restore()
 c.save();c.rotate(k+v.x*.28)
 const loops=mobile?50:90
 for(let j=0;j<loops;j++){
   const u=j/loops,segments=mobile?120:196
   c.beginPath()
   for(let i=0;i<=segments;i++){
     const a=i*T/segments,b=a+u*(.87+.6*sin(k*3+z))
     const d=R*(.39+.24*u+.175*blend(weights,[4,5,6,7].map(s=>sin(a*s+k*4)))+.045*blend(weights,[4,5,6,7].map(s=>sin(s*2*a+u*PI+tweak()))))
     c.lineTo(d*cos(b),d*sin(b))
   }
   stroke(.46+.27*cos(u*T),.83)
 }
 function tweak(){return k*2+v.y}
 for(let i=0;i<4;i++){
    c.rotate(PI/2);ring(R*.46,0,R*.38,.6);plus(R*.46,0,5)
 }
 c.restore()
 c.save();c.rotate(-k);const d=.113*R
 c.strokeStyle=ink(.8);c.strokeRect(-d,-d,d*2,d*2);c.rotate(PI/4);c.strokeRect(-d,-d,d*2,d*2)
 c.restore();dot(0,0,3)
}
function connections(){
 const t=v.t,k=v.yaw*.45+t*.1
 stars(W,2000,9)
 for(let j=0;j<6;j++){
   c.save();c.rotate((-1+j*.375)+.12*sin(k+j))
   let a=(.63+j*.085)*R,b=R*(.21+j*.032)
   c.beginPath();c.ellipse(0,0,a,b,0,0,T);stroke(.22+j*.064,.82)
   let s=t*(.38+j*.033)+j*T/6
   dot(a*cos(s),b*sin(s),j===v.sub?4:2)
   c.restore()
 }
 const nodes=targets
 for(let i=0;i<nodes.length;i++){
   const [x,y]=nodes[i],active=i===v.sub
   const [ex,ey]=nodes[(i+1)%nodes.length]
   c.setLineDash([2,6]);line(x,y,ex,ey,.31);c.setLineDash([])
   const px=x*.59,py=y*.74
   path([0,0,px,py,x,y],active?.94:.43,active?1.25:.78)
   const f=(t*.23+i*.27)%1
   const p=f<.6?[px*f/.6,py*f/.6]:[mix(px,x,(f-.6)/.4),mix(py,y,(f-.6)/.4)]
   dot(...p,2.2,.86);ring(x,y,8,.73)
   if(active)ring(x,y,11+(t%1.8)*12,.9-(t%1.8)/2)
 }
 c.save();c.rotate(k)
 scaleTicks(R*.304,80,9);ring(0,0,R*.285,.82)
 c.restore()
}
function render(){
 base()
 c.save();c.translate(X,Y)
 const u=1-pow(1-v.progress,3)
 c.translate(v.x*R*.028,v.y*R*.028)
 c.scale(.76+u*.24,.76+u*.24)
 c.rotate((page===2?0:.34)*(1-u))
 ;[halo,strata,archiveField,lattice,connections][page]()
 c.restore()
 $('#bearing').textContent=String(Math.round(((v.t*.18+v.yaw+v.x*.36)*180/PI%360+360)%360)%360).padStart(3,'0')+'°'
}

// SCS archive: abstract editorial artwork. Geometry changes with the selected article.
// The glyphs, data traces and waveforms are ornament, not measurements.
function archiveField(){
 const t=v.t,sel=v.sub%3,m=mobile;
 const width=R*(m?1.82:2.28),height=R*(m?1.36:1.81),x=-width/2,y=-height/2,u=width/1000,h=height/650;
 c.save();c.translate(x,y);c.scale(u,h);c.translate(v.x*8,v.y*8);
 const L=(x,y,x1,y1,a=.4,w=1)=>line(x,y,x1,y1,a,w),rect=(x,y,w,h,a=.4)=>{c.strokeStyle=ink(a);c.lineWidth=1;c.strokeRect(x,y,w,h)},fill=(x,y,w,h,a=.5)=>{c.fillStyle=ink(a);c.fillRect(x,y,w,h)};
 const T=(str,x,y,a=.7,s=14)=>type(str,x,y,a,'left',s);
 // Offset registration frame and ruled margin; three index channels.
 path([20,126,20,36,118,36,150,8,926,8,980,62,980,604,940,644,80,644,20,584,20,514],.55,1.2);
 L(39,95,39,550,.35);L(961,95,961,550,.35);
 for(let k=0;k<=18;k++){let p=47+k*49;L(p,23,p,k%5===0?38:29,.6);L(p,627,p,k%5===0?612:621,.45)}
 for(let k=0;k<24;k++){let p=72+k*22;L(30,p,39,p,.4);L(961,p,970,p,.35)}
 T('SODA / NODE '+String(sel+1).padStart(2,'0'),56,66,.88,17);
 T(['LINK / CLIENT','MODEL / INDEX','SCRIPT / WEB'][sel],700,66,.72,14);
 T('SIGNAL PATTERN / ARTWORK',56,602,.56,11);T('INDEX  //  0'+(sel+1),805,602,.8,12);
 // Modular circuitry: three tracks feeding the current glyph. Lines are deliberately planar.
 const glyphs=[
 ['0011111111100','0010000000100','1110111110111','1000100010001','1010101010101','1010000010101','1011111110101','1000000000001','1111111111111'],
 ['0000010100000','0000100010000','0011101011100','0100001000010','1010111110101','0100001000010','0011101011100','0000100010000','0000010100000'],
 ['1111111111111','1000000000001','1111111111111','1001100000001','1010000010001','1100000100011','1010000010001','1001100000001','1111111111111']
 ];
 const gx=310,gy=156,cols=29,rows=21,dx=14,dy=14;const mask=glyphs[sel];
 for(let j=0;j<25;j++)for(let i=0;i<33;i++){
   let px=gx-2*dx+i*dx,py=gy-2*dy+j*dy;fill(px,py,1.8,1.8,.26);
 }
 rect(gx-34,gy-34,dx*(cols+4),dy*(rows+4),.25);
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  let a=floor((i-1)/2),b=floor((j-1)/2);
  if(a<0||a>12||b<0||b>8||mask[b][a]!=='1')continue;
  const scan=(t*10+v.yaw*4+sel*8)%45,band=exp(-pow((i+j*.22-scan)/2.8,2));
  let px=gx+i*dx,py=gy+j*dy;
  fill(px-3,py-3,7,7,.57+.4*band);
  if((i+j)%4===0)rect(px-6,py-6,12,12,.32+band*.34);
 }
 const routeY=[187,309,430];
 routeY.forEach((yy,i)=>{
  let on=i===sel;
  const ex=gx-44,ey=gy+17+122*i;
  const points=[70,yy,145,yy,181,yy+(i-1)*37,235,yy+(i-1)*37,ex,ey];
  path(points,on?.94:.34,on?1.9:1);
  rect(59,yy-7,14,14,on?.95:.52);fill(63,yy-3,6,6,on?1:.35);
  for(let n=0;n<4;n++){fill(90+n*12,yy+19,7,on?4:2,on?.84:.32)}
  T('0'+(i+1),58,yy-18,on?.9:.5,14);
  const a=(t*.38+i*.28+v.yaw*.013)%1;
  if(on){dot(mix(points[6],points[8],a),mix(points[7],points[9],a),3,.95);plus(ex,ey,7,.9)}
 });
 // Right side waveform strip and binary texture. Its tempo is aesthetic.
 rect(799,120,132,392,.36);T('PATTERN',812,139,.75,12);
 for(let i=0;i<11;i++){L(810,153+i*31,919,153+i*31,.16);L(810+i*10.5,153,810+i*10.5,486,.13)}
 for(let l=0;l<3;l++){
   let yy=203+l*112;
   c.beginPath();
   for(let i=0;i<=106;i++){
     let s=(i/105),p=sin((s*13+sel*2)*PI+t*1.2+l)*sin(s*PI);
     let y2=yy+p*(4+l*9)+sin(s*67+t*4)*sin(s*PI)*4;
     c.lineTo(811+i,y2);
   }
   stroke(l===sel?.94:.5,l===sel?1.7:1)
   L(811,yy+32,917,yy+32,.25)
   T('0'+(l+1),814,yy-35,.48,11);
 }
 for(let j=0;j<3;j++)for(let i=0;i<30;i++){const a=dust[sel*91+i+j*30];fill(82+i*18,550+j*7,9,3,.1+a[0]*.55)}
 const sweep=(t*67+v.yaw*24)%420;
 L(gx-19+sweep,gy-25,gx-19+sweep,gy+rows*dy+19,.35);fill(gx-21+sweep,gy-34,5,9,.9);
 c.restore()
}
const floor=Math.floor;
