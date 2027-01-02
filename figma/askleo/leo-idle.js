/* Ask Leo: idle nap. After a few quiet seconds, Leo's waves wash over the
   message box, a pixel lion cub walks in, yawns and falls asleep.
   Click the box or start typing and he wakes up and runs off. */
(function(){
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var F={"walk1": ["...........oo....oo.", "..........oDDo..oDDo", "..........oBBBBBBBBo", "..........oBwBBBBwBo", "T.........oBeBBBBeBo", "To........oDBLLLLBDo", ".oo........oBLnnLBo.", "..oooooooooooLLLLo..", ".oBBBBBBBBBBBoooo...", ".oBBBBBBBBBBBo......", ".oBBLLLLLLLBBo......", ".oBooBoooooBooBo....", ".oo..oo...oo..oo...."], "walk2": ["...........oo....oo.", "..........oDDo..oDDo", "..........oBBBBBBBBo", "..........oBwBBBBwBo", "T.........oBeBBBBeBo", "To........oDBLLLLBDo", ".oo........oBLnnLBo.", "..oooooooooooLLLLo..", ".oBBBBBBBBBBBoooo...", ".oBBBBBBBBBBBo......", ".oBBLLLLLLLBBo......", ".ooBooBooBooBoo.....", "..oo..oo..oo........"], "yawn": ["...........oo....oo.", "..........oDDo..oDDo", "..........oBBBBBBBBo", "..........oBBBBBBBBo", "T.........oBeeBBeeBo", "To........oBBLnnLBBo", ".oo........oBLmmLBo.", "..oooooooooooLmmLo..", ".oBBBBBBBBBBBoooo...", ".oBBBBBBBBBBBo......", ".oBBLLLLLLLBBo......", ".oBooBoooooBooBo....", ".oo..oo...oo..oo...."], "sleep": ["....................", "....................", "....................", "....................", "...........oo....oo.", "..........oDDo..oDDo", "..........oBBBBBBBBo", "..oooooooooBBBBBBBBo", ".oBBBBBBBBoBeeBBeeBo", ".oBBBBBBBBoDBLLLLBDo", "TBBBBBBBBBBoBLnnLBo.", "ToLLLLLLLLLLoLLLLo..", ".oooooooooooooooo..."]},P={"o": "#3A2214", "B": "#E8A94E", "D": "#B8692C", "L": "#F7DBA6", "e": "#241510", "w": "#FFFFFF", "n": "#6B3322", "m": "#8E2B3A", "T": "#8A4A22"};
function svg(k,px){var f=F[k],h='';for(var y=0;y<f.length;y++)for(var x=0;x<f[y].length;x++){var c=f[y][x];if(c!=='.')h+='<rect x="'+x+'" y="'+y+'" width="1.02" height="1.02" fill="'+P[c]+'"/>';}
 return '<svg viewBox="0 0 20 13" width="'+20*px+'" height="'+13*px+'" shape-rendering="crispEdges" aria-hidden="true">'+h+'</svg>';}
var css='.li{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:5}'+
'.li-wash{position:absolute;inset:0;background:linear-gradient(180deg,rgba(21,19,28,.18),rgba(21,19,28,.5)),url(img/waves.jpg) center/cover;clip-path:circle(0% at 0% 100%);transition:clip-path 1.6s cubic-bezier(.6,0,.2,1),opacity .6s ease;opacity:.92}'+
'.li.on .li-wash{clip-path:circle(160% at 0% 100%)}'+
'.li.off .li-wash{opacity:0}'+
'.li-sp{position:absolute;width:10px;height:10px;opacity:0;color:#fff}'+
'.li.on .li-sp{animation:litw 2.6s ease-in-out infinite}'+
'.li.off .li-sp,.li.off .li-z,.li.off .li-msg{opacity:0!important;animation:none}'+
'@keyframes litw{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:.9;transform:scale(1)}}'+
'.li-cub{position:absolute;left:0;bottom:12px;will-change:transform;filter:drop-shadow(0 3px 0 rgba(0,0,0,.25))}'+
'.li-cub svg{display:block;transform-origin:50% 100%}'+
'.li-cub.nap svg{animation:libr 2.4s ease-in-out infinite}'+
'@keyframes libr{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.05)}}'+
'.li-cub.hop svg{animation:lihop .32s ease-out}'+
'@keyframes lihop{0%{transform:translateY(0)}40%{transform:translateY(-10px)}100%{transform:translateY(0)}}'+
'.li-z{position:absolute;font:800 15px/1 Urbanist,sans-serif;color:#fff;opacity:0;text-shadow:0 1px 0 rgba(0,0,0,.3)}'+
'.li-z.go{animation:liz 3s ease-out infinite}'+
'@keyframes liz{0%{opacity:0;transform:translate(0,0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translate(16px,-34px) scale(1.15)}}'+
'.li-msg{position:absolute;right:14px;top:12px;font:600 12px/1 Urbanist,sans-serif;color:rgba(255,255,255,.85);background:rgba(21,19,28,.45);padding:6px 10px;border-radius:99px;opacity:0;transition:opacity .6s ease}'+
'.li-msg.show{opacity:1}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var SP='<svg viewBox="0 0 24 24" width="10" height="10"><path fill="currentColor" d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"/></svg>';
document.querySelectorAll('textarea.tx').forEach(function(ta){
 var box=ta.closest('.lc-in,.tmp');if(!box)return;
 if(getComputedStyle(box).position==='static')box.style.position='relative';
 var IDLE=5000,t=null,state='awake',ov,cub,raf,x,fr;
 function px(){return box.offsetWidth<560?4:5}
 function build(){
  ov=document.createElement('div');ov.className='li';ov.setAttribute('aria-hidden','true');
  var h='<div class="li-wash"></div>',pos=[[8,22],[22,70],[38,30],[57,78],[70,20],[86,60],[94,34]];
  pos.forEach(function(p,i){h+='<span class="li-sp" style="left:'+p[0]+'%;top:'+p[1]+'%;animation-delay:'+(i*.37).toFixed(2)+'s">'+SP+'</span>'});
  h+='<span class="li-msg">'+(box.offsetWidth<560?'Tap to wake Leo':'Leo is napping · click to wake him')+'</span><div class="li-cub"></div>';
  for(var i=0;i<3;i++)h+='<span class="li-z" style="animation-delay:'+i+'s">z</span>';
  ov.innerHTML=h;box.appendChild(ov);cub=ov.querySelector('.li-cub');
 }
 function show(k){if(fr!==k){fr=k;cub.innerHTML=svg(k,px())}}
 function place(){cub.style.transform='translateX('+x+'px)'}
 function sleep(){
  if(state!=='awake'||ta.value||document.activeElement===ta)return;
  state='walking';build();ov.offsetWidth;ov.classList.add('on');
  var w=20*px(),target=box.offsetWidth/2-w/2;x=-w-10;show('walk1');place();
  var last=performance.now(),flip=0;
  setTimeout(function walk(){
   raf=requestAnimationFrame(function step(now){
    var dt=now-last;last=now;x+=dt*.15;flip+=dt;
    if(flip>160){flip=0;show(fr==='walk1'?'walk2':'walk1')}
    if(x>=target){x=target;place();show('yawn');state='yawn';
     setTimeout(function(){if(state!=='yawn')return;show('sleep');state='asleep';cub.classList.add('nap');
      var zx=x+w*.78,zy=box.offsetHeight-12-13*px()*.75;
      ov.querySelectorAll('.li-z').forEach(function(z){z.style.left=zx+'px';z.style.top=zy+'px';z.classList.add('go')});
      ov.querySelector('.li-msg').classList.add('show');},1300);
     return}
    place();raf=requestAnimationFrame(step)});
  },700);
 }
 function wake(){
  clearTimeout(t);if(state==='awake'||state==='leaving')return;
  cancelAnimationFrame(raf);state='leaving';var o=ov,c=cub;
  c.classList.remove('nap');show('walk1');o.classList.add('off');
  c.classList.add('hop');
  setTimeout(function(){var last=performance.now(),flip=0,end=box.offsetWidth+20;
   requestAnimationFrame(function run(now){var dt=now-last;last=now;x+=dt*.5;flip+=dt;
    if(flip>80){flip=0;show(fr==='walk1'?'walk2':'walk1')}
    c.style.transform='translateX('+x+'px)';
    if(x<end)requestAnimationFrame(run);else{o.remove();fr=null;state='awake';arm()}});
  },320);
 }
 function arm(){clearTimeout(t);if(state==='awake')t=setTimeout(sleep,IDLE)}
 box.addEventListener('pointerdown',wake);
 ta.addEventListener('focus',function(){wake();clearTimeout(t)});
 ta.addEventListener('blur',arm);
 document.addEventListener('keydown',wake);
 arm();
});
})();
