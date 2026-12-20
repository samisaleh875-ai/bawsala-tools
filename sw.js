/* بوصلة service worker */
var V='bs-v9', SHELL=['/','/offline.html','/assets/style.css','/assets/app.js','/assets/counter.js','/site.webmanifest','/brand/bawsala-v1/icon-192.png','/brand/bawsala-v1/icon-512.png','/data/tools-ar.json'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){return c.addAll(SHELL).catch(function(){});}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin!==location.origin)return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(function(res){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp);});return res;}).catch(function(){return caches.match(r).then(function(m){return m||caches.match('/offline.html');});}));
    return;
  }
  if(u.pathname.indexOf('/assets/')===0||u.pathname.indexOf('/brand/')===0||u.pathname.indexOf('/data/')===0){
    e.respondWith(caches.match(r).then(function(m){
      var net=fetch(r).then(function(res){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp);});return res;}).catch(function(){return m;});
      return m||net;
    }));
  }
});
