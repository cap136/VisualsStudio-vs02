/* =====================================================================
   Visual Sensory Break: the three screens every sensory activity shares
   🎒 Pick (premade, saved, 🎲 randomize)  ·  🛠️ Build  ·  ▶ Play
   Each activity calls VSShell({...}) once its own code is ready.
   ===================================================================== */
(function () {
  var css = document.createElement("style");
  css.textContent =
    "#scrBar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:10px 14px 0}" +
    "#scrBar h1{font:700 20px Fredoka,Nunito,sans-serif;margin:0 auto 0 0}" +
    "#scrBar .scr{border:2px solid var(--ink);background:#fff;border-radius:12px;padding:7px 14px;font-weight:900;box-shadow:0 2px 0 var(--ink)}" +
    "#scrBar .scr[aria-pressed=true]{background:var(--acc)}" +
    ".embed #scrBar{padding:0 0 10px}.view #scrBar{display:none}" +
    "#pickScreen{display:none;padding:14px}.embed #pickScreen{padding:0}" +
    "body.scr-pick #pickScreen{display:block}body.scr-pick .app{display:none}" +
    "body.scr-play .side{display:none}body.scr-play .app{grid-template-columns:1fr}" +
    "body.edOff.scr-build .side{display:none}body.edOff.scr-build .app{grid-template-columns:1fr}" +
    "#pickScreen .pk{background:#fff;border:2px solid var(--ink);border-radius:18px;box-shadow:0 3px 0 var(--ink);padding:14px;margin-bottom:14px}" +
    "#pickScreen h2{font:700 18px Fredoka,Nunito,sans-serif;margin:0 0 10px}" +
    "#pickScreen .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}" +
    "#pickScreen .card{position:relative;border:2px solid var(--line);border-radius:16px;background:#fff;padding:12px;text-align:left;font-weight:900;min-height:96px;display:flex;flex-direction:column;gap:4px;cursor:pointer}" +
    "#pickScreen .card:hover{border-color:var(--ink);transform:translateY(-1px)}" +
    "#pickScreen .card .ce{font-size:30px;line-height:1}" +
    "#pickScreen .card small{font-weight:700;color:var(--mute);font-size:12px}" +
    "#pickScreen .card .chips{display:flex;gap:3px;margin-top:auto}#pickScreen .card .chips i{width:14px;height:14px;border-radius:50%;border:1px solid rgba(0,0,0,.15)}" +
    "#pickScreen .card.big{background:linear-gradient(135deg,#fff3c4,#ffe0ef);border-color:var(--ink)}" +
    "#pickScreen .card .x{position:absolute;top:6px;right:6px;border:none;background:none;color:var(--mute);font-weight:900;cursor:pointer}" +
    "#pickScreen .empty{color:var(--mute);font-size:13px}" +
    "#quickBar{display:none;gap:6px 14px;align-items:center;flex-wrap:wrap;padding:8px 14px 0;font-size:13px}.embed #quickBar{padding:0 0 10px}" +
    "body.scr-play #quickBar.on{display:flex}.view #quickBar{display:none!important}" +
    "#quickBar .qg{display:flex;gap:4px;align-items:center;flex-wrap:wrap}#quickBar .ql{font-weight:900;color:var(--mute);margin-right:2px}" +
    "#quickBar .qg button{border:2px solid var(--line);background:#fff;border-radius:10px;min-width:32px;height:32px;padding:0 6px;font:900 15px Nunito,sans-serif;cursor:pointer}" +
    "#quickBar .qg button[aria-pressed=true]{border-color:var(--ink);background:var(--acc)}" +
    "#quickBar .qg button.dot{min-width:24px;width:24px;height:24px;padding:0;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 2px var(--line)}" +
    "#quickBar .qg button.dot[aria-pressed=true]{box-shadow:0 0 0 3px var(--ink)}" +
    "#quickBar .qg .qn{min-width:18px;text-align:center;font-weight:900}";
  document.head.appendChild(css);

  window.VSShell = function (o) {
    var q = new URLSearchParams(location.search), view = !!q.get("view");
    var bar = document.createElement("div"); bar.id = "scrBar";
    var pick = document.createElement("section"); pick.id = "pickScreen";
    var app = document.querySelector(".app");
    var quick = document.createElement("div"); quick.id = "quickBar";
    app.parentNode.insertBefore(bar, app); app.parentNode.insertBefore(pick, app); app.parentNode.insertBefore(quick, app);
    /* ⚡ Quick change: a few options right on the Play screen, so a premade can be tweaked without going to Build */
    function drawQuick() {
      if (!o.quick || screen !== "play") { quick.classList.remove("on"); return; }
      quick.innerHTML = '<span class="ql">⚡ Quick change</span>' + o.quick(); quick.classList.add("on");
      if (o.quickBind) o.quickBind(quick, drawQuick);
    }
    var screen = "";
    var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    function saved() { try { return JSON.parse(localStorage.getItem(o.savedKey) || "[]"); } catch (e) { return []; } }
    function setSaved(l) { try { localStorage.setItem(o.savedKey, JSON.stringify(l)); } catch (e) {} }
    function card(p, attr, extra) {
      var cols = (o.chips && o.chips(p)) || [];
      return '<button class="card" ' + attr + '><span class="ce">' + esc(o.emoji ? o.emoji(p) : "⭐") + "</span>" + esc(p.name || "Untitled") +
        (p.desc ? "<small>" + esc(p.desc) + "</small>" : "") +
        (cols.length ? '<span class="chips">' + cols.map(function (c) { return '<i style="background:' + esc(c) + '"></i>'; }).join("") + "</span>" : "") + (extra || "") + "</button>";
    }
    function drawPick() {
      var S = saved();
      pick.innerHTML =
        '<div class="pk"><h2>' + esc(o.icon) + " Pick one to play</h2><div class=\"cards\">" +
        (o.random ? '<button class="card big" data-act="random"><span class="ce">🎲</span>Surprise me<small>A random mix every time</small></button>' : "") +
        '<button class="card big" data-act="build"><span class="ce">🛠️</span>Build my own<small>Pick everything yourself</small></button>' +
        Object.keys(o.presets).map(function (k) { return card(o.presets[k], 'data-pre="' + esc(k) + '"'); }).join("") + "</div></div>" +
        '<div class="pk"><h2>💾 Saved</h2>' + (S.length ? '<div class="cards">' + S.map(function (p, i) { return card(p, 'data-mine="' + i + '"', '<span class="x" data-del="' + i + '" title="Delete">✕</span>'); }).join("") + "</div>" : '<p class="empty">Nothing saved yet. Build one and tap 💾 Save, or tap 💾 Save while you play.</p>') + "</div>";
      if (o.random) pick.querySelector('[data-act="random"]').onclick = function () { o.load(o.random()); go("play"); };
      pick.querySelector('[data-act="build"]').onclick = function () { go("build"); };
      pick.querySelectorAll("[data-pre]").forEach(function (b) { b.onclick = function () { o.load(JSON.parse(JSON.stringify(o.presets[b.dataset.pre]))); go("play"); }; });
      pick.querySelectorAll("[data-mine]").forEach(function (b) { b.onclick = function (e) { if (e.target.dataset.del !== undefined) return; o.load(JSON.parse(JSON.stringify(saved()[+b.dataset.mine]))); go("play"); }; });
      pick.querySelectorAll("[data-del]").forEach(function (x) { x.onclick = function (e) { e.stopPropagation(); var l = saved(); l.splice(+x.dataset.del, 1); setSaved(l); drawPick(); }; });
    }
    function edOff() { return document.body.classList.contains("edOff"); }
    function setEdOff(v) { document.body.classList.toggle("edOff", v); try { localStorage.setItem("vs:edOff", v ? "1" : ""); } catch (e) {} setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 30); }
    try { if (localStorage.getItem("vs:edOff")) document.body.classList.add("edOff"); } catch (e) {}
    function drawBar() {
      bar.innerHTML = "<h1>" + esc(o.icon + " " + o.title) + "</h1>" +
        [["pick", "🎒 Pick"], ["build", "🛠️ Build"], ["play", o.playLabel || "▶ Play"]].map(function (s) { return '<button class="scr" data-scr="' + s[0] + '" aria-pressed="' + (screen === s[0]) + '">' + s[1] + "</button>"; }).join("") +
        (o.random ? '<button class="scr" data-act="rnd" title="A random one">🎲</button>' : "") + '<button class="scr" data-act="save" title="Save this one">💾 Save</button>' + (o.barExtra || "") +
        (screen === "build" && document.querySelector(".side") ? '<button class="scr" data-act="ed" aria-expanded="' + !edOff() + '" title="Show or hide the editing panel">' + (edOff() ? "✏️ Show editor" : "⇥ Hide editor") + "</button>" : "");
      var eb = bar.querySelector('[data-act="ed"]'); if (eb) eb.onclick = function () { setEdOff(!edOff()); drawBar(); };
      bar.querySelectorAll("[data-scr]").forEach(function (b) { b.onclick = function () { go(b.dataset.scr); }; });
      if (o.random) bar.querySelector('[data-act="rnd"]').onclick = function () { o.load(o.random()); if (screen === "pick") go("play"); };
      bar.querySelector('[data-act="save"]').onclick = function () {
        var c = JSON.parse(JSON.stringify(o.current())); var n = window.prompt("Name it:", c.name || "My " + o.title.toLowerCase()); if (!n) return; c.name = n;
        var l = saved(), i = l.findIndex(function (x) { return x.name === n; }); if (i >= 0) l[i] = c; else l.push(c); setSaved(l); if (o.named) o.named(n); if (screen === "pick") drawPick();
      };
    }
    function go(s) {
      screen = view ? "play" : s;
      document.body.classList.remove("scr-pick", "scr-build", "scr-play"); document.body.classList.add("scr-" + screen);
      if (screen === "pick") drawPick();
      drawBar(); drawQuick(); try { sessionStorage.setItem("vs:scr:" + o.savedKey, screen); } catch (e) {}
      setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 30);
      if (o.onScreen) o.onScreen(screen, bar);
    }
    var start = view ? "play" : (q.get("screen") || (function () { try { return sessionStorage.getItem("vs:scr:" + o.savedKey); } catch (e) { return null; } })() || "pick");
    if (q.get("rnd") && o.random) { o.load(o.random()); start = "play"; }
    go(start);
    return { go: go, saved: saved, setSaved: setSaved, quick: drawQuick };
  };
})();
