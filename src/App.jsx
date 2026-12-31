import React, {useEffect, useMemo, useRef, useState} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import gsap from 'gsap';
import {FileText, Plus, Search, LogOut, Download, Printer, Trash2, Pencil, Shield, CloudDownload, Upload, Menu, X, ArrowRight, CheckCircle2, ReceiptText, Home, Info, BarChart3, Users, Smartphone, Eye} from 'lucide-react';
import {api} from './api';
import {TEMPLATES, money, parseIdNumber, formatIdNumber, toYmd, formatDateId, total, triggerDownload, makePdf, makeReportPdf, printInvoice, renderInvoiceHtml, INVOICE_PRINT_CSS, compressLogoFile} from './templates';

const dummyLogo = (label, bg='#082449', fg='#8ce1c2') => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${bg}"/><circle cx="32" cy="32" r="22" fill="none" stroke="${fg}" stroke-width="2.5" stroke-opacity="0.45"/><text x="32" y="39" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="22" fill="${fg}">${label}</text></svg>`)}`;
const blank = () => ({invoiceId:'', businessName:'', businessAddress:'', businessPhone:'', businessLogo:'', customerName:'', customerAddress:'', customerPhone:'', invoiceDate:toYmd(new Date()), notes:'', template:'navy-corporate', items:[{name:'',qty:1,price:''}]});
function downloadJSON(data,name='notaflow-backup.json'){triggerDownload(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),name);}

