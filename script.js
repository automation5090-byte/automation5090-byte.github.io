/* THANAWY - app logic. Plain JS, no build step.
   Edit CONFIG below. Never put a service_role key in this file. */
'use strict';

/* ============================== CONFIG ============================== */
const CONFIG = {
  // Supabase (Project Settings > API). Only the anon/public key goes here.
  supabaseUrl: (/\.netlify\.app$/.test(location.hostname) ? location.origin + '/sb' : 'https://gbuchiajlonifxrerwbc.supabase.co'),
  supabaseAnonKey: 'sb_publishable_xSU01rnSZqeTFD5hR_QsCg_nFyTFbTk',
  bucket: 'pdfs',
  maxFileMB: 50,

  // Developer info shown in the "about the developer" window. Empty fields stay disabled.
  developer: {
    name: 'Mohamed Samir',
    title: 'Developer & Creator of THANAWY',
    photo: '',      // image URL, e.g. 'me.jpg'
    phone: '+201127331488',      // e.g. '+201001234567'
    whatsapp: '201127331488',   // digits with country code, e.g. '201001234567' (falls back to phone)
    email: 'automation5090@gmail.com'
  },
  whatsappMessage: 'أهلاً، وصلت إليك من موقع THANAWY وعندي استفسار.',

  // Used only while Supabase is not connected yet.
  fallbackSubjects: [
    { id: 'ara', name: 'اللغة العربية', slug: 'arabic', icon: 'book' },
    { id: 'eng', name: 'English', slug: 'english', icon: 'globe' },
    { id: 'mat', name: 'الرياضيات (Mathematics)', slug: 'mathematics', icon: 'calc' },
    { id: 'int', name: 'العلوم المتكاملة (Integrated Science)', slug: 'integrated-science', icon: 'atom' },
    { id: 'ger', name: 'اللغة الألمانية', slug: 'german', icon: 'globe' },
    { id: 'ita', name: 'اللغة الإيطالية', slug: 'italian', icon: 'globe' },
    { id: 'spa', name: 'اللغة الإسبانية', slug: 'spanish', icon: 'globe' },
    { id: 'fre', name: 'اللغة الفرنسية', slug: 'french', icon: 'globe' },
    { id: 'chi', name: 'اللغة الصينية', slug: 'chinese', icon: 'globe' },
    { id: 'his', name: 'التاريخ', slug: 'history', icon: 'clock' },
    { id: 'phi', name: 'الفلسفة والمنطق', slug: 'philosophy', icon: 'pen' },
    { id: 'ict', name: 'الكمبيوتر وتكنولوجيا المعلومات (ICT)', slug: 'ict', icon: 'file' },
    { id: 'ai', name: 'الذكاء الاصطناعي (AI)', slug: 'ai', icon: 'star' },
    { id: 'isl', name: 'التربية الدينية الإسلامية', slug: 'islamic-religion', icon: 'book' },
    { id: 'chr', name: 'التربية الدينية المسيحية', slug: 'christian-religion', icon: 'book' }
  ]
};

const CATEGORIES = { official: 'تقييمات الوزارة الرسمية', solved: 'التقييمات المحلولة' };
const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const PDFJS_WORKER = 'vendor/pdf.worker.min.js';

const ICONS = {
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4z"/><path d="M9 8h6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3 3 15 0 18"/><path d="M12 3c-3 3-3 15 0 18"/>',
  calc: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 7h6M9.5 12h.01M12 12h.01M14.5 12h.01M9.5 16h.01M12 16h.01M14.5 16h.01"/>',
  atom: '<circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  leaf: '<path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14z"/><path d="M5 19l8-8"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/><path d="M14 6l3 3"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'
};
const UI = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
  down: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  prev: '<path d="M6 15l6-6 6 6"/>',
  next: '<path d="M6 9l6 6 6-6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  empty: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  wa: '<path d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.5-4A8 8 0 1 1 20 11.5z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>'
};

/* ============================== helpers ============================== */
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');

function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
function svg(inner, cls) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  if (cls) s.setAttribute('class', cls);
  s.innerHTML = inner; // inner comes only from the constant tables above
  return s;
}
const ico = (name, cls) => svg(UI[name] || ICONS[name] || ICONS.book, cls);
const subjIcon = (name) => svg(ICONS[name] || ICONS.book);

const nfmt = new Intl.NumberFormat('en');
function fmtSize(b) {
  if (!b) return '';
  if (b < 1024 * 1024) return Math.max(1, Math.round(b / 1024)) + ' KB';
  return (b / 1024 / 1024).toFixed(1) + ' MB';
}
function fmtDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('ar-EG-u-nu-latn', { year: 'numeric', month: 'short', day: 'numeric' });
}
function normAr(s) {
  return String(s || '').toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .trim();
}
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
function slugify(s) {
  const base = String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return base;
}
function waLink(number, text) {
  const digits = String(number || '').replace(/\D/g, '');
  return digits ? 'https://wa.me/' + digits + (text ? '?text=' + encodeURIComponent(text) : '') : '';
}
function toast(msg, type) {
  const t = h('div', { class: 'toast ' + (type || ''), role: type === 'err' ? 'alert' : 'status' }, msg);
  $('#toasts').append(t);
  setTimeout(() => t.remove(), type === 'err' ? 6000 : 3500);
}
function confirmBox(title, text, okLabel) {
  return new Promise(resolve => {
    const d = $('#confirmModal');
    d.replaceChildren(h('div', { class: 'modal-body' },
      h('h3', {}, title), h('p', {}, text),
      h('div', { class: 'confirm-actions' },
        h('button', { class: 'btn danger', type: 'button', onclick: () => { d.close(); resolve(true); } }, okLabel || 'أيوه، امسح'),
        h('button', { class: 'btn', type: 'button', onclick: () => { d.close(); resolve(false); } }, 'لأ، سيبه'))));
    d.addEventListener('close', () => resolve(false), { once: true });
    d.showModal();
  });
}
function setMeta(title, desc) {
  document.title = title;
  const m = $('meta[name="description"]');
  if (m && desc) m.setAttribute('content', desc);
}
function setJsonLd(obj) {
  let s = $('#dynLd');
  if (!obj) { if (s) s.remove(); return; }
  if (!s) { s = h('script', { type: 'application/ld+json', id: 'dynLd' }); document.head.append(s); }
  s.textContent = JSON.stringify(obj);
}

/* ============================== data layer ============================== */
const configured = !!(CONFIG.supabaseUrl && CONFIG.supabaseAnonKey);
let sb = null;
const store = { subjects: [], docs: [], loaded: false, error: null, adminLoaded: false };

