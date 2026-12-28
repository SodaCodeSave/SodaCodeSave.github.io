const root=document.documentElement, prefers=matchMedia('(prefers-reduced-motion: reduce)')
const menu=[['个人档案','Profile'],['开源项目','Projects'],['博客笔记','Blog'],['我的技能','My AI Skills'],['外部链接','Links']]
const hosted=document.documentElement.hasAttribute('data-soda-hosted')&&/^https?:$/.test(location.protocol);
const blog=hosted?location.origin+'/':'https://sodacodesave.github.io/',blogHome=blog+'blog/',git='https://github.com/'
const projects=[
 ['NenoChat','AI 角色 · 自托管','把 AI 角色加进联系人。可以一起聊天、发动态，也可以走进 NenoWorld。','SodaCodeSave/NenoChat'],
 ['WinPlayer','音乐播放器 · 共同开发','使用 Tauri 2 构建的多平台播放器。用插件接入不同播放源，换主题、建歌单，听喜欢的音乐。','WinPlayer-dev/WinPlayer'],
 ['BiliRead','AstrBot 插件 · 暂时搁置','把 B 站视频发给机器人。插件读取可用字幕生成摘要，让 AI 结合角色设定接着聊。','SodaCodeSave/astrbot_plugin_biliread'],
 ['IA2Wiki','Minecraft · 自动化','把 ItemsAdder 资源包里的物品、配方和纹理整理成 Wiki，还能让 AI 起草物品介绍。','SodaCodeSave/IA2Wiki']
]
const posts=[
 ['用 WorkBuddy 接入 T3 Code','ai/workbuddy-t3code/'],
 ['免费国产大模型汇总','ai/various-free-ais/'],
 ['必应美化脚本与 AI 概览','make-bing-look-like-google/']
]
const links=[['代码仓库',git+'SodaCodeSave'],['哔哩哔哩','https://space.bilibili.com/695791514'],['苏打苏打水 · 博客',blogHome],['我的技能',blog+'skills/']]
const quotes=['电脑在自己 pr！？','gugugaga!','买苏打水送苏打。']
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const num=n=>String(n+1).padStart(2,'0')
let page=0,project=0,quote=0,active=!prefers.matches,solo=false,targets=[],drag=null,mx=0,my=0,raf=0,last=0
const shell=$('.shell'),panel=$('#content'),touch=$('#touch')
const journal=[['官方客户端接入指南','WorkBuddy × T3 Code'],['免费国产大模型汇总','DeepSeek / GLM'],['必应美化与 AI 概览','Tampermonkey']]
const steps=[['查重','先检查已有图标，避免为同一个应用重复制作。'],['选标','选择在小尺寸下也容易辨认的标志，统一视觉重量。'],['绘制','在 SVG 中对齐文件夹和品牌标志，分别预览原色、品牌色与 Windows 黄。'],['检查','缩小到 32px，确认边缘和细节仍然清晰。']]
const split=s=>Array.from(s,(char,i)=>'<i style="--i:'+i+'">'+char+'</i>').join('')
const btn=(short,long=short)=>'<span class="roll"><span>'+split(short)+'</span><span aria-hidden="true">'+split(long)+'</span></span>'
const ext=(label,url,cls='external',extra='')=>'<a class="'+cls+'" href="'+url+'" target="'+(hosted&&url.startsWith(blog)?'_self':'_blank')+'" rel="noopener noreferrer" '+extra+'>'+label+icon('out')+'</a>'
const glyph=i=>icon('g'+i)
const head=(name,key)=>'<div class="overline"><i></i>'+name+'<s></s><small>'+key+'</small></div>'
const layoutNames=['奇点','分层','数据档案','构形','星图']
menu[3][0]='我的技能'
$('nav').innerHTML=menu.map(([zh,en],i)=>'<button class="entry" aria-pressed="false" aria-label="'+zh+'"><em>'+num(i)+'</em>'+icon('nav'+i)+btn(en,zh)+'<s></s><b></b></button>').join('')
all('.entry').forEach((a,i)=>a.onclick=()=>chapter(i))
$('.shutters').innerHTML='<i></i>'.repeat(11)
const ui=$('#caption')
function updateCaption(){
 ui.innerHTML='<span>'+num(page)+'</span><b>'+layoutNames[page]+'</b><em> / '+['SINGULARITY','STRATA','DATA ARCHIVE','GEOMETRY','CONSTELLATION'][page]+'</em>'
}
function animate(el,frames,duration=510,delay=0){
 if(!active||!el)return
 el.getAnimations().filter(a=>a instanceof Animation&&a.id==='cut').forEach(a=>a.cancel())
 el.animate(frames,{id:'cut',duration,delay,easing:'cubic-bezier(.18,.78,.14,1)',fill:'backwards'})
}
function profile(){
 panel.innerHTML='<section class="profile read">'+head('个人档案','ID. 01')+
 '<div class="identity"><div class="avatar">待添加<img src="assets/avatar.jpg" alt="苏打的博客头像"></div><div><h1>Soda</h1><span>买苏打水送苏打</span><small>@SodaCodeSave</small></div></div>'+
 '<p>学生，AI 魔怔人。用 Codex、DSH 玩 Vibe Coding，还在边用边学。</p><p>喜欢开源、小工具、游戏和自动化。遇到好玩的点子就开个项目，长期维护就不敢保证了。</p>'+
 '<button class="quote" aria-label="切换碎碎念"><i>›</i><span>'+quotes[quote]+'</span>'+icon('rotate')+'</button>'+
 ext(btn('访问仓库','打开个人主页'),git+'SodaCodeSave')+'</section>'+
 '<div class="orbitHint">'+glyph(0)+' 拖动旋转 <s></s> 点按变形</div>'
 let img=$('.avatar img')
 img.onerror=()=>img.hidden=true
 if(img.complete&&!img.naturalWidth)img.hidden=true
 $('.quote').onclick=()=>cycle(1)
}
function projectPanel(){
 setShape('project',project,true);
 panel.innerHTML='<section class="project read"><div id="item"></div>'+ext(btn('全部项目','查看全部项目'),blog+'projects/','minor')+'</section>'+
 '<div class="inventory">'+projects.map(([name],i)=>'<button class="choice"><em>'+num(i)+'</em><span>'+name+'</span><b></b></button>').join('')+'</div>'
 all('.choice').forEach((button,i)=>button.onclick=()=>pickProject(i))
 pickProject(project)
}
function pickProject(i){
 setShape('project',i);project=i
 const [name,cat,desc,repo]=projects[i]
 $('#item').innerHTML=head('开源项目','0'+(i+1)+' / 04')+'<h1>'+name+'</h1><small>'+cat+'</small><p>'+desc+'</p>'+ext(btn('查看仓库','前往 GitHub'),git+repo)
 all('.choice').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 animate($('#item'),[{opacity:.12,transform:'translateY(7px)',filter:'blur(2px)'},{opacity:1,transform:'translateY(0)',filter:'blur(0)'}],560)
 refresh()
}
function notes(){
 const topics=['开发工作流','AI 模型','浏览器工具'],tags=['WORKFLOW / INTERFACE','MODELS / REFERENCE','WEB / AUTOMATION'],briefs=['连接 AI 开发客户端与 T3 Code，整理实用的接入方式。','汇总可用的国产大模型及其相关服务。','关于必应界面改造、用户脚本和 AI 的实用记录。'];
 panel.innerHTML='<section class="archive-intro" aria-label="科技博客"><div class="arc-tag"><i></i> 03 / KNOWLEDGE ARCHIVE <s></s> <span> SCS / JOURNAL </span></div><div class="arc-title"><h1>科技档案</h1><small>苏打苏打水 / 技术记录</small></div><p>从 AI 模型到开发工具，记录技术探索中的发现。</p>'+ext(btn('进入博客','浏览全部文章'),blogHome,'arc-blog')+'</section>'+
 '<section class="articles arc-articles" aria-label="文章索引"><div class="arc-index"><span>文章索引</span><em>SELECT / 01 — 03</em></div>'+journal.map(([a,b],i)=>ext('<em>'+num(i)+'</em><div class="arc-rowtext"><small>'+topics[i]+'<s></s>'+b+'</small><b>'+posts[i][0]+'</b></div><span class="arc-dot"></span>',blog+'posts/'+posts[i][1],'article')).join('')+'</section>'+
 '<div class="arc-signal" aria-hidden="true"><span>SC.03 / SIGNAL READER · 点按切换档案</span><i></i><b>01</b></div>'+
 '<section class="arc-detail"><div class="arc-detail-id"><i></i><span>当前档案</span><em>01</em></div><div class="arc-detail-body"><small></small><p></p></div><div class="arc-meter" aria-hidden="true"></div></section>';
 const update=()=>{const i=v.sub; mark('.article');$('.arc-detail-id em').textContent=num(i);$('.arc-detail-body small').textContent=tags[i];$('.arc-detail-body p').textContent=briefs[i];$('.arc-signal b').textContent=num(i);$('.arc-meter').style.setProperty('--scan',i+1);animate($('.arc-detail-body'),[{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0)'}],420);refresh()};
 all('.article').forEach((a,i)=>{a.onpointerenter=a.onfocus=()=>{v.sub=i;v.progress=active?0:1;update()}});
 update()
}
function skills(){
 setShape('skill',0,true);
 panel.innerHTML='<section class="skill read">'+head('我的技能','SVG / CODEX')+'<h1>Folder11 Icons</h1><p>我把制作 Windows 11 风格文件夹图标时反复用到的规则和脚本，整理成了一个 Codex Skill。</p><div class="phases">'+steps.map(([name],i)=>'<button><em>'+num(i)+'</em>'+btn(name)+'</button>').join('')+'</div><p class="explain"></p>'+ext(btn('查看技能','打开 Skills 页面'),blog+'skills/')+'</section>'
 all('.phases button').forEach((a,i)=>a.onclick=()=>pickStep(i));pickStep(0)
}
function pickStep(i){
 setShape('skill',i);v.sub=i
 all('.phases button').forEach((a,j)=>a.setAttribute('aria-pressed',i===j))
 $('.explain').textContent=steps[i][1]
 animate($('.explain'),[{opacity:.12,transform:'translateY(7px)',filter:'blur(2px)'},{opacity:1,transform:'none',filter:'blur(0)'}],560)
 refresh()
}
function portals(){
 panel.innerHTML='<section class="nodes"><div class="hub">'+icon('logo')+'<span>gugugaga!</span></div>'+links.map(([label,url],i)=>ext('<i></i><em>0'+(i+1)+'</em>'+btn(label,['前往代码仓库','前往哔哩哔哩','阅读博客','查看技能'][i]),url,'node')).join('')+'</section>'
 bindNodes('.node')
}
function bindNodes(sel){
 all(sel).forEach((a,i)=>{
   a.onpointerenter=a.onfocus=()=>{v.sub=i;mark(sel);refresh()}
 })
 mark(sel)
}
function mark(sel){all(sel).forEach((e,i)=>e.classList.toggle('chosen',v.sub===i))}
function cycle(d){
 if(solo){morph();return}
 if(page===0){
  quote=(quote+d+quotes.length)%quotes.length
  $('.quote span').textContent=quotes[quote]
  animate($('.quote span'),[{opacity:0,transform:'translateX(20px)'},{opacity:1,transform:'none'}])
 }else if(page===1)pickProject((project+d+4)%4)
 else if(page===3)pickStep((v.sub+d+4)%4)
 else{
  const sel=page===2?'.article':'.node',items=all(sel)
  v.sub=(v.sub+d+items.length)%items.length
  items[v.sub].focus({preventScroll:true})
  mark(sel)
 }
}
function fit(){
 measure()
 if(page===4)targets=all('.node>i').map(el=>{const p=el.getBoundingClientRect();return [p.x+p.width/2-X,p.y+p.height/2-Y]})
 render()
}
function refresh(){if(!active&&Number.isFinite(R))render()}
function chapter(i,initial=false,historyNav=false){
 const next=(i+5)%5
 if(solo)setSolo(false)
 if(next===page&&!initial)return
 const old=all('.entry').map(el=>el.getBoundingClientRect())
 const flip=next%2!==page%2
 page=next;shell.dataset.page=page;touch.setAttribute('aria-label',page===2?'点按切换文章档案，拖动查看信号图':'拖动旋转图形，点按改变场景')
 const anchors=['profile','projects','journal','skills','links'];
 if(!initial&&!historyNav&&location.hash!=='#'+anchors[page])history.pushState(null,'','#'+anchors[page]);
 const legend=$('.legend');legend.innerHTML='<em>'+['OBS. 01 / FIELD NOTES','VOL. 02 / EXPLODED VIEW','ARC. 03 / KNOWLEDGE INDEX','PLT. 04 / CONSTRUCTION','NET. 05 / SIGNAL MAP'][page]+'</em><span></span><b>'+['自我观测站','项目剖面图','信号索引','图标制图室','外部中继点'][page]+'</b>';
 $('.bearing-ref').textContent='SCS · FIELD ATLAS / 0'+(page+1);

 root.classList.toggle('reverse',page%2===1)
 all('.entry').forEach((el,j)=>el.setAttribute('aria-pressed',j===page))
 all('.stepper i').forEach((el,j)=>el.classList.toggle('on',j===page))
 Object.assign(v,{yaw:0,pitch:0,vel:0,sub:0,progress:active?0:1})
 ;[profile,projectPanel,notes,skills,portals][page]()
 updateCaption();fit()
 const blank={clipPath:'inset(0% 0% 0% 0%)'},hidden={clipPath:['inset(0 100% 0 0)','inset(0 0 0 100%)','inset(100% 0 0 0)','inset(50% 0 50% 0)','inset(0 50% 0 50%)'][page]}
 if(!initial&&flip)animate($('.wipe'),page%2?[hidden,blank]:[blank,hidden],720)
 else if(!initial)$('.wipe').getAnimations().forEach(a=>a.cancel())
 if(!initial)all('.shutters i').forEach((el,j)=>animate(el,[{transform:'scaleX(0)'},{transform:'scaleX(1)',offset:.4},{transform:'scaleX(0)'}],410,j*17))
 const delta=initial?450:60
 all('.entry').forEach((el,j)=>{
  const rect=el.getBoundingClientRect()
  let dx=initial?-35:old[j].x-rect.x,dy=initial?0:old[j].y-rect.y
  animate(el,[{transform:'translate('+dx+'px,'+dy+'px)',opacity:.12},{transform:'none',opacity:1}],620,delta+j*36)
 })
 all('.read>*,.choice,.article,.journalTitle,.node,.hub,.archive-intro,.arc-detail,.arc-signal').forEach((el,j)=>{
   const transform=['translateX(36px)','translateY(46px)','translateY(-24px)','translateX(-54px)','scale(.38)'][page]
   animate(el,[{transform,opacity:0,clipPath:'inset(0 0 85% 0)'},{transform:'none',opacity:1,clipPath:'inset(-30%)'}],560,delta+65+j*48)
 })
 animate(ui,[{opacity:0,letterSpacing:'5px'},{opacity:1,letterSpacing:'1px'}],800,delta)
 animate($('#fringe'),[{opacity:.14,transform:'scale(.97)'},{opacity:1,transform:'none'}],840)
}
function morph(){
 if(page===2&&!solo){cycle(1);return}
 if(page===3&&!solo){pickStep((v.sub+1)%4);return}
 if(page===4&&!solo){cycle(1);return}
 v.yaw+=1.17;v.pitch+=.65;v.progress=active?0:1;v.sub=(v.sub+1)%4;refresh()
}
function setSolo(on){
 solo=on;root.classList.toggle('solo',on)
 $('#focus').setAttribute('aria-pressed',on);$('#focus span').textContent=on?'退出':'专注'
 fit()
 animate(art,[{opacity:.25},{opacity:1}],480)
}
$('#prev').onclick=()=>chapter(page-1);$('#next').onclick=()=>chapter(page+1)
$('#home').onclick=()=>chapter(0);$('#focus').onclick=()=>setSolo(!solo)
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{setSolo(!solo)}}
document.onfullscreenchange=()=>{$('#full').setAttribute('aria-pressed',!!document.fullscreenElement);$('#full span').textContent=document.fullscreenElement?'退出':'全屏'}
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
 if(e.code==='Escape'&&solo)setSolo(false)
 if(e.code==='KeyF')setSolo(!solo)
 if(e.code==='Space'&&!e.target.closest('button,a,input,select,textarea')){e.preventDefault();morph()}
 if(['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();chapter(page+(e.key==='ArrowDown'?1:-1));all('.entry')[page].focus({preventScroll:true})
 }
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();cycle(e.key==='ArrowRight'?1:-1)}
})
window.addEventListener('pointermove',e=>{
 if(!e.isPrimary)return
 mx=e.clientX/W*2-1;my=e.clientY/H*2-1
 $('#px').textContent=String(Math.round(e.clientX)).padStart(4,'0')
 $('#py').textContent=String(Math.round(e.clientY)).padStart(4,'0')
 if(e.pointerType!=='touch'){
   $('.cursor').classList.toggle('over',e.target===touch)
   $('.cursor').style.transform='translate('+e.clientX+'px,'+e.clientY+'px)'
 }
})
touch.onpointerdown=e=>{
 if(e.button||!e.isPrimary)return
 touch.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,last:e.clientX,a:v.yaw,b:v.pitch,moved:false}
 v.vel=0
}
touch.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag.moved ||= hypot(dx,dy)>4
 if(drag.moved){
  v.vel=max(-.052,min(.052,(e.clientX-drag.last)*.003))
  v.yaw=drag.a+dx*.012;v.pitch=drag.b+dy*.012;drag.last=e.clientX;refresh()
 }
}
touch.onpointerup=e=>{if(e.isPrimary&&drag){if(!drag.moved)morph();drag=null}}
touch.onclick=e=>{if(!e.detail)morph()}
touch.onpointercancel=()=>drag=null
touch.onpointerleave=()=>$('.cursor').classList.remove('over')
function tick(now){
 if(!active||document.hidden)return
 raf=requestAnimationFrame(tick)
 if(now-last<(mobile?31:15))return
 const dt=min(.06,(now-last)/1000);last=now
 v.t+=dt;v.progress=clamp(v.progress+dt*1.18)
 v.x=mix(v.x,mx,.074);v.y=mix(v.y,my,.074);v.power=mix(v.power,drag?1:0,.086)
 if(!drag){v.yaw+=v.vel;v.vel*=.91}
 render()
}
function motion(on){
 active=on
 if(!on){finishShape('project');finishShape('skill')}
 root.classList.toggle('still',!on);root.classList.toggle('moving',on)
 $('#motion').setAttribute('aria-pressed',on);$('#motion span').textContent=on?'动效开':'动效关'
 cancelAnimationFrame(raf)
 if(active)raf=requestAnimationFrame(tick)
 else{
  $('#boot')?.remove();document.getAnimations().forEach(a=>a.cancel())
  Object.assign(v,{x:0,y:0,power:0,vel:0,progress:1})
 }
 render()
}
$('#motion').onclick=()=>motion(!active)
prefers.onchange=e=>motion(!e.matches)
$('#boot').addEventListener('animationend',e=>{if(e.animationName==='start')e.target.remove()})
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);if(!document.hidden&&active)raf=requestAnimationFrame(tick)})
window.addEventListener('resize',fit)
const fromURL=()=>Math.max(0,['profile','projects','journal','skills','links'].indexOf(location.hash.slice(1)));
 window.addEventListener('hashchange',()=>chapter(fromURL(),false,true));
 chapter(fromURL(),true,true);motion(active)
