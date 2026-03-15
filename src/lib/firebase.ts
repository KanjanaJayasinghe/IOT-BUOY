import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? 'AIzaSyB4FmEp2Rjd6BysFXhA9Og9f5zI-GukDkA',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? 'iot-buoy.firebaseapp.com',
  databaseURL:
    import.meta.env.VITE_FIREBASE_DATABASE_URL ??
    'https://iot-buoy-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? 'iot-buoy',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? 'iot-buoy.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '717494781038',
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '1:717494781038:web:c00ec5a0bb07a30d24127f',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ?? 'G-06Z580S217',
}

export const firebaseApp = initializeApp(firebaseConfig)
export const realtimeDb = firebaseApp ? getDatabase(firebaseApp) : null
export const isFirebaseConfigured = true
