/* ml. 离线壳
   在线时永远先要网络（顺带更新缓存），断网时回退到上一次的页面。
   改版后把下面的版本号 +1，旧缓存会在下次打开时自动清掉。 */
var CACHE = 'ml-shell-v1';
var SHELL = './index.html';

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(CACHE)
      .then(function(c){ return c.addAll([SHELL]); })
      .then(function(){ return self.skipWaiting(); })
      .catch(function(){})
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys()
      .then(function(keys){
        return Promise.all(keys.map(function(k){
          return k === CACHE ? null : caches.delete(k);
        }));
      })
      .then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET') return;

  var url;
  try{ url = new URL(req.url); }catch(err){ return; }
  if(url.origin !== self.location.origin) return;

  /* 只有“打开页面”这一种请求走离线兜底 */
  if(req.mode === 'navigate'){
    e.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then(function(res){
          if(res && res.ok){
            var copy = res.clone();
            caches.open(CACHE).then(function(c){ c.put(SHELL, copy); }).catch(function(){});
          }
          return res;
        })
        .catch(function(){
          return caches.match(SHELL).then(function(hit){
            return hit || caches.match('./') || new Response('离线，且还没有缓存过页面', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' }
            });
          });
        })
    );
  }
});