/* =========================================================
   渲染器：把模板数据渲染成 750px 画布 DOM
   ========================================================= */
window.Renderer = (function () {
  const DECOR = window.VisaTemplates.DECOR;
  const ICON = window.IconLib;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function render(data) {
    const d = data || window.VisaTemplates.get('th');
    const H = d.header || {};
    const badge = H.badge || {};
    const foot = d.footer || {};
    const st = d.style || {};

    // 列表整体样式
    const noBg = st.noBg || st.noColor || '#1b53b0';                 // 序号背景（旧数据无 noBg 时回退旧 noColor）
    const noColor = st.noBg ? (st.noColor || '#ffffff') : '#ffffff'; // 序号文字色（新数据用 noColor；旧数据文字白）
    const noSize = st.noSize != null ? st.noSize : 16;               // 序号文字大小
    const titleSize = st.titleSize || 16;
    const titleColor = st.titleColor || '#111827';
    const descSize = st.descSize || 13;
    const descColor = st.descColor || '#8a94a6';
    const iconSize = st.iconSize != null ? st.iconSize : 40;
    const iconColPct = st.iconColPct != null ? st.iconColPct : 8;
    const iconColor = st.iconColor || '';
    // 图标方块（外框）样式
    const ib = st.iconBox || {};
    const ibSize = ib.size != null ? ib.size : iconSize;
    const ibBg = ib.bg || '';
    const ibBStyle = ib.borderStyle || 'none';
    const ibBWidth = ib.borderWidth != null ? ib.borderWidth : 1;
    const ibBColor = ib.borderColor || '#dfe4ec';
    const ibRadius = ib.radius != null ? ib.radius : 8;
    let ibBorder = '', ibBgStyle = 'background:transparent;';
    if (ibBStyle !== 'none' && ibBWidth > 0) ibBorder = 'border:' + ibBWidth + 'px ' + ibBStyle + ' ' + ibBColor + ';';
    if (ibBg && ibBg !== 'transparent' && ibBg !== '') ibBgStyle = 'background:' + ibBg + ';';
    // 整页字体（主题设置统一控制，作用于整个画布）
    const pageFF = d.fontFamily ? ';font-family:' + d.fontFamily : '';

    const hBg = H.bg ? 'background:' + H.bg + ';' : '';
    let html = '<div class="header" style="' + hBg + pageFF + '">';

    // 左侧宫殿
    if (H.leftDecor && DECOR[H.leftDecor]) {
      html += '<div class="left-decor">' + DECOR[H.leftDecor] + '</div>';
    }
    // 右侧国旗 + 国徽
    let right = '';
    if (H.flagDecor && DECOR[H.flagDecor]) right += '<div class="flag">' + DECOR[H.flagDecor] + '</div>';
    if (H.emblemDecor && DECOR[H.emblemDecor]) right += '<div class="emblem">' + DECOR[H.emblemDecor] + '</div>';
    if (right) html += '<div class="right-decor">' + right + '</div>';

    html += '<h2 class="title" contenteditable="true" data-path="header.title">' + esc(H.title) + '</h2>';
    if (H.subtitle) html += '<div class="subtitle" contenteditable="true" data-path="header.subtitle">' + esc(H.subtitle) + '</div>';
    if (badge.text) {
      html += '<div class="badge" style="background:' + (badge.bg || '#e60012') +
        ';color:' + (badge.color || '#fff') + '" contenteditable="true" data-path="header.badge.text">' + esc(badge.text) + '</div>';
    }
    html += '</div>'; // /header

    // 清单外框 + 分隔条 + 材料清单
    const frame = d.frame || {};
    const showFrame = frame.show !== false;
    const frameMargin = frame.margin != null ? frame.margin : 22;
    const framePadding = frame.padding != null ? frame.padding : 0;
    const frameRadius = frame.radius != null ? frame.radius : 8;
    const frameBg = frame.bg || '#ffffff';
    const fBorderStyle = frame.borderStyle || 'dashed';
    const fBorderWidth = frame.borderWidth != null ? frame.borderWidth : 2;
    const fBorderColor = frame.borderColor || '#0d3b8c';
    let frameBorder = '';
    if (fBorderStyle !== 'none' && fBorderWidth > 0) frameBorder = 'border:' + fBorderWidth + 'px ' + fBorderStyle + ' ' + fBorderColor + ';';
    let frameStyle = '';
    if (showFrame) {
      frameStyle = 'margin:10px ' + frameMargin + 'px 0;' +
        'padding:' + framePadding + 'px;' +
        'background:' + frameBg + ';' +
        'border-radius:' + frameRadius + 'px;' +
        frameBorder +
        'overflow:hidden;';
    } else {
      frameStyle = 'margin:0;padding:0;background:' + frameBg + ';border:none;border-radius:0;overflow:visible;';
    }
    html += '<div class="list-frame" style="' + frameStyle + pageFF + '">';

    // 分隔条
    const div = d.divider || {};
    if (div.text) {
      const ds = div.style || {};
      const bg = ds.bg || '#0d3b8c';
      const color = ds.color || '#ffffff';
      const widthPct = ds.width != null ? ds.width : 100;
      const radius = ds.radius != null ? ds.radius : 0;
      const fSize = ds.fontSize || 18;
      const ls = ds.letterSpacing != null ? ds.letterSpacing : 4;
      const fw = ds.fontWeight || 700;
      const ff = pageFF;
      html += '<div class="divider" style="' +
        'background:' + bg + ';color:' + color +
        ';width:' + widthPct + '%;margin:0 auto;' +
        'border-radius:' + radius + 'px;' +
        'font-size:' + fSize + 'px;font-weight:' + fw + ';letter-spacing:' + ls + 'px' + ff + '" contenteditable="true" data-path="divider.text">' +
        esc(div.text) + '</div>';
    }

    // 材料清单
    html += '<div class="list">';
    (d.items || []).forEach((it, i) => {
      html += '<div class="item" data-idx="' + i + '">';
      html += '<span class="drag-handle" draggable="true" data-idx="' + i + '" title="拖动排序">⠿</span>';
      html += '<div class="no" style="background:' + noBg + ';color:' + noColor + ';font-size:' + noSize + 'px">' + esc(it.no) + '</div>';
      html += '<div class="icon-cell" style="width:' + iconColPct + '%">';
      // .icon-glyph 显式物理尺寸 = iconSize（而非依赖 font-size），
      // 这样「图标大小」滑块对上传的位图/矢量也生效；max-width/max-height(在 CSS 中) 把它约束在 .icon 方框内。
      const glyphStyle = 'width:' + iconSize + 'px;height:' + iconSize + 'px;font-size:' + iconSize + 'px;line-height:1;' + (iconColor ? 'color:' + iconColor + ';' : '');
      html += '<div class="icon" data-idx="' + i + '" title="点击替换图标" style="width:' + ibSize + 'px;height:' + ibSize + 'px;' + ibBgStyle + 'border-radius:' + ibRadius + 'px;' + ibBorder + '"><span class="icon-glyph" style="' + glyphStyle + '">' + ICON.renderIconHTML(it.icon) + '</span></div>';
      html += '</div>';
      html += '<div class="text">';
      html += '<div class="title" contenteditable="true" data-path="items.' + i + '.title" style="font-size:' + titleSize + 'px;color:' + titleColor + pageFF + '">' + esc(it.title) + '</div>';
      html += '<div class="detail" contenteditable="true" data-path="items.' + i + '.desc" style="font-size:' + descSize + 'px;color:' + descColor + pageFF + '">' + esc(it.desc || '') + '</div>';
      html += '</div></div>';
    });
    html += '</div>';

    // 备注（清单底部，可配置样式，像清单明细一样）
    const note = foot.note || {};
    if (note.text) {
      const NS = note.style || {};
      const nBg = NS.bg || '#f7f9fc';
      const nColor = NS.color || '#5b6678';
      const nBStyle = NS.borderTopStyle || 'dashed';
      const nBWidth = NS.borderTopWidth != null ? NS.borderTopWidth : 1;
      const nBColor = NS.borderTopColor || '#dfe4ec';
      const nRadius = NS.radius != null ? NS.radius : 0;
      const nFSize = NS.fontSize || 13;
      const nPad = NS.padding != null ? NS.padding : 12;
      const nAlign = NS.align || 'left';
      const nFF = pageFF;
      let nBorder = '';
      if (nBStyle !== 'none' && nBWidth > 0) nBorder = 'border-top:' + nBWidth + 'px ' + nBStyle + ' ' + nBColor + ';';
      html += '<div class="frame-note" style="' +
        'background:' + nBg + ';color:' + nColor +
        ';padding:' + nPad + 'px 22px;' +
        'border-radius:' + nRadius + 'px;' +
        'text-align:' + nAlign + ';' +
        'font-size:' + nFSize + 'px' + nFF + ';' +
        nBorder + '" contenteditable="true" data-path="footer.note.text">' +
        esc(note.text) + '</div>';
    }
    html += '</div>'; // /list-frame

    // 底部装饰（城市天际线等），位于外框之外
    html += '<div class="footer" style="' + pageFF + '">';
    if (foot.decor && DECOR[foot.decor]) {
      html += '<div class="decor">' + DECOR[foot.decor] + '</div>';
    }
    html += '</div>';

    return html;
  }

  return { render, esc };
})();
