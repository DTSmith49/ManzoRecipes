(function(){var root=document.getElementById('mfrb');if(!root)return;root.classList.add('js');
var pages=[].slice.call(root.querySelectorAll('.page')),links=[].slice.call(root.querySelectorAll('.topnav a[data-sec]'));
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function show(id,anchor){var cur=null;pages.forEach(function(p){var on=p.id===id;p.classList.toggle('active',on);if(on)cur=p;});
if(!cur){id='home';cur=document.getElementById('home');cur.classList.add('active');}
var sec=anchor||cur.getAttribute('data-sec');links.forEach(function(l){l.classList.toggle('on',l.getAttribute('data-sec')===sec);});
document.title=(cur.getAttribute('data-title')||'')+' | '+root.getAttribute('data-book');
var t=anchor&&document.getElementById(anchor);if(t){t.scrollIntoView({behavior:reduce?'auto':'smooth'});}else{window.scrollTo(0,0);}}
function route(){var h=(location.hash||'#home').slice(1);if(h==='recipes')show('home','recipes');else show(h);}
window.addEventListener('hashchange',route);
function flip(li){li.classList.toggle('done');li.setAttribute('aria-checked',li.classList.contains('done'));}
root.addEventListener('click',function(e){var a=e.target.closest('[data-action]');
if(a){e.preventDefault();var k=a.getAttribute('data-action');if(k==='print'){window.print();return;}
var on=root.classList.toggle(k);[].forEach.call(root.querySelectorAll('[data-action="'+k+'"]'),function(b){b.setAttribute('aria-pressed',on);});return;}
var li=e.target.closest('li.ing');if(li&&!e.target.closest('a'))flip(li);});
root.addEventListener('keydown',function(e){var li=e.target.closest&&e.target.closest('li.ing');if(li&&(e.key===' '||e.key==='Enter')){e.preventDefault();flip(li);}});
if(!reduce){var plate=root.querySelector('.cover-art .plate'),panel=root.querySelector('.cover-art .panel'),tick=false;
window.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){var y=Math.min(window.scrollY,600);
if(panel)panel.style.transform='translateY('+(y*-0.05)+'px)';if(plate)plate.style.transform='translateY('+(y*0.04)+'px)';tick=false;});},{passive:true});}
route();})();
