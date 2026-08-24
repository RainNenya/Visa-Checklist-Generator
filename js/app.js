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

  /* 字体下拉 */
  const FONTS = [
    ['', '默认（Inter / 思源黑体）'],
    ['Inter, "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif', 'Inter / 思源黑体'],
    ['"PingFang SC", "Microsoft YaHei", sans-serif', '苹方 / 微软雅黑'],
    ['"Microsoft YaHei", sans-serif', '微软雅黑'],
    ['SimHei, sans-serif', '黑体']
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

  function group(title, bodyHtml) {
    return `<div class="group"><h4>${esc(title)}<i class="fa-solid fa-chevron-down chev"></i></h4><div class="group-body">${bodyHtml}</div></div>`;
  }

  function buildEditor() {
    const H = data.header, D = data.divider, F = data.footer, S = data.style || {}, FRM = data.frame || {};
    let html = '';

    // 1 主题与标题
    html += group('主题与标题',
      `<div class="field"><label>标题</label><input type="text" data-path="header.title" value="${esc(H.title)}"></div>` +
      `<div class="field"><label>副标题</label><input type="text" data-path="header.subtitle" value="${esc(H.subtitle)}"></div>` +
      `<div class="field"><label>红色徽章文字</label><input type="text" data-path="header.badge.text" value="${esc(H.badge.text)}"></div>` +
      `<div class="field-row">` +
      `<div class="field"><label>徽章底色</label><div class="color-field"><input type="color" data-path="header.badge.bg" value="${esc(H.badge.bg)}"></div></div>` +
      `<div class="field"><label>徽章字色</label><div class="color-field"><input type="color" data-path="header.badge.color" value="${esc(H.badge.color)}"></div></div>` +
      `</div>`
    );

    // 2 顶部装饰
    html += group('顶部装饰',
      `<div class="field"><label>左侧插画</label>${decorOptions('header.leftDecor', H.leftDecor)}</div>` +
      `<div class="field"><label>右侧国旗</label>${decorOptions('header.flagDecor', H.flagDecor)}</div>` +
      `<div class="field"><label>右侧国徽</label>${decorOptions('header.emblemDecor', H.emblemDecor)}</div>`
    );

    // 3 清单外框
    const fBorderStyle = FRM.borderStyle || 'dashed';
    html += group('清单外框',
      `<div class="field"><label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px;color:#1f2937"><input type="checkbox" data-path="frame.show"${FRM.show !== false ? ' checked' : ''}> 显示外框</label></div>` +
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
      `<div class="field"><label>背景色</label><div class="color-field"><input type="color" data-path="frame.bg" value="${esc(FRM.bg || '#ffffff')}"></div></div>` +
      `</div>` +
      `<div class="field-row">` +
      sliderField('圆角', 'frame.radius', FRM.radius != null ? FRM.radius : 8, 0, 40, 1, 'px') +
      sliderField('左右边距', 'frame.margin', FRM.margin != null ? FRM.margin : 22, 0, 100, 1, 'px') +
      `</div>` +
      sliderField('内边距', 'frame.padding', FRM.padding != null ? FRM.padding : 0, 0, 40, 1, 'px')
    );

    // 4 分隔条 / 清单明细
    const DS = D.style || {};
    html += group('分隔条 / 清单明细',
      `<div class="field"><label>文字</label><input type="text" data-path="divider.text" value="${esc(D.text)}"></div>` +
      `<div class="field-row">` +
      `<div class="field"><label>背景色</label><div class="color-field"><input type="color" data-path="divider.style.bg" value="${esc(DS.bg || '#0d3b8c')}"></div></div>` +
      `<div class="field"><label>文字颜色</label><div class="color-field"><input type="color" data-path="divider.style.color" value="${esc(DS.color || '#ffffff')}"></div></div>` +
      `</div>` +
      `<div class="field-row">` +
      sliderField('字号', 'divider.style.fontSize', DS.fontSize || 18, 10, 40, 1, 'px') +
      sliderField('字间距', 'divider.style.letterSpacing', DS.letterSpacing != null ? DS.letterSpacing : 4, 0, 20, 1, 'px') +
      `</div>` +
      `<div class="field"><label>字体</label>${fontOptions('divider.style.fontFamily', DS.fontFamily)}</div>`
    );

    // 3.5 材料清单样式
    html += group('材料清单样式',
      `<div class="field-row">` +
      `<div class="field"><label>序号颜色</label><div class="color-field"><input type="color" data-path="style.noColor" value="${esc(S.noColor)}"></div></div>` +
      sliderField('图标大小', 'style.iconSize', S.iconSize != null ? S.iconSize : 40, 16, 80, 1, 'px') +
      `</div>` +
      sliderField('图标列宽度', 'style.iconColPct', S.iconColPct != null ? S.iconColPct : 10, 4, 30, 1, '%', '这是“列宽”：增大列宽会压缩右侧文字列，可能导致说明换行更多、图片总高度增加') +
      // 图标方块（外框）样式
      (function () {
        const IB = S.iconBox || {};
        const ibBStyle = IB.borderStyle || 'none';
        return `<div class="field-row">` +
          `<div class="field"><label>图标方块背景</label><div class="color-field"><input type="color" data-path="style.iconBox.bg" value="${esc(IB.bg && IB.bg !== 'transparent' ? IB.bg : '#ffffff00')}"></div></div>` +
          sliderField('方块圆角', 'style.iconBox.radius', IB.radius != null ? IB.radius : 8, 0, 40, 1, 'px') +
          `</div>` +
          `<div class="field-row">` +
          `<div class="field"><label>方块边框样式</label><select data-path="style.iconBox.borderStyle">` +
          `<option value="dashed"${ibBStyle === 'dashed' ? ' selected' : ''}>虚线</option>` +
          `<option value="solid"${ibBStyle === 'solid' ? ' selected' : ''}>实线</option>` +
          `<option value="none"${ibBStyle === 'none' ? ' selected' : ''}>无</option>` +
          `</select></div>` +
          sliderField('方块边框粗细', 'style.iconBox.borderWidth', IB.borderWidth != null ? IB.borderWidth : 1, 0, 12, 1, 'px') +
          `</div>` +
          `<div class="field"><label>方块边框颜色</label><div class="color-field"><input type="color" data-path="style.iconBox.borderColor" value="${esc(IB.borderColor || '#dfe4ec')}"></div></div>`;
      })() +
      `<div class="field-row">` +
      sliderField('名称字号', 'style.titleSize', S.titleSize, 10, 40, 1, 'px') +
      `<div class="field"><label>名称颜色</label><div class="color-field"><input type="color" data-path="style.titleColor" value="${esc(S.titleColor)}"></div></div>` +
      `</div>` +
      `<div class="field-row">` +
      sliderField('说明字号', 'style.descSize', S.descSize, 10, 40, 1, 'px') +
      `<div class="field"><label>说明颜色</label><div class="color-field"><input type="color" data-path="style.descColor" value="${esc(S.descColor)}"></div></div>` +
      `</div>` +
      `<div class="field"><label>字体</label>${fontOptions('style.fontFamily', S.fontFamily)}</div>`
    );

    // 4 材料清单
    let items = '<div id="items-list">';
    data.items.forEach((it, i) => {
      items += `<div class="item-edit" data-idx="${i}">`;
      items += `<div class="item-head">`;
      items += `<span class="no-badge">${esc(it.no)}</span>`;
      items += `<div class="icon-pick" data-idx="${i}" title="点击选择图标">${ICON.renderIconHTML(it.icon) || '<i class="fa-solid fa-plus"></i>'}</div>`;
      items += `<div class="grow"><input type="text" data-path="items.${i}.title" value="${esc(it.title)}"></div>`;
      items += `<button class="btn small danger del-item" data-idx="${i}" title="删除该条目"><i class="fa-solid fa-trash"></i></button>`;
      items += `</div>`;
      items += `<div class="field" style="margin-top:6px"><textarea data-path="items.${i}.desc" placeholder="整体说明，回车换行">${esc(it.desc)}</textarea></div>`;
      items += `</div>`;
    });
    items += '</div><button class="btn add-item" id="add-item"><i class="fa-solid fa-plus"></i> 新增材料条目</button>';
    html += group('材料清单（' + data.items.length + ' 项）', items);

    // 5 底部插画（位于外框之外）
    html += group('底部插画',
      `<div class="field"><label>底部插画</label>${decorOptions('footer.decor', F.decor)}</div>`
    );

    // 备注（清单底部，可配置样式）
    const FN = (F.note && F.note.style) || {};
    const nBStyle = FN.borderTopStyle || 'dashed';
    html += group('备注（清单底部）',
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
      `</select></div>` +
      `</div>` +
      `<div class="field"><label>字体</label>${fontOptions('footer.note.style.fontFamily', FN.fontFamily)}</div>`
    );

    editor.innerHTML = html;
  }

  function updatePreview() {
    preview.innerHTML = R.render(data);
  }

  /* ---------- 事件委托 ---------- */
  function applyPath(el) {
    const val = el.type === 'checkbox' ? el.checked : el.value;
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
    // 分组折叠
    const h4 = e.target.closest('.group > h4');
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

    // 删除条目
    const delItem = e.target.closest('.del-item');
    if (delItem) {
      data.items.splice(+delItem.dataset.idx, 1);
      buildEditor(); updatePreview(); return;
    }
    // 新增条目
    if (e.target.closest('#add-item')) {
      const nextNo = data.items.length ? Math.max.apply(null, data.items.map((x) => +x.no || 0)) + 1 : 1;
      data.items.push({ no: nextNo, icon: '', title: '新条目', desc: '' });
      buildEditor(); updatePreview(); return;
    }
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
