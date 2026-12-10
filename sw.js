/* ml. 离线壳（缓存优先）
   打开时先把上次存下的页面立刻显示出来，同时在后台去要新版本、写回缓存。
   代价：刚改完的版本，第一次打开可能还是旧的，刷新一下就更新。
   改版后把下面的版本号 +1，旧缓存会在下次打开时自动清掉。 */
var CACHE = 'ml-shell-v13';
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

  /* 只有“打开页面”这一种请求走离线壳 */
  if(req.mode !== 'navigate') return;

  /* 后台更新：不管有没有缓存，都去要一份新的写回缓存 */
  var bg = fetch(req, { cache: 'no-cache' })
    .then(function(res){
      if(res && res.ok){
        var copy = res.clone();
        return caches.open(CACHE).then(function(c){ return c.put(SHELL, copy); });
      }
    })
    .catch(function(){});
  e.waitUntil(bg);

  e.respondWith(
    caches.match(SHELL).then(function(hit){
      if(hit) return hit;                     /* 有缓存：立刻给，不等网络 */
      return bg.then(function(){              /* 没缓存（第一次）：等这次网络 */
        return caches.match(SHELL);
      }).then(function(r){
        return r || new Response('离线，且还没有缓存过页面', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      });
    })
  );
});