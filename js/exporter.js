/* =========================================================
   导出 PNG（html2canvas）
   ========================================================= */
window.Exporter = (function () {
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

    const name = (window.__tplName || 'visa-list').replace(/\s+/g, '_');
    try {
      const canvas = await html2canvas(node, {
        scale: 2,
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
    }
  }
  return { exportPNG };
})();
