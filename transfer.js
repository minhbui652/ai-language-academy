// The fragment stays in the browser. Only ciphertext goes into the link.
const utf8 = new TextEncoder();
const maxBytes = 4 * 1024 * 1024;

async function transform(bytes, stream) {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const {value, done} = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel();
      throw Error('Dữ liệu vượt quá giới hạn 4 MB.');
    }
    chunks.push(value);
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

async function derive(password, salt) {
  const secret = password.normalize('NFC').trim();
  if (secret.length < 12) throw Error('Dùng cụm mật khẩu riêng từ 12 ký tự.');
  const material = await crypto.subtle.importKey('raw', utf8.encode(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},
    material, {name:'AES-GCM',length:256}, false, ['encrypt','decrypt']);
}

export async function seal(backup, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(password, salt);
  const bytes = utf8.encode(JSON.stringify(backup));
  if (bytes.length > maxBytes) throw Error('Dữ liệu vượt quá giới hạn 4 MB.');
  const packed = await transform(bytes, new CompressionStream('gzip'));
  const encrypted = await crypto.subtle.encrypt({name:'AES-GCM',iv},key,packed);
  const payload = new Uint8Array(await new Blob([salt,iv,encrypted]).arrayBuffer());
  let binary = '';
  for (const byte of payload) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '');
}

export async function unseal(payload, password) {
  if (payload.length > 6000000 || !/^[A-Za-z0-9_-]+$/.test(payload)) throw Error('Liên kết không hợp lệ.');
  const bytes = Uint8Array.from(atob(payload.replaceAll('-','+').replaceAll('_','/')), c => c.charCodeAt(0));
  const key = await derive(password, bytes.slice(0,16));
  const packed = await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},key,bytes.slice(28));
  return JSON.parse(new TextDecoder().decode(await transform(packed,new DecompressionStream('gzip'))));
}