function initClient() {
  if (!configured || sb) return;
  if (!window.supabase) { store.error = 'مكتبة Supabase ما اتحمّلتش. اتأكد من الإنترنت.'; return; }
  sb = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });
}
function publicUrl(path, downloadName) {
  if (!path) return '';
  const opts = downloadName ? { download: downloadName } : undefined;
  return sb.storage.from(CONFIG.bucket).getPublicUrl(path, opts).data.publicUrl;
}
async function loadPublic(force) {
  if (store.loaded && !force) return;
  store.error = null;
  if (!configured) {
    store.subjects = CONFIG.fallbackSubjects.map((s, i) => ({ ...s, display_order: i, is_active: true }));
    store.docs = [];
    store.loaded = true;
    return;
  }
  initClient();
  if (!sb) { store.loaded = true; return; }
  // Resilient load: timeout + 3 attempts + last-good copy in localStorage (so a flaky network does not show an empty site).
  const fetchAll = () => Promise.all([
    sb.from('subjects').select('*').eq('is_active', true).order('display_order').order('created_at'),
    sb.from('documents').select('*').eq('is_published', true).order('display_order').order('created_at', { ascending: false })
  ]);
  const withTimeout = (p, ms) => Promise.race([p, new Promise(res => setTimeout(() => res([{ error: { message: 'timeout' } }, { error: { message: 'timeout' } }]), ms))]);
  let s, d;
  for (let attempt = 0; attempt < 3; attempt++) {
    try { [s, d] = await withTimeout(fetchAll(), 12000); } catch (e) { s = { error: e }; d = { error: e }; }
    if (!s.error && !d.error) break;
    if (attempt < 2) await new Promise(r => setTimeout(r, 600 * (attempt + 1) * (attempt + 1)));
  }
  if (s.error || d.error) {
    console.error(s.error || d.error);
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem('thanawy_last_good') || 'null'); } catch (e) {}
    if (cached && cached.subjects && cached.docs) { store.subjects = cached.subjects; store.docs = cached.docs; }
    else store.error = 'ما قدرناش نحمّل الملفات دلوقتي. جرّب تاني بعد شوية.';
    store.loaded = false; // next navigation tries again
    if (!store.retryTimer) store.retryTimer = setTimeout(() => { store.retryTimer = null; if (!store.loaded) { loadPublic(true).then(() => { if (!location.hash.startsWith('#/admin') && !location.hash.startsWith('#/f/')) route(); }); } }, 8000);
    return;
  }
  store.subjects = s.data; store.docs = d.data;
  try { localStorage.setItem('thanawy_last_good', JSON.stringify({ t: Date.now(), subjects: s.data, docs: d.data })); } catch (e) {}
  store.loaded = true;
}
const subjectById = id => store.subjects.find(s => s.id === id);
const docsOf = id => store.docs.filter(d => d.subject_id === id);

/* ============================== search ============================== */
function docHay(d) {
  const sub = subjectById(d.subject_id);
  return normAr([d.title, sub && sub.name, d.assessment_number, d.assessment_type, d.term, d.description,
    CATEGORIES[d.category], d.category === 'official' ? 'رسمي وزاره' : 'محلول',
    d.week ? 'اسبوع الاسبوع ' + d.week : '', d.month ? 'شهر ' + MONTHS[d.month - 1] + ' ' + d.month : ''].join(' '));
}
function matchDocs(q, list) {
  const toks = normAr(q).split(/\s+/).filter(Boolean);
  if (!toks.length) return list;
  return list.filter(d => { const hay = docHay(d); return toks.every(t => hay.includes(t)); });
}
function matchSubjects(q) {
  const toks = normAr(q).split(/\s+/).filter(Boolean);
  if (!toks.length) return [];
  return store.subjects.filter(s => { const n = normAr(s.name + ' ' + s.slug); return toks.every(t => n.includes(t)); });
}

/* ============================== shared views ============================== */
function emptyState(title, text) {
  return h('div', { class: 'empty' }, ico('empty'), h('strong', {}, title), text ? h('span', {}, text) : null);
}
function dataNotices() {
  const out = [];
  if (!configured) out.push(h('div', { class: 'notice warn' }, 'الموقع لسه متوصلش بقاعدة البيانات. المواد ظاهرة، لكن الملفات هتظهر أول ما يتم الربط ورفع أول ملف.'));
  if (store.error) out.push(h('div', { class: 'notice warn', role: 'alert' }, store.error));
  return out;
}
function docMeta(d, showSubject) {
  const sub = subjectById(d.subject_id);
  const bits = [];
  if (showSubject && sub) bits.push(sub.name);
  if (d.assessment_type) bits.push(d.assessment_type);
  if (d.assessment_number) bits.push('رقم ' + d.assessment_number);
  if (d.week) bits.push('الأسبوع ' + d.week);
  if (d.month) bits.push(MONTHS[d.month - 1]);
  if (d.term) bits.push(d.term);
  const row = h('div', { class: 'doc-meta' },
    h('span', { class: 'badge ' + d.category }, d.category === 'official' ? 'رسمي' : 'محلول'));
  if (isNew(d)) row.append(h('span', { class: 'badge new' }, 'جديد'));
  bits.forEach((b, i) => { if (i || true) row.append(h('span', { class: 'dot' }), h('span', {}, b)); });
  const sz = fmtSize(d.file_size);
  if (sz) row.append(h('span', { class: 'dot' }), h('span', {}, sz));
  row.append(h('span', { class: 'dot' }), h('span', {}, fmtDate(d.created_at)));
  return row;
}
const isNew = d => d.created_at && (Date.now() - new Date(d.created_at).getTime()) < 7 * 864e5;
function docRow(d, showSubject) {
  const dl = sb ? publicUrl(d.file_path, safeFileName(d.title)) : '#';
  return h('li', { class: 'doc' },
    h('div', {},
      h('div', { class: 'doc-title' }, d.title),
      docMeta(d, showSubject),
      d.description ? h('p', { class: 'doc-desc' }, d.description) : null,
      d.category === 'official' && d.source_url ? h('a', { class: 'source', href: d.source_url, target: '_blank', rel: 'noopener noreferrer' }, 'مصدر الملف') : null),
    h('div', { class: 'doc-actions' },
      h('a', { class: 'btn primary', href: '#/f/' + d.id }, ico('eye'), 'افتح وشوف'),
      h('a', { class: 'btn', href: dl, download: safeFileName(d.title), rel: 'noopener' }, ico('down'), 'حمّل الملف')));
}
function safeFileName(t) { return String(t || 'thanawy').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 80) + '.pdf'; }
function docList(list, showSubject) {
  return h('ul', { class: 'docs' }, list.map(d => docRow(d, showSubject)));
}
function subjectRow(s, i) {
  const n = docsOf(s.id).length;
  return h('a', { class: 'subject', href: '#/s/' + s.slug },
    h('span', { class: 'num' }, String(i + 1).padStart(2, '0')),
    h('span', { class: 'ico' }, subjIcon(s.icon)),
    h('span', { class: 'name' }, s.name),
    h('span', { class: 'count' }, n ? nfmt.format(n) + (n === 1 ? ' ملف' : ' ملف') : 'لسه فاضية'),
    ico('arrow', 'arr'));
}
function secHead(title, href, linkText) {
  return h('div', { class: 'sec-head' }, h('h2', {}, title), href ? h('a', { href }, linkText || 'شوف الكل') : null);
}

