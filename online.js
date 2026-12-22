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
  // Adresse der Firebase Realtime Database (leer: PeerJS-Vermittlungsserver benutzen)
  const DB = "https://mertzlab-default-rtdb.firebaseio.com";
  const LOBBY = (typeof PEER_PREFIX !== "undefined" ? PEER_PREFIX : "mertzlab-pw-") + "online-lobby-2";
  const KANN = typeof ARTEFAKT !== "undefined" && !ARTEFAKT && typeof WebSocket !== "undefined";
  let E; try { E = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { E = {}; } if (E.sichtbar === undefined) E.sichtbar = true;
  // feste Spieler-ID pro Gerät, damit der letzte Spielstand gespeichert bleibt
  if (typeof E.id !== "string" || !/^u[a-z0-9]{8,10}$/.test(E.id)) { E.id = "u" + (Math.random().toString(36).slice(2) + "00000000").slice(0, 9); try { localStorage.setItem(KEY, JSON.stringify(E)); } catch (e) {} }
  const ich = E.id, seit = Date.now();
  const eSave = () => { try { localStorage.setItem(KEY, JSON.stringify(E)); } catch (e) {} };
  let status = KANN ? "verbinde" : "aus", rolle = null, liste = [], letzteListe = 0;
  const clients = {}; // nur Zentrale: Peer-ID -> { p, t }
  const fotos = {}; // Spieler-ID -> { v, src }
  const melden = () => dispatchEvent(new Event("online"));

  // ---------- eigenes Profil ----------
  const APPNAME = { home: "Startbildschirm", slot: "Slot", cash: "Aktien", immo: "Mertz-Immo", mining: "Mining", bank: "Bank", roulette: "Roulette", ninja: "Ninja", cbahn: "Bahn", kat: "Katapult", store: "Mertz-Store", appstore: "App Store", online: "Online", schwarz: "Black Market", poker: "Poker", tik: "TikStoff", ox: "Oxidr", mol: "Molgramm", safe: "Tresor" };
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
      v: geld + depot + immo + coins + spar - schulden, g: geld, d: depot, h: zahl(() => Immo.anzahl()), m: zahl(() => Object.values(Mining._D().rigs).reduce((a, b) => a + b, 0)),
      a: zahl(() => JSON.parse(localStorage.getItem("mertzlab-apps")).hab.length), st: (() => { try { return Immo.code(); } catch (e) { return ""; } })(), lvl: Math.round(lvl) || 1, app: wo(), o: E.ort || "", eg: zahl(() => Schwarz.anzahlEier()), seit, fv: fotoKlein ? String(fotoKlein.length) : "", solo: !!window.NUR_HANDY
    };
  }
  // fremde Profile prüfen: nur bekannte Felder, Längen und Zahlen begrenzt
  const SKINS = () => (window.Skins ? Skins.SKINS.map((s) => s.id) : ["std"]);
  function sauber(p) {
    if (!p || typeof p !== "object" || typeof p.id !== "string" || !/^u[a-z0-9]{4,12}$/.test(p.id)) return null;
    const z = (x) => (typeof x === "number" && isFinite(x) ? Math.max(-1e13, Math.min(1e13, Math.round(x))) : 0);
    const t = (x, n) => String(x == null ? "" : x).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").slice(0, n);
    return { id: p.id, n: t(p.n, 20), r: t(p.r, 20), sk: SKINS().includes(p.sk) ? p.sk : "std", v: z(p.v), g: z(p.g), d: z(p.d), h: z(p.h), m: z(p.m), a: z(p.a), lvl: Math.max(1, Math.min(999, z(p.lvl))), app: t(p.app, 24), seit: Math.min(Date.now(), z(p.seit)), fv: t(p.fv, 12), solo: !!p.solo, o: typeof p.o === "string" && /^[a-z]{2,14}$/.test(p.o) ? p.o : "", eg: Math.max(0, Math.min(99, z(p.eg))), st: typeof p.st === "string" && p.st.length < 1300 && /^([0-9a-z]{2}[a-j][1-3][0-9a-z][0-9])*(~[0-9a-z]{1,2})?$/.test(p.st) ? p.st : "", on: true };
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
    if (!KANN || DB || document.hidden) return;
    if (rolle === "hub") zentraleListe();
    else if (rolle === "client") {
      meldeMich(false);
      if (Date.now() - letzteListe > 11000 && Date.now() - letzterVersuch > 8000) { status = "verbinde"; melden(); setTimeout(zentraleVersuchen, Math.random() * 2500); }
    }
  }, 3500);
  if (!DB) {
    document.addEventListener("visibilitychange", () => { if (document.hidden) { abbauen(); status = "pause"; melden(); } else aufbauen(); });
    addEventListener("pagehide", abbauen);
    if (KANN) setTimeout(aufbauen, 800);
  }

  // ---------- Firebase (Realtime Database, ohne Bibliothek: REST + EventSource) ----------
  // Ist DB gesetzt, läuft alles darüber (geht auch auf Schul-iPads, die 0.peerjs.com sperren).
  // Jeder schreibt online/<id> = { t: Serverzeit, p: Profil als Text, f: kleines Foto } alle 15 s und liest die ganze Liste live mit.
  let es = null, baum = {}, versatz = 0, schreibT = null, fbFotoV = "";
  const fbUrl = (pfad) => `${DB}/online${pfad}.json`;
  function fbSchreiben(mitFoto) {
    if (!DB || !KANN || document.hidden) return;
    if (!E.sichtbar) { fetch(fbUrl("/" + ich), { method: "DELETE", keepalive: true }).catch(() => {}); return; }
    const pr = profil(), body = { t: { ".sv": "timestamp" }, p: JSON.stringify(pr) };
    if (fotoKlein && (mitFoto || fbFotoV !== pr.fv)) { body.f = fotoKlein; fbFotoV = pr.fv; }
    fetch(fbUrl("/" + ich), { method: "PATCH", body: JSON.stringify(body) }).then((r) => { if (!r.ok) throw r.status; }).catch(() => { fehler = "server"; if (status !== "online") { status = "fehler"; melden(); } });
  }
  function fbListe() {
    const jetzt = Date.now() + versatz;
    liste = Object.keys(baum).map((id) => {
      const x = baum[id]; if (!x || typeof x.t !== "number" || typeof x.p !== "string") return null;
      let p; try { p = sauber(JSON.parse(x.p)); } catch (e) { return null; }
      if (!p || p.id !== id) return null;
      p.on = jetzt - x.t < 45000; p.zuletzt = x.t - versatz;
      if (fotoOk(x.f)) fotos[id] = { v: String(x.f.length), src: x.f };
      return p;
    }).filter(Boolean);
    melden();
  }
  function fbAnwenden(art, d) {
    if (!d || typeof d.path !== "string") return;
    const teile = d.path.split("/").filter(Boolean);
    if (!teile.length) { baum = art === "patch" ? Object.assign(baum, d.data || {}) : (d.data && typeof d.data === "object" ? d.data : {}); }
    else {
      const id = teile[0];
      if (teile.length === 1) { if (art === "patch") baum[id] = Object.assign(baum[id] || {}, d.data); else if (d.data == null) delete baum[id]; else baum[id] = d.data; }
      else { baum[id] = baum[id] || {}; const k = teile[1]; if (art === "patch") baum[id][k] = Object.assign(baum[id][k] || {}, d.data); else if (d.data == null) delete baum[id][k]; else baum[id][k] = d.data; }
      if (id === ich && baum[id] && typeof baum[id].t === "number") versatz = baum[id].t - Date.now();
    }
    if (status !== "online") { status = "online"; fehler = ""; }
    fbListe();
  }
  function fbAn() {
    if (!DB || es || document.hidden) return;
    status = "verbinde"; melden();
    try { es = new EventSource(fbUrl("")); } catch (e) { status = "fehler"; fehler = "zu"; melden(); return; }
    const offen = es;
    const warte = setTimeout(() => { if (es === offen && status !== "online") { fehler = "zeit"; status = "fehler"; melden(); } }, 10000);
    es.addEventListener("put", (ev) => { clearTimeout(warte); try { fbAnwenden("put", JSON.parse(ev.data)); } catch (e) {} });
    es.addEventListener("patch", (ev) => { try { fbAnwenden("patch", JSON.parse(ev.data)); } catch (e) {} });
    es.addEventListener("cancel", () => { fehler = "server"; status = "fehler"; melden(); });
    es.onerror = () => { if (es !== offen) return; if (offen.readyState === 2) { es = null; if (status !== "online") { fehler = "zu"; status = "fehler"; melden(); } if (!document.hidden) setTimeout(fbAn, 6000); } };
    fbSchreiben(true);
    clearInterval(schreibT); schreibT = setInterval(() => { fbSchreiben(false); fbListe(); }, 15000);
    // Uraltes aufräumen (länger als 60 Tage nicht da)
    setTimeout(() => { const jetzt = Date.now() + versatz; Object.keys(baum).forEach((id) => { const x = baum[id]; if (id !== ich && (!x || typeof x.t !== "number" || jetzt - x.t > 60 * 24 * 60 * 60000)) fetch(fbUrl("/" + encodeURIComponent(id)), { method: "DELETE" }).catch(() => {}); }); }, 20000);
  }
  function fbAus() {
    clearInterval(schreibT); schreibT = null;
    if (es) { try { es.close(); } catch (e) {} es = null; }
    // letzten Spielstand speichern (oder ganz löschen, wenn unsichtbar)
    if (DB && KANN) {
      if (E.sichtbar) fetch(fbUrl("/" + ich), { method: "PATCH", keepalive: true, body: JSON.stringify({ t: { ".sv": "timestamp" }, p: JSON.stringify(Object.assign(profil(), { app: "offline" })) }) }).catch(() => {});
      else fetch(fbUrl("/" + ich), { method: "DELETE", keepalive: true }).catch(() => {});
    }
  }
  const jetztMelden = () => (DB ? fbSchreiben(true) : rolle === "client" && meldeMich(true));
  if (DB) {
    document.addEventListener("visibilitychange", () => { if (document.hidden) { fbAus(); status = "pause"; melden(); } else fbAn(); });
    addEventListener("pagehide", fbAus);
    if (KANN) setTimeout(fbAn, 800);
  }

  // ---------- App ----------
  const fmt = (n) => Math.round(n).toLocaleString("de-DE");
  const kurz = (n) => (Math.abs(n) >= 1e12 ? (n / 1e12).toFixed(n >= 1e13 ? 0 : 1).replace(".", ",") + " Bio" : Math.abs(n) >= 1e9 ? (n / 1e9).toFixed(Math.abs(n) >= 1e11 ? 0 : 1).replace(".", ",") + " Mrd" : Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1).replace(".", ",") + " Mio" : Math.abs(n) >= 1e4 ? Math.round(n / 1e3) + "k" : fmt(n));
  const e = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const dauer = (t) => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? "gerade eben" : m < 60 ? `seit ${m} Min` : `seit ${Math.floor(m / 60)} Std ${m % 60} Min`; };
  const vor = (t) => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? "gerade eben" : m < 60 ? `vor ${m} Min` : m < 48 * 60 ? `vor ${Math.round(m / 60)} ${Math.round(m / 60) === 1 ? "Stunde" : "Stunden"}` : `vor ${Math.round(m / 1440)} Tagen`; };
  const nameVon = (p) => p.n || "Spieler " + p.id.slice(1, 4).toUpperCase();
  const avatar = (p, gr) => (typeof avatarHTML === "function" ? avatarHTML({ name: nameVon(p), frame: p.r, photo: fotos[p.id] && fotos[p.id].src }, gr) : `<span class="ol-ini">${e(nameVon(p).slice(0, 1))}</span>`);
  // alle Spieler: ich immer mit frischen Zahlen, sortiert nach Vermögen
  const alle = () => { const l = liste.filter((x) => x.id !== ich); if (E.sichtbar || KANN) l.push(Object.assign(profil(), { on: true })); return l.sort((a, b) => b.v - a.v); };
  function start(root) {
    const merk = String(Math.random()); root.dataset.online = merk;
    let auf = null, stadt = null, lobby = null, tab = localStorage.getItem("mertzlab-online-tab") || "welt";
    const kopf = (andere) => `<header class="ol-kopf"><div><b>Online</b><small><i class="ol-punkt ${status === "online" ? "an" : ""}"></i>${status === "online" ? `${andere} ${andere === 1 ? "anderer" : "andere"} online` : status === "fehler" ? "keine Verbindung" : KANN ? "verbinde …" : "nur auf der Website"}</small></div>
      <div class="ol-tabs" role="tablist"><button role="tab" data-tab="welt" class="${tab === "welt" ? "an" : ""}" aria-selected="${tab === "welt"}">🌍 Welt</button><button role="tab" data-tab="liste" class="${tab === "liste" ? "an" : ""}" aria-selected="${tab === "liste"}">📋 Liste</button></div></header>`;
    const tabsBinden = () => root.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; try { localStorage.setItem("mertzlab-online-tab", tab); } catch (x) {} if (lobby) { lobby.aus(); lobby = null; } zeichnen(); }));
    function weltZeichnen() {
      const l = alle(), andere = l.filter((x) => x.id !== ich && x.on !== false).length;
      if (lobby && root.querySelector(".ol-weltbox")) { lobby.setzen(l); const k = root.querySelector(".ol-kopf"); k.querySelector("small").innerHTML = new DOMParser().parseFromString(kopf(andere), "text/html").querySelector("small").innerHTML; return; }
      const hinweis = !KANN ? "Online-Spieler gibt es auf der Website platano008.github.io/chemie." : status === "fehler" ? "Keine Verbindung zum Online-Server – neuer Versuch läuft …" : status === "verbinde" ? "Verbinde mit den anderen …" : "";
      root.innerHTML = `<div class="ol">${kopf(andere)}<div class="ol-weltbox"></div>${hinweis ? `<p class="ol-welt-info">${hinweis}</p>` : ""}</div>`;
      tabsBinden();
      lobby = Lobby.start(root.querySelector(".ol-weltbox"), { ich, meinOrt: () => E.ort || "", ortSetzen: (id) => { E.ort = id; eSave(); jetztMelden(); if (lobby) lobby.setzen(alle()); }, waehle: (id) => { auf = id; if (lobby) { lobby.aus(); lobby = null; } zeichnen(); } });
      lobby.setzen(l);
    }
    function zeichnen() {
      if (root.dataset.online !== merk || stadt) return;
      const sc = root.querySelector(".ol-body") ? root.querySelector(".ol-body").scrollTop : 0;
      if (auf) return detail(auf);
      if (tab === "welt" && window.Lobby) return weltZeichnen();
      const l = alle(), andere = l.filter((x) => x.id !== ich && x.on !== false).length, pr = typeof loadProfile === "function" ? loadProfile() : null;
      const st = !KANN ? `<p class="ol-info">Online-Spieler gibt es auf der Website: <b>platano008.github.io/chemie</b>. Hier im Vorschau-Fenster geht das leider nicht.</p>`
        : status === "verbinde" ? `<p class="ol-info"><i class="ol-lade"></i> Verbinde mit den anderen …</p>` : status === "pause" ? `<p class="ol-info">Pause – komm zurück in den Tab.</p>`
        : status === "fehler" ? `<p class="ol-info fehler"><b>Keine Verbindung zum Online-Server.</b> ${fehler === "zeit" || fehler === "zu" || fehler === "ws" ? (DB ? "Der Online-Server ist von hier aus nicht erreichbar." : "Dieses Gerät oder WLAN lässt den Server (0.peerjs.com) nicht durch – auf Schul-iPads ist er oft gesperrt.") : "Der Server hat abgelehnt. Ich versuche es gleich nochmal."} <small>Neuer Versuch läuft automatisch …</small></p>` : "";
      root.innerHTML = `<div class="ol">${kopf(andere)}
        <div class="ol-body">${st}<label class="ol-sicht"><input type="checkbox" ${E.sichtbar ? "checked" : ""}><span>Für andere sichtbar</span></label>
          ${!pr ? `<form class="ol-name"><b>Wie heißt du?</b><small>Damit die anderen sehen, wer du bist.</small><div><input maxlength="20" placeholder="Dein Name" aria-label="Dein Name" autocomplete="nickname"><button>OK</button></div></form>` : ""}
          ${zeilen(l.filter((p) => p.on !== false), l, "Gerade online")}
          ${l.some((p) => p.on === false) ? zeilen(l.filter((p) => p.on === false).sort((a, b) => b.zuletzt - a.zuletzt), l, "Zuletzt online") : ""}
          ${KANN && status === "online" && !andere ? `<p class="ol-info">Gerade ist niemand sonst da. Schick deinen Freunden den Link!</p>` : ""}
        </div></div>`;
      root.querySelector(".ol-body").scrollTop = sc;
      tabsBinden();
      root.querySelector(".ol-sicht input").onchange = (ev) => { E.sichtbar = ev.target.checked; eSave(); jetztMelden(); zeichnen(); };
      root.querySelectorAll("[data-id]").forEach((b) => (b.onclick = () => { auf = b.dataset.id; zeichnen(); }));
      const f = root.querySelector(".ol-name");
      if (f) f.onsubmit = (ev) => { ev.preventDefault(); const n = f.querySelector("input").value.trim().slice(0, 20); if (!n) return; saveProfile(Object.assign({ frame: "schlicht", photo: null, pet: "hoppel" }, JSON.parse(localStorage.getItem("mertzlab-profil") || "{}") || {}, { name: n })); zeichnen(); };
    }
    function zeilen(teil, l, titel) {
      return `<h3 class="ol-h">${titel} <small>${teil.length}</small></h3><ol class="ol-liste">${teil.map((p) => { const i = l.indexOf(p); return `<li><button data-id="${e(p.id)}" class="${p.id === ich ? "du" : ""} ${p.on === false ? "weg" : ""}"><span class="ol-rang ${i < 3 ? "r" + i : ""}">${i + 1}</span>${avatar(p, "2.6em")}<span class="ol-n"><b>${e(nameVon(p))}${p.id === ich ? ` <em>Du</em>` : ""}</b><small>${p.on === false ? `⏱ zuletzt online ${vor(p.zuletzt)}` : `📍 ${e(p.app || "Handy")}`}</small></span><span class="ol-v"><b>${kurz(p.v)} e⁻</b><small>Vermögen</small></span></button></li>`; }).join("")}</ol>`;
    }
    function detail(id) {
      const p = alle().find((x) => x.id === id);
      if (!p) { auf = null; return zeichnen(); }
      const rang = alle().findIndex((x) => x.id === id) + 1;
      root.innerHTML = `<div class="ol"><header class="ol-kopf"><button class="ol-zur" aria-label="Zurück">‹</button><div><b>Profil</b><small>Platz ${rang} von ${alle().length}</small></div></header>
        <div class="ol-body"><section class="ol-profil"><div class="ol-gross">${avatar(p, "6em")}</div><h2>${e(nameVon(p))}${p.id === ich ? " <em>Du</em>" : ""}</h2>
          <p>${p.on === false ? `<i class="ol-punkt"></i>zuletzt online ${vor(p.zuletzt)}` : `<i class="ol-punkt an"></i>online ${dauer(p.seit)} · 📍 ${e(p.app || "Handy")}`}</p>
          <div class="ol-mertz">${window.Teacher ? `<div class="teacher-fig t-idle">${Teacher.svg(p.sk)}</div>` : ""}<small>Skin: ${e(((window.Skins && Skins.SKINS.find((s) => s.id === p.sk)) || { n: "Klassik" }).n)}</small></div></section>
          <section class="ol-werte">
            <div class="gross"><small>Vermögen</small><b>${Math.abs(p.v) >= 1e9 ? kurz(p.v) : fmt(p.v)} e⁻</b>${Math.abs(p.v) >= 1e9 ? `<span>${fmt(p.v)} e⁻</span>` : ""}</div>
            <div><small>Bargeld</small><b>${kurz(p.g)}</b></div><div><small>Aktien</small><b>${kurz(p.d)}</b></div>
            <div><small>Häuser</small><b>${p.h}</b></div><div><small>Mining-Rechner</small><b>${p.m}</b></div>
            <div><small>Slot-Level</small><b>${p.lvl}</b></div><div><small>Easter Eggs</small><b>🥚 ${p.eg || 0}</b></div><div><small>Stadt in</small><b>${window.Lobby ? Lobby.ortFlagge(p.o) + " " + e(Lobby.ortName(p.o)) : "–"}</b></div><div><small>Gekaufte Apps</small><b>${p.a}</b></div>
          </section>
          ${p.st && window.Immo && Immo.ansicht ? `<button class="ol-stadt">🏙️ ${p.id === ich ? "Meine Stadt" : "Stadt von " + e(nameVon(p))} ansehen<small>${p.h} ${p.h === 1 ? "Haus" : "Häuser"}</small></button>` : p.h ? "" : `<p class="ol-info">Noch keine Häuser in Mertz-Immo.</p>`}</div></div>`;
      root.querySelector(".ol-zur").onclick = () => { auf = null; zeichnen(); };
      const sb = root.querySelector(".ol-stadt");
      if (sb) sb.onclick = () => { stadt = p; Immo.ansicht(root, p.st, p.id === ich ? "Meine Stadt" : "Stadt von " + nameVon(p), () => { stadt = null; zeichnen(); }); };
    }
    let druck = false, spaeter = false;
    root.addEventListener("pointerdown", () => (druck = true));
    const los = () => { druck = false; if (spaeter) { spaeter = false; setTimeout(neu, 0); } };
    root.addEventListener("pointerup", los); root.addEventListener("pointercancel", los);
    function neu() {
      if (root.dataset.online !== merk || (!root.querySelector(".ol") && !stadt)) return removeEventListener("online", neu);
      if (stadt) return;
      if (druck || (document.activeElement && root.contains(document.activeElement) && document.activeElement.tagName === "INPUT" && document.activeElement.type !== "checkbox")) { spaeter = true; return; }
      zeichnen();
    }
    addEventListener("online", neu);
    zeichnen();
  }
  return { start, ort: () => E.ort || "", kann: KANN, anzahl: () => (status === "online" ? liste.filter((x) => x.id !== ich && x.on !== false).length : 0), status: () => status, _liste: () => liste };
})();
