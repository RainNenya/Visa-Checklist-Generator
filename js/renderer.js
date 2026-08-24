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
    const noColor = st.noColor || '#1b53b0';
    const titleSize = st.titleSize || 16;
    const titleColor = st.titleColor || '#111827';
    const descSize = st.descSize || 13;
    const descColor = st.descColor || '#8a94a6';
    const iconSize = st.iconSize != null ? st.iconSize : 40;
    const iconColPct = st.iconColPct != null ? st.iconColPct : 8;
    // 图标方块（外框）样式
    const ib = st.iconBox || {};
    const ibBg = ib.bg || '';
    const ibBStyle = ib.borderStyle || 'none';
    const ibBWidth = ib.borderWidth != null ? ib.borderWidth : 1;
    const ibBColor = ib.borderColor || '#dfe4ec';
    const ibRadius = ib.radius != null ? ib.radius : 8;
    let ibBorder = '', ibBgStyle = 'background:transparent;';
    if (ibBStyle !== 'none' && ibBWidth > 0) ibBorder = 'border:' + ibBWidth + 'px ' + ibBStyle + ' ' + ibBColor + ';';
    if (ibBg && ibBg !== 'transparent' && ibBg !== '') ibBgStyle = 'background:' + ibBg + ';';
    const ff = st.fontFamily ? ';font-family:' + st.fontFamily : '';

    let html = '<div class="header">';

    // 左侧宫殿
    if (H.leftDecor && DECOR[H.leftDecor]) {
      html += '<div class="left-decor">' + DECOR[H.leftDecor] + '</div>';
    }
    // 右侧国旗 + 国徽
    let right = '';
    if (H.flagDecor && DECOR[H.flagDecor]) right += '<div class="flag">' + DECOR[H.flagDecor] + '</div>';
    if (H.emblemDecor && DECOR[H.emblemDecor]) right += '<div class="emblem">' + DECOR[H.emblemDecor] + '</div>';
    if (right) html += '<div class="right-decor">' + right + '</div>';

    html += '<h2 class="title">' + esc(H.title) + '</h2>';
    if (H.subtitle) html += '<div class="subtitle">' + esc(H.subtitle) + '</div>';
    if (badge.text) {
      html += '<div class="badge" style="background:' + (badge.bg || '#e60012') +
        ';color:' + (badge.color || '#fff') + '">' + esc(badge.text) + '</div>';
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
      frameStyle = 'margin:0;padding:0;background:transparent;border:none;border-radius:0;overflow:visible;';
    }
    html += '<div class="list-frame" style="' + frameStyle + '">';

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
      const ff = ds.fontFamily ? ';font-family:' + ds.fontFamily : '';
      html += '<div class="divider" style="' +
        'background:' + bg + ';color:' + color +
        ';width:' + widthPct + '%;margin:0 auto;' +
        'border-radius:' + radius + 'px;' +
        'font-size:' + fSize + 'px;font-weight:' + fw + ';letter-spacing:' + ls + 'px' + ff + '">' +
        esc(div.text) + '</div>';
    }

    // 材料清单
    html += '<div class="list">';
    (d.items || []).forEach((it) => {
      html += '<div class="item">';
      html += '<div class="no" style="background:' + noColor + '">' + esc(it.no) + '</div>';
      html += '<div class="icon-cell" style="width:' + iconColPct + '%">';
      html += '<div class="icon" style="width:' + iconSize + 'px;height:' + iconSize + 'px;font-size:' + iconSize + 'px;' + ibBgStyle + 'border-radius:' + ibRadius + 'px;' + ibBorder + '">' + ICON.renderIconHTML(it.icon) + '</div>';
      html += '</div>';
      html += '<div class="text">';
      html += '<div class="title" style="font-size:' + titleSize + 'px;color:' + titleColor + ff + '">' + esc(it.title) + '</div>';
      if (it.desc != null && it.desc !== '') {
        html += '<div class="detail" style="font-size:' + descSize + 'px;color:' + descColor + ff + '">' + esc(it.desc) + '</div>';
      }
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
      const nFF = NS.fontFamily ? ';font-family:' + NS.fontFamily : '';
      let nBorder = '';
      if (nBStyle !== 'none' && nBWidth > 0) nBorder = 'border-top:' + nBWidth + 'px ' + nBStyle + ' ' + nBColor + ';';
      const warn =
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#b8860b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:4px">' +
        '<path d="M12 3l10 18H2z"/><path d="M12 10v5"/></svg>';
      html += '<div class="frame-note" style="' +
        'background:' + nBg + ';color:' + nColor +
        ';padding:' + nPad + 'px 22px;' +
        'border-radius:' + nRadius + 'px;' +
        'text-align:' + nAlign + ';' +
        'font-size:' + nFSize + 'px' + nFF + ';' +
        nBorder + '">' +
        '<span class="note-head">' + warn + '备注</span>' + esc(note.text) + '</div>';
    }
    html += '</div>'; // /list-frame

    // 底部装饰（城市天际线等），位于外框之外
    html += '<div class="footer">';
    if (foot.decor && DECOR[foot.decor]) {
      html += '<div class="decor">' + DECOR[foot.decor] + '</div>';
    }
    html += '</div>';

    return html;
  }

  return { render, esc };
})();
