import { initializeApp } from "/hylites-new/assets/lib/firebase/firebase-app.js";
import { getMessaging, getToken, onMessage } from "/hylites-new/assets/lib/firebase/firebase-messaging.js";

const firebaseConfig = {
    apiKey: "AIzaSyBZBVb_unKH6IaGENkwttXolEoflXpgZuA",
    authDomain: "hylitesnotification.firebaseapp.com",
    projectId: "hylitesnotification",
    storageBucket: "hylitesnotification.firebasestorage.app",
    messagingSenderId: "687308120969",
    appId: "1:687308120969:web:6ee4c658711fc3ac79f758",
    measurementId: "G-W09EY4DGD3"
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

// ✅ Helper — waits until SW is fully activated
function waitForSWActivation(registration) {
    return new Promise((resolve, reject) => {

        // Already active — no waiting needed
        if (registration.active) {
            resolve(registration);
            return;
        }

        // Still installing or waiting
        const sw = registration.installing || registration.waiting;
        if (!sw) {
            reject(new Error('No service worker found'));
            return;
        }

        sw.addEventListener('statechange', (e) => {
            if (e.target.state === 'activated') {
                resolve(registration);
            } else if (e.target.state === 'redundant') {
                reject(new Error('SW became redundant'));
            }
        });
    });
}

export async function requestFirebaseNotificationPermission() {
    try {
        console.log('Requesting notification permission...');
        const permission = await Notification.requestPermission();

        if (permission !== 'granted') {
            console.log('Permission denied.');
            return null;
        }

        console.log('Permission granted.');

        // ✅ Register SW and wait for it to be fully active
        let swRegistration = null;
        if ('serviceWorker' in navigator) {
            try {
                // Check if already registered first
                const existingReg = await navigator.serviceWorker.getRegistration('/');
                
                if (existingReg) {
                    // Already registered — just wait for active
                    swRegistration = existingReg;
                    console.log('SW already registered:', swRegistration);
                } else {
                    // Register fresh
                    swRegistration = await navigator.serviceWorker.register(
                        '/firebase-messaging-sw.js',
                        { scope: '/' }
                    );
                    console.log('SW registered fresh:', swRegistration);
                }

                // ✅ Wait until fully active
                swRegistration = await waitForSWActivation(swRegistration);
                console.log('SW is now active ✅');

            } catch (swErr) {
                console.error('SW registration failed:', swErr);
                return null;
            }
        }

        // ✅ Now safe to call getToken — SW is active
        const currentToken = await getToken(messaging, {
            vapidKey: 'BI3Kcdtje3T46wj8YXHdtI_H0uBYCcegy81AVozIS3Jykl3xQz5AAm-EWvopjcrj7vUXR6CbTFNHdp20bpAGKss',
            serviceWorkerRegistration: swRegistration
        });

        if (currentToken) {
            console.log('FCM Token:', currentToken);
            await saveTokenToServer(currentToken);
            return currentToken;
        } else {
            console.log('No token — check VAPID key or browser support.');
            return null;
        }

    } catch (err) {
        console.error('Firebase Error:', err);
        return null;
    }
}

// Handle foreground messages
onMessage(messaging, (payload) => {
    console.log('Foreground message received:', payload);
    if (payload.notification) {
        showFCMPopup(payload.notification.title, payload.notification.body);
    }
});

function showFCMPopup(title, body) {
    const existing = document.getElementById('fcm-popup');
    if (existing) existing.remove();

    const popup = document.createElement('div');
    popup.id = 'fcm-popup';
    popup.style.cssText = `
        position: fixed; top: 16px; left: 50%;
        transform: translateX(-50%);
        width: 90%; max-width: 380px; background: #fff;
        border-radius: 14px; box-shadow: 0 6px 24px rgba(0,0,0,0.15);
        z-index: 9999; padding: 14px 16px;
        display: flex; align-items: center; gap: 12px;
        font-family: Poppins, sans-serif;
    `;
    popup.innerHTML = `
        <img src="/hylites-new/assets/img/ninja-hylite-logo.png"
             style="width:40px;height:40px;border-radius:10px;object-fit:cover;">
        <div style="flex:1;">
            <strong style="font-size:0.88rem;color:#1a1a2e;display:block;">${title}</strong>
            <span style="font-size:0.80rem;color:#666;">${body}</span>
        </div>
        <button onclick="document.getElementById('fcm-popup').remove()"
                style="background:none;border:none;color:#aaa;font-size:1.2rem;cursor:pointer;">
            &times;
        </button>
    `;
    document.body.appendChild(popup);
    setTimeout(() => popup?.remove(), 5000);
}

async function saveTokenToServer(token) {
    try {
        const res = await fetch('/hylites-new/api/save_fcm_token.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token })
        });
        const data = await res.json();
        console.log('Token saved:', data);
    } catch (e) {
        console.error('Error saving token:', e);
    }
}