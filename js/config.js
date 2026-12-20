/* Kaarttafel: instellingen die het menu en de spellen delen. */
/* Ranglijst: link naar de Firebase Realtime Database (alleen lezen en toevoegen, zie firebase-regels.json). */
window.KT_DB=(()=>{try{return localStorage.getItem('kt-db')}catch(e){}})()||'https://kaarten-52fca-default-rtdb.europe-west1.firebasedatabase.app';
