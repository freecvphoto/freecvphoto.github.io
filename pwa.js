(function(){
'use strict';
if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});}
var deferred=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;showBtn();});
function doInstall(done){
  if(deferred){deferred.prompt();deferred.userChoice.then(function(){deferred=null;if(done)done();});}
  else alert('ইনস্টল করতে: ব্রাউজারের মেনু (⋮) থেকে “Add to Home screen / অ্যাপ ইনস্টল করুন” বেছে নিন।\n\niPhone: Safari-তে Share বোতাম → “Add to Home Screen”।');
}
function wireTiles(){
  var tiles=document.querySelectorAll('[data-install-app]');
  Array.prototype.forEach.call(tiles,function(t){
    t.addEventListener('click',function(){doInstall();});
  });
  return tiles.length>0;
}
function showBtn(){
  if(document.getElementById('fcp-install')||window.matchMedia('(display-mode: standalone)').matches)return;
  if(document.querySelector('[data-install-app]'))return;
  var b=document.createElement('button');b.id='fcp-install';b.type='button';b.className='btn btn-primary';
  b.textContent='📱 অ্যাপ ইনস্টল করুন';
  b.style.cssText='position:fixed;right:14px;bottom:14px;z-index:999;box-shadow:0 4px 18px rgba(0,0,0,.25)';
  b.addEventListener('click',function(){doInstall(function(){b.remove();});});
  document.body.appendChild(b);
}
window.addEventListener('load',function(){wireTiles();setTimeout(showBtn,2500);});
})();
