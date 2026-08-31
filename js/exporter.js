/* =========================================================
   导出 PNG（html2canvas）
   ========================================================= */
window.Exporter = (function () {
  // 读取并记忆清晰度倍数（localStorage），默认 3×
  function getScale() {
    const sel = document.getElementById('export-scale');
    let v = sel ? parseFloat(sel.value) : NaN;
    if (!v || v < 1) v = 3;
    return v;
  }
  function initScale() {
    const sel = document.getElementById('export-scale');
    if (!sel) return;
    const saved = parseFloat(localStorage.getItem('vcg_export_scale'));
    if (saved && saved >= 1) sel.value = String(saved);
    sel.addEventListener('change', () => {
      localStorage.setItem('vcg_export_scale', sel.value);
    });
  }
  // 脚本加载即恢复上次选择
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScale);
  } else {
    initScale();
  }

  async function exportPNG() {
    const node = document.getElementById('preview');
    if (!node) return;
    if (!window.html2canvas) {
      alert('截图库 html2canvas 未加载，请确认网络可访问 CDN，或刷新页面后重试。');
      return;
    }
    // 等待字体（含 Font Awesome 图标字体）加载完成，避免图标截成方框
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (e) {}
    }
    // 短暂等待 FA 把 <i> 替换成内联 <svg>
    await new Promise((r) => setTimeout(r, 120));

    const scale = getScale();
    const name = (window.__tplName || 'visa-list').replace(/\s+/g, '_');
    // 隐藏编辑提示（拖拽手柄/描边/可编辑轮廓），保证导出的 PNG 干净
    node.classList.add('exporting');
    if (document.activeElement && document.activeElement.blur) {
      try { document.activeElement.blur(); } catch (e) {}
    }
    try {
      const canvas = await html2canvas(node, {
        scale: scale,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        windowWidth: node.scrollWidth
      });
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = name + '.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      alert('导出失败：' + (err && err.message ? err.message : err));
    } finally {
      node.classList.remove('exporting');
    }
  }
  return { exportPNG };
})();
