const $=s=>document.querySelector(s),stage=$('#stage'),menu=$('#menu'),rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pad=n=>String(n).padStart(2,'0'),src=n=>'pages/'+pad(n)+'.webp?v=20261218',sectionPages=[3,4,10,12,18];
let page=0,request=0,zoom=false,lastWheel=0,drag=null,dx=0,dy=0,scale=1;
const entry=$('#entry');setTimeout(()=>entry.remove(),1250);
function closeMenu(){menu.hidden=true;$('#overview').textContent='▦ 目录'}
function toggleMenu(){
 if(!menu.hidden)return closeMenu();
 $('video')?.pause();menu.hidden=false;$('#overview').textContent='收起';
 menu.children[page-1].scrollIntoView({block:'center'});
}
titles.forEach((name,i)=>{
 const b=document.createElement('button');b.innerHTML='<img loading="lazy" src="pages/t'+pad(i+1)+'.webp?v=20261218" alt="">'+pad(i+1)+'　'+name;b.onclick=()=>go(i+1);menu.append(b)
});
function animateRegions(s,n){
 const regions=[];
 function rect(x,y,w,h){regions.push([x,y,w,h])}
 if(n===1||n===titles.length){rect(0,0,100,22);rect(0,22,100,43);rect(0,65,100,35)}
 else if(n===2){rect(0,0,45,100);rect(45,0,55,12);for(let j=0;j<5;j++)rect(45,12+j*15,55,15);rect(45,87,55,13)}
 else{
 rect(0,0,100,19);
 let cuts=({3:[0,27,50.5,73,100],4:[0,43,100],8:[0,31,69,100],10:[0,28,64,100],11:[0,100],12:[0,31,53,100],14:[0,24,48,75,100],17:[0,100],20:[0,49,100]})[n];
 if(cuts)cuts.slice(1).forEach((v,j)=>rect(cuts[j],19,v-cuts[j],81));
 else {rect(0,19,61,68);rect(61,19,39,20);rect(61,39,39,20);rect(61,59,39,28);rect(0,87,100,13)}
 }
 if(rm)return;
 const flat=s.querySelector('.flat');flat.style.visibility='hidden';
 regions.forEach(([x,y,w,h],i)=>{
 const a=document.createElement('div');a.className='layer';a.style.cssText='background-image:url('+src(n)+');clip-path:inset('+y+'% '+(100-x-w)+'% '+(100-y-h)+'% '+x+'%);animation-delay:'+i*75+'ms';s.append(a)
 });
 setTimeout(()=>{flat.style.visibility='visible';s.querySelectorAll('.layer').forEach(a=>a.remove())},500+regions.length*75)
}
function hot(s,x,y,w,h,to){
 const b=document.createElement('button');b.className='hot';b.setAttribute('aria-label',titles[to-1]);b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';b.onclick=()=>go(to);s.append(b)
}
function chart(s){
 const colors=['#195b46','#6ca48d','#b5d7c6'],names=['自适应两阶段','多向量晚期交互','单向量'];
 const values=[[94.57,95.18,94.92],[87.13,86.36,85.99],[84.37,83.36,82.99],[117.58,3392.69,40.93]];
 let svg='<svg id="graph" viewBox="0 0 1440 540" role="group" aria-label="ViDoSeek 检索质量与平均检索耗时">';
 const label=(x,y,t,size=17,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" style="font-size:'+size+'px">'+t+'</text>';
 svg+=label(35,46,'检索质量（%）',22,'start')+label(825,46,'平均检索耗时（毫秒）',22,'start');
 for(let i=0;i<3;i++)svg+='<g data-group="'+i+'" tabindex="0" role="button" aria-label="突出显示'+names[i]+'" style="cursor:pointer"><circle cx="'+(90+i*218)+'" cy="91" r="8" fill="'+colors[i]+'"/>'+label(106+i*218,97,names[i],17,'start')+'</g>';
 for(let i=0;i<=5;i++){let y=451-i*62;svg+='<path d="M70 '+y+'h676" stroke="#deebe4"/>'+label(43,y+6,i*20)}
 values.slice(0,3).forEach((r,i)=>{const center=185+219*i;svg+=label(center,490,['Recall@5','nDCG@5','MRR@5'][i],20);
 r.forEach((v,j)=>{let x=center+(j-1)*62,h=v*3.1;svg+='<g data-series="'+j+'"><rect x="'+(x-28)+'" y="'+(451-h)+'" width="56" height="'+h+'" fill="'+colors[j]+'" style="animation-delay:'+(i*90+j*45)+'ms"><title>'+names[j]+' '+v+'%</title></rect>'+label(x,441-h,v,16)+'</g>'})});
 [1,0,2].forEach((j,i)=>{let y=154+111*i,w=values[3][j]/3392.69*340;svg+='<g data-series="'+j+'">'+label(997,y+26,names[j],18,'end')+'<rect x="1015" y="'+y+'" width="'+w+'" height="40" fill="'+colors[j]+'" style="transform-origin:left;animation-name:across;animation-delay:'+i*110+'ms"/>'+label(1025+w,y+25,values[3][j],16,'start')+'</g>'});
 svg+=label(1100,488,'自适应两阶段较全量晚期交互提速约 28.9 倍',19)+'</svg>';
 s.insertAdjacentHTML('beforeend',svg);
 let selected=null;const choose=v=>{selected=selected===v?null:v;s.querySelectorAll('[data-series]').forEach(g=>{g.style.transition='opacity .24s';g.style.opacity=selected===null||g.dataset.series===selected?'1':'.24'})};
 s.querySelectorAll('[data-group],[data-series]').forEach(g=>{g.onclick=()=>choose(g.dataset.group??g.dataset.series);g.onkeydown=e=>{if(e.key==='Enter')g.click()}})
}
function movie(s){
 s.insertAdjacentHTML('beforeend','<video id="movie" playsinline preload="none" poster="../videos/vilirag-poster.jpg" src="../videos/vilirag.mp4"><track label="中文" kind="subtitles" srclang="zh" src="../videos/vilirag.vtt"></video><button id="play">▶　ViLiRAG　01:35</button>');
 const v=s.querySelector('video'),b=s.querySelector('#play');b.onclick=()=>{b.hidden=true;v.controls=true;v.play().catch(()=>{b.hidden=false})};v.onended=()=>b.hidden=false
}
function setZoom(active){zoom=active;dx=dy=0;scale=zoom?Math.max(2,Math.min(3.6,innerHeight/stage.clientHeight)):1;$('#zoom').textContent=zoom?'还原 −':'放大 ＋';pan()}
function pan(){
 let w=stage.clientWidth*(scale-1)/2,h=stage.clientHeight*(scale-1)/2;
 dx=Math.max(-w,Math.min(w,dx));dy=Math.max(-h,Math.min(h,dy));
 stage.style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')';stage.style.cursor=zoom?'grab':'auto'
}
async function go(n){
 closeMenu();n=Math.max(1,Math.min(titles.length,n));if(n===page)return;
 const seq=++request,img=new Image();img.className='flat';img.alt=titles[n-1];img.src=src(n);await img.decode().catch(()=>{});if(seq!==request)return;
 $('video')?.pause();setZoom(false);const s=document.createElement('div');s.className='slide';s.append(img);stage.replaceChildren(s);page=n;
 animateRegions(s,n);
 if(n===2)sectionPages.forEach((to,i)=>hot(s,56,14+15*i,39,14,to));
 if(n>2&&n<titles.length)sectionPages.forEach((to,i)=>hot(s,46+i*10.4,0,10.4,11,to));
 if(n===3){hot(s,27,33,23,44,4);hot(s,51,33,22,44,12)}
 if(n===11)chart(s);if(n===21)movie(s);
 if(n===1)hot(s,0,90,6,10,2);
 $('output').textContent=pad(n)+' / '+titles.length+(innerWidth>=700?'　'+titles[n-1]:'');
 $('progress').value=n;$('#back').disabled=n===1;$('#next').disabled=n===titles.length;
 Array.from(menu.children).forEach((b,i)=>b.classList.toggle('current',i===n-1));
 if(n<titles.length)new Image().src=src(n+1);
}
function leave(){if(window.parent!==window)parent.postMessage('close-talk','*');else location.href='../index.html'}
async function full(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{document.body.classList.toggle('focus')}
}
document.onfullscreenchange=()=>{$('#full').textContent=document.fullscreenElement?'退出全屏':'全屏 ⤢'};
$('#leave').onclick=leave;$('#overview').onclick=toggleMenu;$('#zoom').onclick=()=>setZoom(!zoom);$('#full').onclick=full;
$('#back').onclick=()=>go(page-1);$('#next').onclick=()=>go(page+1);
window.addEventListener('wheel',e=>{
 if(!menu.hidden||e.ctrlKey||e.target.closest('video'))return;e.preventDefault();
 if(zoom){dx-=e.deltaX;dy-=e.deltaY;pan();return}
 const d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
 const t=performance.now(),gap=t-lastWheel;lastWheel=t;
 if(Math.abs(d)>5&&gap>125&&t-(window.lastFlip||-500)>470){window.lastFlip=t;go(page+Math.sign(d))}
},{passive:false});
window.onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key;
 if(k==='Escape'){if(document.fullscreenElement)return;if(!menu.hidden)closeMenu();else if(zoom)setZoom(false);else leave();return}
 if(k==='g'||k==='G')return toggleMenu();
 if(!menu.hidden)return;
 if(k==='f'||k==='F')return full();
 if(k==='z'||k==='Z')return setZoom(!zoom);
 if(e.target.closest('video')&&[' ','ArrowRight','ArrowLeft'].includes(k))return;
 if(['ArrowRight','ArrowDown','PageDown',' ','ArrowLeft','ArrowUp','PageUp','Home','End'].includes(k)){
 e.preventDefault();go(k==='Home'?1:k==='End'?titles.length:page+(['ArrowLeft','ArrowUp','PageUp'].includes(k)?-1:1))}
};
stage.onpointerdown=e=>{if(e.target.closest('video,button')||(!zoom&&e.target.closest('svg')))return;drag=[e.clientX,e.clientY,dx,dy];stage.setPointerCapture(e.pointerId)};
stage.onpointermove=e=>{if(zoom&&drag){dx=drag[2]+e.clientX-drag[0];dy=drag[3]+e.clientY-drag[1];pan()}};
stage.onpointerup=e=>{if(!drag)return;const x=drag[0]-e.clientX,y=drag[1]-e.clientY;drag=null;if(!zoom&&Math.max(Math.abs(x),Math.abs(y))>42)go(page+Math.sign(Math.abs(x)>Math.abs(y)?x:y))};
stage.onpointercancel=()=>drag=null;
stage.ondblclick=e=>{if(!e.target.closest('video,button,svg'))setZoom(!zoom)};
go(1)
