/* ============================================================
   BencanaLens Indonesia — Interactive Presentation Engine
   Sumber isi: Proposal Proyek Topik Khusus 7A, Kelompok 6
   ============================================================ */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. DATA (diambil langsung dari tabel proposal)
     --------------------------------------------------------- */
  var ANNUAL = [
    { y: 2010, total: 1945, hydro: 1925 }, { y: 2011, total: 1619, hydro: 1603 },
    { y: 2012, total: 1780, hydro: 1757 }, { y: 2013, total: 1666, hydro: 1649 },
    { y: 2014, total: 1961, hydro: 1940 }, { y: 2015, total: 1694, hydro: 1658 },
    { y: 2016, total: 2306, hydro: 2286 }, { y: 2017, total: 2866, hydro: 2840 },
    { y: 2018, total: 3397, hydro: 3309 }, { y: 2019, total: 3814, hydro: 3777 },
    { y: 2020, total: 4649, hydro: 4624 }, { y: 2021, total: 5402, hydro: 5377 },
    { y: 2022, total: 3544, hydro: 3515 }, { y: 2023, total: 5400, hydro: 5365 },
    { y: 2024, total: 3472, hydro: 3449 }, { y: 2025, total: 4727, hydro: 4691 }
  ];

  var CATEGORIES = [
    { name: 'Banjir', v: 17048, p: 33.93, hydro: true },
    { name: 'Cuaca ekstrem', v: 14114, p: 28.09, hydro: true },
    { name: 'Tanah longsor', v: 9330, p: 18.57, hydro: true },
    { name: 'Karhutla', v: 7578, p: 15.08, hydro: true },
    { name: 'Kekeringan', v: 1222, p: 2.43, hydro: true },
    { name: 'Gelombang pasang/abrasi', v: 473, p: 0.94, hydro: true },
    { name: 'Gempa bumi', v: 325, p: 0.65, hydro: false },
    { name: 'Erupsi gunung api', v: 144, p: 0.29, hydro: false },
    { name: 'Tsunami', v: 8, p: 0.02, hydro: false }
  ];

  var PROV_A = [ // rerata tahunan 2010–2019 (Tabel 4.26)
    ['Jawa Tengah', 535.30], ['Jawa Barat', 350.90], ['Jawa Timur', 342.50],
    ['Aceh', 96.10], ['Sulawesi Selatan', 86.20], ['Sumatera Barat', 72.10],
    ['Sumatera Utara', 64.60], ['Sumatera Selatan', 63.90], ['Kalimantan Timur', 59.10],
    ['Kalimantan Selatan', 55.70], ['Nusa Tenggara Timur', 50.30], ['Banten', 42.70]
  ];
  var PROV_B = [ // rerata tahunan 2020–2025
    ['Jawa Barat', 835.33], ['Jawa Tengah', 554.33], ['Jawa Timur', 329.50],
    ['Kalimantan Selatan', 235.50], ['Aceh', 228.00], ['Sumatera Utara', 222.17],
    ['Sulawesi Selatan', 178.83], ['Riau', 170.50], ['Sumatera Barat', 150.00],
    ['Sumatera Selatan', 129.33], ['Kalimantan Timur', 128.67], ['Kalimantan Tengah', 122.00]
  ];
  var PROV_C = [ // frekuensi hidrometeorologi 2025 (Tabel 4.27)
    ['Jawa Barat', 582], ['Riau', 396], ['Jawa Timur', 384], ['Sumatera Utara', 335],
    ['Jawa Tengah', 334], ['Kalimantan Selatan', 276], ['Kalimantan Tengah', 214],
    ['Aceh', 167], ['Lampung', 152], ['Sulawesi Selatan', 147],
    ['Sumatera Selatan', 135], ['Sumatera Barat', 135]
  ];

  var RECON = [ // Δ nasional − provinsi (Tabel D.4 / 4.7)
    { y: 2010, d: -2 }, { y: 2011, d: -3 }, { y: 2012, d: -1 }, { y: 2013, d: -1 },
    { y: 2014, d: -3 }, { y: 2015, d: 0 }, { y: 2016, d: -2 }, { y: 2017, d: -2 },
    { y: 2018, d: -10 }, { y: 2019, d: -8 }, { y: 2020, d: 0 }, { y: 2021, d: -1 },
    { y: 2022, d: -4 }, { y: 2023, d: -5 }, { y: 2024, d: -3 }, { y: 2025, d: -1 }
  ];

  var WF_YEARS = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];
  var WF_ACTUAL = [2286, 2840, 3309, 3777, 4624, 5377, 3515, 5365, 3449];
  var WF = {
    'Naive Forecast': [1658, 2286, 2840, 3309, 3777, 4624, 5377, 3515, 5365],
    'SMA(3)': [1749, 1961.33, 2261.33, 2811.67, 3308.67, 3903.33, 4592.67, 4505.33, 4752.33],
    'Regresi Linear Tren': [1712.13, 2027.71, 2483, 2966.94, 3462.87, 4101.18, 4795.32, 4719.31, 5179.52]
  };
  var METRICS = {
    'Regresi Linear Tren': { mae: 1012.85, rmse: 1072.61, bias: -343.78, wape: 26.39, holdout: 321.22, proj: 5182.82 },
    'Naive Forecast': { mae: 1038.56, rmse: 1201.17, bias: -199.00, wape: 27.06, holdout: 1242.00, proj: 4691.00 },
    'SMA(3)': { mae: 1050.93, rmse: 1084.78, bias: -521.81, wape: 27.38, holdout: 581.33, proj: 4501.67 }
  };

  var IMPACT_2025 = [
    { k: 'Korban meninggal', v: 1666, unit: 'orang', c: 'disaster-amber', note: '1.353 pada banjir, 237 pada longsor' },
    { k: 'Penduduk terdampak', v: 10955315, unit: 'orang', c: 'data-teal', note: 'Definisi & satuan berbeda dari pengungsi' },
    { k: 'Pengungsi', v: 1154803, unit: 'orang', c: 'muted-cyan', note: 'Tercatat pada periode 2025' },
    { k: 'Rumah rusak', v: 281199, unit: 'rumah', c: 'provisional-blue', note: 'Berat 69.049 • sedang 62.487 • ringan 149.663' }
  ];
  var IMPACT_HIST = [
    { k: 'Penduduk terdampak', v: 64406644, unit: 'orang' },
    { k: 'Pengungsi', v: 7742002, unit: 'orang' },
    { k: 'Rumah rusak', v: 1336191, unit: 'rumah' },
    { k: 'Korban terluka', v: 113406, unit: 'orang' },
    { k: 'Rumah ibadat rusak', v: 10630, unit: 'unit' },
    { k: 'Fasilitas kesehatan rusak', v: 2716, unit: 'unit' }
  ];

  /* ---------------------------------------------------------
     2. UTIL
     --------------------------------------------------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function fmt(n, dec) {
    dec = dec || 0;
    var s = Math.abs(n).toFixed(dec).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (n < 0 ? '\u2212' : '') + s.join(dec > 0 ? ',' : '');
  }
  function svgEl(tag, attrs) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     3. STAGE SCALING
     --------------------------------------------------------- */
  function scaleStage() {
    var wrapper = $('#viewport-wrapper');
    var stage = $('#stage-root');
    var vw = wrapper.clientWidth || window.innerWidth;
    var vh = wrapper.clientHeight || window.innerHeight;
    var s = Math.min(vw / 1920, vh / 1080);
    stage.style.transform = 'scale(' + s.toFixed(6) + ')';
  }
  window.addEventListener('resize', scaleStage);
  document.addEventListener('fullscreenchange', scaleStage);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(scaleStage).observe($('#viewport-wrapper'));
  scaleStage();

  /* ---------------------------------------------------------
     4. ATMOSFER (hujan + petir)
     --------------------------------------------------------- */
  var atmosCanvas = $('#atmos-canvas');
  var ctx = atmosCanvas.getContext('2d');
  var drops = [];
  for (var i = 0; i < 110; i++) {
    drops.push({ x: Math.random() * 1920, y: Math.random() * 1080, len: 18 + Math.random() * 34, speed: 14 + Math.random() * 14, alpha: 0.08 + Math.random() * 0.22 });
  }
  var rainOpacity = 1;
  function renderRain() {
    ctx.clearRect(0, 0, 1920, 1080);
    if (!reducedMotion && rainOpacity > 0.02) {
      ctx.strokeStyle = 'rgba(180, 225, 230, ' + (0.28 * rainOpacity).toFixed(3) + ')';
      ctx.lineWidth = 1.1;
      for (var j = 0; j < drops.length; j++) {
        var d = drops[j];
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 4, d.y + d.len);
        ctx.stroke();
        d.y += d.speed; d.x -= 1.5;
        if (d.y > 1080) { d.y = -d.len; d.x = Math.random() * 1920; }
      }
    }
    requestAnimationFrame(renderRain);
  }
  renderRain();

  /* ---------------------------------------------------------
     6. CHART PRIMITIVES
     --------------------------------------------------------- */
  function makeTip(container) {
    var tip = document.createElement('div');
    tip.className = 'chart-tip';
    container.appendChild(tip);
    return tip;
  }

  /* --- Line chart (multi-seri) --- */
  function lineChart(container, opt) {
    container.innerHTML = '';
    var W = container.clientWidth || 800, H = container.clientHeight || 400;
    var padL = 74, padR = 26, padT = 26, padB = 44;
    var iw = W - padL - padR, ih = H - padT - padB;
    var labels = opt.labels;
    var all = [];
    opt.series.forEach(function (s) { all = all.concat(s.data); });
    var max = opt.max || Math.max.apply(null, all) * 1.08;
    var min = opt.min !== undefined ? opt.min : 0;

    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, class: 'absolute inset-0' });
    var tip = makeTip(container);

    function X(i) { return padL + (labels.length === 1 ? iw / 2 : (i * iw) / (labels.length - 1)); }
    function Y(v) { return padT + ih - ((v - min) / (max - min)) * ih; }

    // grid + y labels
    var ticks = 5;
    for (var t = 0; t <= ticks; t++) {
      var val = min + ((max - min) * t) / ticks;
      var yy = Y(val);
      svg.appendChild(svgEl('line', { x1: padL, y1: yy, x2: W - padR, y2: yy, stroke: '#314A5A', 'stroke-opacity': t === 0 ? 0.9 : 0.45, 'stroke-width': 1 }));
      var lb = svgEl('text', { x: padL - 12, y: yy + 4, 'text-anchor': 'end', fill: '#94A3B8', 'font-family': 'IBM Plex Mono', 'font-size': 12 });
      lb.textContent = fmt(val, 0);
      svg.appendChild(lb);
    }
    // x labels
    labels.forEach(function (l, i) {
      if (labels.length > 10 && i % 2 !== 0) return;
      var tx = svgEl('text', { x: X(i), y: H - 16, 'text-anchor': 'middle', fill: '#94A3B8', 'font-family': 'IBM Plex Mono', 'font-size': 12 });
      tx.textContent = l;
      svg.appendChild(tx);
    });

    // series
    var paths = [];
    opt.series.forEach(function (s) {
      var d = s.data.map(function (v, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' ');
      if (s.fill) {
        var area = svgEl('path', { d: d + ' L' + X(s.data.length - 1) + ',' + Y(min) + ' L' + X(0) + ',' + Y(min) + ' Z', fill: s.color, 'fill-opacity': 0.10 });
        svg.appendChild(area);
      }
      var p = svgEl('path', { d: d, fill: 'none', stroke: s.color, 'stroke-width': s.width || 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      if (s.dash) p.setAttribute('stroke-dasharray', '8 7');
      svg.appendChild(p);
      paths.push(p);
      if (s.dots) {
        s.data.forEach(function (v, i) {
          svg.appendChild(svgEl('circle', { cx: X(i), cy: Y(v), r: 4, fill: '#08151D', stroke: s.color, 'stroke-width': 2.5 }));
        });
      }
    });

    // hover layer
    var hoverLine = svgEl('line', { x1: 0, y1: padT, x2: 0, y2: padT + ih, stroke: '#69D9D1', 'stroke-width': 1, 'stroke-dasharray': '4 4', opacity: 0 });
    svg.appendChild(hoverLine);
    var hoverDots = svgEl('g', { opacity: 0 });
    svg.appendChild(hoverDots);

    var overlay = svgEl('rect', { x: padL, y: padT, width: iw, height: ih, fill: 'transparent' });
    overlay.style.cursor = 'crosshair';
    overlay.addEventListener('mousemove', function (ev) {
      var rect = svg.getBoundingClientRect();
      var mx = (ev.clientX - rect.left) * (W / rect.width);
      var idx = Math.round(((mx - padL) / iw) * (labels.length - 1));
      idx = Math.max(0, Math.min(labels.length - 1, idx));
      var hx = X(idx);
      hoverLine.setAttribute('x1', hx); hoverLine.setAttribute('x2', hx); hoverLine.setAttribute('opacity', 1);
      hoverDots.innerHTML = '';
      var html = '<div style="color:#69D9D1;letter-spacing:.08em;margin-bottom:4px">' + labels[idx] + '</div>';
      opt.series.forEach(function (s) {
        hoverDots.appendChild(svgEl('circle', { cx: hx, cy: Y(s.data[idx]), r: 5, fill: s.color, stroke: '#08151D', 'stroke-width': 2 }));
        html += '<div style="display:flex;justify-content:space-between;gap:14px"><span style="color:' + s.color + '">' + s.name + '</span><b>' + fmt(s.data[idx], 0) + '</b></div>';
      });
      hoverDots.setAttribute('opacity', 1);
      tip.innerHTML = html;
      tip.classList.add('on');
      var left = hx + 18;
      if (left + 210 > W) left = hx - 210;
      tip.style.left = left + 'px';
      tip.style.top = Math.max(8, padT + 6) + 'px';
    });
    overlay.addEventListener('mouseleave', function () {
      hoverLine.setAttribute('opacity', 0);
      hoverDots.setAttribute('opacity', 0);
      tip.classList.remove('on');
    });
    svg.appendChild(overlay);
    container.appendChild(svg);

    if (!reducedMotion && typeof gsap !== 'undefined') {
      paths.forEach(function (p) {
        if (p.getAttribute('stroke-dasharray') === '8 7') {
          gsap.from(p, { opacity: 0, duration: 0.8, ease: 'power2.out' });
        } else {
          var len = p.getTotalLength();
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(p, { strokeDashoffset: 0, duration: 1.25, ease: 'power2.out' });
        }
      });
    }
    return { redraw: function () { lineChart(container, opt); } };
  }

  /* --- Horizontal bar chart --- */
  function hbarChart(container, rows, opt) {
    opt = opt || {};
    container.innerHTML = '';
    var W = container.clientWidth || 700, H = container.clientHeight || 400;
    var padL = opt.padL || 190, padR = 92, padT = 10, padB = 10;
    var max = Math.max.apply(null, rows.map(function (r) { return r.v; })) * 1.0;
    var rowH = (H - padT - padB) / rows.length;
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, class: 'absolute inset-0' });
    var tip = makeTip(container);

    rows.forEach(function (r, i) {
      var y = padT + i * rowH;
      var bw = ((W - padL - padR) * r.v) / max;
      var color = r.color || '#16B8AA';
      var lbl = svgEl('text', { x: padL - 14, y: y + rowH / 2 + 5, 'text-anchor': 'end', fill: '#F2F4EF', 'font-family': 'Plus Jakarta Sans', 'font-size': Math.min(16, rowH * 0.42), 'font-weight': 500 });
      lbl.textContent = r.label;
      svg.appendChild(lbl);
      svg.appendChild(svgEl('rect', { x: padL, y: y + rowH * 0.18, width: W - padL - padR, height: rowH * 0.64, fill: '#102B3A', 'fill-opacity': 0.7, rx: 3 }));
      var bar = svgEl('rect', { x: padL, y: y + rowH * 0.18, width: Math.max(2, bw), height: rowH * 0.64, fill: color, rx: 3, opacity: 0.92 });
      bar.style.cursor = 'default';
      svg.appendChild(bar);
      var val = svgEl('text', { x: padL + bw + 12, y: y + rowH / 2 + 5, fill: color, 'font-family': 'IBM Plex Mono', 'font-size': Math.min(15, rowH * 0.4), 'font-weight': 600 });
      val.textContent = opt.fmt ? opt.fmt(r.v) : fmt(r.v, 0);
      svg.appendChild(val);

      var hit = svgEl('rect', { x: 0, y: y, width: W, height: rowH, fill: 'transparent' });
      hit.addEventListener('mousemove', function (ev) {
        bar.setAttribute('opacity', 1);
        tip.innerHTML = '<div style="color:#69D9D1;letter-spacing:.08em;margin-bottom:4px">' + r.label + '</div>' +
          '<div style="display:flex;justify-content:space-between;gap:14px"><span>Nilai</span><b>' + (opt.fmt ? opt.fmt(r.v) : fmt(r.v, 0)) + '</b></div>' +
          (r.extra ? '<div style="color:#94A3B8;margin-top:4px">' + r.extra + '</div>' : '');
        tip.classList.add('on');
        var rect = svg.getBoundingClientRect();
        var lx = ((ev.clientX - rect.left) * (W / rect.width)) + 16;
        if (lx + 230 > W) lx -= 250;
        tip.style.left = lx + 'px';
        tip.style.top = Math.max(4, (ev.clientY - rect.top) * (H / rect.height) - 60) + 'px';
      });
      hit.addEventListener('mouseleave', function () {
        bar.setAttribute('opacity', 0.92);
        tip.classList.remove('on');
      });
      svg.appendChild(hit);
    });
    container.appendChild(svg);
    if (!reducedMotion && typeof gsap !== 'undefined') {
      gsap.from(container.querySelectorAll('rect[fill="#16B8AA"], rect[fill="#69D9D1"], rect[fill="#ECA653"], rect[fill="#5B8FB9"], rect[fill="#94A3B8"]'),
        { scaleX: 0, transformOrigin: 'left center', duration: 0.9, stagger: 0.05, ease: 'power3.out' });
      gsap.from(container.querySelectorAll('text'), { opacity: 0, duration: 0.5, stagger: 0.02, delay: 0.2 });
    }
  }

  /* --- Column chart (delta dua arah) --- */
  function deltaChart(container, rows) {
    container.innerHTML = '';
    var W = container.clientWidth || 800, H = container.clientHeight || 320;
    var padL = 56, padR = 20, padT = 24, padB = 42;
    var iw = W - padL - padR, ih = H - padT - padB;
    var max = 12, min = -12;
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, class: 'absolute inset-0' });
    var tip = makeTip(container);
    function Y(v) { return padT + ih - ((v - min) / (max - min)) * ih; }
    var step = iw / rows.length;
    var bw = step * 0.55;

    [-10, -5, 0, 5, 10].forEach(function (v) {
      svg.appendChild(svgEl('line', { x1: padL, y1: Y(v), x2: W - padR, y2: Y(v), stroke: '#314A5A', 'stroke-opacity': v === 0 ? 1 : 0.4, 'stroke-width': v === 0 ? 1.5 : 1 }));
      var t = svgEl('text', { x: padL - 10, y: Y(v) + 4, 'text-anchor': 'end', fill: '#94A3B8', 'font-family': 'IBM Plex Mono', 'font-size': 11 });
      t.textContent = v > 0 ? '+' + v : v;
      svg.appendChild(t);
    });

    rows.forEach(function (r, i) {
      var cx = padL + i * step + step / 2;
      var y0 = Y(0), y1 = Y(r.d);
      var color = r.d === 0 ? '#16B8AA' : (Math.abs(r.d) >= 5 ? '#ECA653' : '#5B8FB9');
      var rect = svgEl('rect', {
        x: cx - bw / 2, y: Math.min(y0, y1), width: bw, height: Math.max(2, Math.abs(y1 - y0)),
        fill: color, rx: 2, opacity: 0.9
      });
      svg.appendChild(rect);
      var lbl = svgEl('text', { x: cx, y: H - 16, 'text-anchor': 'middle', fill: '#94A3B8', 'font-family': 'IBM Plex Mono', 'font-size': 11 });
      lbl.textContent = String(r.y).slice(2);
      svg.appendChild(lbl);
      var hit = svgEl('rect', { x: padL + i * step, y: padT, width: step, height: ih, fill: 'transparent' });
      hit.addEventListener('mousemove', function (ev) {
        tip.innerHTML = '<div style="color:#69D9D1;letter-spacing:.08em;margin-bottom:4px">' + r.y + '</div>' +
          '<div style="display:flex;justify-content:space-between;gap:14px"><span>Δ nasional − provinsi</span><b style="color:' + color + '">' + (r.d === 0 ? 'Cocok' : fmt(r.d)) + '</b></div>';
        tip.classList.add('on');
        var rectS = svg.getBoundingClientRect();
        var lx = ((ev.clientX - rectS.left) * (W / rectS.width)) + 14;
        if (lx + 250 > W) lx -= 260;
        tip.style.left = lx + 'px';
        tip.style.top = '14px';
      });
      hit.addEventListener('mouseleave', function () { tip.classList.remove('on'); });
      svg.appendChild(hit);
    });
    container.appendChild(svg);
    if (!reducedMotion && typeof gsap !== 'undefined') {
      gsap.from(container.querySelectorAll('rect[rx="2"]'), { scaleY: 0, transformOrigin: 'center bottom', duration: 0.7, stagger: 0.04, ease: 'power3.out' });
    }
  }
  
  /* ---------------------------------------------------------
     8. RENDER GRAFIK HISTORIS SLIDE 02
     --------------------------------------------------------- */
  function renderHistoricalChart() {
    var el = $('#chart-historical');
    if (!el || !el.clientWidth) return;
    var W = el.clientWidth || 800, H = el.clientHeight || 305;
    var padL = 60, padR = 30, padT = 30, padB = 40;
    var iw = W - padL - padR, ih = H - padT - padB;
    var labels = ANNUAL.map(function (a) { return String(a.y); });
    var totalData = ANNUAL.map(function (a) { return a.total; });
    var hydroData = ANNUAL.map(function (a) { return a.hydro; });
    var maxVal = Math.max(...totalData, ...hydroData) * 1.1;
    var minVal = 0;

    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, class: 'absolute inset-0' });

    // Grid lines & y-labels
    var ticks = 5;
    for (var t = 0; t <= ticks; t++) {
      var val = minVal + ((maxVal - minVal) * t) / ticks;
      var yy = padT + ih - ((val - minVal) / (maxVal - minVal)) * ih;
      svg.appendChild(svgEl('line', { x1: padL, y1: yy, x2: W - padR, y2: yy, stroke: '#314A5A', 'stroke-opacity': t === 0 ? 0.9 : 0.45, 'stroke-width': 1 }));
      var lb = svgEl('text', { x: padL - 10, y: yy + 4, 'text-anchor': 'end', fill: '#94A3B8', 'font-family': 'IBM Plex Mono', 'font-size': 12 });
      lb.textContent = fmt(val, 0);
      svg.appendChild(lb);
    }

    // X-axis labels (tahun) - dirotasi supaya tidak menumpuk
    labels.forEach(function (l, i) {
      var tx = padL + (iw / (labels.length - 1)) * i;
      var ty = H - padB + 18;
      var sx = svgEl('text', { x: tx, y: ty, 'text-anchor': 'middle', fill: '#69D9D1', 'font-family': 'IBM Plex Mono', 'font-size': 11, 'transform': 'rotate(-45 ' + tx + ' ' + ty + ')' });
      sx.textContent = l;
      svg.appendChild(sx);
    });

    // Series: Total (orange/amber)
    var totalPath = totalData.map(function (v, i) {
      var x = padL + (i * iw) / (labels.length - 1);
      var y = padT + ih - ((v - minVal) / (maxVal - minVal)) * ih;
      return 'L' + x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    var totalArea = svgEl('path', { d: 'M' + padL + ',' + (padT + ih) + totalPath + ' L' + padL + ',' + padT + ' Z', fill: '#ECA653', 'fill-opacity': 0.12 });
    svg.appendChild(totalArea);
    var totalLine = svgEl('path', { d: 'M' + padL + ',' + padT + totalPath, fill: 'none', stroke: '#ECA653', 'stroke-width': 3, 'stroke-linecap': 'round' });
    svg.appendChild(totalLine);

    // Series: Hidrometeorologi (teal)
    var hydroData = ANNUAL.map(function (a) { return a.hydro; });
    var hydroPath = hydroData.map(function (v, i) {
      var x = padL + (i * iw) / (labels.length - 1);
      var y = padT + ih - ((v - minVal) / (maxVal - minVal)) * ih;
      return 'L' + x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    var hydroArea = svgEl('path', { d: 'M' + padL + ',' + (padT + ih) + hydroPath + ' L' + padL + ',' + padT + ' Z', fill: '#16B8AA', 'fill-opacity': 0.12 });
    svg.appendChild(hydroArea);
    var hydroLine = svgEl('path', { d: 'M' + padL + ',' + padT + hydroPath, fill: 'none', stroke: '#16B8AA', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-dasharray': '8 7' });
    svg.appendChild(hydroLine);

    // Hover tip
    var tip = document.createElement('div');
    tip.className = 'chart-tip';
    tip.style.position = 'absolute';
    tip.style.zIndex = 90;
    tip.style.pointerEvents = 'none';
    tip.style.opacity = 0;
    tip.style.background = 'rgba(8, 21, 29, 0.96)';
    tip.style.border = '1px solid #314A5A';
    tip.style.borderRadius = '6px';
    tip.style.padding = '10px 14px';
    tip.style.minWidth = '150px';
    tip.style.fontFamily = 'IBM Plex Mono, monospace';
    tip.style.fontSize = '13px';
    tip.style.color = '#F2F4EF';
    tip.style.boxShadow = '0 18px 40px rgba(0,0,0,.55)';
    tip.style.transition = 'opacity .16s ease';
    document.body.appendChild(tip);

    var overlay = svgEl('rect', { x: padL, y: padT, width: iw, height: ih, fill: 'transparent' });
    overlay.style.cursor = 'crosshair';
    overlay.addEventListener('mousemove', function (ev) {
      var rect = svg.getBoundingClientRect();
      var mx = (ev.clientX - rect.left) * (W / rect.width);
      var idx = Math.round(((mx - padL) / iw) * (labels.length - 1));
      idx = Math.max(0, Math.min(labels.length - 1, idx));
      var hx = padL + (idx * iw) / (labels.length - 1);
      tip.style.left = (hx + 18) + 'px';
      tip.style.top = Math.max(8, padT + 6) + 'px';
      var html = '<div style="color:#69D9D1;letter-spacing:.08em;margin-bottom:4px">' + labels[idx] + '</div>';
      html += '<div style="display:flex;justify-content:space-between;gap:14px"><span style="color:#ECA653">Total</span><b>' + fmt(totalData[idx], 0) + '</b></div>';
      html += '<div style="display:flex;justify-content:space-between;gap:14px"><span style="color:#16B8AA">Hidro</span><b>' + fmt(hydroData[idx], 0) + '</b></div>';
      tip.innerHTML = html;
      tip.classList.add('on');
    });
    overlay.addEventListener('mouseleave', function () {
      tip.classList.remove('on');
    });
    svg.appendChild(overlay);

    el.appendChild(svg);

    // Animate paths
    if (!reducedMotion && typeof gsap !== 'undefined') {
      gsap.from(totalLine, { opacity: 0, duration: 1.2, ease: 'power2.out' });
      gsap.from(hydroLine, { opacity: 0, duration: 1.2, ease: 'power2.out', delay: 0.1 });
    }

    // Redraw on resize
    window.addEventListener('resize', function () {
      renderHistoricalChart();
    });

    return { redraw: renderHistoricalChart };
  }

  /* ---------------------------------------------------------
     7. SLIDE META + KONTEN DINAMIS
     --------------------------------------------------------- */
  var SLIDES = [
    { id: 'scene-cover', label: 'SAMPUL UTAMA', title: 'BencanaLens Indonesia', sub: 'Cover sinematik' },
    { id: 'scene-02', label: 'LATAR BELAKANG', title: 'Latar Belakang Riset', sub: 'Mengapa data bencana sulit dianalisis' },
    { id: 'scene-03', label: 'ARAH PENELITIAN', title: 'Tujuan, Manfaat & Batasan', sub: '5 tujuan dan 7 batasan penelitian' },
    { id: 'scene-04', label: 'METODE', title: 'Metode Penelitian', sub: 'Pipeline 8 tahap' },
    { id: 'scene-05', label: 'AUDIT DATA', title: 'Audit & Rekonsiliasi', sub: '57 sumber, granularitas dijaga' },
    { id: 'scene-06', label: 'EDA TEMPORAL', title: 'EDA Temporal', sub: 'Fluktuasi 2010–2025' },
    { id: 'scene-07', label: 'KATEGORI', title: 'Komposisi Kategori', sub: '9 kategori bencana' },
    { id: 'scene-08', label: 'SPASIAL', title: 'Analisis Spasio-Temporal', sub: 'Peringkat provinsi' },
    { id: 'scene-09', label: 'DAMPAK', title: 'Analisis Dampak', sub: 'Korban & kerusakan' },
    { id: 'scene-10', label: 'PERAMALAN', title: 'Pemodelan & Evaluasi', sub: '3 model, proyeksi 2026' },
    { id: 'scene-11', label: 'DASHBOARD', title: 'Implementasi Dashboard', sub: '9 halaman BencanaLens' },
    { id: 'scene-12', label: 'PENUTUP', title: 'Kesimpulan & Saran', sub: 'Sintesis temuan' },
    { id: 'scene-13', label: 'TERIMA KASIH', title: 'Terima Kasih', sub: 'Sesi diskusi' }
  ];

  /* --- Slide 03: tujuan, manfaat, dan batasan --- */
  var TAB_DATA = {
    tujuan: [
      ['Analisis frekuensi historis', 'Fluktuasi nasional serta distribusi menurut jenis bencana dan provinsi.'],
      ['Analisis dampak terpisah', 'Per indikator, satuan, dan periode ketersediaan masing-masing sumber.'],
      ['Audit data berbasis bukti', 'Kelengkapan, granularitas, konsistensi agregasi, dugaan duplikasi, dan status 2026.'],
      ['Evaluasi peramalan', 'Expanding window, pengujian holdout 2025, metrik MAE & RMSE untuk estimasi 2026.'],
      ['Penyajian interaktif', 'Memisahkan historis, aktual sementara, dan proyeksi beserta metadata status validasi.']
    ],
    batasan: [
      ['Objek & prediksi', 'Data kejadian dan dampak BNPB; prediksi dibatasi pada frekuensi nasional tahunan enam kategori hidrometeorologi.'],
      ['Granularitas data', 'Agregat tahunan 2010–2025 menjadi dasar deret waktu; rekap provinsi, jenis, dan dampak dipakai sesuai periode serta granularitasnya.'],
      ['Status aktual 2026', 'File 1 Januari–12 November 2026 dipakai terpisah sebagai data aktual sementara, bukan jumlah kejadian unik final.'],
      ['Ruang lingkup spasial', 'Analisis spasial berbasis agregasi provinsi; tanpa peta risiko, titik koordinat, atau prediksi lokasi dan waktu kejadian.'],
      ['Perangkat & model', 'Pengolahan memakai Python/Pandas dan SQL/SQLite; Naive, Moving Average 3 tahun, dan Regresi Linear Tren diuji dengan validasi 2016–2024 serta holdout 2025.'],
      ['Makna proyeksi 2026', 'Estimasi statistik jumlah kejadian nasional; bukan data aktual, proyeksi korban, penilaian bahaya, atau peringatan dini.'],
      ['Batas dashboard', 'Fokus pada visualisasi, transparansi status data, dan pemeriksaan konsistensi angka; bukan validasi kebijakan atau sistem keselamatan operasional.']
    ]
  };

  function renderTab(container, key) {
    container.innerHTML = '';
    if (key === 'tujuanfaat') {
      var wrap = document.createElement('div');
      wrap.className = 'grid grid-cols-5 gap-7 h-full';
      var goals = document.createElement('div');
      goals.className = 'col-span-3 flex flex-col gap-3';
      goals.innerHTML = '<span class="font-numeric text-mono-sm text-data-teal uppercase tracking-widest mb-1">Lima tujuan penelitian</span>';
      TAB_DATA.tujuan.forEach(function (item, i) {
        var row = document.createElement('div');
        row.className = 'flex items-start gap-5 rounded-lg border border-dark-outline bg-midnight-navy/60 px-5 py-3 flex-1';
        row.innerHTML = '<span class="font-numeric text-mono-lg text-data-teal w-9 shrink-0">' + String(i + 1).padStart(2, '0') + '</span><div><h3 class="font-academic text-body-lg text-warm-off-white font-semibold">' + item[0] + '</h3><p class="font-academic text-body-md text-dark-on-surface-variant mt-1 leading-relaxed">' + item[1] + '</p></div>';
        goals.appendChild(row);
      });
      var benefits = document.createElement('div');
      benefits.className = 'col-span-2 flex flex-col gap-4';
      benefits.innerHTML = '<div class="rounded-xl border border-data-teal/45 bg-data-teal/10 p-6 flex-1"><span class="font-numeric text-mono-sm text-data-teal uppercase tracking-widest">Manfaat akademis</span><p class="font-academic text-body-lg text-warm-off-white leading-relaxed mt-4">Contoh penerapan Data Analytics yang menghubungkan audit kualitas, pengendalian granularitas, EDA, dan evaluasi prediksi deret waktu; dilengkapi dokumentasi alur Python, SQL/SQLite, serta aplikasi web yang dapat direplikasi.</p><div class="font-numeric text-mono-sm text-data-teal mt-5">AUDIT • EDA • MODEL • REPLIKASI</div></div><div class="rounded-xl border border-disaster-amber/45 bg-midnight-navy/70 p-6 flex-1"><span class="font-numeric text-mono-sm text-disaster-amber uppercase tracking-widest">Manfaat praktis</span><p class="font-academic text-body-lg text-warm-off-white leading-relaxed mt-4">Visualisasi historis yang mudah ditelusuri beserta keterbatasan sumber; contoh audit agregasi dan penyajian data belum terverifikasi secara bertanggung jawab; serta pemisahan data aktual sementara dan proyeksi.</p><div class="font-numeric text-mono-sm text-disaster-amber mt-5">PUBLIK • PENELITI • PENGEMBANG</div></div>';
      wrap.appendChild(goals); wrap.appendChild(benefits); container.appendChild(wrap);
      return;
    }
    TAB_DATA[key].forEach(function (item, i) {
      var row = document.createElement('div');
      row.className = 'flex items-start gap-6 rounded-lg border border-dark-outline bg-midnight-navy/60 px-7 py-4';
      row.innerHTML =
        '<span class="font-numeric text-mono-lg text-data-teal w-12 shrink-0">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div class="flex-1">' +
        '<h3 class="font-academic text-headline-md text-warm-off-white font-semibold">' + item[0] + '</h3>' +
        '<p class="font-academic text-body-lg text-dark-on-surface-variant mt-1">' + item[1] + '</p>' +
        '</div>';
      container.appendChild(row);
    });
    if (!reducedMotion && typeof gsap !== 'undefined') {
      gsap.fromTo(container.children, { opacity: 0, x: -26 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.07, ease: 'power2.out' });
    } else {
      Array.prototype.forEach.call(container.children, function (c) { c.style.opacity = 1; });
    }
  }

  /* --- Slide 04: metode --- */
  var METHOD = [
    ['Pengumpulan & Pemahaman Data', 'Identifikasi sumber, periode, variabel, dan unit pengamatan setiap tabel BNPB, termasuk berkas sementara 2026.'],
    ['Audit Kualitas', 'Memeriksa tipe data, nilai kosong, konsistensi kategori & wilayah, dugaan duplikasi, serta selisih agregasi nasional–provinsi.'],
    ['Pra-pemrosesan', 'Menormalkan label kategori dan format waktu, menyiapkan tabel analitik sesuai granularitas tanpa mengubah total secara arbitrer.'],
    ['Pengolahan SQL', 'SQLite untuk query pengelompokan menurut tahun, jenis, dan wilayah; hasil agregasi dicocokkan dengan perhitungan Python.'],
    ['Exploratory Data Analysis', 'Perkembangan frekuensi tahunan, distribusi kategori & provinsi, serta indikator dampak dengan interpretasi sesuai cakupan.'],
    ['Pemodelan', 'Deret waktu hidrometeorologi nasional 2010–2025 dengan Naive, Moving Average 3 tahun, dan Regresi Linear Tren.'],
    ['Evaluasi', 'Expanding-window walk-forward 2016–2024, metrik MAE/RMSE, holdout 2025, lalu refit untuk proyeksi 2026.'],
    ['Dashboard & Validasi', 'Integrasi ke aplikasi web BencanaLens, pemeriksaan konsistensi tampilan, filter, dan pemisahan status data.']
  ];
  var TOOLKIT = ['Python & Pandas', 'SQLite & SQL', 'Scikit-learn', 'Shapely', 'Google Colab', 'Plotly', 'Vercel', 'Manifest & Kamus Data'];

  function buildMethod() {
    var wrap = $('#method-steps');
    METHOD.forEach(function (m, i) {
      var c = document.createElement('div');
      c.className = 'step-card rounded-lg border border-dark-outline bg-midnight-navy/60 p-5' + (i === 0 ? ' active' : '');
      c.innerHTML =
        '<div class="flex items-center justify-between mb-3">' +
        '<span class="font-numeric text-mono-md text-data-teal">TAHAP ' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="material-symbols-outlined text-data-teal">arrow_forward</span></div>' +
        '<h3 class="font-academic text-body-lg font-semibold text-warm-off-white leading-snug">' + m[0] + '</h3>';
      c.addEventListener('click', function () {
        $$('.step-card', wrap).forEach(function (x) { x.classList.remove('active'); });
        c.classList.add('active');
        showMethodDetail(i);
      });
      wrap.appendChild(c);
    });
    showMethodDetail(0);
    var tk = $('#toolkit-row');
    TOOLKIT.forEach(function (t) {
      var s = document.createElement('span');
      s.className = 'font-numeric text-mono-sm px-4 py-2 rounded-full border border-dark-outline text-muted-cyan bg-midnight-navy/60';
      s.textContent = t;
      tk.appendChild(s);
    });
  }
  function showMethodDetail(i) {
    var box = $('#method-detail');
    box.innerHTML =
      '<div class="flex items-start gap-5">' +
      '<span class="font-numeric text-display-lg text-data-teal leading-none">' + String(i + 1).padStart(2, '0') + '</span>' +
      '<div><h3 class="font-academic text-headline-md text-warm-off-white font-semibold">' + METHOD[i][0] + '</h3>' +
      '<p class="font-academic text-body-lg text-dark-on-surface-variant mt-2 max-w-6xl">' + METHOD[i][1] + '</p></div></div>';
    if (!reducedMotion && typeof gsap !== 'undefined') gsap.from(box, { opacity: 0, y: 14, duration: 0.4, ease: 'power2.out' });
  }

  /* --- Slide 05: audit --- */
  var AUDIT_CARDS = [
    ['57', 'Berkas sumber', '16 CSV • 37 PDF • 2 GeoJSON • 1 Excel • 1 Infografis', 'data-teal'],
    ['2.667', 'Baris tabel fakta', '144 kombinasi tahun–jenis • 608 provinsi–tahun', 'muted-cyan'],
    ['14 / 16', 'Tahun berselisih', 'Hanya 2015 & 2020 cocok; selisih terbesar 10 (2018)', 'disaster-amber'],
    ['2.414', 'Baris aktual 2026', '24 baris dalam 12 kelompok kandidat duplikasi — tidak ada yang dihapus', 'provisional-blue']
  ];
  var AUDIT_FINDINGS = [
    ['Selisih agregatif', 'Rekap nasional 50.242 vs agregat provinsi 50.288 — selisih 46 kejadian tidak dipaksa disamakan.'],
    ['Granularitas dijaga', 'Analisis nasional memakai tabel nasional; analisis spasial memakai tabel provinsi.'],
    ['Status data 2026', 'PREVIEW_INTERNAL_BELUM_FINAL — baris sumber bukan jumlah kejadian unik terverifikasi.']
  ];
  function buildAudit() {
    var wrap = $('#audit-cards');
    AUDIT_CARDS.forEach(function (c) {
      var el = document.createElement('div');
      el.className = 'rounded-lg border border-dark-outline bg-midnight-navy/60 p-6';
      el.innerHTML =
        '<div class="font-numeric text-display-lg text-' + c[3] + '">' + c[0] + '</div>' +
        '<div class="font-academic text-body-lg font-semibold text-warm-off-white mt-1">' + c[1] + '</div>' +
        '<p class="font-academic text-body-md text-dark-on-surface-variant mt-2 leading-relaxed">' + c[2] + '</p>';
      wrap.appendChild(el);
    });
    var f = $('#audit-findings');
    AUDIT_FINDINGS.forEach(function (x, i) {
      var el = document.createElement('div');
      el.className = 'rounded-lg border border-dark-outline bg-midnight-navy/60 p-5 flex-1';
      el.innerHTML =
        '<span class="font-numeric text-mono-sm text-disaster-amber uppercase tracking-widest">Temuan ' + (i + 1) + '</span>' +
        '<h3 class="font-academic text-body-lg font-semibold text-warm-off-white mt-2">' + x[0] + '</h3>' +
        '<p class="font-academic text-body-md text-dark-on-surface-variant mt-1.5 leading-relaxed">' + x[1] + '</p>';
      f.appendChild(el);
    });
  }

  /* --- Slide 06: KPI tren --- */
  var TREND_KPIS = [
    ['Total historis', '50.242', 'kejadian 2010–2025', 'warm-off-white'],
    ['Rerata tahunan', '3.140,13', 'kejadian / tahun', 'data-teal'],
    ['Maksimum', '5.402', 'tahun 2021', 'disaster-amber'],
    ['Minimum', '1.619', 'tahun 2011', 'muted-cyan'],
    ['YoY 2025', '+36,15%', 'vs 2024 (3.472)', 'data-teal']
  ];
  function buildTrendKpis() {
    var w = $('#trend-kpis');
    TREND_KPIS.forEach(function (k) {
      var el = document.createElement('div');
      el.className = 'rounded-lg border border-dark-outline bg-midnight-navy/60 px-5 py-4 flex-1 flex flex-col justify-center';
      el.innerHTML =
        '<span class="font-numeric text-mono-sm text-dark-on-surface-variant uppercase tracking-wider">' + k[0] + '</span>' +
        '<span class="font-numeric text-mono-lg text-' + k[3] + ' mt-1">' + k[1] + '</span>' +
        '<span class="font-academic text-label-sm text-dark-on-surface-variant">' + k[2] + '</span>';
      w.appendChild(el);
    });
  }

  /* --- Slide 07: catatan kategori --- */
  var CAT_NOTES = [
    ['Dominasi dua kategori', 'Banjir (17.048) + cuaca ekstrem (14.114) = 31.162 kejadian atau 62,02% dari total historis.'],
    ['Enam kategori hidro', 'Banjir, cuaca ekstrem, tanah longsor, karhutla, kekeringan, gelombang pasang/abrasi → 49.765 (99,05%).'],
    ['Pergeseran rerata', 'Rerata seluruh kejadian naik dari 2.304,80 (2010–2019) menjadi 4.532,33 per tahun (2020–2025).'],
    ['Bukan ukuran risiko', 'Komposisi berdasarkan data terkomilasi — bukan probabilitas bahaya, keparahan, atau risiko.']
  ];
  function buildCatNotes() {
    var w = $('#category-notes');
    CAT_NOTES.forEach(function (n, i) {
      var el = document.createElement('div');
      el.className = 'rounded-lg border border-dark-outline bg-midnight-navy/60 p-5 flex-1';
      el.innerHTML =
        '<span class="font-numeric text-mono-sm text-data-teal uppercase tracking-widest">0' + (i + 1) + '</span>' +
        '<h3 class="font-academic text-body-lg font-semibold text-warm-off-white mt-1.5">' + n[0] + '</h3>' +
        '<p class="font-academic text-body-md text-dark-on-surface-variant mt-1.5 leading-relaxed">' + n[1] + '</p>';
      w.appendChild(el);
    });
  }

  /* --- Slide 08: catatan spasial --- */
  var SPATIAL_NOTES = {
    a: [
      ['Peringkat 2010–2019', 'Jawa Tengah memimpin dengan rerata 535,30 kejadian/tahun, diikuti Jawa Barat 350,90.'],
      ['Konsentrasi top-5', 'Lima provinsi teratas menyumbang 61,14% dari total agregat provinsi pada periode ini.'],
      ['Basis pengukuran', 'Rerata tahunan pada 32 label non-Papua agar perbandingan periode tetap setara.']
    ],
    b: [
      ['Peringkat 2020–2025', 'Jawa Barat naik ke posisi pertama (835,33), Jawa Tengah turun ke kedua (554,33).'],
      ['Distribusi menyebar', 'Pangsa top-5 turun ke 48,13% — penurunan 13,01 poin persentase dari periode sebelumnya.'],
      ['Kenaikan peringkat', 'Riau naik 12 peringkat, Kalimantan Tengah & Sulawesi Tengah naik 9–12 peringkat.']
    ],
    c: [
      ['Hidrometeorologi 2025', 'Jawa Barat 582, Riau 396, Jawa Timur 384 — total enam jenis hidro mencapai 4.691.'],
      ['Dimensi jenis terbatas', 'Provinsi–jenis hanya tersedia pada 2025 (342 kombinasi), bukan sepanjang 2010–2024.'],
      ['Bukan peta risiko', 'Frekuensi tercatat tidak menunjukkan kerawanan; warna kosong berarti tidak terpadankan.']
    ]
  };
  function buildSpatialNotes(key) {
    var w = $('#spatial-notes');
    w.innerHTML = '';
    SPATIAL_NOTES[key].forEach(function (n) {
      var el = document.createElement('div');
      el.className = 'rounded-lg border border-dark-outline bg-midnight-navy/60 p-5 flex-1';
      el.innerHTML =
        '<h3 class="font-academic text-body-lg font-semibold text-data-teal">' + n[0] + '</h3>' +
        '<p class="font-academic text-body-md text-dark-on-surface-variant mt-2 leading-relaxed">' + n[1] + '</p>';
      w.appendChild(el);
    });
    if (!reducedMotion && typeof gsap !== 'undefined') gsap.fromTo(w.children, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.08, ease: 'power2.out' });
    else Array.prototype.forEach.call(w.children, function (c) { c.style.opacity = 1; });
  }

  /* --- Slide 09: dampak --- */
  var IMPACT_NOTES = [
    ['Tahun puncak berbeda', 'Penduduk terdampak & rumah rusak memuncak pada 2018; pengungsi pada 2020; faskes & rumah ibadat pada 2021.'],
    ['Tidak dijumlahkan', 'Satuan dan definisi berbeda — korban, pengungsi, dan kerusakan tidak disatukan menjadi satu skor.'],
    ['Nilai kosong ≠ nol', 'Kosong berarti tidak tercatat/tidak tersedia; tidak diimputasi menjadi nol tanpa definisi BNPB.'],
    ['Akumulasi bukan individu', '64.406.644 "penduduk terdampak" adalah jumlah catatan indikator, bukan jumlah individu unik.']
  ];
  function buildImpact() {
    var w = $('#impact-2025');
    IMPACT_2025.forEach(function (k) {
      var el = document.createElement('div');
      el.className = 'rounded-lg border border-dark-outline bg-midnight-navy/60 p-6';
      el.innerHTML =
        '<span class="font-numeric text-mono-sm text-dark-on-surface-variant uppercase tracking-wider">' + k.k + ' • 2025</span>' +
        '<div class="font-numeric text-display-lg text-' + k.c + ' mt-2" data-count="' + k.v + '">0</div>' +
        '<span class="font-numeric text-mono-sm text-muted-cyan">' + k.unit + '</span>' +
        '<p class="font-academic text-body-md text-dark-on-surface-variant mt-2 leading-relaxed">' + k.note + '</p>';
      w.appendChild(el);
    });
    var n = $('#impact-notes');
    IMPACT_NOTES.forEach(function (x, i) {
      var el = document.createElement('div');
      el.className = 'rounded-lg border border-dark-outline bg-midnight-navy/60 p-4 flex-1';
      el.innerHTML =
        '<span class="font-numeric text-mono-sm text-disaster-amber uppercase tracking-widest">Prinsip ' + (i + 1) + '</span>' +
        '<h3 class="font-academic text-body-lg font-semibold text-warm-off-white mt-1.5">' + x[0] + '</h3>' +
        '<p class="font-academic text-body-md text-dark-on-surface-variant mt-1.5 leading-relaxed">' + x[1] + '</p>';
      n.appendChild(el);
    });
  }

  /* --- Slide 10: panel peramalan --- */
  function renderForecastPanel(model) {
    var m = METRICS[model];
    var p = $('#forecast-panel');
    p.innerHTML =
      '<div class="rounded-lg border border-data-teal/70 bg-data-teal/10 p-5">' +
      '<span class="font-numeric text-mono-sm text-data-teal uppercase tracking-widest">Model terpilih</span>' +
      '<h3 class="font-academic text-headline-md text-warm-off-white font-semibold mt-1">' + model + '</h3>' +
      '<p class="font-academic text-body-md text-dark-on-surface-variant mt-1.5">Dipilih sebelum melihat holdout 2025; unggul terbatas atas Naive (MAE hanya 2,47% lebih rendah).</p></div>' +
      '<div class="grid grid-cols-2 gap-4">' +
      metricBox('MAE', fmt(m.mae, 2), 'kejadian', 'data-teal') +
      metricBox('RMSE', fmt(m.rmse, 2), 'kejadian', 'muted-cyan') +
      metricBox('Bias', fmt(m.bias, 2), 'galat bertanda', 'disaster-amber') +
      metricBox('WAPE', fmt(m.wape, 2) + '%', 'galat relatif', 'provisional-blue') +
      '</div>' +
      '<div class="rounded-lg border border-dark-outline bg-midnight-navy/60 p-5 flex-1">' +
      '<span class="font-numeric text-mono-sm text-disaster-amber uppercase tracking-widest">Holdout 2025</span>' +
      '<div class="font-numeric text-mono-lg text-warm-off-white mt-1.5">' + fmt(m.holdout, 2) + ' <span class="text-body-md text-dark-on-surface-variant">galat absolut</span></div>' +
      '<p class="font-academic text-body-md text-dark-on-surface-variant mt-2">Aktual 2025 = 4.691 kejadian hidro. Satu tahun pengujian bukan jaminan kestabilan jangka panjang.</p></div>';
    if (!reducedMotion && typeof gsap !== 'undefined') gsap.from(p.children, { opacity: 0, y: 16, duration: 0.4, stagger: 0.07, ease: 'power2.out' });
    else Array.prototype.forEach.call(p.children, function (c) { c.style.opacity = 1; });
  }
  function metricBox(label, val, sub, color) {
    return '<div class="rounded-lg border border-dark-outline bg-midnight-navy/60 px-4 py-3.5">' +
      '<span class="font-numeric text-mono-sm text-dark-on-surface-variant uppercase tracking-wider">' + label + '</span>' +
      '<div class="font-numeric text-mono-lg text-' + color + '">' + val + '</div>' +
      '<span class="font-academic text-label-sm text-dark-on-surface-variant">' + sub + '</span></div>';
  }
  function buildForecastBottom() {
    var w = $('#forecast-bottom');
    var items = [
      ['Proyeksi 2026 (Regresi)', '5.183', 'kejadian hidrometeorologi setahun penuh — estimasi titik, bukan aktual.', 'data-teal'],
      ['Protokol evaluasi', '9 fold × 3', '27 prediksi walk-forward 2016–2024 + holdout terpisah 2025.', 'muted-cyan'],
      ['Deret waktu', '16 observasi', 'Bukan 49.765 sampel — model kompleks sulit dievaluasi andal.', 'disaster-amber'],
      ['Batas klaim', 'Bukan peringatan dini', 'Tanpa lokasi, tanggal, jenis rinci, dampak, atau interval prediksi formal.', 'provisional-blue']
    ];
    w.innerHTML = '';
    items.forEach(function (it) {
      var el = document.createElement('div');
      el.className = 'rounded-lg border border-dark-outline bg-midnight-navy/60 px-5 py-4';
      el.innerHTML =
        '<span class="font-numeric text-mono-sm text-dark-on-surface-variant uppercase tracking-wider">' + it[0] + '</span>' +
        '<div class="font-numeric text-mono-lg text-' + it[3] + ' mt-1">' + it[1] + '</div>' +
        '<p class="font-academic text-body-md text-dark-on-surface-variant mt-1 leading-relaxed">' + it[2] + '</p>';
      w.appendChild(el);
    });
  }

  /* --- Slide 11: dashboard --- */
  var PAGES = [
    ['Login', 'Autentikasi lokal; keamanan sesi perlu diuji terpisah.'],
    ['Overview', 'Ringkasan 50.242 historis, 49.765 hidro, proyeksi 5.183, 2.414 baris 2026.'],
    ['Historical Analysis', 'Filter tahun, kelompok, jenis; KPI, tren, matriks kategori–tahun.'],
    ['Monthly Trends', '34 edisi buletin 2024–2026 berstatus kandidat hasil audit.'],
    ['Spatial Analysis', 'Peta & peringkat provinsi; peta frekuensi ≠ peta risiko.'],
    ['Impact Analysis', 'Indikator terpisah menurut satuan; nilai kosong tidak menjadi nol.'],
    ['Forecasting', 'Perbandingan 3 model, walk-forward, holdout, proyeksi 2026.'],
    ['Actual 2026', 'Snapshot 1 Jan–12 Nov 2026 dengan status preview/belum final.'],
    ['Data Quality', 'Audit, rekonsiliasi, konflik sumber, dan batas penggunaan.']
  ];
  var DASH_STATS = [
    ['10', 'Kontrol numerik utama', 'Seluruhnya sesuai acuan pipeline', 'data-teal'],
    ['22', 'Kontrol tambahan web', 'PASS pada paket data dashboard', 'muted-cyan'],
    ['75 / 1', 'QA baseline', '75 PASS, 0 FAIL, 1 NOT APPLICABLE', 'disaster-amber'],
    ['13', 'Notebook analitik', 'Seluruh tahap dijalankan; 06 direproduksi ulang', 'provisional-blue']
  ];
  function buildDashboard() {
    var w = $('#dashboard-pages');
    PAGES.forEach(function (p, i) {
      var el = document.createElement('div');
      el.className = 'page-card rounded-lg border border-dark-outline bg-midnight-navy/60 p-5';
      el.innerHTML =
        '<div class="flex items-center justify-between">' +
        '<span class="font-numeric text-mono-sm text-data-teal tracking-widest">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="material-symbols-outlined text-data-teal">dashboard</span></div>' +
        '<h3 class="font-academic text-body-lg font-semibold text-warm-off-white mt-2">' + p[0] + '</h3>' +
        '<p class="font-academic text-body-md text-dark-on-surface-variant mt-1.5 leading-relaxed">' + p[1] + '</p>';
      w.appendChild(el);
    });
    var s = $('#dashboard-stats');
    DASH_STATS.forEach(function (d) {
      var el = document.createElement('div');
      el.className = 'rounded-lg border border-dark-outline bg-midnight-navy/60 px-5 py-4';
      el.innerHTML =
        '<div class="font-numeric text-mono-lg text-' + d[3] + '">' + d[0] + '</div>' +
        '<span class="font-academic text-body-md font-semibold text-warm-off-white">' + d[1] + '</span>' +
        '<p class="font-academic text-body-md text-dark-on-surface-variant mt-0.5">' + d[2] + '</p>';
      s.appendChild(el);
    });
  }

  /* --- Slide 12: kesimpulan / saran --- */
  var CLOSE_DATA = {
    kesimpulan: [
      ['Frekuensi historis', '50.242 kejadian (2010–2025), 49.765 di antaranya hidrometeorologi (99,05%). Fluktuasi tahunan & distribusi provinsi tidak merata — peta jumlah bukan peta risiko.'],
      ['Dampak tidak searah frekuensi', '2025: 1.666 meninggal, 10.955.315 terdampak, 1.154.803 pengungsi. Indikator tidak dijumlahkan; nilai kosong bukan nol.'],
      ['Audit sebagai hasil', '57 berkas sumber; selisih nasional–provinsi 46 kejadian; 2.414 baris 2026 dengan 24 baris kandidat duplikasi — tidak ada penghapusan otomatis.'],
      ['Model terpilih', 'Regresi Linear Tren: MAE 1.012,85 • RMSE 1.072,61 • bias −343,78 • WAPE 26,39%; holdout 2025 galat 321,22. Proyeksi 5.183 untuk 2026.'],
      ['Dashboard sebagai lapisan komunikasi', '9 halaman analitik dengan penanda status data — sarana eksplorasi, bukan sistem peringatan dini atau penetapan risiko.']
    ],
    saran: [
      ['Tata kelola & rekonsiliasi', 'Lanjutkan rekonsiliasi nasional–provinsi dengan identitas kejadian mikro, versi sumber, tanggal unduh, checksum, dan log transformasi.'],
      ['Data spasial', 'Dokumentasikan provenance, lisensi, sistem referensi koordinat, dan validasi geometri sebelum redistribusi; peta tetap diberi label bukan peta risiko.'],
      ['Kualitas data dampak', 'Lengkapi definisi indikator, satuan, cakupan waktu, dan penjelasan nilai kosong sebelum analisis risiko lanjutan.'],
      ['Evaluasi peramalan', 'Perpanjang deret waktu, uji stabilitas & sensitivitas periode latih; sampaikan ketidakpastian lewat prosedur statistik, bukan MAE/RMSE sebagai interval.'],
      ['Pengujian dashboard', 'Regresi login, navigasi, filter, visualisasi, ekspor, dan kesesuaian angka pada versi terbaru dengan bukti uji terdokumentasi.'],
      ['Reproduksibilitas', 'Simpan notebook, skrip, dependensi, manifest, checksum, dan artefak dalam struktur versi yang konsisten.']
    ]
  };
  function renderClose(container, key) {
    container.innerHTML = '';
    CLOSE_DATA[key].forEach(function (item, i) {
      var row = document.createElement('div');
      row.className = 'flex items-start gap-6 rounded-lg border border-dark-outline bg-midnight-navy/60 px-7 py-4';
      row.innerHTML =
        '<span class="font-numeric text-mono-lg text-data-teal w-10 shrink-0">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div class="flex-1 flex items-start gap-6">' +
        '<h3 class="font-academic text-body-lg font-semibold text-warm-off-white w-[360px] shrink-0">' + item[0] + '</h3>' +
        '<p class="font-academic text-body-md text-dark-on-surface-variant leading-relaxed">' + item[1] + '</p></div>';
      container.appendChild(row);
    });
    if (!reducedMotion && typeof gsap !== 'undefined') gsap.fromTo(container.children, { opacity: 0, x: -22 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out' });
    else Array.prototype.forEach.call(container.children, function (c) { c.style.opacity = 1; });
  }

  /* ---------------------------------------------------------
     8. COUNTER ANIMATION
     --------------------------------------------------------- */
  function runCounters(root) {
    $$('[data-count]', root).forEach(function (el) {
      if (el.dataset.done === '1' && root.id !== 'scene-09') return;
      var target = parseFloat(el.getAttribute('data-count'));
      var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      if (reducedMotion || typeof gsap === 'undefined') { el.textContent = fmt(target, dec) + suffix; el.dataset.done = '1'; return; }
      var obj = { v: 0 };
      gsap.to(obj, {
        v: target, duration: 1.3, ease: 'power3.out',
        onUpdate: function () { el.textContent = fmt(obj.v, dec) + suffix; },
        onComplete: function () { el.textContent = fmt(target, dec) + suffix; el.dataset.done = '1'; }
      });
    });
  }

  /* ---------------------------------------------------------
     9. RENDER CHART PER SLIDE
     --------------------------------------------------------- */
  var trendMode = 'both';
  function renderTrend() {
    var el = $('#chart-trend');
    if (!el || !el.clientWidth) return;
    var series = [];
    if (trendMode === 'both' || trendMode === 'total') series.push({ name: 'Seluruh jenis', color: '#ECA653', data: ANNUAL.map(function (a) { return a.total; }), fill: true, dots: true, width: 3.5 });
    if (trendMode === 'both' || trendMode === 'hydro') series.push({ name: 'Hidrometeorologi', color: '#16B8AA', data: ANNUAL.map(function (a) { return a.hydro; }), dots: true, width: 3 });
    lineChart(el, { labels: ANNUAL.map(function (a) { return a.y; }), series: series, max: 6000 });
  }

  var spatialMode = 'a';
  function renderSpatial() {
    var el = $('#chart-spatial');
    if (!el || !el.clientWidth) return;
    var src = spatialMode === 'a' ? PROV_A : spatialMode === 'b' ? PROV_B : PROV_C;
    var color = spatialMode === 'a' ? '#5B8FB9' : spatialMode === 'b' ? '#16B8AA' : '#ECA653';
    hbarChart(el, src.map(function (r) {
      return { label: r[0], v: r[1], color: color, extra: spatialMode === 'c' ? 'kejadian hidrometeorologi 2025' : 'rerata kejadian per tahun' };
    }), { padL: 178 });
  }

  var forecastModel = 'Regresi Linear Tren';
  function renderForecast() {
    var el = $('#chart-forecast');
    if (!el || !el.clientWidth) return;
    lineChart(el, {
      labels: WF_YEARS,
      series: [
        { name: 'Aktual', color: '#ECA653', data: WF_ACTUAL, dots: true, width: 3.5, fill: true },
        { name: forecastModel, color: '#16B8AA', data: WF[forecastModel], dots: true, width: 3, dash: true }
      ],
      max: 6000
    });
  }

  /* ---------------------------------------------------------
     10. ENGINE NAVIGASI
     --------------------------------------------------------- */
  var current = 0;
  var openingComplete = false;
  var hudTimer = null;
  var masterTl = null;

  var hud = $('#discreet-hud');

  function revealHUD() {
    if (!openingComplete) return;
    hud.style.opacity = '1';
    hud.style.pointerEvents = 'auto';
    clearTimeout(hudTimer);
    hudTimer = setTimeout(function () { hud.style.opacity = '0.35'; }, 3200);
  }
  $('#stage-root').addEventListener('mousemove', revealHUD);

  /* --- Opening cinematic (cover) --- */
  function buildAndPlayOpening() {
    openingComplete = false;
    current = 0;
    rainOpacity = 1;
    hud.style.opacity = '0';
    hud.style.pointerEvents = 'none';
    closeAgenda();

    if (masterTl) masterTl.kill();
    SLIDES.forEach(function (s, i) {
      var el = document.getElementById(s.id);
      if (i === 0) { el.style.opacity = 0; el.classList.remove('is-active'); }
      else { el.style.opacity = 0; el.classList.remove('is-active'); }
    });

    gsap.set('#scene-cover', { opacity: 0, pointerEvents: 'none' });
    gsap.set('#env-storm-far', { opacity: 1, scale: 1.08, x: 0, y: 0 });
    gsap.set('#env-cloud-left', { opacity: 0.9, x: '0%', scale: 1 });
    gsap.set('#env-cloud-right', { opacity: 0.9, x: '0%', scale: 1 });
    gsap.set('#env-flood', { opacity: 0, scale: 1.55, x: 0, y: 0 });
    gsap.set('#env-archipelago', { opacity: 0, scale: 1.45, x: 0, y: 0 });
    gsap.set('#env-archipelago-scrim', { opacity: 0 });
    gsap.set('#env-geospatial', { opacity: 0, x: 0 });
    gsap.set('#geo-scan-beam', { x: 0 });
    gsap.set('#env-dimmer', { opacity: 0 });
    gsap.set('#title-main', { y: '110%' });
    gsap.set('#title-indonesia', { opacity: 0, letterSpacing: '0.7em' });
    gsap.set('#title-research', { opacity: 0, y: 36 });
    gsap.set('#title-academic', { opacity: 0 });
    gsap.set(['#cover-top-meta', '#cover-bottom-hint'], { opacity: 0 });
    gsap.set('#lightning-flash', { opacity: 0 });

    if (typeof gsap === 'undefined' || reducedMotion) { fallbackCover(); return; }

    masterTl = gsap.timeline({
      onComplete: function () {
        openingComplete = true;
        rainOpacity = 0.08;
        $('#scene-cover').classList.add('is-active');
        $('#scene-cover').style.pointerEvents = 'auto';
        updateHUD();
        revealHUD();
      }
    });

    // Scene A — di dalam badai (0–1.8s)
    masterTl.to('#env-storm-far', { scale: 1.16, duration: 1.8, ease: 'power1.inOut' }, 0)
      .to('#lightning-flash', { opacity: 0.7, duration: 0.08, yoyo: true, repeat: 1 }, 0.5)
      .to('#lightning-flash', { opacity: 0.45, duration: 0.07, yoyo: true, repeat: 1 }, 1.15);
    // Scene B — awan terbuka, banjir terekspos (1.8–3.6s)
    masterTl.to('#env-cloud-left', { x: '-85%', opacity: 0, duration: 1.6, ease: 'power2.inOut' }, 1.8)
      .to('#env-cloud-right', { x: '85%', opacity: 0, duration: 1.6, ease: 'power2.inOut' }, 1.8)
      .to('#env-storm-far', { scale: 1.55, opacity: 0, duration: 1.6, ease: 'power2.in' }, 1.85)
      .to('#env-flood', { opacity: 1, scale: 1.14, duration: 1.9, ease: 'power2.out' }, 1.8);
    // Scene C — zoom out ke kepulauan (3.6–5.6s)
    masterTl.to('#env-flood', { scale: 0.92, opacity: 0, duration: 1.6, ease: 'power2.inOut' }, 3.6)
      .to('#env-archipelago', { opacity: 1, scale: 1.0, duration: 2.0, ease: 'power2.out' }, 3.6)
      .add(function () { rainOpacity = 0.25; }, 3.8);
    // Scene D — overlay geospasial
    masterTl.to('#env-geospatial', { opacity: 1, duration: 0.9, ease: 'power2.out' }, 5.4)
      .to('#geo-scan-beam', { x: 2200, duration: 1.1, ease: 'power1.inOut' }, 5.4);
    // Scene E — judul
    masterTl.to('#env-archipelago', { x: 150, duration: 1.2, ease: 'power3.out' }, 6.3)
      .to('#env-geospatial', { x: 150, duration: 1.2, ease: 'power3.out' }, 6.3)
      .to('#env-archipelago-scrim', { opacity: 1, duration: 1.0, ease: 'power2.out' }, 6.3)
      .set('#scene-cover', { opacity: 1 }, 6.3)
      .to('#title-main', { y: '0%', duration: 0.55, ease: 'power3.out' }, 6.4)
      .to('#title-indonesia', { opacity: 1, letterSpacing: '0.42em', duration: 0.55, ease: 'power2.out' }, 6.6)
      .to('#title-research', { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 6.8)
      .to('#title-academic', { opacity: 1, duration: 0.45, ease: 'power2.out' }, 7.0)
      .to(['#cover-top-meta', '#cover-bottom-hint'], { opacity: 1, duration: 0.4 }, 7.1);
  }

  function fallbackCover() {
    $('#env-storm-far').style.opacity = '0';
    $('#env-cloud-left').style.opacity = '0';
    $('#env-cloud-right').style.opacity = '0';
    $('#env-flood').style.opacity = '0';
    var arch = $('#env-archipelago');
    arch.style.opacity = '1';
    arch.style.transform = 'translate3d(150px,0,0) scale(1)';
    $('#env-archipelago-scrim').style.opacity = '1';
    var geo = $('#env-geospatial');
    geo.style.opacity = '1';
    geo.style.transform = 'translate3d(150px,0,0)';
    var c = $('#scene-cover');
    c.style.opacity = '1'; c.style.pointerEvents = 'auto'; c.classList.add('is-active');
    $('#title-main').style.transform = 'translateY(0%)';
    var indo = $('#title-indonesia'); indo.style.opacity = '1'; indo.style.letterSpacing = '0.42em';
    var res = $('#title-research'); res.style.opacity = '1'; res.style.transform = 'translateY(0)';
    $('#title-academic').style.opacity = '1';
    $('#cover-top-meta').style.opacity = '1';
    $('#cover-bottom-hint').style.opacity = '1';
    openingComplete = true;
    rainOpacity = 0.08;
    updateHUD();
    revealHUD();
  }

  function skipOpening() {
    if (masterTl) masterTl.progress(1);
    else fallbackCover();
  }

  /* --- Update HUD --- */
  function updateHUD() {
    var s = SLIDES[current];
    var n = String(current + 1).padStart(2, '0');
    $('#hud-slide-label').textContent = n + ' / ' + SLIDES.length + ' • ' + s.label;
    $('#hud-progress-bar').style.transform = 'scaleX(' + ((current + 1) / SLIDES.length) + ')';
    $$('#hud-dots .nav-dot').forEach(function (d, i) {
      if (i === current) { d.style.width = '18px'; d.style.background = '#16B8AA'; }
      else { d.style.width = '7px'; d.style.background = i < current ? '#69D9D1' : '#314A5A'; }
    });
    $$('#agenda-grid .agenda-item').forEach(function (a, i) {
      a.classList.toggle('current', i === current);
    });
  }

  /* --- Hook konten per slide --- */
  function activateScene(i) {
    var id = SLIDES[i].id;
    if (id === 'scene-02') {
      runCounters(document.getElementById(id));
      resetLbFocus();
      renderHistoricalChart();
      if (!reducedMotion && typeof gsap !== 'undefined') {
        gsap.from('.lb-card', { y: 46, duration: 0.6, stagger: 0.1, ease: 'power3.out', clearProps: 'transform' });
      }
    }
    if (id === 'scene-09') runCounters(document.getElementById(id));
    if (id === 'scene-05') deltaChart($('#chart-recon'), RECON);
    if (id === 'scene-06') renderTrend();
    if (id === 'scene-07') hbarChart($('#chart-categories'), CATEGORIES.map(function (c) {
      return {
        label: c.name, v: c.v, color: c.hydro ? (c.v > 7000 ? '#16B8AA' : '#69D9D1') : '#5B8FB9',
        extra: fmt(c.p, 2) + '% dari total • ' + (c.hydro ? 'kelompok hidrometeorologi' : 'non-hidrometeorologi')
      };
    }), { padL: 210, fmt: function (v) { return fmt(v, 0); } });
    if (id === 'scene-08') renderSpatial();
    if (id === 'scene-09') hbarChart($('#chart-impact'), IMPACT_HIST.map(function (k) {
      return { label: k.k, v: k.v, color: '#16B8AA', extra: k.unit };
    }), { padL: 230 });
    if (id === 'scene-10') { renderForecast(); renderForecastPanel(forecastModel); }
    if (id === 'scene-03') renderTab($('#rt-content'), 'tujuanfaat'), $$('#rt-tabs .tab-btn').forEach(function (b, i) { b.classList.toggle('active', i === 0); });
    if (id === 'scene-12') renderClose($('#close-content'), 'kesimpulan'), $$('#close-tabs .tab-btn').forEach(function (b, i) { b.classList.toggle('active', i === 0); });
    if (id === 'scene-08') buildSpatialNotes('a'), $$('#spatial-toggles .spatial-btn').forEach(function (b, i) { b.classList.toggle('active', i === 0); });
    if (id === 'scene-04') showMethodDetail(0);
  }

  /* --- Kartu Latar Belakang (slide 02): klik untuk fokus --- */
  function resetLbFocus() {
    var g = $('.lb-grid');
    if (!g) return;
    $$('.lb-card', g).forEach(function (c) { c.classList.remove('is-focus'); });
    g.classList.remove('focused');
  }
  function bindLbCards() {
    $$('.lb-card').forEach(function (c) {
      c.addEventListener('click', function () {
        var grid = c.parentElement;
        var wasFocus = c.classList.contains('is-focus');
        $$('.lb-card', grid).forEach(function (x) { x.classList.remove('is-focus'); });
        if (wasFocus) grid.classList.remove('focused');
        else { c.classList.add('is-focus'); grid.classList.add('focused'); }
      });
    });
  }
  function bindLbTabs() {
    $$('#lb-tabs .lb-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-lb-panel');
        $$('#lb-tabs .lb-tab').forEach(function (b) {
          var active = b === tab;
          b.classList.toggle('active', active);
          b.classList.toggle('border-data-teal', active);
          b.classList.toggle('text-data-teal', active);
          b.classList.toggle('border-dark-outline', !active);
          b.classList.toggle('text-warm-off-white', !active);
        });
        $$('.lb-panel').forEach(function (panel) {
          panel.classList.toggle('hidden', panel.id !== 'lb-panel-' + target);
        });
        if (target === 'background') renderHistoricalChart();
      });
    });
  }

  /* --- Transisi antar slide --- */
  function goTo(target) {
    if (target < 0) target = 0;
    if (target >= SLIDES.length) target = SLIDES.length - 1;
    if (!openingComplete && target > 0) { skipOpening(); if (target === 1) { /* lanjut */ } }
    if (target === current && openingComplete) return;

    var from = document.getElementById(SLIDES[current].id);
    var to = document.getElementById(SLIDES[target].id);
    current = target;
    updateHUD();
    revealHUD();

    if (typeof gsap === 'undefined' || reducedMotion) {
      from.style.opacity = 0; from.classList.remove('is-active');
      to.style.opacity = 1; to.classList.add('is-active');
      // Samakan keadaan latar dengan jalur animasi (redaman & scrim)
      var dimEl = document.getElementById('env-dimmer');
      var scrimEl = document.getElementById('env-archipelago-scrim');
      var archEl = document.getElementById('env-archipelago');
      var geoEl = document.getElementById('env-geospatial');
      if (target === 0) {
        if (dimEl) dimEl.style.opacity = '0';
        if (scrimEl) scrimEl.style.opacity = '1';
        if (archEl) { archEl.style.opacity = '1'; archEl.style.transform = 'translate3d(150px,0,0) scale(1)'; }
        if (geoEl) { geoEl.style.opacity = '1'; geoEl.style.transform = 'translate3d(150px,0,0)'; }
      } else {
        var dimVal = (target === 8 || target === 7) ? '0.32' : '0.5';
        if (dimEl) dimEl.style.opacity = dimVal;
        if (scrimEl) scrimEl.style.opacity = '0.85';
        if (archEl) { archEl.style.opacity = '0.38'; archEl.style.transform = 'translate3d(0,0,0) scale(1.06)'; }
        if (geoEl) { geoEl.style.opacity = (target === 7 || target === 8) ? '1' : '0.7'; geoEl.style.transform = 'translate3d(0,0,0)'; }
      }
      activateScene(target);
      return;
    }

    var tl = gsap.timeline();
    if (from !== to) {
      tl.to(from, {
        opacity: 0, y: -24, duration: 0.42, ease: 'power2.in',
        onComplete: function () { from.classList.remove('is-active'); gsap.set(from, { y: 0 }); }
      });
    }
    tl.add(function () {
      to.classList.add('is-active');
      activateScene(target);
    }, from === to ? 0 : '-=0.05');
    tl.fromTo(to, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' });
    tl.fromTo(to.children, { opacity: 0, y: 22 }, {
      opacity: 1, y: 0, duration: 0.5, stagger: 0.055, ease: 'power2.out'
    }, '-=0.35');

    // latar lingkungan per slide
    if (target === 0) {
      gsap.to('#env-archipelago', { x: 150, scale: 1.0, opacity: 1, duration: 0.9, ease: 'power2.inOut' });
      gsap.to('#env-geospatial', { x: 150, opacity: 1, duration: 0.9, ease: 'power2.inOut' });
      gsap.to('#env-dimmer', { opacity: 0, duration: 0.8 });
    } else {
      var dim = (target === 8 || target === 7) ? 0.32 : 0.5;
      gsap.to('#env-archipelago', { x: 0, scale: 1.06, opacity: 0.38, duration: 0.95, ease: 'power2.inOut' });
      gsap.to('#env-geospatial', { x: 0, opacity: (target === 7 || target === 8) ? 1 : 0.7, duration: 0.95, ease: 'power2.inOut' });
      gsap.to('#env-dimmer', { opacity: dim, duration: 0.8 });
      gsap.to('#env-archipelago-scrim', { opacity: 0.85, duration: 0.8 });
    }
  }

  /* ---------------------------------------------------------
     11. AGENDA
     --------------------------------------------------------- */
  function buildAgenda() {
    var g = $('#agenda-grid');
    SLIDES.forEach(function (s, i) {
      var el = document.createElement('div');
      el.className = 'agenda-item rounded-lg border border-dark-outline bg-midnight-navy/60 p-5';
      el.innerHTML =
        '<span class="font-numeric text-mono-sm text-data-teal tracking-widest">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<h3 class="font-academic text-body-lg font-semibold text-warm-off-white mt-1.5">' + s.title + '</h3>' +
        '<p class="font-academic text-label-sm text-dark-on-surface-variant mt-1">' + s.sub + '</p>';
      el.addEventListener('click', function () { closeAgenda(); goTo(i); });
      g.appendChild(el);
    });
  }
  function openAgenda() {
    var a = $('#agenda-overlay');
    a.style.pointerEvents = 'auto';
    if (typeof gsap !== 'undefined') gsap.to(a, { opacity: 1, duration: 0.35, ease: 'power2.out' });
    else a.style.opacity = 1;
  }
  function closeAgenda() {
    var a = $('#agenda-overlay');
    if (a.style.pointerEvents !== 'auto') return;
    a.style.pointerEvents = 'none';
    if (typeof gsap !== 'undefined') gsap.to(a, { opacity: 0, duration: 0.3, ease: 'power2.in' });
    else a.style.opacity = 0;
  }
  function toggleAgenda() {
    var a = $('#agenda-overlay');
    if (a.style.pointerEvents === 'auto') closeAgenda(); else openAgenda();
  }

  /* ---------------------------------------------------------
     12. EVENT HANDLERS
     --------------------------------------------------------- */
  $('#btn-next').addEventListener('click', function () { goTo(current + 1); });
  $('#btn-prev').addEventListener('click', function () { goTo(current - 1); });
  $('#btn-replay').addEventListener('click', buildAndPlayOpening);
  $('#btn-agenda').addEventListener('click', toggleAgenda);
  $('#btn-restart').addEventListener('click', buildAndPlayOpening);
  $('#btn-fullscreen').addEventListener('click', function () {
    var root = $('#stage-root');
    if (!document.fullscreenElement) { if (root.requestFullscreen) root.requestFullscreen().catch(function () {}); }
    else if (document.exitFullscreen) document.exitFullscreen().catch(function () {});
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goTo(current + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goTo(current - 1); }
    else if (e.key === ' ') {
      if (openingComplete) { e.preventDefault(); goTo(current + 1); }
      else skipOpening();
    }
    else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    else if (e.key === 'End') { e.preventDefault(); goTo(SLIDES.length - 1); }
    else if (e.key === 'f' || e.key === 'F') $('#btn-fullscreen').click();
    else if (e.key === 'r' || e.key === 'R') buildAndPlayOpening();
    else if (e.key === 'o' || e.key === 'O') toggleAgenda();
    else if (e.key === 'Escape') closeAgenda();
    else if (e.key === 's' || e.key === 'S') skipOpening();
  });

  // Tab slide 03
  $$('#rt-tabs .tab-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#rt-tabs .tab-btn').forEach(function (x) { x.classList.remove('active', 'border-data-teal', 'text-data-teal'); x.classList.add('border-dark-outline', 'text-warm-off-white'); });
      b.classList.add('active');
      b.classList.add('border-data-teal', 'text-data-teal');
      b.classList.remove('border-dark-outline', 'text-warm-off-white');
      renderTab($('#rt-content'), b.getAttribute('data-tab'));
    });
  });
  // Tab slide 12
  $$('#close-tabs .tab-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#close-tabs .tab-btn').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      renderClose($('#close-content'), b.getAttribute('data-tab'));
    });
  });
  // Toggle tren slide 06
  $$('#trend-toggles .trend-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#trend-toggles .trend-btn').forEach(function (x) { x.classList.remove('active'); x.classList.remove('text-data-teal'); x.classList.add('text-warm-off-white'); x.classList.remove('border-data-teal'); x.classList.add('border-dark-outline'); });
      b.classList.add('active', 'text-data-teal', 'border-data-teal');
      b.classList.remove('text-warm-off-white', 'border-dark-outline');
      trendMode = b.getAttribute('data-series');
      renderTrend();
    });
  });
  // Toggle spasial slide 08
  $$('#spatial-toggles .spatial-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#spatial-toggles .spatial-btn').forEach(function (x) { x.classList.remove('active', 'text-data-teal', 'border-data-teal'); x.classList.add('text-warm-off-white', 'border-dark-outline'); });
      b.classList.add('active', 'text-data-teal', 'border-data-teal');
      b.classList.remove('text-warm-off-white', 'border-dark-outline');
      spatialMode = b.getAttribute('data-period');
      renderSpatial();
      buildSpatialNotes(spatialMode);
    });
  });
  // Toggle model slide 10
  $$('#model-toggles .model-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#model-toggles .model-btn').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      forecastModel = b.getAttribute('data-model');
      renderForecast();
      renderForecastPanel(forecastModel);
    });
  });

  // Parallax pointer setelah pembuka
  $('#stage-root').addEventListener('mousemove', function (e) {
    if (!openingComplete || reducedMotion || typeof gsap === 'undefined' || current === 0) return;
    var rect = this.getBoundingClientRect();
    var nx = (e.clientX - rect.left) / rect.width - 0.5;
    var ny = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to('#env-archipelago', { x: nx * 16, y: ny * 10, duration: 0.9, ease: 'power2.out', overwrite: 'auto' });
    gsap.to('#env-geospatial', { x: nx * 26, y: ny * 16, duration: 0.9, ease: 'power2.out', overwrite: 'auto' });
  });

  // Render ulang chart saat resize stage
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (current === 5) renderTrend();
      if (current === 7) renderSpatial();
      if (current === 9) renderForecast();
      if (current === 4) deltaChart($('#chart-recon'), RECON);
      if (current === 6) activateScene(6);
      if (current === 8) activateScene(8);
    }, 220);
  });

  /* ---------------------------------------------------------
     13. INIT
     --------------------------------------------------------- */
  function init() {
    buildMethod();
    buildAudit();
    buildTrendKpis();
    buildCatNotes();
    buildImpact();
    buildForecastBottom();
    buildDashboard();
    buildAgenda();
    buildSpatialNotes('a');
    bindLbCards();
    bindLbTabs();

    // dots HUD
    var dots = $('#hud-dots');
    SLIDES.forEach(function (s, i) {
      var d = document.createElement('span');
      d.className = 'nav-dot rounded-full';
      d.style.height = '7px';
      d.style.width = i === 0 ? '18px' : '7px';
      d.style.background = i === 0 ? '#16B8AA' : '#314A5A';
      d.title = s.title;
      d.style.cursor = 'pointer';
      d.addEventListener('click', function () { goTo(i); });
      dots.appendChild(d);
    });

    renderTab($('#rt-content'), 'tujuanfaat');
    renderClose($('#close-content'), 'kesimpulan');
    renderForecastPanel(forecastModel);

    buildAndPlayOpening();

    // Deep-link: index.html#5 atau #slide-5 membuka slide tertentu
    var m = /#(?:slide-)?(\d+)/.exec(location.hash || '');
    if (m) {
      var n = Math.min(Math.max(parseInt(m[1], 10) - 1, 0), SLIDES.length - 1);
      if (n > 0) goTo(n); else skipOpening();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
