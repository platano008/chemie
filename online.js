// Online: wer spielt gerade? (handy.js öffnet die App mit Online.start(root))
// Nur auf der Website (GitHub Pages), dort über den PeerJS-Vermittlungsserver, mit dem auch das Live-Quiz arbeitet.
// Ein Gerät ist die „Zentrale“ (feste ID im Vermittlungsserver), alle anderen schicken ihr alle paar Sekunden ihr Profil
// und bekommen die Liste aller Spieler zurück. Verschwindet die Zentrale, übernimmt das nächste Gerät.
// Die Nachrichten laufen als kleine „CANDIDATE“-Nachrichten über den Server (Kennzeichen mzo), also auch im Schul-WLAN,
// das direkte Verbindungen zwischen Geräten oft blockiert. Ist der Tab im Hintergrund, meldet sich das Gerät ab.
// Profil: Name, Rahmen und Foto aus dem Avatar (avatar.js), Skin von Herr Mertz, Vermögen, Häuser, Rechner, Slot-Level, aktuelle App.
// Einstellung „für andere sichtbar“ in localStorage „mertzlab-online“.
window.Online = (function () {
  const KEY = "mertzlab-online";
  const LOBBY = (typeof PEER_PREFIX !== "undefined" ? PEER_PREFIX : "mertzlab-pw-") + "online-lobby-2";
  const KANN = typeof ARTEFAKT !== "undefined" && !ARTEFAKT && typeof WebSocket !== "undefined";
  const ich = "u" + Math.random().toString(36).slice(2, 10), seit = Date.now();
  let E; try { E = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { E = {}; } if (E.sichtbar === undefined) E.sichtbar = true;
  const eSave = () => { try { localStorage.setItem(KEY, JSON.stringify(E)); } catch (e) {} };
  let status = KANN ? "verbinde" : "aus", rolle = null, liste = [], letzteListe = 0;
  const clients = {}; // nur Zentrale: Peer-ID -> { p, t }
  const fotos = {}; // Spieler-ID -> { v, src }
  const melden = () => dispatchEvent(new Event("online"));

  // ---------- eigenes Profil ----------
  const APPNAME = { home: "Startbildschirm", slot: "Slot", cash: "Aktien", immo: "Mertz-Immo", mining: "Mining", bank: "Bank", roulette: "Roulette", ninja: "Ninja", cbahn: "Bahn", kat: "Katapult", store: "Mertz-Store", appstore: "App Store", online: "Online", tik: "TikStoff", ox: "Oxidr", mol: "Molgramm", safe: "Tresor" };
  function wo() {
    const h = document.querySelector(".hy");
    if (!h || h.hidden) return "Mertzlab";
    const m = (document.querySelector(".hy-phone") || {}).className; const v = /\bv-([a-z]+)/.exec(m || "");
    return (v && APPNAME[v[1]]) || "Handy";
  }
  const zahl = (f) => { try { const n = f(); return isFinite(n) ? Math.round(n) : 0; } catch (e) { return 0; } };
  let fotoKlein = null, fotoQuelle = null;
  function meinFoto() { // eigenes Foto klein rechnen (64 px), damit es schnell durch die Leitung geht
    const p = typeof loadProfile === "function" ? loadProfile() : null, src = p && p.photo;
    if (!src) { fotoKlein = null; fotoQuelle = null; return; }
    if (src === fotoQuelle) return;
    fotoQuelle = src; const img = new Image();
    img.onload = () => { try { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), s = Math.min(img.width, img.height); g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 64, 64); fotoKlein = c.toDataURL("image/jpeg", 0.72); fotos[ich] = { v: String(fotoKlein.length), src: fotoKlein }; melden(); } catch (e) {} };
    img.src = src;
  }
  function profil() {
    const p = typeof loadProfile === "function" ? loadProfile() : null; meinFoto();
    let lvl = 1; try { lvl = (JSON.parse(localStorage.getItem("mertzlab-handy")) || {}).slot.lvl || 1; } catch (e) {}
    const geld = zahl(() => Wallet.e()), depot = zahl(() => Boerse.wert()), immo = zahl(() => Immo.wert() + Immo.kasse()), coins = zahl(() => Mining.wert()), spar = zahl(() => Bank.D.spar), schulden = zahl(() => Bank.schulden());
    return {
      id: ich, n: (p && p.name) || "", r: (p && p.frame) || "schlicht", sk: window.Skins ? Skins.an() : "std",
      v: geld + depot + immo + coins + spar - schulden, g: geld, d: depot, h: zahl(() => Object.keys(Immo._D().hab).length), m: zahl(() => Object.values(Mining._D().rigs).reduce((a, b) => a + b, 0)),
      a: zahl(() => JSON.parse(localStorage.getItem("mertzlab-apps")).hab.length), lvl: Math.round(lvl) || 1, app: wo(), seit, fv: fotoKlein ? String(fotoKlein.length) : "", solo: !!window.NUR_HANDY
    };
  }
  // fremde Profile prüfen: nur bekannte Felder, Längen und Zahlen begrenzt
  const SKINS = () => (window.Skins ? Skins.SKINS.map((s) => s.id) : ["std"]);
  function sauber(p) {
    if (!p || typeof p !== "object" || typeof p.id !== "string" || !/^u[a-z0-9]{4,12}$/.test(p.id)) return null;
    const z = (x) => (typeof x === "number" && isFinite(x) ? Math.max(-1e13, Math.min(1e13, Math.round(x))) : 0);
    const t = (x, n) => String(x == null ? "" : x).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").slice(0, n);
    return { id: p.id, n: t(p.n, 20), r: t(p.r, 20), sk: SKINS().includes(p.sk) ? p.sk : "std", v: z(p.v), g: z(p.g), d: z(p.d), h: z(p.h), m: z(p.m), a: z(p.a), lvl: Math.max(1, Math.min(999, z(p.lvl))), app: t(p.app, 24), seit: Math.min(Date.now(), z(p.seit)), fv: t(p.fv, 12), solo: !!p.solo };
  }
  const fotoOk = (s) => typeof s === "string" && s.length < 20000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s);

  // ---------- Leitung ----------
  // Direkt per WebSocket zum PeerJS-Vermittlungsserver (ohne PeerJS-Bibliothek, die manche Schulfilter blockieren).
  // Der Server reicht „CANDIDATE“-Nachrichten an die Ziel-ID weiter; mehr brauchen wir nicht.
  const SERVER = "wss://0.peerjs.com:443/peerjs?key=peerjs";
  let fehler = "", letzterVersuch = 0;
  function leitung(id, h) {
    let ws, hb, offen = false, zu = false;
    try { ws = new WebSocket(`${SERVER}&id=${encodeURIComponent(id)}&token=${Math.random().toString(36).slice(2)}&version=1.5.4`); } catch (e) { setTimeout(() => h.weg("ws"), 0); return null; }
    const L = {
      id, get offen() { return offen; },
      send(dst, payload) { try { if (ws.readyState === 1) ws.send(JSON.stringify({ type: "CANDIDATE", dst, payload: Object.assign({ mzo: 1 }, payload) })); } catch (e) {} },
      zu() { zu = true; clearInterval(hb); try { ws.close(); } catch (e) {} }
    };
    const warte = setTimeout(() => { if (!offen && !zu) { L.zu(); h.weg("zeit"); } }, 9000);
    ws.onmessage = (ev) => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.type === "OPEN") { offen = true; clearTimeout(warte); hb = setInterval(() => { try { ws.readyState === 1 && ws.send('{"type":"HEARTBEAT"}'); } catch (e) {} }, 5000); h.offen(L); }
      else if (m.type === "ID-TAKEN") { clearTimeout(warte); zu = true; try { ws.close(); } catch (e) {} h.vergeben(); }
      else if (m.type === "ERROR" || m.type === "INVALID-KEY") { clearTimeout(warte); L.zu(); h.weg("server"); }
      else if (m.type === "CANDIDATE" && m.src && m.payload && m.payload.mzo) { try { h.nachricht(m.src, m.payload); } catch (e) {} }
    };
    ws.onclose = () => { clearInterval(hb); clearTimeout(warte); if (!zu) { zu = true; h.weg(offen ? "weg" : "zu"); } };
    ws.onerror = () => {};
    return L;
  }
  let hub = null, cli = null; // eigene Leitungen: als Zentrale (feste ID) und als Spieler (eigene ID)
  const senden = (dst, payload) => { const l = rolle === "hub" ? hub : cli; if (l) l.send(dst, payload); };
  function alsZentrale(src, p) {
    if (p.art === "ich") { clients[src] = Object.assign(clients[src] || {}, { p: p.p ? sauber(p.p) : null, t: Date.now() }); if (p.foto && fotoOk(p.foto) && clients[src].p) fotos[clients[src].p.id] = { v: String(p.foto.length), src: p.foto }; }
    else if (p.art === "holfoto" && typeof p.id === "string" && fotos[p.id]) senden(src, { art: "foto", id: p.id, src: fotos[p.id].src });
    else if (p.art === "tschuess") { delete clients[src]; zentraleListe(); }
  }
  function alsSpieler(src, p) {
    if (src !== LOBBY) return;
    if (p.art === "liste" && Array.isArray(p.l)) {
      liste = p.l.slice(0, 200).map(sauber).filter(Boolean); letzteListe = Date.now(); status = "online"; fehler = ""; melden();
      liste.filter((x) => x.fv && x.id !== ich && (!fotos[x.id] || fotos[x.id].v !== x.fv)).slice(0, 4).forEach((x) => senden(LOBBY, { art: "holfoto", id: x.id }));
      if (p.foto === "bitte") meldeMich(true);
    } else if (p.art === "foto" && typeof p.id === "string" && fotoOk(p.src)) { fotos[p.id] = { v: String(p.src.length), src: p.src }; melden(); }
  }
  let fotoGeschickt = "";
  function meldeMich(mitFoto) {
    const pr = E.sichtbar ? profil() : null;
    const foto = pr && fotoKlein && (mitFoto || fotoGeschickt !== pr.fv) ? fotoKlein : null;
    if (foto) fotoGeschickt = pr.fv;
    senden(LOBBY, { art: "ich", p: pr, foto });
  }
  function zentraleListe() {
    const jetzt = Date.now();
    Object.keys(clients).forEach((k) => { if (jetzt - clients[k].t > 15000) delete clients[k]; });
    const eigen = E.sichtbar ? profil() : null;
    if (eigen && fotoKlein) fotos[ich] = { v: eigen.fv, src: fotoKlein };
    const l = Object.values(clients).map((c) => c.p).filter(Boolean);
    if (eigen) l.unshift(eigen);
    liste = l; letzteListe = jetzt; status = "online"; fehler = ""; melden();
    Object.keys(clients).forEach((k) => senden(k, { art: "liste", l, foto: clients[k].p && clients[k].p.fv && !fotos[clients[k].p.id] ? "bitte" : undefined }));
  }
  // Zentrale werden; klappt das nicht (ID vergeben), als Spieler mitmachen
  let versuchLaeuft = false;
  function zentraleVersuchen() {
    if (versuchLaeuft || hub || document.hidden) return;
    versuchLaeuft = true; letzterVersuch = Date.now();
    leitung(LOBBY, {
      offen(L) { versuchLaeuft = false; if (document.hidden) { L.zu(); return; } hub = L; rolle = "hub"; if (cli) { cli.zu(); cli = null; } zentraleListe(); },
      vergeben() { versuchLaeuft = false; if (!cli) spielerWerden(); },
      nachricht(src, p) { if (rolle === "hub") alsZentrale(src, p); },
      weg(warum) {
        versuchLaeuft = false;
        if (hub) { hub = null; rolle = cli ? "client" : null; if (!document.hidden) setTimeout(aufbauen, 1000 + Math.random() * 1500); return; }
        if (!cli) { fehler = warum; status = "fehler"; melden(); setTimeout(aufbauen, 6000); }
      }
    });
  }
  function spielerWerden() {
    if (cli || document.hidden) return;
    const id = "mertzlab-o-" + ich;
    leitung(id, {
      offen(L) { cli = L; if (rolle !== "hub") rolle = "client"; letzteListe = Date.now(); meldeMich(true); },
      vergeben() {}, nachricht(src, p) { if (rolle === "client") alsSpieler(src, p); },
      weg(warum) { cli = null; if (rolle === "client") rolle = null; if (!hub) { fehler = warum; status = "fehler"; melden(); if (!document.hidden) setTimeout(aufbauen, 5000); } }
    });
  }
  function abbauen() {
    if (rolle === "client") senden(LOBBY, { art: "tschuess" });
    const h = hub, c = cli; hub = null; cli = null; rolle = null;
    setTimeout(() => { try { h && h.zu(); c && c.zu(); } catch (e) {} }, 150);
  }
  function aufbauen() {
    if (!KANN || hub || cli || versuchLaeuft || document.hidden) return;
    if (status !== "online" && status !== "fehler") { status = "verbinde"; melden(); }
    zentraleVersuchen();
  }
  // Takt: melden, Liste schicken, Zentrale ersetzen, wenn sie weg ist
  setInterval(() => {
    if (!KANN || document.hidden) return;
    if (rolle === "hub") zentraleListe();
    else if (rolle === "client") {
      meldeMich(false);
      if (Date.now() - letzteListe > 11000 && Date.now() - letzterVersuch > 8000) { status = "verbinde"; melden(); setTimeout(zentraleVersuchen, Math.random() * 2500); }
    }
  }, 3500);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { abbauen(); status = "pause"; melden(); } else aufbauen(); });
  addEventListener("pagehide", abbauen);
  if (KANN) setTimeout(aufbauen, 800);

  // ---------- App ----------
  const fmt = (n) => Math.round(n).toLocaleString("de-DE");
  const kurz = (n) => (Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1).replace(".", ",") + " Mio" : Math.abs(n) >= 1e4 ? Math.round(n / 1e3) + "k" : fmt(n));
  const e = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const dauer = (t) => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? "gerade eben" : m < 60 ? `seit ${m} Min` : `seit ${Math.floor(m / 60)} Std ${m % 60} Min`; };
  const nameVon = (p) => p.n || "Spieler " + p.id.slice(1, 4).toUpperCase();
  const avatar = (p, gr) => (typeof avatarHTML === "function" ? avatarHTML({ name: nameVon(p), frame: p.r, photo: fotos[p.id] && fotos[p.id].src }, gr) : `<span class="ol-ini">${e(nameVon(p).slice(0, 1))}</span>`);
  const alle = () => { const l = liste.slice(); if (!l.some((x) => x.id === ich) && E.sichtbar) l.push(profil()); return l.sort((a, b) => b.v - a.v); };
  function start(root) {
    const merk = String(Math.random()); root.dataset.online = merk;
    let auf = null;
    function zeichnen() {
      if (root.dataset.online !== merk) return;
      const sc = root.querySelector(".ol-body") ? root.querySelector(".ol-body").scrollTop : 0;
      if (auf) return detail(auf);
      const l = alle(), andere = l.filter((x) => x.id !== ich).length, pr = typeof loadProfile === "function" ? loadProfile() : null;
      const st = !KANN ? `<p class="ol-info">Online-Spieler gibt es auf der Website: <b>platano008.github.io/chemie</b>. Hier im Vorschau-Fenster geht das leider nicht.</p>`
        : status === "verbinde" ? `<p class="ol-info"><i class="ol-lade"></i> Verbinde mit den anderen …</p>` : status === "pause" ? `<p class="ol-info">Pause – komm zurück in den Tab.</p>`
        : status === "fehler" ? `<p class="ol-info fehler"><b>Keine Verbindung zum Online-Server.</b> ${fehler === "zeit" || fehler === "zu" || fehler === "ws" ? "Das WLAN hier lässt den Server (0.peerjs.com) wohl nicht durch – in Schul-WLANs ist das oft gesperrt. Probier es mit mobilen Daten oder zu Hause." : "Der Server hat abgelehnt. Ich versuche es gleich nochmal."} <small>Neuer Versuch läuft automatisch …</small></p>` : "";
      root.innerHTML = `<div class="ol"><header class="ol-kopf"><div><b>Online</b><small><i class="ol-punkt ${status === "online" ? "an" : ""}"></i>${status === "online" ? `${andere} ${andere === 1 ? "anderer Spieler" : "andere Spieler"} online` : status === "fehler" ? "keine Verbindung" : KANN ? "verbinde …" : "nur auf der Website"}</small></div>
          <label class="ol-sicht"><input type="checkbox" ${E.sichtbar ? "checked" : ""}><span>Für andere sichtbar</span></label></header>
        <div class="ol-body">${st}
          ${!pr ? `<form class="ol-name"><b>Wie heißt du?</b><small>Damit die anderen sehen, wer du bist.</small><div><input maxlength="20" placeholder="Dein Name" aria-label="Dein Name" autocomplete="nickname"><button>OK</button></div></form>` : ""}
          <ol class="ol-liste">${l.map((p, i) => `<li><button data-id="${e(p.id)}" class="${p.id === ich ? "du" : ""}"><span class="ol-rang ${i < 3 ? "r" + i : ""}">${i + 1}</span>${avatar(p, "2.6em")}<span class="ol-n"><b>${e(nameVon(p))}${p.id === ich ? ` <em>Du</em>` : ""}</b><small>📍 ${e(p.app || "Handy")}</small></span><span class="ol-v"><b>${kurz(p.v)} e⁻</b><small>Vermögen</small></span></button></li>`).join("")}</ol>
          ${KANN && status === "online" && !andere ? `<p class="ol-info">Gerade ist niemand sonst da. Schick deinen Freunden den Link!</p>` : ""}
        </div></div>`;
      root.querySelector(".ol-body").scrollTop = sc;
      root.querySelector(".ol-sicht input").onchange = (ev) => { E.sichtbar = ev.target.checked; eSave(); if (rolle === "client") meldeMich(true); zeichnen(); };
      root.querySelectorAll("[data-id]").forEach((b) => (b.onclick = () => { auf = b.dataset.id; zeichnen(); }));
      const f = root.querySelector(".ol-name");
      if (f) f.onsubmit = (ev) => { ev.preventDefault(); const n = f.querySelector("input").value.trim().slice(0, 20); if (!n) return; saveProfile(Object.assign({ frame: "schlicht", photo: null, pet: "hoppel" }, JSON.parse(localStorage.getItem("mertzlab-profil") || "{}") || {}, { name: n })); zeichnen(); };
    }
    function detail(id) {
      const p = alle().find((x) => x.id === id);
      if (!p) { auf = null; return zeichnen(); }
      const rang = alle().findIndex((x) => x.id === id) + 1;
      root.innerHTML = `<div class="ol"><header class="ol-kopf"><button class="ol-zur" aria-label="Zurück">‹</button><div><b>Profil</b><small>Platz ${rang} von ${alle().length}</small></div></header>
        <div class="ol-body"><section class="ol-profil"><div class="ol-gross">${avatar(p, "6em")}</div><h2>${e(nameVon(p))}${p.id === ich ? " <em>Du</em>" : ""}</h2>
          <p><i class="ol-punkt an"></i>online ${dauer(p.seit)} · 📍 ${e(p.app || "Handy")}</p>
          <div class="ol-mertz">${window.Teacher ? `<div class="teacher-fig t-idle">${Teacher.svg(p.sk)}</div>` : ""}<small>Skin: ${e(((window.Skins && Skins.SKINS.find((s) => s.id === p.sk)) || { n: "Klassik" }).n)}</small></div></section>
          <section class="ol-werte">
            <div class="gross"><small>Vermögen</small><b>${fmt(p.v)} e⁻</b></div>
            <div><small>Bargeld</small><b>${kurz(p.g)}</b></div><div><small>Aktien</small><b>${kurz(p.d)}</b></div>
            <div><small>Häuser</small><b>${p.h}</b></div><div><small>Mining-Rechner</small><b>${p.m}</b></div>
            <div><small>Slot-Level</small><b>${p.lvl}</b></div><div><small>Gekaufte Apps</small><b>${p.a}</b></div>
          </section></div></div>`;
      root.querySelector(".ol-zur").onclick = () => { auf = null; zeichnen(); };
    }
    let druck = false, spaeter = false;
    root.addEventListener("pointerdown", () => (druck = true));
    const los = () => { druck = false; if (spaeter) { spaeter = false; setTimeout(neu, 0); } };
    root.addEventListener("pointerup", los); root.addEventListener("pointercancel", los);
    function neu() {
      if (root.dataset.online !== merk || !root.querySelector(".ol")) return removeEventListener("online", neu);
      if (druck || (document.activeElement && root.contains(document.activeElement) && document.activeElement.tagName === "INPUT" && document.activeElement.type !== "checkbox")) { spaeter = true; return; }
      zeichnen();
    }
    addEventListener("online", neu);
    zeichnen();
  }
  return { start, kann: KANN, anzahl: () => (status === "online" ? liste.filter((x) => x.id !== ich).length : 0), status: () => status, _liste: () => liste };
})();
