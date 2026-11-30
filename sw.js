// Cho web mở lại được khi mất mạng: lưu sẵn trang và các thư viện trên máy.
// Có mạng thì luôn lấy bản mới nhất từ máy chủ (bản lưu chỉ dùng khi mất mạng), nên cập nhật web vẫn tới ngay.
// Không đụng tới dữ liệu bệnh nhân: Firestore tự lưu dữ liệu trên máy theo cách riêng của nó.
const CACHE = 'pk-trang-v1';
const LIBS = [
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
];
const PAGE = () => self.registration.scope; // địa chỉ trang chính (…/ hoặc …/quanlyphongkham/)
const OWN = ['', 'index.html', 'config.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(
    [...OWN.map(f => new URL(f, PAGE()).href), ...LIBS].map(u => c.add(new Request(u, {cache: 'reload'})).catch(() => {}))
  )).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Lấy từ mạng, quá 6 giây hoặc mất mạng thì dùng bản đã lưu
function netFirst(req, key){
  return new Promise(done => {
    let over = false;
    const fromCache = () => caches.match(key, {ignoreSearch: true, ignoreVary: true}).then(m => m || null);
    const t = setTimeout(() => { fromCache().then(m => { if (m && !over){ over = true; done(m); } }); }, 6000);
    fetch(req).then(res => {
      clearTimeout(t);
      if (res && res.ok){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(key, cp)); }
      if (!over){ over = true; done(res); }
    }, () => {
      clearTimeout(t);
      fromCache().then(m => { if (!over){ over = true; done(m || Response.error()); } });
    });
  });
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === self.location.origin){
    if (u.pathname.includes('/__/')) return; // địa chỉ riêng của Firebase
    if (r.mode === 'navigate'){ e.respondWith(netFirst(r, PAGE())); return; }
    const f = u.pathname.slice(new URL(PAGE()).pathname.length);
    if (OWN.includes(f)) e.respondWith(netFirst(r, new URL(f, PAGE()).href));
    return;
  }
  if (LIBS.includes(r.url)){ // thư viện có số phiên bản trong địa chỉ: dùng bản đã lưu, chưa có thì tải
    e.respondWith(caches.match(r.url, {ignoreVary: true}).then(m => m || fetch(r).then(res => {
      if (res && (res.ok || res.type === 'opaque')){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(r.url, cp)); }
      return res;
    })));
  }
});