function App(){
 const [session,setSession]=useState(()=>{try{return JSON.parse(localStorage.getItem('nf-session'))}catch{return null}});
 const [page,setPage]=useState('home'),[invoices,setInvoices]=useState([]),[editing,setEditing]=useState(null),[form,setForm]=useState(blank());
 const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[query,setQuery]=useState('');
 const [mobileNav,setMobileNav]=useState(false),[adminUsers,setAdminUsers]=useState([]);
 const [editingUser,setEditingUser]=useState(null),[userForm,setUserForm]=useState({username:'',name:'',password:'',role:'user',active:true});
 const [profileForm,setProfileForm]=useState({name:'',defaultBusinessName:'',defaultBusinessAddress:'',defaultBusinessPhone:'',defaultBusinessLogo:'',defaultTemplate:'navy-corporate'});
 const [previewInv,setPreviewInv]=useState(null),[previewCat,setPreviewCat]=useState('all');
 const [tplFilter,setTplFilter]=useState('all'),[tplSearch,setTplSearch]=useState('');
 const [userTplCat,setUserTplCat]=useState('all'),[userTplSearch,setUserTplSearch]=useState('');
 const [editorTplCat,setEditorTplCat]=useState('all');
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
 const visibleTemplates=useMemo(()=>TEMPLATES.filter(t=>(tplFilter==='all'||t.category===tplFilter)&&(t.name+' '+t.desc+' '+t.layout+' '+t.category).toLowerCase().includes(tplSearch.toLowerCase())),[tplFilter,tplSearch]);
 const userFilteredTemplates=useMemo(()=>TEMPLATES.filter(t=>(userTplCat==='all'||t.category===userTplCat)&&(t.name+' '+t.desc+' '+t.layout+' '+t.category).toLowerCase().includes(userTplSearch.toLowerCase())),[userTplCat,userTplSearch]);
 const editorFilteredTemplates=useMemo(()=>TEMPLATES.filter(t=>editorTplCat==='all'||t.category===editorTplCat||t.id===form.template),[editorTplCat,form.template]);
 const previewFilteredTemplates=useMemo(()=>previewInv?TEMPLATES.filter(t=>previewCat==='all'||t.category===previewCat||t.id===previewInv.template):TEMPLATES,[previewCat,previewInv]);
 const templateCategories=useMemo(()=>['all','Kuliner','Otomotif','Retail','Jasa','Logistik','Korporat'],[]);
 const sampleByCategory={
  Kuliner:{businessName:'Kopi Senja Nusantara',businessAddress:'Jl. Diponegoro No. 45, Bandung',businessPhone:'081234567890',businessLogo:dummyLogo('KS','#3b2314','#f59e0b'),customerName:'Rina Pratama',customerAddress:'Jl. Dago No. 12, Bandung',customerPhone:'081987654321',items:[{name:'Paket Coffee Break 20 Pax',qty:1,price:1200000},{name:'Kue Tampah Tradisional',qty:2,price:250000}]},
  Otomotif:{businessName:'Bengkel Maju Jaya Motor',businessAddress:'Jl. Majapahit No. 88, Semarang',businessPhone:'081398765432',businessLogo:dummyLogo('MJ','#0f172a','#f97316'),customerName:'Budi Santoso',customerAddress:'Jl. Pandanaran No. 5, Semarang',customerPhone:'081223344556',items:[{name:'Servis Berkala & Tune Up',qty:1,price:350000},{name:'Ganti Oli & Filter Mesin',qty:1,price:275000}]},
  Retail:{businessName:'Toko Berkah Makmur',businessAddress:'Jl. Malioboro No. 19, Yogyakarta',businessPhone:'082145678910',businessLogo:dummyLogo('BM','#166534','#a3e635'),customerName:'Siti Aminah',customerAddress:'Jl. Kaliurang Km 5, Sleman',customerPhone:'085678901234',items:[{name:'Paket Sembako Grosir',qty:2,price:450000},{name:'Beras Premium 10 Kg',qty:3,price:155000}]},
  Jasa:{businessName:'Laundry & Studio Kilat',businessAddress:'Jl. Sudirman No. 102, Jakarta',businessPhone:'085712345678',businessLogo:dummyLogo('LK','#0369a1','#38bdf8'),customerName:'Andi Wijaya',customerAddress:'Jl. Gatot Subroto No. 8, Jakarta',customerPhone:'081345678901',items:[{name:'Cuci Setrika Express 12 Kg',qty:1,price:180000},{name:'Cuci Bedcover King',qty:2,price:55000}]},
  Logistik:{businessName:'Ekspedisi Cepat Slamet',businessAddress:'Jl. Ahmad Yani No. 14, Surabaya',businessPhone:'081122334455',businessLogo:dummyLogo('EC','#082449','#38bdf8'),customerName:'PT Sinar Abadi',customerAddress:'Kawasan Industri Rungkut Blok C-4',customerPhone:'0318456789',items:[{name:'Jasa Angkut Pick Up Dalam Kota',qty:1,price:450000},{name:'Bongkar Muat Barang',qty:2,price:100000}]},
  Korporat:{businessName:'Klinik & Konsultan Prima',businessAddress:'Jl. Asia Afrika No. 60, Bandung',businessPhone:'0227123456',businessLogo:dummyLogo('KP','#064e3b','#34d399'),customerName:'Dewi Lestari',customerAddress:'Jl. Riau No. 31, Bandung',customerPhone:'081765432109',items:[{name:'Pemeriksaan & Konsultasi',qty:1,price:300000},{name:'Paket Pemeriksaan Lab',qty:1,price:420000}]}
 };
 const reportInvoices=useMemo(()=>invoices.filter(x=>{
  const d=toYmd(x.invoiceDate), text=(x.invoiceId+' '+x.businessName+' '+(x.customerName||'')).toLowerCase();
  return (!reportFrom||d>=reportFrom)&&(!reportTo||d<=reportTo)&&text.includes(reportSearch.toLowerCase());
 }).sort((a,b)=>toYmd(b.invoiceDate).localeCompare(toYmd(a.invoiceDate))),[invoices,reportFrom,reportTo,reportSearch]);
 const reportTotal=useMemo(()=>reportInvoices.reduce((sum,x)=>sum+total(x),0),[reportInvoices]);
 const reportFilterLabel=[reportFrom&&`dari ${reportFrom}`,reportTo&&`sampai ${reportTo}`,reportSearch&&`kata kunci "${reportSearch}"`].filter(Boolean).join(', ');
 const signIn=async e=>{e.preventDefault();setBusy(true);setError('');setNotice('');try{const s=await api.login(username,password);const next={...s,username:s.username||username};localStorage.setItem('nf-session',JSON.stringify(next));setSession(next);navigate('dashboard');}catch(e){setError(e.message)}finally{setBusy(false)}};
 const signOut=()=>{localStorage.removeItem('nf-session');setSession(null);setInvoices([]);setAdminUsers([]);navigate('home');};
 const newInvoice=()=>{setEditing(null);setForm({...blank(),invoiceId:`NF-${Date.now().toString().slice(-8)}`,businessName:session?.defaultBusinessName||'',businessAddress:session?.defaultBusinessAddress||'',businessPhone:session?.defaultBusinessPhone||'',businessLogo:session?.defaultBusinessLogo||'',template:session?.defaultTemplate||'navy-corporate'});navigate('editor');};
 const editInvoice=inv=>{setEditing(inv.invoiceId);setForm({...inv,template:inv.template||session?.defaultTemplate||'navy-corporate',invoiceDate:toYmd(inv.invoiceDate)||toYmd(new Date()),items:(inv.items||[]).map(x=>({name:x.name||'',qty:parseIdNumber(x.qty)||1,price:parseIdNumber(x.price)}))});navigate('editor');};
 const saveInvoice=async e=>{
  e.preventDefault();
  if(!form.businessName.trim()||!form.businessAddress.trim()){setError('Nama usaha dan alamat wajib diisi.');return;}
  const normalizedItems=form.items.map(x=>({name:String(x.name||'').trim(),qty:parseIdNumber(x.qty),price:parseIdNumber(x.price)}));
  if(!normalizedItems.length||normalizedItems.some(x=>!x.name||x.qty<=0||x.price<0)){setError('Lengkapi item, jumlah, dan harga dengan benar.');return;}
  const payload={...form,template:form.template||session?.defaultTemplate||'navy-corporate',invoiceDate:toYmd(form.invoiceDate)||toYmd(new Date()),items:normalizedItems};
  setBusy(true);setError('');setNotice('');try{await api.save(session.token,payload);await refresh();navigate('dashboard');setNotice(editing?'Nota berhasil diperbarui.':'Nota berhasil disimpan.');}catch(e){setError(e.message)}finally{setBusy(false)}
 };
 const downloadInvoicePdf=inv=>{setError('');try{makePdf(inv,inv.template||session?.defaultTemplate);setNotice(`PDF ${inv.invoiceId} berhasil diunduh.`);}catch(err){setError('Gagal mengunduh PDF: '+(err?.message||'kesalahan tidak dikenal'));}};
 const downloadReportPdf=()=>{setError('');try{makeReportPdf(reportInvoices,reportFilterLabel);setNotice('Laporan PDF berhasil diunduh.');}catch(err){setError('Gagal mengunduh laporan PDF: '+(err?.message||'kesalahan tidak dikenal'));}};
 const deleteInvoice=async id=>{if(!confirm('Hapus nota ini?'))return;setError('');setNotice('');try{await api.remove(session.token,id);setInvoices(v=>v.filter(x=>x.invoiceId!==id));setNotice('Nota berhasil dihapus.');}catch(e){setError(e.message)}};
 const backup=async()=>{setError('');setNotice('');try{const data=await api.backup(session.token);downloadJSON(data,`notaflow-backup-${session.username}.json`);setNotice('Backup JSON berhasil diunduh.');}catch(e){setError(e.message)}};
 const restore=async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;setError('');setNotice('');try{const data=JSON.parse(await file.text());const result=await api.restore(session.token,data);setNotice(`Restore selesai: ${result.inserted} nota ditambahkan, ${result.skipped} duplikat dilewati.`);await refresh()}catch(err){setError(err?.message||'File backup tidak valid atau restore gagal.')}};
 const isAdmin=Boolean(session&&String(session.role||'').toLowerCase()==='admin');
 const resetUserForm=()=>{setEditingUser(null);setUserForm({username:'',name:'',password:'',role:'user',active:true});};
 const openUserMenu=async()=>{
  if(!session)return;
  setError('');setNotice('');
  setProfileForm({name:session.name||session.username,defaultBusinessName:session.defaultBusinessName||'',defaultBusinessAddress:session.defaultBusinessAddress||'',defaultBusinessPhone:session.defaultBusinessPhone||'',defaultBusinessLogo:session.defaultBusinessLogo||'',defaultTemplate:session.defaultTemplate||'navy-corporate'});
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
 const handleLogoPick=async(e,onDone)=>{
  const file=e.target.files?.[0];e.target.value='';if(!file)return;
  setError('');
  try{const dataUrl=await compressLogoFile(file);onDone(dataUrl);}catch(err){setError(err?.message||'Gagal memproses logo.');}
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
  {activePage==='home'&&<><section className="hero" ref={hero}><div className="eyebrow"><span className="pulse"></span> NOTA GENERATOR · SIMPLE & PROFESSIONAL</div><h1>Buat nota rapi.<br/><em>Bisnis makin</em> <span>percaya diri.</span></h1><p className="hero-copy">Kelola transaksi dengan nota digital yang profesional. Buat, edit, cetak, dan unduh nota PDF dalam satu tempat.</p><div className="hero-actions"><button className="btn-primary" onClick={()=>navigate(session?'dashboard':'login')}>Mulai gunakan <ArrowRight size={17}/></button><button className="btn-ghost" onClick={()=>navigate('about')}>Pelajari fitur</button></div><div className="hero-note"><CheckCircle2 size={16}/> Satu kali bayar · akses penuh selamanya</div>
   <div className="preview-wrap"><div className="preview-glow"></div><div className="receipt-preview"><div className="rp-wave-top"></div><div className="rp-body"><div className="rp-head"><div className="rp-brand"><img className="rp-logo-img" src={dummyLogo('KS','#082449','#8ce1c2')} alt="Logo Kopi Senja Nusantara"/><div><h3>Kopi Senja Nusantara</h3><p>Jl. Diponegoro No. 45, Bandung</p><p>Telp / HP: 081234567890</p></div></div><div className="rp-card"><b>NOTA INVOICE</b><span>No. NF-261208</span><small>18 Des 2026</small></div></div><div className="rp-cust"><b>Rina Pratama</b><small>Jl. Dago No. 12, Bandung · Telp / HP: 081987654321</small></div><div className="rp-table"><div className="rp-th"><span>No</span><span>Deskripsi Item</span><span>Qty</span><span>Subtotal</span></div><div className="rp-tr"><span>1</span><b>Paket Coffee Break 20 Pax</b><span>1</span><span>Rp1.200.000</span></div><div className="rp-tr"><span>2</span><b>Kue Tampah Tradisional</b><span>2</span><span>Rp500.000</span></div></div><div className="rp-total-wrap"><div className="rp-total-pill"><span>TOTAL</span><b>Rp1.700.000</b></div></div><div className="rp-thanks">Terima kasih telah berkunjung dan memesan di Kopi Senja Nusantara.<div className="rp-thanks-line"></div></div><div className="rp-badges"><span>Bahan Berkualitas</span><span>Higienis &amp; Segar</span><span>Pelayanan Ramah</span></div></div><div className="rp-wave-bot"></div></div></div>
  </section>
  <section className="showcase-section">
   <div className="showcase-head">
    <div><div className="eyebrow">KOLEKSI TEMPLATE PDF INDONESIA</div><h2>{TEMPLATES.length} pilihan desain nota <span>per kategori usaha.</span></h2><p className="muted">Tersedia {TEMPLATES.length} template dengan 20 gaya layout &amp; palet warna berbeda yang disesuaikan untuk sektor usaha di Indonesia. Klik kartu untuk preview langsung.</p></div>
    <button type="button" className="btn-outline" onClick={()=>navigate(session?'user':'login')}>{session?'Atur default di User':'Masuk & pilih template'} <ArrowRight size={15}/></button>
   </div>
   <div className="showcase-controls">
    <div className="tpl-pills">{templateCategories.map(c=><button type="button" key={c} className={`tpl-pill${tplFilter===c?' active':''}`} onClick={()=>setTplFilter(c)}>{c==='all'?`Semua (${TEMPLATES.length})`:c}</button>)}</div>
    <div className="searchbox"><Search size={16}/><input value={tplSearch} onChange={e=>setTplSearch(e.target.value)} placeholder="Cari usaha, warna, atau layout..."/></div>
   </div>
   <div className="showcase-grid">
    {visibleTemplates.map((t,idx)=>{const samp=sampleByCategory[t.category]||sampleByCategory.Kuliner;return <article className="showcase-card" key={t.id} onClick={()=>setPreviewInv({invoiceId:`NF-2612${String(idx+1).padStart(3,'0')}`,...samp,invoiceDate:'2026-12-18',notes:'Contoh tampilan nota sesuai kategori bisnis Anda.',template:t.id})}>
     <div className={`sc-mini sc-layout-${t.layout}`} style={{background:t.hex.bg,borderColor:`${t.hex.a}66`,'--sc-p':t.hex.p,'--sc-a':t.hex.a,'--sc-s':t.hex.s}}>
      <div className="sc-mini-top" style={{background:t.hex.p,borderBottom:`3px solid ${t.hex.a}`}}>
       <span style={{color:'#fff'}}>NOTA</span>
       <i style={{background:t.hex.a}}/>
      </div>
      <div className="sc-mini-lines">
       <span style={{background:t.hex.p,width:'62%'}}/>
       <span style={{background:t.hex.s,width:'100%',height:'14px'}}/>
       <span style={{background:t.hex.p,width:'42%',marginLeft:'auto'}}/>
      </div>
     </div>
     <div className="sc-info">
      <div className="sc-top-meta"><span className="sc-cat">{t.category}</span><span className="sc-lay">{t.layout}</span></div>
      <b>{t.name}</b>
      <small>{t.desc}</small>
     </div>
     <span className="sc-cta"><Eye size={14}/> Preview</span>
    </article>;})}
   </div>
  </section></>}
  {activePage==='about'&&<section className="content-page">
   <div className="eyebrow">TENTANG NOTAFLOW</div>
   <h1>Semua kebutuhan nota,<br/><span>dalam satu sistem.</span></h1>
   <p className="hero-copy">NotaFlow adalah sistem nota generator online berbasis web &amp; PWA dengan penyimpanan Google Sheets (Apps Script) yang dirancang khusus untuk UMKM dan bisnis di Indonesia—cepat, aman per akun, dan responsif di semua perangkat.</p>
   <div className="feature-grid">
    <article><ReceiptText/><h3>Nota dinamis &amp; data opsional lengkap</h3><p>Item fleksibel dengan formatter angka Indonesia, ditambah logo usaha, No. HP usaha, serta alamat &amp; No. HP pelanggan yang opsional—hanya tampil di nota bila diisi.</p></article>
    <article><Eye/><h3>{TEMPLATES.length} template &amp; 20 gaya layout</h3><p>Filter {TEMPLATES.length} desain nota sesuai kategori bisnis Indonesia (Kuliner, Otomotif, Retail, Jasa, Logistik, Korporat), preview langsung sebelum simpan, lalu cetak atau unduh PDF.</p></article>
    <article><Users/><h3>Default toko, logo &amp; menu User terpadu</h3><p>Simpan default nama usaha, alamat, nomor telepon, logo, dan template pilihan agar otomatis terisi saat membuat nota. Admin mengelola CRUD akun di menu yang sama.</p></article>
    <article><BarChart3/><h3>Laporan &amp; cetak PDF massal</h3><p>Pantau jumlah nota, total transaksi, dan rata-rata per nota berdasarkan filter tanggal/kata kunci, lalu cetak seluruh hasil filter ke satu PDF.</p></article>
    <article><Shield/><h3>Privasi &amp; keamanan akun</h3><p>Tanpa registrasi publik. Setiap akun hanya dapat mengakses nota miliknya dengan validasi pemilik, hash password salted SHA-256, dan sesi token di backend.</p></article>
    <article><CloudDownload/><h3>Backup, restore &amp; retensi 30 hari</h3><p>Cadangkan nota ke JSON dan pulihkan secara merge tanpa duplikasi (`invoiceId`). Nota otomatis dihapus permanen 30 hari setelah dibuat untuk menjaga performa.</p></article>
   </div>
   <div className="about-details">
    <div className="panel">
     <h2>Contoh identitas &amp; logo pada nota</h2>
     <p className="muted small" style={{margin:'4px 0 14px'}}>Logo usaha, No. HP usaha, serta alamat &amp; No. HP pelanggan bersifat opsional dan otomatis tampil di nota bila diisi.</p>
     <div className="about-sample-nota">
      <div className="asn-head">
       <img src={dummyLogo('BM','#166534','#a3e635')} alt="Dummy Logo Toko Berkah Makmur"/>
       <div><b>Toko Berkah Makmur</b><span>Jl. Malioboro No. 19, Yogyakarta</span><span>Telp / HP: 082145678910</span></div>
       <span className="asn-badge">NOTA INVOICE</span>
      </div>
      <div className="asn-cust"><b>Kepada: Siti Aminah</b><span>Jl. Kaliurang Km 5, Sleman · Telp / HP: 085678901234</span></div>
     </div>
    </div>
    <div className="panel">
     <h2>Alur penggunaan sistem</h2>
     <ol className="about-list">
      <li><b>Masuk akun terdaftar:</b> Login menggunakan username dan password yang diaktifkan oleh administrator.</li>
      <li><b>Atur profil, logo &amp; default nota:</b> Buka menu <b>User</b> untuk menyimpan default nama usaha, alamat, No. HP (opsional), logo usaha (opsional), dan 1 dari {TEMPLATES.length} template nota.</li>
      <li><b>Buat &amp; preview nota:</b> Isi data pelanggan (termasuk alamat &amp; No. HP opsional) dan item, cek tampilan lewat tombol <b>Preview</b>, lalu simpan ke Google Sheets.</li>
      <li><b>Unduh, cetak &amp; laporan:</b> Unduh PDF satuan, cetak langsung, atau saring riwayat transaksi di menu <b>Laporan</b>.</li>
      <li><b>Backup berkala:</b> Gunakan tombol <b>Backup</b> JSON sebelum masa retensi 30 hari berakhir untuk arsip jangka panjang.</li>
     </ol>
    </div>
   </div>
   <div className="price-panel"><div><div className="eyebrow">PEMBAYARAN SEKALI · AKTIVASI MANUAL</div><h2>Rp25.000 <small>/ akses selamanya</small></h2><p>Konfirmasi pembayaran dan aktivasi akun dilakukan melalui WhatsApp. Tersedia juga layanan custom desain nota atau pembuatan sistem lainnya.</p></div><a className="btn-primary" href="https://wa.me/6281327623942?text=Halo%2C%20saya%20ingin%20berlangganan%20NotaFlow" target="_blank" rel="noreferrer">Konfirmasi WhatsApp <ArrowRight size={16}/></a></div>
  </section>}
  {activePage==='login'&&!session&&<section className="auth-layout"><div><div className="eyebrow">SELAMAT DATANG KEMBALI</div><h1>Masuk ke<br/><span>ruang nota Anda.</span></h1><p className="hero-copy">Akun dibuat dan dikelola oleh administrator. Tidak tersedia pendaftaran publik.</p></div><form className="auth-card" onSubmit={signIn}><div className="auth-icon"><Shield/></div><h2>Masuk akun</h2><label>Username<input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" required placeholder="Username"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required placeholder="Password"/></label>{error&&<p className="error">{error}</p>}<button className="btn-primary full" disabled={busy}>{busy?'Memeriksa...':'Masuk ke NotaFlow'} <ArrowRight size={16}/></button><p className="muted small">Hanya akun terdaftar yang dapat masuk.</p></form></section>}
  {session&&activePage==='dashboard'&&<section className="dashboard"><div className="dash-head"><div><div className="eyebrow">WORKSPACE</div><h1>Nota <span>Anda.</span></h1><p className="muted">Halo, {session.name||session.username}. Kelola nota transaksi Anda.</p></div><div className="dash-actions"><button className="btn-outline" onClick={()=>navigate('reports')}><ReceiptText size={16}/> Laporan</button><button className="btn-outline" onClick={backup}><Download size={16}/> Backup</button><label className="btn-outline upload-label"><Upload size={16}/> Restore<input type="file" accept="application/json,.json" onChange={restore}/></label><button className="btn-primary" onClick={newInvoice}><Plus size={17}/> Buat nota</button></div></div>
   {notice&&<div className="notice notice-success">{notice}<button onClick={()=>setNotice('')}>Tutup</button></div>}
   {error&&<div className="notice">{error}<button onClick={()=>setError('')}>Tutup</button></div>}
   <div className="stats-row"><div className="stat"><span>Total nota</span><b>{invoices.length}</b></div><div className="stat"><span>Nilai transaksi</span><b>{money(invoices.reduce((s,x)=>s+total(x),0))}</b></div><div className="stat"><span>Akun</span><b>{session.role==='admin'?'Administrator':'Pengguna'}</b></div></div>
   <div className="list-head"><h2>Riwayat nota</h2><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari nota atau pelanggan..."/></div></div>
   <div className="invoice-list">{visible.length?visible.map(inv=><motion.article layout key={inv.invoiceId} className="invoice-card"><div className="invoice-symbol"><FileText/></div><div className="invoice-info"><b>{inv.businessName}</b><span>{inv.invoiceId} · {inv.customerName||'Tanpa nama pelanggan'} · {formatDateId(inv.invoiceDate)}</span></div><strong>{money(total(inv))}</strong><div className="invoice-actions"><button type="button" title="Preview nota" onClick={()=>setPreviewInv({...inv,template:inv.template||session?.defaultTemplate||'navy-corporate'})}><Eye/></button><button type="button" title="Unduh PDF" onClick={()=>downloadInvoicePdf(inv)}><Download/></button><button type="button" title="Cetak" onClick={()=>printInvoice(inv,inv.template||session?.defaultTemplate)}><Printer/></button><button type="button" title="Edit" onClick={()=>editInvoice(inv)}><Pencil/></button><button type="button" title="Hapus" onClick={()=>deleteInvoice(inv.invoiceId)}><Trash2/></button></div></motion.article>):<div className="empty"><ReceiptText size={30}/><b>Belum ada nota</b><span>Nota yang Anda buat akan tampil di sini.</span><button className="btn-primary" onClick={newInvoice}><Plus size={16}/> Buat nota pertama</button></div>}</div>
   {isAdmin&&<button className="admin-link" onClick={openUserMenu}><Shield size={16}/> Buka menu User &amp; kelola pengguna <ArrowRight size={15}/></button>}
  </section>}
  {session&&activePage==='editor'&&<section className="editor-page"><div className="editor-head"><div><div className="eyebrow">{editing?'EDIT NOTA':'NOTA BARU'}</div><h1>{editing?'Perbarui':'Buat'} <span>nota.</span></h1></div><div className="dash-actions"><button type="button" className="btn-outline" onClick={()=>setPreviewInv({...form,template:form.template||session?.defaultTemplate||'navy-corporate'})}><Eye size={16}/> Preview nota</button><button type="button" className="btn-outline" onClick={()=>navigate('dashboard')}>Kembali</button></div></div>{error&&<div className="notice">{error}<button onClick={()=>setError('')}>Tutup</button></div>}<form onSubmit={saveInvoice}><div className="editor-grid"><div className="panel"><h2>Informasi usaha</h2><label>Nama usaha *<input required value={form.businessName} onChange={e=>setForm({...form,businessName:e.target.value})} placeholder="Nama toko / usaha"/></label><label>Alamat usaha *<textarea required value={form.businessAddress} onChange={e=>setForm({...form,businessAddress:e.target.value})} placeholder="Alamat lengkap usaha"/></label><label>No. HP / Telepon usaha (opsional)<input type="tel" value={form.businessPhone||''} onChange={e=>setForm({...form,businessPhone:e.target.value})} placeholder="Contoh: 081234567890 (kosongkan jika tidak perlu)"/></label><div className="tpl-section"><span className="tpl-label">Logo usaha (opsional)</span><div className="logo-upload-box">{form.businessLogo?<img className="logo-thumb" src={form.businessLogo} alt="Logo usaha"/>:<div className="logo-placeholder"><ReceiptText size={20}/></div>}<div className="logo-actions"><label className="btn-outline upload-label"><Upload size={15}/> {form.businessLogo?'Ganti logo':'Upload logo'}<input type="file" accept="image/*" onChange={e=>handleLogoPick(e,url=>setForm(f=>({...f,businessLogo:url})))}/></label>{form.businessLogo&&<button type="button" className="btn-ghost" onClick={()=>setForm(f=>({...f,businessLogo:''}))}>Hapus</button>}</div></div></div><div className="two-fields"><label>Nama pelanggan<input value={form.customerName} onChange={e=>setForm({...form,customerName:e.target.value})} placeholder="Nama pelanggan"/></label><label>No. HP / Telepon pelanggan (opsional)<input type="tel" value={form.customerPhone||''} onChange={e=>setForm({...form,customerPhone:e.target.value})} placeholder="Contoh: 081234567890"/></label></div><label>Alamat pelanggan (opsional)<textarea value={form.customerAddress||''} onChange={e=>setForm({...form,customerAddress:e.target.value})} placeholder="Alamat pelanggan (kosongkan jika tidak perlu)"/></label><div className="two-fields"><label>Tanggal<input type="date" value={form.invoiceDate} onChange={e=>setForm({...form,invoiceDate:e.target.value})}/></label><label>Nomor nota<input value={form.invoiceId} readOnly={Boolean(editing)} onChange={e=>setForm({...form,invoiceId:e.target.value})} required/></label></div><div className="tpl-section"><span className="tpl-label">Filter kategori bisnis</span><div className="tpl-pills" style={{marginBottom:'10px'}}>{templateCategories.map(c=><button type="button" key={c} className={`tpl-pill${editorTplCat===c?' active':''}`} onClick={()=>setEditorTplCat(c)}>{c==='all'?`Semua (${TEMPLATES.length})`:c}</button>)}</div><label style={{marginTop:0}}>Template nota ({editorFilteredTemplates.length} pilihan)<select value={form.template||'navy-corporate'} onChange={e=>setForm({...form,template:e.target.value})}>{editorFilteredTemplates.map(t=><option key={t.id} value={t.id}>[{t.category}] {t.name} — {t.layout}</option>)}</select></label></div><label>Catatan<textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Catatan tambahan (opsional)"/></label></div>
   <div className="panel items-panel"><div className="panel-title"><h2>Daftar item</h2><span>{form.items.length} item</span></div>{form.items.map((it,i)=><div className="item-row" key={i}><div className="item-index">{String(i+1).padStart(2,'0')}</div><div className="item-fields"><label>Nama item<input value={it.name} onChange={e=>setForm({...form,items:form.items.map((x,j)=>j===i?{...x,name:e.target.value}:x)})} placeholder="Nama produk / jasa" required/></label><div className="two-fields"><label>Jumlah<input type="text" inputMode="numeric" value={it.qty===''?'':formatIdNumber(it.qty)} onChange={e=>{const raw=e.target.value.replace(/\D/g,'');setForm({...form,items:form.items.map((x,j)=>j===i?{...x,qty:raw===''?'':Number(raw)}:x)});}} placeholder="1" required/></label><label>Harga satuan (Rp)<input type="text" inputMode="numeric" value={it.price===''?'':formatIdNumber(it.price)} onChange={e=>{const raw=e.target.value.replace(/\D/g,'');setForm({...form,items:form.items.map((x,j)=>j===i?{...x,price:raw===''?'':Number(raw)}:x)});}} placeholder="0" required/></label></div><div className="item-subtotal">Subtotal <b>{money(parseIdNumber(it.qty)*parseIdNumber(it.price))}</b></div></div><button type="button" className="remove-item" disabled={form.items.length===1} onClick={()=>setForm({...form,items:form.items.filter((_,j)=>j!==i)})}><Trash2 size={16}/></button></div>)}<button type="button" className="add-item" onClick={()=>setForm({...form,items:[...form.items,{name:'',qty:1,price:''}]})}><Plus size={16}/> Tambah item</button><div className="grand-total"><span>Total pembayaran</span><b>{money(total(form))}</b></div><div className="editor-submit-row"><button type="button" className="btn-outline" onClick={()=>setPreviewInv({...form,template:form.template||session?.defaultTemplate||'navy-corporate'})}><Eye size={16}/> Preview</button><button className="btn-primary" disabled={busy}>{busy?'Menyimpan...':'Simpan nota'} <ArrowRight size={16}/></button></div></div></div></form></section>}
  {session&&activePage==='reports'&&<section className="dashboard"><div className="dash-head"><div><div className="eyebrow">RINGKASAN TRANSAKSI</div><h1>Laporan <span>nota.</span></h1><p className="muted">Pantau jumlah nota dan nilai transaksi berdasarkan filter yang dipilih.</p></div><button className="btn-outline" onClick={()=>navigate('dashboard')}>Kembali ke dashboard</button></div>
   <div className="panel report-filters"><div className="panel-title"><h2>Filter laporan</h2><button className="btn-ghost" onClick={()=>{setReportFrom('');setReportTo('');setReportSearch('')}}>Reset filter</button></div><div className="report-filter-grid"><label>Dari tanggal<input type="date" value={reportFrom} onChange={e=>setReportFrom(e.target.value)}/></label><label>Sampai tanggal<input type="date" value={reportTo} onChange={e=>setReportTo(e.target.value)}/></label><label>Cari nota / usaha / pelanggan<input value={reportSearch} onChange={e=>setReportSearch(e.target.value)} placeholder="Ketik kata kunci..."/></label></div><p className="muted report-hint">Filter tanggal menggunakan tanggal nota. Daftar dan hasil cetak mengikuti filter aktif.</p></div>
   <div className="stats-row"><div className="stat"><span>Jumlah nota sesuai filter</span><b>{reportInvoices.length}</b></div><div className="stat"><span>Total transaksi sesuai filter</span><b>{money(reportTotal)}</b></div><div className="stat"><span>Rata-rata per nota</span><b>{money(reportInvoices.length?reportTotal/reportInvoices.length:0)}</b></div></div>
   <div className="list-head"><h2>Rincian nota ({reportInvoices.length})</h2><button type="button" className="btn-primary" disabled={!reportInvoices.length} onClick={downloadReportPdf}><Printer size={16}/> Cetak semua hasil filter</button></div>
   <div className="invoice-list">{reportInvoices.length?reportInvoices.map(inv=><article className="invoice-card" key={inv.invoiceId}><div className="invoice-symbol"><FileText/></div><div className="invoice-info"><b>{inv.businessName}</b><span>{inv.invoiceId} · {inv.customerName||'Tanpa nama pelanggan'} · {formatDateId(inv.invoiceDate)} · {(inv.items||[]).length} item</span></div><strong>{money(total(inv))}</strong><div className="invoice-actions"><button type="button" title="Preview nota" onClick={()=>setPreviewInv({...inv,template:inv.template||session?.defaultTemplate||'navy-corporate'})}><Eye/></button><button type="button" title="Unduh PDF" onClick={()=>downloadInvoicePdf(inv)}><Download/></button><button type="button" title="Cetak nota" onClick={()=>printInvoice(inv,inv.template||session?.defaultTemplate)}><Printer/></button></div></article>):<div className="empty"><ReceiptText size={30}/><b>Tidak ada nota pada filter ini</b><span>Coba ubah rentang tanggal atau kata kunci.</span></div>}</div>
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
     <label>Default No. HP / Telepon usaha (opsional)<input type="tel" value={profileForm.defaultBusinessPhone||''} onChange={e=>setProfileForm({...profileForm,defaultBusinessPhone:e.target.value})} placeholder="Contoh: 081234567890"/></label>
     <div className="tpl-section">
      <span className="tpl-label">Default logo toko / usaha (opsional)</span>
      <div className="logo-upload-box">
       {profileForm.defaultBusinessLogo?<img className="logo-thumb" src={profileForm.defaultBusinessLogo} alt="Default logo usaha"/>:<div className="logo-placeholder"><ReceiptText size={20}/></div>}
       <div className="logo-actions">
        <label className="btn-outline upload-label"><Upload size={15}/> {profileForm.defaultBusinessLogo?'Ganti logo':'Upload logo'}<input type="file" accept="image/*" onChange={e=>handleLogoPick(e,url=>setProfileForm(p=>({...p,defaultBusinessLogo:url})))}/></label>
        {profileForm.defaultBusinessLogo&&<button type="button" className="btn-ghost" onClick={()=>setProfileForm(p=>({...p,defaultBusinessLogo:''}))}>Hapus</button>}
       </div>
      </div>
     </div>
     <div className="tpl-section">
      <span className="tpl-label">Default template nota ({userFilteredTemplates.length} dari {TEMPLATES.length} pilihan)</span>
      <div className="tpl-pills" style={{marginBottom:'10px'}}>{templateCategories.map(c=><button type="button" key={c} className={`tpl-pill${userTplCat===c?' active':''}`} onClick={()=>setUserTplCat(c)}>{c==='all'?'Semua':c}</button>)}</div>
      <div className="searchbox" style={{width:'100%',marginBottom:'10px'}}><Search size={15}/><input value={userTplSearch} onChange={e=>setUserTplSearch(e.target.value)} placeholder="Cari nama template atau warna..."/></div>
      <div className="tpl-grid tpl-grid-scroll">{userFilteredTemplates.map(t=><button type="button" key={t.id} className={`tpl-card${profileForm.defaultTemplate===t.id?' active':''}`} onClick={()=>setProfileForm({...profileForm,defaultTemplate:t.id})}><div className="tpl-swatch" style={{background:t.hex.p}}><span style={{background:t.hex.a}}/></div><div><b>{t.name}</b><small>{t.category} · {t.layout}</small></div></button>)}</div>
     </div>
     <div className="editor-submit-row">
      <button type="button" className="btn-outline" onClick={()=>setPreviewInv({invoiceId:'NF-PREVIEW',businessName:profileForm.defaultBusinessName||'Nama Usaha Anda',businessAddress:profileForm.defaultBusinessAddress||'Alamat Usaha Anda',businessPhone:profileForm.defaultBusinessPhone||'',businessLogo:profileForm.defaultBusinessLogo||'',customerName:'Pelanggan Contoh',invoiceDate:toYmd(new Date()),notes:'Contoh tampilan nota sesuai template pilihan Anda.',template:profileForm.defaultTemplate,items:[{name:'Produk / Layanan Contoh',qty:1,price:250000}]})}><Eye size={16}/> Preview template</button>
      <button className="btn-primary" disabled={busy}>{busy?'Menyimpan...':'Simpan pengaturan'} <ArrowRight size={16}/></button>
     </div>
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
  {previewInv&&<div className="modal-backdrop" onClick={()=>setPreviewInv(null)}>
   <div className="modal-dialog" onClick={e=>e.stopPropagation()}>
    <div className="modal-head">
     <div><b>Preview Nota</b><span>{TEMPLATES.find(t=>t.id===(previewInv.template||'navy-corporate'))?.name}</span></div>
     <div className="modal-actions">
      <select value={previewInv.template||'navy-corporate'} onChange={e=>{const nextTpl=e.target.value;setPreviewInv({...previewInv,template:nextTpl});if(activePage==='editor')setForm(f=>({...f,template:nextTpl}));}}>{previewFilteredTemplates.map(t=><option key={t.id} value={t.id}>[{t.category}] {t.name}</option>)}</select>
      <button type="button" className="btn-outline" onClick={()=>downloadInvoicePdf(previewInv)}><Download size={15}/> PDF</button>
      <button type="button" className="btn-outline" onClick={()=>printInvoice(previewInv,previewInv.template)}><Printer size={15}/> Cetak</button>
      <button type="button" className="btn-outline" onClick={()=>setPreviewInv(null)} aria-label="Tutup"><X size={16}/></button>
     </div>
    </div>
    <div className="modal-filter-bar">{templateCategories.map(c=><button type="button" key={c} className={`tpl-pill${previewCat===c?' active':''}`} onClick={()=>setPreviewCat(c)}>{c==='all'?'Semua':c}</button>)}</div>
    <iframe title="Preview Nota" className="modal-frame" srcDoc={`<!doctype html><html><head><meta charset="utf-8"><style>${INVOICE_PRINT_CSS}body{padding:16px;background:#e2e8f0}</style></head><body>${renderInvoiceHtml(previewInv,previewInv.template)}</body></html>`}/>
   </div>
  </div>}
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
