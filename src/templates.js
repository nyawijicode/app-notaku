import {jsPDF} from 'jspdf';
import autoTable from 'jspdf-autotable';

export const money = n => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(n)||0);

export const parseIdNumber = v => {
 if(typeof v==='number')return Number.isFinite(v)?Math.max(0,Math.round(v)):0;
 const digits=String(v??'').replace(/\D/g,'');
 return digits?Number(digits):0;
};

export const formatIdNumber = v => {
 if(v===''||v===null||v===undefined)return '';
 return new Intl.NumberFormat('id-ID',{maximumFractionDigits:0}).format(parseIdNumber(v));
};

export const toYmd = v => {
 if(!v)return '';
 const s=String(v).trim();
 if(/^\d{4}-\d{2}-\d{2}/.test(s))return s.slice(0,10);
 const d=new Date(s);
 if(isNaN(d.getTime()))return '';
 const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');
 return `${y}-${m}-${day}`;
};

export const formatDateId = (v, month='short') => {
 const ymd=toYmd(v);
 if(!ymd)return String(v||'-');
 const [y,m,d]=ymd.split('-').map(Number);
 return new Intl.DateTimeFormat('id-ID',{day:'numeric',month,year:'numeric'}).format(new Date(y,m-1,d));
};

export const total = inv => (inv.items||[]).reduce((s,x)=>s+parseIdNumber(x.qty)*parseIdNumber(x.price),0);

export function compressLogoFile(file){
 return new Promise((resolve,reject)=>{
  if(!file)return reject(new Error('File logo tidak dipilih.'));
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error('Gagal membaca file logo.'));
  reader.onload=()=>{
   const img=new Image();
   img.onerror=()=>reject(new Error('Format gambar logo tidak valid.'));
   img.onload=()=>{
    const max=150, ratio=Math.min(1,max/Math.max(img.width||1,img.height||1));
    const w=Math.max(1,Math.round(img.width*ratio)), h=Math.max(1,Math.round(img.height*ratio));
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const ctx=c.getContext('2d');ctx.drawImage(img,0,0,w,h);
    let out=c.toDataURL('image/png');
    if(out.length>42000)out=c.toDataURL('image/jpeg',0.82);
    if(out.length>42000)out=c.toDataURL('image/jpeg',0.6);
    if(out.length>44000)return reject(new Error('Ukuran logo terlalu besar. Gunakan gambar lebih sederhana.'));
    resolve(out);
   };
   img.src=String(reader.result||'');
  };
  reader.readAsDataURL(file);
 });
}

export function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

