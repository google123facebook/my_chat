import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDjzvAYenCyzGXeOUQzGy2Z54VUMLOKMPQ",
  authDomain: "my-chat-87c7a.firebaseapp.com",
  databaseURL: "https://my-chat-87c7a-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "my-chat-87c7a",
  storageBucket: "my-chat-87c7a.firebasestorage.app",
  messagingSenderId: "527663249598",
  appId: "1:527663249598:web:6c6ce3014edcb442cf46ef",
  measurementId: "G-L4RNER8KGP"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

export default database;
