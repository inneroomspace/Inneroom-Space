// حارس صفحة تنظيم الوقت: ضيف السطر ده جوه <head> في help.html:
// <script type="module" src="time-guard.js"></script>
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { initializeAuth, getAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBhm64TexGXq5vTTKIAFI76G55pufebyMY",
    authDomain: "inneroom.firebaseapp.com",
    projectId: "inneroom",
    storageBucket: "inneroom.firebasestorage.app",
    messagingSenderId: "326108755915",
    appId: "1:326108755915:web:5d42c213643b36fc18284e"
};
const APP_ID = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const GATE = 'time-access';

document.documentElement.style.visibility = 'hidden';   // إخفاء الصفحة لحد ما نتأكد
const deny = () => location.replace(GATE);

try {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    const auth = (() => { try { return initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] }); } catch (e) { return getAuth(app); } })(), db = getFirestore(app);
    onAuthStateChanged(auth, async (user) => {
        if (!user || user.isAnonymous) return deny();
        try {
            const snap = await getDocs(query(collection(db, 'artifacts', APP_ID, 'timeCodes'), where('uid', '==', user.uid)));
            const now = Date.now();
            const ok = snap.docs.some(d => { const c = d.data(); return c.redeemedAt && now >= c.startAt.seconds * 1000 && now <= c.endAt.seconds * 1000; });
            if (ok) document.documentElement.style.visibility = 'visible'; else deny();
        } catch (e) { deny(); }
    });
} catch (e) { deny(); }