export function triggerDownload(blob,name){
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

export function getBusinessTheme(name=''){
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

export const TEMPLATES = [
 {id:'navy-corporate', name:'Navy Corporate', desc:'Pita geometris biru navy profesional', layout:'wave', primary:[8,36,73], accent:[25,118,210], soft:[241,245,249], paper:[255,255,255], hex:{p:'#082449', a:'#1976d2', s:'#f1f5f9', bg:'#ffffff', txt:'#0f172a', mut:'#475569'}},
 {id:'emerald-mint', name:'Emerald Mint', desc:'Modern dark header dengan aksen mint NotaFlow', layout:'band', primary:[11,18,32], accent:[140,225,194], soft:[240,253,249], paper:[255,255,255], hex:{p:'#0b1220', a:'#8ce1c2', s:'#f0fdf9', bg:'#ffffff', txt:'#0f172a', mut:'#475569'}},
 {id:'classic-paper', name:'Classic Paper', desc:'Kertas hangat minimalis dengan tipografi bersih', layout:'paper', primary:[24,37,45], accent:[140,201,178], soft:[235,233,225], paper:[245,243,237], hex:{p:'#18252d', a:'#8cc9b2', s:'#ebe9e1', bg:'#f5f3ed', txt:'#18252d', mut:'#64716c'}},
 {id:'royal-gold', name:'Royal Gold', desc:'Charcoal mewah dengan aksen emas elegan', layout:'frame', primary:[28,25,23], accent:[212,175,55], soft:[254,249,235], paper:[255,255,255], hex:{p:'#1c1917', a:'#d4af37', s:'#fef9eb', bg:'#ffffff', txt:'#1c1917', mut:'#57534e'}},
 {id:'crimson-bold', name:'Crimson Bold', desc:'Merah marun tegas dengan garis modern', layout:'wave', primary:[136,19,55], accent:[225,29,72], soft:[255,241,242], paper:[255,255,255], hex:{p:'#881337', a:'#e11d48', s:'#fff1f2', bg:'#ffffff', txt:'#1f2937', mut:'#6b7280'}},
 {id:'forest-green', name:'Forest Green', desc:'Hijau tua alami dengan aksen sage segar', layout:'band', primary:[20,83,45], accent:[34,197,94], soft:[240,253,244], paper:[255,255,255], hex:{p:'#14532d', a:'#22c55e', s:'#f0fdf4', bg:'#ffffff', txt:'#14532d', mut:'#4b5563'}},
 {id:'sunset-amber', name:'Sunset Amber', desc:'Coklat hangat dengan aksen amber cerah', layout:'frame', primary:[67,20,7], accent:[245,158,11], soft:[255,251,235], paper:[255,255,255], hex:{p:'#431407', a:'#f59e0b', s:'#fffbeb', bg:'#ffffff', txt:'#292524', mut:'#78716c'}},
 {id:'indigo-tech', name:'Indigo Tech', desc:'Indigo modern dengan sentuhan violet', layout:'wave', primary:[30,27,75], accent:[99,102,241], soft:[238,242,255], paper:[255,255,255], hex:{p:'#1e1b4b', a:'#6366f1', s:'#eef2ff', bg:'#ffffff', txt:'#0f172a', mut:'#475569'}},
 {id:'slate-minimal', name:'Slate Minimal', desc:'Monokrom slate bersih untuk dokumen formal', layout:'minimal', primary:[15,23,42], accent:[100,116,139], soft:[248,250,252], paper:[255,255,255], hex:{p:'#0f172a', a:'#64748b', s:'#f8fafc', bg:'#ffffff', txt:'#0f172a', mut:'#64748b'}},
 {id:'teal-ocean', name:'Teal Ocean', desc:'Teal segar dengan aksen cyan dinamis', layout:'band', primary:[19,78,74], accent:[20,184,166], soft:[240,253,250], paper:[255,255,255], hex:{p:'#134e4a', a:'#14b8a6', s:'#f0fdfa', bg:'#ffffff', txt:'#0f172a', mut:'#475569'}},
 {id:'cobalt-sidebar', name:'Cobalt Sidebar', desc:'Bilur vertikal cobalt & aksen sky modern', layout:'sidebar', primary:[29,78,216], accent:[56,189,248], soft:[239,246,255], paper:[255,255,255], hex:{p:'#1d4ed8', a:'#38bdf8', s:'#eff6ff', bg:'#ffffff', txt:'#0f172a', mut:'#475569'}},
 {id:'plum-luxury', name:'Plum Luxury', desc:'Header terbelah ungu plum & aksen rose', layout:'split', primary:[88,28,135], accent:[244,114,182], soft:[250,245,255], paper:[255,255,255], hex:{p:'#581c87', a:'#f472b6', s:'#faf5ff', bg:'#ffffff', txt:'#1f2937', mut:'#6b7280'}},
 {id:'espresso-craft', name:'Espresso Craft', desc:'Pita diagonal coklat espresso & karamel', layout:'ribbon', primary:[62,39,35], accent:[217,119,6], soft:[254,243,199], paper:[255,253,248], hex:{p:'#3e2723', a:'#d97706', s:'#fef3c7', bg:'#fffdf8', txt:'#292524', mut:'#78716c'}},
 {id:'olive-botanic', name:'Olive Botanic', desc:'Kotak terstruktur hijau zaitun & lime', layout:'gridbox', primary:[54,83,20], accent:[132,204,22], soft:[247,254,231], paper:[255,255,255], hex:{p:'#365314', a:'#84cc16', s:'#f7fee7', bg:'#ffffff', txt:'#1a2e05', mut:'#4d7c0f'}},
 {id:'midnight-cyan', name:'Midnight Cyan', desc:'Bingkai siku midnight & aksen cyan tajam', layout:'corner', primary:[15,23,42], accent:[6,182,212], soft:[236,254,255], paper:[255,255,255], hex:{p:'#0f172a', a:'#06b6d4', s:'#ecfeff', bg:'#ffffff', txt:'#0f172a', mut:'#475569'}},
 {id:'terracotta-warm', name:'Terracotta Warm', desc:'Sidebar terakota hangat & aksen persik', layout:'sidebar', primary:[154,52,18], accent:[251,146,60], soft:[255,247,237], paper:[255,255,255], hex:{p:'#9a3412', a:'#fb923c', s:'#fff7ed', bg:'#ffffff', txt:'#292524', mut:'#78716c'}},
 {id:'ocean-cobalt', name:'Ocean Cobalt', desc:'Header terbelah biru laut dalam & aqua', layout:'split', primary:[12,74,110], accent:[34,211,238], soft:[240,249,255], paper:[255,255,255], hex:{p:'#0c4a6e', a:'#22d3ee', s:'#f0f9ff', bg:'#ffffff', txt:'#0f172a', mut:'#475569'}},
 {id:'burgundy-classic', name:'Burgundy Classic', desc:'Pita burgundy klasik dengan aksen emas', layout:'ribbon', primary:[127,29,29], accent:[251,191,36], soft:[254,242,242], paper:[255,255,255], hex:{p:'#7f1d1d', a:'#fbbf24', s:'#fef2f2', bg:'#ffffff', txt:'#1f2937', mut:'#6b7280'}},
 {id:'charcoal-lime', name:'Charcoal Lime', desc:'Kotak kontras charcoal & neon lime', layout:'gridbox', primary:[24,24,27], accent:[163,230,53], soft:[244,244,245], paper:[255,255,255], hex:{p:'#18181b', a:'#a3e635', s:'#f4f4f5', bg:'#ffffff', txt:'#18181b', mut:'#52525b'}},
 {id:'sapphire-silver', name:'Sapphire Silver', desc:'Siku geometris biru safir & perak elegan', layout:'corner', primary:[30,58,138], accent:[148,163,184], soft:[239,246,255], paper:[255,255,255], hex:{p:'#1e3a8a', a:'#94a3b8', s:'#eff6ff', bg:'#ffffff', txt:'#0f172a', mut:'#475569'}},
 {id:'magenta-studio', name:'Magenta Studio', desc:'Sidebar magenta kreatif untuk studio & jasa', layout:'sidebar', primary:[131,24,67], accent:[236,72,153], soft:[253,242,248], paper:[255,255,255], hex:{p:'#831843', a:'#ec4899', s:'#fdf2f8', bg:'#ffffff', txt:'#1f2937', mut:'#6b7280'}},
 {id:'jade-modern', name:'Jade Modern', desc:'Header terbelah hijau giok & emerald', layout:'split', primary:[6,78,59], accent:[52,211,153], soft:[236,253,245], paper:[255,255,255], hex:{p:'#064e3b', a:'#34d399', s:'#ecfdf5', bg:'#ffffff', txt:'#064e3b', mut:'#475569'}},
 {id:'bronze-heritage', name:'Bronze Heritage', desc:'Pita perunggu klasik & pasir hangat', layout:'ribbon', primary:[69,26,3], accent:[245,158,11], soft:[254,249,235], paper:[255,252,245], hex:{p:'#451a03', a:'#f59e0b', s:'#fef9eb', bg:'#fffcf5', txt:'#292524', mut:'#78716c'}},
 {id:'steel-blue', name:'Steel Blue', desc:'Kotak baja biru & aksen ice blue rapi', layout:'gridbox', primary:[30,41,59], accent:[96,165,250], soft:[241,245,249], paper:[255,255,255], hex:{p:'#1e293b', a:'#60a5fa', s:'#f1f5f9', bg:'#ffffff', txt:'#0f172a', mut:'#475569'}},
 {id:'lavender-minimal', name:'Lavender Minimal', desc:'Siku ungu violet & aksen lavender lembut', layout:'corner', primary:[76,29,149], accent:[167,139,250], soft:[245,243,255], paper:[255,255,255], hex:{p:'#4c1d95', a:'#a78bfa', s:'#f5f3ff', bg:'#ffffff', txt:'#1e1b4b', mut:'#6b7280'}},
 ...[
  ['maritime-chevron','Maritime Chevron','Chevron biru maritim & cyan','chevron',[12,53,106],[39,158,255],[235,245,255],[255,255,255]],
  ['amber-duotone','Amber Duotone','Duotone coklat tua & emas amber','duotone',[69,26,3],[245,158,11],[255,251,235],[255,255,255]],
  ['mint-pill','Mint Pill','Header kapsul hijau tua & mint','pill',[6,78,59],[110,231,183],[236,253,245],[255,255,255]],
  ['ruby-stripe','Ruby Stripe','Garis ganda merah rubi & rose','stripe',[136,19,55],[251,113,133],[255,241,242],[255,255,255]],
  ['indigo-arch','Indigo Arch','Lengkung indigo & periwinkle','arch',[49,46,129],[129,140,248],[238,242,255],[255,255,255]],
  ['copper-wave','Copper Wave','Gelombang tembaga & oranye','wave',[124,45,18],[234,88,12],[255,247,237],[255,255,255]],
  ['pine-band','Pine Band','Pita penuh hijau pinus & lime','band',[20,83,45],[74,222,128],[240,253,244],[255,255,255]],
  ['ivory-paper','Ivory Paper','Kertas gading klasik & biru abu','paper',[30,41,59],[100,116,139],[241,245,249],[252,250,242]],
  ['obsidian-frame','Obsidian Frame','Bingkai obsidian & perak','frame',[17,24,39],[156,163,175],[243,244,246],[255,255,255]],
  ['graphite-minimal','Graphite Minimal','Minimalis grafit & abu sejuk','minimal',[39,39,42],[113,113,122],[244,244,245],[255,255,255]],
  ['cerulean-sidebar','Cerulean Sidebar','Sidebar biru cerah & sky','sidebar',[3,105,161],[56,189,248],[240,249,255],[255,255,255]],
  ['orchid-split','Orchid Split','Header terbelah anggrek & ungu','split',[112,26,117],[232,121,249],[253,244,255],[255,255,255]],
  ['mahogany-ribbon','Mahogany Ribbon','Pita sudut mahoni & emas','ribbon',[91,33,18],[217,119,6],[254,243,199],[255,253,248]],
  ['moss-gridbox','Moss Gridbox','Kotak lumut & hijau lembut','gridbox',[63,98,18],[163,230,53],[247,254,231],[255,255,255]],
  ['slate-corner','Slate Corner','Siku slate & biru es','corner',[15,23,42],[96,165,250],[239,246,255],[255,255,255]],
  ['berry-chevron','Berry Chevron','Chevron ungu beri & pink','chevron',[131,24,67],[244,114,182],[253,242,248],[255,255,255]],
  ['cocoa-duotone','Cocoa Duotone','Duotone kakao & krem hangat','duotone',[74,44,42],[212,163,115],[250,245,238],[255,255,255]],
  ['lagoon-pill','Lagoon Pill','Kapsul laguna & pirus','pill',[17,94,89],[45,212,191],[240,253,250],[255,255,255]],
  ['coral-stripe','Coral Stripe','Garis koral & merah muda','stripe',[159,18,57],[251,146,60],[255,241,242],[255,255,255]],
  ['cobalt-arch','Cobalt Arch','Lengkung cobalt & biru muda','arch',[30,64,175],[96,165,250],[239,246,255],[255,255,255]],
  ['spruce-wave','Spruce Wave','Gelombang cemara & mint','wave',[19,78,74],[52,211,153],[236,253,245],[255,255,255]],
  ['onyx-band','Onyx Band','Pita penuh onyx & emas','band',[24,24,27],[234,179,8],[254,252,232],[255,255,255]],
  ['parchment-paper','Parchment Paper','Kertas perkamen & sepia','paper',[68,64,60],[168,162,158],[245,245,244],[250,247,240]],
  ['wine-frame','Wine Frame','Bingkai merah anggur & emas','frame',[109,23,46],[245,158,11],[255,241,242],[255,255,255]],
  ['ash-minimal','Ash Minimal','Minimalis abu & biru tua','minimal',[51,65,85],[148,163,184],[248,250,252],[255,255,255]],
  ['denim-sidebar','Denim Sidebar','Sidebar biru denim & cyan','sidebar',[30,58,138],[34,211,238],[239,246,255],[255,255,255]],
  ['lilac-split','Lilac Split','Header terbelah lilac & violet','split',[91,33,182],[192,132,252],[245,243,255],[255,255,255]],
  ['rust-ribbon','Rust Ribbon','Pita sudut karat & amber','ribbon',[154,52,18],[251,191,36],[255,247,237],[255,255,255]],
  ['fern-gridbox','Fern Gridbox','Kotak pakis & hijau cerah','gridbox',[22,101,52],[74,222,128],[240,253,244],[255,255,255]],
  ['navy-corner','Navy Corner','Siku navy & biru langit','corner',[8,36,73],[56,189,248],[240,249,255],[255,255,255]],
  ['scarlet-chevron','Scarlet Chevron','Chevron merah scarlet & amber','chevron',[153,27,27],[248,113,113],[254,242,242],[255,255,255]],
  ['espresso-duotone','Espresso Duotone','Duotone espresso & tembaga','duotone',[62,39,35],[217,119,6],[254,243,199],[255,255,255]],
  ['aqua-pill','Aqua Pill','Kapsul aqua & biru laut','pill',[14,116,144],[103,232,249],[236,254,255],[255,255,255]],
  ['rose-stripe','Rose Stripe','Garis mawar & pink lembut','stripe',[157,23,77],[244,114,182],[253,242,248],[255,255,255]],
  ['royal-arch','Royal Arch','Lengkung biru royal & emas','arch',[29,78,216],[250,204,21],[239,246,255],[255,255,255]],
  ['amber-wave','Amber Wave','Gelombang amber & coklat','wave',[146,64,14],[251,191,36],[255,251,235],[255,255,255]],
  ['midnight-band','Midnight Band','Pita penuh midnight & cyan','band',[15,23,42],[6,182,212],[236,254,255],[255,255,255]],
  ['linen-paper','Linen Paper','Kertas linen & hijau zaitun','paper',[54,83,20],[132,204,22],[247,254,231],[249,250,245]],
  ['emerald-frame','Emerald Frame','Bingkai emerald & mint','frame',[6,95,70],[52,211,153],[236,253,245],[255,255,255]],
  ['carbon-minimal','Carbon Minimal','Minimalis karbon & merah','minimal',[24,24,27],[225,29,72],[244,244,245],[255,255,255]],
  ['violet-sidebar','Violet Sidebar','Sidebar violet & lavender','sidebar',[76,29,149],[167,139,250],[245,243,255],[255,255,255]],
  ['teal-split','Teal Split','Header terbelah teal & lime','split',[19,78,74],[163,230,53],[240,253,250],[255,255,255]],
  ['crimson-ribbon','Crimson Ribbon','Pita sudut crimson & rose','ribbon',[136,19,55],[244,63,94],[255,241,242],[255,255,255]],
  ['sand-gridbox','Sand Gridbox','Kotak pasir & perunggu','gridbox',[120,53,15],[245,158,11],[255,251,235],[255,255,255]],
  ['cyan-corner','Cyan Corner','Siku cyan gelap & biru','corner',[22,78,99],[34,211,238],[236,254,255],[255,255,255]],
  ['plum-chevron','Plum Chevron','Chevron plum & ungu muda','chevron',[88,28,135],[192,132,252],[250,245,255],[255,255,255]],
  ['slate-duotone','Slate Duotone','Duotone slate & mint','duotone',[30,41,59],[140,225,194],[241,245,249],[255,255,255]],
  ['olive-pill','Olive Pill','Kapsul zaitun & krem','pill',[63,98,18],[163,230,53],[247,254,231],[255,255,255]],
  ['bronze-stripe','Bronze Stripe','Garis perunggu & emas','stripe',[69,26,3],[251,191,36],[254,249,235],[255,255,255]],
  ['sky-arch','Sky Arch','Lengkung biru langit & indigo','arch',[7,89,133],[56,189,248],[240,249,255],[255,255,255]],
  ['garnet-wave','Garnet Wave','Gelombang garnet & koral','wave',[127,29,29],[251,113,133],[254,242,242],[255,255,255]],
  ['forest-band','Forest Band','Pita penuh rimba & emas','band',[20,83,45],[250,204,21],[240,253,244],[255,255,255]],
  ['cream-paper','Cream Paper','Kertas krem & coklat kopi','paper',[62,39,35],[180,83,9],[254,243,199],[253,249,240]],
  ['indigo-frame','Indigo Frame','Bingkai indigo & cyan','frame',[30,27,75],[34,211,238],[238,242,255],[255,255,255]],
  ['pewter-minimal','Pewter Minimal','Minimalis timah & biru','minimal',[55,65,81],[59,130,246],[243,244,246],[255,255,255]],
  ['emerald-sidebar','Emerald Sidebar','Sidebar emerald & aqua','sidebar',[6,78,59],[45,212,191],[236,253,245],[255,255,255]],
  ['maroon-split','Maroon Split','Header terbelah marun & peach','split',[136,19,55],[253,186,116],[255,241,242],[255,255,255]],
  ['cobalt-ribbon','Cobalt Ribbon','Pita sudut cobalt & sky','ribbon',[29,78,216],[125,211,252],[239,246,255],[255,255,255]],
  ['charcoal-gridbox','Charcoal Gridbox','Kotak charcoal & amber','gridbox',[24,24,27],[245,158,11],[244,244,245],[255,255,255]],
  ['magenta-corner','Magenta Corner','Siku magenta & pink','corner',[131,24,67],[244,114,182],[253,242,248],[255,255,255]],
  ['ocean-chevron','Ocean Chevron','Chevron samudra & mint','chevron',[12,74,110],[110,231,183],[240,249,255],[255,255,255]],
  ['ochre-duotone','Ochre Duotone','Duotone oker & hitam arang','duotone',[146,64,14],[24,24,27],[255,251,235],[255,255,255]],
  ['berry-pill','Berry Pill','Kapsul beri & lavender','pill',[112,26,117],[192,132,252],[253,244,255],[255,255,255]],
  ['jade-stripe','Jade Stripe','Garis giok & hijau daun','stripe',[6,95,70],[74,222,128],[236,253,245],[255,255,255]],
  ['ruby-arch','Ruby Arch','Lengkung rubi & emas','arch',[159,18,57],[251,191,36],[255,241,242],[255,255,255]],
  ['steel-wave','Steel Wave','Gelombang baja & biru terang','wave',[30,41,59],[59,130,246],[241,245,249],[255,255,255]],
  ['plum-band','Plum Band','Pita penuh plum & rose','band',[88,28,135],[244,114,182],[250,245,255],[255,255,255]],
  ['sandstone-paper','Sandstone Paper','Kertas batu pasir & terakota','paper',[124,45,18],[234,88,12],[255,247,237],[251,246,240]],
  ['teal-frame','Teal Frame','Bingkai teal & cyan cerah','frame',[17,94,89],[34,211,238],[240,253,250],[255,255,255]],
  ['mono-minimal','Mono Minimal','Minimalis hitam putih murni','minimal',[15,23,42],[71,85,105],[248,250,252],[255,255,255]],
  ['gold-sidebar','Gold Sidebar','Sidebar hitam arang & emas','sidebar',[28,25,23],[212,175,55],[254,249,235],[255,255,255]],
  ['azure-split','Azure Split','Header terbelah azure & biru es','split',[3,105,161],[147,197,253],[240,249,255],[255,255,255]],
  ['sage-ribbon','Sage Ribbon','Pita sudut sage & emerald','ribbon',[22,101,52],[52,211,153],[240,253,244],[255,255,255]],
   ['sunset-gridbox','Sunset Gridbox','Kotak senja & oranye hangat','gridbox',[154,52,18],[251,146,60],[255,247,237],[255,255,255]],
  ['aurora-corner','Aurora Corner','Siku aurora indigo & mint','corner',[49,46,129],[140,225,194],[238,242,255],[255,255,255]]
 ].map(([id,name,desc,layout,primary,accent,soft,paper])=>{
  const toHex=([r,g,b])=>'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
  return {id,name,desc,layout,primary,accent,soft,paper,hex:{p:toHex(primary),a:toHex(accent),s:toHex(soft),bg:toHex(paper),txt:'#0f172a',mut:'#475569'}};
 }),
 ...(()=>{
  const cats=['Kuliner','Otomotif','Retail','Jasa','Logistik','Korporat'];
  const layouts=['diagonal','bracket','underline','block','seal','wave','band','sidebar','split','ribbon','gridbox','corner','chevron','duotone','pill','stripe','arch','frame','minimal','paper'];
  const specs=[
   ['sate-diagonal','Sate Nusantara','Diagonal coklat bakar & kunyit','Kuliner',[92,38,14],[245,158,11],[255,248,235]],
   ['kopi-bracket','Kopi Gayo','Bracket espresso & krem susu','Kuliner',[59,35,20],[217,119,6],[253,246,236]],
   ['matcha-underline','Matcha House','Garis tebal hijau matcha & mint','Kuliner',[27,94,32],[102,187,106],[241,248,233]],
   ['bakery-block','Bakery Rosy','Blok kiri stroberi & vanila','Kuliner',[136,19,55],[244,114,182],[255,241,242]],
   ['catering-seal','Catering Prima','Segel emas & hijau daun','Kuliner',[20,83,45],[234,179,8],[240,253,244]],
   ['bengkel-diagonal','Bengkel Baja','Diagonal biru baja & oranye','Otomotif',[15,23,42],[249,115,22],[255,247,237]],
   ['oli-bracket','Oli Turbo','Bracket hitam karbon & kuning','Otomotif',[24,24,27],[250,204,21],[254,252,232]],
   ['ban-underline','Ban Perkasa','Garis merah balap & abu','Otomotif',[127,29,29],[239,68,68],[254,242,242]],
   ['steam-block','Cuci Steam Pro','Blok biru air & cyan cerah','Otomotif',[12,74,110],[6,182,212],[236,254,255]],
   ['auto-seal','Auto Garage','Segel navy & perak metalik','Otomotif',[30,41,59],[148,163,184],[241,245,249]],
   ['butik-diagonal','Butik Anggun','Diagonal plum & rose gold','Retail',[88,28,135],[244,114,182],[253,242,248]],
   ['mart-bracket','Mart Segar','Bracket hijau segar & lime','Retail',[22,101,52],[132,204,22],[247,254,231]],
   ['gadget-underline','Gadget Hub','Garis indigo & biru elektrik','Retail',[30,27,75],[59,130,246],[238,242,255]],
   ['bangunan-block','Toko Bangunan','Blok terakota & kuning pasir','Retail',[124,45,18],[245,158,11],[255,247,237]],
   ['fashion-seal','Fashion Atelier','Segel marun & krem gading','Retail',[109,23,46],[212,163,115],[255,241,242]],
   ['laundry-diagonal','Laundry Kilat','Diagonal biru langit & aqua','Jasa',[3,105,161],[34,211,238],[240,249,255]],
   ['salon-bracket','Salon Cantik','Bracket magenta & lavender','Jasa',[131,24,67],[192,132,252],[253,244,255]],
   ['cetak-underline','Percetakan Grafis','Garis cyan & kuning CMYK','Jasa',[14,116,144],[250,204,21],[236,254,255]],
   ['studio-block','Studio Kreatif','Blok violet & mint neon','Jasa',[76,29,149],[140,225,194],[245,243,255]],
   ['servis-seal','Servis Elektronik','Segel slate & biru terang','Jasa',[30,58,138],[96,165,250],[239,246,255]],
   ['kargo-diagonal','Kargo Cepat','Diagonal navy & kuning amber','Logistik',[8,36,73],[245,158,11],[239,246,255]],
   ['kurir-bracket','Kurir Express','Bracket merah & oranye','Logistik',[153,27,27],[251,146,60],[254,242,242]],
   ['travel-underline','Travel Wisata','Garis teal & biru laut','Logistik',[17,94,89],[56,189,248],[240,253,250]],
   ['angkut-block','Jasa Angkut','Blok biru tua & hijau lime','Logistik',[12,53,106],[163,230,53],[247,254,231]],
   ['ekspedisi-seal','Ekspedisi Lintas','Segel coklat & tembaga','Logistik',[69,26,3],[217,119,6],[254,243,199]],
   ['konsultan-diagonal','Konsultan Bisnis','Diagonal charcoal & emas','Korporat',[28,25,23],[212,175,55],[254,249,235]],
   ['klinik-bracket','Klinik Sehat','Bracket hijau medis & aqua','Korporat',[6,78,59],[45,212,191],[236,253,245]],
   ['apotek-underline','Apotek Care','Garis biru medis & mint','Korporat',[7,89,133],[110,231,183],[240,249,255]],
   ['notaris-block','Notaris Legal','Blok obsidian & abu perak','Korporat',[17,24,39],[156,163,175],[243,244,246]],
   ['arsitek-seal','Arsitek Karya','Segel grafit & biru es','Korporat',[39,39,42],[96,165,250],[244,244,245]]
  ];
  const variants=['Plus','Elite','Prime','Pro'];
  const out=[];
  for(let i=0;i<100;i++){
   const base=specs[i%specs.length];
   const vIdx=Math.floor(i/specs.length);
   const layout=layouts[(i+Math.floor(i/5))%layouts.length];
   const shift=(i*11)%40;
   const p=base[4].map((c,k)=>Math.max(8,Math.min(220,c+(k===vIdx%3?shift:-Math.floor(shift/2)))));
   const a=base[5].map((c,k)=>Math.max(20,Math.min(245,c+(k===(vIdx+1)%3?shift:-Math.floor(shift/3)))));
   const s=base[6];
   const paper=layout==='paper'?[252,249,242]:[255,255,255];
   const toHex=([r,g,b])=>'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
   const suffix=vIdx===0?'':` ${variants[vIdx]}`;
   out.push({
    id:`${base[0]}-${i+101}`,
    name:`${base[1]}${suffix}`,
    desc:`${base[2]} · ${base[3]}`,
    category:base[3],
    layout,
    primary:p,accent:a,soft:s,paper,
    hex:{p:toHex(p),a:toHex(a),s:toHex(s),bg:toHex(paper),txt:'#0f172a',mut:'#475569'}
   });
  }
  return out;
 })()
].map(t=>t.category?t:{...t,category:/bengkel|auto|oli|ban/.test(t.id)?'Otomotif':/kopi|cocoa|espresso|bakery|cream/.test(t.id)?'Kuliner':/mart|toko|coral|rose|berry|plum|orchid/.test(t.id)?'Retail':/studio|magenta|salon|lavender|violet/.test(t.id)?'Jasa':/maritime|ocean|lagoon|sky|kargo/.test(t.id)?'Logistik':'Korporat'});

export const getTemplate = id => TEMPLATES.find(t=>t.id===id) || TEMPLATES[0];

export function makePdf(inv, overrideTemplateId){
 const t=getTemplate(overrideTemplateId || inv.template);
 const doc=new jsPDF();
 const pageW=doc.internal.pageSize.getWidth(), pageH=doc.internal.pageSize.getHeight();
 const biz=String(inv.businessName||'Usaha Anda'), theme=getBusinessTheme(biz);
 const [pr,pg,pb]=t.primary, [ar,ag,ab]=t.accent, [sr,sg,sb]=t.soft, [br,bg,bb]=t.paper;

 doc.setFillColor(br,bg,bb);doc.rect(0,0,pageW,pageH,'F');

 if(t.layout==='wave'){
  doc.setFillColor(pr,pg,pb);doc.triangle(0,0,72,0,0,16,'F');
  doc.setFillColor(ar,ag,ab);doc.triangle(95,0,pageW,0,pageW,22,'F');
  doc.setFillColor(pr,pg,pb);doc.triangle(130,0,pageW,0,pageW,12,'F');
 }else if(t.layout==='band'){
  doc.setFillColor(pr,pg,pb);doc.rect(0,0,pageW,44,'F');
  doc.setFillColor(ar,ag,ab);doc.rect(0,44,pageW,2.5,'F');
 }else if(t.layout==='frame'){
  doc.setFillColor(pr,pg,pb);doc.rect(0,0,pageW,8,'F');
  doc.setFillColor(ar,ag,ab);doc.rect(0,8,pageW,2,'F');
  doc.setDrawColor(ar,ag,ab);doc.setLineWidth(0.5);doc.rect(8,14,pageW-16,pageH-22);
 }else if(t.layout==='minimal'){
  doc.setFillColor(pr,pg,pb);doc.rect(14,14,pageW-28,1.2,'F');
 }else if(t.layout==='sidebar'){
  doc.setFillColor(pr,pg,pb);doc.rect(0,0,9,pageH,'F');
  doc.setFillColor(ar,ag,ab);doc.rect(9,0,2.5,pageH,'F');
 }else if(t.layout==='split'){
  doc.setFillColor(sr,sg,sb);doc.rect(14,14,pageW-94,28,'F');
  doc.setFillColor(pr,pg,pb);doc.rect(pageW-78,14,64,28,'F');
  doc.setFillColor(ar,ag,ab);doc.rect(14,42,pageW-28,2,'F');
 }else if(t.layout==='ribbon'){
  doc.setFillColor(pr,pg,pb);doc.triangle(0,0,58,0,0,32,'F');
  doc.setFillColor(ar,ag,ab);doc.triangle(58,0,70,0,0,38,'F');
 }else if(t.layout==='gridbox'){
  doc.setDrawColor(pr,pg,pb);doc.setLineWidth(0.7);doc.rect(14,14,pageW-28,30);
  doc.setFillColor(ar,ag,ab);doc.rect(14,14,4,30,'F');
 }else if(t.layout==='corner'){
  doc.setFillColor(pr,pg,pb);doc.rect(10,10,36,2.5,'F');doc.rect(10,10,2.5,24,'F');
  doc.setFillColor(ar,ag,ab);doc.rect(pageW-46,pageH-12.5,36,2.5,'F');doc.rect(pageW-12.5,pageH-34,2.5,24,'F');
 }else if(t.layout==='chevron'){
  doc.setFillColor(pr,pg,pb);doc.triangle(0,0,pageW/2,18,pageW,0,'F');
  doc.setFillColor(ar,ag,ab);doc.rect(0,0,pageW,3,'F');
 }else if(t.layout==='duotone'){
  doc.setFillColor(pr,pg,pb);doc.rect(0,0,pageW*0.62,42,'F');
  doc.setFillColor(ar,ag,ab);doc.rect(pageW*0.62,0,pageW*0.38,42,'F');
 }else if(t.layout==='pill'){
  doc.setFillColor(pr,pg,pb);doc.roundedRect(14,14,pageW-28,28,10,10,'F');
  doc.setFillColor(ar,ag,ab);doc.roundedRect(18,17,36,4,2,2,'F');
 }else if(t.layout==='stripe'){
  doc.setFillColor(pr,pg,pb);doc.rect(0,0,pageW,4,'F');
  doc.setFillColor(ar,ag,ab);doc.rect(0,6,pageW,2,'F');
  doc.setFillColor(pr,pg,pb);doc.rect(0,10,pageW,1,'F');
 }else if(t.layout==='arch'){
  doc.setFillColor(pr,pg,pb);doc.roundedRect(14,12,pageW-28,32,6,6,'F');
  doc.setFillColor(ar,ag,ab);doc.rect(14,42,pageW-28,2.5,'F');
 }else if(t.layout==='diagonal'){
  doc.setFillColor(pr,pg,pb);doc.triangle(0,0,pageW,0,0,46,'F');
  doc.setFillColor(ar,ag,ab);doc.triangle(pageW,0,pageW,18,45,0,'F');
 }else if(t.layout==='bracket'){
  doc.setFillColor(pr,pg,pb);doc.rect(12,14,3.5,28,'F');doc.rect(pageW-15.5,14,3.5,28,'F');
  doc.setFillColor(ar,ag,ab);doc.rect(12,14,18,2.5,'F');doc.rect(pageW-30,14,18,2.5,'F');
 }else if(t.layout==='underline'){
  doc.setFillColor(pr,pg,pb);doc.rect(14,42,pageW-28,3,'F');
  doc.setFillColor(ar,ag,ab);doc.rect(14,45,64,2,'F');
 }else if(t.layout==='block'){
  doc.setFillColor(pr,pg,pb);doc.rect(0,0,pageW*0.56,44,'F');
  doc.setFillColor(ar,ag,ab);doc.rect(pageW*0.56,0,4,44,'F');
 }else if(t.layout==='seal'){
  doc.setFillColor(pr,pg,pb);doc.rect(0,0,pageW,6,'F');
  doc.setFillColor(ar,ag,ab);doc.circle(pageW-24,26,12,'F');
 }

 const isDarkHeader = t.layout==='band'||t.layout==='duotone'||t.layout==='pill'||t.layout==='arch'||t.layout==='diagonal'||t.layout==='block';
 const leftX = t.layout==='sidebar' ? 18 : t.layout==='split'||t.layout==='gridbox'||t.layout==='pill'||t.layout==='arch'||t.layout==='bracket' ? 21 : 14;
 const headerText = isDarkHeader ? [255,255,255] : [pr,pg,pb];
 const subText = isDarkHeader ? [225,232,240] : [71,85,105];
 const topY = t.layout==='band'||t.layout==='duotone'||t.layout==='block' ? 18 : t.layout==='split'||t.layout==='gridbox'||t.layout==='pill'||t.layout==='arch' ? 24 : 24;

 const logo=String(inv.businessLogo||'').trim();
 let brandX=leftX, hasLogo=false;
 if(logo&&/^data:image\/(png|jpeg|jpg);base64,/i.test(logo)){
  try{
   const fmt=logo.toLowerCase().includes('image/png')?'PNG':'JPEG';
   doc.addImage(logo,fmt,leftX,topY-6,14,14,undefined,'FAST');
   brandX=leftX+18;
   hasLogo=true;
  }catch{}
 }

 doc.setTextColor(...headerText);doc.setFont('helvetica','bold');doc.setFontSize(18);
 const bizLines=doc.splitTextToSize(biz,hasLogo?82:98).slice(0,2);
 doc.text(bizLines,brandX,topY);
 doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(...subText);
 const addrY=topY+bizLines.length*6;
 const addrLines=doc.splitTextToSize(String(inv.businessAddress||''),hasLogo?82:98).slice(0,2);
 doc.text(addrLines,brandX,addrY);
 const phone=String(inv.businessPhone||'').trim();
 if(phone){
  doc.text(`Telp / HP: ${phone}`,brandX,addrY+addrLines.length*4.5);
 }

 if(t.layout==='band'||t.layout==='duotone'||t.layout==='pill'||t.layout==='arch'){
  const rx = t.layout==='pill'||t.layout==='arch' ? pageW-20 : pageW-14;
  doc.setTextColor(t.layout==='duotone'?255:ar,t.layout==='duotone'?255:ag,t.layout==='duotone'?255:ab);doc.setFont('helvetica','bold');doc.setFontSize(11);
  doc.text('NOTA INVOICE',rx,topY,{align:'right'});
  doc.setTextColor(255,255,255);doc.setFont('helvetica','normal');doc.setFontSize(9);
  doc.text(`No. ${inv.invoiceId||'-'}`,rx,topY+7,{align:'right'});
  doc.text(formatDateId(inv.invoiceDate,'long'),rx,topY+13,{align:'right'});
 }else if(t.layout==='paper'||t.layout==='minimal'||t.layout==='sidebar'||t.layout==='ribbon'||t.layout==='corner'||t.layout==='gridbox'||t.layout==='chevron'||t.layout==='stripe'||t.layout==='diagonal'||t.layout==='bracket'||t.layout==='underline'||t.layout==='block'||t.layout==='seal'){
  const rightX = t.layout==='gridbox'||t.layout==='bracket' ? pageW-20 : pageW-14;
  doc.setTextColor(pr,pg,pb);doc.setFont('helvetica','bold');doc.setFontSize(10.5);
  doc.text('NOTA INVOICE',rightX,topY,{align:'right'});
  doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(100,113,108);
  doc.text(`No. ${inv.invoiceId||'-'}`,rightX,topY+6,{align:'right'});
  doc.text(formatDateId(inv.invoiceDate,'long'),rightX,topY+11.5,{align:'right'});
 }else{
  doc.setFillColor(pr,pg,pb);doc.roundedRect(pageW-78,15,64,25,t.layout==='split'?0:3,t.layout==='split'?0:3,'F');
  doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(10);
  doc.text('NOTA INVOICE',pageW-72,22.5);
  doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(230,238,248);
  doc.text(`No. ${inv.invoiceId||'-'}`,pageW-72,28.5);
  doc.setDrawColor(ar,ag,ab);doc.setLineWidth(0.35);doc.line(pageW-72,31,pageW-20,31);
  doc.setTextColor(255,255,255);doc.text(formatDateId(inv.invoiceDate,'long'),pageW-72,36.5);
 }

 const custY = t.layout==='band' ? (phone?62:58) : (phone?58.5:54.8);
 doc.setTextColor(pr,pg,pb);doc.setFont('helvetica','bold');doc.setFontSize(12);
 doc.text(String(inv.customerName||'Pelanggan Umum'),leftX,custY);
 let custBottomY = custY;
 const custAddr=String(inv.customerAddress||'').trim(), custPhone=String(inv.customerPhone||'').trim();
 if(custAddr||custPhone){
  doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(71,85,105);
  if(custAddr){
   const cAddrLines=doc.splitTextToSize(custAddr,120).slice(0,2);
   doc.text(cAddrLines,leftX,custBottomY+5);
   custBottomY+=cAddrLines.length*4.2+1;
  }
  if(custPhone){
   doc.text(`Telp / HP: ${custPhone}`,leftX,custBottomY+5);
   custBottomY+=5;
  }
 }
 doc.setDrawColor(203,213,225);doc.setLineWidth(0.35);doc.line(leftX,custBottomY+5.5,pageW-14,custBottomY+5.5);

 const items=inv.items||[];
 runAutoTable(doc,{
  startY:custBottomY+10.5,
  margin:{left:leftX,right:14},
  head:[['No','Deskripsi Item','Qty','Harga Satuan','Subtotal']],
  body:items.map((x,i)=>{const q=parseIdNumber(x.qty),p=parseIdNumber(x.price);return[String(i+1),String(x.name||'-'),String(q),money(p),money(q*p)];}),
  styles:{fontSize:9.5,cellPadding:4.5,textColor:[15,23,42],lineColor:[226,232,240],lineWidth:0.2},
  headStyles:{fillColor:[pr,pg,pb],textColor:[255,255,255],fontStyle:'bold'},
  alternateRowStyles:{fillColor:[sr,sg,sb]},
  columnStyles:{0:{halign:'center',cellWidth:14},2:{halign:'center',cellWidth:18},3:{halign:'right',cellWidth:38},4:{halign:'right',cellWidth:40}}
 });

 const y=doc.lastAutoTable.finalY+10;
 doc.setFillColor(sr,sg,sb);doc.setDrawColor(pr,pg,pb);doc.setLineWidth(0.4);
 doc.roundedRect(pageW-96,y,82,13,2,2,'FD');
 doc.setFillColor(pr,pg,pb);doc.rect(pageW-66,y,52,13,'F');
 doc.setTextColor(pr,pg,pb);doc.setFont('helvetica','bold');doc.setFontSize(9.5);
 doc.text('TOTAL',pageW-81,y+8.2,{align:'center'});
 doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(11.5);
 doc.text(money(total(inv)),pageW-40,y+8.5,{align:'center'});

 const textY=y+26;
 doc.setTextColor(pr,pg,pb);doc.setFont('helvetica','italic');doc.setFontSize(10.5);
 const thanksLines=doc.splitTextToSize(theme.thanks,125);
 doc.text(thanksLines,leftX,textY);
 doc.setDrawColor(ar,ag,ab);doc.setLineWidth(0.8);
 doc.line(leftX,textY+thanksLines.length*5+1,leftX+58,textY+thanksLines.length*5+1);

 if(inv.notes){
  const noteY=textY+thanksLines.length*5+8;
  doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(71,85,105);
  doc.text('Catatan:',leftX,noteY);
  doc.setFont('helvetica','normal');doc.setTextColor(30,41,59);
  doc.text(doc.splitTextToSize(String(inv.notes),125),leftX,noteY+5);
 }

 const badgeY=pageH-28;
 doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(pr,pg,pb);
 theme.badges.forEach((b,idx)=>{
  const bx=leftX+idx*48;
  doc.text(doc.splitTextToSize(b,40),bx,badgeY+2);
  if(idx<2){doc.setDrawColor(203,213,225);doc.setLineWidth(0.3);doc.line(bx+44,badgeY-2,bx+44,badgeY+6);}
 });

 if(t.layout==='wave'){
  doc.setFillColor(ar,ag,ab);doc.triangle(0,pageH-12,pageW,pageH-18,pageW,pageH,'F');
  doc.setFillColor(pr,pg,pb);doc.triangle(0,pageH-7,pageW,pageH-13,pageW,pageH,'F');
  doc.setFillColor(pr,pg,pb);doc.rect(0,pageH-7,pageW,7,'F');
 }else if(t.layout==='band'||t.layout==='split'||t.layout==='duotone'||t.layout==='arch'||t.layout==='block'){
  doc.setFillColor(ar,ag,ab);doc.rect(0,pageH-9,pageW,2,'F');
  doc.setFillColor(pr,pg,pb);doc.rect(0,pageH-7,pageW,7,'F');
 }else if(t.layout==='minimal'||t.layout==='gridbox'||t.layout==='stripe'||t.layout==='underline'||t.layout==='bracket'||t.layout==='seal'){
  doc.setFillColor(pr,pg,pb);doc.rect(14,pageH-14,pageW-28,1,'F');
 }else if(t.layout==='pill'){
  doc.setFillColor(pr,pg,pb);doc.roundedRect(14,pageH-14,pageW-28,5,2.5,2.5,'F');
 }else if(t.layout==='chevron'){
  doc.setFillColor(pr,pg,pb);doc.triangle(0,pageH,pageW/2,pageH-14,pageW,pageH,'F');
 }else if(t.layout==='ribbon'||t.layout==='diagonal'){
  doc.setFillColor(pr,pg,pb);doc.triangle(pageW,pageH,pageW-60,pageH,pageW,pageH-24,'F');
  doc.setFillColor(ar,ag,ab);doc.triangle(pageW-60,pageH,pageW-72,pageH,pageW,pageH-30,'F');
 }

 const safeName=String(inv.invoiceId||'nota').replace(/[^a-zA-Z0-9._-]/g,'_');
 triggerDownload(doc.output('blob'),`${safeName}.pdf`);
}

export function renderInvoiceHtml(inv, overrideTemplateId){
 const t=getTemplate(overrideTemplateId || inv.template);
 const biz=String(inv.businessName||'Usaha Anda'), theme=getBusinessTheme(biz);
 const items=inv.items||[];
 const rows=items.map((x,i)=>{
  const q=parseIdNumber(x.qty),p=parseIdNumber(x.price);
  return`<tr><td class="c">${i+1}</td><td>${esc(x.name||'-')}</td><td class="c">${q}</td><td class="r">${money(p)}</td><td class="r b">${money(q*p)}</td></tr>`;
 }).join('');
 const topMarkup = t.layout==='wave'
  ? `<div class="top-wave" style="background:linear-gradient(168deg,${t.hex.p} 0,${t.hex.p} 28%,transparent 28%),linear-gradient(192deg,${t.hex.a} 0,${t.hex.a} 36%,${t.hex.p} 36%,${t.hex.p} 52%,transparent 52%)"></div>`
  : t.layout==='frame'
   ? `<div class="top-frame" style="background:${t.hex.p};border-bottom:4px solid ${t.hex.a}"></div>`
   : t.layout==='ribbon'
    ? `<div class="top-ribbon" style="background:linear-gradient(135deg,${t.hex.p} 0,${t.hex.p} 18%,${t.hex.a} 18%,${t.hex.a} 22%,transparent 22%)"></div>`
    : t.layout==='corner'
     ? `<div class="top-corner" style="border-top:5px solid ${t.hex.p};border-left:5px solid ${t.hex.p};width:120px;height:14px"></div>`
     : t.layout==='chevron'
      ? `<div class="top-wave" style="background:linear-gradient(172deg,${t.hex.p} 0,${t.hex.p} 50%,transparent 50%),linear-gradient(188deg,${t.hex.a} 0,${t.hex.a} 50%,transparent 50%)"></div>`
      : t.layout==='stripe'
       ? `<div class="top-stripe" style="border-top:5px solid ${t.hex.p};border-bottom:3px solid ${t.hex.a};height:12px"></div>`
       : '';
 const isDarkHead = t.layout==='band'||t.layout==='duotone'||t.layout==='pill'||t.layout==='arch'||t.layout==='diagonal';
 const headClass = isDarkHead ? 'head head-dark' : 'head';
 const headStyle = t.layout==='band'
  ? `background:${t.hex.p};color:#fff;border-bottom:4px solid ${t.hex.a}`
  : t.layout==='duotone'
   ? `background:linear-gradient(90deg,${t.hex.p} 0,${t.hex.p} 62%,${t.hex.a} 62%);color:#fff`
   : t.layout==='diagonal'
    ? `background:linear-gradient(166deg,${t.hex.p} 0,${t.hex.p} 68%,${t.hex.a} 68%);color:#fff`
    : t.layout==='block'
     ? `background:linear-gradient(90deg,${t.hex.s} 0,${t.hex.s} 58%,${t.hex.bg} 58%);border-top:5px solid ${t.hex.p};border-bottom:2px solid ${t.hex.a}`
     : t.layout==='underline'
      ? `background:${t.hex.bg};border-bottom:4px solid ${t.hex.p}`
      : t.layout==='bracket'
       ? `background:${t.hex.bg};border-left:5px solid ${t.hex.p};border-right:5px solid ${t.hex.p};margin:14px 22px 0;padding:16px 22px`
       : t.layout==='seal'
        ? `background:${t.hex.bg};border-top:6px solid ${t.hex.p};border-bottom:2px dashed ${t.hex.a}`
        : t.layout==='pill'
         ? `background:${t.hex.p};color:#fff;border-radius:18px;margin:14px 20px 0;padding:18px 24px;border-bottom:4px solid ${t.hex.a}`
         : t.layout==='arch'
          ? `background:${t.hex.p};color:#fff;border-radius:0 0 24px 24px;border-bottom:4px solid ${t.hex.a}`
          : t.layout==='split'
           ? `background:${t.hex.s};border-bottom:3px solid ${t.hex.a}`
           : t.layout==='gridbox'
            ? `background:${t.hex.bg};border:2px solid ${t.hex.p};border-left:6px solid ${t.hex.a};margin:16px 24px 0;border-radius:8px;padding:16px 20px`
            : `background:${t.hex.bg}`;
 const botMarkup = t.layout==='wave'
  ? `<div class="bot-wave" style="background:linear-gradient(174deg,transparent 0,transparent 42%,${t.hex.a} 42%,${t.hex.a} 62%,${t.hex.p} 62%,${t.hex.p} 100%)"></div>`
  : t.layout==='band'||t.layout==='split'||t.layout==='duotone'||t.layout==='arch'
   ? `<div class="bot-band" style="background:${t.hex.p};border-top:3px solid ${t.hex.a}"></div>`
   : t.layout==='pill'
    ? `<div class="bot-band" style="background:${t.hex.p};margin:0 20px 14px;border-radius:99px;height:8px"></div>`
    : t.layout==='ribbon'
     ? `<div class="bot-ribbon" style="background:linear-gradient(315deg,${t.hex.p} 0,${t.hex.p} 18%,${t.hex.a} 18%,${t.hex.a} 22%,transparent 22%)"></div>`
     : '';
 const frameStyle = t.layout==='frame'
  ? `border:2px solid ${t.hex.a}`
  : t.layout==='sidebar'
   ? `border-left:14px solid ${t.hex.p};box-shadow:inset 3px 0 0 ${t.hex.a},0 16px 40px rgba(8,36,73,.12)`
   : t.layout==='corner'
    ? `border-bottom:5px solid ${t.hex.a}`
    : '';
 return `<div class="sheet" style="background:${t.hex.bg};color:${t.hex.txt};${frameStyle}">
  ${isDarkHead?'':topMarkup}
  <div class="${headClass}" style="${headStyle}">
   <div class="brand-wrap">
    ${String(inv.businessLogo||'').trim()?`<img class="brand-logo" src="${esc(String(inv.businessLogo).trim())}" alt="Logo ${esc(biz)}"/>`:''}
    <div class="brand-text">
     <h1 style="color:${isDarkHead?'#fff':t.hex.p}">${esc(biz)}</h1>
     <p style="color:${isDarkHead?'#e2e8f0':t.hex.mut}">${esc(inv.businessAddress||'-')}</p>
     ${String(inv.businessPhone||'').trim()?`<p class="phone" style="color:${isDarkHead?'#e2e8f0':t.hex.mut}">Telp / HP: ${esc(String(inv.businessPhone).trim())}</p>`:''}
    </div>
   </div>
   <div class="inv-card" style="background:${t.layout==='duotone'?'rgba(0,0,0,.22)':t.hex.p};border:1px solid ${t.hex.a}44">
    <div class="lbl" style="color:${isDarkHead&&t.layout!=='duotone'?t.hex.a:'#fff'}">NOTA INVOICE</div>
    <div class="num">No. ${esc(inv.invoiceId||'-')}</div>
    <div class="dt" style="border-top-color:${t.hex.a}66">${esc(formatDateId(inv.invoiceDate,'long'))}</div>
   </div>
  </div>
  <div class="body">
   <div class="cust">
    <div class="cust-name" style="color:${t.hex.p}">${esc(inv.customerName||'Pelanggan Umum')}</div>
    ${String(inv.customerAddress||'').trim()?`<div class="cust-sub">${esc(String(inv.customerAddress).trim())}</div>`:''}
    ${String(inv.customerPhone||'').trim()?`<div class="cust-sub">Telp / HP: ${esc(String(inv.customerPhone).trim())}</div>`:''}
   </div>
   <div class="table-wrap"><table>
    <thead><tr style="background:${t.hex.p}"><th class="c" style="width:44px">No</th><th>Deskripsi Item</th><th class="c" style="width:60px">Qty</th><th class="r" style="width:130px">Harga Satuan</th><th class="r" style="width:140px">Subtotal</th></tr></thead>
    <tbody>${rows}</tbody>
   </table></div>
   <div class="total-row"><div class="total-pill" style="background:${t.hex.s};border-color:${t.hex.p}"><span style="color:${t.hex.p}">TOTAL</span><strong style="background:${t.hex.p}">${money(total(inv))}</strong></div></div>
   <div class="thanks" style="color:${t.hex.p}">${esc(theme.thanks)}<div class="thanks-line" style="background:linear-gradient(90deg,${t.hex.a},transparent)"></div></div>
   ${inv.notes?`<div class="notes" style="border-left-color:${t.hex.a}"><strong>Catatan:</strong> ${esc(inv.notes)}</div>`:''}
   <div class="badges">${theme.badges.map(b=>`<div class="badge" style="color:${t.hex.p}">${esc(b)}</div>`).join('')}</div>
  </div>
  ${botMarkup}
 </div>`;
}

export const INVOICE_PRINT_CSS = `*{box-sizing:border-box}body{font:14px/1.5 'Segoe UI',Arial,sans-serif;margin:0;padding:24px;color:#0f172a;background:#eef2f7;-webkit-print-color-adjust:exact;print-color-adjust:exact}.sheet{max-width:820px;margin:auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 16px 40px rgba(8,36,73,.12)}.top-wave,.top-frame,.top-ribbon,.bot-wave,.bot-band,.bot-ribbon{height:20px}.top-frame{height:10px}.bot-band{height:12px}.head{padding:20px 32px;display:flex;justify-content:space-between;align-items:center;gap:20px}.brand-wrap{display:flex;align-items:center;gap:14px;min-width:0}.brand-logo{width:54px;height:54px;object-fit:contain;border-radius:8px;background:#fff;padding:3px;flex-shrink:0;box-shadow:0 2px 8px rgba(0,0,0,.08)}.brand-text h1{margin:0;font-size:24px;font-weight:800;line-height:1.15}.brand-text p{margin:5px 0 0;font-size:13px;white-space:pre-line}.inv-card{color:#fff;padding:13px 18px;border-radius:10px;min-width:205px}.inv-card .lbl{font-size:11.5px;font-weight:800;letter-spacing:.8px}.inv-card .num{font-size:12px;opacity:.9;margin-top:2px}.inv-card .dt{border-top:1px solid rgba(255,255,255,.25);margin-top:8px;padding-top:8px;font-size:12px;font-weight:600}.body{padding:16px 32px 26px}.cust{padding:10px 0 12px;border-bottom:1.5px solid #cbd5e1;margin-bottom:18px}.cust-name{font-size:16px;font-weight:700}.cust-sub{font-size:12.5px;color:#475569;margin-top:3px;white-space:pre-line}.table-wrap{border:1px solid #d8e2ef;border-radius:10px;overflow:hidden}table{width:100%;border-collapse:collapse}th{color:#fff;font-size:12px;padding:11px 13px;text-align:left}td{padding:12px 13px;border-bottom:1px solid #e2e8f0;font-size:13.5px}tr:last-child td{border-bottom:0}tr:nth-child(even) td{background:rgba(148,163,184,.08)}.c{text-align:center}.r{text-align:right}.b{font-weight:700}.total-row{display:flex;justify-content:flex-end;margin-top:18px}.total-pill{display:inline-flex;align-items:stretch;border:1.5px solid;border-radius:8px;overflow:hidden}.total-pill span{padding:10px 18px;font-weight:700;font-size:12.5px;letter-spacing:.8px;display:flex;align-items:center}.total-pill strong{color:#fff;padding:10px 20px;font-size:17px;font-weight:700;display:flex;align-items:center}.thanks{margin-top:24px;font-style:italic;font-size:14.5px;max-width:440px}.thanks-line{width:170px;height:3px;margin-top:6px;border-radius:4px}.notes{margin-top:14px;font-size:12.5px;color:#475569;background:rgba(148,163,184,.1);border-left:3px solid;padding:8px 12px;border-radius:4px;white-space:pre-line}.badges{display:flex;align-items:center;gap:16px;margin-top:26px;flex-wrap:wrap}.badge{font-size:12px;font-weight:700;padding-right:16px;border-right:1px solid #cbd5e1}.badge:last-child{border-right:0}@media print{body{background:#fff;padding:0}.sheet{box-shadow:none;border-radius:0}}@media(max-width:600px){.head{flex-direction:column;align-items:flex-start;padding:16px 18px}.body{padding:14px 18px 20px}.inv-card{width:100%}th,td{padding:9px 8px;font-size:12px}.total-pill strong{font-size:15px;padding:9px 14px}}`;

export function printInvoice(inv, overrideTemplateId){
 const w=window.open('','_blank'); if(!w)return;
 w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(inv.invoiceId)} - ${esc(inv.businessName)}</title><style>${INVOICE_PRINT_CSS}</style></head><body>${renderInvoiceHtml(inv,overrideTemplateId)}<script>window.onload=()=>window.print()<\/script></body></html>`);
 w.document.close();
}

export function makeReportPdf(invoices, filterInfo='', title='Laporan NotaFlow'){
 const doc=new jsPDF({orientation:'landscape'});
 doc.setFontSize(18);doc.text(title,14,18);
 doc.setFontSize(9);doc.text(`Dicetak: ${new Date().toLocaleString('id-ID')}${filterInfo?` · Filter: ${filterInfo}`:''}`,14,25);
 const rows=invoices.map((inv,i)=>[i+1,inv.invoiceId,formatDateId(inv.invoiceDate),inv.businessName,inv.customerName||'-',String((inv.items||[]).length),money(total(inv))]);
 runAutoTable(doc,{startY:32,head:[['No','Nomor Nota','Tanggal','Usaha','Pelanggan','Item','Total']],body:rows,styles:{fontSize:8,cellPadding:3},headStyles:{fillColor:[20,42,49]}});
 const sum=invoices.reduce((a,x)=>a+total(x),0), avg=invoices.length?sum/invoices.length:0, y=doc.lastAutoTable.finalY+10;
 doc.setFontSize(11);doc.text(`Jumlah nota: ${invoices.length}`,14,y);doc.text(`Total transaksi: ${money(sum)}`,85,y);doc.text(`Rata-rata per nota: ${money(avg)}`,175,y);
 triggerDownload(doc.output('blob'),'laporan-notaflow.pdf');
}
