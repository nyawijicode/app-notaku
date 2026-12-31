import React, {useEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import gsap from 'gsap';
import {FileText, Plus, Search, LogOut, Download, Printer, Trash2, Pencil, Shield, CloudDownload, Upload, Menu, X, ArrowRight, CheckCircle2, ReceiptText, Home, Info, BarChart3, Users, Smartphone} from 'lucide-react';
import {jsPDF} from 'jspdf';
import autoTable from 'jspdf-autotable';
import {api} from './api';

const money = n => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(n)||0);
const parseIdNumber = v => {
 if(typeof v==='number')return Number.isFinite(v)?Math.max(0,Math.round(v)):0;
 const digits=String(v??'').replace(/\D/g,'');
 return digits?Number(digits):0;
};
const formatIdNumber = v => {
 if(v===''||v===null||v===undefined)return '';
 return new Intl.NumberFormat('id-ID',{maximumFractionDigits:0}).format(parseIdNumber(v));
};
const toYmd = v => {
 if(!v)return '';
 const s=String(v).trim();
 if(/^\d{4}-\d{2}-\d{2}/.test(s))return s.slice(0,10);
 const d=new Date(s);
 if(isNaN(d.getTime()))return '';
 const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');
 return `${y}-${m}-${day}`;
};
const formatDateId = (v, month='short') => {
 const ymd=toYmd(v);
 if(!ymd)return String(v||'-');
 const [y,m,d]=ymd.split('-').map(Number);
 return new Intl.DateTimeFormat('id-ID',{day:'numeric',month,year:'numeric'}).format(new Date(y,m-1,d));
};
const blank = () => ({invoiceId:'', businessName:'', businessAddress:'', customerName:'', invoiceDate:toYmd(new Date()), notes:'', items:[{name:'',qty:1,price:''}]});
const total = inv => (inv.items||[]).reduce((s,x)=>s+parseIdNumber(x.qty)*parseIdNumber(x.price),0);
function triggerDownload(blob,name){
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');
 a.href=url;a.download=name;a.rel='noopener';
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function runAutoTable(doc,opts){
 if(typeof autoTable==='function')return autoTable(doc,opts);
 if(autoTable&&typeof autoTable.default==='function')return autoTable.default(doc,opts);
 if(typeof doc.autoTable==='function')return doc.autoTable(opts);
 throw new Error('Plugin tabel PDF tidak tersedia.');
}
function downloadJSON(data,name='notaflow-backup.json'){triggerDownload(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),name);}
function getBusinessTheme(name=''){
 const s=String(name||'').toLowerCase(), display=String(name||'Usaha Anda').trim()||'Usaha Anda';
 if(/angkut|ekspedisi|kargo|cargo|kurir|travel|logistik/.test(s)){
  return {thanks:`Terima kasih telah mempercayakan pengiriman Anda kepada ${display}.`,badges:['Pengiriman Aman','Tepat Waktu','Pelayanan Terbaik']};
 }
 if(/bengkel|motor|mobil|servis|service|auto|oli|ban|las|teknik|ac/.test(s)){
  return {thanks:`Terima kasih atas kepercayaan Anda kepada ${display}.`,badges:['Servis Profesional','Kualitas Terjamin','Pelayanan Terbaik']};
 }
 if(/warung|cafe|kopi|resto|makan|bakso|mie|ayam|kue|bakery|kuliner|catering|minum/.test(s)){
  return {thanks:`Terima kasih telah berkunjung dan memesan di ${display}.`,badges:['Bahan Berkualitas','Higienis & Segar','Pelayanan Ramah']};
 }
 if(/toko|mart|store|shop|grosir|swalayan|butik|fashion|elektronik|hp|komputer|jaya|makmur/.test(s)){
  return {thanks:`Terima kasih telah berbelanja di ${display}.`,badges:['Produk Pilihan','Harga Terbaik','Pelayanan Cepat']};
 }
 if(/studio|jasa|desain|design|print|cetak|laundry|karya|digital|salon|barber/.test(s)){
  return {thanks:`Terima kasih telah mempercayakan kebutuhan Anda kepada ${display}.`,badges:['Hasil Maksimal','Tepat Waktu','Pelayanan Terbaik']};
 }
 return {thanks:`Terima kasih atas kepercayaan Anda kepada ${display}.`,badges:['Layanan Profesional','Kualitas Terjamin','Pelayanan Terbaik']};
}
function makePdf(inv){
 const doc=new jsPDF();
 const pageW=doc.internal.pageSize.getWidth(), pageH=doc.internal.pageSize.getHeight();
 const biz=String(inv.businessName||'Usaha Anda'), theme=getBusinessTheme(biz);

 // Top geometric navy & blue accent ribbons
 doc.setFillColor(8,36,73);doc.triangle(0,0,72,0,0,16,'F');
 doc.setFillColor(25,118,210);doc.triangle(95,0,pageW,0,pageW,22,'F');
 doc.setFillColor(8,36,73);doc.triangle(130,0,pageW,0,pageW,12,'F');

 // Business name & address
 doc.setTextColor(8,36,73);doc.setFont('helvetica','bold');doc.setFontSize(18);
 const bizLines=doc.splitTextToSize(biz,105).slice(0,2);
 doc.text(bizLines,14,24);
 doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(71,85,105);
 const addrY=24+bizLines.length*6;
 const addrLines=doc.splitTextToSize(String(inv.businessAddress||''),105).slice(0,2);
 doc.text(addrLines,14,addrY);

 // Right navy NOTA INVOICE card
 doc.setFillColor(8,36,73);doc.roundedRect(pageW-78,15,64,26,3,3,'F');
 doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(10);
 doc.text('NOTA INVOICE',pageW-72,22.5);
 doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(219,234,254);
 doc.text(`No. ${inv.invoiceId||'-'}`,pageW-72,28.5);
 doc.setDrawColor(59,130,246);doc.setLineWidth(0.3);doc.line(pageW-72,31,pageW-20,31);
 doc.setTextColor(255,255,255);doc.setFontSize(8.5);
 doc.text(formatDateId(inv.invoiceDate,'long'),pageW-72,36.5);

 // Customer row
 doc.setTextColor(8,36,73);doc.setFont('helvetica','bold');doc.setFontSize(12);
 doc.text(String(inv.customerName||'Pelanggan Umum'),14,54.8);
 doc.setDrawColor(203,213,225);doc.line(14,62,pageW-14,62);

 // Items table
 const items=inv.items||[];
 runAutoTable(doc,{
  startY:67,
  head:[['No','Deskripsi Item','Qty','Harga Satuan','Subtotal']],
  body:items.map((x,i)=>{const q=parseIdNumber(x.qty),p=parseIdNumber(x.price);return[String(i+1),String(x.name||'-'),String(q),money(p),money(q*p)];}),
  styles:{fontSize:9.5,cellPadding:4.5,textColor:[15,23,42],lineColor:[226,232,240],lineWidth:0.2},
  headStyles:{fillColor:[8,36,73],textColor:[255,255,255],fontStyle:'bold'},
  alternateRowStyles:{fillColor:[248,250,252]},
  columnStyles:{0:{halign:'center',cellWidth:14},2:{halign:'center',cellWidth:18},3:{halign:'right',cellWidth:38},4:{halign:'right',cellWidth:40}}
 });

 // Seamless Total summary box
 const y=doc.lastAutoTable.finalY+10;
 doc.setFillColor(241,245,249);doc.setDrawColor(8,36,73);doc.setLineWidth(0.4);
 doc.roundedRect(pageW-96,y,82,13,2,2,'FD');
 doc.setFillColor(8,36,73);doc.rect(pageW-66,y,52,13,'F');
 doc.setTextColor(8,36,73);doc.setFont('helvetica','bold');doc.setFontSize(9.5);
 doc.text('TOTAL',pageW-81,y+8.2,{align:'center'});
 doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(11.5);
 doc.text(money(total(inv)),pageW-40,y+8.5,{align:'center'});

 // Dynamic thank you & optional notes
 const textY=y+26;
 doc.setTextColor(8,36,73);doc.setFont('helvetica','italic');doc.setFontSize(11);
 const thanksLines=doc.splitTextToSize(theme.thanks,125);
 doc.text(thanksLines,14,textY);
 doc.setDrawColor(25,118,210);doc.setLineWidth(0.8);
 doc.line(14,textY+thanksLines.length*5+1,72,textY+thanksLines.length*5+1);

 if(inv.notes){
  const noteY=textY+thanksLines.length*5+8;
  doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(71,85,105);
  doc.text('Catatan:',14,noteY);
  doc.setFont('helvetica','normal');doc.setTextColor(30,41,59);
  doc.text(doc.splitTextToSize(String(inv.notes),125),14,noteY+5);
 }

 // Bottom trust badges & geometric footer wave
 const badgeY=pageH-28;
 doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(8,36,73);
 theme.badges.forEach((b,idx)=>{
  const bx=14+idx*48;
  doc.text(doc.splitTextToSize(b,40),bx,badgeY+2);
  if(idx<2){doc.setDrawColor(203,213,225);doc.setLineWidth(0.3);doc.line(bx+44,badgeY-2,bx+44,badgeY+6);}
 });
 doc.setFillColor(25,118,210);doc.triangle(0,pageH-12,pageW,pageH-18,pageW,pageH,'F');
 doc.setFillColor(8,36,73);doc.triangle(0,pageH-7,pageW,pageH-13,pageW,pageH,'F');
 doc.setFillColor(8,36,73);doc.rect(0,pageH-7,pageW,7,'F');

 const safeName=String(inv.invoiceId||'nota').replace(/[^a-zA-Z0-9._-]/g,'_');
 triggerDownload(doc.output('blob'),`${safeName}.pdf`);
}
function printInvoice(inv){
 const biz=String(inv.businessName||'Usaha Anda'), theme=getBusinessTheme(biz);
 const items=inv.items||[];
 const rows=items.map((x,i)=>{const q=parseIdNumber(x.qty),p=parseIdNumber(x.price);return`<tr><td class="c">${i+1}</td><td>${esc(x.name)}</td><td class="c">${q}</td><td class="r">${money(p)}</td><td class="r b">${money(q*p)}</td></tr>`;}).join('');
 const w=window.open('','_blank'); if(!w)return;
 w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(inv.invoiceId)} - ${esc(biz)}</title><style>*{box-sizing:border-box}body{font:14px/1.5 'Segoe UI',Arial,sans-serif;margin:0;padding:28px;color:#0f172a;background:#eef2f7;-webkit-print-color-adjust:exact;print-color-adjust:exact}.sheet{max-width:820px;margin:auto;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 16px 40px rgba(8,36,73,.12);position:relative}.top-wave{height:24px;background:linear-gradient(168deg,#082449 0,#082449 28%,transparent 28%),linear-gradient(192deg,#1976d2 0,#1976d2 36%,#082449 36%,#082449 52%,transparent 52%)}.head{padding:18px 34px 22px;display:flex;justify-content:space-between;align-items:center;gap:20px;background:linear-gradient(180deg,#fff 0,#f8fbff 100%)}.brand-text h1{margin:0;font-size:25px;font-weight:800;color:#082449;line-height:1.15}.brand-text p{margin:5px 0 0;color:#475569;font-size:13px;white-space:pre-line}.inv-card{background:#082449;color:#fff;padding:14px 20px;border-radius:12px;min-width:210px;box-shadow:0 8px 18px rgba(8,36,73,.18)}.inv-card .lbl{font-size:12px;font-weight:800;letter-spacing:.8px}.inv-card .num{font-size:12px;color:#dbeafe;margin-top:2px}.inv-card .dt{border-top:1px solid rgba(255,255,255,.22);margin-top:8px;padding-top:8px;font-size:12px;font-weight:600}.body{padding:16px 34px 28px}.cust{padding:12px 0;border-bottom:1.5px solid #cbd5e1;margin-bottom:20px}.cust-name{font-size:16px;font-weight:700;color:#082449}.table-wrap{border:1px solid #d8e2ef;border-radius:12px;overflow:hidden}table{width:100%;border-collapse:collapse}th{background:#082449;color:#fff;font-size:12px;padding:12px 14px;text-align:left}td{padding:13px 14px;border-bottom:1px solid #e2e8f0;font-size:13.5px}tr:last-child td{border-bottom:0}tr:nth-child(even) td{background:#f8fafc}.c{text-align:center}.r{text-align:right}.b{font-weight:700;color:#082449}.total-row{display:flex;justify-content:flex-end;margin-top:18px}.total-pill{display:inline-flex;align-items:stretch;background:#f1f5f9;border:1.5px solid #082449;border-radius:8px;overflow:hidden}.total-pill span{padding:11px 20px;font-weight:700;color:#082449;font-size:13px;letter-spacing:.8px;text-transform:uppercase;display:flex;align-items:center}.total-pill strong{background:#082449;color:#fff;padding:11px 22px;font-size:18px;font-weight:700;display:flex;align-items:center}.thanks{margin-top:26px;font-style:italic;font-size:15px;color:#082449;max-width:440px}.thanks-line{width:180px;height:3px;background:linear-gradient(90deg,#1976d2,transparent);margin-top:6px;border-radius:4px}.notes{margin-top:14px;font-size:12.5px;color:#475569;background:#f8fafc;border-left:3px solid #1976d2;padding:8px 12px;border-radius:4px;white-space:pre-line}.badges{display:flex;align-items:center;gap:18px;margin-top:30px;flex-wrap:wrap}.badge{font-size:12.5px;font-weight:700;color:#082449;padding-right:18px;border-right:1px solid #cbd5e1}.badge:last-child{border-right:0}.bot-wave{height:24px;margin-top:18px;background:linear-gradient(174deg,transparent 0,transparent 42%,#1976d2 42%,#1976d2 62%,#082449 62%,#082449 100%)}@media print{body{background:#fff;padding:0}.sheet{box-shadow:none;border-radius:0}}@media(max-width:600px){.head{flex-direction:column;align-items:flex-start}.inv-card{width:100%}.total-pill strong{font-size:16px;padding:10px 16px}}</style></head><body><div class="sheet"><div class="top-wave"></div><div class="head"><div class="brand-text"><h1>${esc(biz)}</h1><p>${esc(inv.businessAddress)}</p></div><div class="inv-card"><div class="lbl">NOTA INVOICE</div><div class="num">No. ${esc(inv.invoiceId)}</div><div class="dt">${esc(formatDateId(inv.invoiceDate,'long'))}</div></div></div><div class="body"><div class="cust"><div class="cust-name">${esc(inv.customerName||'Pelanggan Umum')}</div></div><div class="table-wrap"><table><thead><tr><th class="c" style="width:44px">No</th><th>Deskripsi Item</th><th class="c" style="width:60px">Qty</th><th class="r" style="width:130px">Harga Satuan</th><th class="r" style="width:140px">Subtotal</th></tr></thead><tbody>${rows}</tbody></table></div><div class="total-row"><div class="total-pill"><span>Total</span><strong>${money(total(inv))}</strong></div></div><div class="thanks">${esc(theme.thanks)}<div class="thanks-line"></div></div>${inv.notes?`<div class="notes"><strong>Catatan:</strong> ${esc(inv.notes)}</div>`:''}<div class="badges">${theme.badges.map(b=>`<div class="badge">${esc(b)}</div>`).join('')}</div></div><div class="bot-wave"></div></div><script>window.onload=()=>window.print()<\/script></body></html>`);w.document.close();
}

