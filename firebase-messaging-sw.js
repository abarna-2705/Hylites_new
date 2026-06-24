// firebase-messaging-sw.js  (now at root)
importScripts('/hylites-new/assets/lib/firebase/firebase-app-compat.js');
importScripts('/hylites-new/assets/lib/firebase/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyBZBVb_unKH6IaGENkwttXolEoflXpgZuA",
    authDomain: "hylitesnotification.firebaseapp.com",
    projectId: "hylitesnotification",
    storageBucket: "hylitesnotification.firebasestorage.app",
    messagingSenderId: "687308120969",
    appId: "1:687308120969:web:6ee4c658711fc3ac79f758"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log('Background message:', payload);
    self.registration.showNotification(
        payload.notification.title, {
            body: payload.notification.body,
            icon: '/hylites-new/assets/img/ninja-hylite-logo.png'
        }
    );
});