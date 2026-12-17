// Verbindung zwischen Beamer (Host) und Handys (Spieler).
// Normal: PeerJS (WebRTC). Testmodus mit ?local=1: BroadcastChannel (mehrere Tabs im selben Browser).

// Alter Name: gespeicherte Daten aus „chemiequiz-…“ einmalig übernehmen
try { for (const k of Object.keys(localStorage)) if (k.startsWith("chemiequiz-")) { const n = "mertzlab-" + k.slice(11); if (localStorage.getItem(n) === null) localStorage.setItem(n, localStorage.getItem(k)); localStorage.removeItem(k); } } catch (e) {}
const PEER_PREFIX = "mertzlab-pw-";
const PEER_OPTS = {
  config: {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:global.stun.twilio.com:3478" },
      {
        urls: ["turn:openrelay.metered.ca:80", "turn:openrelay.metered.ca:443", "turns:openrelay.metered.ca:443?transport=tcp"],
        username: "openrelayproject",
        credential: "openrelayproject"
      }
    ]
  }
};
const ARTEFAKT = false; // in Claude: Spielleitung und Spieler laufen im selben Browser. Auf GitHub: false
const LOCAL_MODE = ARTEFAKT || new URLSearchParams(location.search).has("local");
const LIVE_URL = "https://platano008.github.io/chemie/";

function makeConn(sendFn) {
  return { send: sendFn, _on: {}, on(ev, f) { this._on[ev] = f; }, emit(ev, d) { if (this._on[ev]) this._on[ev](d); } };
}

// ---------- HOST ----------
function hostListen(code, h) {
  if (LOCAL_MODE) {
    if (hostListen.bc) hostListen.bc.close();
    const bc = hostListen.bc = new BroadcastChannel("rz-" + code);
    const conns = {};
    bc.onmessage = (e) => {
      const m = e.data;
      if (m.to !== "host") return;
      if (m.type === "open") {
        const c = makeConn((d) => bc.postMessage({ to: m.from, from: "host", type: "data", data: d }));
        conns[m.from] = c;
        bc.postMessage({ to: m.from, from: "host", type: "open" });
        h.join(c);
        return;
      }
      const c = conns[m.from];
      if (!c) return;
      if (m.type === "data") c.emit("data", m.data);
      if (m.type === "close") c.emit("close");
    };
    hostListen.ende = () => { try { bc.postMessage({ to: "alle", type: "close" }); bc.close(); } catch (e) {} };
    window.addEventListener("pagehide", hostListen.ende);
    setTimeout(() => h.ready(code), 0);
    return;
  }
  if (typeof Peer === "undefined") { h.error({ type: "no-peerjs" }); return; }
  hostPeer(code, h, 4);
}
// Nach dem Neuladen ist der Raum manchmal noch kurz belegt: dann ein paar Mal neu versuchen
function hostPeer(code, h, versuche) {
  const peer = new Peer(PEER_PREFIX + code, PEER_OPTS);
  hostListen.ende = () => { try { peer.destroy(); } catch (e) {} };
  window.addEventListener("pagehide", () => { try { peer.destroy(); } catch (e) {} });
  peer.on("open", () => h.ready(code));
  peer.on("error", (e) => {
    if (e && e.type === "unavailable-id" && versuche > 0) { try { peer.destroy(); } catch (x) {} setTimeout(() => hostPeer(code, h, versuche - 1), 2500); return; }
    h.error(e, peer);
  });
  peer.on("disconnected", () => { try { peer.reconnect(); } catch (e) {} });
  peer.on("connection", (conn) => {
    const c = makeConn((d) => { try { conn.send(d); } catch (e) {} });
    conn.on("open", () => h.join(c));
    conn.on("data", (d) => c.emit("data", d));
    conn.on("close", () => c.emit("close"));
    conn.on("error", () => c.emit("close"));
  });
}

// ---------- SPIELER ----------
function joinHost(code, h) {
  if (LOCAL_MODE) {
    const id = "p" + Math.random().toString(36).slice(2, 9);
    const bc = new BroadcastChannel("rz-" + code);
    const c = makeConn((d) => bc.postMessage({ to: "host", from: id, type: "data", data: d }));
    let opened = false;
    bc.onmessage = (e) => {
      const m = e.data;
      if (m.to === "alle" && m.type === "close") { if (opened) c.emit("close"); return; }
      if (m.to !== id) return;
      if (m.type === "open") { opened = true; h.open(c); }
      else if (m.type === "data") c.emit("data", m.data);
    };
    bc.postMessage({ to: "host", from: id, type: "open" });
    c.close = () => { try { bc.postMessage({ to: "host", from: id, type: "close" }); bc.close(); } catch (e) {} };
    window.addEventListener("beforeunload", c.close);
    setTimeout(() => { if (!opened) { bc.close(); h.error({ type: "peer-unavailable" }); } }, 2500);
    return c;
  }
  if (typeof Peer === "undefined") { h.error({ type: "no-peerjs" }); return { close() {} }; }
  const peer = new Peer(undefined, PEER_OPTS);
  let opened = false, vorbei = false;
  const weg = () => { try { peer.destroy(); } catch (e) {} };
  const fehler = (e) => { if (opened || vorbei) return; vorbei = true; weg(); h.error(e); };
  peer.on("open", () => {
    const conn = peer.connect(PEER_PREFIX + code, { reliable: true });
    const c = makeConn((d) => { try { conn.send(d); } catch (e) {} });
    c.close = weg;
    conn.on("open", () => { if (vorbei) return; opened = true; h.open(c); });
    conn.on("data", (d) => c.emit("data", d));
    conn.on("close", () => c.emit("close"));
    conn.on("error", () => c.emit("close"));
  });
  peer.on("error", fehler);
  window.addEventListener("pagehide", weg);
  setTimeout(() => fehler({ type: "timeout" }), 15000);
  return { close() { vorbei = true; weg(); } };
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

const ANSWER_TAGS = [
  { sym: "H", cls: "a0" },
  { sym: "C", cls: "a1" },
  { sym: "N", cls: "a2" },
  { sym: "O", cls: "a3" }
];

// Sekunden für eine Frage: zeit in der Frage, sonst geschätzt (Text lesen, Moleküle anschauen)
const JOKER_ZEIT = 20; // so viele Sekunden extra bringt ein Lernzettel-Joker
function zeitFuer(f) {
  if (f.zeit > 0) return f.zeit;
  const worte = [f.frage].concat(f.antworten).join(" ").split(/\s+/).length, mol = (f.bilder || []).filter(Boolean).length + (f.bild || []).length * 2;
  return Math.min(45, Math.round((8 + worte * 0.4 + mol * 2) / 5) * 5);
}

// Quiz mit Themen in eine flache Fragenliste umwandeln.
function flattenQuiz(q) {
  const themen = q.themen || [{ thema: q.thema || "Quiz", lernzettel: "lernzettel.html", fragen: q.fragen }];
  const out = [];
  themen.forEach((t, ti) => t.fragen.forEach((f, fi) => out.push(Object.assign({}, f, {
    zeit: zeitFuer(f), thema: t.thema, lernzettel: t.lernzettel || "lernzettel.html", ti, tCount: themen.length, tqi: fi, tTotal: t.fragen.length
  }))));
  return out;
}