function makeReportPdf(invoices, filterInfo='', title='Laporan NotaFlow'){
 const doc=new jsPDF({orientation:'landscape'});
 doc.setFontSize(18);doc.text(title,14,18);
 doc.setFontSize(9);doc.text(`Dicetak: ${new Date().toLocaleString('id-ID')}${filterInfo?` · Filter: ${filterInfo}`:''}`,14,25);
 const rows=invoices.map((inv,i)=>[i+1,inv.invoiceId,formatDateId(inv.invoiceDate),inv.businessName,inv.customerName||'-',String((inv.items||[]).length),money(total(inv))]);
 runAutoTable(doc,{startY:32,head:[['No','Nomor Nota','Tanggal','Usaha','Pelanggan','Item','Total']],body:rows,styles:{fontSize:8,cellPadding:3},headStyles:{fillColor:[20,42,49]}});
 const sum=invoices.reduce((a,x)=>a+total(x),0), avg=invoices.length?sum/invoices.length:0, y=doc.lastAutoTable.finalY+10;
 doc.setFontSize(11);doc.text(`Jumlah nota: ${invoices.length}`,14,y);doc.text(`Total transaksi: ${money(sum)}`,85,y);doc.text(`Rata-rata per nota: ${money(avg)}`,175,y);
 triggerDownload(doc.output('blob'),'laporan-notaflow.pdf');
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function App(){
 const [session,setSession]=useState(()=>{try{return JSON.parse(localStorage.getItem('nf-session'))}catch{return null}});
 const [page,setPage]=useState('home'),[invoices,setInvoices]=useState([]),[editing,setEditing]=useState(null),[form,setForm]=useState(blank());
 const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[query,setQuery]=useState('');
 const [mobileNav,setMobileNav]=useState(false),[adminUsers,setAdminUsers]=useState([]);
 const [editingUser,setEditingUser]=useState(null),[userForm,setUserForm]=useState({username:'',name:'',password:'',role:'user',active:true});
 const [profileForm,setProfileForm]=useState({name:'',defaultBusinessName:'',defaultBusinessAddress:''});
 const [reportFrom,setReportFrom]=useState(''),[reportTo,setReportTo]=useState(''),[reportSearch,setReportSearch]=useState('');
 const [installPrompt,setInstallPrompt]=useState(null);
 const hero=useRef(null);
 const navigate=next=>{setPage(next);setMobileNav(false);setError('');setNotice('');};
 useEffect(()=>{
  const onPrompt=e=>{e.preventDefault();setInstallPrompt(e);};
  const onInstalled=()=>setInstallPrompt(null);
  window.addEventListener('beforeinstallprompt',onPrompt);
  window.addEventListener('appinstalled',onInstalled);
  return()=>{window.removeEventListener('beforeinstallprompt',onPrompt);window.removeEventListener('appinstalled',onInstalled);};
 },[]);
 const installApp=async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;setInstallPrompt(null);};
 useEffect(()=>{
  if(!hero.current||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  gsap.fromTo(hero.current.children,{y:18,opacity:0},{y:0,opacity:1,stagger:.08,duration:.65,ease:'power3.out'});
 },[page]);
 const refresh=async()=>{if(session){try{setInvoices(await api.list(session.token));}catch(e){setError(e.message)}}};
 useEffect(()=>{if(session)refresh();},[session?.token]);
 const visible=useMemo(()=>invoices.filter(x=>(x.businessName+' '+x.customerName+' '+x.invoiceId).toLowerCase().includes(query.toLowerCase())),[invoices,query]);
 const reportInvoices=useMemo(()=>invoices.filter(x=>{
  const d=toYmd(x.invoiceDate), text=(x.invoiceId+' '+x.businessName+' '+(x.customerName||'')).toLowerCase();
  return (!reportFrom||d>=reportFrom)&&(!reportTo||d<=reportTo)&&text.includes(reportSearch.toLowerCase());
 }).sort((a,b)=>toYmd(b.invoiceDate).localeCompare(toYmd(a.invoiceDate))),[invoices,reportFrom,reportTo,reportSearch]);
 const reportTotal=useMemo(()=>reportInvoices.reduce((sum,x)=>sum+total(x),0),[reportInvoices]);
 const reportFilterLabel=[reportFrom&&`dari ${reportFrom}`,reportTo&&`sampai ${reportTo}`,reportSearch&&`kata kunci "${reportSearch}"`].filter(Boolean).join(', ');
 const signIn=async e=>{e.preventDefault();setBusy(true);setError('');setNotice('');try{const s=await api.login(username,password);const next={...s,username:s.username||username};localStorage.setItem('nf-session',JSON.stringify(next));setSession(next);navigate('dashboard');}catch(e){setError(e.message)}finally{setBusy(false)}};
 const signOut=()=>{localStorage.removeItem('nf-session');setSession(null);setInvoices([]);setAdminUsers([]);navigate('home');};
 const newInvoice=()=>{setEditing(null);setForm({...blank(),invoiceId:`NF-${Date.now().toString().slice(-8)}`,businessName:session?.defaultBusinessName||'',businessAddress:session?.defaultBusinessAddress||''});navigate('editor');};
 const editInvoice=inv=>{setEditing(inv.invoiceId);setForm({...inv,invoiceDate:toYmd(inv.invoiceDate)||toYmd(new Date()),items:(inv.items||[]).map(x=>({name:x.name||'',qty:parseIdNumber(x.qty)||1,price:parseIdNumber(x.price)}))});navigate('editor');};
 const saveInvoice=async e=>{
  e.preventDefault();
  if(!form.businessName.trim()||!form.businessAddress.trim()){setError('Nama usaha dan alamat wajib diisi.');return;}
  const normalizedItems=form.items.map(x=>({name:String(x.name||'').trim(),qty:parseIdNumber(x.qty),price:parseIdNumber(x.price)}));
  if(!normalizedItems.length||normalizedItems.some(x=>!x.name||x.qty<=0||x.price<0)){setError('Lengkapi item, jumlah, dan harga dengan benar.');return;}
  const payload={...form,invoiceDate:toYmd(form.invoiceDate)||toYmd(new Date()),items:normalizedItems};
  setBusy(true);setError('');setNotice('');try{await api.save(session.token,payload);await refresh();navigate('dashboard');setNotice(editing?'Nota berhasil diperbarui.':'Nota berhasil disimpan.');}catch(e){setError(e.message)}finally{setBusy(false)}
 };
 const downloadInvoicePdf=inv=>{setError('');try{makePdf(inv);setNotice(`PDF ${inv.invoiceId} berhasil diunduh.`);}catch(err){setError('Gagal mengunduh PDF: '+(err?.message||'kesalahan tidak dikenal'));}};
 const downloadReportPdf=()=>{setError('');try{makeReportPdf(reportInvoices,reportFilterLabel);setNotice('Laporan PDF berhasil diunduh.');}catch(err){setError('Gagal mengunduh laporan PDF: '+(err?.message||'kesalahan tidak dikenal'));}};
 const deleteInvoice=async id=>{if(!confirm('Hapus nota ini?'))return;setError('');setNotice('');try{await api.remove(session.token,id);setInvoices(v=>v.filter(x=>x.invoiceId!==id));setNotice('Nota berhasil dihapus.');}catch(e){setError(e.message)}};
 const backup=async()=>{setError('');setNotice('');try{const data=await api.backup(session.token);downloadJSON(data,`notaflow-backup-${session.username}.json`);setNotice('Backup JSON berhasil diunduh.');}catch(e){setError(e.message)}};
 const restore=async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;setError('');setNotice('');try{const data=JSON.parse(await file.text());const result=await api.restore(session.token,data);setNotice(`Restore selesai: ${result.inserted} nota ditambahkan, ${result.skipped} duplikat dilewati.`);await refresh()}catch(err){setError(err?.message||'File backup tidak valid atau restore gagal.')}};
 const isAdmin=Boolean(session&&String(session.role||'').toLowerCase()==='admin');
 const resetUserForm=()=>{setEditingUser(null);setUserForm({username:'',name:'',password:'',role:'user',active:true});};
 const openUserMenu=async()=>{
  if(!session)return;
  setError('');setNotice('');
  setProfileForm({name:session.name||session.username,defaultBusinessName:session.defaultBusinessName||'',defaultBusinessAddress:session.defaultBusinessAddress||''});
  if(isAdmin){
   try{setAdminUsers(await api.adminUsers(session.token));resetUserForm();}catch(e){setError(e.message)}
  }
  navigate('user');
 };
 const saveProfile=async e=>{
  e.preventDefault();if(!session)return;
  setBusy(true);setError('');setNotice('');
  try{
   const updated=await api.updateProfile(session.token,profileForm);
   const next={...session,...updated};
   localStorage.setItem('nf-session',JSON.stringify(next));
   setSession(next);
   setNotice('Pengaturan profil & default toko/usaha berhasil disimpan.');
  }catch(err){setError(err.message)}finally{setBusy(false)}
 };
 const editUserRow=u=>{setEditingUser(u.username);setUserForm({username:u.username,name:u.name||u.username,password:'',role:u.role==='admin'?'admin':'user',active:u.active!==false});setError('');setNotice('');};
 const saveUser=async e=>{
  e.preventDefault();if(!isAdmin)return;
  if(!userForm.username.trim()){setError('Username wajib diisi.');return;}
  if(!editingUser&&userForm.password.length<4){setError('Password minimal 4 karakter.');return;}
  if(editingUser&&userForm.password&&userForm.password.length<4){setError('Password baru minimal 4 karakter.');return;}
  setBusy(true);setError('');setNotice('');
  try{
   if(editingUser){
    await api.adminUpdateUser(session.token,{username:editingUser,name:userForm.name,password:userForm.password,role:userForm.role,active:userForm.active});
    setNotice(`Pengguna @${editingUser} berhasil diperbarui.`);
   }else{
    await api.adminCreateUser(session.token,userForm);
    setNotice(`Pengguna @${userForm.username.trim()} berhasil ditambahkan.`);
   }
   setAdminUsers(await api.adminUsers(session.token));
   resetUserForm();
  }catch(err){setError(err.message)}finally{setBusy(false)}
 };
 const deleteUser=async target=>{
  if(!isAdmin)return;
  if(!confirm(`Hapus pengguna @${target}?`))return;
  setError('');setNotice('');
  try{
   await api.adminDeleteUser(session.token,target);
   setAdminUsers(v=>v.filter(x=>x.username!==target));
   if(editingUser===target)resetUserForm();
   setNotice(`Pengguna @${target} berhasil dihapus.`);
  }catch(err){setError(err.message)}
 };
 const activePage=!session&&['dashboard','editor','reports','user'].includes(page)?'login':session&&page==='login'?'dashboard':page;
 return <div className="app-shell">
  <header className="topbar"><a className="brand" href="#" onClick={e=>{e.preventDefault();navigate('home')}}><span className="brand-mark"><ReceiptText size={19}/></span>Nota<span>Flow</span></a>
   <nav className="desktop-nav"><button className={activePage==='about'?'active':''} onClick={()=>navigate('about')}>Tentang</button><button className={activePage==='home'?'active':''} onClick={()=>navigate('home')}>Beranda</button>{session&&<button className={activePage==='reports'?'active':''} onClick={()=>navigate('reports')}>Laporan</button>}{session&&<button className={activePage==='user'?'active':''} onClick={openUserMenu}>User</button>}{installPrompt&&<button className="btn-outline install-btn" onClick={installApp}><Smartphone size={15}/> Install</button>}{session?<button className="nav-cta" onClick={()=>navigate('dashboard')}>Dashboard <ArrowRight size={15}/></button>:<button className="nav-cta" onClick={()=>navigate('login')}>Masuk <ArrowRight size={15}/></button>}</nav>
   <div className="mobile-top-actions">{installPrompt&&<button className="mobile-install" onClick={installApp} aria-label="Install Aplikasi"><Smartphone size={17}/></button>}<button className="mobile-menu" onClick={()=>setMobileNav(!mobileNav)} aria-label="Menu">{mobileNav?<X/>:<Menu/>}</button></div>
  </header>
  {mobileNav&&<div className="mobile-panel"><button className={activePage==='home'?'active':''} onClick={()=>navigate('home')}>Beranda</button><button className={activePage==='about'?'active':''} onClick={()=>navigate('about')}>Tentang</button>{session?<><button className={activePage==='dashboard'?'active':''} onClick={()=>navigate('dashboard')}>Dashboard</button><button className={activePage==='reports'?'active':''} onClick={()=>navigate('reports')}>Laporan</button><button className={activePage==='user'?'active':''} onClick={openUserMenu}>User</button><button onClick={signOut}>Keluar</button></>:<button className={activePage==='login'?'active':''} onClick={()=>navigate('login')}>Masuk</button>}{installPrompt&&<button onClick={installApp}>Install App</button>}</div>}
  <main>
  {activePage==='home'&&<section className="hero" ref={hero}><div className="eyebrow"><span className="pulse"></span> NOTA GENERATOR · SIMPLE & PROFESSIONAL</div><h1>Buat nota rapi.<br/><em>Bisnis makin</em> <span>percaya diri.</span></h1><p className="hero-copy">Kelola transaksi dengan nota digital yang profesional. Buat, edit, cetak, dan unduh nota PDF dalam satu tempat.</p><div className="hero-actions"><button className="btn-primary" onClick={()=>navigate(session?'dashboard':'login')}>Mulai gunakan <ArrowRight size={17}/></button><button className="btn-ghost" onClick={()=>navigate('about')}>Pelajari fitur</button></div><div className="hero-note"><CheckCircle2 size={16}/> Satu kali bayar · akses penuh selamanya</div>
   <div className="preview-wrap"><div className="preview-glow"></div><div className="receipt-preview"><div className="rp-wave-top"></div><div className="rp-body"><div className="rp-head"><div><h3>Kopi Senja Nusantara</h3><p>Jl. Diponegoro No. 45, Bandung</p></div><div className="rp-card"><b>NOTA INVOICE</b><span>No. NF-261208</span><small>18 Des 2026</small></div></div><div className="rp-cust">Rina Pratama</div><div className="rp-table"><div className="rp-th"><span>No</span><span>Deskripsi Item</span><span>Qty</span><span>Subtotal</span></div><div className="rp-tr"><span>1</span><b>Paket Coffee Break 20 Pax</b><span>1</span><span>Rp1.200.000</span></div><div className="rp-tr"><span>2</span><b>Kue Tampah Tradisional</b><span>2</span><span>Rp500.000</span></div></div><div className="rp-total-wrap"><div className="rp-total-pill"><span>TOTAL</span><b>Rp1.700.000</b></div></div><div className="rp-thanks">Terima kasih telah berkunjung dan memesan di Kopi Senja Nusantara.<div className="rp-thanks-line"></div></div><div className="rp-badges"><span>Bahan Berkualitas</span><span>Higienis &amp; Segar</span><span>Pelayanan Ramah</span></div></div><div className="rp-wave-bot"></div></div></div>
  </section>}
  {activePage==='about'&&<section className="content-page"><div className="eyebrow">TENTANG NOTAFLOW</div><h1>Semua kebutuhan nota,<br/><span>dalam satu alur.</span></h1><p className="hero-copy">NotaFlow membantu pemilik usaha membuat nota yang konsisten, menyimpan riwayat transaksi, dan mengelola data dengan akses per akun.</p><div className="feature-grid"><article><ReceiptText/><h3>Nota dinamis</h3><p>Jumlah item fleksibel, subtotal dan total dihitung otomatis.</p></article><article><Shield/><h3>Data privat</h3><p>Pengguna hanya dapat melihat nota miliknya. Admin dapat mengelola seluruh data.</p></article><article><CloudDownload/><h3>Backup & restore</h3><p>Cadangkan data sendiri, lalu gabungkan kembali tanpa duplikasi.</p></article></div><div className="price-panel"><div><div className="eyebrow">PEMBAYARAN SEKALI</div><h2>Rp25.000 <small>/ akses selamanya</small></h2><p>Konfirmasi pembayaran melalui WhatsApp. Tersedia juga layanan custom nota atau sistem lainnya.</p></div><a className="btn-primary" href="https://wa.me/6281327623942?text=Halo%2C%20saya%20ingin%20berlangganan%20NotaFlow" target="_blank" rel="noreferrer">Konfirmasi WhatsApp <ArrowRight size={16}/></a></div></section>}
  {activePage==='login'&&!session&&<section className="auth-layout"><div><div className="eyebrow">SELAMAT DATANG KEMBALI</div><h1>Masuk ke<br/><span>ruang nota Anda.</span></h1><p className="hero-copy">Akun dibuat dan dikelola oleh administrator. Tidak tersedia pendaftaran publik.</p></div><form className="auth-card" onSubmit={signIn}><div className="auth-icon"><Shield/></div><h2>Masuk akun</h2><label>Username<input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" required placeholder="Username"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required placeholder="Password"/></label>{error&&<p className="error">{error}</p>}<button className="btn-primary full" disabled={busy}>{busy?'Memeriksa...':'Masuk ke NotaFlow'} <ArrowRight size={16}/></button><p className="muted small">Hanya akun terdaftar yang dapat masuk.</p></form></section>}
  {session&&activePage==='dashboard'&&<section className="dashboard"><div className="dash-head"><div><div className="eyebrow">WORKSPACE</div><h1>Nota <span>Anda.</span></h1><p className="muted">Halo, {session.name||session.username}. Kelola nota transaksi Anda.</p></div><div className="dash-actions"><button className="btn-outline" onClick={()=>navigate('reports')}><ReceiptText size={16}/> Laporan</button><button className="btn-outline" onClick={backup}><Download size={16}/> Backup</button><label className="btn-outline upload-label"><Upload size={16}/> Restore<input type="file" accept="application/json,.json" onChange={restore}/></label><button className="btn-primary" onClick={newInvoice}><Plus size={17}/> Buat nota</button></div></div>
   {notice&&<div className="notice notice-success">{notice}<button onClick={()=>setNotice('')}>Tutup</button></div>}
   {error&&<div className="notice">{error}<button onClick={()=>setError('')}>Tutup</button></div>}
   <div className="stats-row"><div className="stat"><span>Total nota</span><b>{invoices.length}</b></div><div className="stat"><span>Nilai transaksi</span><b>{money(invoices.reduce((s,x)=>s+total(x),0))}</b></div><div className="stat"><span>Akun</span><b>{session.role==='admin'?'Administrator':'Pengguna'}</b></div></div>
   <div className="list-head"><h2>Riwayat nota</h2><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari nota atau pelanggan..."/></div></div>
   <div className="invoice-list">{visible.length?visible.map(inv=><motion.article layout key={inv.invoiceId} className="invoice-card"><div className="invoice-symbol"><FileText/></div><div className="invoice-info"><b>{inv.businessName}</b><span>{inv.invoiceId} · {inv.customerName||'Tanpa nama pelanggan'} · {formatDateId(inv.invoiceDate)}</span></div><strong>{money(total(inv))}</strong><div className="invoice-actions"><button type="button" title="Unduh PDF" onClick={()=>downloadInvoicePdf(inv)}><Download/></button><button type="button" title="Cetak" onClick={()=>printInvoice(inv)}><Printer/></button><button type="button" title="Edit" onClick={()=>editInvoice(inv)}><Pencil/></button><button type="button" title="Hapus" onClick={()=>deleteInvoice(inv.invoiceId)}><Trash2/></button></div></motion.article>):<div className="empty"><ReceiptText size={30}/><b>Belum ada nota</b><span>Nota yang Anda buat akan tampil di sini.</span><button className="btn-primary" onClick={newInvoice}><Plus size={16}/> Buat nota pertama</button></div>}</div>
   {isAdmin&&<button className="admin-link" onClick={openUserMenu}><Shield size={16}/> Buka menu User &amp; kelola pengguna <ArrowRight size={15}/></button>}
  </section>}
  {session&&activePage==='editor'&&<section className="editor-page"><div className="editor-head"><div><div className="eyebrow">{editing?'EDIT NOTA':'NOTA BARU'}</div><h1>{editing?'Perbarui':'Buat'} <span>nota.</span></h1></div><button className="btn-outline" onClick={()=>navigate('dashboard')}>Kembali</button></div>{error&&<div className="notice">{error}<button onClick={()=>setError('')}>Tutup</button></div>}<form onSubmit={saveInvoice}><div className="editor-grid"><div className="panel"><h2>Informasi usaha</h2><label>Nama usaha *<input required value={form.businessName} onChange={e=>setForm({...form,businessName:e.target.value})} placeholder="Nama toko / usaha"/></label><label>Alamat usaha *<textarea required value={form.businessAddress} onChange={e=>setForm({...form,businessAddress:e.target.value})} placeholder="Alamat lengkap usaha"/></label><div className="two-fields"><label>Nama pelanggan<input value={form.customerName} onChange={e=>setForm({...form,customerName:e.target.value})} placeholder="Nama pelanggan"/></label><label>Tanggal<input type="date" value={form.invoiceDate} onChange={e=>setForm({...form,invoiceDate:e.target.value})}/></label></div><label>Nomor nota<input value={form.invoiceId} readOnly={Boolean(editing)} onChange={e=>setForm({...form,invoiceId:e.target.value})} required/></label><label>Catatan<textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Catatan tambahan (opsional)"/></label></div>
   <div className="panel items-panel"><div className="panel-title"><h2>Daftar item</h2><span>{form.items.length} item</span></div>{form.items.map((it,i)=><div className="item-row" key={i}><div className="item-index">{String(i+1).padStart(2,'0')}</div><div className="item-fields"><label>Nama item<input value={it.name} onChange={e=>setForm({...form,items:form.items.map((x,j)=>j===i?{...x,name:e.target.value}:x)})} placeholder="Nama produk / jasa" required/></label><div className="two-fields"><label>Jumlah<input type="text" inputMode="numeric" value={it.qty===''?'':formatIdNumber(it.qty)} onChange={e=>{const raw=e.target.value.replace(/\D/g,'');setForm({...form,items:form.items.map((x,j)=>j===i?{...x,qty:raw===''?'':Number(raw)}:x)});}} placeholder="1" required/></label><label>Harga satuan (Rp)<input type="text" inputMode="numeric" value={it.price===''?'':formatIdNumber(it.price)} onChange={e=>{const raw=e.target.value.replace(/\D/g,'');setForm({...form,items:form.items.map((x,j)=>j===i?{...x,price:raw===''?'':Number(raw)}:x)});}} placeholder="0" required/></label></div><div className="item-subtotal">Subtotal <b>{money(parseIdNumber(it.qty)*parseIdNumber(it.price))}</b></div></div><button type="button" className="remove-item" disabled={form.items.length===1} onClick={()=>setForm({...form,items:form.items.filter((_,j)=>j!==i)})}><Trash2 size={16}/></button></div>)}<button type="button" className="add-item" onClick={()=>setForm({...form,items:[...form.items,{name:'',qty:1,price:''}]})}><Plus size={16}/> Tambah item</button><div className="grand-total"><span>Total pembayaran</span><b>{money(total(form))}</b></div><button className="btn-primary full" disabled={busy}>{busy?'Menyimpan...':'Simpan nota'} <ArrowRight size={16}/></button></div></div></form></section>}
  {session&&activePage==='reports'&&<section className="dashboard"><div className="dash-head"><div><div className="eyebrow">RINGKASAN TRANSAKSI</div><h1>Laporan <span>nota.</span></h1><p className="muted">Pantau jumlah nota dan nilai transaksi berdasarkan filter yang dipilih.</p></div><button className="btn-outline" onClick={()=>navigate('dashboard')}>Kembali ke dashboard</button></div>
   <div className="panel report-filters"><div className="panel-title"><h2>Filter laporan</h2><button className="btn-ghost" onClick={()=>{setReportFrom('');setReportTo('');setReportSearch('')}}>Reset filter</button></div><div className="report-filter-grid"><label>Dari tanggal<input type="date" value={reportFrom} onChange={e=>setReportFrom(e.target.value)}/></label><label>Sampai tanggal<input type="date" value={reportTo} onChange={e=>setReportTo(e.target.value)}/></label><label>Cari nota / usaha / pelanggan<input value={reportSearch} onChange={e=>setReportSearch(e.target.value)} placeholder="Ketik kata kunci..."/></label></div><p className="muted report-hint">Filter tanggal menggunakan tanggal nota. Daftar dan hasil cetak mengikuti filter aktif.</p></div>
   <div className="stats-row"><div className="stat"><span>Jumlah nota sesuai filter</span><b>{reportInvoices.length}</b></div><div className="stat"><span>Total transaksi sesuai filter</span><b>{money(reportTotal)}</b></div><div className="stat"><span>Rata-rata per nota</span><b>{money(reportInvoices.length?reportTotal/reportInvoices.length:0)}</b></div></div>
   <div className="list-head"><h2>Rincian nota ({reportInvoices.length})</h2><button type="button" className="btn-primary" disabled={!reportInvoices.length} onClick={downloadReportPdf}><Printer size={16}/> Cetak semua hasil filter</button></div>
   <div className="invoice-list">{reportInvoices.length?reportInvoices.map(inv=><article className="invoice-card" key={inv.invoiceId}><div className="invoice-symbol"><FileText/></div><div className="invoice-info"><b>{inv.businessName}</b><span>{inv.invoiceId} · {inv.customerName||'Tanpa nama pelanggan'} · {formatDateId(inv.invoiceDate)} · {(inv.items||[]).length} item</span></div><strong>{money(total(inv))}</strong><div className="invoice-actions"><button type="button" title="Unduh PDF" onClick={()=>downloadInvoicePdf(inv)}><Download/></button><button type="button" title="Cetak nota" onClick={()=>printInvoice(inv)}><Printer/></button></div></article>):<div className="empty"><ReceiptText size={30}/><b>Tidak ada nota pada filter ini</b><span>Coba ubah rentang tanggal atau kata kunci.</span></div>}</div>
  </section>}
  {session&&activePage==='user'&&<section className="dashboard">
   <div className="dash-head"><div><div className="eyebrow">{isAdmin?'AKUN & ADMINISTRATOR':'AKUN SAYA'}</div><h1>Menu <span>User.</span></h1><p className="muted">Atur default nama toko/usaha untuk pembuatan nota{isAdmin?' serta kelola seluruh akun pengguna.':'.'}</p></div><div className="dash-actions">{isAdmin&&<button className="btn-outline" onClick={async()=>{try{downloadJSON(await api.adminBackup(session.token),'notaflow-admin-full-backup.json');setNotice('Backup semua data berhasil diunduh.');}catch(e){setError(e.message)}}}><Download size={15}/> Backup semua</button>}<button className="btn-outline" onClick={()=>navigate('dashboard')}>Kembali ke dashboard</button></div></div>
   {notice&&<div className="notice notice-success">{notice}<button onClick={()=>setNotice('')}>Tutup</button></div>}
   {error&&<div className="notice">{error}<button onClick={()=>setError('')}>Tutup</button></div>}
   <div className="admin-grid">
    <form className="panel" onSubmit={saveProfile}>
     <div className="panel-title"><h2>Pengaturan toko &amp; profil</h2><span className="role-pill">{isAdmin?'admin':'user'}</span></div>
     <label>Nama tampilan<input value={profileForm.name} onChange={e=>setProfileForm({...profileForm,name:e.target.value})} placeholder="Nama Anda"/></label>
     <label>Default nama toko / usaha<input value={profileForm.defaultBusinessName} onChange={e=>setProfileForm({...profileForm,defaultBusinessName:e.target.value})} placeholder="Contoh: Bengkel Pak Copet"/></label>
     <label>Default alamat usaha<textarea value={profileForm.defaultBusinessAddress} onChange={e=>setProfileForm({...profileForm,defaultBusinessAddress:e.target.value})} placeholder="Alamat lengkap toko / usaha (otomatis terisi saat buat nota)"/></label>
     <button className="btn-primary full" disabled={busy}>{busy?'Menyimpan...':'Simpan pengaturan'} <ArrowRight size={16}/></button>
    </form>
    <div className="panel">
     <div className="panel-title"><h2>Informasi akun</h2></div>
     <div className="user-row"><div className="invoice-symbol"><Users/></div><div><b>{session.name||session.username}</b><span>@{session.username} · Status: Aktif</span></div></div>
     <div className="stats-row"><div className="stat"><span>Peran akun</span><b>{isAdmin?'Administrator':'Pengguna'}</b></div><div className="stat"><span>Total nota saya</span><b>{invoices.length}</b></div><div className="stat"><span>Nilai transaksi</span><b>{money(invoices.reduce((s,x)=>s+total(x),0))}</b></div></div>
     <div className="dash-actions"><button type="button" className="btn-outline" onClick={backup}><Download size={16}/> Backup nota saya</button><button type="button" className="btn-outline" onClick={signOut}><LogOut size={16}/> Keluar</button></div>
    </div>
   </div>
   {isAdmin&&<div className="admin-grid">
    <form className="panel" onSubmit={saveUser}>
     <div className="panel-title"><h2>{editingUser?`Edit @${editingUser}`:'Tambah pengguna baru'}</h2>{editingUser&&<button type="button" className="btn-ghost" onClick={resetUserForm}>Batal edit</button>}</div>
     <label>Username *<input required readOnly={Boolean(editingUser)} value={userForm.username} onChange={e=>setUserForm({...userForm,username:e.target.value})} placeholder="contoh: kasir01"/></label>
     <label>Nama lengkap<input value={userForm.name} onChange={e=>setUserForm({...userForm,name:e.target.value})} placeholder="Nama tampilan"/></label>
     <label>{editingUser?'Password baru (opsional)':'Password *'}<input type="password" required={!editingUser} value={userForm.password} onChange={e=>setUserForm({...userForm,password:e.target.value})} placeholder={editingUser?'Kosongkan jika tidak diubah':'Minimal 4 karakter'}/></label>
     <div className="two-fields">
      <label>Peran<select value={userForm.role} onChange={e=>setUserForm({...userForm,role:e.target.value})}><option value="user">Pengguna (user)</option><option value="admin">Administrator (admin)</option></select></label>
      <label>Status<select value={userForm.active?'true':'false'} onChange={e=>setUserForm({...userForm,active:e.target.value==='true'})}><option value="true">Aktif</option><option value="false">Nonaktif</option></select></label>
     </div>
     <button className="btn-primary full" disabled={busy}>{busy?'Menyimpan...':editingUser?'Simpan perubahan':'Tambah pengguna'} <ArrowRight size={16}/></button>
    </form>
    <div className="panel">
     <div className="panel-title"><h2>Daftar pengguna ({adminUsers.length})</h2></div>
     {adminUsers.map(u=>{const isSelf=String(u.username).toLowerCase()===String(session.username).toLowerCase();return <div className="user-row" key={u.username}><div className="invoice-symbol"><Shield/></div><div><b>{u.name||u.username}</b><span>@{u.username} · {u.active!==false?'Aktif':'Nonaktif'}</span></div><span className={`role-pill${u.active===false?' role-pill-muted':''}`}>{u.role}</span><div className="invoice-actions"><button type="button" title="Edit pengguna" onClick={()=>editUserRow(u)}><Pencil/></button><button type="button" title={isSelf?'Tidak dapat menghapus akun sendiri':'Hapus pengguna'} disabled={isSelf} onClick={()=>deleteUser(u.username)}><Trash2/></button></div></div>})}
    </div>
   </div>}
  </section>}
  </main>
  <footer><a className="brand" href="#" onClick={e=>{e.preventDefault();navigate('home')}}><span className="brand-mark"><ReceiptText size={16}/></span>Nota<span>Flow</span></a><span>© {new Date().getFullYear()} NotaFlow. Dibuat untuk bisnis yang terus tumbuh.</span><button onClick={()=>session?signOut():navigate('login')}>{session?<><LogOut size={15}/> Keluar</>:'Masuk'}</button></footer>
  <nav className="mobile-bar" aria-label="Navigasi mobile">
   {session?<>
    <button className={activePage==='dashboard'?'active':''} onClick={()=>navigate('dashboard')}><ReceiptText size={19}/><span>Nota</span></button>
    <button className={activePage==='reports'?'active':''} onClick={()=>navigate('reports')}><BarChart3 size={19}/><span>Laporan</span></button>
    <button className={`mobile-bar-primary${activePage==='editor'?' active':''}`} onClick={newInvoice}><Plus size={20}/><span>Buat</span></button>
    <button className={activePage==='user'?'active':''} onClick={openUserMenu}><Users size={19}/><span>User</span></button>
    <button onClick={signOut}><LogOut size={19}/><span>Keluar</span></button>
   </>:<>
    <button className={activePage==='home'?'active':''} onClick={()=>navigate('home')}><Home size={19}/><span>Beranda</span></button>
    <button className={activePage==='about'?'active':''} onClick={()=>navigate('about')}><Info size={19}/><span>Tentang</span></button>
    <button className={`mobile-bar-primary${activePage==='login'?' active':''}`} onClick={()=>navigate('login')}><Shield size={19}/><span>Masuk</span></button>
   </>}
  </nav>
 </div>;
}
export default App;
