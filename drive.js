// One private appDataFolder file per browser. Concurrent devices never PATCH
// each other's files. A version vector distinguishes descendants from forks.
const scope = 'https://www.googleapis.com/auth/drive.appdata';
const api = 'https://www.googleapis.com/drive/v3';
const upload = 'https://www.googleapis.com/upload/drive/v3/files';
const name = 'academy-progress-v1.json';
const clientKey = 'academy.drive.client';
const idPattern = /^[a-zA-Z0-9_-]{1,160}$/;
const validClient = value => /^\d+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(value);

export function dominates(a,b) {
  return Object.entries(b).every(([key,n]) => (a[key] ?? 0) >= n);
}

export function mergeClocks(files) {
  const out = Object.create(null);
  for (const {clock} of files) {
    for (const [key,n] of Object.entries(clock)) out[key] = Math.max(out[key] || 0,n);
  }
  return out;
}

export function heads(files) {
  return files.filter(a => !files.some(b => dominates(b.clock,a.clock) && !dominates(a.clock,b.clock)));
}

async function hash(state) {
  const data = new TextEncoder().encode(JSON.stringify(state));
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
    b => b.toString(16).padStart(2,'0')).join('');
}

export function setupDrive({snapshot,validate,apply,empty,available,status,describe}) {
  let token, expires, timer, running = false, queued = false, client, account;
  let generation = 0;
  const savedClient = () => {
    try { return localStorage.getItem(clientKey) || ''; } catch { return ''; }
  };
  const connected = () => Boolean(token && expires > Date.now());
  const disconnect = () => {
    generation++;
    token = account = null;
    clearTimeout(timer);
    status('Đã ngắt kết nối. Dữ liệu trên Drive vẫn được giữ.');
  };

  async function prepare(value) {
    if (!validClient(value)) throw Error('Cần OAuth Client ID loại Web application.');
    localStorage.setItem(clientKey,value);
    if (!window.google?.accounts?.oauth2) {
      await new Promise((resolve,reject) => {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.onload = resolve;
        script.onerror = () => reject(Error('Không tải được đăng nhập Google. Kiểm tra mạng.'));
        document.head.append(script);
      });
    }
    status('Đã sẵn sàng. Chọn Kết nối Google Drive.');
  }

  function connect() {
    client = savedClient();
    if (!validClient(client) || !window.google?.accounts?.oauth2) throw Error('Hãy lưu Client ID trước.');
    if (connected()) return;
    const session = ++generation;
    const fail = () => { if (session === generation) status('Chưa kết nối. Hãy kiểm tra quyền Google Drive.'); };
    window.google.accounts.oauth2.initTokenClient({
      client_id:client,scope,include_granted_scopes:false,
      callback: response => {
        if (session !== generation) return;
        if (response.error || !response.access_token) return fail();
        token = response.access_token;
        expires = Date.now() + (Number(response.expires_in)-30)*1000;
        account = null;
        schedule(0);
      },
      error_callback:fail
    }).requestAccessToken({prompt:'select_account'});
  }

  async function request(url,options,session) {
    if (session !== generation || !connected()) throw Error('Đăng nhập lại để tiếp tục đồng bộ.');
    const response = await fetch(url,{...options,cache:'no-store',redirect:'error',
      headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(20000)});
    if (session !== generation) throw Error('Đã ngắt kết nối.');
    if (response.status === 401) {
      token = null;
      throw Error('Phiên Google đã hết hạn. Hãy kết nối lại.');
    }
    if (!response.ok) throw Error('Drive trả lỗi '+response.status+'. Kiểm tra quyền và Google Drive API.');
    return response.json();
  }

  async function list(session) {
    const query = new URLSearchParams({spaces:'appDataFolder',q:"trashed = false and name = '"+name+"'",
      fields:'nextPageToken,files(id)',pageSize:'100'});
    const files = [];
    do {
      const page = await request(api+'/files?'+query,{},session);
      for (const {id} of page.files) {
        if (!idPattern.test(id)) throw Error('ID tệp không hợp lệ.');
        const item = await request(api+'/files/'+id+'?alt=media',{},session);
        const entries = Object.entries(item.clock ?? {});
        if (item.format !== 1 || !/^d-[a-f0-9-]{36}$/.test(item.device) ||
            !Object.hasOwn(item.clock,item.device) || entries.some(([key,n]) =>
              !/^d-[a-f0-9-]{36}$/.test(key) || !Number.isSafeInteger(n) || n<1)) {
          throw Error('Bản Drive không tương thích. Đã giữ dữ liệu trên máy.');
        }
        const state = validate(item.backup);
        files.push({id,device:item.device,clock:item.clock,state,digest:await hash(state)});
      }
      if (!page.nextPageToken) break;
      query.set('pageToken',page.nextPageToken);
    } while (true);
    return files;
  }

  async function save(files,device,backup,session) {
    const clock = mergeClocks(files);
    clock[device] = (clock[device] || 0)+1;
    const contents = JSON.stringify({format:1,device,clock,backup});
    const own = files.find(f => f.device === device);
    if (own) {
      await request(upload+'/'+own.id+'?uploadType=media',
        {method:'PATCH',body:new Blob([contents],{type:'application/json'})},session);
    } else {
      const boundary = crypto.randomUUID();
      const parts = [{name,parents:['appDataFolder'],mimeType:'application/json'},JSON.parse(contents)];
      const body = parts.map(p => '--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+
        JSON.stringify(p)+'\r\n').join('')+'--'+boundary+'--\r\n';
      await request(upload+'?uploadType=multipart',{method:'POST',
        body:new Blob([body],{type:'multipart/related; boundary='+boundary})},session);
    }
  }

  async function sync(session,manual) {
    if (!account) {
      const info = await request(api+'/about?fields=user(permissionId,emailAddress)',{},session);
      if (!info.user?.permissionId) throw Error('Không xác định được tài khoản Drive.');
      if (!confirm('Đồng bộ tiến độ, gồm câu trả lời, vào vùng dữ liệu riêng của ứng dụng trên Drive '+
        (info.user.emailAddress || '')+'?')) return disconnect();
      account = info.user.permissionId;
    }
    const key = 'academy.drive.'+client+'.'+account;
    const device = localStorage.getItem(key+'.device') || 'd-'+crypto.randomUUID();
    localStorage.setItem(key+'.device',device);
    const base = localStorage.getItem(key+'.base');
    const files = await list(session);
    if (session !== generation) return;
    const latest = heads(files);
    if (session !== generation) return;
    if (!available()) { queued = true; return; }
    const local = structuredClone(snapshot());
    const digest = await hash(local.state);
    if (session !== generation) return;
    if (!available() || queued) { queued = true; return; }
    const remote = latest[0];
    let chosen = local;
    const fork = latest.some(f => f.digest !== remote.digest);
    if (fork || (remote && remote.digest !== digest && remote.digest !== base &&
        digest !== base && !empty(local.state))) {
      if (!manual) {
        status('Có tiến độ khác nhau. Vào Tiến độ → Đồng bộ ngay để chọn bản giữ lại.');
        return;
      }
      const lines = ['0 · Máy này · '+describe(local.state),
        ...latest.map((f,i) => (i+1)+' · Drive · '+describe(f.state))];
      const answer = prompt('Hai máy đã học riêng. Chọn số bản cần giữ cho cả hai máy. Không tự gộp. Hủy để sao lưu trước.\n'+lines.join('\n'));
      if (answer === null || !/^\d+$/.test(answer) || +answer > latest.length) {
        status('Tạm dừng vì xung đột. Chưa thay đổi tiến độ.');
        return;
      }
      if (+answer) chosen = {...local,state:latest[+answer-1].state};
    } else if (remote && remote.digest !== digest && (remote.digest !== base || empty(local.state))) {
      chosen = {...local,state:remote.state};
    }
    if (chosen !== local) {
      if (!await apply(chosen.state)) {
        status('Có bản mới. Gửi câu đang nhập hoặc về trang học rồi đồng bộ lại.');
        return;
      }
    }
    const finalDigest = await hash(chosen.state);
    if (fork || !remote || finalDigest !== remote.digest) {
      if (session !== generation || queued) return;
      await save(files,device,chosen,session);
    }
    if (session !== generation) return;
    localStorage.setItem(key+'.base',finalDigest);
    status(queued ? 'Đang chờ Drive…' : 'Đã đồng bộ Drive · '+new Date().toLocaleTimeString('vi-VN'));
  }

  async function run(manual) {
    if (!connected()) return status('Cần kết nối lại Google Drive.');
    if (!available() && !running) {
      status('Chưa thể đồng bộ. Kiểm tra bộ nhớ trên máy hoặc thử lại.');
      schedule(3000);
      return;
    }
    if (running) { queued = true; schedule(1000); return; }
    const session = generation;
    running = true;
    queued = false;
    status('Đang đồng bộ Drive…');
    try {
      if (navigator.locks) {
        await navigator.locks.request('academy-drive-sync',async () => {
          if (session === generation) await sync(session,manual);
        });
      } else await sync(session,manual);
    } catch (error) {
      if (session === generation) status('Chưa đồng bộ. '+(error instanceof TypeError ?
        'Kiểm tra mạng. Tiến độ vẫn lưu trên máy.' : error.message));
    } finally {
      running = false;
      if (token) schedule(queued ? 500 : 60000);
    }
  }

  function schedule(delay) {
    clearTimeout(timer);
    timer = setTimeout(() => run(false),delay);
  }
  function changed() {
    if (token) {
      queued = true;
      status('Đã lưu trên máy · Đang chờ Drive');
      schedule(400);
    }
  }
  window.addEventListener('online',() => { if (token) schedule(0); });
  document.addEventListener('visibilitychange',() => {
    if (token && (!document.hidden || queued)) schedule(0);
  });
  return {savedClient,connected,prepare,connect,disconnect,changed,now:() => run(true)};
}