document.fonts.ready.then(fit);

// iPad-inspired pointer magnet. The interactive element's hit box stays fixed.
// Only visual children and an optional highlight follow the fine pointer.
(()=>{
 const mFine=matchMedia('(any-hover: hover) and (any-pointer: fine)');
 const mReduced=matchMedia('(prefers-reduced-motion: reduce)');
 const selector='button:not(#touch):not([disabled]):not([aria-disabled="true"]),a[href]:not([aria-disabled="true"])';
 let hovered=null;
 const allowed=()=>mFine.matches&&!mReduced.matches&&!document.documentElement.classList.contains('still');
 function prepare(el){
  if(el.classList.contains('mag-ready'))return;
  el.classList.add('mag-ready');
  if(getComputedStyle(el).position==='static')el.classList.add('mag-position');
  // Wrap only direct text nodes; retain existing child hierarchy, labels, event handlers.
  for(const node of Array.from(el.childNodes)){
    if(node.nodeType!==Node.TEXT_NODE||!node.textContent.trim())continue;
    const span=document.createElement('span');span.className='magnetic-text';node.replaceWith(span);span.append(node);
  }
  const halo=document.createElement('span');halo.className='magnetic-halo';halo.setAttribute('aria-hidden','true');el.append(halo);
 }
 function release(){
  if(!hovered)return;
  hovered.classList.remove('mag-active');hovered.style.setProperty('--mag-x','0px');hovered.style.setProperty('--mag-y','0px');hovered=null;
 }
 function track(e){
  if(e.pointerType!=='mouse'||!allowed()||e.buttons!==0){release();return}
  const el=e.target instanceof Element?e.target.closest(selector):null;
  if(!el||el.closest('[inert]')||el.matches(':disabled')||el.hidden){release();return}
  if(el!==hovered){release();hovered=el;prepare(el)}
  const b=el.getBoundingClientRect();
  if(!b.width||!b.height||e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom){release();return}
  const x=Math.max(-1,Math.min(1,(e.clientX-b.left-b.width/2)/(b.width/2)));
  const y=Math.max(-1,Math.min(1,(e.clientY-b.top-b.height/2)/(b.height/2)));
  hovered.style.setProperty('--mag-x',(x*5.2).toFixed(2)+'px');
  hovered.style.setProperty('--mag-y',(y*4.3).toFixed(2)+'px');
  hovered.classList.add('mag-active');document.querySelector('.cursor')?.classList.remove('over')
 }
 const out=e=>{if(!hovered)return;const r=e.relatedTarget;if(!(r instanceof Node)||!hovered.contains(r))release()};
 document.addEventListener('pointermove',track,{passive:true});
 document.addEventListener('pointerover',track,{passive:true});
 document.addEventListener('pointerout',out,{passive:true});
 document.addEventListener('pointercancel',release,{passive:true});
 document.addEventListener('keydown',release,true);
 document.addEventListener('click',()=>{if(!allowed())release()});
 window.addEventListener('blur',release);
 window.addEventListener('resize',release,{passive:true});
 document.addEventListener('visibilitychange',release);
 mFine.addEventListener('change',release);mReduced.addEventListener('change',release);
})();

