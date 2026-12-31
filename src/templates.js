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
 {id:'teal-ocean', name:'Teal Ocean', desc:'Teal segar dengan aksen cyan dinamis', layout:'band', primary:[19,78,74], accent:[20,184,166], soft:[240,253,250], paper:[255,255,255], hex:{p:'#134e4a', a:'#14b8a6', s:'#f0fdfa', bg:'#ffffff', txt:'#0f172a', mut:'#475569'}}
];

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
 }

 const isDarkHeader = t.layout==='band';
 const headerText = isDarkHeader ? [255,255,255] : [pr,pg,pb];
 const subText = isDarkHeader ? [215,225,235] : [71,85,105];
 const topY = t.layout==='band' ? 18 : t.layout==='frame' ? 24 : 24;

 doc.setTextColor(...headerText);doc.setFont('helvetica','bold');doc.setFontSize(18);
 const bizLines=doc.splitTextToSize(biz,105).slice(0,2);
 doc.text(bizLines,14,topY);
 doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(...subText);
 const addrY=topY+bizLines.length*6;
 const addrLines=doc.splitTextToSize(String(inv.businessAddress||''),105).slice(0,2);
 doc.text(addrLines,14,addrY);
 const phone=String(inv.businessPhone||'').trim();
 if(phone){
  doc.text(`Telp / HP: ${phone}`,14,addrY+addrLines.length*4.5);
 }

 if(t.layout==='band'){
  doc.setTextColor(ar,ag,ab);doc.setFont('helvetica','bold');doc.setFontSize(11);
  doc.text('NOTA INVOICE',pageW-14,18,{align:'right'});
  doc.setTextColor(255,255,255);doc.setFont('helvetica','normal');doc.setFontSize(9);
  doc.text(`No. ${inv.invoiceId||'-'}`,pageW-14,25,{align:'right'});
  doc.text(formatDateId(inv.invoiceDate,'long'),pageW-14,31,{align:'right'});
 }else if(t.layout==='paper'||t.layout==='minimal'){
  doc.setTextColor(pr,pg,pb);doc.setFont('helvetica','bold');doc.setFontSize(10);
  doc.text('NOTA INVOICE',pageW-14,topY,{align:'right'});
  doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(100,113,108);
  doc.text(`No. ${inv.invoiceId||'-'}`,pageW-14,topY+6,{align:'right'});
  doc.text(formatDateId(inv.invoiceDate,'long'),pageW-14,topY+11.5,{align:'right'});
 }else{
  doc.setFillColor(pr,pg,pb);doc.roundedRect(pageW-78,15,64,25,3,3,'F');
  doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(10);
  doc.text('NOTA INVOICE',pageW-72,22.5);
  doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(230,238,248);
  doc.text(`No. ${inv.invoiceId||'-'}`,pageW-72,28.5);
  doc.setDrawColor(ar,ag,ab);doc.setLineWidth(0.35);doc.line(pageW-72,31,pageW-20,31);
  doc.setTextColor(255,255,255);doc.text(formatDateId(inv.invoiceDate,'long'),pageW-72,36.5);
 }

 const custY = t.layout==='band' ? (phone?62:58) : (phone?58.5:54.8);
 doc.setTextColor(pr,pg,pb);doc.setFont('helvetica','bold');doc.setFontSize(12);
 doc.text(String(inv.customerName||'Pelanggan Umum'),14,custY);
 doc.setDrawColor(203,213,225);doc.setLineWidth(0.35);doc.line(14,custY+6,pageW-14,custY+6);

 const items=inv.items||[];
 runAutoTable(doc,{
  startY:custY+11,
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
 doc.text(thanksLines,14,textY);
 doc.setDrawColor(ar,ag,ab);doc.setLineWidth(0.8);
 doc.line(14,textY+thanksLines.length*5+1,72,textY+thanksLines.length*5+1);

 if(inv.notes){
  const noteY=textY+thanksLines.length*5+8;
  doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(71,85,105);
  doc.text('Catatan:',14,noteY);
  doc.setFont('helvetica','normal');doc.setTextColor(30,41,59);
  doc.text(doc.splitTextToSize(String(inv.notes),125),14,noteY+5);
 }

 const badgeY=pageH-28;
 doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(pr,pg,pb);
 theme.badges.forEach((b,idx)=>{
  const bx=14+idx*48;
  doc.text(doc.splitTextToSize(b,40),bx,badgeY+2);
  if(idx<2){doc.setDrawColor(203,213,225);doc.setLineWidth(0.3);doc.line(bx+44,badgeY-2,bx+44,badgeY+6);}
 });

 if(t.layout==='wave'){
  doc.setFillColor(ar,ag,ab);doc.triangle(0,pageH-12,pageW,pageH-18,pageW,pageH,'F');
  doc.setFillColor(pr,pg,pb);doc.triangle(0,pageH-7,pageW,pageH-13,pageW,pageH,'F');
  doc.setFillColor(pr,pg,pb);doc.rect(0,pageH-7,pageW,7,'F');
 }else if(t.layout==='band'){
  doc.setFillColor(ar,ag,ab);doc.rect(0,pageH-9,pageW,2,'F');
  doc.setFillColor(pr,pg,pb);doc.rect(0,pageH-7,pageW,7,'F');
 }else if(t.layout==='minimal'){
  doc.setFillColor(pr,pg,pb);doc.rect(14,pageH-14,pageW-28,1,'F');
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
  : t.layout==='band'
   ? `<div class="top-band" style="background:${t.hex.p};border-bottom:4px solid ${t.hex.a}"></div>`
   : t.layout==='frame'
    ? `<div class="top-frame" style="background:${t.hex.p};border-bottom:4px solid ${t.hex.a}"></div>`
    : '';
 const headClass = t.layout==='band' ? 'head head-dark' : 'head';
 const headStyle = t.layout==='band' ? `background:${t.hex.p};color:#fff;border-bottom:4px solid ${t.hex.a}` : `background:${t.hex.bg}`;
 const botMarkup = t.layout==='wave'
  ? `<div class="bot-wave" style="background:linear-gradient(174deg,transparent 0,transparent 42%,${t.hex.a} 42%,${t.hex.a} 62%,${t.hex.p} 62%,${t.hex.p} 100%)"></div>`
  : t.layout==='band'
   ? `<div class="bot-band" style="background:${t.hex.p};border-top:3px solid ${t.hex.a}"></div>`
   : '';
 const frameStyle = t.layout==='frame' ? `border:2px solid ${t.hex.a}` : '';
 return `<div class="sheet" style="background:${t.hex.bg};color:${t.hex.txt};${frameStyle}">
  ${t.layout==='band'?'':topMarkup}
  <div class="${headClass}" style="${headStyle}">
   <div class="brand-text">
    <h1 style="color:${t.layout==='band'?'#fff':t.hex.p}">${esc(biz)}</h1>
    <p style="color:${t.layout==='band'?'#d8e2ee':t.hex.mut}">${esc(inv.businessAddress||'-')}</p>
    ${String(inv.businessPhone||'').trim()?`<p class="phone" style="color:${t.layout==='band'?'#d8e2ee':t.hex.mut}">Telp / HP: ${esc(String(inv.businessPhone).trim())}</p>`:''}
   </div>
   <div class="inv-card" style="background:${t.hex.p};border:1px solid ${t.hex.a}44">
    <div class="lbl" style="color:${t.layout==='band'?t.hex.a:'#fff'}">NOTA INVOICE</div>
    <div class="num">No. ${esc(inv.invoiceId||'-')}</div>
    <div class="dt" style="border-top-color:${t.hex.a}66">${esc(formatDateId(inv.invoiceDate,'long'))}</div>
   </div>
  </div>
  <div class="body">
   <div class="cust"><div class="cust-name" style="color:${t.hex.p}">${esc(inv.customerName||'Pelanggan Umum')}</div></div>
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

export const INVOICE_PRINT_CSS = `*{box-sizing:border-box}body{font:14px/1.5 'Segoe UI',Arial,sans-serif;margin:0;padding:24px;color:#0f172a;background:#eef2f7;-webkit-print-color-adjust:exact;print-color-adjust:exact}.sheet{max-width:820px;margin:auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 16px 40px rgba(8,36,73,.12)}.top-wave,.top-frame,.bot-wave,.bot-band{height:20px}.top-frame{height:10px}.bot-band{height:12px}.head{padding:20px 32px;display:flex;justify-content:space-between;align-items:center;gap:20px}.brand-text h1{margin:0;font-size:24px;font-weight:800;line-height:1.15}.brand-text p{margin:5px 0 0;font-size:13px;white-space:pre-line}.inv-card{color:#fff;padding:13px 18px;border-radius:10px;min-width:205px}.inv-card .lbl{font-size:11.5px;font-weight:800;letter-spacing:.8px}.inv-card .num{font-size:12px;opacity:.9;margin-top:2px}.inv-card .dt{border-top:1px solid rgba(255,255,255,.25);margin-top:8px;padding-top:8px;font-size:12px;font-weight:600}.body{padding:16px 32px 26px}.cust{padding:10px 0 12px;border-bottom:1.5px solid #cbd5e1;margin-bottom:18px}.cust-name{font-size:16px;font-weight:700}.table-wrap{border:1px solid #d8e2ef;border-radius:10px;overflow:hidden}table{width:100%;border-collapse:collapse}th{color:#fff;font-size:12px;padding:11px 13px;text-align:left}td{padding:12px 13px;border-bottom:1px solid #e2e8f0;font-size:13.5px}tr:last-child td{border-bottom:0}tr:nth-child(even) td{background:rgba(148,163,184,.08)}.c{text-align:center}.r{text-align:right}.b{font-weight:700}.total-row{display:flex;justify-content:flex-end;margin-top:18px}.total-pill{display:inline-flex;align-items:stretch;border:1.5px solid;border-radius:8px;overflow:hidden}.total-pill span{padding:10px 18px;font-weight:700;font-size:12.5px;letter-spacing:.8px;display:flex;align-items:center}.total-pill strong{color:#fff;padding:10px 20px;font-size:17px;font-weight:700;display:flex;align-items:center}.thanks{margin-top:24px;font-style:italic;font-size:14.5px;max-width:440px}.thanks-line{width:170px;height:3px;margin-top:6px;border-radius:4px}.notes{margin-top:14px;font-size:12.5px;color:#475569;background:rgba(148,163,184,.1);border-left:3px solid;padding:8px 12px;border-radius:4px;white-space:pre-line}.badges{display:flex;align-items:center;gap:16px;margin-top:26px;flex-wrap:wrap}.badge{font-size:12px;font-weight:700;padding-right:16px;border-right:1px solid #cbd5e1}.badge:last-child{border-right:0}@media print{body{background:#fff;padding:0}.sheet{box-shadow:none;border-radius:0}}@media(max-width:600px){.head{flex-direction:column;align-items:flex-start;padding:16px 18px}.body{padding:14px 18px 20px}.inv-card{width:100%}th,td{padding:9px 8px;font-size:12px}.total-pill strong{font-size:15px;padding:9px 14px}}`;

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
