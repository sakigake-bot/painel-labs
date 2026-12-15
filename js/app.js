(function () {
  var C = globalThis.Charts, esc = C.esc;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var DATA = null, MONEY_ENC = null;
  var GOLD = "#f4b946", GOLD2 = "#ffe9b0", BLUE = "#7fb0ff";

  function num(n) { return Number(n).toLocaleString("pt-BR"); }
  function mi(n) { return (n / 1e6).toFixed(2).replace(".", ",") + " mi"; }
  function mil(n) { return num(Math.round(n / 1000)) + " mil"; }

  function kpi(k) {
    var v = k.tipo === "n" ? num(k.v) : k.v;
    return '<div class="card kpi"><div class="v">' + esc(v) + '</div><div class="l">' + esc(k.rotulo) + '</div><div class="d">' + esc(k.det) + "</div></div>";
  }
  function items(list, cls) {
    return '<div class="rows ' + (cls || "") + '">' + list.map(function (r) {
      var pill = r.stTxt ? '<span class="pill ' + (r.st || "") + '">' + esc(r.stTxt) + "</span>" : "";
      return '<div class="item ' + (cls === "cegos" ? "cego" : "") + '"><div class="lead">' + esc(r.lead) + '</div><div><div class="t">' + esc(r.title) + pill + '</div><div class="dt">' + esc(r.detail) + "</div></div></div>";
    }).join("") + "</div>";
  }
  function seg(id, opts, cur) {
    return '<div class="seg" id="' + id + '">' + opts.map(function (o) { return '<button data-v="' + o[0] + '" class="' + (o[0] === cur ? "on" : "") + '">' + esc(o[1]) + "</button>"; }).join("") + "</div>";
  }
  function sec(id, titulo, tag, lede, body) {
    return '<section id="' + id + '" class="reveal"><h2>' + esc(titulo) + (tag ? '<span class="tag">' + esc(tag) + "</span>" : "") + "</h2>" + (lede ? '<p class="lede">' + esc(lede) + "</p>" : "") + body + "</section>";
  }

  /* ---------- seções ---------- */
  function salmosTopo(tipo) {
    var l = DATA.salmos.topo.filter(function (v) { return tipo === "todos" || (tipo === "shorts" ? v.tipo === "Short" : v.tipo !== "Short"); }).slice(0, 8);
    return C.hbars(l.map(function (v) {
      return { nome: v.nome, valor: v.views, texto: num(v.views), meta: v.tipo + (v.delta === null ? " · novo na semana" : v.delta > 0 ? " · +" + v.delta + " na semana" : " · parado na semana") };
    }), { dimRest: false });
  }
  function secSalmos() {
    var s = DATA.salmos;
    var b = '<div class="grid g2 g2s"><div class="card"><h3>Views somadas do canal</h3>' +
      C.line([{ nome: "Views", cor: GOLD, pts: s.serie.map(function (p) { return { l: p.d, v: p.views }; }) }], { fmt: num, step: 1, alt: "Views do Salmos Trap por dia" }) + "</div>" +
      '<div class="card"><h3>Inscritos</h3>' + C.line([{ nome: "Inscritos", cor: GOLD2, pts: s.serie.map(function (p) { return { l: p.d, v: p.subs }; }) }], { fmt: num, step: 1, alt: "Inscritos do Salmos Trap" }) + "</div></div>" +
      '<p class="note">' + esc(s.texto) + "</p>" +
      '<h3 class="lede" style="margin-top:18px">Vídeos que mais têm views</h3>' + seg("segSalmos", [["todos", "Todos"], ["shorts", "Shorts"], ["longos", "Vídeos longos"]], "todos") +
      '<div class="card" id="salmosTopo">' + salmosTopo("todos") + "</div>" +
      '<div class="grid g2 g2s" style="margin-top:12px"><div class="card"><h3>De onde vêm as views</h3>' +
      C.donut([{ n: "Shorts (" + s.shortsQtd + ")", p: +(100 * s.shortsViews / (s.shortsViews + s.longosViews)).toFixed(1) }, { n: "Longos (" + s.longosQtd + ")", p: +(100 * s.longosViews / (s.shortsViews + s.longosViews)).toFixed(1) }], { centro: num(s.views), centroSub: "views" }) + "</div>" +
      '<div>' + items(s.leituras) + "</div></div>" +
      '<div class="callout"><b>O que isso quer dizer.</b> ' + esc(s.aviso) + "</div>";
    return sec("salmos", "Salmos Trap", "", "", b);
  }
  function secCantando() {
    var c = DATA.cantando;
    return sec("cantando", "Cantando Memórias", "", "", '<div class="card">' + C.hbars(c.videosLista.map(function (v) { return { nome: v.nome, valor: v.views, texto: num(v.views), meta: v.tipo }; })) + "</div>" + '<p class="note">' + esc(c.texto) + "</p>");
  }
  function ytLista(v) {
    var l = v === "mais" ? DATA.disco.maisVistos : DATA.disco.recentes;
    return C.hbars(l.map(function (x) { return { nome: x.nome, valor: x.views, texto: x.display }; }));
  }
  function secDisco() {
    var d = DATA.disco;
    var b = '<div class="grid g3 g3m">' +
      '<div class="card kpi"><div class="v">' + esc(d.ytInscritos) + '</div><div class="l">YouTube</div><div class="d">inscritos · ' + d.ytVideos + ' vídeos</div></div>' +
      '<div class="card kpi"><div class="v">' + num(d.spotifyOuvintes) + '</div><div class="l">Spotify</div><div class="d">ouvintes mensais · ' + num(d.spotifySeguidores) + ' seguidores</div></div>' +
      '<div class="card kpi"><div class="v">' + esc(d.igSeguidores) + '</div><div class="l">Instagram <span class="pill aviso">a confirmar</span></div><div class="d">número de site de terceiros</div></div></div>' +
      '<div class="card scroll" style="margin-top:12px"><table><thead><tr><th>Onde</th><th>Número</th><th>Lido em</th><th>Situação</th></tr></thead><tbody>' +
      d.situacao.map(function (r) { return "<tr><td>" + esc(r.onde) + "</td><td>" + esc(r.num) + "</td><td>" + esc(r.lido) + '</td><td><span class="pill ' + r.st + '">' + esc(r.stTxt) + "</span></td></tr>"; }).join("") + "</tbody></table></div>" +
      '<p class="note">' + esc(d.nota) + "</p>" +
      '<h3 class="lede" style="margin-top:20px">Vídeos no YouTube</h3>' + seg("segYt", [["mais", "Mais vistos de sempre"], ["recentes", "Últimos da aba Vídeos"]], "mais") +
      '<div class="card" id="ytLista">' + ytLista("mais") + "</div>" + '<p class="note">' + esc(d.notaYt) + "</p>" +
      '<h3 class="lede" style="margin-top:20px">Músicas mais tocadas no Spotify</h3>' +
      '<div class="card">' + C.hbars(d.spotifyTop.slice().sort(function (a, b) { return b.plays - a.plays; }).map(function (t) { return { nome: t.nome, valor: t.plays, texto: num(t.plays) }; })) + "</div>" + '<p class="note">' + esc(d.notaSpotify) + "</p>";
    return sec("disco", "DISCOPRAISE", "", "", b);
  }
  function secOrchard() {
    var o = DATA.orchard;
    var b = '<p class="note" style="margin-top:0">' + esc(o.texto) + '</p><div class="grid g2" style="margin-top:12px">' + o.kpis.map(kpi).join("") + "</div>" +
      '<div class="grid g2 g2s" style="margin-top:12px"><div class="card"><h3>Streams por mês</h3>' +
      C.columns(o.meses.map(function (m) { return { l: m.m, v: m.v, d: mi(m.v) }; }), { dimLast: true, alt: "Streams por mês" }) + "</div>" +
      '<div class="card"><h3>Onde as pessoas ouviram (últimos 28 dias)</h3>' + C.donut(o.plataformas28, { centro: "28 dias", centroSub: "por plataforma" }) +
      '<p class="note">' + esc(o.spotifySkip) + "</p></div></div>" +
      '<div class="card" style="margin-top:12px"><h3>Streams por semana (em milhares)</h3>' + C.line([{ nome: "Semana", cor: GOLD, pts: o.semanas.map(function (w) { return { l: w.l, v: w.v }; }) }], { fmt: function (v) { return num(v) + " mil"; }, step: 5, alt: "Streams por semana" }) + "</div>" +
      '<div class="card" style="margin-top:12px"><h3>Últimos 28 dias, dia a dia</h3>' + C.line([
        { nome: "Todas as plataformas", cor: GOLD, pts: o.diarios28.map(function (p) { return { l: p.l, v: p.v }; }) },
        { nome: "Só Spotify", cor: BLUE, pts: o.spotifyDiario.map(function (p) { return { l: p.l, v: p.v }; }) }], { fmt: function (v) { return mil(v); }, step: 6, area: false, alt: "Streams por dia" }) +
      '<div class="legend"><span><i style="background:' + GOLD + '"></i>Todas as plataformas (até 12/12)</span><span><i style="background:' + BLUE + '"></i>Só Spotify (até 13/12)</span></div></div>' +
      '<div style="margin-top:12px">' + items(o.leituras) + "</div>";
    return sec("streams", "Streams da DISCOPRAISE", "The Orchard", "", b);
  }
  function secDinheiro() {
    var b = '<div class="card lock" id="lockBox"><div class="ico">🔒</div><p>Receita e saldo ficam trancados. Digite a senha para abrir. Nada disso aparece nos arquivos públicos do painel.</p>' +
      '<form id="lockForm" autocomplete="off"><input type="password" id="pw" placeholder="Senha" autocomplete="current-password" enterkeyhint="go" aria-label="Senha"><button class="btn" id="pwBtn" type="submit">Abrir</button></form><div class="err" id="pwErr" role="alert"></div></div>' +
      '<div id="moneyBox"></div>';
    return sec("dinheiro", "Dinheiro", "discreto", "", b);
  }
  function renderMoney(m) {
    var r = m.receita;
    var h = '<p class="note" style="margin-top:0">' + esc(m.texto) + ' <i>Atualizado em ' + esc(m.atualizadoEm) + ".</i></p>" +
      '<div class="card" style="margin-top:12px"><h3>Receita líquida por mês (US$)</h3>' + C.columns(r.map(function (x) { return { l: x.m, v: x.usd, d: x.s.replace("US$ ", "") }; }), { alt: "Receita por mês" }) + "</div>" +
      '<div class="card scroll" style="margin-top:12px"><table><thead><tr><th>Mês</th><th class="r">Receita líquida</th><th class="r">Por mil streams</th></tr></thead><tbody>' +
      r.map(function (x) { return "<tr><td>" + esc(x.m) + '</td><td class="r">' + esc(x.s) + '</td><td class="r">' + esc(x.porMil) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      '<p class="note">' + esc(m.nota) + '</p><div style="margin-top:12px">' + items(m.leituras) + '</div><p style="margin-top:14px"><button class="btn line small" id="lockAgain">Trancar de novo</button></p>';
    $("#moneyBox").innerHTML = h; $("#lockBox").hidden = true;
    $("#lockAgain").onclick = function () { sessionStorage.removeItem("painel_pw"); $("#moneyBox").innerHTML = ""; $("#lockBox").hidden = false; $("#pw").value = ""; };
  }
  function secIg() {
    var g = DATA.ig;
    return sec("instagram", "Seu Instagram", "@claytonolee", "", '<div class="card"><h3>Seguidores por dia</h3>' + C.line([{ nome: "Seguidores", cor: GOLD, pts: g.serie.map(function (p) { return { l: p.d, v: p.v }; }) }], { fmt: num, step: 2, alt: "Seguidores do Instagram" }) + "</div>" +
      '<div style="margin-top:12px">' + items(g.leituras) + '</div><p class="note">' + esc(g.fonte) + "</p>");
  }
  function secGospel() {
    var g = DATA.gospel;
    var b = '<div class="callout" style="margin-top:0"><b>Nome certo.</b> ' + esc(g.destaque) + "</div>" +
      '<div class="news" style="margin-top:14px">' + g.notas.map(function (n) {
        return '<div class="card' + (n.cat === "Boato" ? " boato" : "") + '"><div class="cat">' + esc(n.cat) + (n.cat === "Boato" ? ' <span class="pill aviso">sem confirmação</span>' : "") + "</div><h4>" + esc(n.titulo) + "</h4><p>" + esc(n.texto) + '</p><div class="src">' + esc(n.fonte) + " · " + esc(n.data) + "</div></div>";
      }).join("") + "</div>" +
      '<h3 class="lede" style="margin-top:20px">Para ler</h3><div class="links">' + g.links.map(function (l) { return '<a href="' + esc(l.href) + '" target="_blank" rel="noopener noreferrer">' + esc(l.title) + "<small>" + esc(l.site) + " · " + esc(l.date) + "</small></a>"; }).join("") + "</div>" +
      '<h3 class="lede" style="margin-top:20px">Quem tem mais seguidores</h3><div class="card">' + C.hbars(g.perfisTop.map(function (p) { return { nome: p.nome, valor: p.mi, texto: "cerca de " + p.mi + " mi" }; })) + "</div>" +
      '<p class="note">' + esc(g.notaPerfis) + "</p>";
    return sec("gospel", "Mercado gospel da semana", "", "", b);
  }
  function secCegos() {
    return sec("cegos", "Pontos cegos", "", "Coisas que valem a atenção e que os números sozinhos não gritam.", items(DATA.cegos.map(function (c) { return { lead: c.n, title: c.t, detail: c.d }; }), "cegos"));
  }
  function secFontes() {
    var f = DATA.fontes;
    return sec("fontes", "Fontes e o que ficou sem coleta", "", "", '<div class="card scroll"><table><thead><tr><th>Dado</th><th>Fonte</th><th>Lido em</th></tr></thead><tbody>' +
      f.linhas.map(function (r) { return "<tr><td>" + esc(r[0]) + "</td><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      '<div class="card" style="margin-top:12px"><h3>Sem coleta</h3><ul style="margin:0;padding-left:18px;color:#cfcbc0;font-size:14.5px">' + f.semColeta.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>");
  }

  var NAV = [["resumo", "Resumo"], ["salmos", "Salmos Trap"], ["cantando", "Cantando"], ["disco", "DISCOPRAISE"], ["streams", "Streams"], ["dinheiro", "🔒 Dinheiro"], ["instagram", "Instagram"], ["gospel", "Gospel"], ["cegos", "Pontos cegos"], ["fontes", "Fontes"]];

  function render() {
    var d = DATA;
    var html = '<section id="resumo" class="reveal" style="margin-top:6px"><div class="hero"><b>Em uma frase:</b> ' + esc(d.frase) + '</div><div class="grid g2">' + d.topo.map(kpi).join("") + "</div></section>" +
      secSalmos() + secCantando() + secDisco() + secOrchard() + secDinheiro() + secIg() + secGospel() + secCegos() + secFontes();
    $("#app").innerHTML = html;
    $("#stamp").textContent = "Atualizado em " + d.atualizadoEm;
    $("#chips").innerHTML = NAV.map(function (n) { return '<a href="#' + n[0] + '" data-id="' + n[0] + '">' + esc(n[1]) + "</a>"; }).join("");
    bind(); observe();
    var pw = sessionStorage.getItem("painel_pw"); if (pw) unlock(pw, true);
  }

  function bind() {
    function segBind(id, fn) { var el = $(id); el.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; [].forEach.call(el.children, function (x) { x.classList.toggle("on", x === b); }); fn(b.dataset.v); }); }
    segBind("#segSalmos", function (v) { $("#salmosTopo").innerHTML = salmosTopo(v); fillBars($("#salmosTopo")); });
    segBind("#segYt", function (v) { $("#ytLista").innerHTML = ytLista(v); fillBars($("#ytLista")); });
    $("#lockForm").addEventListener("submit", function (e) { e.preventDefault(); unlock($("#pw").value, false); });
  }
  function fillBars(root) { setTimeout(function () { [].forEach.call((root || document).querySelectorAll(".fill"), function (f) { f.style.width = f.dataset.w + "%"; }); }, 30); }
  function observe() {
    var secs = [].slice.call(document.querySelectorAll("section.reveal"));
    if (!("IntersectionObserver" in window)) { secs.forEach(function (s) { s.classList.add("in"); }); fillBars(); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); fillBars(e.target); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    secs.forEach(function (s) { io.observe(s); });
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { [].forEach.call(document.querySelectorAll(".chips a"), function (a) { a.classList.toggle("on", a.dataset.id === e.target.id); }); var on = $(".chips a.on"); if (on) on.scrollIntoView({ inline: "center", block: "nearest" }); } });
    }, { rootMargin: "-130px 0px -65% 0px" });
    secs.forEach(function (s) { io2.observe(s); });
  }

  async function unlock(pw, silent) {
    var btn = $("#pwBtn"), err = $("#pwErr");
    if (!pw) return;
    err.textContent = ""; if (btn) { btn.disabled = true; btn.textContent = "Abrindo…"; }
    try {
      if (!MONEY_ENC) { var r = await fetch("money.enc.json", { cache: "no-store" }); if (!r.ok) throw new Error("sem arquivo"); MONEY_ENC = await r.json(); }
      var m = await Vault.decryptJSON(pw, MONEY_ENC);
      sessionStorage.setItem("painel_pw", pw);
      renderMoney(m); fillBars($("#moneyBox"));
    } catch (e) {
      sessionStorage.removeItem("painel_pw");
      if (!silent) err.textContent = MONEY_ENC ? "Senha incorreta. Tente de novo." : "Não consegui carregar o bloco de dinheiro. Confira a internet.";
    }
    if (btn) { btn.disabled = false; btn.textContent = "Abrir"; }
  }

  async function load(force) {
    try {
      var r = await fetch("data.json" + (force ? "?t=" + Date.now() : ""), { cache: "no-store" });
      DATA = await r.json(); localStorage.setItem("painel_data", JSON.stringify(DATA));
    } catch (e) {
      var c = localStorage.getItem("painel_data");
      if (c) DATA = JSON.parse(c); else { $("#app").innerHTML = '<p class="loading">Sem internet e sem números salvos ainda. Abra o painel uma vez com internet.</p>'; return; }
    }
    render();
  }

  $("#btnRefresh").addEventListener("click", function () { var b = this; b.style.transform = "rotate(360deg)"; b.style.transition = "transform .6s"; MONEY_ENC = null; load(true).then(function () { b.style.transform = ""; }); });
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !navigator.standalone && !window.matchMedia("(display-mode: standalone)").matches;
  if (ios && !localStorage.getItem("painel_ios_ok")) { $("#ios").hidden = false; $("#iosClose").onclick = function () { $("#ios").hidden = true; localStorage.setItem("painel_ios_ok", "1"); }; }
  if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  load(false);
})();
