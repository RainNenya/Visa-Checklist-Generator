/* =========================================================
   主逻辑：左侧表单 ↔ 数据 ↔ 右侧实时预览
   ========================================================= */
(function () {
  const ICON = window.IconLib;
  const R = window.Renderer;
  const T = window.VisaTemplates;
  const editor = document.getElementById('editor');
  const preview = document.getElementById('preview');

  let data = T.get('th');
  window.__tplName = '泰国商务签证转雇佣工作签证';

  /* 转义（覆盖属性与文本上下文） */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* 设置嵌套路径 */
  function setPath(obj, path, val) {
    const parts = path.split('.');
    let o = obj;
    for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]];
    o[parts[parts.length - 1]] = val;
  }

  function decorOptions(selPath, cur) {
    let html = `<select data-path="${selPath}"><option value="">（不使用）</option>`;
    Object.keys(T.DECOR).forEach((k) => {
      html += `<option value="${k}"${k === cur ? ' selected' : ''}>${k}</option>`;
    });
    return html + '</select>';
  }

  /* 字体下拉
     仅收录「系统已自带、且彼此外观差异明显」的字体，
     避免 Inter/思源黑体 等未安装字体静默回退到微软雅黑，导致切换无效果。 */
  const FONTS = [
    ['', '默认（系统字体）'],
    ['SimHei, sans-serif', '黑体'],
    ['"Microsoft YaHei", sans-serif', '微软雅黑'],
    ['SimSun, serif', '宋体'],
    ['KaiTi, serif', '楷体'],
    ['FangSong, serif', '仿宋'],
    ['DengXian, sans-serif', '等线'],
    ['"PingFang SC", "Microsoft YaHei", sans-serif', '苹方 / 微软雅黑（Mac 优先）']
  ];
  function fontOptions(selPath, cur) {
    let html = `<select data-path="${selPath}">`;
    FONTS.forEach((f) => {
      html += `<option value='${f[0]}'${f[0] === cur ? ' selected' : ''}>${f[1]}</option>`;
    });
    return html + '</select>';
  }

  function sliderField(label, path, value, min, max, step, unit, hint) {
    const h = hint ? `<div class="hint" style="margin-top:4px">${hint}</div>` : '';
    return `<div class="field"><label><span>${esc(label)}</span><span class="val" data-rv="${path}" data-unit="${unit || ''}">${value}${unit || ''}</span></label>` +
      `<input type="range" data-path="${path}" value="${value}" min="${min}" max="${max}" step="${step || 1}">${h}</div>`;
  }

  /* 一级分组（可折叠），h4 加 grp-head 以便嵌套子组也能折叠 */
  function group(title, bodyHtml) {
    return `<div class="group"><h4 class="grp-head">${esc(title)}<i class="fa-solid fa-chevron-down chev"></i></h4><div class="group-body">${bodyHtml}</div></div>`;
  }
  /* 二级分组（可折叠，位于一级分组内部） */
  function subgroup(title, bodyHtml) {
    return `<div class="subgroup"><h4 class="grp-head">${esc(title)}<i class="fa-solid fa-chevron-down chev"></i></h4><div class="subgroup-body">${bodyHtml}</div></div>`;
  }

  function buildEditor() {
    const H = data.header, D = data.divider, F = data.footer, S = data.style || {}, FRM = data.frame || {};
    let html = '';

    // 主题设置
    html += group('主题设置',
      `<div class="field"><label>字体</label>${fontOptions('fontFamily', data.fontFamily || '')}</div>`
    );

    // 标题设置（原「标题与装饰」）
    const gTitleText =
      `<div class="field"><label>标题</label><input type="text" data-path="header.title" value="${esc(H.title)}"></div>` +
      `<div class="field"><label>副标题</label><input type="text" data-path="header.subtitle" value="${esc(H.subtitle)}"></div>` +
      `<div class="field"><label>标签</label><input type="text" data-path="header.badge.text" value="${esc(H.badge.text)}"></div>` +
      `<div class="field-row">` +
      `<div class="field"><label>标签背景</label><div class="color-field"><input type="color" data-path="header.badge.bg" value="${esc(H.badge.bg)}"></div></div>` +
      `<div class="field"><label>标签字体</label><div class="color-field"><input type="color" data-path="header.badge.color" value="${esc(H.badge.color)}"></div></div>` +
      `</div>`;
    const gTitleBg =
      `<div class="field"><label>背景颜色</label><div class="color-field"><input type="color" data-path="header.bg" value="${esc(H.bg || '#0d2a66')}"></div></div>` +
      `<div class="field"><label>插画</label>${decorOptions('header.leftDecor', H.leftDecor)}</div>` +
      `<div class="field"><label>底部插画</label>${decorOptions('footer.decor', F.decor)}</div>` +
      `<div class="field"><label>国旗</label>${decorOptions('header.flagDecor', H.flagDecor)}</div>` +
      `<div class="field"><label>国徽</label>${decorOptions('header.emblemDecor', H.emblemDecor)}</div>`;
    html += group('标题设置', subgroup('文字', gTitleText) + subgroup('背景', gTitleBg));

    // 清单设置（拆自原「清单框架」）
    const DS = D.style || {};
    const gListTitle =
      `<div class="field"><label>标题</label><input type="text" data-path="divider.text" value="${esc(D.text)}"></div>` +
      `<div class="field-row">` +
      `<div class="field"><label>背景色</label><div class="color-field"><input type="color" data-path="divider.style.bg" value="${esc(DS.bg || '#0d3b8c')}"></div></div>` +
      `<div class="field"><label>文字颜色</label><div class="color-field"><input type="color" data-path="divider.style.color" value="${esc(DS.color || '#ffffff')}"></div></div>` +
      `</div>` +
      `<div class="field-row">` +
      sliderField('字号', 'divider.style.fontSize', DS.fontSize || 18, 10, 40, 1, 'px') +
      sliderField('字间距', 'divider.style.letterSpacing', DS.letterSpacing != null ? DS.letterSpacing : 4, 0, 20, 1, 'px') +
      `</div>`;
    const fBorderStyle = FRM.borderStyle || 'dashed';
    const gListContent =
      `<div class="field"><label style="display:flex;align-items:center;justify-content:space-between"><span>显示边框</span><input type="checkbox" data-path="frame.show" id="frame-show-cb"${FRM.show !== false ? ' checked' : ''}></label></div>` +
      `<div id="frame-border-opts">` +
      `<div class="field-row">` +
      `<div class="field"><label>边框样式</label><select data-path="frame.borderStyle">` +
      `<option value="dashed"${fBorderStyle !== 'solid' && fBorderStyle !== 'none' ? ' selected' : ''}>虚线</option>` +
      `<option value="solid"${fBorderStyle === 'solid' ? ' selected' : ''}>实线</option>` +
      `<option value="none"${fBorderStyle === 'none' ? ' selected' : ''}>无</option>` +
      `</select></div>` +
      sliderField('边框粗细', 'frame.borderWidth', FRM.borderWidth != null ? FRM.borderWidth : 2, 0, 12, 1, 'px') +
      `</div>` +
      `<div class="field-row">` +
      `<div class="field"><label>边框颜色</label><div class="color-field"><input type="color" data-path="frame.borderColor" value="${esc(FRM.borderColor || '#0d3b8c')}"></div></div>` +
      sliderField('圆角', 'frame.radius', FRM.radius != null ? FRM.radius : 8, 0, 40, 1, 'px') +
      `</div></div>` +   <!-- /#frame-border-opts -->
      `<div class="field-row">` +
      `<div class="field"><label>背景色</label><div class="color-field"><input type="color" data-path="frame.bg" value="${esc(FRM.bg || '#ffffff')}"></div></div>` +
      sliderField('左右边距', 'frame.margin', FRM.margin != null ? FRM.margin : 22, 0, 100, 1, 'px') +
      `</div>` +
      sliderField('内边距', 'frame.padding', FRM.padding != null ? FRM.padding : 0, 0, 40, 1, 'px');
    // 备注设置（原「页脚」中的备注相关项，移至 清单设置 下）
    const FN = (F.note && F.note.style) || {};
    const nBStyle = FN.borderTopStyle || 'dashed';
    const gNote =
      `<div class="field"><label>备注文字</label><textarea data-path="footer.note.text" placeholder="清单底部备注，回车换行">${esc((F.note && F.note.text) || '')}</textarea></div>` +
      `<div class="field-row">` +
      `<div class="field"><label>背景色</label><div class="color-field"><input type="color" data-path="footer.note.style.bg" value="${esc(FN.bg || '#f7f9fc')}"></div></div>` +
      `<div class="field"><label>文字颜色</label><div class="color-field"><input type="color" data-path="footer.note.style.color" value="${esc(FN.color || '#5b6678')}"></div></div>` +
      `</div>` +
      `<div class="field-row">` +
      `<div class="field"><label>上边框样式</label><select data-path="footer.note.style.borderTopStyle">` +
      `<option value="dashed"${nBStyle !== 'solid' && nBStyle !== 'none' ? ' selected' : ''}>虚线</option>` +
      `<option value="solid"${nBStyle === 'solid' ? ' selected' : ''}>实线</option>` +
      `<option value="none"${nBStyle === 'none' ? ' selected' : ''}>无</option>` +
      `</select></div>` +
      sliderField('上边框粗细', 'footer.note.style.borderTopWidth', FN.borderTopWidth != null ? FN.borderTopWidth : 1, 0, 12, 1, 'px') +
      `</div>` +
      `<div class="field"><label>上边框颜色</label><div class="color-field"><input type="color" data-path="footer.note.style.borderTopColor" value="${esc(FN.borderTopColor || '#dfe4ec')}"></div></div>` +
      `<div class="field-row">` +
      sliderField('圆角', 'footer.note.style.radius', FN.radius != null ? FN.radius : 0, 0, 40, 1, 'px') +
      sliderField('字号', 'footer.note.style.fontSize', FN.fontSize || 13, 10, 40, 1, 'px') +
      `</div>` +
      `<div class="field-row">` +
      sliderField('内边距', 'footer.note.style.padding', FN.padding != null ? FN.padding : 12, 0, 40, 1, 'px') +
      `<div class="field"><label>对齐</label><select data-path="footer.note.style.align">` +
      `<option value="left"${(FN.align || 'left') === 'left' ? ' selected' : ''}>左</option>` +
      `<option value="center"${FN.align === 'center' ? ' selected' : ''}>居中</option>` +
      `<option value="right"${FN.align === 'right' ? ' selected' : ''}>右</option>` +
      `</select></div>`;
    html += group('清单设置', subgroup('清单标题', gListTitle) + subgroup('清单内容', gListContent) + subgroup('备注设置', gNote));
    html += '</div>'; /* ← 显式关闭清单设置 group（防止模板拼接链丢失闭合标签） */
    html += '<hr class="group-sep">';

    // 3 材料清单（材料清单样式 + 材料清单条目）
    let items = '<div id="items-list">';
    data.items.forEach((it, i) => {
      items += `<div class="item-edit" data-idx="${i}">`;
      items += `<div class="item-head">`;
      items += `<span class="drag-handle" draggable="true" title="拖动排序"><i class="fa-solid fa-grip-vertical"></i></span>`;
      items += `<span class="no-badge">${esc(it.no)}</span>`;
      items += `<div class="icon-pick" data-idx="${i}" title="点击选择图标">${ICON.renderIconHTML(it.icon) || '<i class="fa-solid fa-plus"></i>'}</div>`;
      items += `<div class="item-actions">`;
      items += `<button class="btn icon move-up" data-idx="${i}" title="上移"${i === 0 ? ' disabled' : ''}><i class="fa-solid fa-arrow-up"></i></button>`;
      items += `<button class="btn icon move-down" data-idx="${i}" title="下移"${i === data.items.length - 1 ? ' disabled' : ''}><i class="fa-solid fa-arrow-down"></i></button>`;
      items += `<button class="btn icon danger del-item" data-idx="${i}" title="删除该条目"><i class="fa-solid fa-trash"></i></button>`;
      items += `</div>`;
      items += `</div>`;
      items += `<div class="item-title-row"><input type="text" data-path="items.${i}.title" value="${esc(it.title)}" placeholder="材料名称"></div>`;
      items += `<div class="field" style="margin-top:6px"><textarea data-path="items.${i}.desc" placeholder="整体说明，回车换行">${esc(it.desc)}</textarea></div>`;
      items += `</div>`;
    });
    items += '</div><button class="btn add-item" id="add-item"><i class="fa-solid fa-plus"></i> 新增材料条目</button>';
    // 序号设置
    const gNo =
      sliderField('文字大小', 'style.noSize', S.noSize != null ? S.noSize : 16, 10, 40, 1, 'px') +
      `<div class="field-row">` +
      `<div class="field"><label>文字颜色</label><div class="color-field"><input type="color" data-path="style.noColor" value="${esc(S.noColor || '#ffffff')}"></div></div>` +
      `<div class="field"><label>背景颜色</label><div class="color-field"><input type="color" data-path="style.noBg" value="${esc(S.noBg || '#1b53b0')}"></div></div>` +
      `</div>`;
    // 图标设置
    const IB = S.iconBox || {};
    const ibBStyle = IB.borderStyle || 'none';
    const gIcon =
      sliderField('图标大小', 'style.iconSize', S.iconSize != null ? S.iconSize : 40, 16, 80, 1, 'px') +
      sliderField('图标列占比', 'style.iconColPct', S.iconColPct != null ? S.iconColPct : 8, 4, 30, 1, '%') +
      `<div class="field-row">` +
      `<div class="field"><label>图标颜色</label><div class="color-field"><input type="color" data-path="style.iconColor" value="${esc(S.iconColor || '#334155')}"></div></div>` +
      sliderField('背景边框大小', 'style.iconBox.size', IB.size != null ? IB.size : 40, 16, 80, 1, 'px') +
      `</div>` +
      `<div class="field-row">` +
      `<div class="field"><label>背景颜色</label><div class="color-field"><input type="color" data-path="style.iconBox.bg" value="${esc(IB.bg && IB.bg !== 'transparent' ? IB.bg : '#ffffff00')}"></div></div>` +
      sliderField('背景圆角', 'style.iconBox.radius', IB.radius != null ? IB.radius : 8, 0, 40, 1, 'px') +
      `</div>` +
      `<div class="field-row">` +
      `<div class="field"><label>背景边框样式</label><select data-path="style.iconBox.borderStyle">` +
      `<option value="dashed"${ibBStyle === 'dashed' ? ' selected' : ''}>虚线</option>` +
      `<option value="solid"${ibBStyle === 'solid' ? ' selected' : ''}>实线</option>` +
      `<option value="none"${ibBStyle === 'none' ? ' selected' : ''}>无</option>` +
      `</select></div>` +
      sliderField('背景边框粗细', 'style.iconBox.borderWidth', IB.borderWidth != null ? IB.borderWidth : 1, 0, 12, 1, 'px') +
      `</div>` +
      `<div class="field"><label>背景边框颜色</label><div class="color-field"><input type="color" data-path="style.iconBox.borderColor" value="${esc(IB.borderColor || '#dfe4ec')}"></div></div>`;
    // 材料设置
    const gMaterial =
      `<div class="field-row">` +
      sliderField('标题字号', 'style.titleSize', S.titleSize, 10, 40, 1, 'px') +
      `<div class="field"><label>标题颜色</label><div class="color-field"><input type="color" data-path="style.titleColor" value="${esc(S.titleColor)}"></div></div>` +
      `</div>` +
      `<div class="field-row">` +
      sliderField('内容字号', 'style.descSize', S.descSize, 10, 40, 1, 'px') +
      `<div class="field"><label>内容颜色</label><div class="color-field"><input type="color" data-path="style.descColor" value="${esc(S.descColor)}"></div></div>` +
      `</div>`;

    html += group('材料清单', subgroup('序号设置', gNo) + subgroup('图标设置', gIcon) + subgroup('材料设置', gMaterial) + subgroup('材料列表', items));

    // （「页脚」分组已移除：底部插画移至「标题设置 → 背景」，备注相关项移至「清单设置 → 备注设置」）

    editor.innerHTML = html;

    /* 显示边框勾选框 → 控制边框选项的禁用状态 */
    const frameShowCb = document.getElementById('frame-show-cb');
    const frameBorderOpts = document.getElementById('frame-border-opts');
    if (frameShowCb && frameBorderOpts) {
      const toggleFrameBorder = () => {
        const on = frameShowCb.checked;
        frameBorderOpts.querySelectorAll('input, select').forEach((el) => { el.disabled = !on; });
        frameBorderOpts.style.opacity = on ? '' : '0.45';
      };
      frameShowCb.addEventListener('change', toggleFrameBorder);
      toggleFrameBorder(); // 初始状态
    }
  }

  function updatePreview() {
    preview.innerHTML = R.render(data);
  }

  /* ---------- 事件委托 ---------- */
  function applyPath(el) {
    let val = el.type === 'checkbox' ? el.checked : el.value;
    if (el.type === 'radio') val = (val === 'true' || val === '1');
    setPath(data, el.dataset.path, val);
    updatePreview();
    const rv = editor.querySelector('[data-rv="' + el.dataset.path + '"]');
    if (rv) rv.textContent = el.value + (rv.dataset.unit || '');
  }
  editor.addEventListener('input', (e) => {
    const el = e.target.closest('[data-path]');
    if (!el) return;
    applyPath(el);
  });
  editor.addEventListener('change', (e) => {
    const el = e.target.closest('[data-path]');
    if (!el) return;
    applyPath(el);
  });

  editor.addEventListener('click', (e) => {
    // 分组折叠（一级 / 二级 通用）
    const h4 = e.target.closest('.grp-head');
    if (h4) { h4.parentElement.classList.toggle('collapsed'); return; }

    // 选择图标
    const pick = e.target.closest('.icon-pick');
    if (pick) {
      const idx = +pick.dataset.idx;
      ICON.openModal((val) => {
        data.items[idx].icon = val;
        pick.innerHTML = ICON.renderIconHTML(val) || '<i class="fa-solid fa-plus"></i>';
        updatePreview();
      });
      return;
    }

    // 上移 / 下移
    const moveBtn = e.target.closest('.move-up, .move-down');
    if (moveBtn) {
      if (moveBtn.disabled) return;
      const idx = +moveBtn.dataset.idx;
      reorder(idx, moveBtn.classList.contains('move-up') ? idx - 1 : idx + 1);
      return;
    }

    // 删除条目
    const delItem = e.target.closest('.del-item');
    if (delItem) {
      data.items.splice(+delItem.dataset.idx, 1);
      data.items.forEach((it, i) => { it.no = i + 1; });
      buildEditor(); updatePreview(); return;
    }
    // 新增条目
    if (e.target.closest('#add-item')) {
      data.items.push({ no: data.items.length + 1, icon: '', title: '新条目', desc: '' });
      data.items.forEach((it, i) => { it.no = i + 1; });
      buildEditor(); updatePreview(); return;
    }
  });

  /* ---------- 材料排序（上移 / 下移 / 拖拽） ---------- */
  let dragFrom = -1;
  function reorder(from, to) {
    const arr = data.items;
    if (from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return;
    const moved = arr.splice(from, 1)[0];
    arr.splice(to, 0, moved);
    arr.forEach((it, i) => { it.no = i + 1; });   // 重排为 1,2,3…
    buildEditor(); updatePreview();
  }

  // 拖拽排序（从拖拽手柄发起，整张卡片为放置目标）
  editor.addEventListener('dragstart', (e) => {
    const handle = e.target.closest('.drag-handle');
    if (!handle) return;
    const card = handle.closest('.item-edit');
    dragFrom = +card.dataset.idx;
    e.dataTransfer.effectAllowed = 'move';
    card.classList.add('dragging');
  });
  editor.addEventListener('dragover', (e) => {
    const card = e.target.closest('.item-edit');
    if (!card || dragFrom < 0) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    editor.querySelectorAll('.item-edit.drag-over').forEach((c) => { if (c !== card) c.classList.remove('drag-over'); });
    card.classList.add('drag-over');
  });
  editor.addEventListener('drop', (e) => {
    const card = e.target.closest('.item-edit');
    if (!card || dragFrom < 0) return;
    e.preventDefault();
    const to = +card.dataset.idx;
    editor.querySelectorAll('.item-edit.drag-over').forEach((c) => c.classList.remove('drag-over'));
    editor.querySelectorAll('.item-edit.dragging').forEach((c) => c.classList.remove('dragging'));
    const from = dragFrom; dragFrom = -1;
    reorder(from, to);
  });
  editor.addEventListener('dragend', () => {
    dragFrom = -1;
    editor.querySelectorAll('.item-edit.dragging, .item-edit.drag-over').forEach((c) => c.classList.remove('dragging', 'drag-over'));
  });

  /* ---------- 预览区内联编辑 ---------- */
  // 文字：contenteditable 输入回写 data（不整页重渲染，保住光标/换行）
  preview.addEventListener('input', (e) => {
    const el = e.target.closest('[data-path]');
    if (!el) return;
    let val = (el.innerText != null ? el.innerText : (el.textContent || ''));
    val = val.replace(/\n+$/, '');            // 去掉 contenteditable 常带的尾随换行
    setPath(data, el.dataset.path, val);
    // 同步左侧栏对应控件（若同 data-path 存在）
    const sb = editor.querySelector('[data-path="' + el.dataset.path + '"]');
    if (sb && sb.value !== undefined) { try { sb.value = val; } catch (_) {} }
  });

  // 点击材料图标 → 打开图标选择，选完仅更新该图标节点
  preview.addEventListener('click', (e) => {
    const iconEl = e.target.closest('.icon[data-idx]');
    if (!iconEl) return;
    const idx = +iconEl.dataset.idx;
    ICON.openModal((val) => {
      data.items[idx].icon = val || '';
      const glyph = iconEl.querySelector('.icon-glyph');
      if (glyph) glyph.innerHTML = ICON.renderIconHTML(data.items[idx].icon) || '';
    });
  });

  // 拖拽排序（从手柄发起，整条 .item 为放置目标）
  let pvFrom = -1;
  preview.addEventListener('dragstart', (e) => {
    const h = e.target.closest('.drag-handle');
    if (!h) return;
    pvFrom = +h.dataset.idx;
    e.dataTransfer.effectAllowed = 'move';
    h.closest('.item').classList.add('dragging');
  });
  preview.addEventListener('dragover', (e) => {
    const item = e.target.closest('.item');
    if (!item || pvFrom < 0) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    preview.querySelectorAll('.item.drag-over').forEach((c) => { if (c !== item) c.classList.remove('drag-over'); });
    item.classList.add('drag-over');
  });
  preview.addEventListener('drop', (e) => {
    const item = e.target.closest('.item');
    if (!item || pvFrom < 0) return;
    e.preventDefault();
    const to = +item.dataset.idx;
    preview.querySelectorAll('.item.drag-over').forEach((c) => c.classList.remove('drag-over'));
    preview.querySelectorAll('.item.dragging').forEach((c) => c.classList.remove('dragging'));
    const from = pvFrom; pvFrom = -1;
    if (from !== to) reorder(from, to);
  });
  preview.addEventListener('dragend', () => {
    pvFrom = -1;
    preview.querySelectorAll('.item.dragging, .item.drag-over').forEach((c) => c.classList.remove('dragging', 'drag-over'));
  });

  /* ---------- 工具栏 ---------- */
  document.getElementById('btn-export').addEventListener('click', () => window.Exporter.exportPNG());
  document.getElementById('btn-reset').addEventListener('click', () => {
    if (confirm('确定重置为泰国签证模板默认内容？')) {
      data = T.get('th');
      buildEditor(); updatePreview();
    }
  });
  document.getElementById('btn-iconlib').addEventListener('click', () => ICON.openModal(() => {}));

  /* ---------- 初始化 ---------- */
  ICON.initModal();
  buildEditor();
  updatePreview();
})();
