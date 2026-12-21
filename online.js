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
  const KANN = typeof ARTEFAKT !== "undefined" && !ARTEFAKT && typeof Peer !== "undefined";
  const OPTS = { debug: 0 };
  const ich = "u" + Math.random().toString(36).slice(2, 10), seit = Date.now();
  let E; try { E = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { E = {}; } if (E.sichtbar === undefined) E.sichtbar = true;
  const eSave = () => { try { localStorage.setItem(KEY, JSON.stringify(E)); } catch (e) {} };
  let status = KANN ? "verbinde" : "aus", rolle = null, peer = null, sock = null, liste = [], letzteListe = 0, hubVersuch = null;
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
  const senden = (dst, payload) => { try { sock && sock.send({ type: "CANDIDATE", dst, payload: Object.assign({ mzo: 1 }, payload) }); } catch (e) {} };
  function horchen(s, wer) {
    s.on("message", (m) => {
      const p = m && m.payload;
      if (!p || !p.mzo || !m.src || wer !== rolle) return;
      try { (rolle === "hub" ? alsZentrale : alsSpieler)(m.src, p); } catch (e) {}
    });
  }
  function alsZentrale(src, p) {
    if (p.art === "ich") { clients[src] = Object.assign(clients[src] || {}, { p: p.p ? sauber(p.p) : null, t: Date.now() }); if (p.foto && fotoOk(p.foto) && clients[src].p) fotos[clients[src].p.id] = { v: String(p.foto.length), src: p.foto }; }
    else if (p.art === "holfoto" && typeof p.id === "string" && fotos[p.id]) senden(src, { art: "foto", id: p.id, src: fotos[p.id].src });
    else if (p.art === "tschuess") { delete clients[src]; zentraleListe(); }
  }
  function alsSpieler(src, p) {
    if (src !== LOBBY) return;
    if (p.art === "liste" && Array.isArray(p.l)) {
      liste = p.l.slice(0, 200).map(sauber).filter(Boolean); letzteListe = Date.now(); status = "online"; melden();
      // fehlende Fotos holen (höchstens 4 auf einmal)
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
    liste = l; letzteListe = jetzt; status = "online"; melden();
    Object.keys(clients).forEach((k) => senden(k, { art: "liste", l, foto: clients[k].p && clients[k].p.fv && !(fotos[clients[k].p.id]) ? "bitte" : undefined }));
  }
  function abbauen() {
    clearTimeout(hubVersuch);
    if (rolle === "client") senden(LOBBY, { art: "tschuess" });
    const alt = peer; peer = null; sock = null; rolle = null;
    setTimeout(() => { try { alt && alt.destroy(); } catch (e) {} }, 150);
  }
  function aufbauen() {
    if (!KANN || peer || document.hidden) return;
    status = "verbinde"; melden(); zentraleWerden();
  }
  function zentraleWerden() {
    let hp; try { hp = new Peer(LOBBY, OPTS); } catch (e) { return spielerWerden(); }
    let fertig = false;
    hp.on("open", () => {
      fertig = true;
      if (document.hidden) { try { hp.destroy(); } catch (e) {} return; }
      const alt = peer; peer = hp; sock = hp.socket || hp._socket; rolle = "hub"; horchen(sock, "hub");
      try { alt && alt !== hp && alt.destroy(); } catch (e) {}
      zentraleListe();
    });
    hp.on("error", (e) => {
      if (fertig) return;
      fertig = true; try { hp.destroy(); } catch (x) {}
      if (!peer) spielerWerden();
    });
    hp.on("disconnected", () => { if (peer === hp) { try { hp.reconnect(); } catch (e) {} } });
  }
  function spielerWerden() {
    if (peer) return;
    let cp; try { cp = new Peer(undefined, OPTS); } catch (e) { status = "aus"; melden(); return; }
    peer = cp; rolle = "client";
    cp.on("open", () => { if (peer !== cp) return; sock = cp.socket || cp._socket; horchen(sock, "client"); letzteListe = Date.now(); meldeMich(true); });
    cp.on("error", () => {});
    cp.on("disconnected", () => { if (peer === cp) { try { cp.reconnect(); } catch (e) {} } });
  }
  // Takt: melden, Liste schicken, Zentrale ersetzen
  setInterval(() => {
    if (!KANN || document.hidden || !peer) return;
    try { peer._lostMessages && peer._lostMessages.clear && peer._lostMessages.clear(); } catch (e) {}
    if (rolle === "hub") zentraleListe();
    else if (rolle === "client" && sock) {
      meldeMich(false);
      if (Date.now() - letzteListe > 11000 && !hubVersuch) { // keine Zentrale mehr da: selbst übernehmen
        status = "verbinde"; melden();
        hubVersuch = setTimeout(() => { hubVersuch = null; if (rolle !== "client") return; const alt = peer; peer = null; rolle = null; zentraleWerdenDann(alt); }, 300 + Math.random() * 2500);
      }
    }
  }, 3500);
  function zentraleWerdenDann(alterClient) {
    let hp; try { hp = new Peer(LOBBY, OPTS); } catch (e) { peer = alterClient; rolle = "client"; return; }
    let fertig = false;
    hp.on("open", () => { fertig = true; try { alterClient && alterClient.destroy(); } catch (e) {} peer = hp; sock = hp.socket || hp._socket; rolle = "hub"; horchen(sock, "hub"); zentraleListe(); });
    hp.on("error", () => { if (fertig) return; fertig = true; try { hp.destroy(); } catch (e) {} peer = alterClient; rolle = "client"; sock = alterClient && (alterClient.socket || alterClient._socket); letzteListe = Date.now(); });
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) { abbauen(); status = "pause"; melden(); } else aufbauen(); });
  addEventListener("pagehide", abbauen);
  if (KANN) setTimeout(aufbauen, 1200);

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
        : status === "verbinde" ? `<p class="ol-info"><i class="ol-lade"></i> Verbinde mit den anderen …</p>` : status === "pause" ? `<p class="ol-info">Pause – komm zurück in den Tab.</p>` : "";
      root.innerHTML = `<div class="ol"><header class="ol-kopf"><div><b>Online</b><small><i class="ol-punkt ${status === "online" ? "an" : ""}"></i>${status === "online" ? `${andere} ${andere === 1 ? "anderer Spieler" : "andere Spieler"} online` : KANN ? "verbinde …" : "nur auf der Website"}</small></div>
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
