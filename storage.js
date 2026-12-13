let db;
export async function openStore(){db=await new Promise((resolve,reject)=>{const req=indexedDB.open('language-academy-poc-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('kv');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});return db;}
export function readState(){return new Promise((resolve,reject)=>{const req=db.transaction('kv','readonly').objectStore('kv').get('state');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
export function writeState(s){return new Promise((resolve,reject)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').put(structuredClone(s),'state');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Aborted'));});}