/* ============================== home ============================== */
async function viewHome() {
  setMeta('THANAWY | تقييمات ومراجعات أولى ثانوي لغات في مكان واحد',
    'مكتبة رقمية مجانية لطلاب الصف الأول الثانوي لغات في مصر: تقييمات الوزارة والمراجعات المحلولة لكل المواد، تفتحها وتحمّلها من مكان واحد.');
  setJsonLd(null);
  app.replaceChildren(h('div', { class: 'wrap loading' }, h('div', { class: 'spin' }), 'ثواني...'));
  await loadPublic();

  const results = h('div', { id: 'results', 'aria-live': 'polite' });
  const sections = h('div', { id: 'homeSections' });
  const input = h('input', { type: 'search', id: 'q', placeholder: 'اكتب اسم المادة أو التقييم اللي محتاجه...', autocomplete: 'off', enterkeyhint: 'search' });
  const doSearch = () => {
    const q = input.value.trim();
    sections.hidden = !!q;
    if (!q) { results.replaceChildren(); return; }
    const subs = matchSubjects(q);
    const docs = matchDocs(q, store.docs);
    const box = h('div', { class: 'section' });
    if (!subs.length && !docs.length) { box.append(emptyState('ملقيناش اللي بتدور عليه', 'جرّب تبحث بطريقة تانية.')); }
    else {
      if (subs.length) box.append(secHead('المواد'), h('div', { class: 'subjects' }, subs.map((s, i) => subjectRow(s, store.subjects.indexOf(s)))));
      if (docs.length) box.append(h('div', { style: 'height:22px' }), secHead('الملفات (' + nfmt.format(docs.length) + ')'), docList(docs.slice(0, 40), true));
    }
    results.replaceChildren(box);
  };
  input.addEventListener('input', debounce(doSearch, 120));

  const official = store.docs.filter(d => d.category === 'official').slice(0, 5);
  const solved = store.docs.filter(d => d.category === 'solved').slice(0, 5);
  const latest = [...store.docs].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 6);

  sections.append(
    h('section', { class: 'section', id: 'subjects', 'aria-labelledby': 'h-subj' },
      h('div', { class: 'sec-head' }, h('h2', { id: 'h-subj' }, 'تقييم إيه عندك النهارده؟')),
      h('div', { class: 'subjects' }, store.subjects.map(subjectRow))),
    h('section', { class: 'section', 'aria-labelledby': 'h-new' },
      h('div', { class: 'sec-head' }, h('h2', { id: 'h-new' }, 'لسه نازلين جديد 👀')),
      latest.length ? docList(latest, true) : emptyState('لسه مفيش ملفات', 'أول ما نرفع ملفات جديدة هتلاقيها هنا.')),
    h('section', { class: 'section', 'aria-labelledby': 'h-off' },
      h('div', { class: 'sec-head' }, h('h2', { id: 'h-off' }, CATEGORIES.official), official.length ? h('a', { href: '#/c/official' }, 'شوف الكل') : null),
      h('p', { class: 'sub-note' }, 'الملفات الصادرة من وزارة التربية والتعليم، ومعاها رابط المصدر لما يكون متاح.'),
      official.length ? docList(official, true) : emptyState('لسه مفيش تقييمات رسمية متضافة', 'بنضيف الملف بعد ما نتأكد من مصدره.')),
    h('section', { class: 'section', 'aria-labelledby': 'h-sol' },
      h('div', { class: 'sec-head' }, h('h2', { id: 'h-sol' }, CATEGORIES.solved), solved.length ? h('a', { href: '#/c/solved' }, 'شوف الكل') : null),
      h('p', { class: 'sub-note' }, 'مراجعات وحلول معمولة بواسطة مدرسين وطلاب، مش صادرة من الوزارة.'),
      solved.length ? docList(solved, true) : emptyState('لسه مفيش تقييمات محلولة', 'هتتضاف هنا قريب.')));

  app.replaceChildren(
    h('section', { class: 'hero' }, h('div', { class: 'wrap' },
      h('p', { class: 'eyebrow' }, 'أهلاً بيك في مكانك!'),
      h('h1', {}, 'كل تقييماتك في مكان واحد.'),
      h('p', { class: 'lead' }, 'بدل ما تلف كتير، كل اللي محتاجه هتلاقيه هنا.'),
      h('div', { class: 'search', role: 'search' },
        h('label', { for: 'q' }, 'بتدور على إيه؟'),
        h('div', { class: 'field' }, ico('search'), input)))),
    h('div', { class: 'wrap' }, dataNotices(), results, sections));
  const qs = new URLSearchParams((location.hash.split('?')[1]) || '').get('q');
  if (qs) { input.value = qs; doSearch(); }
}

/* ============================== library (subject / category) ============================== */
async function viewLibrary(opts) {
  app.replaceChildren(h('div', { class: 'wrap loading' }, h('div', { class: 'spin' }), 'ثواني...'));
  await loadPublic();
  const subject = opts.slug ? store.subjects.find(s => s.slug === opts.slug) : null;
  if (opts.slug && !subject) return viewNotFound();
  if (opts.category && !CATEGORIES[opts.category]) return viewNotFound();

  const title = subject ? subject.name : CATEGORIES[opts.category];
  setMeta(title + ' | THANAWY', subject
    ? 'تقييمات ومراجعات ' + subject.name + ' للصف الأول الثانوي لغات: الرسمية من الوزارة والمحلولة، افتحها أو حمّلها.'
    : title + ' لكل مواد الصف الأول الثانوي لغات.');
  setJsonLd({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'THANAWY', item: location.href.split('#')[0] },
    { '@type': 'ListItem', position: 2, name: title }] });

  const f = { q: '', category: opts.category || 'all', week: '', type: '', subject: subject ? subject.id : '' };
  const base = () => store.docs.filter(d => (!subject || d.subject_id === subject.id) && (!opts.category || d.category === opts.category));
  const baseDocs = base();
  const weeks = [...new Set(baseDocs.map(d => d.week).filter(Boolean))].sort((a, b) => a - b);
  const types = [...new Set(baseDocs.map(d => d.assessment_type).filter(Boolean))];

  const listBox = h('div', { id: 'libList', 'aria-live': 'polite' });
  const countEl = h('p', { class: 'result-count' });
  const apply = () => {
    let list = baseDocs;
    if (!opts.category && f.category !== 'all') list = list.filter(d => d.category === f.category);
    if (!subject && f.subject) list = list.filter(d => d.subject_id === f.subject);
    if (f.week) list = list.filter(d => String(d.week) === f.week);
    if (f.type) list = list.filter(d => d.assessment_type === f.type);
    list = matchDocs(f.q, list);
    countEl.textContent = list.length ? nfmt.format(list.length) + (list.length === 1 ? ' ملف' : ' ملف') : '';
    listBox.replaceChildren(list.length ? docList(list, !subject)
      : baseDocs.length ? emptyState('ملقيناش اللي بتدور عليه', 'جرّب تبحث بطريقة تانية.')
      : emptyState('لسه مفيش ملفات هنا', 'أول ما نرفع ملفات للقسم ده هتلاقيها هنا.'));
  };
  const sel = (label, opts2, key) => h('label', { class: 'fld' }, label,
    h('select', { onchange: e => { f[key] = e.target.value; apply(); } }, opts2.map(([v, t]) => h('option', { value: v }, t))));
  const filters = h('div', { class: 'filters' },
    h('label', { class: 'fld full' }, 'بحث في الملفات',
      h('input', { type: 'search', placeholder: 'اسم الملف أو رقم التقييم...', oninput: debounce(e => { f.q = e.target.value; apply(); }, 120) })),
    !subject ? sel('المادة', [['', 'كل المواد'], ...store.subjects.map(s => [s.id, s.name])], 'subject') : null,
    weeks.length ? sel('الأسبوع', [['', 'كل الأسابيع'], ...weeks.map(w => [String(w), 'الأسبوع ' + w])], 'week') : null,
    types.length ? sel('نوع الملف', [['', 'كل الأنواع'], ...types.map(t => [t, t])], 'type') : null);

  const tabs = opts.category ? null : h('div', { class: 'tabs', role: 'group', 'aria-label': 'القسم' },
    [['all', 'الكل'], ['official', 'الرسمية'], ['solved', 'المحلولة']].map(([k, t]) =>
      h('button', { class: 'tab', type: 'button', 'aria-pressed': String(f.category === k), onclick: e => {
        f.category = k; tabs.querySelectorAll('.tab').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); apply(); } }, t)));

  app.replaceChildren(
    h('section', { class: 'page-head' }, h('div', { class: 'wrap' },
      h('div', { class: 'crumbs' }, h('a', { href: '#/' }, 'الرئيسية'), ' / ', title),
      h('h1', {}, title),
      subject ? h('p', {}, nfmt.format(docsOf(subject.id).length) + ' ملف في المادة دي') : h('p', {}, opts.category === 'official' ? 'الملفات الصادرة من وزارة التربية والتعليم.' : 'مراجعات وحلول معمولة بواسطة طرف تاني، مش من الوزارة.'),
      tabs)),
    h('div', { class: 'wrap' }, dataNotices(), filters, countEl, listBox));
  apply();
}

