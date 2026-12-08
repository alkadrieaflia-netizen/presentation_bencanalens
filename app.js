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
    if (!el || !el.clientWidth || !el.clientHeight) return;
    var data = ANNUAL.filter(function (a) { return a.y >= 2020; });
    el.innerHTML = '';
    var W = el.clientWidth, H = el.clientHeight, padL = 44, padR = 14, padT = 26, padB = 26;
    var iw = W - padL - padR, ih = H - padT - padB;
    var min = 3200, max = 5600;
    var x = function (i) { return padL + (iw / (data.length - 1)) * i; };
    var y = function (v) { return padT + ih - ((v - min) / (max - min)) * ih; };
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, class: 'absolute inset-0' });

    [3200, 4000, 4800, 5600].forEach(function (v) {
      var gy = y(v);
      svg.appendChild(svgEl('line', { x1: padL, y1: gy, x2: W - padR, y2: gy, stroke: '#28434E', 'stroke-width': 1, 'stroke-opacity': v === 3200 ? 0.9 : 0.5 }));
      var tx = svgEl('text', { x: padL - 7, y: gy + 3.5, 'text-anchor': 'end', fill: '#9AB6C3', 'font-family': 'IBM Plex Mono', 'font-size': 9.5 });
      tx.textContent = fmt(v, 0);
      svg.appendChild(tx);
    });

    var areaD = 'M' + x(0) + ',' + (padT + ih) + data.map(function (d, i) { return ' L' + x(i) + ',' + y(d.total); }).join('') + ' L' + x(data.length - 1) + ',' + (padT + ih) + ' Z';
    svg.appendChild(svgEl('path', { d: areaD, fill: '#F3B252', 'fill-opacity': 0.08 }));

    function seriesPath(key) {
      return data.map(function (d, i) { return (i === 0 ? 'M' : ' L') + x(i) + ',' + y(d[key]); }).join('');
    }
    var totalPath = svgEl('path', { d: seriesPath('total'), fill: 'none', stroke: '#F3B252', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    var hydroPath = svgEl('path', { d: seriesPath('hydro'), fill: 'none', stroke: '#23AFA8', 'stroke-width': 2, 'stroke-dasharray': '7 6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    svg.appendChild(totalPath);
    svg.appendChild(hydroPath);

    data.forEach(function (d, i) {
      var cx = x(i), ty = y(d.total), hy = y(d.hydro);
      svg.appendChild(svgEl('circle', { cx: cx, cy: ty, r: 3.4, fill: '#08151D', stroke: '#F3B252', 'stroke-width': 2 }));
      svg.appendChild(svgEl('rect', { x: cx - 2.4, y: hy - 2.4, width: 4.8, height: 4.8, fill: '#08151D', stroke: '#23AFA8', 'stroke-width': 1.8, transform: 'rotate(45 ' + cx + ' ' + hy + ')' }));
      var tl = svgEl('text', { x: cx, y: ty - 8, 'text-anchor': 'middle', fill: '#F3B252', 'font-family': 'IBM Plex Mono', 'font-size': 10 });
      tl.textContent = fmt(d.total, 0);
      svg.appendChild(tl);
      var hl = svgEl('text', { x: cx, y: hy + 15, 'text-anchor': 'middle', fill: '#52CFC5', 'font-family': 'IBM Plex Mono', 'font-size': 10 });
      hl.textContent = fmt(d.hydro, 0);
      svg.appendChild(hl);
      var yr = svgEl('text', { x: cx, y: H - 6, 'text-anchor': 'middle', fill: '#9AB6C3', 'font-family': 'IBM Plex Mono', 'font-size': 10.5 });
      yr.textContent = d.y;
      svg.appendChild(yr);
    });

    var tip = document.createElement('div');
    tip.className = 'chart-tip';
    el.appendChild(tip);
    var step = iw / (data.length - 1);
    data.forEach(function (d, i) {
      var hit = svgEl('rect', { x: x(i) - step / 2, y: padT, width: step, height: ih, fill: 'transparent' });
      hit.addEventListener('mousemove', function (ev) {
        var br = el.getBoundingClientRect();
        tip.innerHTML = '<b>' + d.y + '</b><br>Seluruh: <strong style="color:#F3B252">' + fmt(d.total, 0) + '</strong><br>Hidrometeorologi: <strong style="color:#52CFC5">' + fmt(d.hydro, 0) + '</strong><br>Selisih: <strong>' + fmt(d.total - d.hydro, 0) + '</strong>';
        tip.style.left = Math.min(Math.max(ev.clientX - br.left + 14, 4), W - 190) + 'px';
        tip.style.top = '10px';
        tip.classList.add('on');
      });
      hit.addEventListener('mouseleave', function () { tip.classList.remove('on'); });
      svg.appendChild(hit);
    });

    el.appendChild(svg);
    if (!reducedMotion && typeof gsap !== 'undefined') {
      gsap.from([totalPath, hydroPath], { opacity: 0, duration: 0.9, ease: 'power2.out' });
    }
  }

  /* --- Slide meta + konten dinamis --- */
  var BASE_SLIDES = [
    { id: 'scene-cover', label: 'SAMPUL UTAMA', title: 'BencanaLens Indonesia', sub: 'Cover sinematik' },
    { id: 'scene-02', label: 'PENDAHULUAN', title: 'Latar Belakang', sub: 'Dinamika kejadian dan dampak bencana' },
    { id: 'scene-03', label: 'KESENJANGAN', title: 'Kesenjangan & Urgensi Penelitian', sub: 'Tantangan pemanfaatan data kebencanaan' },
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

  /* Slide 08–40: konten berbasis inventaris yang tersedia di proyek.
     Konten disarikan dari proposal dan 13 notebook yang disediakan; setiap detail
     yang tidak dapat ditelusuri diberi status eksplisit, bukan diisi data perkiraan. */
  var COLAB_LINKS = [
    { label: 'Notebook 01', url: 'https://colab.research.google.com/drive/1x0bYeaSuqWLnzekup5Oz9Yw1g33glHzx#scrollTo=831bc8c5' },
    { label: 'Notebook 02', url: 'https://colab.research.google.com/drive/1wDFOEjgSZjift98TSuQpJjom1WEeDxBl#scrollTo=560a0909' },
    { label: 'Notebook 03', url: 'https://colab.research.google.com/drive/1DJ1Vw_UyxhPUBV_BqpdDnAdixh-l4IzR#scrollTo=qLWd_ucoI8Ix' },
    { label: 'Notebook 04', url: 'https://colab.research.google.com/drive/103FfEtGKfRBvVkueu-fz9hthIGpauwFD#scrollTo=05685520' },
    { label: 'Notebook 05', url: 'https://colab.research.google.com/drive/1rMI5NchgnmGYjLOB1nPOA1Ir83WUZSdl#scrollTo=2ETVtrbSz0lm' },
    { label: 'Notebook 06', url: 'https://colab.research.google.com/drive/1j0weBlwGG0uhfKkapoSda_WV_xSiMZ8u#scrollTo=H26MQWDe0qaI' },
    { label: 'Notebook 07', url: 'https://colab.research.google.com/drive/12qnQEJ0l8RKVink-iMBnf5Pv30HZxiMv#scrollTo=2BYiG4if0vgI' },
    { label: 'Notebook 08', url: 'https://colab.research.google.com/drive/1mC6Q9RteNiowNcpYrVjed50NI0YKFdap#scrollTo=8868a72b' },
    { label: 'Notebook 09', url: 'https://colab.research.google.com/drive/1uBZDEEImxiBaeX9I25lREVlCeQEL1yRc#scrollTo=05eb16ef' },
    { label: 'Notebook 10', url: 'https://colab.research.google.com/drive/1G-UtC1HwOHjt7ZKodabLb2gTHx1oMfVL#scrollTo=493a4df3' },
    { label: 'Notebook 11', url: 'https://colab.research.google.com/drive/1oIiBirpGfFJB2Mh5C7is9lQJPwfDp99B#scrollTo=6620aef8' },
    { label: 'Notebook 12', url: 'https://colab.research.google.com/drive/1D4uUPc9N4pK_JsILLwkfAEkfyloREDPi#scrollTo=997f9579' },
    { label: 'Notebook 13', url: 'https://colab.research.google.com/drive/10mjthNxeMXspXezM5GF3ysfC7Cg4L3T4#scrollTo=99e64a79' }
  ];
  var NOTEBOOK_PROOF = {
    '01': { code: "inv=[]; dictionary=[]\nfor r in S.itertuples():\n    d=read_source(r)\n    inv.append(dict(role=r.role, rows=len(d), columns=len(d.columns)))", proof: 'Membangun inventaris berkas dan kamus kolom dari sumber yang dibaca.' },
    '02': { code: "with fitz.open(RAW/r.filename) as d:\n    t=' '.join(d[r.narrative_page-1].get_text().split())\nassert len(monthly)==34\nassert not monthly.duplicated(['year','month']).any()", proof: 'Ekstraksi PDF memakai PyMuPDF; kandidat bulanan dikontrol agar 34 observasi dan tidak duplikat per tahun-bulan.' },
    '03': { code: "v=pd.to_numeric(d[c], errors='coerce')\nrows.append(dict(role=r.role, column=c,\n    rows=len(d), missing=int(d[c].isna().sum())))", proof: 'Audit menguji keterbacaan numerik dan nilai hilang per kolom.' },
    '04': { code: "d=d.rename(columns=lambda x: re.sub(r'^(20\\d{2})\\.0$', r'\\1', str(x)))\nd[col]=old.map(cat if field=='type_col' else norm).replace('', np.nan)", proof: 'Kolom tahun dan label kategori/wilayah dinormalisasi secara terkontrol.' },
    '05': { code: "a=load('events_type_2010_2024_clean.csv')\nb=load('events_impact_type_2025_clean.csv')\nnational=pd.concat([a[['year','type','value']], b], ignore_index=True)", proof: 'Tabel analitik dibentuk melalui penggabungan tabel yang kompatibel pada dimensi tahun-jenis.' },
    '06': { code: "from shapely import make_valid\ncounts=Counter(str(f['properties'].get(code)) for f in data['features'])\nsubprocess.run([sys.executable, str(ROOT/'audit/Validasi_Lanjutan/run.py')], check=True)", proof: 'Geometri dan kode administratif diperiksa melalui pipeline validasi terpisah.' },
    '07': { code: "SELECT year, SUM(value) AS events,\nSUM(CASE WHEN type IN (...) THEN value ELSE 0 END) AS hydro_events\nFROM national_type GROUP BY year ORDER BY year", proof: 'SQL membentuk ringkasan tahunan dari satu tabel fakta dengan grain yang jelas.' },
    '08': { code: "annual=load('annual_summary_2010_2025.csv', OUT)\nannual['yoy_pct']=annual.events.pct_change()*100\nsave(annual, 'annual_eda.csv')", proof: 'EDA menghitung perubahan antar-tahun dan menyimpan artefak analitik.' },
    '09': { code: "a=load('annual_summary_2010_2025.csv', OUT)[['year','hydro_events']].sort_values('year')\nassert a.year.tolist()==list(range(2010,2026))\na['t']=a.year-2010", proof: 'Deret target dipastikan lengkap 2010–2025 sebelum dipisah menjadi development dan holdout.' },
    '10': { code: "m=LinearRegression().fit((train.year.to_numpy()-2010).reshape(-1,1), train.hydro_events)\nreturn {'Naive Forecast': train.hydro_events.iloc[-1],\n        'SMA(3)': train.hydro_events.tail(3).mean(),\n        'Regresi Linear Tren': m.predict([[year-2010]])[0]}", proof: 'Tiga kandidat dihitung dari jendela pelatihan kronologis yang sama.' },
    '11': { code: "a=load('hydrometeorological_timeseries.csv', WORK)\n# model terpilih direfit memakai observasi hingga 2025\nforecast_2026 = forecasts(a, 2026)", proof: 'Proyeksi 2026 dibentuk setelah pemilihan model dan refit historis penuh.' },
    '12': { code: "if not (RAW/'Data Bencana (1)(1).xlsx').is_file():\n    ... status='DATA_BELUM_TERSEDIA'\n    ... unique_events_verified=False", proof: 'Notebook secara eksplisit menolak membuat angka aktual ketika berkas 2026 tidak tersedia.' },
    '13': { code: "checks=[('historical_years', len(a), 16),\n        ('total_events', a.events.sum(), 50242),\n        ('hydro_events', a.hydro_events.sum(), 49765)]", proof: 'Kontrol numerik memeriksa tahun historis, total kejadian, dan total hidrometeorologi sebelum ekspor.' }
  };
  /* Cuplikan verbatim dari berkas .ipynb (baris dipilih tanpa mengubah isi). */
  var NOTEBOOK_PROOF_EXACT = {
    '01': { code: "d=read_source(r); p=RAW/r.filename; h=sha(p)\n    inv.append(dict(role=r.role,filename=r.filename,url=r.url,download_date=r.download_date,rows=len(d),columns=len(d.columns),sha256=h,hash_status='match' if r.sha256==h else 'mismatch' if r.sha256 else 'not_provided'))\n    for c in d: dictionary.append(dict(role=r.role,column=c,dtype=str(d[c].dtype),missing=int(d[c].isna().sum()),example=str(d[c].dropna().iloc[0]) if d[c].notna().any() else ''))\nsave(pd.DataFrame(inv),'source_inventory.csv'); save(pd.DataFrame(dictionary),'data_dictionary.csv')\nassert not any(x['hash_status']=='mismatch' for x in inv), 'Checksum berbeda; periksa versi sumber.'", proof: 'Setiap berkas dicatat: peran, nama file, baris×kolom, SHA-256 dan status hash. Sel terakhir menginventaris semua berkas termasuk PDF/GeoJSON dan menegaskan total 57 berkas.' },
    '02': { code: "monthly=pd.read_csv(ROOT/'audit/Audit_Lanjutan/monthly_candidates_v2.csv')\nassert len(monthly)==34 and not monthly.duplicated(['year','month']).any()\nassert all(sha(RAW/r.source_file)==r.sha256 for r in monthly.itertuples())\nassert monthly.selected_count_match.all()\nmonthly['eligible_for_model']=False\nsave(monthly,'monthly_candidates_v2.csv',WORK)", proof: 'Hasil ekstraksi PDF (sel sebelumnya memakai fitz.open + regex konteks kalimat) dikunci: tepat 34 kandidat bulanan, tanpa duplikat tahun–bulan, checksum cocok, dan eligible_for_model=False — kandidat buletin tidak dipakai melatih model.' },
    '03': { code: "for c in d:\n        v=pd.to_numeric(d[c],errors='coerce')\n        rows.append(dict(role=r.role,column=c,rows=len(d),missing=int(d[c].isna().sum()),blank=int(d[c].astype(str).str.strip().eq('').sum()),negative_numeric=int(v.lt(0).sum()),exact_duplicate_rows=int(d.duplicated(keep=False).sum())))\nsave(pd.DataFrame(rows),'data_quality_report.csv')", proof: 'Audit per kolom menghitung missing, blank, numerik negatif, dan baris duplikat persis. Audit terpisah menandai nilai pecahan DIBI sebagai PERLU_DEFINISI_AGREGASI — tidak dibulatkan diam-diam.' },
    '04': { code: "d=d.rename(columns=lambda x: re.sub(r'^(20\\d{2})\\.0$',r'\\1',str(x)))\nold=d[col].copy(); d[col]=old.map(cat if field=='type_col' else norm).replace('',pd.NA)\nfor a,b in pd.DataFrame({'old':old,'new':d[col]}).drop_duplicates().itertuples(index=False,name=None):\n    if str(a)!=str(b): logs.append(dict(role=r.role,column=col,before=a,after=b))\nsave(pd.DataFrame(logs,columns=['role','column','before','after']),'cleaning_log.csv')", proof: 'Nama kolom tahun (mis. “2020.0”) dan label kategori/wilayah dinormalisasi lewat fungsi cat()/norm(); setiap perubahan before→after tercatat di cleaning_log.csv, string kosong menjadi NA (bukan nol).' },
    '05': { code: "f=load('facts.csv'); a=f[f.role.eq('events_type_2010_2024') & f.indicator.eq('events')].copy(); b=f[f.role.eq('events_impact_type_2025') & f.indicator.eq('events')].copy()\nassert a.year.between(2010,2024).all() and b.year.eq(2025).all(); assert b.value.notna().all()\nb=b.groupby(['year','type'],as_index=False).value.sum(); national=pd.concat([a[['year','type','value']],b],ignore_index=True)\nassert not national.duplicated(['year','type']).any() and national.value.notna().all()\nassert set(national.year)==set(range(2010,2026))", proof: 'Format lebar sumber di-melt menjadi format panjang (year, type, value), lalu tabel nasional 2010–2025 disusun dari dua vintage yang kompatibel dengan kunci unik year×type.' },
    '06': { code: "from shapely.geometry import shape,mapping\nfrom shapely import make_valid\ncounts=Counter(str(f['properties'].get(code)) for f in data['features'])\nvalid=g is not None and g.is_valid and not g.is_empty\nfixed=make_valid(g) if g is not None and not valid else g\nusable=fixed is not None and fixed.is_valid and not fixed.is_empty and fixed.geom_type in ['Polygon','MultiPolygon']", proof: 'Geometri dibaca dengan shapely, diperbaiki dengan make_valid, dan hanya Polygon/MultiPolygon valid yang menjadi kandidat provinsi; sisanya QUARANTINE. Valid topologi ≠ valid administratif.' },
    '07': { code: "with sqlite3.connect(str(OUT/'bencanalens.db')) as db:\n    queries={'annual_summary_2010_2025':f\"SELECT year, SUM(value) AS events, SUM(CASE WHEN type IN ({hydro}) THEN value ELSE 0 END) AS hydro_events FROM national_type GROUP BY year ORDER BY year\",'type_summary':'SELECT type,SUM(value) AS events FROM national_type GROUP BY type ORDER BY events DESC','reconciliation':'WITH n AS (SELECT year,SUM(value) total FROM national_type GROUP BY year), p AS (SELECT year,SUM(value) total,COUNT(*)-COUNT(value) missing FROM province_year GROUP BY year) SELECT n.year,n.total national,p.total province,p.missing,n.total-p.total difference FROM n LEFT JOIN p USING(year) ORDER BY n.year'}\n    for name,q in queries.items(): save(pd.read_sql_query(q,db),name+'.csv')\npd.testing.assert_series_equal(expected,observed,check_names=False,check_dtype=False)", proof: 'Query agregasi dijalankan di SQLite lalu hasilnya dibandingkan dengan perhitungan Pandas (assert_series_equal). Selisih nasional–provinsi tetap dilaporkan lewat query reconciliation.' },
    '08': { code: "annual=load('annual_summary_2010_2025.csv',OUT); annual['yoy_pct']=annual.events.pct_change()*100; save(annual,'annual_eda.csv')\nchart(annual.set_index('year')[['events','hydro_events']].plot(title='Frekuensi tercatat per tahun',ylabel='Kejadian'),'temporal')\nt=load('type_summary.csv',OUT); chart(t.set_index('type').events.sort_values().plot.barh(title='Komposisi jenis bencana'),'categories')\np=load('province_year.csv'); heat=p.pivot(index='province',columns='year',values='value'); heat.to_csv(OUT/'province_heatmap.csv')\nprint('Total historis:',annual.events.sum(),'Subtotal hidro:',annual.hydro_events.sum())", proof: 'EDA menghitung perubahan tahunan (yoy_pct), membuat grafik tren & komposisi, serta pivot provinsi×tahun menjadi province_heatmap.csv — sumber heatmap pada slide hasil.' },
    '09': { code: "a=load('annual_summary_2010_2025.csv',OUT)[['year','hydro_events']].sort_values('year'); assert a.year.tolist()==list(range(2010,2026)); assert a.hydro_events.notna().all(); a['t']=a.year-2010\nsave(a,'hydrometeorological_timeseries.csv',WORK)\nsave(a[a.year.lt(2025)],'development_series.csv',WORK); save(a[a.year.eq(2025)],'holdout_2025.csv',WORK)\n(OUT/'validation_config.json').write_text(json.dumps({'validation_years':list(range(2016,2025)),'holdout':2025,'forecast_year':2026,'selection':'lowest MAE; RMSE tie break','sma_window':3},indent=2))", proof: 'Deret target dipastikan lengkap 16 tahun, lalu dipecah: development 2010–2024 untuk walk-forward 2016–2024 dan holdout 2025 yang dikunci terpisah. Kriteria pemilihan model tertulis: MAE terendah, RMSE sebagai tie-break.' },
    '10': { code: "def forecasts(train,year):\n    assert train.year.max()<year and len(train)>=3\n    m=LinearRegression().fit((train.year.to_numpy()-2010).reshape(-1,1),train.hydro_events)\n    return {'Naive Forecast':float(train.hydro_events.iloc[-1]),'SMA(3)':float(train.hydro_events.tail(3).mean()),'Regresi Linear Tren':float(m.predict([[year-2010]])[0])}\nfor model,pred in forecasts(train,year).items(): rows.append(dict(year=year,model=model,actual=actual,prediction=pred,error=pred-actual,train_end=int(train.year.max())))\nmetrics.append(dict(model=model,MAE=g.error.abs().mean(),RMSE=np.sqrt((g.error**2).mean()),Bias=g.error.mean(),WAPE=100*g.error.abs().sum()/g.actual.abs().sum()))", proof: 'Definisi metrik persis seperti kode: error = prediksi − aktual; MAE = mean(|error|); RMSE = sqrt(mean(error²)); Bias = mean(error); WAPE = 100·Σ|error|/Σ|aktual|. Pemilihan model = MAE terendah pada walk-forward 2016–2024 (27 prediksi).' },
    '11': { code: "a=load('hydrometeorological_timeseries.csv'); winner=json.loads((OUT/'selected_model.json').read_text())['model']; preds=forecasts(a,2026)\np=pd.DataFrame([dict(year=2026,model=k,prediction=v,selected=k==winner,status='PROYEKSI_TAHUN_PENUH') for k,v in preds.items()]); save(p,'forecast_2026.csv')\nm=LinearRegression().fit((a.year.to_numpy()-2010).reshape(-1,1),a.hydro_events)\nmeta={'selected':winner,'train_start':2010,'train_end':2025,'n':len(a),'linear_intercept':float(m.intercept_),'linear_slope':float(m.coef_[0]),'uncertainty':'MAE/RMSE historis bukan interval prediksi; 16 observasi; tidak ada prediksi lokasi/tanggal'}", proof: 'Model terpilih (dari selected_model.json) dilatih ulang pada 2010–2025 lalu memprediksi 2026; metadata mencatat intercept, slope, n=16, dan peringatan bahwa MAE/RMSE bukan interval prediksi.' },
    '12': { code: "if not (RAW/'Data Bencana (1)(1).xlsx').is_file():\n    (OUT/'actual_2026_metadata.json').write_text(json.dumps({'status':'DATA_BELUM_TERSEDIA','unique_events_verified':False}))\n    print('File aktual 2026 belum tersedia. Tidak ada angka aktual yang dibuat.')\nelse:\n    d['date']=pd.to_datetime(d[keys[0]],dayfirst=True,errors='coerce'); assert d.date.notna().all(); assert d.date.between('2026-01-01','2026-11-12').all(), 'Snapshot berbeda dari cakupan laporan; jangan memotong diam-diam.'", proof: 'Notebook menolak membuat angka bila berkas tidak ada, dan menolak rentang tanggal di luar 1 Jan–12 Nov 2026. Kelompok kandidat duplikasi dibentuk dari tanggal+jenis+kabupaten+lokasi — labelnya “kandidat”, bukan duplikasi terbukti.' },
    '13': { code: "checks=[('historical_years',len(a),16),('total_events',a.events.sum(),50242),('hydro_events',a.hydro_events.sum(),49765),('backtest_rows',len(back),27),('linear_forecast',p.loc[p.model.eq('Regresi Linear Tren'),'prediction'].iloc[0],5182.825),('linear_MAE',round(m.loc[m.model.eq('Regresi Linear Tren'),'MAE'].iloc[0],2),1012.85)]\nv=pd.DataFrame([dict(check=k,observed=x,reference=y,status='MATCH' if np.isclose(x,y,rtol=0,atol=0.0005) else 'REVIEW') for k,x,y in checks]); save(v,'validation_report.csv'); assert v.status.eq('MATCH').all(),'Perbedaan dari snapshot laporan; selesaikan atau dokumentasikan sebelum ekspor final.'", proof: 'Kontrol numerik membandingkan artefak olahan dengan nilai acuan laporan (16 tahun, 50.242, 49.765, 27 backtest, forecast 5.182,825, MAE 1.012,85) dan ekspor hanya lanjut bila semua MATCH; manifest SHA-256 dibuat sesudahnya.' }
  };
  var RESEARCH_SLIDES = [
    { n: 8, label: 'LANDASAN', title: 'Kerangka Pemikiran Penelitian', sub: 'Masalah data → kebutuhan analisis → proses Data Analytics → luaran yang dapat ditelusuri.', type: 'framework', source: 'BAB I–III / inventaris penelitian.' },
    { n: 9, label: 'LANDASAN', title: 'Pendekatan dan Desain Penelitian', sub: 'Kuantitatif non-eksperimental dengan analitik deskriptif, spasial, dan prediktif.', type: 'design', source: 'Metode yang terdokumentasi di aplikasi.' },
    { n: 10, label: 'LANDASAN', title: 'Alur Penelitian BencanaLens', sub: 'Proses end-to-end dari identifikasi masalah hingga implementasi dashboard.', type: 'workflow', source: 'Alur 13 notebook dan implementasi dashboard.' },
    { n: 11, label: 'LANDASAN', title: 'Sumber Data dan Granularitas', sub: 'Setiap sumber dipakai sesuai unit pengamatan; agregat tidak dipaksakan untuk sama.', type: 'sources', source: 'Inventaris 57 berkas sumber di aplikasi.' },
    { n: 12, label: 'LANDASAN', title: 'Teknologi dan Lingkungan Penelitian', sub: 'Pemisahan lingkungan pengolahan data dari lapisan implementasi dashboard.', type: 'technology', source: 'Teknologi yang tercantum pada deck sebelumnya.' },
    { n: 13, label: '13 NOTEBOOK', title: 'Notebook 01 — Data Understanding', sub: 'Inventaris sumber, format, atribut, periode, dan unit pengamatan.', type: 'notebook', notebook: ['01', 'Data Understanding', 'Inventaris sumber, struktur berkas, atribut, dan periode.', 'Dataset BNPB, PDF, GeoJSON, metadata.', 'Inventaris sumber dan batas penggunaan per granularitas.'] },
    { n: 14, label: '13 NOTEBOOK', title: 'Notebook 02 — Data Extraction', sub: 'Membaca sumber heterogen dan menata hasil pembacaan secara terstruktur.', type: 'notebook', notebook: ['02', 'Data Extraction', 'Ekstraksi CSV, Excel, PDF, serta GeoJSON dan standardisasi hasil baca.', 'Berkas tabular, dokumen, dan geospasial.', 'Tabel hasil ekstraksi yang siap diaudit.'] },
    { n: 15, label: '13 NOTEBOOK', title: 'Notebook 03 — Data Quality Assessment', sub: 'Menilai kelengkapan, konsistensi, duplikasi kandidat, tipe data, dan granularitas.', type: 'notebook', notebook: ['03', 'Data Quality Assessment', 'Audit kelengkapan, konsistensi, validitas, dan rekonsiliasi antarsumber.', 'Hasil ekstraksi dan metadata sumber.', 'Temuan audit; kandidat duplikasi tidak diperlakukan sebagai duplikasi definitif.'] },
    { n: 16, label: '13 NOTEBOOK', title: 'Notebook 04 — Data Cleaning', sub: 'Normalisasi kategori/wilayah, tanggal, nilai kosong, dan atribut dengan jejak perubahan.', type: 'notebook', notebook: ['04', 'Data Cleaning', 'Standardisasi label, tanggal, nama wilayah, dan dokumentasi perubahan.', 'Dataset hasil audit.', 'Dataset bersih sesuai aturan transformasi yang terdokumentasi.'] },
    { n: 17, label: '13 NOTEBOOK', title: 'Notebook 05 — Data Transformation', sub: 'Membentuk dataset analitik sesuai kebutuhan waktu, wilayah, dan kategori.', type: 'notebook', notebook: ['05', 'Data Transformation', 'Agregasi periode dan pembentukan struktur dataset analitik.', 'Dataset bersih per granularitas.', 'Tabel analitik untuk EDA, SQL, spasial, dan deret waktu.'] },
    { n: 18, label: '13 NOTEBOOK', title: 'Notebook 06 — Geospatial Processing', sub: 'Pembacaan GeoJSON, pemeriksaan geometri, dan agregasi wilayah secara terpisah.', type: 'notebook', notebook: ['06', 'Geospatial Processing', 'Validasi geometri/CRS dan pemadanan wilayah bila tersedia.', 'GeoJSON dan tabel agregat wilayah.', 'Visualisasi agregasi provinsi/kabupaten; validitas topologi ≠ validitas administratif.'] },
    { n: 19, label: '13 NOTEBOOK', title: 'Notebook 07 — SQL Data Analysis', sub: 'Query agregasi menurut waktu, wilayah, dan jenis serta pemeriksaan konsistensi hasil.', type: 'notebook', notebook: ['07', 'SQL Data Analysis', 'Pengelompokan dan pemeriksaan hasil query terhadap perhitungan lain.', 'Tabel analitik terstruktur.', 'Agregat SQL untuk mendukung EDA dan kontrol numerik.'] },
    { n: 20, label: '13 NOTEBOOK', title: 'Notebook 08 — Exploratory Data Analysis', sub: 'Distribusi frekuensi, komposisi jenis, tren, dampak, dan pola spasial.', type: 'eda', source: 'ANNUAL, CATEGORIES, PROV_A/B/C, IMPACT_* dalam app.js.' },
    { n: 21, label: '13 NOTEBOOK', title: 'Notebook 09 — Time Series Preparation', sub: 'Menyusun frekuensi nasional tahunan 2010–2025 untuk target hidrometeorologi.', type: 'timeseries', source: 'ANNUAL dalam app.js.' },
    { n: 22, label: '13 NOTEBOOK', title: 'Notebook 10 — Forecasting Model Evaluation', sub: 'Perbandingan Naive, SMA(3), dan Regresi Linear Tren melalui walk-forward.', type: 'evaluation', source: 'WF, WF_ACTUAL, dan METRICS dalam app.js.' },
    { n: 23, label: '13 NOTEBOOK', title: 'Notebook 11 — Final Forecasting 2026', sub: 'Refit model terpilih dengan historis hingga 2025 dan proyeksi sebagai estimasi.', type: 'forecast', source: 'METRICS.Regresi Linear Tren dalam app.js.' },
    { n: 24, label: '13 NOTEBOOK', title: 'Notebook 12 — Actual Data 2026 Analysis', sub: 'Data aktual sementara dipisahkan dari data latih dan evaluasi model.', type: 'actual', source: 'Status 2026 yang terdokumentasi dalam aplikasi.' },
    { n: 25, label: '13 NOTEBOOK', title: 'Notebook 13 — Data Validation and Export', sub: 'Kontrol numerik internal, validasi struktur ekspor, dan penyiapan dashboard.', type: 'validation', source: 'Dokumentasi dashboard dan audit yang tersedia.' },
    { n: 26, label: 'HASIL', title: 'Hasil Audit dan Rekonsiliasi Data', sub: 'Konflik agregasi dilaporkan sebagai temuan, bukan disamakan secara arbitrer.', type: 'audit', source: 'RECON dan AUDIT_CARDS dalam app.js.' },
    { n: 27, label: 'HASIL', title: 'Hasil Analisis Temporal', sub: 'Frekuensi 2010–2025 berfluktuasi; tren tidak membuktikan perubahan tingkat bahaya.', type: 'temporal', source: 'ANNUAL dalam app.js.' },
    { n: 28, label: 'HASIL', title: 'Hasil Komposisi Jenis Bencana', sub: 'Enam kategori hidrometeorologi mendominasi kompilasi kejadian historis.', type: 'categories', source: 'CATEGORIES dalam app.js.' },
    { n: 29, label: 'HASIL', title: 'Hasil Analisis Spasial dan Spasio-Temporal', sub: 'Sebaran frekuensi tercatat antarprovinsi; frekuensi bukan ukuran risiko.', type: 'spatial', source: 'PROV_A, PROV_B, PROV_C dalam app.js.' },
    { n: 30, label: 'HASIL', title: 'Hasil Analisis Dampak Bencana', sub: 'Indikator dampak dibaca per definisi, satuan, periode, dan cakupan masing-masing.', type: 'impact', source: 'IMPACT_2025 dan IMPACT_HIST dalam app.js.' },
    { n: 31, label: 'HASIL', title: 'Hasil Evaluasi Model', sub: 'Regresi Linear Tren memiliki MAE terendah pada evaluasi walk-forward yang terdokumentasi.', type: 'evaluation', source: 'METRICS dalam app.js.' },
    { n: 32, label: 'HASIL', title: 'Hasil Holdout 2025', sub: 'Holdout 2025 dilaporkan terpisah dari evaluasi walk-forward.', type: 'holdout', source: 'METRICS dan data aktual 2025 dalam app.js.' },
    { n: 33, label: 'HASIL', title: 'Proyeksi Frekuensi Bencana 2026', sub: 'Estimasi model untuk frekuensi nasional tahunan hidrometeorologi; bukan kejadian aktual.', type: 'forecast', source: 'METRICS.Regresi Linear Tren dalam app.js.' },
    { n: 34, label: 'HASIL', title: 'Analisis Data Aktual Sementara 2026', sub: 'Snapshot 1 Januari–12 November 2026 dengan batas interpretasi yang eksplisit.', type: 'actual', source: 'Status data 2026 yang terdokumentasi dalam aplikasi.' },
    { n: 35, label: 'IMPLEMENTASI', title: 'Validasi dan Integrasi Dashboard', sub: 'Jalur ketertelusuran dari data mentah hingga lapisan visualisasi BencanaLens.', type: 'integration', source: 'Arsitektur aplikasi dan dokumentasi QA yang tersedia.' },
    { n: 36, label: 'IMPLEMENTASI', title: 'Live Demo BencanaLens', sub: 'Akses dashboard daring dan konfigurasi tautan 13 notebook Google Colab.', type: 'demo', source: 'URL dashboard dari permintaan pengguna.' },
    { n: 37, label: 'PENUTUP', title: 'Pembahasan Kritis dan Keterbatasan', sub: 'Membedakan temuan berbasis data, batas sumber, dan batas pengujian sistem.', type: 'limits', source: 'Audit dan hasil evaluasi yang terdokumentasi.' },
    { n: 38, label: 'PENUTUP', title: 'Kesimpulan dan Saran', sub: 'Sintesis hasil untuk menjawab fokus pengolahan, pola, model, dan implementasi.', type: 'conclusion', source: 'Ringkasan hasil BencanaLens.' },
    { n: 39, label: 'PENUTUP', title: 'Daftar Pustaka', sub: 'Daftar pustaka APA 7 sesuai proposal — hanya referensi yang benar-benar digunakan.', type: 'references', source: '' }
  ];
  var SLIDES = BASE_SLIDES.slice(0, 7).concat(RESEARCH_SLIDES.map(function (s) {
    return { id: 'scene-research-' + s.n, label: s.label, title: s.title, sub: s.sub, research: s };
  })).concat([BASE_SLIDES[12]]);

  function card(title, body, cls) {
    return '<article class="card ' + (cls || '') + '"><div class="mini-title">' + title + '</div><div class="body-copy mt-3">' + body + '</div></article>';
  }
  function bullets(items) { return '<ul class="bullet-list">' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function researchChart(kind, n) {
    if (kind === 'temporal' || kind === 'timeseries') return '<div id="research-chart-' + kind + '" class="research-chart"></div>';
    if (kind === 'categories') return '<div id="research-chart-categories" class="research-chart"></div>';
    if (kind === 'spatial') return '<div id="research-chart-spatial" class="research-chart"></div>';
    if (kind === 'impact') return '<div id="research-chart-impact" class="research-chart"></div>';
    if (kind === 'evaluation' || kind === 'forecast' || kind === 'holdout') return '<div id="research-chart-forecast-' + (n || 0) + '" class="research-chart"></div>';
    return '';
  }
  function researchRibbon(type) {
    if (type === 'notebook' || type === 'audit' || type === 'references') return '';
    var copy = {
      framework: ['Fokus masalah', 'Data tersebar dan granularitas berbeda', 'Prinsip', 'Analisis mengikuti unit pengamatan', 'Luaran', 'Dashboard dengan batas interpretasi'],
      design: ['Paradigma', 'Kuantitatif • non-eksperimental', 'Analitik', 'Deskriptif, spasial, prediktif', 'Batas', 'Tidak menguji kausalitas atau risiko'],
      workflow: ['Tahap', '16 langkah dari masalah hingga evaluasi', 'Kontrol', 'Audit dilakukan sebelum visualisasi', 'Data 2026', 'Dipisah dari pelatihan model'],
      sources: ['Inventaris', '57 berkas sumber', 'Kunci baca', 'Periode, atribut, dan granularitas', 'Aturan', 'Tidak menggabungkan tabel yang tak kompatibel'],
      technology: ['Analitik', 'Python, Pandas, SQL/SQLite', 'Spasial', 'GeoJSON dan validasi geometri', 'Penyajian', 'Web dashboard BencanaLens'],
      notebook: ['Bukti', 'Cuplikan berasal dari notebook sumber', 'Keluaran', 'Artefak per tahap dapat ditelusuri', 'Kegunaan', 'Menjaga proses tetap replikabel'],
      eda: ['Unit analisis', 'Agregat menurut dimensi yang tersedia', 'Visual', 'Tren, kategori, wilayah, dampak', 'Interpretasi', 'Pola bukan bukti sebab-akibat'],
      timeseries: ['Target', 'Frekuensi hidro nasional tahunan', 'Validasi', 'Walk-forward 2016–2024', 'Holdout', '2025 dipisahkan'],
      evaluation: ['Kandidat', 'Naive • SMA(3) • regresi tren', 'Metrik', 'MAE, RMSE, Bias, WAPE', 'Pemilihan', 'Berdasarkan evaluasi, bukan angka proyeksi'],
      forecast: ['Refit', 'Historis hingga 2025', 'Estimasi', '5.183 kejadian untuk 2026', 'Peringatan', 'Bukan aktual atau early warning'],
      actual: ['Periode', '1 Jan–12 Nov 2026', 'Unit', 'Baris sumber, bukan kejadian unik', 'Status', 'Perlu verifikasi dan rekonsiliasi'],
      validation: ['Kontrol', 'Numerik dan struktur ekspor', 'Pemisahan', 'Internal ≠ validasi independen', 'Tujuan', 'Dataset siap dipakai dashboard'],
      summary: ['Historis', '2010–2025', 'Fokus', 'Enam kategori hidrometeorologi', 'Komunikasi', 'Dashboard membedakan status data'],
      audit: ['Rekonsiliasi', 'Selisih ditampilkan apa adanya', 'Kandidat', 'Tidak otomatis dihapus', 'Ketertelusuran', 'Sumber dan granularity dijaga'],
      temporal: ['Puncak', '5.402 kejadian pada 2021', 'Fluktuasi', 'Bukan tren kenaikan monoton', 'Makna', 'Tidak membuktikan perubahan bahaya'],
      categories: ['Dominan', 'Banjir dan cuaca ekstrem', 'Kelompok', 'Enam kategori operasional', 'Batas', 'Komposisi ≠ risiko'],
      spatial: ['Tingkat analisis', 'Agregat provinsi', 'Perbandingan', 'Rerata periode dan frekuensi', 'Batas', 'Bukan inferensi klaster atau risiko'],
      impact: ['Satuan', 'Orang, rumah, dan unit dipisahkan', 'Cakupan', 'Mengikuti ketersediaan indikator', 'Aturan', 'Tidak membuat skor komposit'],
      holdout: ['Periode uji', '2025', 'Pemisahan', 'Bukan bagian metrik walk-forward', 'Makna', 'Satu tahun belum cukup untuk kepastian'],
      integration: ['Input', 'Dataset hasil notebook', 'Output', 'Halaman analitik dashboard', 'Validasi', 'Perlu artefak QA versi terbaru'],
      demo: ['Mulai', 'Overview dashboard', 'Eksplorasi', 'Historis → spasial → forecasting', 'Transparansi', 'Lihat penanda status data'],
      limits: ['Kualitas sumber', 'Menentukan batas kesimpulan', 'Model', 'Observasi dan galat terbatas', 'Sistem', 'Kontrol angka bukan seluruh pengujian'],
      conclusion: ['Kontribusi', 'Alur analitik dapat ditelusuri', 'Nilai utama', 'Transparansi status dan granularitas', 'Lanjutan', 'Rekonsiliasi serta evaluasi berkelanjutan'],
      references: ['Sumber', 'Daftar pustaka proposal', 'Format', 'APA sesuai dokumen', 'Catatan', '24 referensi lengkap sesuai proposal']
    }[type];
    if (!copy) return '';
    return '<div class="research-ribbon"><div><span class="mini-title">' + copy[0] + '</span><strong>' + copy[1] + '</strong></div><div><span class="mini-title">' + copy[2] + '</span><strong>' + copy[3] + '</strong></div><div><span class="mini-title">' + copy[4] + '</span><strong>' + copy[5] + '</strong></div></div>';
  }
  function renderResearchBody(s) {
    var n = s.n, type = s.type, a;
    if (type === 'references') return referencesHTML();
    if (type === 'framework') return '<div class="flex gap-5 items-stretch mt-10"><div class="flow-node"><div class="mini-title">Permasalahan</div>' + bullets(['Data tersebar dan format berbeda', 'Granularitas nasional, provinsi, bulanan, dan catatan sumber berbeda', 'Kebutuhan pola spasio-temporal serta prediksi frekuensi']) + '</div><div class="flow-arrow">→</div><div class="flow-node"><div class="mini-title">Kebutuhan Analisis</div>' + bullets(['Audit, rekonsiliasi, dan keterlacakan', 'EDA temporal, spasial, dampak', 'Evaluasi model yang transparan']) + '</div><div class="flow-arrow">→</div><div class="flow-node"><div class="mini-title">Proses Data Analytics</div>' + bullets(['Ekstraksi → pembersihan → transformasi', 'SQL, geospasial, EDA, deret waktu', 'Validasi dan ekspor dataset']) + '</div><div class="flow-arrow">→</div><div class="flow-node"><div class="mini-title">Luaran</div>' + bullets(['Informasi historis', 'Pola spasio-temporal dan dampak', 'Evaluasi model & dashboard interaktif']) + '</div></div>' + card('Pesan utama', 'BencanaLens menghubungkan proses analitik yang dapat ditelusuri dengan penyajian dashboard; dashboard bukan sistem peringatan dini.', 'mt-7 border-data-teal/60');
    if (type === 'design') return '<div class="grid grid-cols-3 gap-6 mt-9">' + card('Deskriptif', 'Menjawab <b>apa yang tercatat</b>: frekuensi, kategori, tren, dan dampak.') + card('Spasial', 'Menjawab <b>di mana frekuensi tercatat</b> pada agregasi wilayah; bukan pemetaan risiko.') + card('Prediktif', 'Mengestimasi <b>frekuensi tahunan nasional</b> melalui pembanding model sederhana.') + '</div><div class="flex gap-5 mt-5"><div class="flow-node"><div class="mini-title">Desain</div><div class="font-numeric text-data-teal" style="font-size:30px;line-height:1.1;margin-top:8px">Kuantitatif</div><p class="muted mt-2">Non-eksperimental • data sekunder</p></div><div class="flow-node"><div class="mini-title">Alur data</div><div class="body-copy mt-4">Sumber → audit → dataset analitik → analisis → validasi → dashboard</div></div><div class="flow-node status-warn"><div class="mini-title text-disaster-amber">Prinsip interpretasi</div><div class="body-copy mt-4">Fakta, interpretasi, status verifikasi, dan keterbatasan disajikan terpisah.</div></div></div>';
    if (type === 'workflow') { a = ['Identifikasi masalah & literatur', 'Tujuan dan batasan', 'Pengumpulan & pemahaman data', 'Kualitas, rekonsiliasi, cleaning', 'Transformasi, geospasial & SQL', 'EDA & persiapan deret waktu', 'Model, evaluasi, refit & proyeksi', 'Validasi, ekspor, dashboard, pengujian']; return '<div class="grid grid-cols-4 gap-4 mt-8">' + a.map(function (x, i) { return '<div class="card"><span class="font-numeric text-data-teal text-2xl">' + String(i + 1).padStart(2, '0') + '</span><p class="body-copy mt-3">' + x + '</p></div>'; }).join('') + '</div>' + card('Batas data 2026', 'Data aktual sementara 2026 adalah pendukung dashboard; tidak dipakai sebagai data pelatihan atau evaluasi model.', 'mt-6 status-warn'); }
    if (type === 'sources') return '<div class="grid grid-cols-3 gap-5 mt-8">' + card('Historis BNPB', '2010–2025 • agregat nasional/tahun/jenis. Dasar analisis frekuensi dan deret waktu.') + card('Rekap wilayah & dampak', 'Provinsi/kabupaten dan indikator dampak digunakan sesuai periode serta atribut yang tersedia.') + card('Buletin & buku tahunan', 'Sumber pembanding/dokumenter; tidak diasumsikan setara dengan catatan kejadian individual.') + card('Aktual sementara 2026', '2.414 baris sumber • 1 Jan–12 Nov 2026 • bukan total kejadian unik final.', 'status-warn') + card('GeoJSON', 'Batas wilayah untuk pemetaan agregat; pemeriksaan geometri berbeda dari validasi administratif.') + card('Metadata pembanding', 'Versi sumber, granularitas, dan status verifikasi diperlukan untuk rekonsiliasi.') + '</div>';
    if (type === 'technology') return '<div class="grid grid-cols-4 gap-5 mt-9">' + ['Python & Pandas', 'SQLite & SQL', 'Scikit-learn', 'Shapely / GeoJSON', 'Google Colab', 'Streamlit', 'HTML / CSS / JavaScript', 'Vercel'].map(function (x) { return '<div class="card"><span class="material-symbols-outlined text-data-teal text-3xl">terminal</span><p class="body-copy mt-3">' + x + '</p></div>'; }).join('') + '</div><div class="flex gap-5 mt-7"><div class="flow-node"><div class="mini-title">Lingkungan analitik</div><p class="body-copy mt-3">Notebook, Python, SQL, geospasial, dan artefak validasi.</p></div><div class="flow-arrow">→</div><div class="flow-node"><div class="mini-title">Implementasi dashboard</div><p class="body-copy mt-3">Aplikasi web BencanaLens untuk visualisasi, navigasi, dan komunikasi status data.</p></div></div>';
    if (type === 'notebook') { a = s.notebook; var proof = NOTEBOOK_PROOF_EXACT[a[0]] || NOTEBOOK_PROOF[a[0]]; return '<div class="grid grid-cols-3 gap-6 mt-8"><div class="card"><div class="mini-title">Tujuan • notebook ' + a[0] + '</div><div class="body-copy mt-3">' + a[2] + '</div></div><div class="card"><div class="mini-title">Input</div><div class="body-copy mt-3">' + a[3] + '</div></div><div class="card"><div class="mini-title">Output & alasan</div><div class="body-copy mt-3">' + a[4] + '</div></div></div><div class="grid grid-cols-5 gap-5 mt-7"><div class="col-span-3 card"><div class="mini-title">Cuplikan kode representatif • sumber notebook</div><pre>' + proof.code.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</pre></div><div class="col-span-2 card"><div class="mini-title">Fungsi & bukti</div><p class="body-copy mt-3">' + proof.proof + '</p><p class="muted mt-4">Sumber: ' + a[0] + '_' + a[1].replace(/ /g, '_') + '.ipynb</p></div></div>'; }
    if (type === 'eda') return '<div class="grid grid-cols-4 gap-5 mt-7"><div class="card"><div class="kpi-value">50.242</div><p class="muted mt-2">kejadian historis</p></div><div class="card"><div class="kpi-value">49.765</div><p class="muted mt-2">hidrometeorologi</p></div><div class="card"><div class="kpi-value">99,05%</div><p class="muted mt-2">proporsi hidrometeorologi</p></div><div class="card"><div class="kpi-value">16</div><p class="muted mt-2">observasi tahunan</p></div></div><div class="grid grid-cols-2 gap-6 mt-6">' + card('Cakupan eksplorasi', 'Tren tahunan, komposisi jenis, distribusi provinsi, dan dampak dieksplorasi dengan granularitas yang tidak dicampur.') + card('Interpretasi', 'Hasil EDA menunjukkan pola catatan data; tidak digunakan untuk menyimpulkan penyebab maupun tingkat risiko.') + '</div>';
    if (type === 'timeseries') return '<div class="grid grid-cols-4 gap-5 mt-8"><div class="card"><div class="kpi-value">2010–2025</div><p class="muted mt-2">periode observasi historis</p></div><div class="card"><div class="kpi-value">16</div><p class="muted mt-2">observasi tahunan</p></div><div class="card"><div class="kpi-value">49.765</div><p class="muted mt-2">target hidro historis</p></div><div class="card status-warn"><div class="kpi-value text-disaster-amber">2026</div><p class="muted mt-2">di luar data latih/evaluasi</p></div></div><div class="card mt-6 grow-card">' + researchChart('timeseries') + '</div>';
    if (type === 'evaluation') return '<div class="grid grid-cols-3 gap-5 mt-8">' + Object.keys(METRICS).map(function (m) { var v = METRICS[m]; return '<div class="card"><div class="mini-title">' + m + '</div><div class="kpi-value">' + fmt(v.mae, 2) + '</div><p class="muted mt-1">MAE • RMSE ' + fmt(v.rmse, 2) + '</p><p class="muted mt-2">Bias ' + fmt(v.bias, 2) + ' • WAPE ' + fmt(v.wape, 2) + '%</p></div>'; }).join('') + '</div><div class="card mt-6 grow-card">' + researchChart('evaluation', n) + '</div><p class="source-note">Walk-forward 2016–2024 dan holdout 2025 dipisahkan dalam penjelasan hasil.</p>';
    if (type === 'forecast') return '<div class="grid grid-cols-3 gap-6 mt-8"><div class="card border-data-teal/70"><div class="mini-title">Model terpilih</div><div class="body-copy mt-3">Regresi Linear Tren</div></div><div class="card"><div class="mini-title">Proyeksi 2026</div><div class="kpi-value">5.183</div><p class="muted mt-2">kejadian hidrometeorologi (estimasi titik)</p></div><div class="card status-warn"><div class="mini-title text-disaster-amber">Batas klaim</div><div class="body-copy mt-3">Bukan data aktual, prediksi lokasi/tanggal, maupun peringatan dini.</div></div></div><div class="card mt-6 grow-card">' + researchChart('forecast', n) + '</div>';
    if (type === 'actual') return '<div class="grid grid-cols-4 gap-5 mt-8"><div class="card"><div class="kpi-value">2.414</div><p class="muted mt-2">baris sumber 2026</p></div><div class="card"><div class="kpi-value">2.362</div><p class="muted mt-2">baris hidrometeorologi</p></div><div class="card"><div class="kpi-value">52</div><p class="muted mt-2">baris nonhidrometeorologi</p></div><div class="card"><div class="kpi-value">569</div><p class="muted mt-2">kombinasi agregat</p></div></div>' + card('Peringatan kualitas data', 'Cakupan 1 Januari–12 November 2026. Jumlah baris sumber tidak otomatis sama dengan jumlah kejadian unik terverifikasi; kandidat duplikasi tidak dihapus otomatis.', 'mt-7 status-warn');
    if (type === 'validation') return '<div class="flex gap-5 mt-9"><div class="flow-node"><div class="mini-title">Kontrol numerik</div><p class="body-copy mt-3">Pemeriksaan konsistensi internal hasil olah dan agregat.</p></div><div class="flow-arrow">→</div><div class="flow-node"><div class="mini-title">Struktur ekspor</div><p class="body-copy mt-3">Skema, tipe kolom, dan kesiapan dataset untuk visualisasi.</p></div><div class="flow-arrow">→</div><div class="flow-node"><div class="mini-title">Dashboard</div><p class="body-copy mt-3">Integrasi visualisasi dan status data yang dapat dilacak.</p></div></div>' + card('Batas validasi', 'Kontrol numerik internal berbeda dari validasi independen serta pengujian fungsional dashboard.', 'mt-8 status-warn');
    if (type === 'summary') return '<div class="grid grid-cols-5 gap-5 mt-9">' + [['50.242', 'kejadian historis'], ['49.765', 'hidrometeorologi'], ['99,05%', 'proporsi hidro'], ['2.414', 'baris aktual sementara 2026'], ['13', 'notebook pengolahan']].map(function (x) { return '<div class="card"><div class="kpi-value">' + x[0] + '</div><p class="muted mt-2">' + x[1] + '</p></div>'; }).join('') + '</div>';
    if (type === 'audit') return '<div class="grid grid-cols-3 gap-6 mt-8">' + card('Agregat', 'Nasional 50.242 vs agregat provinsi 50.288; selisih 46 kejadian tidak dipaksa sama.') + card('Rekonsiliasi', '14 dari 16 tahun memiliki selisih; nilai terbesar tercatat 10 pada 2018.') + card('Data 2026', '12 kelompok kandidat / 24 baris perlu pemeriksaan identitas; bukan bukti duplikasi definitif.', 'status-warn') + '</div><div class="card mt-7 grow-card"><div id="research-chart-audit" class="research-chart"></div></div>';
    if (type === 'temporal') return '<div class="grid grid-cols-4 gap-5 mt-7"><div class="card"><div class="kpi-value">5.402</div><p class="muted mt-2">puncak 2021</p></div><div class="card"><div class="kpi-value">1.619</div><p class="muted mt-2">minimum 2011</p></div><div class="card"><div class="kpi-value">3.140,13</div><p class="muted mt-2">rerata/tahun</p></div><div class="card"><div class="kpi-value">+36,15%</div><p class="muted mt-2">YoY 2025 vs 2024</p></div></div><div class="card mt-6 grow-card">' + researchChart('temporal') + '</div>';
    if (type === 'categories') return '<div class="grid grid-cols-5 gap-5 mt-7 grow-row"><div class="col-span-3 card grow-card">' + researchChart('categories') + '</div><div class="col-span-2 card"><div class="mini-title">Interpretasi</div>' + bullets(['Banjir 17.048 dan cuaca ekstrem 14.114 menjadi dua kategori terbesar.', 'Enam kategori fokus menghasilkan 49.765 kejadian hidrometeorologi.', 'Komposisi kejadian bukan probabilitas bahaya atau ukuran risiko.']) + '</div></div>';
    if (type === 'spatial') return '<div class="grid grid-cols-5 gap-6 mt-7 grow-row"><div class="col-span-3 card grow-card">' + researchChart('spatial') + '</div><div class="col-span-2 card"><div class="mini-title">Pola yang tercatat</div>' + bullets(['2010–2019: Jawa Tengah memiliki rerata tertinggi (535,30).', '2020–2025: Jawa Barat memiliki rerata tertinggi (835,33).', 'Peta/ranking menunjukkan frekuensi agregat, bukan risiko bencana.']) + '</div></div>';
    if (type === 'impact') return '<div class="grid grid-cols-4 gap-5 mt-7">' + IMPACT_2025.map(function (x) { return '<div class="card"><div class="kpi-value">' + fmt(x.v) + '</div><p class="muted mt-2">' + x.k + ' • 2025</p></div>'; }).join('') + '</div><div class="card mt-6 grow-card">' + researchChart('impact') + '</div>';
    if (type === 'holdout') return '<div class="grid grid-cols-3 gap-6 mt-9"><div class="card"><div class="mini-title">Aktual 2025</div><div class="kpi-value">4.691</div><p class="muted mt-2">kejadian hidrometeorologi</p></div><div class="card"><div class="mini-title">Regresi Linear Tren</div><div class="kpi-value">321,22</div><p class="muted mt-2">galat absolut holdout</p></div><div class="card status-warn"><div class="mini-title text-disaster-amber">Interpretasi</div><p class="body-copy mt-3">Satu tahun holdout tidak menjamin kestabilan performa jangka panjang.</p></div></div><div class="card mt-7 grow-card">' + researchChart('holdout', n) + '</div>';
    if (type === 'integration') return '<div class="flex gap-4 mt-10">' + ['Data mentah', 'Notebook & audit', 'Dataset final', 'Lapisan analitik', 'Visualisasi', 'Dashboard'].map(function (x, i) { return '<div class="flow-node"><div class="font-numeric text-data-teal">0' + (i + 1) + '</div><p class="body-copy mt-3">' + x + '</p></div>' + (i < 5 ? '<div class="flow-arrow">→</div>' : ''); }).join('') + '</div>' + card('Status validasi', 'Halaman dashboard yang terdokumentasi: Overview, Historical Analysis, Monthly Trends, Spatial Analysis, Impact Analysis, Forecasting, Actual 2026, dan Data Quality. Pengujian fungsional versi terbaru perlu dibuktikan dengan artefak QA.', 'mt-8 status-warn');
    if (type === 'demo') return '<div class="grid grid-cols-2 gap-7 mt-9"><div class="card border-data-teal/70"><div class="mini-title">Dashboard live</div><div class="body-copy mt-4">Buka Overview BencanaLens untuk memulai demonstrasi.</div><a class="inline-flex items-center gap-2 mt-6 px-5 py-3 rounded border border-data-teal text-data-teal font-numeric" target="_blank" rel="noopener" href="https://bencanalens-indonesia.vercel.app/#overview">Buka bencanalens-indonesia.vercel.app <span class="material-symbols-outlined">open_in_new</span></a><p class="muted mt-6">Urutan demo: Overview → Historical → Spatial → Forecasting → Actual 2026 → Data Quality.</p></div><div class="card" style="padding:14px"><div class="mini-title" style="margin-bottom:10px">Pratinjau web asli \u2014 Overview BencanaLens (live)</div><iframe src="https://bencanalens-indonesia.vercel.app/#overview" title="BencanaLens Overview" loading="lazy" style="width:100%;height:500px;border:1px solid #314A5A;border-radius:10px;background:#08151D"></iframe><p class="muted mt-3" style="font-size:13px">Tampilan langsung dari situs aslinya \u2014 dapat di-scroll &amp; diklik. Tautan Google Colab tiap notebook kini berada pada slide Notebook 01\u201313 itu sendiri (slide 13\u201325).</p></div></div>';
    if (type === 'limits') return '<div class="grid grid-cols-2 gap-6 mt-8"><div class="card"><div class="mini-title">Temuan penelitian</div>' + bullets(['Data historis menunjukkan dominasi hidrometeorologi.', 'Frekuensi berubah antarperiode dan wilayah.', 'Regresi Linear Tren terbaik pada metrik walk-forward yang tersedia.']) + '</div><div class="card status-warn"><div class="mini-title text-disaster-amber">Implikasi & keterbatasan</div>' + bullets(['Kualitas dan granularitas sumber membatasi keterbandingan.', 'Konflik agregasi dan 2026 sementara memerlukan status jelas.', '16 observasi tahunan serta galat model membatasi inferensi.', 'Kontrol angka tidak sama dengan validasi sistem independen.']) + '</div></div>';
    if (type === 'conclusion') return '<div class="grid grid-cols-2 gap-6 mt-8">' + card('Kesimpulan', '<ol class="bullet-list"><li>Audit dan granularitas merupakan bagian penting dari hasil.</li><li>Data memperlihatkan pola temporal dan spasial frekuensi tercatat.</li><li>Dampak harus dibaca per indikator.</li><li>Model terpilih memberi estimasi, bukan kepastian.</li><li>Dashboard mengomunikasikan hasil dan batas data.</li></ol>') + card('Saran', '<ol class="bullet-list"><li>Perkuat provenance, identitas kejadian, dan rekonsiliasi.</li><li>Perpanjang deret dan evaluasi stabilitas model.</li><li>Dokumentasikan uji dashboard versi terbaru.</li><li>Lengkapi metadata definisi indikator dan geospasial.</li></ol>', 'status-warn') + '</div>';
    if (type === 'references') return '<div class="grid grid-cols-2 gap-5 mt-7 text-[14px] leading-relaxed text-dark-on-surface-variant"><div class="card">Alexakis, T., Adamopoulou, E., Peppes, N., Daskalakis, E., & Ntouskas, G. (2025). <i>Evaluating data quality: Comparative insights on standards, methodologies, and modern software tools.</i> Electronics, 14(15), 3038. https://doi.org/10.3390/electronics14153038<br><br>Anggara, Y. Y., et al. (2026). <i>A regime-aware deep learning for long-term hydrometeorological disaster forecasting.</i> Jurnal Geografi, 23(1). https://doi.org/10.15294/jg.v23i1.49495<br><br>BNPB. (2023a). <i>Peraturan BNPB Nomor 1 Tahun 2023 tentang Satu Data Bencana.</i><br><br>BNPB. (2023b). <i>Petunjuk Pelaksanaan Nomor 7 Tahun 2023 tentang Standar Data Kejadian dan Dampak Bencana.</i></div><div class="card">Hewamalage, H., Ackermann, K., & Bergmeir, C. (2023). <i>Forecast evaluation for data scientists: Common pitfalls and best practices.</i> Data Mining and Knowledge Discovery, 37(2), 788–832. https://doi.org/10.1007/s10618-022-00894-5<br><br>Hyndman, R. J., & Athanasopoulos, G. (2021). <i>Forecasting: Principles and practice</i> (3rd ed.). OTexts.<br><br>Miller, R., et al. (2024). <i>A framework for current and new data quality dimensions.</i> Data, 9(12), 151.<br><br>Ramadhan, R., et al. (2026). <i>Spatio-temporal variability of hydrometeorological disasters in Indonesia.</i> International Journal of Disaster Risk Reduction, 143, 106256.</div></div><p class="source-note">Daftar ringkas ini disalin dari proposal yang disediakan. Lihat daftar pustaka proposal untuk referensi lengkap.</p>';
    return '<div class="card mt-10"><p class="body-copy">Konten sedang menunggu artefak sumber yang dapat diverifikasi.</p></div>';
  }
  function donutHydro() {
    var r = 54, c = 2 * Math.PI * r, hid = c * 0.9905;
    return '<div style="position:relative;width:124px;height:124px;flex-shrink:0"><svg viewBox="0 0 140 140" style="width:124px;height:124px;transform:rotate(-90deg)"><circle cx="70" cy="70" r="54" fill="none" stroke="#173541" stroke-width="15"></circle><circle cx="70" cy="70" r="54" fill="none" stroke="#16B8AA" stroke-width="15" stroke-dasharray="' + hid.toFixed(1) + ' ' + c.toFixed(1) + '"></circle></svg><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><strong style="font-family:\'IBM Plex Mono\',monospace;color:#69D9D1;font-size:20px;line-height:1">99,05%</strong><span style="font-size:9.5px;color:#94A3B8;letter-spacing:.12em;margin-top:5px">HIDRO 49.765</span></div></div>';
  }
  function researchLogBars(rows) {
    var max = 0; rows.forEach(function (r) { if (r.v > max) max = r.v; });
    var lm = Math.log10(max + 1);
    var ticks = [3, 4, 5, 6, 7].map(function (e) { return { e: e, p: (e / lm) * 100 }; });
    var tickBg = ticks.map(function (t) {
      var p = t.p.toFixed(2);
      return 'linear-gradient(90deg, transparent ' + p + '%, rgba(214,221,217,.30) ' + p + '%, rgba(214,221,217,.30) calc(' + p + '% + 1px), transparent calc(' + p + '% + 1px))';
    }).join(', ');
    var scale = '<div class="logbar-scale"><span></span><div class="scale-track">' + ticks.map(function (t) {
      return '<span class="scale-tick" style="left:' + t.p.toFixed(2) + '%">10' + ['³', '⁴', '⁵', '⁶', '⁷'][t.e - 3] + '</span>';
    }).join('') + '</div><span></span></div>';
    return '<div class="mini-title" style="margin-bottom:4px">Akumulasi indikator historis 2010–2024 <span class="log10-chip">log₁₀</span></div><p class="muted" style="font-size:13px">Satuan dan definisi berbeda antarindikator — batang hanya membantu membaca besaran; nilai eksak pada kolom kanan. Indikator tidak dijumlahkan.</p>' + scale + rows.map(function (r) {
      var w = Math.max(2.5, (Math.log10(r.v + 1) / lm) * 100);
      return '<div class="logbar-row"><span class="logbar-label">' + r.k + '</span><div class="logbar-track"><div class="logbar-fill" style="width:' + w.toFixed(1) + '%"></div><div class="logbar-ticks" style="background-image:' + tickBg + '"></div></div><span class="logbar-value">' + fmt(r.v) + '<i>' + r.unit + '</i></span></div>';
    }).join('');
  }
  function provinceHeatmap() {
    function val(list, name) { for (var i = 0; i < list.length; i++) if (list[i][0] === name) return list[i][1]; return null; }
    function mx(list) { var m = 0; list.forEach(function (x) { if (x[1] > m) m = x[1]; }); return m; }
    var names = ['Jawa Barat', 'Jawa Tengah', 'Jawa Timur', 'Aceh', 'Sumatera Utara', 'Sumatera Selatan', 'Sumatera Barat', 'Kalimantan Timur', 'Kalimantan Selatan', 'Sulawesi Selatan'];
    var mA = mx(PROV_A), mB = mx(PROV_B), mC = mx(PROV_C);
    function cell(v, m) {
      if (v === null || v === undefined) return '<td style="background:rgba(49,74,90,.35);color:#94A3B8">—</td>';
      var ratio = v / m, alpha = (0.14 + 0.8 * ratio).toFixed(2);
      return '<td style="background:rgba(22,184,170,' + alpha + ');color:' + (ratio > 0.5 ? '#08151D' : '#D6DDD9') + ';font-family:\'IBM Plex Mono\',monospace;font-weight:600">' + fmt(v, v % 1 ? 2 : 0) + '</td>';
    }
    return '<div class="mini-title">Heatmap provinsi teratas — dua periode rerata + frekuensi hidro 2025</div><table class="heat mt-3"><thead><tr><th style="text-align:left;color:#69D9D1;font-family:\'IBM Plex Mono\',monospace;font-size:12px">PROVINSI</th><th style="color:#69D9D1;font-family:\'IBM Plex Mono\',monospace;font-size:12px">RERATA 2010–2019 /TH</th><th style="color:#69D9D1;font-family:\'IBM Plex Mono\',monospace;font-size:12px">RERATA 2020–2025 /TH</th><th style="color:#69D9D1;font-family:\'IBM Plex Mono\',monospace;font-size:12px">HIDRO 2025</th></tr></thead><tbody>' + names.map(function (nm) {
      return '<tr><td style="text-align:left;background:rgba(8,21,29,.55);color:#D6DDD9">' + nm + '</td>' + cell(val(PROV_A, nm), mA) + cell(val(PROV_B, nm), mB) + cell(val(PROV_C, nm), mC) + '</tr>';
    }).join('') + '</tbody></table><p class="muted" style="font-size:12.5px;margin-top:8px">Warna dinormalisasi per kolom (kolom 2025 adalah jumlah kejadian setahun, bukan rerata). Sumber: PROV_A/B/C — Tabel 4.26–4.27.</p>';
  }
  function referencesHTML() {
    var col1 = [
      'Alexakis, T., Adamopoulou, E., Peppes, N., Daskalakis, E., &amp; Ntouskas, G. (2025). Evaluating data quality: Comparative insights on standards, methodologies, and modern software tools. <i>Electronics</i>, <i>14</i>(15), Article 3038. https://doi.org/10.3390/electronics14153038',
      'Anggara, Y. Y., Hidayatulloh, R. S., Khotimah, N., Hadi, B. S., &amp; Purwantara, S. (2026). A regime-aware deep learning for long-term hydrometeorological disaster forecasting (2008–2029): A PELT-LSTM framework applied to Indonesia. <i>Jurnal Geografi</i>, <i>23</i>(1). https://doi.org/10.15294/jg.v23i1.49495',
      'Badan Nasional Penanggulangan Bencana. (2023a). <i>Peraturan Badan Nasional Penanggulangan Bencana Nomor 1 Tahun 2023 tentang Satu Data Bencana</i>. https://jdih.bnpb.go.id/dokumen/Peraturan/perban-nomor-1-tahun-2023',
      'Badan Nasional Penanggulangan Bencana. (2023b). <i>Petunjuk Pelaksanaan Nomor 7 Tahun 2023 tentang Standar Data Kejadian dan Dampak Bencana</i>. https://jdih.bnpb.go.id/dokumen/Peraturan/juknis-nomor-7-tahun-2023',
      'Badan Nasional Penanggulangan Bencana. (2024). <i>Data Bencana Indonesia 2023</i> (Vol. 3, Tahun 2024). Pusat Data Informasi dan Komunikasi Kebencanaan. ISSN 2830-635X.',
      'Badan Nasional Penanggulangan Bencana. (2024–2026). <i>Buletin Info Bencana</i> [34 edisi bulanan: Januari 2024–Oktober 2026]. https://bnpb.go.id/',
      'Badan Nasional Penanggulangan Bencana. (2025a). <i>Data Bencana Indonesia 2024</i> (Vol. 3, Tahun 2025). Pusat Data Informasi dan Komunikasi Kebencanaan. ISSN 2830-635X.',
      'Badan Nasional Penanggulangan Bencana. (2025b). <i>Data bencana Indonesia</i> [Kompilasi dataset historis; versi dan URL individual belum terdokumentasi]. Portal Satu Data Bencana Indonesia. https://data.bnpb.go.id/',
      'Badan Nasional Penanggulangan Bencana. (2026a). <i>Data Bencana (1)(1).xlsx</i> [Snapshot catatan 1 Januari–12 November 2026; berkas penelitian].',
      'Badan Nasional Penanggulangan Bencana. (2026b). <i>Kompilasi data kejadian dan dampak bencana tahun 2025</i> [Dataset penelitian; URL individual belum terdokumentasi]. Portal Satu Data Bencana Indonesia. https://data.bnpb.go.id/',
      'Badan Nasional Penanggulangan Bencana. (t.t.-a). <i>Data dan Informasi Bencana Indonesia (DIBI)</i>. https://dibi.bnpb.go.id/',
      'Badan Nasional Penanggulangan Bencana. (t.t.-b). <i>Portal data BNPB</i> [Dataset statistik historis dan metadata]. https://data.bnpb.go.id/'
    ];
    var col2 = [
      'Géron, A. (2022). <i>Hands-on machine learning with Scikit-Learn, Keras, and TensorFlow</i> (3rd ed.). O’Reilly Media. https://www.oreilly.com/library/view/hands-on-machine-learning/9781098125967/',
      'Hewamalage, H., Ackermann, K., &amp; Bergmeir, C. (2023). Forecast evaluation for data scientists: Common pitfalls and best practices. <i>Data Mining and Knowledge Discovery</i>, <i>37</i>(2), 788–832. https://doi.org/10.1007/s10618-022-00894-5',
      'Hyndman, R. J., &amp; Athanasopoulos, G. (2021). <i>Forecasting: Principles and practice</i> (3rd ed.). OTexts. https://otexts.com/fpp3/',
      'Jones, R. L., Guha-Sapir, D., &amp; Tubeuf, S. (2022). Human and economic impacts of natural disasters: Can we trust the global data? <i>Scientific Data</i>, <i>9</i>, Article 572. https://doi.org/10.1038/s41597-022-01667-x',
      'Jones, R. L., Kharb, A., &amp; Tubeuf, S. (2023). The untold story of missing data in disaster research: A systematic review of the empirical literature utilising the Emergency Events Database (EM-DAT). <i>Environmental Research Letters</i>, <i>18</i>(10), 103006. https://doi.org/10.1088/1748-9326/acfd42',
      'McKinney, W. (2022). <i>Python for data analysis: Data wrangling with pandas, NumPy, and Jupyter</i> (3rd ed.). O’Reilly Media. https://wesmckinney.com/book/',
      'Meisenbacher, S., Turowski, M., Phipps, K., Rätz, M., Müller, D., Hagenmeyer, V., &amp; Mikut, R. (2022). Review of automated time series forecasting pipelines. <i>WIREs Data Mining and Knowledge Discovery</i>, <i>12</i>(6), e1475. https://doi.org/10.1002/widm.1475',
      'Miller, R., Whelan, H., Chrubasik, M., Whittaker, D., Duncan, P., &amp; Gregório, J. (2024). A framework for current and new data quality dimensions: An overview. <i>Data</i>, <i>9</i>(12), Article 151. https://doi.org/10.3390/data9120151',
      'Ramadhan, R., Hanif, M., Marzuki, M., Hashiguchi, H., Harjupa, W., &amp; Yusnaini, H. (2026). Spatio-temporal variability of hydrometeorological disasters in Indonesia based on national disaster risk management data. <i>International Journal of Disaster Risk Reduction</i>, <i>143</i>, Article 106256. https://doi.org/10.1016/j.ijdrr.2026.106256',
      'Strøm, E., &amp; Gundersen, O. E. (2024). Performance metrics for multi-step forecasting measuring win-loss, seasonal variance and forecast stability: An empirical study. <i>Applied Intelligence</i>, <i>54</i>, 10490–10515. https://doi.org/10.1007/s10489-024-05715-4',
      'Trializa, V., &amp; Hasan, F. N. (2026). A Tableau-based business intelligence dashboard for multidimensional analysis of natural disaster impacts in Indonesia. <i>Journal of Computers and Digital Business</i>, <i>5</i>(3), 287–299. https://doi.org/10.56427/jcbd.v5i3.1040',
      'Tumini, Nurhayati, N. E., &amp; Zaharuddin. (2025). Implementasi business intelligence dalam visualisasi data bencana banjir di Indonesia. <i>Jurnal Informasi dan Komputer</i>, <i>13</i>(2), 54–60. https://doi.org/10.35959/jik.v13i02.756'
    ];
    function col(arr) { return arr.map(function (x) { return '<p>' + x + '</p>'; }).join(''); }
    return '<div class="grid grid-cols-2 gap-5 mt-6"><div class="card ref-list" style="padding:20px 22px">' + col(col1) + '</div><div class="card ref-list" style="padding:20px 22px">' + col(col2) + '</div></div>';
  }
  function theoryCallout(s) {
    if (s.type === 'demo' || s.type === 'references') return '';
    var nb = s.notebook ? s.notebook[0] : null;
    var byNb = {
      '01': ['Provenance berkas — nama file, versi unduhan, dan checksum SHA-256 — menjaga ketertelusuran sumber sebelum analisis dimulai.', '(Badan Nasional Penanggulangan Bencana [BNPB], 2023a; Miller et al., 2024)'],
      '02': ['Ekstraksi teks dari PDF harus menyimpan bukti konteks kalimatnya agar angka tidak terlepas dari sumber dan halaman asalnya.', '(McKinney, 2022)'],
      '03': ['Dimensi kualitas data yang lazim diperiksa: kelengkapan, konsistensi, validitas tipe, dan keunikan kunci kombinasi.', '(Miller et al., 2024; Alexakis et al., 2025)'],
      '04': ['Pembersihan yang baik meninggalkan jejak perubahan before→after; string kosong diperlakukan sebagai missing (NA), bukan nol.', '(Alexakis et al., 2025)'],
      '05': ['Format panjang/tidy (satu baris per observasi: tahun × jenis × nilai) memudahkan agregasi tanpa mengubah nilai asal.', '(McKinney, 2022)'],
      '06': ['Analisis spasial pada agregasi provinsi bersifat deskriptif; jumlah kejadian suatu wilayah bukan ukuran risiko wilayah itu.', '(Ramadhan et al., 2026)'],
      '07': ['Agregasi SQL harus dilakukan pada granularitas (grain) yang jelas untuk mencegah penggandaan nilai antar-tabel.', '(McKinney, 2022; BNPB, 2023b)']
    };
    var byType = {
      framework: ['Data Analytics mengubah data mentah menjadi informasi untuk menjawab pertanyaan; dashboard adalah saluran komunikasi temuan, bukan pengganti proses validasi.', '(Tumini et al., 2025; Trializa & Hasan, 2026)'],
      design: ['Analitik deskriptif menjawab “apa yang terjadi”, analitik prediktif mengestimasi “apa yang mungkin terjadi” — keduanya tidak otomatis membuktikan sebab.', '(Hyndman & Athanasopoulos, 2021)'],
      workflow: ['Alur yang terdokumentasi dan dapat diulang (reproducible) memungkinkan setiap angka grafik ditelusuri kembali ke sumber dan transformasinya.', '(McKinney, 2022)'],
      sources: ['Tata kelola Satu Data Bencana menekankan metadata, standar data kejadian–dampak, dan interoperabilitas antar-sumber.', '(BNPB, 2023a, 2023b)'],
      technology: ['Pandas menangani wrangling tabel; scikit-learn menyediakan LinearRegression yang dipakai untuk regresi tren.', '(McKinney, 2022; Géron, 2022)'],
      notebook: ['Setiap notebook menyimpan artefak CSV/JSON agar tahap berikutnya tidak bergantung pada ingatan peneliti.', '(McKinney, 2022)'],
      eda: ['EDA mengeksplorasi pola untuk merumuskan dugaan lanjutan; pola yang terlihat belum membuktikan hubungan sebab-akibat.', '(Ramadhan et al., 2026)'],
      timeseries: ['Dengan hanya 16 observasi tahunan, evaluasi harus kronologis dan model dijaga tetap sederhana agar dapat dinilai secara andal.', '(Meisenbacher et al., 2022; Hewamalage et al., 2023)'],
      evaluation: ['Walk-forward validation melatih ulang secara kronologis; MAE, RMSE, Bias, dan WAPE membaca residu dari sudut yang berbeda sehingga dipilih bersama, bukan satu angka saja.', '(Hyndman & Athanasopoulos, 2021; Strøm & Gundersen, 2024)'],
      forecast: ['Hasil refit adalah estimasi titik (point forecast). MAE/RMSE historis bukan interval prediksi dan bukan jaminan kejadian aktual.', '(Hyndman & Athanasopoulos, 2021; Hewamalage et al., 2023)'],
      actual: ['Kepercayaan pada data bencana bergantung pada kelengkapan pelaporan dan status verifikasi; baris sumber belum tentu kejadian unik.', '(Jones et al., 2022, 2023)'],
      validation: ['Kontrol numerik internal memeriksa konsistensi keluaran pipeline; statusnya berbeda dari pengujian fungsional aplikasi yang independen.', '(Alexakis et al., 2025; Miller et al., 2024)'],
      summary: ['Proporsi 99,05% adalah komposisi kejadian yang tercatat dalam kompilasi dataset — bukan probabilitas bahaya per wilayah.', '(BNPB, 2025a; Ramadhan et al., 2026)'],
      audit: ['Selisih agregasi dilaporkan sebagai temuan audit; angka sumber tidak diubah hanya demi membuat antarsumber tampak sama.', '(Miller et al., 2024; BNPB, 2023a)'],
      temporal: ['Grafik garis membaca fluktuasi deret waktu; perubahan cakupan/pencatatan dapat ikut memengaruhi pola yang terlihat.', '(Hyndman & Athanasopoulos, 2021)'],
      categories: ['Komposisi jenis bencana adalah distribusi kejadian tercatat — terpisah dari besar dampak per kejadian.', '(Trializa & Hasan, 2026)'],
      spatial: ['Variabilitas ruang–waktu dibaca pada agregasi provinsi yang tersedia, bukan pemodelan titik kejadian atau risiko.', '(Ramadhan et al., 2026)'],
      impact: ['Indikator dampak memiliki definisi dan satuan berbeda (orang, rumah, unit) sehingga tidak dijumlahkan menjadi satu skor.', '(Jones et al., 2022; BNPB, 2026b)'],
      holdout: ['Holdout menguji model pada periode yang tidak dipakai melatih; satu titik uji memberi bukti yang terbatas sehingga dibaca bersama walk-forward.', '(Hewamalage et al., 2023)'],
      integration: ['Dashboard business intelligence mengomunikasikan analisis multidimensi dengan penanda periode, sumber, dan status data yang eksplisit.', '(Trializa & Hasan, 2026; Tumini et al., 2025)'],
      demo: ['Demonstrasi yang bertanggung jawab memisahkan data historis, snapshot sementara, dan proyeksi agar ketiganya tidak tertukar.', '(Trializa & Hasan, 2026)'],
      limits: ['Data hilang (missing) bukan berarti kejadian nol; keterbatasan pelaporan membatasi kekuatan kesimpulan.', '(Jones et al., 2023)'],
      conclusion: ['Kesimpulan yang baik menjawab rumusan masalah secara proporsional terhadap bukti, sekaligus menyatakan batasnya.', '(Hewamalage et al., 2023; Miller et al., 2024)'],
      references: ['Sitasi pada slide ini merujuk ke daftar berikut sesuai gaya APA edisi ke-7.', ('' )]
    };
    var e = (nb && byNb[nb]) || byType[s.type];
    if (!e) return '';
    return '<div class="theory-callout"><span class="material-symbols-outlined" style="color:#16B8AA;font-size:26px;flex-shrink:0">school</span><div><span class="mini-title">Landasan singkat</span><p>' + e[0] + ' <span class="cite">' + e[1] + '</span></p></div></div>';
  }
  function researchExtras(s) {
    var t = s.type;
    if (t === 'workflow') return '<div class="card mt-5" style="padding:18px 22px"><div class="mini-title">Rincian 16 tahap sesuai BAB III</div><p class="body-copy mt-2" style="font-size:16px;line-height:1.7">1 Identifikasi masalah &amp; literatur → 2 Tujuan &amp; batasan → 3 Pengumpulan data → 4 Pemahaman &amp; ekstraksi → 5 Kualitas &amp; rekonsiliasi → 6 Pembersihan &amp; transformasi → 7 Geospasial &amp; SQL → 8 EDA → 9 Persiapan deret waktu → 10 Pengembangan model → 11 Evaluasi &amp; pemilihan → 12 Refit &amp; proyeksi 2026 → 13 Validasi &amp; ekspor → 14 Implementasi dashboard → 15 Pengujian dashboard → 16 Interpretasi &amp; rekomendasi</p></div>';
    if (t === 'sources') return '<div class="chip-row"><span class="chip"><b>57</b> berkas sumber</span><span class="chip"><b>16</b> CSV</span><span class="chip"><b>37</b> PDF (termasuk 34 buletin)</span><span class="chip"><b>2</b> GeoJSON</span><span class="chip"><b>1</b> Excel</span><span class="chip"><b>1</b> infografis</span><span class="chip">SHA-256 per berkas</span></div><div class="research-interactive mt-4"><div class="mini-title">Komposisi 57 berkas · klik segmen</div><div class="seg-bar" id="research-source-mix"><button type="button" class="seg" data-src-mix="PDF" style="width:65%;background:#ECA653">PDF 37</button><button type="button" class="seg" data-src-mix="CSV" style="width:28%;background:#16B8AA">CSV 16</button><button type="button" class="seg" data-src-mix="Lainnya" style="width:7%;background:#5B8FB9">4</button></div><p id="research-source-detail" class="qa-answer">Pilih segmen untuk melihat rincian format sumber.</p></div>';
    if (t === 'technology') return '<div class="flex gap-4 mt-6"><div class="flow-node" style="padding:16px"><div class="mini-title">1 · Sumber</div><p class="body-copy mt-2" style="font-size:16px">BNPB: CSV, PDF, GeoJSON, Excel</p></div><div class="flow-arrow">→</div><div class="flow-node" style="padding:16px"><div class="mini-title">2 · Notebook 01–13</div><p class="body-copy mt-2" style="font-size:16px">Python · Pandas · SQL · Shapely · Colab</p></div><div class="flow-arrow">→</div><div class="flow-node" style="padding:16px"><div class="mini-title">3 · Dataset final</div><p class="body-copy mt-2" style="font-size:16px">CSV + bencanalens.db (SQLite) + manifest</p></div><div class="flow-arrow">→</div><div class="flow-node" style="padding:16px"><div class="mini-title">4 · Dashboard</div><p class="body-copy mt-2" style="font-size:16px">Web interaktif (Vercel)</p></div></div>';
    if (t === 'framework') return '<div class="chip-row"><span class="chip"><b>50.242</b> kejadian historis</span><span class="chip"><b>49.765</b> hidrometeorologi (99,05%)</span><span class="chip"><b>13</b> notebook</span><span class="chip"><b>16</b> observasi tahunan untuk model</span><span class="chip">Bukan sistem peringatan dini</span></div>';
    if (t === 'design') return '<div class="chip-row"><span class="chip">Bukan bukti kausal</span><span class="chip">Bukan peta risiko</span><span class="chip">Bukan peringatan dini</span><span class="chip">Fakta, interpretasi, dan batas disajikan terpisah</span></div><div class="research-interactive mt-4"><div class="chip-row" style="margin-top:0"><button type="button" class="chip-btn" data-design="d">Deskriptif</button><button type="button" class="chip-btn" data-design="s">Spasial</button><button type="button" class="chip-btn" data-design="p">Prediktif</button></div><p id="research-design-detail" class="qa-answer">Pilih jenis analitik untuk melihat pertanyaan yang dijawabnya.</p></div><div class="research-interactive mt-3"><div class="mini-title">Paradigma</div><div class="chip-row"><span class="chip">Kuantitatif • non-eksperimental</span><span class="chip">Analitik</span><span class="chip">Deskriptif, spasial, prediktif</span><span class="chip">Batas</span><span class="chip">Tidak menguji kausalitas atau risiko</span></div></div>';
    if (t === 'notebook') {
      var art = {
        '01': ['source_inventory.csv', 'data_dictionary.csv', 'all_source_inventory.csv — 57 berkas'],
        '02': ['monthly_candidates_v2.csv — 34 kandidat', 'eligible_for_model = False'],
        '03': ['data_quality_report.csv', 'dibi_fraction_audit.csv', 'official_metadata.csv'],
        '04': ['*_clean.csv per peran', 'cleaning_log.csv (before → after)'],
        '05': ['national_type.csv', 'province_year.csv', 'impact.csv', 'facts.csv'],
        '06': ['geo_audit.csv', 'province_candidate.geojson', 'audit/Validasi_Lanjutan'],
        '07': ['bencanalens.db (SQLite)', 'analysis_queries.sql', 'annual_summary_2010_2025.csv', 'reconciliation.csv'],
        '08': ['annual_eda.csv (yoy_pct)', 'province_heatmap.csv', 'impact_summary.csv', 'grafik PNG per variabel'],
        '09': ['hydrometeorological_timeseries.csv', 'development_series.csv', 'holdout_2025.csv', 'validation_config.json'],
        '10': ['walk_forward_results.csv — 27 baris', 'model_metrics.csv', 'selected_model.json: MAE terendah', 'holdout_results.csv'],
        '11': ['forecast_2026.csv', 'model_metadata.json (n=16)', 'forecast_2026.png'],
        '12': ['actual_2026_month.csv', 'actual_2026_province.csv', 'actual_2026_type.csv', 'actual_2026_combined.csv', 'actual_vs_infographic.csv'],
        '13': ['validation_report.csv — semua MATCH', 'data_manifest.json (SHA-256)', 'usage_policy.json', 'data/final/']
      }[s.notebook[0]] || [];
      var colabUrl = (COLAB_LINKS[parseInt(s.notebook[0], 10) - 1] || {}).url;
      return '<div class="chip-row">' + (colabUrl ? '<a class="chip" style="border-color:#16B8AA;background:rgba(22,184,170,.16);color:#69D9D1;text-decoration:none" href="' + colabUrl + '" target="_blank" rel="noopener"><b>Buka di Google Colab</b> — Notebook ' + s.notebook[0] + ' ↗</a>' : '') + '</div>';
    }
    if (t === 'eda') return '<div class="card mt-6 flex items-center gap-7" style="padding:20px 24px">' + donutHydro() + '<div><div class="mini-title">Dua lensa pertama EDA</div><p class="body-copy mt-2" style="font-size:17px">Kategori terbesar: <b>banjir 17.048</b> dan <b>cuaca ekstrem 14.114</b> kejadian. Rerata 2020–2025 tertinggi: <b>Jawa Barat 835,33/tahun</b>, diikuti Jawa Tengah 554,33/tahun.</p><p class="muted mt-2" style="font-size:14px">Donut: proporsi hidrometeorologi dari kompilasi historis.</p></div></div>';
    if (t === 'timeseries') return '<div class="card mt-5" style="padding:18px 22px"><div class="mini-title">Pembagian seri untuk validasi (validation_config.json)</div><div style="display:flex;height:46px;border-radius:8px;overflow:hidden;margin-top:12px"><div style="width:93.75%;background:#16B8AA;color:#08151D;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:15px">Pengembangan 2010–2024 · walk-forward 2016–2024</div><div style="width:6.25%;background:#ECA653;color:#08151D;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px">2025</div></div><p class="muted" style="font-size:13.5px;margin-top:10px">Segmen amber = holdout 2025 (1 observasi, dikunci terpisah). Proyeksi 2026 berada di luar seri historis; kriteria pemilihan: MAE terendah, tie-break RMSE.</p></div>';
    if (t === 'evaluation') return '<div class="gloss-grid">' +
      '<div class="gloss"><div class="mini-title">MAE</div><p style="font-size:14.5px;color:#D6DDD9;margin-top:6px;line-height:1.45">Rata-rata besarnya galat. Makin kecil makin baik; satuannya kejadian.</p><div class="formula">mean(|error|)</div></div>' +
      '<div class="gloss"><div class="mini-title">RMSE</div><p style="font-size:14.5px;color:#D6DDD9;margin-top:6px;line-height:1.45">Akar rata-rata galat kuadrat — galat besar dihukum lebih berat.</p><div class="formula">sqrt(mean(error²))</div></div>' +
      '<div class="gloss"><div class="mini-title">Bias</div><p style="font-size:14.5px;color:#D6DDD9;margin-top:6px;line-height:1.45">Rata-rata galat bertanda. Negatif = model cenderung terlalu rendah.</p><div class="formula">mean(error)</div></div>' +
      '<div class="gloss"><div class="mini-title">WAPE</div><p style="font-size:14.5px;color:#D6DDD9;margin-top:6px;line-height:1.45">Galat absolut sebagai persen dari total aktual — mudah dibandingkan antar-skala.</p><div class="formula">100 × Σ|error| / Σ|aktual|</div></div></div>' +
      '<p class="muted" style="font-size:13px;margin-top:9px">error = prediksi − aktual, persis seperti pada kode Notebook 10: <span style="font-family:\'JetBrains Mono\',monospace;color:#A6EEE8">MAE=g.error.abs().mean()</span>. (Hyndman &amp; Athanasopoulos, 2021; Hewamalage et al., 2023)</p>';
    if (t === 'forecast') return '<div class="card mt-5" style="padding:18px 22px"><div class="mini-title">Perbandingan proyeksi 2026 ketiga model (forecast_2026.csv)</div><table class="r-table mt-2"><thead><tr><th>Model</th><th>Proyeksi 2026 (kejadian)</th><th>Status</th></tr></thead><tbody>' + ['Regresi Linear Tren', 'Naive Forecast', 'SMA(3)'].map(function (m) { return '<tr><td>' + m + '</td><td style="font-family:\'IBM Plex Mono\',monospace;color:#69D9D1">' + fmt(METRICS[m].proj, 2) + '</td><td>' + (m === 'Regresi Linear Tren' ? '<span style="color:#16B8AA">TERPILIH — MAE terendah</span>' : 'pembanding') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    if (t === 'actual') {
      var snap = [['Meninggal', 429], ['Hilang', 21], ['Terluka', 3281], ['Rumah rusak', 158432], ['Rumah terendam', 554710], ['Fasum rusak', 8157]];
      return '<div class="mini-title" style="margin-top:20px">Dampak yang tercatat pada snapshot 2026 — jumlah catatan indikator, bukan kejadian unik</div><div class="grid grid-cols-6 gap-3 mt-3">' + snap.map(function (x) { return '<div class="card" style="padding:14px 16px"><div style="font-family:\'IBM Plex Mono\',monospace;color:#69D9D1;font-size:27px;line-height:1">' + fmt(x[1]) + '</div><p class="muted" style="font-size:13px;margin-top:7px">' + x[0] + ' tercatat</p></div>'; }).join('') + '</div><div class="chip-row"><span class="chip"><b>12</b> kelompok kandidat · <b>24</b> baris perlu pemeriksaan identitas</span><span class="chip">rows_removed = <b>0</b> — tidak ada baris dihapus otomatis</span></div>';
    }
    if (t === 'validation') {
      var chk = [['historical_years', '16'], ['total_events', '50.242'], ['hydro_events', '49.765'], ['backtest_rows', '27'], ['linear_forecast', '5.182,825'], ['linear_MAE', '1.012,85'], ['actual_rows', '2.414'], ['actual_hydro', '2.362'], ['candidate_groups', '12'], ['rows_removed', '0']];
      var rows = '';
      for (var i = 0; i < chk.length; i += 2) {
        rows += '<tr><td style="font-family:\'IBM Plex Mono\',monospace;font-size:13.5px">' + chk[i][0] + '</td><td style="font-family:\'IBM Plex Mono\',monospace;color:#69D9D1">' + chk[i][1] + ' <span style="color:#16B8AA;font-size:12px">MATCH</span></td><td style="font-family:\'IBM Plex Mono\',monospace;font-size:13.5px">' + (chk[i + 1] ? chk[i + 1][0] : '') + '</td><td style="font-family:\'IBM Plex Mono\',monospace;color:#69D9D1">' + (chk[i + 1] ? chk[i + 1][1] + ' <span style="color:#16B8AA;font-size:12px">MATCH</span>' : '') + '</td></tr>';
      }
      return '<div class="card mt-5" style="padding:18px 22px"><div class="mini-title">Checklist kontrol numerik Notebook 13 — observed vs reference</div><table class="r-table mt-2"><tbody>' + rows + '</tbody></table><p class="muted" style="font-size:13px;margin-top:8px">Ekspor hanya berlanjut bila semua status MATCH; manifest SHA-256 dibuat setelahnya.</p></div>';
    }
    if (t === 'summary') return '<div class="card mt-6" style="padding:20px 24px"><div class="mini-title">Jelajahi per tahun — klik tahun untuk membaca nilai aktualnya</div><div class="chip-row" id="year-btns">' + ANNUAL.map(function (x) { return '<button type="button" class="chip" data-year-btn="' + x.y + '">' + x.y + '</button>'; }).join('') + '</div><div id="research-chart-summary" style="height:150px;position:relative;margin-top:12px"></div><p id="research-year-detail" class="body-copy mt-3" style="font-size:17px">Klik tahun: tampil total kejadian, kejadian hidrometeorologi, dan perubahan terhadap tahun sebelumnya — dihitung langsung dari seri ANNUAL 2010–2025.</p></div>';
    if (t === 'audit') return '<div class="card mt-5" style="padding:18px 22px"><div class="mini-title">Selisih nasional − provinsi terbesar (RECON)</div><div class="chip-row">' + [['2018', '−10'], ['2019', '−8'], ['2023', '−5'], ['2022', '−4'], ['2011', '−3'], ['2014', '−3'], ['2024', '−3']].map(function (x) { return '<span class="chip"><b>' + x[0] + '</b> ' + x[1] + ' kejadian</span>'; }).join('') + '<span class="chip">Total 16 tahun: <b>−46</b> (50.242 vs 50.288)</span></div></div>';
    if (t === 'temporal') return '<div class="chip-row">' + ANNUAL.slice(9).map(function (x, i, arr) { var prev = ANNUAL[9 + i - 1]; var yoy = prev ? ((x.total - prev.total) / prev.total) * 100 : 0; return '<span class="chip"><b>' + x.y + '</b> ' + fmt(x.total) + (prev ? ' · ' + (yoy >= 0 ? '+' : '') + fmt(yoy, 1) + '%' : '') + '</span>'; }).join('') + '</div>';
    if (t === 'categories') return '<div class="card mt-5 flex items-center gap-7" style="padding:20px 24px">' + donutHydro() + '<div><div class="mini-title">Konsentrasi komposisi</div><p class="body-copy mt-2" style="font-size:17px">Banjir + cuaca ekstrem = <b>31.162 kejadian (62,02%)</b>. Tiga kategori non-hidro hanya <b>477 kejadian</b>. Donut menunjukkan hidro vs non-hidro dari total historis.</p></div></div>';
    if (t === 'spatial') return '<div class="chip-row"><button type="button" class="chip" data-prov-scope="a">Rerata 2010–2019</button><button type="button" class="chip" data-prov-scope="b">Rerata 2020–2025</button><button type="button" class="chip" data-prov-scope="c">Hidro 2025</button><span class="muted" style="font-size:13px;align-self:center">Klik untuk mengganti grafik batang di atas.</span></div><div class="card mt-4" style="padding:18px 22px">' + provinceHeatmap() + '</div>';
    if (t === 'impact') return '<div class="chip-row"><span class="chip">2025: <b>1.666</b> meninggal</span><span class="chip"><b>10.955.315</b> terdampak</span><span class="chip"><b>1.154.803</b> pengungsi</span><span class="chip"><b>281.199</b> rumah rusak</span><span class="chip">Kosong ≠ nol · tidak diimputasi</span></div>';
    if (t === 'holdout') return '<div class="card mt-5" style="padding:18px 22px"><div class="mini-title">Galat absolut holdout 2025 vs MAE walk-forward</div><table class="r-table mt-2"><thead><tr><th>Model</th><th>Galat absolut holdout 2025</th><th>MAE walk-forward 2016–2024</th></tr></thead><tbody>' + ['Regresi Linear Tren', 'SMA(3)', 'Naive Forecast'].map(function (m) { return '<tr><td>' + m + '</td><td style="font-family:\'IBM Plex Mono\',monospace;color:#69D9D1">' + fmt(METRICS[m].holdout, 2) + '</td><td style="font-family:\'IBM Plex Mono\',monospace">' + fmt(METRICS[m].mae, 2) + '</td></tr>'; }).join('') + '</tbody></table><p class="muted" style="font-size:13px;margin-top:8px">Aktual hidro 2025 = 4.691. Holdout dibaca terpisah dari metrik walk-forward; urutan terbaik pada holdout konsisten dengan pilihan model.</p></div>';
    if (t === 'integration') return '<div class="card mt-4" style="padding:16px 22px"><div class="mini-title">Status integrasi dashboard</div><p class="body-copy mt-2" style="font-size:16px;line-height:1.55">Dashboard publik di Vercel menampilkan halaman analitik yang sama dengan penanda periode dan status data. Uji browser, filter, login, dan ekspor tetap terpisah.</p></div>' + '<div class="chip-row">' + [['Login', 'autentikasi lokal'], ['Overview', 'ringkasan KPI'], ['Historical Analysis', 'tren & matriks'], ['Monthly Trends', '34 edisi kandidat'], ['Spatial Analysis', 'provinsi'], ['Impact Analysis', 'indikator terpisah'], ['Forecasting', '3 model + proyeksi'], ['Actual 2026', 'snapshot sementara'], ['Data Quality', 'audit & konflik']].map(function (x) { return '<button type="button" class="chip-btn" data-page="' + x[0] + '"><b>' + x[0] + '</b> \u2014 ' + x[1] + '</button>'; }).join('') + '</div><p id="research-page-detail" class="qa-answer">Klik halaman dashboard untuk melihat isinya.</p>';
    if (t === 'demo') return '';
    if (t === 'limits') return '<div class="research-interactive mt-5"><div class="chip-row" style="margin-top:0"><button type="button" class="chip-btn" data-qa="0">Mengapa Regresi Linear Tren?</button><button type="button" class="chip-btn" data-qa="1">Mengapa 2026 tidak masuk model?</button><button type="button" class="chip-btn" data-qa="2">Provinsi terbanyak = paling rawan?</button></div><p id="research-qa-detail" class="qa-answer">Pilih pertanyaan untuk membaca jawaban singkat berbasis bukti.</p></div>';
    if (t === 'conclusion') return '<div class="card mt-5" style="padding:18px 22px"><div class="mini-title">Jawaban atas kelima rumusan masalah</div><p style="font-size:15.5px;color:#D6DDD9;line-height:1.65;margin-top:9px"><b style="color:#69D9D1">1 Pola historis</b> — fluktuatif 2010–2025 (1.619–5.402/tahun), terpusat di Jawa pada periode awal lalu menyebar. <b style="color:#69D9D1">2 Dampak</b> — dibaca per indikator; 2025: 1.666 meninggal, 10.955.315 terdampak, 1.154.803 pengungsi. <b style="color:#69D9D1">3 Audit</b> — selisih nasional–provinsi −46 dan kandidat 2026 tidak dihapus otomatis. <b style="color:#69D9D1">4 Model</b> — Regresi Linear Tren, proyeksi 2026 ≈ 5.183 sebagai estimasi titik. <b style="color:#69D9D1">5 Dashboard</b> — memisahkan historis, snapshot sementara, dan proyeksi beserta statusnya.</p></div>';
    return '';
  }
  function buildResearchSlides() {
    var host = $('#research-slides-host');
    RESEARCH_SLIDES.forEach(function (s) {
      var section = document.createElement('section');
      section.id = 'scene-research-' + s.n;
      section.className = 'scene research-slide absolute inset-0 z-50 flex flex-col px-20 py-14 opacity-0';
      section.innerHTML = '<header class="slide-header flex items-end justify-between shrink-0"><div><div class="eyebrow">' + s.n + ' • ' + s.label + '</div><h2 class="slide-title">' + s.title + '</h2><p class="slide-subtitle">' + s.sub + '</p></div><div class="text-right"><div class="font-numeric text-mono-md text-data-teal">' + String(s.n).padStart(2, '0') + ' / ' + SLIDES.length + '</div><div class="font-numeric text-mono-sm text-dark-on-surface-variant mt-2">BENCANALENS INDONESIA</div></div></header><div class="flex-1 min-h-0 research-body">' + renderResearchBody(s) + researchExtras(s) + researchRibbon(s.type) + theoryCallout(s) + '</div><footer class="source-note shrink-0">' + (s.source ? 'Sumber / status: ' + s.source : '') + '</footer>';
      host.appendChild(section);
    });
    // Pra-padatkan slide yang isinya melebihi tinggi panggung (tanpa scroll tersembunyi)
    host.querySelectorAll('.research-body').forEach(function (h) {
      h.classList.remove('compact');
      if (h.scrollHeight > h.clientHeight + 2) h.classList.add('compact');
    });
    // Pastikan compact bekerja saat window resize / fullscreen change
    var rr = resizeRedraw;
    window.addEventListener('resize', function () {
      setTimeout(function () {
        rr();
      }, 100);
    });
    window.addEventListener('fullscreenchange', function () {
      setTimeout(function () { rr(); }, 100);
    });
  var RESEARCH_QA = [
    '<b>Mengapa Regresi Linear Tren?</b> MAE walk-forward terendah (1.012,85 vs Naive 1.038,56) — keunggulan terbatas dan dinyatakan apa adanya.',
    '<b>Mengapa 2026 tidak masuk model?</b> Snapshot parsial 1 Jan–12 Nov 2026 dengan 12 kelompok kandidat duplikasi; belum final dan tidak dipakai melatih atau mengevaluasi model.',
    '<b>Provinsi terbanyak = paling rawan?</b> Tidak. Tanpa paparan, kerentanan, dan standardisasi, yang terbaca adalah frekuensi tercatat, bukan risiko.'
  ];
  var SOURCE_MIX = {
    PDF: '<b>PDF 37</b> — termasuk 34 edisi buletin bulanan; dokumen pendukung dan pembanding, bukan catatan kejadian individual.',
    CSV: '<b>CSV 16</b> — tabel kejadian, dampak, agregat wilayah, dan keluaran notebook.',
    Lainnya: '<b>4 berkas lain</b> — 2 GeoJSON batas wilayah, 1 Excel snapshot 2026, dan 1 infografis.'
  };
  var DESIGN_DETAIL = {
    d: '<b>Deskriptif</b> — menjawab apa yang tercatat: frekuensi tahunan, komposisi jenis, tren, dan indikator dampak.',
    s: '<b>Spasial</b> — menjawab di mana frekuensi tercatat pada agregasi provinsi; bukan peta risiko.',
    p: '<b>Prediktif</b> — mengestimasi frekuensi tahunan nasional 2026 dengan tiga model sederhana; bukan peringatan dini.'
  };
  var PAGE_DETAIL = {
    Login: 'autentikasi lokal sebelum masuk dashboard.',
    Overview: 'ringkasan KPI: kejadian historis, hidrometeorologi, status 2026, dan proyeksi.',
    'Historical Analysis': 'tren tahunan, matriks provinsi–tahun, serta filter periode dan jenis.',
    'Monthly Trends': '34 edisi kandidat bulanan dari buletin; kandidat belum tentu data final.',
    'Spatial Analysis': 'agregasi provinsi: frekuensi tercatat, bukan peta risiko.',
    'Impact Analysis': 'indikator dampak dibaca terpisah menurut satuan dan cakupan.',
    Forecasting: 'tiga model sederhana, metrik walk-forward, holdout 2025, dan proyeksi 2026.',
    'Actual 2026': 'snapshot 1 Jan–12 Nov 2026; baris sumber, bukan kejadian unik final.',
    'Data Quality': 'audit kelengkapan, rekonsiliasi nasional–provinsi, dan kandidat duplikasi.'
  };
  function bindResearchExtras(sec) {
    if (!sec || sec.dataset.extrasBound) return;
    sec.dataset.extrasBound = '1';
    sec.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-src-mix],[data-page],[data-qa],[data-design]') : null;
      if (!t) return;
      var detail = null;
      if (t.hasAttribute('data-src-mix')) { detail = sec.querySelector('#research-source-detail'); if (detail) detail.innerHTML = SOURCE_MIX[t.getAttribute('data-src-mix')] || ''; }
      else if (t.hasAttribute('data-page')) { detail = sec.querySelector('#research-page-detail'); if (detail) detail.innerHTML = '<b>' + t.getAttribute('data-page') + '</b> — ' + (PAGE_DETAIL[t.getAttribute('data-page')] || ''); }
      else if (t.hasAttribute('data-qa')) { detail = sec.querySelector('#research-qa-detail'); if (detail) detail.innerHTML = RESEARCH_QA[parseInt(t.getAttribute('data-qa'), 10)] || ''; }
      else if (t.hasAttribute('data-design')) { detail = sec.querySelector('#research-design-detail'); if (detail) detail.innerHTML = DESIGN_DETAIL[t.getAttribute('data-design')] || ''; }
      if (t.parentElement) Array.prototype.forEach.call(t.parentElement.children, function (b) { b.classList.toggle('active', b === t); });
    });
  }
  function activateResearchSlide(s) {
    if (!s) return;
    // Periksa ulang setelah font/grafik siap; padatkan hanya bila perlu
    var fitHost = document.querySelector('#scene-research-' + s.n + ' .research-body');
    if (fitHost) {
      fitHost.classList.remove('compact');
      // Tambahan safety: pastikan height terukur setelah grafik render selesai
      setTimeout(function () {
        if (fitHost && fitHost.scrollHeight > fitHost.clientHeight + 2) fitHost.classList.add('compact');
      }, 200);
    }
    if (s.type === 'temporal' || s.type === 'timeseries') lineChart($('#research-chart-' + s.type), { labels: ANNUAL.map(function (x) { return x.y; }), series: [{ name: 'Seluruh jenis', color: '#ECA653', data: ANNUAL.map(function (x) { return x.total; }), fill: true, dots: true }, { name: 'Hidrometeorologi', color: '#16B8AA', data: ANNUAL.map(function (x) { return x.hydro; }), dots: true }], max: 6000 });
    if (s.type === 'categories') hbarChart($('#research-chart-categories'), CATEGORIES.map(function (x) { return { label: x.name, v: x.v, color: x.hydro ? '#16B8AA' : '#5B8FB9', extra: fmt(x.p, 2) + '%' }; }), { padL: 210 });
    if (s.type === 'spatial') {
      var chartEl = $('#research-chart-spatial');
      if (!chartEl) return '';
      hbarChart(chartEl, PROV_B.map(function (x) { return { label: x[0], v: x[1], color: '#16B8AA', extra: 'rerata kejadian/tahun, 2020–2025' }; }), { padL: 185, fmt: function (x) { return fmt(x, 2); } });
      // Catatan: frekuensi tercatat ≠ peta risiko
      var foot = chartEl.closest('.card')?.querySelector('.muted');
      if (foot) foot.innerHTML += ' <span style="font-size:12px;color:#69D9D1">• frekuensi tercatat bukan ukuran risiko. Wilayah dengan jumlah kasus tinggi bukan selalu berarti berbahaya.</span>';
    }
    if (s.type === 'impact') { var ic = $('#research-chart-impact'); if (ic) ic.innerHTML = researchLogBars(IMPACT_HIST); }
    if (s.type === 'evaluation' || s.type === 'forecast' || s.type === 'holdout') lineChart($('#research-chart-forecast-' + s.n), { labels: WF_YEARS, series: [{ name: 'Aktual', color: '#ECA653', data: WF_ACTUAL, dots: true, fill: true }, { name: 'Regresi Linear Tren', color: '#16B8AA', data: WF['Regresi Linear Tren'], dots: true, dash: true }], max: 6000 });
    if (s.type === 'audit') deltaChart($('#research-chart-audit'), RECON);
    if (s.type === 'summary') {
      var summaryChart = $('#research-chart-summary');
      if (summaryChart) lineChart(summaryChart, { labels: ANNUAL.map(function (x) { return x.y; }), series: [{ name: 'Hidrometeorologi', color: '#16B8AA', data: ANNUAL.map(function (x) { return x.hydro; }), fill: true, dots: true }], max: 6000 });
      var sec26 = document.getElementById('scene-research-' + s.n);
      if (sec26 && !sec26.dataset.yearBound) {
        sec26.dataset.yearBound = '1';
        sec26.addEventListener('click', function (e) {
          var b = e.target.closest ? e.target.closest('[data-year-btn]') : null;
          if (!b) return;
          var yr = parseInt(b.getAttribute('data-year-btn'), 10), idx = -1;
          ANNUAL.forEach(function (x, i) { if (x.y === yr) idx = i; });
          if (idx < 0) return;
          var cur = ANNUAL[idx], prev = idx > 0 ? ANNUAL[idx - 1] : null;
          var yoy = prev ? ((cur.hydro - prev.hydro) / prev.hydro) * 100 : 0;
          var d = document.getElementById('research-year-detail');
          if (d) d.innerHTML = '<b style="color:#69D9D1">' + yr + '</b> — Kejadian hidrometeorologi <b>' + fmt(cur.hydro) + '</b> dari ' + fmt(cur.total) + ' kejadian seluruh jenis' + (prev ? ' · perubahan hidro vs ' + prev.y + ': <b>' + (yoy >= 0 ? '+' : '') + fmt(yoy, 1) + '%</b>' : ' · tahun pertama seri');
        });
      }
    }
    if (s.type === 'spatial') {
      var sec30 = document.getElementById('scene-research-' + s.n);
      if (sec30 && !sec30.dataset.provBound) {
        sec30.dataset.provBound = '1';
        sec30.addEventListener('click', function (e) {
          var b = e.target.closest ? e.target.closest('[data-prov-scope]') : null;
          if (!b) return;
          var scope = b.getAttribute('data-prov-scope');
          var src = scope === 'a' ? PROV_A : scope === 'b' ? PROV_B : PROV_C;
          var col = scope === 'a' ? '#5B8FB9' : scope === 'b' ? '#16B8AA' : '#ECA653';
          hbarChart($('#research-chart-spatial'), src.map(function (r) { return { label: r[0], v: r[1], color: col, extra: scope === 'c' ? 'kejadian hidro 2025' : 'rerata kejadian/tahun' }; }), { padL: 185, fmt: function (v) { return scope === 'c' ? fmt(v, 0) : fmt(v, 2); } });
        });
      }
    }
    if (s.type === 'demo') { var list = $('#colab-link-list'); if (list) list.innerHTML = COLAB_LINKS.map(function (x) { return x.url ? '<a href="' + x.url + '" target="_blank" class="font-numeric text-mono-sm border border-data-teal/50 text-data-teal rounded px-3 py-2">' + x.label + '</a>' : '<span class="font-numeric text-mono-sm border border-dark-outline text-dark-on-surface-variant rounded px-3 py-2">' + x.label + ' · URL belum diisi</span>'; }).join(''); }
    bindResearchExtras(document.getElementById('scene-research-' + s.n));
  }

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
    if (window.IntroSlides && window.IntroSlides.activate(i)) return;
    var id = SLIDES[i].id;
    if (SLIDES[i].research) {
      activateResearchSlide(SLIDES[i].research);
      return;
    }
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
    if (id === 'scene-12') renderClose($('#close-content'), 'kesimpulan'), $$('#close-tabs .tab-btn').forEach(function (b, i) { b.classList.toggle('active', i === 0); });
    if (id === 'scene-08') buildSpatialNotes('a'), $$('#spatial-toggles .spatial-btn').forEach(function (b, i) { b.classList.toggle('active', i === 0); });
    if (id === 'scene-04') showMethodDetail(0);
  }

  /* --- Kartu Latar Belakang (slide 02): klik untuk fokus --- */
  function resetLbFocus() {
    $$('.lb-grid').forEach(function (g) {
      $$('.lb-card', g).forEach(function (c) { c.classList.remove('is-focus'); });
      g.classList.remove('focused');
    });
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
        if (target === 'chart') renderHistoricalChart();
      });
    });
  }
  function bindLbChartToggle() {
    $$('#lb-chart-toggle .lb-series').forEach(function (button) {
      button.addEventListener('click', function () {
        $$('#lb-chart-toggle .lb-series').forEach(function (item) {
          var selected = item === button;
          item.classList.toggle('active', selected);
          item.classList.toggle('border-data-teal', selected);
          item.classList.toggle('text-data-teal', selected);
          item.classList.toggle('border-dark-outline', !selected);
          item.classList.toggle('text-dark-on-surface-variant', !selected);
        });
        renderHistoricalChart();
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
  function showInitialSlide(target) {
    if (masterTl) masterTl.kill();
    current = target;
    openingComplete = true;
    $$('.scene').forEach(function (el) { el.style.opacity = 0; el.classList.remove('is-active'); });
    var active = document.getElementById(SLIDES[target].id);
    active.style.opacity = 1;
    active.classList.add('is-active');
    $('#env-storm-far').style.opacity = '0';
    $('#env-cloud-left').style.opacity = '0';
    $('#env-cloud-right').style.opacity = '0';
    $('#env-flood').style.opacity = '0';
    $('#env-archipelago').style.opacity = '0.38';
    $('#env-geospatial').style.opacity = '0.7';
    $('#env-archipelago-scrim').style.opacity = '0.85';
    $('#env-dimmer').style.opacity = '0.5';
    activateScene(target);
    updateHUD();
    revealHUD();
  }
  function init() {
    buildResearchSlides();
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
    bindLbChartToggle();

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

    renderClose($('#close-content'), 'kesimpulan');
    renderForecastPanel(forecastModel);

    // Deep-link: index.html#5 atau #slide-5 membuka slide tertentu
    var m = /#(?:slide-)?(\d+)/.exec(location.hash || '');
    if (m) {
      var n = Math.min(Math.max(parseInt(m[1], 10) - 1, 0), SLIDES.length - 1);
      showInitialSlide(n);
    } else buildAndPlayOpening();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
