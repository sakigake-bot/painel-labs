/* Gráficos simples em SVG, sem bibliotecas (funciona offline). */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var uid = 0;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function nice(n, f) { return f ? f(n) : String(Math.round(n)); }

  /* series: [{nome, cor, pts:[{l, v}]}] */
  function line(series, o) {
    o = o || {};
    var W = 600, H = o.h || 220, pl = 12, pr = 12, pt = 24, pb = 28, id = "g" + (++uid);
    var all = []; series.forEach(function (s) { s.pts.forEach(function (p) { all.push(p.v); }); });
    var mn = o.min != null ? o.min : Math.min.apply(null, all), mx = o.max != null ? o.max : Math.max.apply(null, all);
    if (mx === mn) { mx += 1; mn -= 1; }
    var pad = (mx - mn) * 0.12; if (o.min == null) mn -= pad; if (o.max == null) mx += pad;
    var n = series[0].pts.length;
    function X(i) { return pl + (n === 1 ? 0 : i * (W - pl - pr) / (n - 1)); }
    function Y(v) { return pt + (mx - v) * (H - pt - pb) / (mx - mn); }
    var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.alt || "gráfico") + '"><defs>';
    series.forEach(function (se, k) {
      s += '<linearGradient id="' + id + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + se.cor + '" stop-opacity=".32"/><stop offset="1" stop-color="' + se.cor + '" stop-opacity="0"/></linearGradient>';
    });
    s += "</defs>";
    for (var g = 0; g < 4; g++) { var gy = pt + g * (H - pt - pb) / 3; s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + gy + '" y2="' + gy + '" stroke="#252530" stroke-dasharray="3 5"/>'; }
    series.forEach(function (se, k) {
      var d = se.pts.map(function (p, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(p.v).toFixed(1); }).join(" ");
      if (k === 0 || o.area) s += '<path d="' + d + " L" + X(n - 1).toFixed(1) + " " + (H - pb) + " L" + X(0).toFixed(1) + " " + (H - pb) + ' Z" fill="url(#' + id + k + ')"/>';
      s += '<path d="' + d + '" fill="none" stroke="' + se.cor + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>';
      if (n <= 14) se.pts.forEach(function (p, i) { s += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="3.4" fill="#0b0b10" stroke="' + se.cor + '" stroke-width="2"/>'; });
      var last = se.pts[n - 1];
      s += '<circle cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(last.v).toFixed(1) + '" r="5" fill="' + se.cor + '"/>';
      var anchor = "end";
      s += '<text class="val" text-anchor="' + anchor + '" x="' + (X(n - 1) - 4).toFixed(1) + '" y="' + (Y(last.v) - 10).toFixed(1) + '" style="fill:' + se.cor + ';paint-order:stroke;stroke:#15151e;stroke-width:4px">' + esc(nice(last.v, o.fmt)) + "</text>";
    });
    var step = o.step || Math.max(1, Math.ceil(n / 6));
    var shown = -999;
    series[0].pts.forEach(function (p, i) {
      var vis = i % step === 0 || (i === n - 1 && i - shown >= step / 2);
      if (!vis) return; shown = i;
      s += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="' + (i === 0 ? "start" : i === n - 1 ? "end" : "middle") + '">' + esc(p.l) + "</text>";
    });
    return s + "</svg>";
  }

  /* pts: [{l, v, d}] */
  function columns(pts, o) {
    o = o || {};
    var W = 600, H = o.h || 230, pt = 30, pb = 28, pl = 10, pr = 10, n = pts.length;
    var mx = Math.max.apply(null, pts.map(function (p) { return p.v; })) * 1.08, id = "c" + (++uid);
    var bw = (W - pl - pr) / n, w = Math.min(54, bw * 0.62);
    var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.alt || "colunas") + '"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".5" stop-color="#f4b946"/><stop offset="1" stop-color="#c77c1a"/></linearGradient></defs>';
    pts.forEach(function (p, i) {
      var h = (H - pt - pb) * p.v / mx, x = pl + i * bw + (bw - w) / 2, y = H - pb - h;
      var dim = o.dimLast && i === n - 1;
      s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="8" fill="url(#' + id + ')" opacity="' + (dim ? ".5" : "1") + '"/>';
      s += '<text class="val" x="' + (x + w / 2).toFixed(1) + '" y="' + (y - 7).toFixed(1) + '" text-anchor="middle">' + esc(p.d || nice(p.v, o.fmt)) + "</text>";
      s += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(p.l) + "</text>";
    });
    return s + "</svg>";
  }

  /* parts: [{n, p, cor}] — rosca */
  function donut(parts, o) {
    o = o || {};
    var cores = ["#f4b946", "#c77c1a", "#ffe9b0", "#8a6d34", "#5b4a2a", "#3a3020"];
    var R = 70, C = 2 * Math.PI * R, tot = parts.reduce(function (a, b) { return a + b.p; }, 0), off = 0;
    var s = '<svg class="chart" viewBox="0 0 200 200" style="max-width:230px;margin:0 auto" role="img" aria-label="' + esc(o.alt || "rosca") + '"><circle cx="100" cy="100" r="' + R + '" fill="none" stroke="#1f1f2a" stroke-width="26"/>';
    parts.forEach(function (p, i) {
      var len = C * p.p / tot;
      s += '<circle cx="100" cy="100" r="' + R + '" fill="none" stroke="' + (p.cor || cores[i % cores.length]) + '" stroke-width="26" stroke-dasharray="' + Math.max(0, len - 2).toFixed(2) + " " + (C - Math.max(0, len - 2)).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 100 100)"/>';
      off += len;
    });
    if (o.centro) s += '<text x="100" y="98" text-anchor="middle" style="fill:#ffe9b0;font-size:22px;font-weight:700">' + esc(o.centro) + '</text><text x="100" y="116" text-anchor="middle" style="font-size:10.5px">' + esc(o.centroSub || "") + "</text>";
    s += "</svg>";
    var lg = '<div class="legend">' + parts.map(function (p, i) { return '<span><i style="background:' + (p.cor || cores[i % cores.length]) + '"></i>' + esc(p.n) + " " + esc(String(p.p).replace(".", ",")) + "%</span>"; }).join("") + "</div>";
    return s + lg;
  }

  /* linhas: [{nome, valor (número), texto, meta}] — barras horizontais (HTML) */
  function hbars(rows, o) {
    o = o || {};
    var mx = Math.max.apply(null, rows.map(function (r) { return r.valor; })) || 1;
    return '<div class="hb">' + rows.map(function (r, i) {
      return '<div class="row' + (o.dimRest && i > 0 ? " dim" : "") + '"><div class="top2"><div class="nm">' + esc(r.nome) + (r.meta ? "<small>" + esc(r.meta) + "</small>" : "") + '</div><div class="nv">' + esc(r.texto) + '</div></div><div class="trk"><div class="fill" data-w="' + (100 * r.valor / mx).toFixed(1) + '"></div></div></div>';
    }).join("") + "</div>";
  }

  globalThis.Charts = { line: line, columns: columns, donut: donut, hbars: hbars, esc: esc };
})();
