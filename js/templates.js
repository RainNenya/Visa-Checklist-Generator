/* =========================================================
   模板数据 + 装饰 SVG
   - DECOR：顶部/底部插画（内联 SVG，html2canvas 友好）
   - TEMPLATES：预置模板（先做泰国这一套）
   ========================================================= */
window.VisaTemplates = (function () {

  /* ---------- 装饰插画（key -> SVG 字符串） ---------- */
  const DECOR = {
    // 左侧：泰式金顶宫殿剪影
    palace:
      '<svg viewBox="0 0 160 200" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#e0a93b"/></linearGradient></defs>' +
      '<rect x="40" y="150" width="80" height="50" fill="url(#pg)"/>' +
      '<rect x="52" y="108" width="56" height="46" fill="url(#pg)"/>' +
      '<rect x="64" y="118" width="13" height="36" fill="#7a4a12"/>' +
      '<rect x="87" y="118" width="13" height="36" fill="#7a4a12"/>' +
      '<path d="M30 110 Q80 86 130 110 L116 94 Q80 76 52 94 Z" fill="url(#pg)"/>' +
      '<path d="M38 92 Q80 62 122 92 L106 74 Q80 54 58 74 Z" fill="url(#pg)"/>' +
      '<path d="M46 72 Q80 42 114 72 L98 56 Q80 38 66 56 Z" fill="url(#pg)"/>' +
      '<path d="M62 48 L80 26 L98 48 Z" fill="url(#pg)"/>' +
      '<circle cx="80" cy="24" r="4" fill="#e0a93b"/></svg>',

    // 右侧：泰国国旗（红/白/蓝/白/红）
    thai_flag:
      '<svg viewBox="0 0 60 40" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="60" height="8" y="0" fill="#A5192E"/>' +
      '<rect width="60" height="8" y="8" fill="#ffffff"/>' +
      '<rect width="60" height="16" y="16" fill="#2D2A4A"/>' +
      '<rect width="60" height="8" y="32" fill="#ffffff"/>' +
      '<rect width="60" height="8" y="40" fill="#A5192E"/></svg>',

    // 右侧：泰国国徽（迦楼罗，抽象金鸟）
    thai_emblem:
      '<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">' +
      '<g fill="#e0a93b">' +
      '<circle cx="30" cy="30" r="6"/>' +
      '<path d="M30 30 L8 22 L20 30 L8 38 Z"/>' +
      '<path d="M30 30 L52 22 L40 30 L52 38 Z"/>' +
      '<path d="M30 36 L26 52 L30 45 L34 52 Z"/>' +
      '<circle cx="30" cy="20" r="3.2"/></g></svg>',

    // 底部：曼谷天际线（建筑 + 金塔 + 大秋千）
    cityscape:
      '<svg viewBox="0 0 750 110" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="750" height="110" fill="#eef3fb"/>' +
      '<g fill="#1b3a63">' +
      '<rect x="20" y="60" width="40" height="50"/><rect x="70" y="40" width="34" height="70"/>' +
      '<rect x="110" y="70" width="50" height="40"/><rect x="170" y="50" width="30" height="60"/>' +
      '<rect x="210" y="28" width="26" height="82"/><rect x="250" y="66" width="60" height="44"/>' +
      '<rect x="320" y="46" width="36" height="64"/><rect x="372" y="74" width="54" height="36"/>' +
      '<rect x="558" y="54" width="34" height="56"/><rect x="600" y="34" width="28" height="76"/>' +
      '<rect x="702" y="62" width="40" height="48"/></g>' +
      '<g fill="#c9972b"><path d="M450 100 L468 60 Q470 40 480 40 Q490 40 492 60 L510 100 Z"/>' +
      '<rect x="446" y="98" width="68" height="12"/></g>' +
      '<g stroke="#c0392b" stroke-width="5" fill="none">' +
      '<line x1="430" y1="100" x2="430" y2="28"/><line x1="466" y1="100" x2="466" y2="28"/>' +
      '<line x1="398" y1="28" x2="498" y2="28"/></g></svg>'
  };

  /* ---------- 预置模板：泰国商务签证转雇佣/工作签证 ---------- */
  const TEMPLATES = {
    th: {
      meta: { name: '泰国商务签证转雇佣/工作签证', width: 750 },
      fontFamily: '',            // 整页字体（主题设置统一控制），空 = 使用模板默认字体
      header: {
        title: '泰国商务签证转雇佣/工作签证',
        subtitle: 'THAILAND  BUSINESS → WORK VISA',
        leftDecor: 'palace',
        flagDecor: 'thai_flag',
        emblemDecor: 'thai_emblem',
        bg: '',                   // 标题横幅背景色，空 = 沿用 CSS 默认渐变
        badge: { text: '单次签证 / 有效期：3个月', bg: '#e60012', color: '#ffffff' }
      },
      frame: {
        show: true,
        borderStyle: 'dashed',     // dashed | solid | none
        borderWidth: 2,
        borderColor: '#0d3b8c',
        radius: 8,                 // 0 = 直角
        margin: 22,                // 左右边距（边界往里缩）
        padding: 0,                // 外框内边距
        bg: '#ffffff'
      },
      divider: {
        text: '清单明细',
        style: {
          bg: '#0d3b8c',
          color: '#ffffff',
          width: 100,                // 占外框宽度
          radius: 0,
          fontSize: 18,
          letterSpacing: 4,
          fontWeight: 700,
          fontFamily: ''
        }
      },
      // 材料清单整体样式
      style: {
        noColor: '#ffffff',    // 序号文字颜色
        noBg: '#1b53b0',       // 序号背景颜色
        noSize: 16,            // 序号文字大小
        titleSize: 16,
        titleColor: '#111827',
        descSize: 13,
        descColor: '#8a94a6',
        fontFamily: '',
        iconColor: '',         // 留空则用默认色；FA 图标按此色着色
        iconSize: 40,          // 图标字形大小(px)
        iconColPct: 10,        // 图标列占整行的百分比宽度（编辑器已移除该控件，保留默认值）
        iconBox: {             // 图标方块（外框）样式，默认无背景无边框
          size: 40,            // 图标背景方块大小(px)
          bg: 'transparent',
          borderStyle: 'none', // dashed | solid | none
          borderWidth: 1,
          borderColor: '#1b53b0',
          radius: 0
        }
      },
      items: [
        { no: 1, icon: 'fa-solid fa-passport', title: '新旧护照扫描件', desc: '护照首页、签字页及所有有签证/出入境记录的页面清晰扫描' },
        { no: 2, icon: 'fa-solid fa-file-lines', title: '签证申请表（TM.7）', desc: '英文填写并本人签字，贴近期白底证件照一张' },
        { no: 3, icon: 'fa-solid fa-image', title: '白底证件照', desc: '近 6 个月、2 寸（35×45mm）、白底免冠彩照 2 张' },
        { no: 4, icon: 'fa-solid fa-landmark', title: '泰国公司营业执照', desc: '泰国雇主公司的营业执照（Bor.Jor.5）复印件，加盖公司章' },
        { no: 5, icon: 'fa-solid fa-building', title: '公司注册文件', desc: 'DBD 公司注册证明书、股东名单及公司章程' },
        { no: 6, icon: 'fa-solid fa-briefcase', title: '工作合同 / 雇佣合同', desc: '中泰双语或英文版劳动合同，注明职位、薪资与期限' },
        { no: 7, icon: 'fa-solid fa-stamp', title: '劳工部批文（WP3）', desc: '泰国劳工部签发的工作许可批准函原件' },
        {
          no: 8, icon: 'fa-solid fa-envelope-open-text', title: '邀请函',
          desc: 'A：邀请函、邀请方营业执照、公司注册文件、股东名单（邀请函须盖章，且由股东名单上的人员签字）\nB：邀请方签字人的身份证件信息扫描件及在泰住址证明'
        },
        {
          no: 9, icon: 'fa-solid fa-money-bill-wave', title: '财务/资金证明',
          desc: 'A：公司近 6 个月银行流水，证明具备聘请外籍员工的财力\nB：申请人本人银行存款证明（建议不低于 2 万元人民币等值）'
        },
        { no: 10, icon: 'fa-solid fa-certificate', title: '学历 / 学位证明及公证', desc: '最高学历证书中英文公证件，部分职位需学历认证' },
        { no: 11, icon: 'fa-solid fa-shield-halved', title: '无犯罪记录证明', desc: '户籍所在地派出所开具，经公证及双认证，有效期通常为 3 个月' },
        { no: 12, icon: 'fa-solid fa-plane', title: '机票行程单', desc: '往返机票预订单（可出签后再付款出票）' }
      ],
      footer: {
        decor: 'cityscape',
        note: {
          text: '备注：所有文件需清晰完整，非英文/泰文材料应附 translations；具体以泰国使领馆及劳工部最新要求为准。',
          style: {
            bg: '#f7f9fc',
            color: '#5b6678',
            borderTopStyle: 'dashed',   // dashed | solid | none
            borderTopWidth: 1,
            borderTopColor: '#dfe4ec',
            radius: 0,
            fontSize: 13,
            padding: 12,
            fontFamily: '',
            align: 'left'
          }
        }
      }
    }
  };

  function get(key) { return JSON.parse(JSON.stringify(TEMPLATES[key] || TEMPLATES.th)); }
  function list() { return Object.keys(TEMPLATES); }

  return { DECOR, TEMPLATES, get, list };
})();
