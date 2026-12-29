/* 智能眼镜监控看板 · 图表与导航逻辑（重构版） */
(function () {
  var charts = {};
  var C = {};

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function readColors() {
    C.acc = cssVar('--acc');
    C.acc2 = cssVar('--acc2');
    C.text = cssVar('--text');
    C.sub = cssVar('--sub');
    C.line = cssVar('--line');
    C.card = cssVar('--card');
    C.bg = cssVar('--bg');
    C.accSoft = cssVar('--acc-soft');
    C.good = cssVar('--good');
    C.warn = cssVar('--warn');
    C.pal = [cssVar('--pal-1'), cssVar('--pal-2'), cssVar('--pal-3'), cssVar('--pal-4'),
             cssVar('--pal-5'), cssVar('--pal-6'), cssVar('--pal-7')];
    C.dark = document.documentElement.getAttribute('data-theme') === 'dark';
    C.vid = C.dark ? '#33445f' : '#ccd6e6';
    C.vidLabel = C.dark ? '#b9c8de' : '#4c5a72';
  }

  var axisLabel = function () { return { color: C.sub, fontSize: 10 }; };
  var splitLine = function () { return { lineStyle: { color: C.line, type: 'dashed' } }; };

  function draw(id, option) {
    var el = document.getElementById(id);
    if (!el || !el.clientWidth) return;
    if (charts[id]) { charts[id].dispose(); }
    var ch = echarts.init(el, null, { renderer: 'canvas' });
    ch.setOption(option);
    charts[id] = ch;
  }

  function tooltipBase(extra) {
    var base = {
      trigger: 'axis',
      appendToBody: true,
      backgroundColor: C.card,
      borderColor: C.line,
      textStyle: { color: C.text, fontSize: 11 },
      extraCssText: 'box-shadow:0 4px 16px rgba(0,0,0,.12);border-radius:6px;'
    };
    for (var k in extra) { base[k] = extra[k]; }
    return base;
  }

  /* ==================== 1. 市场格局总览（IDC 口径） ==================== */
  var quarters = ['2025Q1', '2025Q2', '2025Q3', '2025Q4*', '2026Q1', '2026Q2', '2026Q3'];
  var globalShip = [148.7, 255.5, 429.6, 643.5, 356.6, 354.7, 408.5];
  var globalYoy = [82.3, 54.9, 74.1, null, 130.1, 35.3, -7.9];
  var chinaShip = [49.4, 66.4, 62.3, 67.9, 61.0, 61.1, 48.3];
  var chinaYoy = [116.1, 145.5, 62.3, 57.1, 23.5, -8.0, -22.4];

  function dualAxisOption(cats, vols, yoys, maxVol) {
    return {
      animation: false,
      grid: { left: 50, right: 22, top: 26, bottom: 44 },
      legend: { show: false },
      tooltip: tooltipBase({
        formatter: function (p) {
          var i = p[0];
          var y = yoys[i.dataIndex];
          var s = i.axisValue + '<br/>' + i.marker + '出货量：' + i.value.toFixed(1) + ' 万台';
          s += '<br/>同比：' + (y === null || y === undefined ? '—' : ((y > 0 ? '+' : '') + y.toFixed(1) + '%'));
          return s;
        }
      }),
      xAxis: {
        type: 'category', data: cats, barWidth: '46%',
        axisLabel: {
          interval: 0, color: C.sub, fontSize: 10, lineHeight: 14,
          formatter: function (v, idx) {
            var y = yoys[idx];
            if (y === null || y === undefined) { return '{d|' + v + '}\n{n|—}'; }
            return '{d|' + v + '}\n{y|' + (y > 0 ? '+' : '') + y.toFixed(1) + '%}';
          },
          rich: {
            d: { color: C.sub, fontSize: 10, lineHeight: 14 },
            y: { color: C.pal[3], fontSize: 9, fontWeight: 600, lineHeight: 13 },
            n: { color: C.sub, fontSize: 9, lineHeight: 13 }
          }
        },
        axisLine: { lineStyle: { color: C.line } }, axisTick: { show: false }
      },
      yAxis: { type: 'value', max: maxVol, axisLabel: axisLabel(), splitLine: splitLine(), axisLine: { show: false }, axisTick: { show: false } },
      series: [
        { name: '出货量', type: 'bar', data: vols, barWidth: '46%', itemStyle: { color: C.acc, borderRadius: [3, 3, 0, 0] }, label: { show: true, position: 'top', color: C.text, fontSize: 9.5, textBorderColor: C.card, textBorderWidth: 2.5, formatter: function (p) { return p.value.toFixed(1); } } }
      ]
    };
  }

  function renderMarket() {
    draw('chart-global', dualAxisOption(quarters, globalShip, globalYoy, 800));
    draw('chart-china', dualAxisOption(quarters, chinaShip, chinaYoy, 90));

    var brands = ['Meta', '雷鸟 RayNeo', '小米', 'Viture', 'XREAL', '其他'];
    var bvals = [69.2, 3.4, 3.1, 2.5, 2.0, 19.8];
    draw('chart-share', {
      animation: false,
      grid: { left: 84, right: 46, top: 6, bottom: 18 },
      tooltip: tooltipBase({ axisPointer: { type: 'shadow' }, formatter: function (p) { return p[0].name + '：' + p[0].value + '%'; } }),
      xAxis: { type: 'value', max: 80, axisLabel: axisLabel(), axisLine: { show: false }, axisTick: { show: false }, splitLine: splitLine() },
      yAxis: { type: 'category', inverse: true, data: brands, axisLabel: { color: C.text, fontSize: 11 }, axisLine: { show: false }, axisTick: { show: false } },
      series: [{
        type: 'bar', barWidth: 12,
        data: bvals.map(function (v, i) { return { value: v, itemStyle: { color: C.pal[i % C.pal.length], borderRadius: [0, 3, 3, 0] } }; }),
        label: { show: true, position: 'right', color: C.sub, fontSize: 10, formatter: function (p) { return p.value.toFixed(1) + '%'; } }
      }]
    });

    draw('chart-forecast', {
      animation: false,
      grid: { left: 54, right: 24, top: 34, bottom: 24 },
      legend: { top: 0, right: 0, itemWidth: 8, itemHeight: 8, textStyle: { color: C.sub, fontSize: 10 } },
      tooltip: tooltipBase({
        formatter: function (p) {
          var pred = p[0] ? p[0].value : null, act = p[1] ? p[1].value : null;
          var out = p[0].axisValue + '<br/>' + p.map(function (i) { return i.marker + i.seriesName + '：' + i.value + ' 万台'; }).join('<br/>');
          if (act !== null && pred) { out += '<br/>偏差（实际/预测）：' + ((act - pred) / pred * 100).toFixed(1) + '%'; }
          return out;
        }
      }),
      xAxis: { type: 'category', data: ['全球 · 2025', '中国 · 2025', '中国 · 修正口径'], axisLabel: { color: C.sub, fontSize: 10 }, axisLine: { lineStyle: { color: C.line } }, axisTick: { show: false } },
      yAxis: { type: 'value', name: '万台', max: 1700, nameTextStyle: { color: C.sub, fontSize: 9 }, axisLabel: axisLabel(), splitLine: splitLine(), axisLine: { show: false }, axisTick: { show: false } },
      series: [
        { name: '期初预测', type: 'bar', barWidth: '28%', data: [1451.8, 290.7, 284.6], itemStyle: { color: C.pal[6], borderRadius: [3, 3, 0, 0] }, label: { show: true, position: 'top', color: C.sub, fontSize: 9.5 } },
        { name: '实际', type: 'bar', barWidth: '28%', data: [1477.3, 246.0, 246.0], itemStyle: { color: C.acc, borderRadius: [3, 3, 0, 0] }, label: { show: true, position: 'top', color: C.sub, fontSize: 9.5 } }
      ]
    });
  }

  /* ==================== 2. 竞品分析 ==================== */
  var comp = {
    single: {
      name: '单绿无摄像头', cat: '信息提示 · 3 款',
      models: [
        { n: '雷鸟 iO', b: '雷鸟创新', img: 'assets/prod-rayneo-io.jpg', st: '在售', sc: 'green', d: '2026-08-21',
          pos: '全能型 · 全天记忆 + 信息提示', w: '34 g', disp: '双目单绿 MicroLED', wg: '蓝湖衍射光波导', res: '待核实（官方未公布）',
          fov: '23.5°', lum: '1800 nit（国行）', bat: '典型 48h / 连续翻译 6.2h', ip: 'IP54', price: '2499 元（首发 2349）', lnum: 1800, r: [4, 5, 5, 5, 5] },
        { n: 'Even Realities G2', b: 'Even Realities', img: 'assets/prod-even-g2.jpg', st: '在售', sc: 'green', d: '2025-11-12',
          pos: 'AI 助手型 · 对话与日常信息', w: '36 g', disp: '双目绿色 MicroLED', wg: '光波导（未标衍射类型）', res: '640×350',
          fov: '27.5°', lum: '1200 nit', bat: '常规 2 天 / 充电盒补 7 次', ip: 'IP65', price: '599 美元起', lnum: 1200, r: [4, 5, 4, 4, 4] },
        { n: 'Halliday G2', b: 'Halliday', img: 'assets/prod-halliday-g2.jpg', st: '在售', sc: 'green', d: '2026-07-21',
          pos: '生产工具型 · 会议与知识管理', w: '49 g', disp: '双目绿色 MicroLED', wg: '光波导（双光机）', res: '600×300 / 眼',
          fov: '25.2°', lum: '1600 nit（峰值）', bat: '常规使用 12h · 磁吸充电', ip: 'IP54', price: '599 美元（冬季 399）', lnum: 1600, r: [4, 3, 4, 4, 3] }
      ],
      dims: ['显示能力', '佩戴体验', '交互体验', 'AI 能力', '产品成熟度'],
      pains: [
        '光波导批量良率偏低，合色与合目装调依赖自研设备；雷鸟「光环 2 号」合色精度 99.7%，头部品牌正把装调内化',
        '电商渠道退货率 30%–70%，度数范围与佩戴舒适度依赖线下验配，线上占比高造成退换压力',
        '亮度、透光率、FOV、重量与续航相互约束：iO 取 1800 nit / 48h 但 OC 区 93%、23.5°；G2 取 27.5° / IP65 但 1200 nit',
        '软件生态与语言门槛影响留存：Halliday 系统与 App 仅英文，会议核心功能按会员额度计费'
      ],
      news: [
        '2026-12-11 · 雷鸟发布第四代彩色光学系统（萤火光引擎 2.0 0.15cm³、蓝湖 DUV 波导）与约 45g 全彩 iO+',
        '2026-12-08 · 雷鸟完成 C 轮融资，估值 10 亿美元；Omdia 口径截至 2026Q3 累计出货破 100 万台',
        '2026Q1 · Even Realities 以 9% 份额位列全球光波导 AR 第三（Rokid 41%、Meta 38%）',
        '2026-08-21 · 雷鸟 iO 发布，8-27 首销包揽京东 / 天猫 / 抖音品类销量第一'
      ]
    },
    color: {
      name: '全彩光波导', cat: '双目 / 单目全彩 · 5 款',
      models: [
        { n: '雷鸟 X3 Pro', b: '雷鸟创新', img: 'assets/prod-rayneo-x3pro.jpg', st: '已上市', sc: 'green', d: '2025-06-15',
          pos: '全能型 · 翻译 / 导航 / 纪要 / 第一视角拍摄', w: '76±1 g', disp: '双目全彩 MicroLED + 单层刻蚀衍射波导', wg: '0.36 cc 光引擎', res: '640×480',
          fov: '30°', lum: '平均 3500 / 峰值 6000 nit', bat: '245 mAh · 中度 3–5h', ip: 'IP52', price: '8999 元起', lnum: 6000, r: [5, 3, 4, 5, 5] },
        { n: 'INMO Air3', b: 'INMO', img: 'assets/prod-inmo-air3.jpg', st: '已上市', sc: 'green', d: '2025 Q1',
          pos: '生产力型 · 150 英寸巨幕 / 独立 Android', w: '约 135 g', disp: '双目全彩 Micro-OLED + 一维扩瞳阵列波导', wg: '0.44 英寸 Micro-OLED', res: '1920×1080（62 PPD）',
          fov: '36°', lum: '600 nit', bat: '660 mAh · 中度 3–4h', ip: '未公布', price: '4999 元（首发 4299）', lnum: 600, r: [4, 2, 4, 3, 4] },
        { n: 'Meta Ray-Ban Display', b: 'Meta', img: 'assets/prod-meta-display.jpg', st: '已上市', sc: 'green', d: '2025-09-30',
          pos: 'AI 助手型 · 消息 / 字幕 / 步行导航 / 肌电腕带', w: '69 g（另 89 g 口径）', disp: '单目全彩 LCoS + 几何/阵列波导', wg: '定制阵列波导', res: '600×600（42 PPD）',
          fov: '20°', lum: '峰值 5000 nit', bat: '960 mWh · 混合最长 6h', ip: 'IPX4', price: '799 美元', lnum: 5000, r: [4, 4, 5, 4, 5] },
        { n: '雷鸟 iO+', b: '雷鸟创新', img: 'assets/prod-rayneo-ioplus.jpg', st: '发布未上市', sc: 'orange', d: '2027 春季',
          pos: '双目异显 3D · 2 米等效 32 英寸', w: '约 45 g', disp: '双目异显全彩 MicroLED + DUV TiO₂ 波导', wg: '0.15 cm³', res: '未公布',
          fov: '未公布', lum: '峰值 2200 nit', bat: '未公布', ip: '未公布', price: '未公布', lnum: 2200, r: [4, 5, 2, 3, 1] },
        { n: 'Rokid Color', b: 'Rokid', img: 'assets/prod-rokid-color.jpg', st: '发布未上市', sc: 'orange', d: '2027-04 发货',
          pos: 'AI 助手型 · 89 语翻译 / 导航 / 提词 / 戒指手势', w: '55 g（不含鼻托）', disp: '双目全彩 MicroLED + SRG 衍射波导', wg: '0.16 cc 单光机一拖二', res: '500×380（480×300 未定稿）',
          fov: '25°', lum: '最大 1000 nit（约 1500 未定稿）', bat: '263 mAh · 官方称「数小时」', ip: 'IPX4', price: '4999 元起', lnum: 1000, r: [3, 5, 5, 4, 2] }
      ],
      dims: ['显示能力', '佩戴体验', '交互体验', 'AI 能力', '产品成熟度'],
      pains: [
        '续航与热是主要约束：245–263 mAh 镜腿电池在连续显示、翻译或拍摄下仅 1–4h；Air3 因左镜腿过热在中/美/加召回 4701+1643+120 副',
        '镜腿同时容纳电池、主控与光机驱动，45–55 g 机身需双芯片 + RTOS 常驻与降额策略，热仿真须覆盖第三方异常功耗',
        '全彩光机已从 0.36 cc 缩到 0.15–0.16 cc，双目全彩整机目标由 69–76 g 压到 45–55 g，重量口径须写明是否含鼻托与镜片',
        '路线分化：衍射波导 + RGB MicroLED 成为全彩主流；单目 LCoS + 阵列波导以 20° FOV 换 69 g 与 5000 nit'
      ],
      news: [
        '2026-10-27 · 雷鸟官宣第四代双目全彩 AI 眼镜；Rokid Color 同日发布 4999 元起，2027-04 起发货',
        '2025-09-30 · Meta Ray-Ban Display 美国开售 799 美元含 Neural Band；2026 年初因需求与库存暂缓国际扩张',
        '2026-09-01 · INMO Air3 因左镜腿过热召回，处理方式为 OTA 升级至 V3.18.109',
        '2026-12-23 · Rokid 公布 CES 2027 全球亮相与 Kickstarter 计划，国际版规格与价格未定'
      ]
    },
    bb: {
      name: '观影 BB 方案', cat: 'Birdbath 分体观影 · 4 款',
      models: [
        { n: 'CL200', b: '芯视佳（内部方案）', img: '', st: 'EVT 阶段', sc: 'gray', d: '内部立项',
          pos: '无线 WiFi 投屏 · 双目全彩 1080P · 120 寸巨幕', w: '95 g（含耳机，开模后）', disp: 'BirdBath + 0.49" 硅基 OLED', wg: '双目全彩 1920×1080', res: '1920×1080（双目）',
          fov: '43°（120 寸@5m，PPD 55）', lum: '1800 nit', bat: '1040 mAh · 2.5h · 充电 1.2h', ip: '未公布', price: '1500/3k 起订', lnum: 1800, r: [4, 5, 3, 3, 3] },
        { n: '雷鸟 Air 4 Pro', b: '雷鸟创新', img: 'assets/prod-rayneo-air4pro.jpg', st: '在售', sc: 'green', d: '在售',
          pos: '直接竞品 · 观影 / 游戏', w: '76 g', disp: '0.6" SeeYa Micro-OLED', wg: 'Birdbath', res: '1920×1080（2D）',
          fov: '46°', lum: '1200 nits', bat: '无内置电池 · 外接供电', ip: '未公布', price: '1699 元（首发）', lnum: 1200, r: [5, 4, 3, 4, 5] },
        { n: 'Rokid Max 2', b: 'Rokid', img: 'assets/prod-rokid-max2.jpg', st: '在售', sc: 'green', d: '在售',
          pos: '直接竞品 · 观影 / 游戏', w: '75 g', disp: 'Sony Micro-OLED 0.68"', wg: 'Birdbath', res: '双眼 1920×1080（FHD）',
          fov: '50°', lum: '600 nits', bat: '无内置电池 · USB-C 供电', ip: '未公布', price: '429 美元（早期口径）', lnum: 600, r: [4, 2, 4, 4, 4] },
        { n: '魅族 StarV View', b: '魅族', img: 'assets/prod-meizu-starv.jpg', st: '在售', sc: 'green', d: '在售',
          pos: '直接竞品 · 观影 / 游戏', w: '74 g', disp: 'Sony OLED（单目）', wg: 'Birdbath', res: '单目 1920×1080',
          fov: '43.5°（PPD 51）', lum: '700 nits（10 档）', bat: '待核实', ip: '未公布', price: '999 元（现价）', lnum: 700, r: [3, 3, 4, 4, 4] }
      ],
      dims: ['显示与光学', '亮度与户外', '佩戴与屈光', '音频与交互', '连接与生态'],
      pains: [
        '雷鸟 Air 4 Pro：边缘发虚、鼻压、镜腿发热；低音偏弱，部分 Pixel 不兼容；无自带屈光，需另购处方夹片',
        'Rokid Max 2：600 nits 户外强光吃力；扬声器单薄漏音；3DoF 空间多屏需另购 Station 2，成本上移',
        '魅族 StarV View：无音量键、Switch 需转接；仅支持 0–600° 近视，不支持远视 / 散光；鸿蒙通话兼容待优化',
        'CL200（内部）：95 g 含耳机且为开模后状态，与竞品标称口径不可直接比；功能迭代与重量控制需同步验证'
      ],
      news: [
        'CL200 处于 EVT 阶段，WiFi 投屏 + 内置 1040 mAh 电池，1500/3k 起订（内部资料）',
        '雷鸟 Air 4 Pro 1699 元首发，B&O 四扬声器、镜腿 9 档 / 鼻托 3 档调节',
        'Rokid Max 2 早期官方零售价 429 美元，全球官网常规 630 美元，促销波动明显',
        '魅族 StarV View 官网商城现价 999 元，首发 2399 元，价格带整体下探'
      ]
    }
  };

  var compRows = [
    ['上市状态', 'st'], ['定位', 'pos'], ['整机重量', 'w'], ['显示方案', 'disp'],
    ['光机 / 波导', 'wg'], ['分辨率', 'res'], ['视场角', 'fov'], ['入眼亮度', 'lum'],
    ['续航', 'bat'], ['防护等级', 'ip'], ['参考价格', 'price']
  ];

  function renderCompProducts(key) {
    var d = comp[key];
    var box = document.getElementById('prod-grid');
    if (!box) return;
    box.innerHTML = d.models.map(function (m) {
      var img = m.img
        ? '<img src="' + m.img + '" alt="' + m.n + '">'
        : '<div class="noimg">内部方案<br>无公开实拍图</div>';
      return '<article class="prod-card">' +
        '<div class="prod-img">' + img + '</div>' +
        '<div class="prod-body">' +
          '<div class="prod-top"><span class="prod-name">' + m.n + '</span>' +
            '<span class="tag ' + (m.sc === 'gray' ? 'gray' : m.sc) + '">' + m.st + '</span></div>' +
          '<div class="prod-brand">' + m.b + ' · ' + m.d + '</div>' +
          '<div class="prod-pos">' + m.pos + '</div>' +
          '<div class="prod-specs">' +
            '<div>重量 <b>' + m.w + '</b></div>' +
            '<div>视场角 <b>' + m.fov + '</b></div>' +
            '<div>亮度 <b>' + m.lum + '</b></div>' +
            '<div>价格 <b>' + m.price + '</b></div>' +
          '</div>' +
        '</div></article>';
    }).join('');
  }

  function renderCompTable(key) {
    var d = comp[key];
    var box = document.getElementById('comp-table');
    if (!box) return;
    var head = '<tr><th style="width:96px">参数项</th>' + d.models.map(function (m) { return '<th>' + m.n + '</th>'; }).join('') + '</tr>';
    var body = compRows.map(function (row) {
      var cells = d.models.map(function (m) { return '<td>' + (m[row[1]] || '—') + '</td>'; }).join('');
      return '<tr><td class="rowhead">' + row[0] + '</td>' + cells + '</tr>';
    }).join('');
    box.innerHTML = '<thead>' + head + '</thead><tbody>' + body + '</tbody>';
  }

  function numOf(s) {
    var m = String(s == null ? '' : s).match(/\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : null;
  }

  function renderCompCharts(key) {
    var d = comp[key];
    var names = d.models.map(function (m) { return m.n; });
    var ws = d.models.map(function (m) { return numOf(m.w); });
    var ls = d.models.map(function (m) { return m.lnum; });
    var maxW = Math.ceil(Math.max.apply(null, ws) * 1.4 / 50) * 50;
    var maxL = Math.ceil(Math.max.apply(null, ls) * 1.35 / 1000) * 1000;
    draw('chart-weight', {
      animation: false,
      grid: { left: 46, right: 52, top: 34, bottom: 26 },
      legend: { top: 0, right: 0, itemWidth: 8, itemHeight: 8, textStyle: { color: C.sub, fontSize: 10 } },
      tooltip: tooltipBase({
        formatter: function (p) {
          return p[0].axisValue + '<br/>' + p.map(function (i) {
            return i.marker + i.seriesName + '：' + i.value + (i.seriesName === '入眼亮度' ? ' nit' : ' g');
          }).join('<br/>');
        }
      }),
      xAxis: {
        type: 'category', data: names, barWidth: '38%',
        axisLabel: { color: C.sub, fontSize: 10, interval: 0, width: 76, overflow: 'break' },
        axisLine: { lineStyle: { color: C.line } }, axisTick: { show: false }
      },
      yAxis: [
        { type: 'value', max: maxW, axisLabel: axisLabel(), splitLine: splitLine(), axisLine: { show: false }, axisTick: { show: false } },
        { type: 'value', max: maxL, axisLabel: axisLabel(), splitLine: { show: false }, axisLine: { show: false }, axisTick: { show: false } }
      ],
      series: [
        { name: '整机重量', type: 'bar', z: 3, data: ws, itemStyle: { color: C.acc, borderRadius: [3, 3, 0, 0] }, label: { show: true, position: 'insideTop', distance: 5, color: '#fff', fontSize: 9.5, fontWeight: 600, formatter: '{c}g' } },
        { name: '入眼亮度', z: 2, type: 'line', yAxisIndex: 1, symbol: 'circle', symbolSize: 6, data: ls, lineStyle: { width: 2, color: C.pal[3] }, itemStyle: { color: C.pal[3] },
          label: { show: true, position: 'top', distance: 5, color: C.pal[3], fontSize: 9, fontWeight: 600, textBorderColor: C.card, textBorderWidth: 2, formatter: '{c}' } }
      ]
    });

    draw('chart-radar-c', {
      animation: false,
      legend: { bottom: 0, itemWidth: 8, itemHeight: 8, textStyle: { color: C.sub, fontSize: 10 } },
      tooltip: { trigger: 'item', appendToBody: true, backgroundColor: C.card, borderColor: C.line, textStyle: { color: C.text, fontSize: 11 } },
      radar: {
        center: ['50%', '46%'], radius: '62%', splitNumber: 5,
        indicator: d.dims.map(function (x) { return { name: x, max: 5 }; }),
        axisName: { color: C.sub, fontSize: 10 },
        splitLine: { lineStyle: { color: C.line } },
        splitArea: { areaStyle: { color: ['transparent', 'transparent'] } },
        axisLine: { lineStyle: { color: C.line } }
      },
      series: [{
        type: 'radar', symbolSize: 3.5, lineStyle: { width: 2 },
        data: d.models.map(function (m, i) {
          return { name: m.n, value: m.r, itemStyle: { color: C.pal[i % C.pal.length] }, areaStyle: { opacity: .05 } };
        })
      }]
    });
  }

  function renderComp(key) {
    key = key || 'single';
    renderCompProducts(key);
    renderCompTable(key);
    renderCompCharts(key);
    var note = document.getElementById('comp-note');
    if (note) {
      var ms = comp[key].models, on = 0;
      for (var mi = 0; mi < ms.length; mi++) { if (ms[mi].st === '在售' || ms[mi].st === '已上市') { on++; } }
      var parts = ['共 ' + ms.length + ' 款', on + ' 在售'];
      if (ms.length - on > 0) { parts.push((ms.length - on) + ' 未上市 / 内部'); }
      note.textContent = parts.join(' · ');
    }
    var pains = document.getElementById('comp-pains');
    var news = document.getElementById('comp-news');
    if (pains) { pains.innerHTML = comp[key].pains.map(function (x) { return '<li>' + x + '</li>'; }).join(''); }
    if (news) {
      news.innerHTML = comp[key].news.map(function (x) {
        var m = x.match(/^(\d{4}(?:[.\-]\d{1,2}){0,2}|\d{4}Q\d)\s·\s([\s\S]+)$/);
        if (m) { return '<li class="news-li"><span class="news-d">' + m[1] + '</span><span class="news-t">' + m[2] + '</span></li>'; }
        return '<li class="news-li"><span class="news-t">' + x + '</span></li>';
      }).join('');
    }
    Array.prototype.forEach.call(document.querySelectorAll('#cat-tabs button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-cat') === key);
    });
  }

  /* ==================== 3. 技术路线：光学 × 显示 组合 ==================== */
  function renderRoutes() {
    /* 光学阵营份额：波导类为 Counterpoint 发布值；视频类＝100−波导类 */
    var optCats = ['2024H2', '2025H1', '2025H2'];
    var wgShare = [13, 19, 38];
    var vidShare = [87, 81, 62];

    draw('chart-opt-share', {
      animation: false,
      grid: { left: 40, right: 16, top: 30, bottom: 34 },
      legend: { bottom: 0, itemWidth: 9, itemHeight: 9, textStyle: { color: C.sub, fontSize: 10 } },
      tooltip: tooltipBase({
        formatter: function (p) {
          return p[0].axisValue + '<br/>' + p.map(function (i) {
            return i.marker + i.seriesName + '：' + i.value + '%';
          }).join('<br/>');
        }
      }),
      xAxis: { type: 'category', data: optCats, axisLabel: axisLabel(), axisLine: { lineStyle: { color: C.line } }, axisTick: { show: false } },
      yAxis: { type: 'value', max: 100, axisLabel: { color: C.sub, fontSize: 10, formatter: '{value}%' }, splitLine: splitLine(), axisLine: { show: false }, axisTick: { show: false } },
      series: [
        {
          name: '波导 ＋ MicroLED / LCoS（信息提示）', type: 'bar', stack: 'all', barWidth: '38%',
          data: wgShare, itemStyle: { color: C.acc },
          label: { show: true, position: 'inside', color: '#fff', fontSize: 11, fontWeight: 700, formatter: '{c}%' }
        },
        {
          name: 'Birdbath ＋ 硅基 OLED（观影）', type: 'bar', stack: 'all',
          data: vidShare, itemStyle: { color: C.vid, borderRadius: [3, 3, 0, 0] },
          label: { show: true, position: 'inside', color: C.vidLabel, fontSize: 10.5, formatter: '{c}%' }
        }
      ]
    });

    /* 微显示渗透：Counterpoint 季度口径 */
    var micCats = ['2024Q3', '2025Q2', '2025Q3'];
    draw('chart-mic-share', {
      animation: false,
      grid: { left: 40, right: 16, top: 30, bottom: 34 },
      legend: { bottom: 0, itemWidth: 9, itemHeight: 9, textStyle: { color: C.sub, fontSize: 10 } },
      tooltip: tooltipBase({
        formatter: function (p) {
          var out = p[0].axisValue;
          p.forEach(function (i) {
            if (i.value !== null && i.value !== undefined && i.value !== 0) { out += '<br/>' + i.marker + i.seriesName + '：' + i.value + '%'; }
          });
          return out;
        }
      }),
      xAxis: { type: 'category', data: micCats, axisLabel: axisLabel(), axisLine: { lineStyle: { color: C.line } }, axisTick: { show: false } },
      yAxis: { type: 'value', max: 30, axisLabel: { color: C.sub, fontSize: 10, formatter: '{value}%' }, splitLine: splitLine(), axisLine: { show: false }, axisTick: { show: false } },
      series: [
        {
          name: 'MicroLED 光机', type: 'bar', barWidth: '34%', barGap: '96%',
          data: [6, 17, 25], itemStyle: { color: C.acc, borderRadius: [3, 3, 0, 0] },
          label: { show: true, position: 'top', color: C.text, fontSize: 10.5, fontWeight: 600, formatter: '{c}%' }
        },
        {
          name: 'LCoS 光机', type: 'bar', barWidth: '34%',
          data: [null, null, 2], itemStyle: { color: C.warn, borderRadius: [3, 3, 0, 0] },
          label: { show: true, position: 'top', color: C.sub, fontSize: 10.5, formatter: '{c}%' }
        }
      ]
    });

    /* 微显示渗透率展望：TrendForce 口径（2025 与 2030 两端，不插值） */
    draw('chart-tf-share', {
      animation: false,
      grid: { left: 44, right: 24, top: 34, bottom: 34 },
      legend: { bottom: 0, itemWidth: 9, itemHeight: 9, textStyle: { color: C.sub, fontSize: 10 } },
      tooltip: tooltipBase({
        formatter: function (p) {
          var out = p[0].axisValue;
          p.forEach(function (i) {
            if (i.value !== null && i.value !== undefined && i.value !== 0) { out += '<br/>' + i.marker + i.seriesName + '：' + i.value + '%'; }
          });
          return out;
        }
      }),
      xAxis: { type: 'category', data: ['2025（实际）', '2030F（预测）'], axisLabel: axisLabel(), axisLine: { lineStyle: { color: C.line } }, axisTick: { show: false } },
      yAxis: { type: 'value', max: 70, axisLabel: { color: C.sub, fontSize: 10, formatter: '{value}%' }, splitLine: splitLine(), axisLine: { show: false }, axisTick: { show: false } },
      series: [
        {
          name: 'LEDoS', type: 'bar', barWidth: '22%', barGap: '26%',
          data: [37, 65], itemStyle: { color: C.acc, borderRadius: [3, 3, 0, 0] },
          label: { show: true, position: 'top', color: C.text, fontSize: 11, fontWeight: 700, formatter: '{c}%' }
        },
        {
          name: 'LCoS', type: 'bar', barWidth: '22%',
          data: [7, 11], itemStyle: { color: C.warn, borderRadius: [3, 3, 0, 0] },
          label: { show: true, position: 'top', color: C.text, fontSize: 11, formatter: '{c}%' }
        },
        {
          name: 'OLEDoS', type: 'bar', barWidth: '22%',
          data: [53, null], itemStyle: { color: C.vid, borderRadius: [3, 3, 0, 0] },
          label: { show: true, position: 'top', color: C.vidLabel, fontSize: 11, formatter: '{c}%' }
        }
      ]
    });
  }

  /* ==================== 4. 应用场景 ==================== */
  var scenes = [
    { k: 'ind', end: 'B端', n: '工业与能源', f: '高频', m: '规模商用', n2: 8,
      cli: '制造、电力、石化、矿业、油气、汽车（财富 100 强中 41 家在用 RealWear）',
      form: '单目辅助现实头戴，语音操控，可换电', lum: '1000–1600 nits', fov: '24–40°', bat: '6–8h（可换电）',
      cost: '约 1.8 万–3.5 万元/台', buy: '整机买断为主，部分订阅（Arc 3 约 140 美元/月起）',
      cust: '伊利（50 工厂）、福特、霍尼韦尔、杜克能源、国家电网、宁德核电、西门子、壳牌',
      prods: ['RealWear Navigator 520', 'Vuzix M4000', 'Rokid X-Craft'],
      funcs: ['分步装配指导', '缺陷自动检测', '远程标注协作', '防爆本安版本'],
      gate: '工业级防护 + 全天续航 + 高噪语音识别，需对接远程协助软件与工作流',
      cert: 'IP66、MIL-STD-810H；防爆场景 ATEX Zone1 / CSA C1D1 本安认证',
      comp: 'Vuzix、RealWear、Epson、Rokid、INMO、Moziware；CR5 约 68%',
      subs: '远程专家指导 · 设备巡检 · SOP 作业 · 技能培训 · 质检 · 能源巡检 · 安全监控 · 数字孪生' },
    { k: 'med', end: 'B端', n: '医疗与健康', f: '高频', m: '商业化初期', n2: 8,
      cli: '医院、诊所、医疗器械厂商、医学院',
      form: '单目 / 双目光波导，可透视，支持常规消毒', lum: '600–700 nits', fov: '22–57°', bat: '4–8h（可换电）',
      cost: '企业级约 1.1 万–2 万元/台；手术导航系统另行计价', buy: '项目制采购 + 试点；远程会诊按年服务',
      cust: '上海市第一人民医院、长征医院、301 医院（Holonavi S 多中心临床）；复旦大学附属中山医院',
      prods: ['RealWear Arc 3', 'XREAL One Pro', 'Rokid Glass 2'],
      funcs: ['病历与影像调阅', '手术示教直播', '远程会诊', '低视力辅助'],
      gate: '医疗器械注册路径、临床配准精度、无菌与消毒兼容',
      cert: 'NMPA 三类医疗器械证（Holonavi S、JediVision 已获批）、美国 FDA、HIPAA',
      comp: 'Vuzix、RealWear、霖晏医疗、复拓知达（复星）',
      subs: '手术导航 · 远程会诊 · 临床培训 · 床旁查房 · 影像查看 · 康复训练 · 药品核对 · 护理辅助' },
    { k: 'log', end: 'B端', n: '物流与交通', f: '高频', m: '规模商用', n2: 7,
      cli: '电商、快递、仓储、制造企业物流部门',
      form: '单目免提，扫描 + 彩色显示，语音控制', lum: '1000–1600 nits', fov: '24–30°', bat: '6–12h（可换电）',
      cost: '约 3500 元–2.2 万元/台', buy: '整机买断 / 租赁，按工位订阅，与 WMS 耦合',
      cust: '亚马逊、京东物流、台达、航盛（三地工厂）',
      prods: ['Vuzix M4000', 'Vuzix Z100', 'RealWear Navigator 520'],
      funcs: ['扫码拣选', '库位导航', '语音播报', 'WMS 系统对接'],
      gate: '与 WMS 系统对接、扫码精度、冷库低温续航与镜片起雾',
      cert: '工业级 IP 防护、EMC 安全认证',
      comp: 'Vuzix（LX1 仓储专用）、RealWear、Epson',
      subs: '仓储拣选 · 库存盘点 · 分拣装卸 · 末端导航 · 辅助驾驶 · 车辆检修 · 运输调度' },
    { k: 'con', end: 'B端', n: '建筑与工程', f: '中频', m: '商业化初期', n2: 6,
      cli: '建筑承包商、工程咨询、地产开发商',
      form: '单目 / 双目光波导，户外高亮显示', lum: '1000–1600 nits', fov: '24–28°', bat: '6–8h（可换电）',
      cost: '企业级约 1.1 万–2.2 万元/台', buy: '项目制采购 / 租赁',
      cust: '日本理光、CH Four 沼气、富士达电梯',
      prods: ['RealWear Navigator 520', 'Vuzix M4000'],
      funcs: ['现场巡检记录', 'BIM 模型叠加', '安全合规检查', '进度拍照留存'],
      gate: '户外强光可视性、测量精度、BIM 系统对接',
      cert: 'IP 防护、跌落测试认证',
      comp: 'Vuzix、RealWear、Epson',
      subs: '施工巡检 · BIM 对照 · 安全监管 · 测量放线 · 进度质量 · 远程验收' },
    { k: 'sec', end: 'B端', n: '公共安全与应急', f: '中频', m: '导入试点', n2: 7,
      cli: '公安、消防、应急管理、交通执法',
      form: '单目头戴，可加配热成像模块（FLIR）', lum: '1000–1600 nits', fov: '24–28°', bat: '6–8h（可换电）',
      cost: '约 1.8 万–4.5 万元/台（含热成像 Z1 约 6250 美元）', buy: '政府采购 / 公开招标',
      cust: '临沧市公安局（45 副 + 20 套头盔，165.96 万元）、黄埔海关（Rokid Glass 20 台）',
      prods: ['RealWear Navigator 520', 'Vuzix M4000'],
      funcs: ['执法音视频记录', '身份识别比对', '应急指挥调度', '热成像叠加'],
      gate: '热成像与防护认证、隐私与采集合规',
      cert: 'ATEX 防爆、本安认证、执法记录相关标准、隐私合规',
      comp: 'RealWear（Navigator Z1）、Vuzix、Epson',
      subs: '执法记录 · 身份比对 · 应急调度 · 消防救援 · 巡逻安防 · 交通执法 · 灾害处置' },
    { k: 'edu', end: 'B端', n: '教育、科研与文化', f: '中频', m: '商业化初期', n2: 6,
      cli: '职业院校、高校、博物馆、研学机构',
      form: '双目视频 AR / 光波导，轻量化', lum: '700–3500 nits', fov: '27.5–57°', bat: '1.5–3h（观影类）',
      cost: '约 3000–1 万元/台', buy: '学校集中采购 / 租赁',
      cust: '职校实训、文博导览（试点为主）',
      prods: ['XREAL One Pro', '雷鸟 X3 Pro', 'Even Realities G2'],
      funcs: ['实训步骤跟练', '远程听课', '知识卡片叠加', '操作评分'],
      gate: '单价敏感、卫生与佩戴舒适度优先',
      cert: '3C、护眼相关标准',
      comp: 'XREAL、雷鸟、Rokid、Even Realities',
      subs: '职教实训 · 文博导览 · AR 课堂 · 科研辅助 · 研学旅行 · 特殊教育' },
    { k: 'biz', end: 'B端', n: '商业服务与企业协作', f: '低频', m: '商业化初期', n2: 6,
      cli: '企业 IT、零售、会展、客服中心',
      form: '带显示 AI 眼镜，轻量化（36–69g）', lum: '1200–5000 nits', fov: '20–30°', bat: '6h（Meta Display）',
      cost: '约 3000–6000 元/台（Meta Display 799 美元）', buy: '企业采购 / 订阅',
      cust: '会议字幕、演讲提词场景试点',
      prods: ['Meta Ray-Ban Display', 'Rokid Glasses', 'Even Realities G2'],
      funcs: ['会议实时字幕', '演讲提词', '日程与消息提醒', '远程标注协作'],
      gate: '需连续佩戴 6–8 小时，手机 / 电脑替代品强',
      cert: '3C、数据合规',
      comp: 'Meta Ray-Ban Display、Rokid、Even Realities',
      subs: '远程协作 · 零售导购 · 门店巡检 · 展会导览 · 商务翻译 · 远程客服' },
    { k: 'agr', end: 'B端', n: '农业与自然资源', f: '低频', m: '导入试点', n2: 7,
      cli: '农业企业、林业、自然资源部门',
      form: '单目户外高亮头戴', lum: '1000–1600 nits', fov: '24–28°', bat: '6–8h（可换电）',
      cost: '约 1.1 万–2.2 万元/台', buy: '项目试点采购',
      cust: '林业巡查、精准农业试点',
      prods: ['Vuzix M4000', 'RealWear Navigator 520'],
      funcs: ['作物长势识别', '病虫害识别', '农机导航叠加', '巡护记录'],
      gate: '户外强光、长续航，需农业服务与数据平台配套',
      cert: 'IP 防护等级',
      comp: 'Vuzix、RealWear',
      subs: '精准农业 · 林业巡查 · 畜牧管理 · 病虫害识别 · 农机导航 · 资源调查 · 环境监测' },
    { k: 'aud', end: 'C端', n: '音频与通讯', f: '高频', m: '规模商用', n2: 6,
      cli: '大众消费者、通勤人群', form: '无显示开放式音频眼镜', lum: '无显示', fov: '—', bat: '8–8.6h',
      cost: '约 500–2000 元（华为智能眼镜 2、小米 AI 眼镜）', buy: '零售买断',
      cust: '华为、小米、Meta、OHO Sunshine',
      prods: ['华为智能眼镜 2', '小米 AI 眼镜', 'Ray-Ban Meta (Gen 3)'],
      funcs: ['开放式音频', '通话降噪', '语音助手', '多设备连接'],
      gate: '音质、拾音降噪与佩戴舒适度',
      cert: '3C、蓝牙 SRRC',
      comp: 'Meta（全球整体 H2 2025 份额 82%）、小米、华为；音频眼镜线上中高端华为 46.6%、小米 17%',
      subs: '音乐播放 · 电话通话 · 语音消息 · 语音助手 · 播客有声书 · 开放式聆听' },
    { k: 'cam', end: 'C端', n: '拍摄与社交', f: '高频', m: '规模商用', n2: 5,
      cli: '年轻消费者、Vlog 创作者', form: '无显示 + 摄像头（第一视角 POV）', lum: '无显示', fov: '—', bat: '8–9h',
      cost: '约 1000–3000 元（雷鸟 V3 1799、小米 AI 眼镜 1999）', buy: '零售买断',
      cust: 'Meta、小米、雷鸟、Rokid',
      prods: ['Ray-Ban Meta (Gen 3)', '小米 AI 眼镜', 'Rokid Glasses'],
      funcs: ['POV 拍照', '视频录制', '直播推流', '社交平台分享'],
      gate: '影像质量、AI 体验、隐私合规（拍摄提示）',
      cert: '3C、隐私合规（EDPB 拍摄指示要求）',
      comp: 'Meta、小米、雷鸟、Rokid；拍摄眼镜小米第一、雷鸟第二，合计超八成',
      subs: '第一视角拍照 · 视频录制 · 直播推流 · 社交分享 · 短视频创作' },
    { k: 'ai', end: 'C端', n: '日常生活与 AI 助手', f: '高频', m: '商业化初期', n2: 7,
      cli: '大众消费者', form: '带显示 / 无显示 AI 眼镜，语音 + 视觉交互', lum: '1500–5000 nits', fov: '20–30°', bat: '6–9h',
      cost: '约 1800–4000 元（小米 1999、Rokid 3299、夸克 S1 3999）', buy: '零售买断',
      cust: 'Meta、Rokid、夸克、小米、百度',
      prods: ['Meta Ray-Ban Display', 'Rokid Glasses', '夸克 AI 眼镜 S1'],
      funcs: ['AI 问答', '实时翻译', '日程提醒', '导航提示'],
      gate: 'AI 模型能力、生态完善度、续航',
      cert: '3C、生成式 AI 服务备案',
      comp: 'Meta 主导（全球 85.2%）；小米全球第二（Counterpoint）/ 中国第一（31.9%）；夸克、百度入局',
      subs: 'AI 问答 · 实时翻译 · 日程提醒 · 信息查询 · 导航提示 · 备忘记事 · 物品查找' },
    { k: 'ent', end: 'C端', n: '影音娱乐与空间体验', f: '中频', m: '商业化初期', n2: 5,
      cli: '影音爱好者、移动办公人群', form: '分体式视频 AR（Birdbath / 光波导）', lum: '700–3500 nits', fov: '30–57°', bat: '1.5h / 接手机供电',
      cost: '约 1800–9000 元（XREAL One Pro 4299、雷鸟 X3 Pro 8999）', buy: '零售买断 / 租赁',
      cust: 'XREAL、雷鸟、VITURE、Rokid',
      prods: ['XREAL One Pro', '雷鸟 X3 Pro', 'VITURE Luma Ultra'],
      funcs: ['随身巨幕观影', '空间视频', '多屏办公', 'AR 互动'],
      gate: '显示效果、重量与续航平衡',
      cert: '3C、护眼相关标准',
      comp: '视频 AR CR3 = 96%（雷鸟 42%、XREAL 28%、VITURE）',
      subs: '虚拟大屏观影 · 游戏 · AR 互动 · 空间视频 · 多屏办公' },
    { k: 'spt', end: 'C端', n: '运动与户外', f: '中频', m: '导入试点', n2: 5,
      cli: '运动爱好者、户外人群', form: '运动 AI 眼镜（开放式音频 + 第一视角拍摄）', lum: '无显示', fov: '—', bat: '8–9h',
      cost: '约 2000–4000 元（Oakley Meta Vanguard 约 499 美元）', buy: '零售买断',
      cust: 'Meta Oakley、小米、雷鸟',
      prods: ['Oakley Meta Vanguard', '小米 AI 眼镜'],
      funcs: ['骑行导航', '运动数据播报', 'POV 运动记录', '心率监测'],
      gate: '防护、轻量与佩戴稳定；运动数据生态联动',
      cert: '3C、运动防护相关',
      comp: 'Meta（Oakley）、小米、雷鸟',
      subs: '骑行导航与数据 · 跑步数据 · 徒步探险 · 极限运动记录 · 运动健康监测' },
    { k: 'trv', end: 'C端', n: '旅行与出行', f: '低频', m: '导入试点', n2: 5,
      cli: '旅行者、出境人群', form: '带显示光波导 AI 眼镜', lum: '1200–4000 nits', fov: '26.5–30°', bat: '7–9h',
      cost: '约 3000–4000 元（Rokid 3299、夸克 S1 3999）', buy: '零售买断',
      cust: 'Rokid、夸克、Even Realities',
      prods: ['Rokid Glasses', '夸克 AI 眼镜 S1', 'Even Realities G2'],
      funcs: ['步行导航', '实时翻译', '景点导览', '交通信息提醒'],
      gate: '户外强光下亮度、翻译准确率',
      cert: '3C',
      comp: 'Rokid、夸克、Even Realities',
      subs: '导航 · 实时翻译 · 景点导览 · 旅行记录 · 航班交通信息' },
    { k: 'hlh', end: 'C端', n: '健康、学习与生活辅助', f: '低频', m: '导入试点', n2: 6,
      cli: '视障 / 听障人群、健康管理与语言学习用户', form: '带显示轻量化眼镜', lum: '1200–1500 nits', fov: '27.5–30°', bat: '9h / 48h（含充电盒）',
      cost: '约 3000–8000 元', buy: '零售 / 辅助器具补贴',
      cust: 'Even Realities、Rokid',
      prods: ['Even Realities G2', 'Rokid Glasses'],
      funcs: ['低视力辅助', '阅读辅助', '语言学习', '健康数据提醒'],
      gate: '面向特定人群的合规与体验要求高，规模化程度低',
      cert: '辅助类或涉医疗器械（NMPA / FDA）、3C',
      comp: 'Even Realities、Rokid',
      subs: '视力听力辅助 · 健康监测 · 语言学习 · 阅读辅助 · 无障碍辅助 · 冥想专注' }
  ];

  function matClass(m) {
    return m === '规模商用' ? 'green' : (m === '商业化初期' ? 'orange' : 'gray');
  }

  function sceneCard(s, no) {
    return '<article class="scene-card2" data-k="' + s.k + '">' +
      '<div class="sc-top">' +
        '<span class="sc-no">' + no + '</span>' +
        '<span class="sc-name">' + s.n + '</span>' +
      '</div>' +
      '<div class="sc-meta"><span class="tag ' + matClass(s.m) + '">' + s.m + '</span>' +
        '<span class="sc-freq">' + s.f + ' · ' + s.n2 + ' 个方向</span></div>' +
      '<div class="sc-sub">' + s.subs + '</div>' +
      '<div class="sc-foot">' + (s.lum.indexOf('无显示') === 0
        ? '<span><i>显示</i>无（不带屏）</span><span><i>续航</i>' + s.bat + '</span>'
        : '<span><i>亮度</i>' + s.lum + '</span><span><i>视场</i>' + s.fov + '</span><span><i>续航</i>' + s.bat + '</span>') + '</div>' +
      '</article>';
  }

  function renderScenes() {
    var groups = [
      { box: document.getElementById('scene-grid-b'), end: 'B端' },
      { box: document.getElementById('scene-grid-c'), end: 'C端' }
    ];
    groups.forEach(function (g) {
      if (!g.box) { return; }
      var list = scenes.filter(function (s) { return s.end === g.end; });
      g.box.innerHTML = list.map(function (s, i) {
        return sceneCard(s, (i + 1 < 10 ? '0' : '') + (i + 1));
      }).join('');
      Array.prototype.forEach.call(g.box.querySelectorAll('.scene-card2'), function (card) {
        card.addEventListener('click', function () { openScene(card.getAttribute('data-k')); });
      });
    });
  }

  var curScene = null;
  function openScene(k) {
    var d = null;
    for (var i = 0; i < scenes.length; i++) { if (scenes[i].k === k) { d = scenes[i]; } }
    if (!d) return;
    curScene = d;
    document.getElementById('m-title').textContent = d.n;
    document.getElementById('m-sub').textContent = d.end + ' · ' + d.m + ' · ' + d.f + ' · ' + d.n2 + ' 个细分方向';
    document.getElementById('m-desc').innerHTML =
      '<b>目标客户</b>　' + d.cli + '<br/><b>整机形态</b>　' + d.form + '<br/><b>切入门槛</b>　' + d.gate +
      '<br/><b>成本与采购</b>　' + d.cost + '；' + d.buy;
    ['m-s1', 'm-s2', 'm-s3', 'm-s4'].forEach(function (id, i) {
      document.getElementById(id).textContent = [d.m, d.lum, d.fov, d.bat][i];
    });
    document.getElementById('m-prod').innerHTML = d.prods.map(function (x) { return '<span>' + x + '</span>'; }).join('');
    document.getElementById('m-func').innerHTML = d.funcs.map(function (x) { return '<span>' + x + '</span>'; }).join('');
    document.getElementById('m-cert').innerHTML = '<b>认证要求</b>　' + d.cert + '<br/><b>竞争格局</b>　' + d.comp + '<br/><b>代表客户</b>　' + d.cust;
    document.getElementById('scene-modal').classList.add('on');
  }

  /* ==================== 5. 政策支持与技术进展 ==================== */
  var policies = [
    ['2022.11.01', '铺垫期', '中央·五部门', '《虚拟现实与行业应用融合发展行动计划（2022—2026年）》', '目标 2026 年 VR 产业超 3500 亿元、终端销量超 2500 万台', '首次把 AR/VR 可穿戴确立为产业政策对象，是后续眼镜政策的源头'],
    ['2024', '铺垫期', '地方·深圳龙岗', 'AI 眼镜研发投入支持', '对研发 AI 眼镜的企业最高按研发投入 30% 予以支持', '最早的研发端地方补贴信号，指向研发投入而非产量'],
    ['2025.07.18', '铺垫期', '地方·上海', '《上海市下一代显示产业高质量发展行动方案（2026—2030年）》', '以智能眼镜带动显示技术创新，布局光波导、全彩 Micro LED 微显示量产', '以终端牵引显示产线升级，与微显示 / 光机模组业务直接相关'],
    ['2025.12.30', '破冰期', '中央·发改委/财政部', '2026 年大规模设备更新和消费品以旧换新政策（发改环资〔2025〕1745号）', '智能眼镜首次纳入国补：单价不超 6000 元、按售价 15% 补贴、单件不超 500 元', '锚定 3000–6000 元主力价格带，直接拉动终端需求，是方案定义的价格锚点'],
    ['2025.12.30', '破冰期', '地方·浙江省级', '《浙江省推进人工智能终端产业发展行动计划》', '2027 年规上营收超 5000 亿元，智能眼镜列入智能穿戴重点品类', '环杭州湾集群与 745 亿元基金群，融资与落地资源可对接'],
    ['2025.12.31', '破冰期', '中央·商务部等 5 部门', '《关于做好 2026 年家电以旧换新、数码和智能产品购新补贴工作的通知》', '全国统一品类标准，2026.1.1 起执行；支持实体零售、保障农村居民', '补贴落地操作细则，决定终端销售节奏与渠道结构'],
    ['2026.01.01', '破冰期', '中央·强制国标', 'GB 45184—2024 / GB 45185—2024《眼视光产品安全技术规范》实施', '覆盖镜片元件与整镜安全', '镜片与整镜安全的强制底线，出货前必须满足'],
    ['2026.01.09', '破冰期', '地方·东莞', '《东莞市支持 XR 智能终端产业发展的若干措施》', '2028 年超千亿元；产值阶梯奖励最高 6000 万元、重大项目固投 15% 最高 1000 万元、爆款单品奖 200 万元', '产值奖励加以旧换新加眼镜店转型体验中心，整机厂可直接受益'],
    ['2026.01.13', '破冰期', '地方·杭州', '《杭州市加快发展人工智能终端产业行动方案（2026—2027年）》', '2027 年终端规模 3000 亿元；2.5 亿元算力券、揭榜挂帅最高 1000 万元', 'AI + AR/VR/MR/XR 多形态眼镜与空间计算研发部署'],
    ['2026.01', '破冰期', '地方·深圳宝安', '《宝安区推动智能眼镜产业高质量发展行动方案（2025—2027年）》', '深圳首份专项方案：2027 年链上企业破 100 家；核心元器件研发、产线改扩建、平台建设均补贴，设产业专项基金', '明确支持整机与核心元器件产线，宝安已集聚 60 家链上企业'],
    ['2026.03', '落地期', '中央·政府工作报告', '2026 年《政府工作报告》', '深化拓展「人工智能+」，促进新一代智能终端和智能体加快推广', '顶层背书，可作为向品牌客户论证行业前景的权威依据'],
    ['2026.04.01', '落地期', '地方·北京', '《北京市智能眼镜产业高质量发展行动方案（2026—2030年）》', '全国首个省级全产业链专项方案，2030 年破 400 亿元；建微纳光学、硅基微显示、人因工程三大平台；摄像头 / 麦克风显性化提示纳入标准', '硅基微显示平台加标准制定双重利好，也是隐私提示要求的国内源头'],
    ['2026.04.22', '落地期', '地方·广东省', '《广东省加快推进人工智能全域全时全行业高水平应用行动方案》', 'AI 眼镜列入「人工智能+电子」重点品类，打通芯片—操作系统—模型/智能体—应用生态链条', '省级层面把整机与生态链条并列，利于整机方案商参与'],
    ['2026.05.20', '落地期', '地方·苏州', '《苏州 AI 眼镜产业创新发展行动计划（2026—2028年）》', '2028 年超 400 亿元、企业超 150 家；聚焦五大方向，明确对个人购买 AI 眼镜给予补贴', '消费端补贴加关键技术攻关，长三角新增落点'],
    ['2026.06', '收口期', '中央·商务部等 8 部门', '《关于加快人工智能+消费发展的实施意见》（商建发〔2026〕89号）', '加强 AI 眼镜研发推广，打造实时翻译、移动支付等显示度高的消费场景', '明确高显示度应用场景，可作为产品功能定义依据'],
    ['2026.06', '收口期', '海外·美国宾州', '《House Bill 2603》', '拟强制智能眼镜在录制时提供醒目可视化提示，遏制隐蔽偷拍', '美国州级立法趋势信号，录制提示设计需提前预留'],
    ['2026.07', '收口期', '中央·国务院批复', '《扩大消费十五五规划》（国函〔2026〕66号）', '「人工智能+消费」列为重点任务，智能眼镜纳入扩大消费重点培育方向', '中长期需求确定性增强，利于产能规划'],
    ['2026.08.03', '收口期', '地方·深圳龙岗', '《龙岗区关于促进优势传统产业高质量发展的若干措施（修订版）》', '480 亿元鲲鹏基金重点投 AI 眼镜；3 年不少于 105 亿元科技采购订单；技改单企每年最高 2000 万元', '订单与基金是可直接对接的资源，含金量高于一般补贴'],
    ['2026.09', '收口期', '中央·工信部/发改委', '《电子信息制造业发展十五五规划》（工信部联规〔2026〕216号）', '智能眼镜列为 AI 硬件底座重点产品；布局近眼显示、多模态交互、低功耗专用芯片、高性能微显示与光学器件', '规划点名高性能微显示与光学器件，与显示模组能力高度契合'],
    ['2026.09.28', '收口期', '中央·团体标准', '《显示类智能眼镜用镜片》团体标准征求意见', '中国眼镜协会发布，国内首份显示类智能眼镜镜片团标，推荐性', '镜片标准先行，虽非强制但将成为采购与质量口径参考'],
    ['2026.10.13', '收口期', '海外·欧盟 EDPB', '《智能眼镜声明》（Statement on Smart Glasses）', '录制提示须清晰可见、可靠、难以规避；家庭豁免从严解释；厂商不能靠用户协议免除对第三方的义务', '合规责任压到厂商与硬件设计端，指示灯与声音提示需做成不可软件关闭的硬约束'],
    ['2026.11', '收口期', '海外·韩国', '教育部通报 AI 作弊工具', '全国考试中查出 111 名考生携带智能眼镜或其他 AI 作弊工具', '教育考试场景限制收紧，是海外场景禁令的典型一类'],
    ['2026.12.01', '收口期', '海外·欧盟理事会', '欧盟理事会政策文件（比利时、德国、法国、荷兰、西班牙联合提出）', '推动协调、相称、基于风险的欧洲统一路径，涵盖 GDPR 与 AI 法案适用、transparency by design、网络安全（CRA）、生物识别与未成年人保护', '欧盟从分散监管走向统一监管，出海合规门槛将系统化、长期化']
  ];

  function renderPolicyTable() {
    var tb = document.getElementById('policy-tbody');
    if (!tb) return;
    var stageCls = { '铺垫期': 'st1', '破冰期': 'st2', '落地期': 'st3', '收口期': 'st4' };
    var counts = {};
    policies.forEach(function (r) { counts[r[1]] = (counts[r[1]] || 0) + 1; });
    var out = '';
    for (var i = 0; i < policies.length; i++) {
      var r = policies[i];
      if (i === 0 || policies[i - 1][1] !== r[1]) {
        var span = 1;
        while (i + span < policies.length && policies[i + span][1] === r[1]) { span++; }
        out += '<tr class="stage-first"><td class="num">' + r[0] + '</td>' +
          '<td class="stage-cell" rowspan="' + span + '"><div class="stg ' + (stageCls[r[1]] || 'st1') + '">' +
          '<b>' + r[1] + '</b><em>' + counts[r[1]] + ' 项</em></div></td>';
      } else {
        out += '<tr><td class="num">' + r[0] + '</td>';
      }
      out += '<td>' + r[2] + '</td>' +
        '<td class="wide"><b>' + r[3] + '</b></td>' +
        '<td class="wide">' + r[4] + '</td>' +
        '<td class="wide muted">' + r[5] + '</td></tr>';
    }
    tb.innerHTML = out;
  }

  function renderPolicy() {
    draw('chart-policy-topic', {
      animation: false,
      legend: { bottom: 0, itemWidth: 8, itemHeight: 8, textStyle: { color: C.sub, fontSize: 10 } },
      tooltip: { trigger: 'item', appendToBody: true, backgroundColor: C.card, borderColor: C.line, textStyle: { color: C.text, fontSize: 11 }, formatter: '{b}：{c} 项（{d}%）' },
      series: [{
        type: 'pie', radius: ['40%', '62%'], center: ['50%', '44%'],
        label: { show: true, color: C.text, fontSize: 10, lineHeight: 14, formatter: '{b} {c}' },
        labelLine: { length: 8, length2: 8, lineStyle: { color: C.line } },
        itemStyle: { borderColor: C.card, borderWidth: 2 },
        data: [
          { name: '扶持', value: 10, itemStyle: { color: C.pal[0] } },
          { name: '定调', value: 5, itemStyle: { color: C.pal[1] } },
          { name: '合规', value: 4, itemStyle: { color: C.pal[5] } },
          { name: '刺激', value: 2, itemStyle: { color: C.pal[3] } },
          { name: '规范', value: 2, itemStyle: { color: C.pal[6] } }
        ]
      }]
    });
  }

  var builders = {
    market: renderMarket,
    competitors: function () { renderComp(currentCat); },
    routes: renderRoutes,
    scenarios: function () { renderScenes(); },
    policy: renderPolicy
  };

  var meta = {
    market: ['市场格局总览', 'IDC 口径 · 全球与中国出货规模、结构、预测偏差'],
    competitors: ['竞品分析', '3 大品类 · 12 款机型 · 参数、评分与痛点'],
    routes: ['技术路线', '光学方案、微显示与量产成熟度'],
    scenarios: ['应用场景', '15 个一级场景 · 94 个细分方向'],
    policy: ['政策支持与技术进展', '23 项政策 · 中央 / 地方 / 海外 · 技术里程碑']
  };

  var rendered = {};
  var currentCat = 'single';
  var currentFilter = 'all';

  function show(key) {
    readColors();
    Array.prototype.forEach.call(document.querySelectorAll('#nav button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-key') === key);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.page'), function (p) {
      p.classList.toggle('on', p.id === 'page-' + key);
    });
    document.getElementById('page-title').textContent = meta[key][0];
    requestAnimationFrame(function () {
      builders[key]();
      rendered[key] = true;
    });
  }

  document.getElementById('nav').addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (btn) { show(btn.getAttribute('data-key')); }
  });

  document.getElementById('cat-tabs').addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    currentCat = btn.getAttribute('data-cat');
    renderComp(currentCat);
  });

  function rerenderAll() {
    readColors();
    Object.keys(rendered).forEach(function (k) { if (rendered[k]) { builders[k](); } });
  }

  document.getElementById('swatches').addEventListener('click', function (e) {
    var sw = e.target.closest('.sw');
    if (!sw) return;
    Array.prototype.forEach.call(this.querySelectorAll('.sw'), function (s) { s.classList.remove('on'); });
    sw.classList.add('on');
    document.documentElement.style.setProperty('--acc', sw.getAttribute('data-acc'));
    document.documentElement.style.setProperty('--acc2', sw.getAttribute('data-acc2'));
    document.documentElement.style.setProperty('--acc-soft', hexToRgba(sw.getAttribute('data-acc'), .10));
    document.documentElement.style.setProperty('--pal-1', sw.getAttribute('data-acc'));
    rerenderAll();
  });

  function hexToRgba(hex, a) {
    var h = hex.replace('#', '');
    var r = parseInt(h.substring(0, 2), 16), g = parseInt(h.substring(2, 4), 16), b = parseInt(h.substring(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  var btnLight = document.getElementById('btn-light');
  var btnDark = document.getElementById('btn-dark');
  btnLight.addEventListener('click', function () {
    document.documentElement.setAttribute('data-theme', 'light');
    btnLight.classList.add('on'); btnDark.classList.remove('on');
    rerenderAll();
  });
  btnDark.addEventListener('click', function () {
    document.documentElement.setAttribute('data-theme', 'dark');
    btnDark.classList.add('on'); btnLight.classList.remove('on');
    rerenderAll();
  });

  window.addEventListener('resize', function () {
    Object.keys(charts).forEach(function (k) { if (charts[k]) { charts[k].resize(); } });
  });

  var modal = document.getElementById('scene-modal');
  document.getElementById('m-close').addEventListener('click', function () { modal.classList.remove('on'); });
  modal.addEventListener('click', function (e) { if (e.target === modal) { modal.classList.remove('on'); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { modal.classList.remove('on'); } });

  /* 初始化 */
  readColors();
  renderComp('single');
  renderScenes();
  renderPolicyTable();

  var hash = (location.hash || '').replace('#', '');
  var initial = builders[hash] ? hash : 'market';
  show(initial);

  window.__showSection = show;
  window.__openScene = openScene;
})();
