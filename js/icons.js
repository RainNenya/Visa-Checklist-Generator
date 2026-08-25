/* =========================================================
   图标库子系统
   - Font Awesome（分类 + 搜索 + 自定义类名预览，CDN 已引入）
   - 用户上传图片（localStorage）
   - 图标选择弹窗（openModal）
   ========================================================= */
window.IconLib = (function () {
  /* ---------- 1. Font Awesome 图标（按主题分类）---------- */
  const FA_GROUPS = {
    '证件身份': ['passport','id-card','address-card','user','user-tie','fingerprint','signature','shield-halved','certificate','scroll','badge-check'],
    '出行交通': ['plane','plane-departure','car','route','ticket','map','location-dot','hotel','suitcase','luggage','umbrella','flag','ship','train'],
    '文件资料': ['file','file-lines','file-invoice','file-shield','envelope','envelope-open-text','image','clipboard-list','note-sticky','paperclip','book','pen','stamp'],
    '财务费用': ['money-bill-wave','credit-card','scale-balanced','gem','bank','landmark','tags','receipt','coins','wallet'],
    '家庭个人': ['users','child','house','heart-pulse','hand-holding-heart','graduation-cap','school','ring','star','user-group'],
    '办公机构': ['building','briefcase','calendar-days','clock','camera','globe','earth-asia','business','address-book'],
    '其他': ['triangle-exclamation','circle-check','check','phone','comment','gear','lock','bell']
  };
  /* 搜索别名（中英文），提升检索命中率 */
  const FA_ALIAS = {
    passport: '护照 证件', idcard: '身份证', addresscard: '名片 地址', user: '人 用户 个人',
    plane: '飞机 航班 机票', car: '车 汽车 自驾', map: '地图 位置', hotel: '酒店 住宿 旅馆',
    file: '文件 资料', envelope: '信封 邮件 信', image: '图片 照片 相片', stamp: '盖章 印章 印',
    money: '钱 费用 财务 资金', creditcard: '信用卡 银行卡', scalebalanced: '天平 法律 公平', building: '建筑 公司 机构 大楼',
    briefcase: '公文包 工作 商务 职业', certificate: '证书 学历 资格', shieldhalved: '盾牌 安全 保护', users: '人群 家庭 多人',
    calendar: '日历 日期 时间', clock: '时钟 时间', globe: '地球 全球 世界', star: '星 收藏 评分',
    check: '对勾 完成 正确', phone: '电话 手机', warning: '警告 注意 提醒', usersgroup: '团队 团体'
  };
  const FA_LIST = Array.from(new Set(Object.values(FA_GROUPS).reduce((a, b) => a.concat(b), [])));
  let faCat = '全部';

  /* ---------- 2. 用户上传图标（localStorage） ---------- */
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

  function renderFACats(active) {
    const box = document.getElementById('fa-cats');
    box.innerHTML = '';
    ['全部'].concat(Object.keys(FA_GROUPS)).forEach((c) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'fa-cat' + (c === active ? ' active' : '');
      chip.textContent = c;
      chip.onclick = () => {
        faCat = c;
        renderFACats(faCat);
        renderFAGrid(document.getElementById('fa-search-input').value, faCat);
      };
      box.appendChild(chip);
    });
  }

  function renderFAGrid(filter, cat) {
    const grid = document.getElementById('fa-grid');
    grid.innerHTML = '';
    const q = (filter || '').trim().toLowerCase();
    let pool = FA_LIST;
    if (cat && cat !== '全部') pool = FA_GROUPS[cat] || FA_LIST;
    const list = pool.filter((n) => {
      if (!q) return true;
      if (n.toLowerCase().includes(q)) return true;
      const al = (FA_ALIAS[n.replace(/-/g, '')] || '').toLowerCase();
      return al.includes(q);
    });
    if (!list.length) {
      grid.innerHTML = '<p class="hint">没有匹配的图标，可试试下方“直接输入”来使用任意 Font Awesome 图标。</p>';
      return;
    }
    list.forEach((n) => {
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

  /* 规范化用户输入的 FA 类名：
     - 已是完整类（fa-solid / fa-regular / fa-brands …）→ 原样
     - fa-xxx → fa-solid fa-xxx
     - 纯名字（dog）→ fa-solid fa-dog */
  function normalizeFA(str) {
    str = (str || '').trim();
    if (!str) return '';
    if (/^fa-(solid|regular|brands|light|thin|duotone)\b/.test(str)) return str;
    if (/^fa-/i.test(str)) return 'fa-solid ' + str;
    return 'fa-solid fa-' + str;
  }
  function renderCustomPreview() {
    const raw = document.getElementById('fa-custom-input').value;
    const cls = normalizeFA(raw);
    const box = document.getElementById('fa-custom-preview-box');
    if (!cls) { box.innerHTML = ''; box.classList.remove('has'); return; }
    box.innerHTML = `<div class="fa-custom-icon" title="点击使用此图标"><i class="${cls}"></i></div>`;
    box.classList.add('has');
    box.querySelector('.fa-custom-icon').onclick = () => pick(cls);
  }

  function pick(val) {
    if (pendingCb) pendingCb(val);
    closeModal();
  }

  function openModal(cb) {
    pendingCb = cb;
    faCat = '全部';
    renderFACats(faCat);
    renderFAGrid('', faCat);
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
    // FA 分类 + 搜索
    document.getElementById('fa-search-input').oninput = (e) => renderFAGrid(e.target.value, faCat);
    // FA 自定义图标预览
    document.getElementById('fa-custom-input').addEventListener('input', renderCustomPreview);
    document.getElementById('fa-custom-preview').addEventListener('click', renderCustomPreview);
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
    FA_LIST,
    getUploaded: () => uploaded,
    addUpload, removeUpload,
    renderIconHTML,
    openModal, closeModal, initModal
  };
})();
