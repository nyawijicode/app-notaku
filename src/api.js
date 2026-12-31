const API = import.meta.env.VITE_API_URL;
async function call(action, payload={}) {
  if (!API) throw new Error('VITE_API_URL belum diatur. Lihat README.');
  const res = await fetch(API, {method:'POST', body:JSON.stringify({action,...payload})});
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'Permintaan gagal');
  return data.data;
}
export const api = {
 login:(username,password)=>call('login',{username,password}),
 updateProfile:(token,profile)=>call('updateProfile',{token,profile}),
 list:token=>call('listInvoices',{token}),
 save:(token,invoice)=>call('saveInvoice',{token,invoice}),
 remove:(token,invoiceId)=>call('deleteInvoice',{token,invoiceId}),
 backup:token=>call('backup',{token}),
 restore:(token,backup)=>call('restore',{token,backup}),
 adminUsers:token=>call('adminUsers',{token}),
 adminCreateUser:(token,user)=>call('adminCreateUser',{token,user}),
 adminUpdateUser:(token,user)=>call('adminUpdateUser',{token,user}),
 adminDeleteUser:(token,username)=>call('adminDeleteUser',{token,username}),
 adminBackup:token=>call('adminBackup',{token})
};
