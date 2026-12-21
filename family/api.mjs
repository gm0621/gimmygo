// Supabase publishable key. Parent operations also require the signed-in user's access token.
export const project='https://eahzxmrtifkamcgeavpf.supabase.co';
const apikey='sb_publishable_S_0f7_zjuONNM1xt709hpA_mOpOddkU';
let client;
export async function auth(){
  if(!client)client=import('./auth-vendor.mjs?v=25').then(({AuthClient})=>new AuthClient({
    url:project+'/auth/v1',headers:{apikey},storageKey:'gimmygo.parent.v1',
    storage:sessionStorage,persistSession:true,detectSessionInUrl:false,autoRefreshToken:true
  }));
  return client;
}
export async function rpc(role,action,payload={},token){
  const body=JSON.stringify({action,payload});
  const headers={apikey,'Content-Type':'application/json'};
  if(token)headers.Authorization='Bearer '+token;
  const res=await fetch(project+'/rest/v1/rpc/gimmy_'+role,{
    method:'POST',headers,body,cache:'no-store',referrerPolicy:'no-referrer',
    keepalive:body.length<14500,signal:AbortSignal.timeout(16000)
  });
  const data=await res.json();
  if(!res.ok)throw Error(data.message||'sync_error');
  return data;
}
export async function parent(action,payload={}){
  const {data:{session}}=await (await auth()).getSession();
  if(!session)throw Error('login_required');
  return rpc('parent',action,payload,session.access_token);
}
export function problem(error){
  const reason=error?.message||'';
  if(/invalid_code/.test(reason))return '這組配對碼無效、已使用或已過期，請家長重新產生。';
  if(/profile_limit/.test(reason))return '一個家庭最多可建立 8 個孩子檔案。';
  if(/device_limit/.test(reason))return '這位孩子已連接 12 台裝置，請先解除舊裝置。';
  if(/already registered|already exists/i.test(reason))return '這個帳號已註冊，請直接登入。';
  if(/invalid login|invalid credentials/i.test(reason))return '電子郵件或密碼不正確，請再確認。';
  if(/rate limit|too many/i.test(reason))return '試得太快了，請稍候再試。';
  if(/password/i.test(reason))return '請使用至少 10 個字元的密碼，避免常見密碼。';
  if(/login_required|not_allowed|JWT|refresh.token/i.test(reason))return '請重新登入家長帳號，確認孩子檔案仍可使用。';
  if(/device_expired/.test(reason))return '裝置已解除配對或到期，請重新配對。';
  if(/quota|storage/i.test(reason))return '請確認瀏覽器允許儲存，且還有可用空間。';
  if(/invalid_size|invalid_entry|invalid_patch/.test(reason))return '有一筆紀錄無法同步，請保留這台裝置的紀錄。';
  return '連線未成功，請檢查網路後再試。';
}
