/* Free CV Photo — হালকা ধাপে ধাপে গাইড। কোনো ভিডিও ফাইল নেই; ট্যাপ করলেই চলে। */
(function(){
'use strict';
var BN='০১২৩৪৫৬৭৮৯';
function bn(n){return String(n).replace(/\d/g,function(d){return BN[+d];});}
var GUIDES={
cv:{title:'বাংলা সিভি তৈরি',icon:'📄',steps:[
['প্রথমে “বাংলা সিভি” বেছে নিন।',['বাংলা সিভি','ইংরেজি সিভি','আন্তর্জাতিক সিভি'],0],
['“ছবি বেছে নিন” চাপ দিয়ে নিজের ছবি দিন।',['ছবি বেছে নিন','ছবি ঠিক করুন'],0],
['নাম, মোবাইল নম্বর ও জন্ম তারিখ বসান।',['পুরো নাম','মোবাইল নম্বর','জন্ম তারিখ'],0],
['বিভাগ, জেলা ও উপজেলা ক্লিক করে বাছুন।',['বিভাগ বাছুন','জেলা বাছুন','উপজেলা বাছুন'],2],
['শিক্ষা ও দক্ষতা যোগ করে প্রিভিউ দেখুন।',['শিক্ষাগত যোগ্যতা','দক্ষতা','প্রিভিউ'],2],
['শেষে “প্রিন্ট / পিডিএফ সেভ করুন” চাপুন।',['প্রিন্ট / পিডিএফ সেভ করুন'],0]]},
passport:{title:'পাসপোর্ট ছবি তৈরি',icon:'🪪',steps:[
['ছবির জায়গায় ট্যাপ করে স্পষ্ট ছবি বাছুন।',['ছবি বেছে নিন'],0],
['মুখ মাঝখানে রেখে জুম ও অবস্থান ঠিক করুন।',['জুম','ডান-বাম','উপর-নিচ'],0],
['পেছনের রঙ বাছুন—সাদা বা নীল।',['সাদা','নীল','নিজের রঙ'],0],
['প্রিন্টের জন্য কয় কপি লাগবে বাছুন।',['৪ কপি','৬ কপি','৮ কপি','১২ কপি'],2],
['একটি ছবি বা পুরো শিট ডাউনলোড করুন।',['একটি ছবি ডাউনলোড','শিট ডাউনলোড','শিট পিডিএফ'],1]]},
bg:{title:'ছবির পেছনের অংশ সরানো',icon:'🖼️',steps:[
['ছবির জায়গায় ট্যাপ করে ছবি বাছুন।',['ছবি বেছে নিন'],0],
['ছবি সঙ্গে সঙ্গে দেখা যাবে; একটু অপেক্ষা করুন।',['ছবি তৈরি হচ্ছে…'],0],
['পেছনে সাদা, নীল বা স্বচ্ছ রঙ বাছুন।',['সাদা','নীল','স্বচ্ছ','নিজের রঙ'],0],
['দরকার হলে ব্রাশ দিয়ে কিনারা ঠিক করুন।',['মুছুন','ফিরিয়ে আনুন','আগের অবস্থা'],0],
['শেষে ছবি ডাউনলোড করুন।',['ছবি ডাউনলোড করুন'],0]]},
resize:{title:'ছবির মাপ ও কেবি কমানো',icon:'📐',steps:[
['প্রথমে “ছবি বেছে নিন” চাপুন।',['ছবি বেছে নিন'],0],
['ফর্ম অনুযায়ী ছবির মাপ বাছুন।',['৩০০ × ৩০০','৩০০ × ৩৬০','৬০০ × ৬০০'],0],
['কত কেবি লাগবে তা বাছুন।',['২০ কেবি','৫০ কেবি','১০০ কেবি','২০০ কেবি'],0],
['“তৈরি করুন” চাপ দিয়ে ফলাফল দেখুন।',['তৈরি করুন','ফলাফল'],0],
['মাপ ঠিক থাকলে ডাউনলোড করুন।',['ডাউনলোড'],0]]},
dress:{title:'কোট-টাই ছবি তৈরি',icon:'👔',steps:[
['সামনে তাকানো স্পষ্ট ছবি বাছুন।',['ছবি বেছে নিন'],0],
['কোট-টাই গলা ও কাঁধ মেপে নিজে বসবে।',['অটো ফিট হয়েছে ✓'],0],
['পছন্দের কোটের রঙ বাছুন।',['নেভি','কালো','ধূসর','বাদামি'],0],
['পছন্দের টাই বাছুন, চাইলে টাই ছাড়াও রাখুন।',['মেরুন','নীল','ডোরাকাটা','টাই ছাড়া'],0],
['দরকার হলে মাপ ঠিক করে ডাউনলোড করুন।',['ছবি ডাউনলোড','পাসপোর্ট মাপ'],0]]}
};
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function makePlayer(key){
 var g=GUIDES[key];if(!g)return null;
 var box=el('div','howto-player');box.dataset.guide=key;
 var stage=el('div','howto-stage');
 var phone=el('div','howto-phone');
 var bar=el('div','howto-bar');bar.append(el('span','howto-dot'),el('span','howto-dot'),el('span','howto-dot'));
 var head=el('div','howto-head',g.icon+' '+g.title);
 var face=el('div','howto-face','🙂');
 var rows=el('div','howto-rows');
 var tap=el('div','howto-tap','👆');tap.setAttribute('aria-hidden','true');
 phone.append(bar,head,face,rows,tap);
 var poster=el('button','howto-poster');poster.type='button';
 poster.innerHTML='<span class="howto-play" aria-hidden="true">▶</span><span>ভিডিও দেখুন</span><small>মাত্র '+bn(g.steps.length*3)+' সেকেন্ড</small>';
 poster.setAttribute('aria-label',g.title+' গাইড চালু করুন');
 stage.append(phone,poster);
 var caption=el('p','howto-caption','চালু করতে মাঝখানে ট্যাপ করুন।');caption.setAttribute('aria-live','polite');
 var progress=el('div','howto-progress');progress.setAttribute('aria-hidden','true');
 g.steps.forEach(function(){progress.append(el('span'));});
 var controls=el('div','howto-controls');
 var prev=el('button','btn howto-btn','‹ আগের');prev.type='button';
 var play=el('button','btn btn-primary howto-btn','▶ চালু করুন');play.type='button';
 var next=el('button','btn howto-btn','পরের ›');next.type='button';
 var count=el('span','howto-count','ধাপ '+bn(1)+' / '+bn(g.steps.length));
 controls.append(prev,play,next,count);
 box.append(stage,caption,progress,controls);
 var i=0,timer=null,started=false;
 function render(){
  var step=g.steps[i];rows.innerHTML='';
  step[1].forEach(function(label,j){var r=el('div','howto-row'+(j===step[2]?' active':''),label);rows.append(r);});
  caption.textContent=step[0];
  count.textContent='ধাপ '+bn(i+1)+' / '+bn(g.steps.length);
  Array.prototype.forEach.call(progress.children,function(s,j){s.className=j<=i?'done':'';});
  face.textContent=i===g.steps.length-1?'✅':'🙂';
  tap.classList.remove('pulse');void tap.offsetWidth;tap.classList.add('pulse');
 }
 function stop(){if(timer)clearInterval(timer);timer=null;play.textContent='▶ চালু করুন';}
 function start(){
  started=true;poster.classList.add('hidden');render();stop();
  play.textContent='⏸ থামান';
  timer=setInterval(function(){if(i>=g.steps.length-1){stop();play.textContent='↻ আবার দেখুন';return;}i++;render();},3000);
 }
 poster.addEventListener('click',start);
 play.addEventListener('click',function(){if(timer){stop();return;}if(started&&i>=g.steps.length-1)i=0;start();});
 prev.addEventListener('click',function(){stop();started=true;poster.classList.add('hidden');i=Math.max(0,i-1);render();});
 next.addEventListener('click',function(){stop();started=true;poster.classList.add('hidden');i=Math.min(g.steps.length-1,i+1);render();});
 render();
 return box;
}
function addToolGuide(key){
 var main=document.querySelector('main');if(!main||document.querySelector('.howto-details'))return;
 var d=el('details','card howto-details no-print');
 var s=el('summary','','▶ ভিডিও দেখুন — কীভাবে ব্যবহার করবেন');
 var holder=el('div','howto-holder');
 d.append(s,holder);
 var h1=main.querySelector('h1');
 if(h1&&h1.parentNode===main)h1.insertAdjacentElement('afterend',d);else main.prepend(d);
 d.addEventListener('toggle',function(){if(d.open&&!holder.firstChild)holder.append(makePlayer(key));},{once:false});
}
function addHomeGuides(){
 var section=document.getElementById('howto-home');if(!section)return;
 var holder=section.querySelector('.howto-holder');
 section.querySelectorAll('[data-howto]').forEach(function(btn){
  btn.addEventListener('click',function(){
   section.querySelectorAll('[data-howto]').forEach(function(b){b.setAttribute('aria-pressed','false');});
   btn.setAttribute('aria-pressed','true');
   holder.innerHTML='';holder.append(makePlayer(btn.dataset.howto));
   holder.scrollIntoView({behavior:'smooth',block:'nearest'});
  });
 });
}
var page=(location.pathname.split('/').pop()||'index.html').replace('.html','');
var map={cv:'cv',passport:'passport',bg:'bg',resize:'resize',dress:'dress'};
if(map[page])addToolGuide(map[page]);
addHomeGuides();
window.FCPHowto={makePlayer:makePlayer,guides:GUIDES};
})();
