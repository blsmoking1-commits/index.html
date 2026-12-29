// ==================== BLACK HORSE — Background Push Service Worker ====================
// ارفع هذا الملف في نفس مجلد index.html على رابط HTTPS
// وظيفته: إظهار إشعارات العروض والرسائل حتى والموقع أو الأبلكيشن مقفول تماماً (مثل فيسبوك)

importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyARUfzp3O79n5pOONzY13pHcV6uoaMXd9s",
    authDomain: "blach-horse.firebaseapp.com",
    databaseURL: "https://blach-horse-default-rtdb.firebaseio.com",
    projectId: "blach-horse",
    storageBucket: "blach-horse.firebasestorage.app",
    messagingSenderId: "419821792502",
    appId: "1:419821792502:web:827acdd252b26c454090d7"
});

const messaging = firebase.messaging();

// استقبال الإشعار عندما يكون الموقع أو التطبيق مغلقاً أو في الخلفية
messaging.onBackgroundMessage(function(payload) {
    const data = payload.data || {};
    const notif = payload.notification || {};
    const title = notif.title || data.title || 'شركة بلاك هورس';
    const options = {
        body: notif.body || data.body || 'لديك إشعار جديد',
        dir: 'rtl',
        lang: 'ar',
        vibrate: [150, 75, 150],
        renotify: true,
        tag: data.tag || 'bh-push-' + Date.now(),
        data: {
            url: data.url || data.actionUrl || './'
        }
    };
    if (notif.image || data.imageUrl) {
        options.image = notif.image || data.imageUrl;
    }
    if (data.actionLabel) {
        options.actions = [{ action: 'open', title: data.actionLabel }];
    }
    return self.registration.showNotification(title, options);
});

// عند ضغط العميل على الإشعار وهو مقفول يفتح الموقع أو رابط العرض
self.addEventListener('notificationclick', function(event) {
    event.notification.close();
    const targetUrl = (event.notification.data && event.notification.data.url) ? event.notification.data.url : './';
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
            for (let i = 0; i < clientList.length; i++) {
                const c = clientList[i];
                if ('focus' in c) {
                    if (targetUrl && targetUrl !== './' && 'navigate' in c) c.navigate(targetUrl);
                    return c.focus();
                }
            }
            if (clients.openWindow) return clients.openWindow(targetUrl);
        })
    );
});
