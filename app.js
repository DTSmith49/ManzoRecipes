(function(){
var root=document.getElementById('mfrb');if(!root)return;
root.classList.add('js');
var css=document.createElement('link');css.rel='stylesheet';css.href='enhance.css';document.head.appendChild(css);
var pages=[].slice.call(root.querySelectorAll('.page')),links=[].slice.call(root.querySelectorAll('.topnav a[data-sec]'));
var reduce=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
var started=false,wake=null,wantWake=false;
function el(tag,cls,txt){var n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;}
function show(id,anchor){var cur=null;pages.forEach(function(p){var on=p.id===id;p.classList.toggle('active',on);if(on)cur=p;});
if(!cur){id='home';cur=document.getElementById('home');cur.classList.add('active');}
var sec=anchor||cur.getAttribute('data-sec');links.forEach(function(l){l.classList.toggle('on',l.getAttribute('data-sec')===sec);});
document.title=(cur.getAttribute('data-title')||'')+' | '+root.getAttribute('data-book');
var t=anchor&&document.getElementById(anchor);if(t){t.scrollIntoView({behavior:reduce?'auto':'smooth'});}else{window.scrollTo(0,0);}}
function go(){
var h=(location.hash||'#home').slice(1),anchor=h==='recipes'?'recipes':null,id=anchor?'home':h;
function run(){show(id,anchor);var cur=root.querySelector('.page.active');
if(started&&!anchor&&cur){var t=cur.querySelector('h1');if(t){t.setAttribute('tabindex','-1');t.focus({preventScroll:true});}}
started=true;if(wantWake&&(!cur||cur.getAttribute('data-sec')!=='recipes'))setCook(false);}
if(started&&!reduce&&document.startViewTransition){document.startViewTransition(run);}else{run();}
}
window.addEventListener('hashchange',go);
function flip(li){li.classList.toggle('done');li.setAttribute('aria-checked',li.classList.contains('done'));}
function mark(st){var on=st.classList.contains('now');[].forEach.call(st.parentNode.children,function(s){s.classList.remove('now');s.removeAttribute('aria-current');});if(!on){st.classList.add('now');st.setAttribute('aria-current','step');}}
function setCook(on){wantWake=on;[].forEach.call(root.querySelectorAll('.cook'),function(b){b.setAttribute('aria-pressed',on);b.textContent=on?'Screen stays on':'Keep screen on';});
if(on){if(!wake){navigator.wakeLock.request('screen').then(function(l){wake=l;l.addEventListener('release',function(){wake=null;});}).catch(function(){setCook(false);});}}
else if(wake){wake.release();wake=null;}}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&wantWake&&!wake){navigator.wakeLock.request('screen').then(function(l){wake=l;l.addEventListener('release',function(){wake=null;});}).catch(function(){});}});
root.addEventListener('click',function(e){
var c=e.target.closest('.cook');if(c){e.preventDefault();setCook(c.getAttribute('aria-pressed')!=='true');return;}
var a=e.target.closest('[data-action]');
if(a){e.preventDefault();var k=a.getAttribute('data-action');if(k==='print'){window.print();return;}
var on=root.classList.toggle(k);[].forEach.call(root.querySelectorAll('[data-action="'+k+'"]'),function(b){b.setAttribute('aria-pressed',on);});return;}
if(e.target.closest('a'))return;
var li=e.target.closest('li.ing');if(li){flip(li);return;}
var st=e.target.closest('ol.steps li');if(st)mark(st);});
root.addEventListener('keydown',function(e){
if(e.key!==' '&&e.key!=='Enter')return;
if(e.target.closest&&e.target.closest('a'))return;
var li=e.target.closest&&e.target.closest('li.ing');if(li){e.preventDefault();flip(li);return;}
var st=e.target.closest&&e.target.closest('ol.steps li');if(st&&e.target===st){e.preventDefault();mark(st);}});
[].forEach.call(root.querySelectorAll('ol.steps li'),function(s){s.tabIndex=0;});
if('wakeLock' in navigator){[].forEach.call(root.querySelectorAll('.step-col'),function(sc){var b=el('button','pill cook','Keep screen on');b.type='button';b.setAttribute('aria-pressed','false');sc.insertBefore(b,sc.querySelector('ol.steps'));});}
function buildDeck(){
var rows=[].slice.call(root.querySelectorAll('#home .rows .row')),contents=root.querySelector('#home .contents');
if(!rows.length||!contents)return;
var deck=el('div','deck');deck.setAttribute('role','region');deck.setAttribute('aria-roledescription','carousel');deck.setAttribute('aria-label','Recipe cards');
var wrap=el('div','wrap'),head=el('div','deck-head'),hl=el('div');
hl.appendChild(el('p','label','Flip through'));hl.appendChild(el('h2',null,'Recipe cards'));
var ctl=el('div','deck-ctl'),status=el('span','deck-status','1 of '+rows.length);
var prev=el('button','navbtn','\u2190'),next=el('button','navbtn','\u2192');
prev.type='button';next.type='button';prev.setAttribute('aria-label','Previous recipe');next.setAttribute('aria-label','Next recipe');
ctl.appendChild(status);ctl.appendChild(prev);ctl.appendChild(next);head.appendChild(hl);head.appendChild(ctl);
var track=el('ul','track');track.tabIndex=0;track.setAttribute('aria-label','Recipe cards. Scroll sideways or use the arrow keys.');
var live=el('div','sr');live.setAttribute('aria-live','polite');
var titles=[];
rows.forEach(function(r){
var m=(r.className.match(/acc\d/)||['acc0'])[0],title=r.querySelector('h3').textContent;titles.push(title);
var li=el('li'),a=el('a','rcard '+m);a.href=r.getAttribute('href');
var disc=el('span','disc');disc.innerHTML=r.querySelector('.disc').innerHTML;
var chips=el('ul','chips');chips.innerHTML=r.querySelector('.chips').innerHTML;
a.appendChild(el('span','num',r.querySelector('.num').textContent));a.appendChild(disc);a.appendChild(el('h3',null,title));
a.appendChild(el('span','en',r.querySelector('.en').textContent));a.appendChild(chips);a.appendChild(el('span','more','Open recipe \u2192'));
li.appendChild(a);track.appendChild(li);});
wrap.appendChild(head);wrap.appendChild(track);wrap.appendChild(live);deck.appendChild(wrap);contents.parentNode.insertBefore(deck,contents);
var cards=[].slice.call(track.children),cur=0;
function setCur(i){cur=i;status.textContent=(i+1)+' of '+cards.length;prev.disabled=i===0;next.disabled=i===cards.length-1;}
function goTo(i,say){i=Math.max(0,Math.min(cards.length-1,i));var c=cards[i];
track.scrollTo({left:c.offsetLeft-(track.clientWidth-c.offsetWidth)/2,behavior:reduce?'auto':'smooth'});
if(say)live.textContent='Recipe '+(i+1)+' of '+cards.length+': '+titles[i];}
prev.addEventListener('click',function(){goTo(cur-1,true);});
next.addEventListener('click',function(){goTo(cur+1,true);});
track.addEventListener('keydown',function(e){if(e.target!==track)return;
if(e.key==='ArrowRight'){e.preventDefault();goTo(cur+1,true);}
if(e.key==='ArrowLeft'){e.preventDefault();goTo(cur-1,true);}});
setCur(0);
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting)setCur(cards.indexOf(en.target));});},{root:track,threshold:0.6});cards.forEach(function(c){io.observe(c);});}
}
buildDeck();
if(!reduce&&'IntersectionObserver' in window){
var rowEls=[].slice.call(root.querySelectorAll('#home .contents .row'));
rowEls.forEach(function(r,i){r.classList.add('pre');r.style.setProperty('--i',i);});
var ro=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');ro.unobserve(en.target);}});},{threshold:0.15});
rowEls.forEach(function(r){ro.observe(r);});}
if(!reduce){var plate=root.querySelector('.cover-art .plate'),panel=root.querySelector('.cover-art .panel'),tick=false;
window.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){var y=Math.min(window.scrollY,600);
if(panel)panel.style.transform='translateY('+(y*-0.05)+'px)';if(plate)plate.style.transform='translateY('+(y*0.04)+'px)';tick=false;});},{passive:true});}
go();
})();
