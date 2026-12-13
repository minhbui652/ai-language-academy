let db;
export async function openStore(){db=await new Promise((resolve,reject)=>{const req=indexedDB.open('language-academy-poc-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('kv');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});return db;}
export function readState(){return new Promise((resolve,reject)=>{const req=db.transaction('kv','readonly').objectStore('kv').get('state');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
export function writeState(s){return new Promise((resolve,reject)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').put(structuredClone(s),'state');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Aborted'));});}

// A device transfer and its local recovery point must commit together.
export function replaceFromDevice(previous, incoming) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', 'readwrite');
    const store = tx.objectStore('kv');
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error || Error('Progress changed in another tab'));
    const read = store.get('state');
    read.onsuccess = () => {
      if (read.result && JSON.stringify(read.result) !== JSON.stringify(previous)) {
        tx.abort();
        return;
      }
      store.put(previous, 'before-device-transfer');
      store.put(incoming, 'state');
    };
  });
}

export function readRecovery() {
  return new Promise((resolve, reject) => {
    const req = db.transaction('kv').objectStore('kv').get('before-device-transfer');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