function viewNotFound() {
  setMeta('الصفحة مش موجودة | THANAWY', '');
  app.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'empty' }, ico('empty'), h('strong', {}, 'الصفحة دي مش موجودة'),
    h('a', { class: 'btn primary', href: '#/', style: 'margin-top:14px' }, 'ارجع للرئيسية'))));
}

/* ============================== PDF viewer ============================== */
let viewerCleanup = null;
async function viewViewer(id) {
  app.replaceChildren(h('div', { class: 'wrap loading' }, h('div', { class: 'spin' }), 'بنجهّز الملف...'));
  await loadPublic();
  let d = store.docs.find(x => x.id === id);
  if (!d && sb) { // maybe a hidden file opened by an admin
    const r = await sb.from('documents').select('*').eq('id', id).maybeSingle();
    if (r.data) { d = r.data; if (!subjectById(d.subject_id)) { const s = await sb.from('subjects').select('*').eq('id', d.subject_id).maybeSingle(); if (s.data) store.subjects.push(s.data); } }
  }
  if (!d) return viewNotFound();
  const sub = subjectById(d.subject_id);
  setMeta(d.title + ' | THANAWY', 'اقرأ ' + d.title + (sub ? ' في مادة ' + sub.name : '') + ' مباشرة على THANAWY.');
  setJsonLd(null);

  const url = publicUrl(d.file_path);
  const dlUrl = publicUrl(d.file_path, safeFileName(d.title));
  const backHref = sub ? '#/s/' + sub.slug : '#/';

  const pageInput = h('input', { type: 'number', min: '1', value: '1', 'aria-label': 'رقم الصفحة', disabled: true });
  const totalEl = h('span', {}, '/ -');
  const zoomEl = h('span', { class: 'vb-zoom' }, '100%');
  const bar = h('i');
  const mk = (name, label, fn) => h('button', { class: 'vb-btn', type: 'button', 'aria-label': label, title: label, onclick: fn, disabled: true }, ico(name));
  const bPrev = mk('prev', 'الصفحة اللي قبلها', () => goTo(cur - 1));
  const bNext = mk('next', 'الصفحة اللي بعدها', () => goTo(cur + 1));
  const bOut = mk('minus', 'تصغير', () => setZoom(zoom / 1.2));
  const bIn = mk('plus', 'تكبير', () => setZoom(zoom * 1.2));
  const bFit = mk('fit', 'ملاءمة العرض', () => setZoom(1));
  const pagesEl = h('div', { class: 'pdf-pages' });
  const stage = h('div', { class: 'viewer-stage' }, h('div', { class: 'wrap' }, pagesEl));
  const status = h('div', { class: 'viewer-msg' }, h('div', { class: 'spin' }), h('p', { style: 'margin-top:12px' }, 'بنحمّل الملف...'));
  pagesEl.append(status);

  app.replaceChildren(
    h('div', { class: 'viewer-bar' },
      h('div', { class: 'wrap vb-row' },
        h('a', { class: 'vb-btn', href: backHref, 'aria-label': 'رجوع' }, ico('back'), h('span', { class: 'lbl' }, 'رجوع')),
        h('div', { class: 'vb-title', title: d.title }, d.title),
        h('a', { class: 'vb-btn dl', href: dlUrl, download: safeFileName(d.title), rel: 'noopener', 'aria-label': 'حمّل الملف' }, ico('down'), h('span', { class: 'lbl' }, 'حمّل الملف')),
        h('div', { class: 'vb-tools' }, bPrev, h('span', { class: 'vb-page' }, pageInput, totalEl), bNext, bOut, zoomEl, bIn, bFit)),
      h('div', { class: 'vb-progress' }, bar)),
    stage);

  const fail = (msg) => {
    pagesEl.replaceChildren(h('div', { class: 'viewer-msg' }, h('strong', {}, 'مقدرناش نفتح الملف'), h('p', {}, msg),
      h('div', { class: 'doc-actions', style: 'justify-content:center;margin-top:14px' },
        h('a', { class: 'btn primary', href: dlUrl, download: safeFileName(d.title) }, ico('down'), 'حمّل الملف'),
        h('button', { class: 'btn', type: 'button', onclick: () => viewViewer(id) }, 'جرّب تاني'))));
  };
  if (!window.pdfjsLib) return fail('عارض الملفات ما اتحمّلش. اتأكد من الإنترنت وجرّب تاني.');
  pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;

  let pdf = null, task = null, zoom = 1, fit = 1, cur = 1, io = null, destroyed = false;
  const slots = [];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let baseW = 612, baseH = 792;

  const stageWidth = () => Math.max(260, Math.min(stage.clientWidth - 32, 980));
  function layout() {
    fit = stageWidth() / baseW;
    const sc = fit * zoom;
    zoomEl.textContent = Math.round(zoom * 100) + '%';
    slots.forEach(s => {
      s.el.style.width = Math.floor(baseW * sc) + 'px';
      s.el.style.height = Math.floor(baseH * sc) + 'px';
      s.scale = 0;
    });
    slots.forEach(s => { if (s.visible) renderSlot(s); });
  }
  async function renderSlot(s) {
    const sc = fit * zoom;
    if (s.scale === sc || s.busy || destroyed) return;
    s.busy = true;
    try {
      const page = await pdf.getPage(s.n);
      const vp = page.getViewport({ scale: sc });
      const canvas = h('canvas');
      canvas.width = Math.floor(vp.width * dpr); canvas.height = Math.floor(vp.height * dpr);
      canvas.style.width = Math.floor(vp.width) + 'px'; canvas.style.height = Math.floor(vp.height) + 'px';
      s.el.style.width = Math.floor(vp.width) + 'px'; s.el.style.height = Math.floor(vp.height) + 'px';
      s.rt = page.render({ canvasContext: canvas.getContext('2d'), viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null });
      await s.rt.promise;
      if (destroyed) return;
      s.el.replaceChildren(canvas);
      s.scale = sc;
    } catch (e) {
      if (e && e.name === 'RenderingCancelledException') { s.scale = 0; }
      else if (!destroyed) { s.el.replaceChildren(h('div', { class: 'ph' }, 'الصفحة دي ما اتعرضتش')); console.error(e); }
    } finally {
      s.busy = false;
      if (!destroyed && s.visible && s.scale !== fit * zoom) renderSlot(s);
    }
  }
  function setZoom(z) {
    zoom = Math.min(3, Math.max(0.5, z));
    const keep = slots[cur - 1];
    slots.forEach(s => { if (s.rt) try { s.rt.cancel(); } catch (e) { /* ignore */ } });
    layout();
    if (keep) keep.el.scrollIntoView({ block: 'start' });
  }
  function goTo(n) {
    n = Math.min(pdf.numPages, Math.max(1, Math.round(n) || 1));
    slots[n - 1].el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    cur = n; syncPage();
  }
  function syncPage() { pageInput.value = String(cur); bPrev.disabled = cur <= 1; bNext.disabled = cur >= pdf.numPages; }
  const onScroll = () => {
    if (!slots.length) return;
    const mid = window.innerHeight * 0.45; let best = cur;
    for (const s of slots) { const r = s.el.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) { best = s.n; break; } }
    if (best !== cur) { cur = best; syncPage(); }
  };
  const onResize = debounce(() => { if (pdf) { layout(); } }, 200);
  const onKey = e => {
    if (!pdf || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === '+' || e.key === '=') setZoom(zoom * 1.2);
    else if (e.key === '-') setZoom(zoom / 1.2);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onKey);
  viewerCleanup = () => {
    destroyed = true;
    window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize); window.removeEventListener('keydown', onKey);
    if (io) io.disconnect();
    try { if (task) task.destroy(); } catch (e) { /* ignore */ }
    viewerCleanup = null;
  };
  pageInput.addEventListener('change', () => pdf && goTo(Number(pageInput.value)));
  pageInput.addEventListener('keydown', e => { if (e.key === 'Enter') pageInput.blur(); });

  try {
    task = pdfjsLib.getDocument({ url, withCredentials: false });
    task.onProgress = p => { if (p.total) bar.style.width = Math.min(100, Math.round(p.loaded / p.total * 100)) + '%'; };
    pdf = await task.promise;
    if (destroyed) return;
    bar.style.width = '100%'; setTimeout(() => { bar.style.width = '0'; }, 400);
    const p1 = await pdf.getPage(1); const v1 = p1.getViewport({ scale: 1 }); baseW = v1.width; baseH = v1.height;
    pagesEl.replaceChildren();
    io = new IntersectionObserver(entries => {
      entries.forEach(en => { const s = slots[Number(en.target.dataset.n) - 1]; s.visible = en.isIntersecting; if (en.isIntersecting) renderSlot(s); });
    }, { rootMargin: '700px 0px' });
    for (let i = 1; i <= pdf.numPages; i++) {
      const el = h('div', { class: 'pdf-page', 'data-n': String(i), role: 'img', 'aria-label': 'صفحة ' + i }, h('div', { class: 'ph' }, h('div', { class: 'spin' })));
      const s = { n: i, el, scale: 0, visible: false, busy: false };
      slots.push(s); pagesEl.append(el); io.observe(el);
    }
    totalEl.textContent = '/ ' + pdf.numPages;
    pageInput.max = String(pdf.numPages);
    [pageInput, bOut, bIn, bFit].forEach(b => { b.disabled = false; });
    layout(); syncPage();
  } catch (e) {
    if (destroyed) return;
    console.error(e);
    const msg = e && e.name === 'PasswordException' ? 'الملف محمي بكلمة سر.'
      : e && (e.name === 'MissingPDFException' || e.status === 404) ? 'الملف ده مش موجود على السيرفر.'
      : e && e.name === 'InvalidPDFException' ? 'الملف تالف أو مش PDF سليم.'
      : 'تأكد من الإنترنت وجرّب تاني، أو حمّل الملف على جهازك.';
    fail(msg);
  }
}

