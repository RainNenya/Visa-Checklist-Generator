/* =========================================================
   图标库子系统
   - 内置自绘 SVG 图标（BUILTIN）
   - Font Awesome（FA_LIST，CDN 已引入）
   - 用户上传图片（localStorage）
   - 图标选择弹窗（openPicker）
   ========================================================= */
window.IconLib = (function () {
  /* ---------- 1. 内置自绘 SVG 图标 ----------
     统一 24x24、stroke=currentColor，.item .icon 设色即蓝系 */
  const s = (inner) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

  const BUILTIN = {
    passport: s('<circle cx="12" cy="9" r="3"/><path d="M8 15h8"/><path d="M6 19h12"/>'),
    idcard: s('<circle cx="12" cy="8" r="3"/><path d="M6 14h12"/><path d="M6 17h10"/><path d="M6 20h6"/>'),
    invitation: s('<path d="M3 7l9 6 9-6"/><path d="M3 20h18"/><path d="M12 13v7"/>'),
    photo: s('<circle cx="8" cy="9" r="1.6"/><path d="M3 17l5-5 3 3 4-4 5 5"/><path d="M3 17h18"/>'),
    bank: s('<path d="M4 9l8-5 8 5"/><path d="M6 9v8M10 9v8M14 9v8M18 9v8"/><path d="M4 19h16"/>'),
    plane: s('<path d="M22 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/>'),
    form: s('<path d="M5 6h14"/><path d="M5 10h14"/><path d="M5 14h10"/><path d="M5 18h7"/>'),
    file: s('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>'),
    mail: s('<path d="M3 7l9 6 9-6"/><path d="M3 19h18"/><path d="M12 13v6"/>'),
    globe: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
    warning: s('<path d="M12 3l10 18H2z"/><path d="M12 10v5"/><circle cx="12" cy="18" r=".7" fill="currentColor" stroke="none"/>'),
    sign: s('<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>'),
    stamp: s('<path d="M6 7a6 6 0 0 1 12 0c0 2-1 3-1 4v2H7v-2c0-1-1-2-1-4z"/><path d="M4 17h16M5 20h14"/>'),
    house: s('<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>'),
    people: s('<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15 20a5 5 0 0 1 6-4"/>'),
    calendar: s('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 9h16M8 3v4M16 3v4"/>'),
    money: s('<circle cx="12" cy="12" r="3"/><path d="M7 6v14M17 6v14"/><path d="M9 12h6"/>'),
    phone: s('<path d="M6 4h4l2 5-2 1a11 11 0 0 0 5 5l1-2 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 6a2 2 0 0 1 2-2z"/>'),
    check: s('<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>'),
    document: s('<path d="M6 4v16"/><path d="M9 7h8"/><path d="M9 11h8"/><path d="M9 15h6"/><path d="M9 19h4"/>'),
    clipboard: s('<rect x="6" y="4" width="12" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3" rx="1"/><path d="M9 10h6M9 13h6M9 16h4"/>'),
    certificate: s('<circle cx="12" cy="9" r="5"/><path d="M9 13l-2 8 5-3 5 3-2-8"/>'),
    map: s('<path d="M9 4L4 6v14l5-2 6 2 5-2V4l-5 2-6-2z"/><path d="M9 4v14M15 6v14"/>'),
    luggage: s('<rect x="7" y="8" width="10" height="12" rx="2"/><path d="M10 8V5h4v3M10 12v4M14 12v4"/>'),
    hotel: s('<path d="M4 11l8-6 8 6"/><path d="M6 10v10h12V10"/><path d="M9 13h2M13 13h2M9 16h2M13 16h2"/>'),
    health: s('<path d="M12 21S4 14 4 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 8 2.5C20 14 12 21 12 21z"/>'),
    business: s('<path d="M8 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M4 13h16"/><path d="M4 17h12"/>'),
    clock: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    star: s('<path d="M12 3l2.6 5.6L21 9.5l-4.5 4.3L17.5 21 12 17.8 6.5 21l1-7.2L3 9.5l6.4-.9z"/>'),
    camera: s('<rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.2"/><path d="M8 7l1.5-2h5L16 7"/>'),
    fingerprint: s('<path d="M12 4a8 8 0 0 1 8 8M12 8a4 4 0 0 1 4 4v1M12 12v3a4 4 0 0 0 6 3M12 12a3 3 0 0 0-3 3v2a8 8 0 0 0 4 1"/>'),
    visa: s('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/><path d="M7 15h3l1.5-3 1.5 3M8.5 15v0M11.5 15v0"/>'),
    user: s('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    building: s('<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>'),
    shield: s('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>')
  };

  /* ---------- 2. Font Awesome 候选图标 ---------- */
  const FA_LIST = [
    'passport','id-card','envelope-open-text','image','landmark','plane','plane-departure',
    'file-lines','file-invoice','envelope','earth-asia','globe','triangle-exclamation','pen',
    'stamp','house','users','calendar-days','money-bill-wave','phone','circle-check','file',
    'clipboard-list','award','map','suitcase','hotel','heart-pulse','briefcase','clock','star',
    'camera','fingerprint','user','user-tie','building','certificate','shield-halved','car',
    'umbrella','school','graduation-cap','child','ring','book','paperclip','location-dot','flag',
    'tags','credit-card','scale-balanced','hand-holding-heart','ticket','route','passport','gem',
    'bank','scroll','note-sticky','address-card','signature','file-shield'
  ];

  /* ---------- 3. 用户上传图标（localStorage） ---------- */
  const LS_KEY = 'visa_uploaded_icons';
  function loadUp() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch (e) { return {}; } }
  let uploaded = loadUp();
  function saveUp() { localStorage.setItem(LS_KEY, JSON.stringify(uploaded)); }

  /* ---------- 渲染图标 HTML（供画布/预览使用）---------- */
  function renderIconHTML(val) {
    if (!val) return '';
    if (/^fa-/i.test(val)) return `<i class="${val}"></i>`;            // Font Awesome
    if (val.indexOf('upload:') === 0) {                                // 上传图片
      const id = val.slice(7);
      if (uploaded[id]) return `<img src="${uploaded[id].data}" alt="">`;
      return '';
    }
    if (BUILTIN[val]) return BUILTIN[val];                             // 自绘 SVG
    return '';
  }

  /* ---------- 上传 / 删除 ---------- */
  function addUpload(name, data) {
    const id = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    uploaded[id] = { name: name || id, data: data };
    saveUp();
    return 'upload:' + id;
  }
  function removeUpload(id) { delete uploaded[id]; saveUp(); }

  /* ---------- 弹窗选择 ---------- */
  let pendingCb = null;

  function renderBuiltinGrid() {
    const box = document.getElementById('tab-builtin');
    box.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'icon-grid';
    Object.keys(BUILTIN).forEach((name) => {
      const cell = document.createElement('div');
      cell.className = 'icon-cell';
      cell.title = name;
      cell.innerHTML = BUILTIN[name];
      cell.onclick = () => pick(name);
      grid.appendChild(cell);
    });
    box.appendChild(grid);
  }

  function renderFAGrid(filter) {
    const grid = document.getElementById('fa-grid');
    grid.innerHTML = '';
    FA_LIST.filter((n) => !filter || n.toLowerCase().includes(filter.toLowerCase())).forEach((n) => {
      const cell = document.createElement('div');
      cell.className = 'fa-cell';
      cell.title = 'fa-solid fa-' + n;
      cell.innerHTML = `<i class="fa-solid fa-${n}"></i>`;
      cell.onclick = () => pick('fa-solid fa-' + n);
      grid.appendChild(cell);
    });
  }

  function renderUploadGrid() {
    const grid = document.getElementById('upload-grid');
    grid.innerHTML = '';
    const ids = Object.keys(uploaded);
    if (!ids.length) {
      grid.innerHTML = '<p class="hint">还没有上传图片，点击上方按钮上传 PNG / SVG。</p>';
      return;
    }
    ids.forEach((id) => {
      const cell = document.createElement('div');
      cell.className = 'icon-cell uploaded';
      cell.innerHTML = `<img src="${uploaded[id].data}" alt=""><span class="del-x" title="删除"><i class="fa-solid fa-xmark"></i></span>`;
      cell.querySelector('.del-x').onclick = (e) => {
        e.stopPropagation();
        removeUpload(id);
        renderUploadGrid();
      };
      cell.onclick = () => pick('upload:' + id);
      grid.appendChild(cell);
    });
  }

  function pick(val) {
    if (pendingCb) pendingCb(val);
    closeModal();
  }

  function openModal(cb) {
    pendingCb = cb;
    renderBuiltinGrid();
    renderFAGrid('');
    renderUploadGrid();
    document.getElementById('icon-modal').classList.remove('hidden');
  }
  function closeModal() {
    document.getElementById('icon-modal').classList.add('hidden');
    pendingCb = null;
  }

  function initModal() {
    // tab 切换
    document.querySelectorAll('.modal-tabs .tab').forEach((t) => {
      t.onclick = () => {
        document.querySelectorAll('.modal-tabs .tab').forEach((x) => x.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach((x) => x.classList.add('hidden'));
        t.classList.add('active');
        document.getElementById('tab-' + t.dataset.tab).classList.remove('hidden');
      };
    });
    // 关闭
    document.querySelectorAll('#icon-modal [data-close]').forEach((el) => (el.onclick = closeModal));
    // FA 搜索
    document.getElementById('fa-search-input').oninput = (e) => renderFAGrid(e.target.value);
    // 上传
    document.getElementById('upload-input').onchange = (e) => {
      const files = Array.from(e.target.files || []);
      files.forEach((f) => {
        const reader = new FileReader();
        reader.onload = () => {
          addUpload(f.name, reader.result);
          renderUploadGrid();
        };
        reader.readAsDataURL(f);
      });
      e.target.value = '';
    };
  }

  return {
    BUILTIN, FA_LIST,
    getUploaded: () => uploaded,
    addUpload, removeUpload,
    renderIconHTML,
    openModal, closeModal, initModal
  };
})();