;(()=>{
 const fine=matchMedia('(any-hover: hover) and (any-pointer: fine)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const shell=document.querySelector('.shell'),br=document.createElement('div');
 br.id='bracket-pointer';br.setAttribute('aria-hidden','true');
 br.innerHTML='<i></i>'.repeat(4);shell.append(br);
 let pointer=null,hover=null,current=null,raf=0,previous=0;
 const can=()=>fine.matches&&!reduced.matches&&!document.documentElement.classList.contains('still');
 function hide(){
  pointer=null;hover=null;current=null;previous=0;cancelAnimationFrame(raf);raf=0;
  br.classList.remove('visible','expanded');document.documentElement.classList.remove('bracket-pointer-on')
 }
 function measure(){
  if(!pointer)return null;
  if(hover&&hover.isConnected&&hover.classList.contains('mag-active')&&!hover.hidden&&!hover.matches(':disabled,[aria-disabled="true"]')){
   const r=hover.getBoundingClientRect(),pad=3;
   if(r.width>0&&r.height>0&&pointer.x>=r.left&&pointer.x<=r.right&&pointer.y>=r.top&&pointer.y<=r.bottom)return {x:r.left-pad,y:r.top-pad,w:r.width+2*pad,h:r.height+2*pad,expanded:true}
  }
  return {x:pointer.x-12,y:pointer.y-12,w:24,h:24,expanded:false}
 }
 function frame(now){
  raf=0;if(!can()||!pointer){hide();return}
  const goal=measure();if(!goal){hide();return}
  if(!current)current={...goal};
  const dt=previous?Math.min(42,now-previous):16;previous=now;
  const factor=1-Math.exp(-dt/(goal.expanded?39:31));
  for(const key of ['x','y','w','h'])current[key]+=(goal[key]-current[key])*factor;
  br.style.transform='translate3d('+current.x.toFixed(2)+'px,'+current.y.toFixed(2)+'px,0)';
  br.style.width=current.w.toFixed(2)+'px';br.style.height=current.h.toFixed(2)+'px';
  br.classList.toggle('expanded',goal.expanded);br.classList.add('visible');
  raf=requestAnimationFrame(frame)
 }
 function onPointer(e){
  if(e.pointerType!=='mouse'||!can()){hide();return}
  pointer={x:e.clientX,y:e.clientY};
  hover=e.target instanceof Element?e.target.closest('.mag-active'):null;
  document.documentElement.classList.add('bracket-pointer-on');
  if(!raf)raf=requestAnimationFrame(frame)
 }
 document.addEventListener('pointermove',onPointer,{passive:true});
 document.addEventListener('pointerover',onPointer,{passive:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()},{passive:true});
 document.addEventListener('pointercancel',hide,{passive:true});
 document.addEventListener('keydown',hide,true);
 document.addEventListener('click',()=>{if(!can())hide()});
 window.addEventListener('blur',hide);document.addEventListener('visibilitychange',hide);
 fine.addEventListener('change',hide);reduced.addEventListener('change',hide)
})();