/* ============================== developer modal ============================== */
function openDev() {
  const dv = CONFIG.developer;
  const initials = dv.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const wa = waLink(dv.whatsapp || dv.phone, CONFIG.whatsappMessage);
  const row = (icon, label, value, href) => {
    const on = !!(value && href);
    return h(on ? 'a' : 'div', Object.assign({ class: 'dev-link' + (on ? '' : ' off') }, on ? { href, target: href.startsWith('http') ? '_blank' : null, rel: 'noopener noreferrer' } : {}),
      ico(icon), h('div', {}, h('small', {}, label), h('span', {}, value || 'هيتضاف قريب')));
  };
  const d = $('#devModal');
  d.replaceChildren(h('div', { class: 'modal-body dev' },
    h('button', { class: 'icon-btn modal-x', type: 'button', 'aria-label': 'إغلاق', onclick: () => d.close() }, ico('x')),
    h('div', { class: 'dev-photo' }, dv.photo ? h('img', { src: dv.photo, alt: dv.name }) : initials),
    h('h2', { id: 'devName' }, dv.name),
    h('p', { class: 'role' }, dv.title),
    h('div', { class: 'dev-links' },
      row('phone', 'الهاتف', dv.phone, dv.phone ? 'tel:' + dv.phone.replace(/[^\d+]/g, '') : ''),
      row('wa', 'WhatsApp', dv.whatsapp || dv.phone ? '+' + String(dv.whatsapp || dv.phone).replace(/\D/g, '') : '', wa),
      row('mail', 'البريد الإلكتروني', dv.email, dv.email ? 'mailto:' + dv.email : ''))));
  d.showModal();
}

/* ============================== admin ============================== */
let adminUser = null;
async function viewAdmin() {
  document.body.classList.add('is-admin');
  setMeta('لوحة الإدارة | THANAWY', ''); setJsonLd(null);
  if (!configured) {
    app.replaceChildren(h('div', { class: 'login' }, h('h1', {}, 'لوحة الإدارة'),
      h('div', { class: 'notice warn' }, 'لسه ما ربطتش Supabase. افتح script.js وحط supabaseUrl وsupabaseAnonKey في الأول، وخطوات الربط في ملف README.'),
      h('a', { class: 'btn', href: '#/' }, 'رجوع للموقع')));
    return;
  }
  initClient();
  if (!sb) { app.replaceChildren(h('div', { class: 'login' }, h('div', { class: 'notice warn' }, store.error))); return; }
  const { data } = await sb.auth.getSession();
  if (!data.session) return adminLogin();
  const ok = await checkAdmin(data.session.user);
  if (!ok) return;
  adminShell();
}
async function checkAdmin(user) {
  const r = await sb.from('profiles').select('role').eq('user_id', user.id).maybeSingle();
  if (r.error || !r.data || r.data.role !== 'admin') {
    await sb.auth.signOut();
    adminLogin('الحساب ده مش متسجّل كمدير.');
    return false;
  }
  adminUser = user; return true;
}
function adminLogin(errMsg) {
  const err = h('p', { class: 'err-text', role: 'alert' }, errMsg || '');
  const email = h('input', { type: 'email', required: true, autocomplete: 'username', dir: 'ltr' });
  const pass = h('input', { type: 'password', required: true, autocomplete: 'current-password', dir: 'ltr' });
  const btn = h('button', { class: 'btn primary', type: 'submit' }, 'دخول');
  const form = h('form', { class: 'form', onsubmit: async e => {
    e.preventDefault(); err.textContent = ''; btn.disabled = true; btn.textContent = 'ثواني...';
    const r = await sb.auth.signInWithPassword({ email: email.value.trim(), password: pass.value });
    btn.disabled = false; btn.textContent = 'دخول';
    if (r.error) { err.textContent = 'الإيميل أو كلمة السر مش صح.'; return; }
    if (await checkAdmin(r.data.user)) adminShell();
  } },
    h('label', { class: 'fld' }, 'الإيميل', email), h('label', { class: 'fld' }, 'كلمة السر', pass), err, btn);
  app.replaceChildren(h('div', { class: 'login' }, h('h1', {}, 'لوحة الإدارة'), h('p', {}, 'دخول للمديرين بس.'), form,
    h('p', { style: 'margin-top:18px' }, h('a', { class: 'link-btn', href: '#/' }, 'رجوع للموقع'))));
  email.focus();
}
async function loadAdminData() {
  const [s, d] = await Promise.all([
    sb.from('subjects').select('*').order('display_order').order('created_at'),
    sb.from('documents').select('*').order('display_order').order('created_at', { ascending: false })
  ]);
  if (s.error || d.error) { toast('مقدرناش نحمّل البيانات: ' + (s.error || d.error).message, 'err'); return false; }
  store.subjects = s.data; store.docs = d.data; store.adminLoaded = true; store.loaded = true;
  return true;
}
function adminShell() {
  const body = h('div', { class: 'wrap' });
  let tab = 'files';
  const tabs = h('div', { class: 'admin-tabs', role: 'tablist' });
  const draw = async () => {
    tabs.replaceChildren(...[['files', 'الملفات'], ['subjects', 'المواد']].map(([k, t]) =>
      h('button', { role: 'tab', type: 'button', 'aria-selected': String(tab === k), onclick: () => { tab = k; draw(); } }, t)));
    if (!store.adminLoaded) { body.replaceChildren(h('div', { class: 'loading' }, h('div', { class: 'spin' }), 'بنحمّل...')); if (!(await loadAdminData())) return; }
    if (tab === 'files') adminFiles(body, draw); else adminSubjects(body, draw);
  };
  app.replaceChildren(
    h('div', { class: 'admin-top' }, h('div', { class: 'wrap' },
      h('span', { class: 'logo' }, h('span', { class: 'logo-mark' }), 'THANAWY'), h('span', { class: 'tag' }, 'لوحة الإدارة'),
      h('a', { class: 'btn', href: '#/' }, 'شوف الموقع'),
      h('button', { class: 'btn', type: 'button', style: 'margin-inline-start:0', onclick: async () => { await sb.auth.signOut(); store.adminLoaded = false; store.loaded = false; adminUser = null; adminLogin(); } }, 'خروج'))),
    h('div', { class: 'wrap' }, tabs), body);
  draw();
}

