(function(){
'use strict';
if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){r.update();}).catch(function(){});});}
if('serviceWorker' in navigator&&navigator.serviceWorker.controller){var reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',function(){if(reloaded)return;reloaded=true;window.location.reload();});}
var deferred=window.__fcpInstallPrompt||null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;window.__fcpInstallPrompt=e;showBtn();});
window.addEventListener('appinstalled',function(){deferred=null;var b=document.getElementById('fcp-install');if(b)b.remove();closeHelp();});
function isStandalone(){return window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;}
function ua(){return navigator.userAgent||'';}
function isIOS(){return /iphone|ipad|ipod/i.test(ua())||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);}
function isInApp(){return /FBAN|FBAV|Instagram|Messenger|Line\/|Twitter/i.test(ua());}
function doInstall(done){
  if(!deferred&&window.__fcpInstallPrompt)deferred=window.__fcpInstallPrompt;
  if(isStandalone()){showHelp('অ্যাপটি ইতিমধ্যে ইনস্টল করা আছে ✅ হোম স্ক্রিন থেকে খুলুন।');return;}
  if(deferred){
    deferred.prompt();
    deferred.userChoice.then(function(c){deferred=null;window.__fcpInstallPrompt=null;if(done)done(c);});
  }else{
    showHelp();
  }
}
function closeHelp(){var m=document.getElementById('fcp-install-help');if(m)m.remove();}
function showHelp(msg){
  closeHelp();
  var steps;
  if(msg){steps='<p style="margin:0">'+msg+'</p>';}
  else if(isInApp()){
    steps='<p style="margin:0 0 8px"><b>এই ব্রাউজার থেকে অ্যাপ ইনস্টল হবে না।</b></p>'
      +'<p style="margin:0">১. উপরের <b>⋮</b> মেনুতে চাপ দিন<br>২. <b>“Open in Chrome / ব্রাউজারে খুলুন”</b> বেছে নিন<br>৩. Chrome-এ এসে আবার <b>“অ্যাপ ইনস্টল”</b> বোতামে চাপ দিন</p>';
  }else if(isIOS()){
    steps='<p style="margin:0 0 8px"><b>iPhone-এ ইনস্টল করতে:</b></p>'
      +'<p style="margin:0">১. নিচের <b>Share</b> বোতামে (⬆️) চাপ দিন<br>২. <b>“Add to Home Screen”</b> বেছে নিন<br>৩. <b>“Add”</b> চাপলেই হোম স্ক্রিনে অ্যাপ আসবে</p>';
  }else{
    steps='<p style="margin:0 0 8px"><b>এক ট্যাপে ইনস্টল না হলে এভাবে করুন:</b></p>'
      +'<p style="margin:0">১. Chrome-এর উপরের ডানদিকের <b>⋮</b> মেনুতে চাপ দিন<br>২. <b>“Install app / অ্যাপ ইনস্টল করুন”</b> অথবা <b>“Add to Home screen”</b> বেছে নিন<br>৩. <b>“Install”</b> চাপলেই হোম স্ক্রিনে অ্যাপ আসবে</p>'
      +'<p style="margin:8px 0 0;color:#555;font-size:13px">মেনুতে না থাকলে <b>Share…</b> চাপুন — সেখানে <b>Install / Add to Home screen</b> থাকতে পারে। তবু না এলে: ঠিকানার পাশের 🔒/ⓘ → <b>Site settings → Clear &amp; reset</b>, তারপর সাইট আবার খুলে ৩০ সেকেন্ড থেকে এই বোতামে চাপ দিন।</p>';
  }
  var m=document.createElement('div');
  m.id='fcp-install-help';
  m.setAttribute('role','dialog');
  m.style.cssText='position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:18px';
  m.innerHTML='<div style="background:#fff;color:#111;max-width:380px;width:100%;border-radius:16px;padding:20px;font-size:16px;line-height:1.55;box-shadow:0 10px 40px rgba(0,0,0,.3)">'
    +'<div style="font-size:19px;font-weight:700;margin-bottom:10px">📱 অ্যাপ ইনস্টল করুন</div>'
    +steps
    +'<button type="button" id="fcp-install-close" style="margin-top:16px;width:100%;padding:12px;border:0;border-radius:10px;background:#0b6e4f;color:#fff;font-size:16px;font-weight:700">বুঝেছি</button></div>';
  m.addEventListener('click',function(e){if(e.target===m)closeHelp();});
  document.body.appendChild(m);
  document.getElementById('fcp-install-close').addEventListener('click',closeHelp);
}
function wireTiles(){
  var tiles=document.querySelectorAll('[data-install-app]');
  Array.prototype.forEach.call(tiles,function(t){
    t.addEventListener('click',function(){doInstall();});
  });
  return tiles.length>0;
}
function showBtn(){
  if(document.getElementById('fcp-install')||isStandalone())return;
  if(document.querySelector('[data-install-app]'))return;
  var b=document.createElement('button');b.id='fcp-install';b.type='button';b.className='btn btn-primary';
  b.textContent='📱 অ্যাপ ইনস্টল করুন';
  b.style.cssText='position:fixed;right:14px;bottom:14px;z-index:999;box-shadow:0 4px 18px rgba(0,0,0,.25)';
  b.addEventListener('click',function(){doInstall(function(c){if(c&&c.outcome==='accepted')b.remove();});});
  document.body.appendChild(b);
}
window.addEventListener('load',function(){wireTiles();setTimeout(showBtn,2500);});
})();
