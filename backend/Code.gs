/**
 * NotaFlow Apps Script API
 * Spreadsheet tabs: Users, Invoices, InvoiceItems, Settings.
 * Deploy as Web App (execute as owner). Keep spreadsheet private.
 */
const TAB = {USERS:'Users', INVOICES:'Invoices', ITEMS:'InvoiceItems', SETTINGS:'Settings'};
const SPREADSHEET_ID = ''; // Opsional: isi ID Spreadsheet jika Apps Script dibuat standalone (bukan via Extensions -> Apps Script).
const SESSION_TTL = 21600;
const RETENTION_DAYS = 30;

function doPost(e) {
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const result = dispatch_(req);
    return json_({ok:true,data:result});
  } catch (err) {
    return json_({ok:false,error:String(err.message || err)});
  }
}
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function ss_(){
 const id = SPREADSHEET_ID || PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID') || '';
 const ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
 if(!ss) throw new Error('Spreadsheet tidak ditemukan. Buka dari Extensions -> Apps Script di Google Sheets, atau isi SPREADSHEET_ID.');
 return ss;
}
function sheet_(name){ const s=ss_().getSheetByName(name); if(!s) throw new Error('Sheet '+name+' belum tersedia. Jalankan setup().'); return s; }
function rows_(name){ const v=sheet_(name).getDataRange().getValues(); return v.length<2?[]:v.slice(1); }
function headers_(name){return sheet_(name).getRange(1,1,1,sheet_(name).getLastColumn()).getValues()[0];}
function objects_(name){const h=headers_(name);return rows_(name).map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]])));}
function appendObject_(name,obj){const h=headers_(name);sheet_(name).appendRow(h.map(k=>obj[k]===undefined?'':obj[k]));}
function replaceRows_(name, objects){const s=sheet_(name);const h=headers_(name);if(s.getLastRow()>1)s.getRange(2,1,s.getLastRow()-1,h.length).clearContent();if(objects.length)s.getRange(2,1,objects.length,h.length).setValues(objects.map(o=>h.map(k=>o[k]===undefined?'':o[k])));}
function dispatch_(r){
 switch(r.action){
  case 'login':return login_(r.username,r.password);
  case 'updateProfile':return updateProfile_(auth_(r.token),r.profile);
  case 'listInvoices':return listInvoices_(auth_(r.token));
  case 'saveInvoice':return saveInvoice_(auth_(r.token),r.invoice);
  case 'deleteInvoice':return deleteInvoice_(auth_(r.token),r.invoiceId);
  case 'backup':return backup_(auth_(r.token));
  case 'restore':return restore_(auth_(r.token),r.backup);
  case 'adminUsers':return adminUsers_(auth_(r.token));
  case 'adminCreateUser':return adminCreateUser_(auth_(r.token),r.user);
  case 'adminUpdateUser':return adminUpdateUser_(auth_(r.token),r.user);
  case 'adminDeleteUser':return adminDeleteUser_(auth_(r.token),r.username);
  case 'adminBackup':return adminBackup_(auth_(r.token));
  default:throw new Error('Aksi tidak dikenal.');
 }
}
function ensureColumns_(tabName,cols){
 const s=sheet_(tabName), h=headers_(tabName);
 cols.forEach(col=>{
  if(!h.includes(col)){
   const nextCol=s.getLastColumn()+1;
   s.getRange(1,nextCol).setValue(col).setFontWeight('bold').setBackground('#142a31').setFontColor('#8ce1c2');
   h.push(col);
  }
 });
}
function login_(username,password){
 username=String(username||'').trim();password=String(password||'');
 if(!username||!password)throw new Error('Username dan password wajib diisi.');
 const u=objects_(TAB.USERS).find(x=>String(x.username).toLowerCase()===username.toLowerCase()&&String(x.active).toLowerCase()!=='false');
 if(!u||!verifyPassword_(password,String(u.password_hash)))throw new Error('Username atau password salah.');
 const token=Utilities.getUuid()+Utilities.getUuid();CacheService.getScriptCache().put('nf:'+token,JSON.stringify({username:u.username,role:u.role,name:u.name||u.username}),SESSION_TTL);
 return {token,username:u.username,role:u.role,name:u.name||u.username,defaultBusinessName:String(u.default_business_name||''),defaultBusinessAddress:String(u.default_business_address||''),defaultBusinessPhone:String(u.default_business_phone||''),defaultBusinessLogo:String(u.default_business_logo||''),defaultTemplate:String(u.default_template||'navy-corporate')};
}
function updateProfile_(u,payload){
 if(!payload)throw new Error('Data profil wajib diisi.');
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{
  ensureColumns_(TAB.USERS,['default_business_name','default_business_address','default_business_phone','default_business_logo','default_template']);
  const users=objects_(TAB.USERS);
  const idx=users.findIndex(x=>String(x.username).toLowerCase()===String(u.username).toLowerCase());
  if(idx<0)throw new Error('Akun tidak ditemukan.');
  const existing=users[idx];
  const name=payload.name!==undefined?(String(payload.name).trim()||existing.username):(existing.name||existing.username);
  const defaultBusinessName=String(payload.defaultBusinessName!==undefined?payload.defaultBusinessName:(existing.default_business_name||'')).trim();
  const defaultBusinessAddress=String(payload.defaultBusinessAddress!==undefined?payload.defaultBusinessAddress:(existing.default_business_address||'')).trim();
  const defaultBusinessPhone=String(payload.defaultBusinessPhone!==undefined?payload.defaultBusinessPhone:(existing.default_business_phone||'')).trim();
  const defaultBusinessLogo=String(payload.defaultBusinessLogo!==undefined?payload.defaultBusinessLogo:(existing.default_business_logo||'')).trim();
  if(defaultBusinessLogo.length>45000)throw new Error('Ukuran logo terlalu besar. Gunakan gambar yang lebih kecil.');
  const defaultTemplate=String(payload.defaultTemplate!==undefined?payload.defaultTemplate:(existing.default_template||'navy-corporate')).trim()||'navy-corporate';
  users[idx]={...existing,name,default_business_name:defaultBusinessName,default_business_address:defaultBusinessAddress,default_business_phone:defaultBusinessPhone,default_business_logo:defaultBusinessLogo,default_template:defaultTemplate};
  replaceRows_(TAB.USERS,users);
  return {username:existing.username,role:existing.role,name,defaultBusinessName,defaultBusinessAddress,defaultBusinessPhone,defaultBusinessLogo,defaultTemplate};
 }finally{lock.releaseLock();}
}
function auth_(token){if(!token)throw new Error('Sesi tidak valid. Silakan masuk kembali.');const raw=CacheService.getScriptCache().get('nf:'+token);if(!raw)throw new Error('Sesi berakhir. Silakan masuk kembali.');return JSON.parse(raw);}
function isAdmin_(u){return String((u&&u.role)||'').toLowerCase()==='admin';}
function requireAdmin_(u){if(!isAdmin_(u))throw new Error('Akses admin diperlukan.');}
function listInvoices_(u){
 const all=invoiceObjects_();
 return all.filter(x=>isAdmin_(u)||x.owner===u.username).map(cleanInvoice_).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
}
function invoiceObjects_(){
 const inv=objects_(TAB.INVOICES), items=objects_(TAB.ITEMS);
 return inv.map(x=>({...x,items:items.filter(i=>i.invoiceId===x.invoiceId).map(i=>({name:i.name,qty:Number(i.qty),price:Number(i.price)}))}));
}
function formatDateYmd_(v){
 if(!v)return '';
 if(v instanceof Date&&!isNaN(v.getTime()))return Utilities.formatDate(v,Session.getScriptTimeZone()||'Asia/Jakarta','yyyy-MM-dd');
 const s=String(v).trim();
 if(/^\d{4}-\d{2}-\d{2}/.test(s))return s.slice(0,10);
 const d=new Date(s);
 return isNaN(d.getTime())?s:Utilities.formatDate(d,Session.getScriptTimeZone()||'Asia/Jakarta','yyyy-MM-dd');
}
function formatIso_(v){
 if(!v)return '';
 if(v instanceof Date&&!isNaN(v.getTime()))return v.toISOString();
 return String(v);
}
function cleanInvoice_(x){return {invoiceId:String(x.invoiceId),owner:String(x.owner),businessName:String(x.businessName),businessAddress:String(x.businessAddress),businessPhone:String(x.businessPhone||''),businessLogo:String(x.businessLogo||''),customerName:String(x.customerName||''),customerAddress:String(x.customerAddress||''),customerPhone:String(x.customerPhone||''),invoiceDate:formatDateYmd_(x.invoiceDate),notes:String(x.notes||''),template:String(x.template||'navy-corporate'),createdAt:formatIso_(x.createdAt),updatedAt:formatIso_(x.updatedAt),items:x.items||[]};}
function saveInvoice_(u,inv){
 if(!inv||!inv.invoiceId)throw new Error('Nomor nota wajib diisi.');
 if(!String(inv.businessName||'').trim()||!String(inv.businessAddress||'').trim())throw new Error('Nama usaha dan alamat wajib diisi.');
 if(!Array.isArray(inv.items)||!inv.items.length)throw new Error('Minimal satu item diperlukan.');
 inv.items.forEach(i=>{if(!String(i.name||'').trim()||Number(i.qty)<=0||Number(i.price)<0)throw new Error('Item tidak valid.');});
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{
  ensureColumns_(TAB.INVOICES,['businessPhone','businessLogo','customerAddress','customerPhone','template']);
  const existing=objects_(TAB.INVOICES).find(x=>String(x.invoiceId)===String(inv.invoiceId));
  if(existing&&!isAdmin_(u)&&existing.owner!==u.username)throw new Error('Anda tidak memiliki nota ini.');
  const now=new Date().toISOString();
  const businessLogo=String(inv.businessLogo||'').trim();
  if(businessLogo.length>45000)throw new Error('Ukuran logo terlalu besar. Gunakan gambar yang lebih kecil.');
  const record={invoiceId:String(inv.invoiceId),owner:existing?existing.owner:u.username,businessName:String(inv.businessName),businessAddress:String(inv.businessAddress),businessPhone:String(inv.businessPhone||'').trim(),businessLogo,customerName:String(inv.customerName||''),customerAddress:String(inv.customerAddress||'').trim(),customerPhone:String(inv.customerPhone||'').trim(),invoiceDate:formatDateYmd_(inv.invoiceDate||''),notes:String(inv.notes||''),template:String(inv.template||(existing&&existing.template)||'navy-corporate'),createdAt:existing?formatIso_(existing.createdAt):now,updatedAt:now};
  const all=objects_(TAB.INVOICES);const idx=all.findIndex(x=>String(x.invoiceId)===record.invoiceId);
  if(idx>=0)all[idx]=record;else all.push(record);replaceRows_(TAB.INVOICES,all);
  const itemRows=objects_(TAB.ITEMS).filter(x=>String(x.invoiceId)!==record.invoiceId);
  inv.items.forEach((i,n)=>itemRows.push({invoiceId:record.invoiceId,lineNo:n+1,name:String(i.name),qty:Number(i.qty),price:Number(i.price)}));
  replaceRows_(TAB.ITEMS,itemRows);return cleanInvoice_({...record,items:inv.items});
 }finally{lock.releaseLock();}
}
function deleteInvoice_(u,id){
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{
  const inv=objects_(TAB.INVOICES).find(x=>String(x.invoiceId)===String(id));
  if(!inv)return {deleted:false};if(!isAdmin_(u)&&inv.owner!==u.username)throw new Error('Akses ditolak.');
  replaceRows_(TAB.INVOICES,objects_(TAB.INVOICES).filter(x=>String(x.invoiceId)!==String(id)));
  replaceRows_(TAB.ITEMS,objects_(TAB.ITEMS).filter(x=>String(x.invoiceId)!==String(id)));
  return {deleted:true};
 }finally{lock.releaseLock();}
}
function backup_(u){return {format:'NotaFlowBackup',version:1,exportedAt:new Date().toISOString(),owner:u.username,invoices:listInvoices_(u)};}
function adminBackup_(u){requireAdmin_(u);return {format:'NotaFlowBackup',version:1,exportedAt:new Date().toISOString(),scope:'all',invoices:invoiceObjects_().map(cleanInvoice_)};}
function adminUsers_(u){
 requireAdmin_(u);
 return objects_(TAB.USERS).map(x=>({
  username:String(x.username),
  name:String(x.name||x.username),
  role:String(x.role||'user').toLowerCase()==='admin'?'admin':'user',
  active:String(x.active).toLowerCase()!=='false'
 }));
}
function adminCreateUser_(u,payload){
 requireAdmin_(u);
 if(!payload)throw new Error('Data pengguna wajib diisi.');
 const username=String(payload.username||'').trim();
 const password=String(payload.password||'');
 const name=String(payload.name||username).trim();
 const role=String(payload.role||'user').toLowerCase()==='admin'?'admin':'user';
 const active=payload.active!==false&&String(payload.active).toLowerCase()!=='false';
 if(!username||!/^[a-zA-Z0-9._-]{3,40}$/.test(username))throw new Error('Username harus 3-40 karakter (huruf, angka, ., _, -).');
 if(password.length<4)throw new Error('Password minimal 4 karakter.');
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{
  const users=objects_(TAB.USERS);
  if(users.some(x=>String(x.username).toLowerCase()===username.toLowerCase()))throw new Error('Username sudah terdaftar.');
  appendObject_(TAB.USERS,{username,password_hash:makePasswordHash(password),name,role,active});
  return {username,name,role,active};
 }finally{lock.releaseLock();}
}
function adminUpdateUser_(u,payload){
 requireAdmin_(u);
 if(!payload||!payload.username)throw new Error('Username wajib diisi.');
 const username=String(payload.username).trim();
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{
  const users=objects_(TAB.USERS);
  const idx=users.findIndex(x=>String(x.username).toLowerCase()===username.toLowerCase());
  if(idx<0)throw new Error('Pengguna tidak ditemukan.');
  const existing=users[idx];
  const role=String(payload.role||existing.role||'user').toLowerCase()==='admin'?'admin':'user';
  const active=payload.active===undefined?(String(existing.active).toLowerCase()!=='false'):(payload.active!==false&&String(payload.active).toLowerCase()!=='false');
  if(String(existing.username).toLowerCase()===String(u.username).toLowerCase()&&(role!=='admin'||!active)){
   throw new Error('Tidak dapat menonaktifkan atau menurunkan peran akun admin yang sedang digunakan.');
  }
  const password=String(payload.password||'');
  if(password&&password.length<4)throw new Error('Password baru minimal 4 karakter.');
  const updated={
   username:existing.username,
   password_hash:password?makePasswordHash(password):existing.password_hash,
   name:String(payload.name!==undefined?payload.name:existing.name||existing.username).trim()||existing.username,
   role,
   active
  };
  users[idx]=updated;
  replaceRows_(TAB.USERS,users);
  return {username:updated.username,name:updated.name,role:updated.role,active:updated.active};
 }finally{lock.releaseLock();}
}
function adminDeleteUser_(u,targetUsername){
 requireAdmin_(u);
 const target=String(targetUsername||'').trim();
 if(!target)throw new Error('Username wajib diisi.');
 if(target.toLowerCase()===String(u.username).toLowerCase())throw new Error('Tidak dapat menghapus akun yang sedang digunakan.');
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{
  const users=objects_(TAB.USERS);
  const next=users.filter(x=>String(x.username).toLowerCase()!==target.toLowerCase());
  if(next.length===users.length)throw new Error('Pengguna tidak ditemukan.');
  replaceRows_(TAB.USERS,next);
  return {deleted:true};
 }finally{lock.releaseLock();}
}
function restore_(u,b){
 if(!b||b.format!=='NotaFlowBackup'||!Array.isArray(b.invoices))throw new Error('Format backup tidak dikenali.');
 if(b.scope==='all')requireAdmin_(u);
 const admin=isAdmin_(u);
 b.invoices.forEach(inv=>{
  const owner=String((inv&&inv.owner)||b.owner||'');
  if(!admin&&owner!==u.username)throw new Error('Backup berisi data pengguna lain.');
 });
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{
  const current=objects_(TAB.INVOICES);const ids=new Set(current.map(x=>String(x.invoiceId)));let inserted=0,skipped=0;
  b.invoices.forEach(inv=>{
   if(!inv||!inv.invoiceId||!String(inv.businessName||'').trim()||!String(inv.businessAddress||'').trim()||!Array.isArray(inv.items)||!inv.items.length)return;
   const id=String(inv.invoiceId);
   if(ids.has(id)){skipped++;return;}
   const validItems=inv.items.filter(i=>i&&String(i.name||'').trim()&&Number(i.qty)>0&&Number(i.price)>=0);
   if(!validItems.length)return;
   const owner=String(inv.owner||b.owner||u.username);
   const record={invoiceId:id,owner,businessName:String(inv.businessName),businessAddress:String(inv.businessAddress),businessPhone:String(inv.businessPhone||''),businessLogo:String(inv.businessLogo||''),customerName:String(inv.customerName||''),customerAddress:String(inv.customerAddress||''),customerPhone:String(inv.customerPhone||''),invoiceDate:String(inv.invoiceDate||''),notes:String(inv.notes||''),template:String(inv.template||'navy-corporate'),createdAt:String(inv.createdAt||new Date().toISOString()),updatedAt:String(inv.updatedAt||new Date().toISOString())};
   appendObject_(TAB.INVOICES,record);
   validItems.forEach((i,n)=>appendObject_(TAB.ITEMS,{invoiceId:record.invoiceId,lineNo:n+1,name:String(i.name),qty:Number(i.qty),price:Number(i.price)}));
   ids.add(id);inserted++;
  });
  return {inserted,skipped};
 }finally{lock.releaseLock();}
}
function cleanupExpiredInvoices(){
 const cutoff=Date.now()-RETENTION_DAYS*24*60*60*1000;
 const expired=objects_(TAB.INVOICES).filter(x=>{const t=Date.parse(x.createdAt);return Number.isFinite(t)&&t<cutoff;}).map(x=>String(x.invoiceId));
 if(!expired.length)return;
 replaceRows_(TAB.INVOICES,objects_(TAB.INVOICES).filter(x=>!expired.includes(String(x.invoiceId))));
 replaceRows_(TAB.ITEMS,objects_(TAB.ITEMS).filter(x=>!expired.includes(String(x.invoiceId))));
}
function setup(){
 const ss=ss_();
 const specs={
  Users:['username','password_hash','name','role','active','default_business_name','default_business_address','default_template','default_business_phone','default_business_logo'],
  Invoices:['invoiceId','owner','businessName','businessAddress','customerName','invoiceDate','notes','createdAt','updatedAt','template','businessPhone','customerAddress','customerPhone','businessLogo'],
  InvoiceItems:['invoiceId','lineNo','name','qty','price'],
  Settings:['key','value']
 };
 Object.keys(specs).forEach(n=>{let s=ss.getSheetByName(n)||ss.insertSheet(n);if(s.getLastRow()===0){s.getRange(1,1,1,specs[n].length).setValues([specs[n]]);}s.setFrozenRows(1);s.getRange(1,1,1,specs[n].length).setFontWeight('bold').setBackground('#142a31').setFontColor('#8ce1c2');s.autoResizeColumns(1,specs[n].length);});
 const users=objects_(TAB.USERS);
 if(!users.some(x=>String(x.username).toLowerCase()==='admin')){
  appendObject_(TAB.USERS,{username:'admin',password_hash:makePasswordHash('app-notaku'),name:'Administrator',role:'admin',active:true});
 }
 ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='cleanupExpiredInvoices').forEach(t=>ScriptApp.deleteTrigger(t));
 ScriptApp.newTrigger('cleanupExpiredInvoices').timeBased().everyDays(1).atHour(3).create();
}
function makePasswordHash(password){
 const salt=Utilities.getUuid().replace(/-/g,'');
 const digest=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,salt+String(password),Utilities.Charset.UTF_8);
 return salt+':'+digest.map(b=>(b<0?b+256:b).toString(16).padStart(2,'0')).join('');
}
function verifyPassword_(password,stored){
 const p=stored.split(':');if(p.length!==2)return false;
 const digest=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,p[0]+password,Utilities.Charset.UTF_8);
 const hash=digest.map(b=>(b<0?b+256:b).toString(16).padStart(2,'0')).join('');
 return hash===p[1];
}

// Run this helper to reset the 'admin' password to 'app-notaku', or log a hash.
function resetAdminPassword(){
 const users=objects_(TAB.USERS);
 const idx=users.findIndex(x=>String(x.username).toLowerCase()==='admin');
 const hash=makePasswordHash('app-notaku');
 if(idx>=0){users[idx].password_hash=hash;users[idx].role='admin';users[idx].active=true;replaceRows_(TAB.USERS,users);}
 else{appendObject_(TAB.USERS,{username:'admin',password_hash:hash,name:'Administrator',role:'admin',active:true});}
 Logger.log('Admin password direset. Hash: '+hash);
}
function generatePasswordHashForSetup(){ Logger.log(makePasswordHash('app-notaku')); }