function adminFiles(root, redraw) {
  const f = { q: '', subject: '', category: '' };
  const total = store.docs.length;
  const stats = h('div', { class: 'stats' },
    h('div', { class: 'stat' }, h('b', {}, nfmt.format(total)), h('span', {}, 'كل الملفات')),
    ...store.subjects.map(s => h('div', { class: 'stat' }, h('b', {}, nfmt.format(store.docs.filter(d => d.subject_id === s.id).length)), h('span', {}, s.name))));
  const list = h('div');
  const drawList = () => {
    let items = store.docs.filter(d => (!f.subject || d.subject_id === f.subject) && (!f.category || d.category === f.category));
    items = matchDocs(f.q, items);
    const reorderable = !f.q;
    list.replaceChildren(...(items.length ? items.map((d, i) => {
      const sub = subjectById(d.subject_id);
      return h('div', { class: 'arow' },
        h('div', {}, h('div', { class: 'ttl' }, d.title),
          h('div', { class: 'sub' },
            h('span', { class: 'badge ' + d.category }, d.category === 'official' ? 'رسمي' : 'محلول'),
            !d.is_published ? h('span', { class: 'badge hidden' }, 'مخفي') : null,
            sub ? h('span', {}, sub.name) : null,
            d.week ? h('span', {}, 'أسبوع ' + d.week) : null, d.month ? h('span', {}, MONTHS[d.month - 1]) : null,
            h('span', {}, fmtSize(d.file_size)), h('span', {}, fmtDate(d.created_at)))),
        h('div', { class: 'acts' },
          h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: d.is_published, onchange: async e => {
            const v = e.target.checked; const r = await sb.from('documents').update({ is_published: v }).eq('id', d.id);
            if (r.error) { e.target.checked = !v; toast('ما اتحفظش: ' + r.error.message, 'err'); } else { d.is_published = v; toast(v ? 'الملف ظاهر للطلاب' : 'الملف اتخفى', 'ok'); drawList(); } } }), 'ظاهر'),
          reorderable ? h('button', { class: 'btn sm', type: 'button', 'aria-label': 'فوق', disabled: i === 0, onclick: () => moveDoc(items, i, -1) }, '↑') : null,
          reorderable ? h('button', { class: 'btn sm', type: 'button', 'aria-label': 'تحت', disabled: i === items.length - 1, onclick: () => moveDoc(items, i, 1) }, '↓') : null,
          h('a', { class: 'btn sm', href: '#/f/' + d.id, target: '_blank', rel: 'noopener' }, 'فتح'),
          h('button', { class: 'btn sm', type: 'button', onclick: () => fileForm(d, redraw) }, 'تعديل'),
          h('button', { class: 'btn sm danger', type: 'button', onclick: () => deleteDoc(d, redraw) }, 'حذف')));
    }) : [emptyState(total ? 'مفيش نتايج' : 'لسه مفيش ملفات', total ? 'غيّر الفلتر.' : 'دوس "ملف جديد" وارفع أول ملف.')]));
  };
  async function moveDoc(items, i, dir) {
    const j = i + dir; if (j < 0 || j >= items.length) return;
    const arr = [...items]; [arr[i], arr[j]] = [arr[j], arr[i]];
    const changes = []; arr.forEach((d, idx) => { if (d.display_order !== idx) changes.push([d, idx]); });
    for (const [d, idx] of changes) {
      const r = await sb.from('documents').update({ display_order: idx }).eq('id', d.id);
      if (r.error) { toast('الترتيب ما اتحفظش: ' + r.error.message, 'err'); return; }
      d.display_order = idx;
    }
    store.docs.sort((a, b) => a.display_order - b.display_order || new Date(b.created_at) - new Date(a.created_at));
    drawList();
  }
  const toolbar = h('div', { class: 'toolbar' },
    h('label', { class: 'fld' }, 'بحث', h('input', { type: 'search', placeholder: 'اسم الملف...', oninput: debounce(e => { f.q = e.target.value; drawList(); }, 120) })),
    h('label', { class: 'fld' }, 'المادة', h('select', { onchange: e => { f.subject = e.target.value; drawList(); } }, h('option', { value: '' }, 'الكل'), store.subjects.map(s => h('option', { value: s.id }, s.name)))),
    h('label', { class: 'fld' }, 'النوع', h('select', { onchange: e => { f.category = e.target.value; drawList(); } }, h('option', { value: '' }, 'الكل'), h('option', { value: 'official' }, 'رسمي'), h('option', { value: 'solved' }, 'محلول'))),
    h('button', { class: 'btn accent', type: 'button', onclick: () => { if (!store.subjects.length) return toast('ضيف مادة الأول من تاب المواد.', 'err'); fileForm(null, redraw); } }, ico('plus'), 'ملف جديد'));
  root.replaceChildren(stats, toolbar, list);
  drawList();
}

async function deleteDoc(d, redraw) {
  const yes = await confirmBox('تمسح الملف؟', '"' + d.title + '" هيتمسح نهائيًا ومش هتعرف ترجّعه.');
  if (!yes) return;
  const r = await sb.from('documents').delete().eq('id', d.id);
  if (r.error) return toast('الحذف فشل: ' + r.error.message, 'err');
  const rm = await sb.storage.from(CONFIG.bucket).remove([d.file_path]);
  if (rm.error) toast('اتمسح من القائمة، بس ملف الـ PDF فاضل في التخزين.', 'err'); else toast('الملف اتمسح', 'ok');
  store.docs = store.docs.filter(x => x.id !== d.id); redraw();
}

