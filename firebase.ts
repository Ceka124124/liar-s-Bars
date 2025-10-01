import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/database';

const firebaseConfig = {
  apiKey: "AIzaSyCTPTwYIuDBmROnBu30dzqoDYvb0pTcXuU",
  authDomain: "chat-9f75c.firebaseapp.com",
  databaseURL: "https://chat-9f75c-default-rtdb.firebaseio.com",
  projectId: "chat-9f75c",
  storageBucket: "chat-9f75c.firebasestorage.app",
  messagingSenderId: "963858978848",
  appId: "1:963858978848:web:4cd96f9ede9bf233df0445"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export const auth = firebase.auth();
export const db = firebase.database();
