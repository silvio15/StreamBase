
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB5SX3-8zO-UJShoYeaHtlJ-RyF3vv00lc",
  authDomain: "projekti-2e6c4.firebaseapp.com",
  databaseURL: "https://projekti-2e6c4.firebaseio.com",
  projectId: "projekti-2e6c4",
  storageBucket: "projekti-2e6c4.appspot.com",
  messagingSenderId: "1001718920345",
  appId: "1:1001718920345:web:d968e1dbb8356f66253408",
  measurementId: "G-0KNF4VE9DC"
};

firebase.initializeApp(firebaseConfig);
firebase.analytics();

var oDb = firebase.database();
var oDbAutomobil= oDb.ref("Automobil");
var oDbKorisnik= oDb.ref("Korisnik");
var oDbDjelatnik= oDb.ref("Djelatnici");

var oDbZapis= oDb.ref("Zapisi");