async function validatePdf(file) {
  if (!file) return 'اختار ملف PDF.';
  if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) return 'لازم الملف يكون PDF.';
  if (file.size > CONFIG.maxFileMB * 1024 * 1024) return 'حجم الملف أكبر من ' + CONFIG.maxFileMB + ' MB.';
  if (file.size < 100) return 'الملف فاضي أو تالف.';
  const head = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer());
  if (head !== '%PDF-') return 'الملف ده مش PDF سليم.';
  return '';
}

function fileForm(doc, redraw) {
  const isEdit = !!doc;
  const dlg = h('dialog', { class: 'modal wide' });
  const err = h('p', { class: 'err-text', role: 'alert' });
  const val = k => (doc && doc[k] != null ? doc[k] : '');
  const types = [...new Set(store.docs.map(d => d.assessment_type).filter(Boolean))];
  const inTitle = h('input', { required: true, maxlength: 200, value: val('title') });
  const inSubject = h('select', { required: true }, store.subjects.map(s => h('option', { value: s.id }, s.name)));
  inSubject.value = doc ? doc.subject_id : (store.subjects[0] || {}).id;
  const inCat = h('select', {}, h('option', { value: 'official' }, 'رسمي من الوزارة'), h('option', { value: 'solved' }, 'محلول / مراجعة'));
  inCat.value = doc ? doc.category : 'official';
  const inType = h('input', { list: 'typeList', value: val('assessment_type'), placeholder: 'مثلاً: تقييم أسبوعي' });
  const dl = h('datalist', { id: 'typeList' }, types.map(t => h('option', { value: t })));
  const inNum = h('input', { value: val('assessment_number'), placeholder: 'مثلاً: 3' });
  const inWeek = h('input', { type: 'number', min: 1, max: 40, value: val('week') });
  const inMonth = h('select', {}, h('option', { value: '' }, 'من غير شهر'), MONTHS.map((m, i) => h('option', { value: i + 1 }, m)));
  inMonth.value = val('month');
  const inTerm = h('input', { value: val('term'), placeholder: 'الترم الأول / التاني' });
  const inSrc = h('input', { type: 'url', dir: 'ltr', value: val('source_url'), placeholder: 'https://...' });
  const inDesc = h('textarea', { maxlength: 500 }, val('description'));
  const inPub = h('input', { type: 'checkbox', checked: doc ? doc.is_published : true });
  const inFile = h('input', { type: 'file', accept: 'application/pdf,.pdf' });
  const fn = h('div', { class: 'fn' }, isEdit ? 'الملف الحالي: ' + (doc.file_size ? fmtSize(doc.file_size) : '') + '. اختار ملف جديد بس لو عايز تستبدله.' : 'PDF بحد أقصى ' + CONFIG.maxFileMB + ' MB.');
  const srcWarn = h('p', { class: 'fn', style: 'color:var(--warn)' });
  const checkSrc = () => { srcWarn.textContent = inCat.value === 'official' && !inSrc.value.trim() ? 'مهم: متعلّمش الملف "رسمي" غير لما تتأكد من مصدره وتحط رابطه.' : ''; };
  inCat.addEventListener('change', checkSrc); inSrc.addEventListener('input', checkSrc); checkSrc();
  const save = h('button', { class: 'btn primary', type: 'submit' }, isEdit ? 'حفظ التعديلات' : 'ارفع الملف');
  const form = h('form', { class: 'form', style: 'padding:18px 24px 24px', onsubmit: async e => {
    e.preventDefault(); err.textContent = '';
    const file = inFile.files[0];
    if (!isEdit || file) { const m = await validatePdf(file); if (m) { err.textContent = m; return; } }
    if (!inTitle.value.trim()) { err.textContent = 'اكتب عنوان الملف.'; return; }
    save.disabled = true; save.textContent = file ? 'بيترفع...' : 'بيتحفظ...';
    const meta = {
      title: inTitle.value.trim(), description: inDesc.value.trim() || null, subject_id: inSubject.value, category: inCat.value,
      assessment_type: inType.value.trim() || null, assessment_number: inNum.value.trim() || null, term: inTerm.value.trim() || null,
      week: inWeek.value ? Number(inWeek.value) : null, month: inMonth.value ? Number(inMonth.value) : null,
      source_url: inSrc.value.trim() || null, is_published: inPub.checked
    };
    try {
      let newPath = null;
      if (file) {
        const sub = subjectById(meta.subject_id);
        newPath = (sub ? sub.slug : 'files') + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.pdf';
        const up = await sb.storage.from(CONFIG.bucket).upload(newPath, file, { contentType: 'application/pdf', upsert: false });
        if (up.error) throw new Error('رفع الملف فشل: ' + up.error.message);
        meta.file_path = newPath; meta.file_size = file.size;
      }
      if (isEdit) {
        const r = await sb.from('documents').update(meta).eq('id', doc.id).select().single();
        if (r.error) { if (newPath) await sb.storage.from(CONFIG.bucket).remove([newPath]); throw new Error(r.error.message); }
        if (newPath) await sb.storage.from(CONFIG.bucket).remove([doc.file_path]);
        Object.assign(doc, r.data);
      } else {
        const maxOrder = store.docs.reduce((m, d) => Math.max(m, d.display_order || 0), -1);
        meta.display_order = maxOrder + 1;
        const r = await sb.from('documents').insert(meta).select().single();
        if (r.error) { await sb.storage.from(CONFIG.bucket).remove([newPath]); throw new Error(r.error.message); }
        store.docs.push(r.data);
      }
      toast(isEdit ? 'التعديلات اتحفظت' : 'الملف اترفع وبقى ظاهر للطلاب', 'ok');
      dlg.close(); redraw();
    } catch (ex) {
      err.textContent = ex.message; toast('العملية فشلت', 'err');
      save.disabled = false; save.textContent = isEdit ? 'حفظ التعديلات' : 'ارفع الملف';
    }
  } },
    h('div', { class: 'form-grid' },
      h('label', { class: 'fld full' }, 'عنوان الملف', inTitle),
      h('label', { class: 'fld' }, 'المادة', inSubject),
      h('label', { class: 'fld' }, 'نوع القسم', inCat),
      h('label', { class: 'fld' }, 'نوع التقييم', inType, dl),
      h('label', { class: 'fld' }, 'رقم التقييم', inNum),
      h('label', { class: 'fld' }, 'الأسبوع', inWeek),
      h('label', { class: 'fld' }, 'الشهر', inMonth),
      h('label', { class: 'fld full' }, 'الفصل الدراسي', inTerm),
      h('label', { class: 'fld full' }, 'رابط المصدر (للملفات الرسمية)', inSrc, srcWarn),
      h('label', { class: 'fld full' }, 'وصف مختصر (اختياري)', inDesc),
      h('div', { class: 'full drop' }, h('label', {}, isEdit ? 'استبدال ملف الـ PDF (اختياري)' : 'ملف الـ PDF', inFile), fn),
      h('label', { class: 'switch full' }, inPub, 'ظاهر للطلاب')),
    err,
    h('div', { class: 'modal-foot' }, save, h('button', { class: 'btn', type: 'button', onclick: () => dlg.close() }, 'إلغاء')));
  dlg.append(h('div', { class: 'modal-head' }, h('h3', {}, isEdit ? 'تعديل الملف' : 'ملف جديد')), form);
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
}

function adminSubjects(root, redraw) {
  const list = h('div');
  const rows = store.subjects.map((s, i) => {
    const n = store.docs.filter(d => d.subject_id === s.id).length;
    return h('div', { class: 'arow' },
      h('div', {}, h('div', { class: 'ttl' }, s.name), h('div', { class: 'sub' }, h('span', { class: 'mono' }, '/' + s.slug), h('span', {}, nfmt.format(n) + ' ملف'), !s.is_active ? h('span', { class: 'badge hidden' }, 'مخفية') : null)),
      h('div', { class: 'acts' },
        h('button', { class: 'btn sm', type: 'button', 'aria-label': 'فوق', disabled: i === 0, onclick: () => moveSubject(i, -1) }, '↑'),
        h('button', { class: 'btn sm', type: 'button', 'aria-label': 'تحت', disabled: i === store.subjects.length - 1, onclick: () => moveSubject(i, 1) }, '↓'),
        h('button', { class: 'btn sm', type: 'button', onclick: () => subjectForm(s, redraw) }, 'تعديل'),
        h('button', { class: 'btn sm danger', type: 'button', onclick: async () => {
          if (n) return toast('المادة فيها ' + n + ' ملف. امسح الملفات أو انقلها الأول.', 'err');
          if (!(await confirmBox('تمسح المادة؟', '"' + s.name + '" هتتمسح نهائيًا.'))) return;
          const r = await sb.from('subjects').delete().eq('id', s.id);
          if (r.error) return toast('الحذف فشل: ' + r.error.message, 'err');
          store.subjects = store.subjects.filter(x => x.id !== s.id); toast('المادة اتمسحت', 'ok'); redraw();
        } }, 'حذف')));
  });
  async function moveSubject(i, dir) {
    const j = i + dir; const arr = [...store.subjects]; [arr[i], arr[j]] = [arr[j], arr[i]];
    for (let k = 0; k < arr.length; k++) {
      if (arr[k].display_order !== k) { const r = await sb.from('subjects').update({ display_order: k }).eq('id', arr[k].id); if (r.error) return toast('الترتيب ما اتحفظش: ' + r.error.message, 'err'); arr[k].display_order = k; }
    }
    store.subjects = arr; redraw();
  }
  root.replaceChildren(
    h('div', { class: 'toolbar', style: 'margin-top:18px' }, h('button', { class: 'btn accent', type: 'button', onclick: () => subjectForm(null, redraw) }, ico('plus'), 'مادة جديدة')),
    h('div', {}, rows.length ? rows : emptyState('مفيش مواد', 'ضيف أول مادة.')));
}
function subjectForm(s, redraw) {
  const isEdit = !!s; const dlg = h('dialog', { class: 'modal' });
  const err = h('p', { class: 'err-text', role: 'alert' });
  const name = h('input', { required: true, maxlength: 80, value: s ? s.name : '' });
  const slug = h('input', { dir: 'ltr', pattern: '[a-z0-9\\-]+', value: s ? s.slug : '', placeholder: 'english-letters-only' });
  const icon = h('select', {}, Object.keys(ICONS).map(k => h('option', { value: k }, k)));
  icon.value = s ? s.icon : 'book';
  const active = h('input', { type: 'checkbox', checked: s ? s.is_active : true });
  const save = h('button', { class: 'btn primary', type: 'submit' }, 'حفظ');
  const form = h('form', { class: 'form', style: 'padding:18px 24px 24px', onsubmit: async e => {
    e.preventDefault(); err.textContent = '';
    const sl = slug.value.trim() || slugify(name.value) || 'subject-' + Math.random().toString(36).slice(2, 6);
    if (!/^[a-z0-9-]+$/.test(sl)) { err.textContent = 'الرابط لازم حروف إنجليزي صغيرة وأرقام وشرطة بس.'; return; }
    save.disabled = true;
    const payload = { name: name.value.trim(), slug: sl, icon: icon.value, is_active: active.checked };
    const r = isEdit ? await sb.from('subjects').update(payload).eq('id', s.id).select().single()
      : await sb.from('subjects').insert({ ...payload, display_order: store.subjects.length }).select().single();
    save.disabled = false;
    if (r.error) { err.textContent = /duplicate|unique/i.test(r.error.message) ? 'الرابط ده مستخدم قبل كده.' : r.error.message; return toast('الحفظ فشل', 'err'); }
    if (isEdit) Object.assign(s, r.data); else store.subjects.push(r.data);
    toast('المادة اتحفظت', 'ok'); dlg.close(); redraw();
  } },
    h('label', { class: 'fld' }, 'اسم المادة', name),
    h('label', { class: 'fld' }, 'الرابط (إنجليزي)', slug, h('span', { class: 'hint' }, 'بيظهر في العنوان، مثلاً /s/english. لو سيبته فاضي بنعمله لوحده.')),
    h('label', { class: 'fld' }, 'الأيقونة', icon),
    h('label', { class: 'switch' }, active, 'ظاهرة للطلاب'), err,
    h('div', { class: 'modal-foot' }, save, h('button', { class: 'btn', type: 'button', onclick: () => dlg.close() }, 'إلغاء')));
  dlg.append(h('div', { class: 'modal-head' }, h('h3', {}, isEdit ? 'تعديل المادة' : 'مادة جديدة')), form);
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
}

/* ============================== router & boot ============================== */
function setNav(key) {
  document.querySelectorAll('.main-nav a').forEach(a => a.classList.toggle('on', a.dataset.nav === key));
}
let routeSeq = 0;
async function route() {
  const seq = ++routeSeq;
  if (viewerCleanup) viewerCleanup();
  if (store.adminLoaded && !location.hash.startsWith('#/admin') && !location.hash.startsWith('#/f/')) { store.adminLoaded = false; store.loaded = false; await loadPublic(); renderFooterSubjects(); }
  const raw = (location.hash.startsWith('#/') ? location.hash : '#/').slice(1);
  const seg = raw.split('?')[0].split('/').filter(Boolean);
  document.body.classList.toggle('is-admin', seg[0] === 'admin');
  document.body.classList.toggle('is-viewer', seg[0] === 'f');
  const wf = $('#waFloat'); if (wf) wf.dataset.hide = seg[0] === 'f' ? '1' : '';
  syncFloat();
  window.scrollTo(0, 0);
  try {
    if (!seg.length) { setNav('home'); await viewHome(); }
    else if (seg[0] === 's') { setNav('home'); await viewLibrary({ slug: seg[1] }); }
    else if (seg[0] === 'c') { setNav(seg[1]); await viewLibrary({ category: seg[1] }); }
    else if (seg[0] === 'f') { setNav(''); await viewViewer(seg[1]); }
    else if (seg[0] === 'admin') { setNav(''); await viewAdmin(); }
    else { setNav(''); viewNotFound(); }
  } catch (e) {
    console.error(e);
    if (seq === routeSeq) app.replaceChildren(h('div', { class: 'wrap' }, emptyState('حصلت مشكلة', 'جرّب تحدّث الصفحة.')));
  }
}
function syncFloat() {
  const wf = $('#waFloat'); if (!wf) return;
  const link = waLink(CONFIG.developer.whatsapp || CONFIG.developer.phone, CONFIG.whatsappMessage);
  const hide = wf.dataset.hide === '1' || document.body.classList.contains('is-admin');
  wf.hidden = !link || hide;
  if (link) wf.href = link;
}
function renderFooterSubjects() {
  const ul = $('#footSubjects'); if (!ul) return;
  ul.replaceChildren(...store.subjects.map(s => h('li', {}, h('a', { href: '#/s/' + s.slug }, s.name))));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dev]'); if (b) { e.preventDefault(); openDev(); }
  const d = e.target; if (d.tagName === 'DIALOG') { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); }
});
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', async () => {
  $('#year').textContent = new Date().getFullYear();
  await loadPublic().catch(() => {});
  renderFooterSubjects();
  route();
});
