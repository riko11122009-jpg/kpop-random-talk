// K-POP RANDOM TALK - Render版（単一プロセス・メモリ内状態）
import http from "node:http";
import crypto from "node:crypto";
import { WebSocketServer } from "ws";
import { PAGE_HTML } from "./page.js";

const PORT = process.env.PORT || 3000;
const THEMES = ["なんでも雑談", "推し語り", "ライブ・ツアー", "曲・アルバム", "グッズ・トレカ", "日常・趣味"];
const GRACE_MS = 600_000;
const BROADEN_AFTER_MS = 5_000;
const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY = 200;

const clients = new Map(); // connId -> info {ws,...}
const byClientKey = new Map(); // clientKey -> connId
const sessions = new Map(); // clientKey -> saved session
const histories = new Map(); // chatId -> []
const pastByClient = new Map(); // clientKey -> [{partnerKey,nickname,theme,chatId,at}]
const reports = [];
const penalties = new Map(); // clientKey -> until

function cleanNickname(v) {
  if (typeof v !== "string") return "名無し";
  return v.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 20) || "名無し";
}
function cleanOshi(v) {
  if (typeof v !== "string") return "雑食・なんでも";
  const c = v.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 24);
  if (!c || containsPersonalInfo(c)) return "雑食・なんでも";
  return c;
}
function containsPersonalInfo(text) {
  const t = text.replace(/[\s　]/g, "");
  if (/https?:\/\//i.test(t) || /www\./i.test(t)) return true;
  if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(t)) return true;
  if (/(?:\+?81|0)\d{9,10}/.test(t.replace(/-/g, ""))) return true;
  if (/(line|ライン)(id|アイディー|交換|教えて)/i.test(t)) return true;
  if (/(インスタ|instagram|twitter|x\.com|tiktok|カカオ|kakao)(id|アカウント|交換|教えて)/i.test(t)) return true;
  return false;
}
function send(info, obj) {
  try { if (info && info.ws && info.ws.readyState === 1) info.ws.send(JSON.stringify(obj)); } catch {}
}
function counts() {
  let waiting = 0;
  for (const i of clients.values()) if (i.state === "waiting") waiting++;
  return { online: clients.size, waiting };
}
function partnerOf(info) {
  if (!info.partnerId) return null;
  return clients.get(info.partnerId) || null;
}
function appendHistory(info, entry) {
  if (!info.chatId) return;
  let h = histories.get(info.chatId);
  if (!h) { h = []; histories.set(info.chatId, h); }
  h.push(entry);
  if (h.length > MAX_HISTORY) h.splice(0, h.length - MAX_HISTORY);
}
function recordPast(a, b) {
  for (const [me, other] of [[a, b], [b, a]]) {
    if (!me.clientKey || !other.clientKey) continue;
    let list = (pastByClient.get(me.clientKey) || []).filter((p) => p.partnerKey !== other.clientKey);
    list.unshift({ partnerKey: other.clientKey, nickname: other.nickname, theme: other.theme, chatId: me.chatId, at: Date.now() });
    pastByClient.set(me.clientKey, list.slice(0, 2));
  }
}
function sendPastList(info) {
  const list = (pastByClient.get(info.clientKey) || []).map((p) => {
    const connId = byClientKey.get(p.partnerKey);
    const other = connId ? clients.get(connId) : null;
    return { nickname: p.nickname, theme: p.theme, online: !!other, busy: !!other && other.state === "chatting", partnerKey: p.partnerKey };
  });
  send(info, { type: "past_list", partners: list });
}
function checkRate(info) {
  const now = Date.now();
  info.rate = (info.rate || []).filter((t) => now - t < 10_000);
  if (info.rate.length >= 12) {
    send(info, { type: "error", message: "送信が速すぎます。少し待ってください。" });
    return false;
  }
  info.rate.push(now);
  return true;
}
function endChat(info, notifyPartner = true) {
  const partner = partnerOf(info);
  if (partner && partner.chatId === info.chatId) {
    recordPast(info, partner);
    partner.state = "idle"; partner.partnerId = null; partner.partnerClientKey = null;
    partner.chatId = null; partner.revealed = false; partner.partnerRevealed = false;
    if (notifyPartner) send(partner, { type: "partner_left" });
  }
  info.state = "idle"; info.partnerId = null; info.partnerClientKey = null;
  info.chatId = null; info.revealed = false; info.partnerRevealed = false;
}
function startChat(a, b, chatId, history) {
  a.state = "chatting"; b.state = "chatting";
  a.partnerId = b.id; b.partnerId = a.id;
  a.partnerClientKey = b.clientKey; b.partnerClientKey = a.clientKey;
  a.chatId = chatId; b.chatId = chatId;
  a.revealed = false; b.revealed = false;
  a.partnerRevealed = false; b.partnerRevealed = false;
  recordPast(a, b);
  for (const [me, other] of [[a, b], [b, a]]) {
    send(me, {
      type: history ? "reunited" : "matched",
      partnerNickname: other.nickname, theme: me.theme,
      history: history || undefined,
      partnerOshi: me.partnerRevealed ? other.oshi : undefined,
      revealed: me.revealed || undefined,
    });
  }
}
function tryMatch(info) {
  const now = Date.now();
  const broadened = now - info.waitingSince >= BROADEN_AFTER_MS;
  let best = null;
  for (const other of clients.values()) {
    if (other.id === info.id || other.state !== "waiting") continue;
    if (other.clientKey === info.clientKey) continue;
    if (!broadened && info.lastPartnerClientKey && other.clientKey === info.lastPartnerClientKey) continue;
    if (!broadened && other.theme !== info.theme) continue;
    if (!best || other.waitingSince < best.waitingSince) best = other;
  }
  if (!best) return false;
  const chatId = crypto.randomUUID();
  histories.set(chatId, []);
  startChat(info, best, chatId, null);
  return true;
}

async function handleMessage(info, raw) {
  let data;
  try { data = JSON.parse(raw); } catch { return; }
  if (!data || typeof data.type !== "string") return;

  if (data.type === "ping") {
    const c = counts();
    send(info, { type: "pong", online: c.online, waiting: c.waiting });
    return;
  }
  if (data.type === "hello") {
    info.nickname = cleanNickname(data.nickname);
    info.oshi = cleanOshi(data.oshi);
    info.theme = THEMES.includes(data.theme) ? data.theme : THEMES[0];
    info.adult = data.adult === true;
    const clientId = typeof data.clientId === "string" ? data.clientId.slice(0, 100) : "";
    info.clientKey = clientId ? crypto.createHash("sha256").update(clientId).digest("hex").slice(0, 32) : info.id;
    // 同一クライアントの旧接続を置き換える
    const oldId = byClientKey.get(info.clientKey);
    if (oldId && oldId !== info.id) {
      const old = clients.get(oldId);
      if (old && (old.state === "chatting" || old.state === "waiting") && !data.resume) {
        send(info, { type: "error", message: "別のタブで開いています。タブを1つにしてください。" });
        try { info.ws.close(4001, "duplicate"); } catch {}
        return;
      }
      if (old) { old.superseded = true; try { old.ws.close(4001, "superseded"); } catch {} }
    }
    byClientKey.set(info.clientKey, info.id);
    const c = counts();
    send(info, { type: "welcome", online: c.online, waiting: c.waiting });
    sendPastList(info);
    // 復帰
    const saved = sessions.get(info.clientKey);
    if (saved && saved.chatId && Date.now() - saved.savedAt < GRACE_MS) {
      const partnerId = byClientKey.get(saved.partnerClientKey);
      const partner = partnerId ? clients.get(partnerId) : null;
      if (partner && partner.chatId === saved.chatId) {
        sessions.delete(info.clientKey);
        info.state = "chatting"; info.chatId = saved.chatId;
        info.partnerId = partner.id; info.partnerClientKey = saved.partnerClientKey;
        info.revealed = saved.revealed; info.partnerRevealed = saved.partnerRevealed;
        partner.partnerId = info.id;
        const history = (histories.get(saved.chatId) || []).map((h) => ({ ...h, mine: h.fromClientKey === info.clientKey }));
        send(info, { type: "resumed", partnerNickname: partner.nickname, theme: info.theme, history, partnerOshi: info.partnerRevealed ? partner.oshi : undefined, revealed: info.revealed || undefined });
        if (partner.awayNotified) { partner.awayNotified = false; send(partner, { type: "partner_back" }); }
        return;
      }
      if (saved.ended) {
        sessions.delete(info.clientKey);
        send(info, { type: "partner_left" });
        sendPastList(info);
        return;
      }
    }
    return;
  }
  if (!info.clientKey) return;

  if (data.type === "search") {
    if (!info.adult) { send(info, { type: "error", message: "16歳以上確認とルール同意が必要です。" }); return; }
    const until = penalties.get(info.clientKey) || 0;
    if (until > Date.now()) { send(info, { type: "error", message: "通報により、しばらくマッチングできません。" }); return; }
    if (info.state === "chatting") return;
    if (info.state !== "waiting") { info.state = "waiting"; info.waitingSince = Date.now(); }
    if (!tryMatch(info)) {
      const c = counts();
      send(info, { type: "waiting", online: c.online, waiting: c.waiting });
    }
    return;
  }
  if (data.type === "cancel") { if (info.state === "waiting") info.state = "idle"; return; }
  if (data.type === "next") {
    info.lastPartnerClientKey = info.partnerClientKey;
    if (info.state === "chatting") endChat(info);
    info.state = "waiting"; info.waitingSince = Date.now();
    if (!tryMatch(info)) { const c = counts(); send(info, { type: "waiting", online: c.online, waiting: c.waiting }); }
    return;
  }
  if (data.type === "leave") { if (info.state === "chatting") endChat(info); info.state = "idle"; sendPastList(info); return; }
  if (data.type === "past_list") { sendPastList(info); return; }
  if (data.type === "invite") {
    const list = pastByClient.get(info.clientKey) || [];
    const entry = list.find((p) => p.partnerKey === data.partnerKey);
    if (!entry || info.state === "chatting" || !info.adult) return;
    const otherId = byClientKey.get(entry.partnerKey);
    const other = otherId ? clients.get(otherId) : null;
    if (!other || other.state === "chatting") { send(info, { type: "error", message: "相手は今オンラインではありません。" }); return; }
    other.pendingInvite = { fromId: info.id, chatId: entry.chatId };
    send(other, { type: "invite", fromNickname: info.nickname });
    send(info, { type: "invite_sent" });
    return;
  }
  if (data.type === "invite_response") {
    const inv = info.pendingInvite;
    info.pendingInvite = null;
    if (!inv) return;
    const other = clients.get(inv.fromId);
    if (!other) return;
    if (data.accept !== true) { send(other, { type: "invite_declined" }); return; }
    if (info.state === "chatting" || other.state === "chatting") return;
    const history = histories.get(inv.chatId) || [];
    startChat(other, info, inv.chatId, undefined);
    for (const me of [other, info]) {
      const hist = history.map((h) => ({ ...h, mine: h.fromClientKey === me.clientKey }));
      const partner = partnerOf(me);
      // 開示状態を履歴から復元
      me.revealed = history.some((h) => h.kind === "reveal" && h.fromClientKey === me.clientKey);
      me.partnerRevealed = history.some((h) => h.kind === "reveal" && h.fromClientKey !== me.clientKey);
      send(me, { type: "reunited", partnerNickname: partner.nickname, theme: me.theme, history: hist, partnerOshi: me.partnerRevealed ? partner.oshi : undefined, revealed: me.revealed || undefined });
    }
    return;
  }
  if (data.type === "message") {
    if (info.state !== "chatting") return;
    const text = typeof data.text === "string" ? data.text.trim().slice(0, MAX_MESSAGE_LENGTH) : "";
    if (!text) return;
    if (containsPersonalInfo(text)) { send(info, { type: "error", message: "個人情報の交換はできません。" }); return; }
    if (!checkRate(info)) return;
    const partner = partnerOf(info);
    send(info, { type: "message_ack", text });
    if (partner) send(partner, { type: "message", text });
    appendHistory(info, { kind: "message", fromClientKey: info.clientKey, fromNickname: info.nickname, text, at: new Date().toISOString() });
    return;
  }
  if (data.type === "track") {
    if (info.state !== "chatting" || !checkRate(info)) return;
    const t = data.track || {};
    const name = String(t.name || "").slice(0, 100);
    const artist = String(t.artist || "").slice(0, 100);
    if (!name || containsPersonalInfo(name + artist)) return;
    const previewUrl = typeof t.previewUrl === "string" && /^https:\/\/[a-z0-9.-]*(dzcdn\.net|mzstatic\.com)\//i.test(t.previewUrl) ? t.previewUrl : "";
    const artworkUrl = typeof t.artworkUrl === "string" && /^https:\/\/[a-z0-9.-]*(dzcdn\.net|mzstatic\.com|ytimg\.com)\//i.test(t.artworkUrl) ? t.artworkUrl : "";
    const youtubeId = typeof t.youtubeId === "string" && /^[A-Za-z0-9_-]{11}$/.test(t.youtubeId) ? t.youtubeId : "";
    if (!previewUrl && !youtubeId) return;
    const startAt = Math.min(29, Math.max(0, Number(t.startAt) || 0));
    const track = { name, artist, previewUrl, artworkUrl, youtubeId, startAt };
    const partner = partnerOf(info);
    send(info, { type: "track_ack", track });
    if (partner) send(partner, { type: "track", track });
    appendHistory(info, { kind: "track", fromClientKey: info.clientKey, fromNickname: info.nickname, track, at: new Date().toISOString() });
    return;
  }
  if (data.type === "typing") {
    const partner = partnerOf(info);
    if (partner) send(partner, { type: "typing", isTyping: data.isTyping === true });
    return;
  }
  if (data.type === "reveal") {
    if (info.state !== "chatting" || info.revealed) return;
    info.revealed = true;
    const partner = partnerOf(info);
    appendHistory(info, { kind: "reveal", fromClientKey: info.clientKey, fromNickname: info.nickname, oshi: info.oshi, at: new Date().toISOString() });
    send(info, { type: "reveal_card", nickname: info.nickname, oshi: info.oshi, mine: true });
    if (partner) {
      partner.partnerRevealed = true;
      send(partner, { type: "reveal_card", nickname: info.nickname, oshi: info.oshi, mine: false });
    }
    return;
  }
  if (data.type === "report") {
    const partner = partnerOf(info);
    reports.push({ at: new Date().toISOString(), reason: String(data.reason || "").slice(0, 200), detail: String(data.detail || "").slice(0, 500), history: (histories.get(info.chatId) || []).slice(-30) });
    if (reports.length > 200) reports.shift();
    if (partner) {
      penalties.set(partner.clientKey, Date.now() + 30 * 60_000);
      histories.delete(info.chatId);
      for (const [me, other] of [[info, partner], [partner, info]]) {
        const list = (pastByClient.get(me.clientKey) || []).filter((p) => p.partnerKey !== other.clientKey);
        pastByClient.set(me.clientKey, list);
      }
      endChat(info);
    }
    send(info, { type: "reported" });
    return;
  }
}

function onDisconnect(info) {
  clients.delete(info.id);
  if (info.clientKey && byClientKey.get(info.clientKey) === info.id) byClientKey.delete(info.clientKey);
  if (info.superseded) return;
  if (info.state === "chatting" && info.chatId) {
    sessions.set(info.clientKey, {
      chatId: info.chatId, partnerClientKey: info.partnerClientKey,
      revealed: info.revealed, partnerRevealed: info.partnerRevealed,
      savedAt: Date.now(),
    });
    const partner = partnerOf(info);
    if (partner) {
      partner.awayTimer = setTimeout(() => {
        if (partner.state === "chatting" && partner.chatId === info.chatId && !byClientKey.has(info.clientKey)) {
          partner.awayNotified = true;
          send(partner, { type: "partner_away" });
        }
      }, 15_000);
      setTimeout(() => {
        const saved = sessions.get(info.clientKey);
        if (saved && saved.chatId === info.chatId && !byClientKey.has(info.clientKey)) {
          sessions.delete(info.clientKey);
          if (partner.state === "chatting" && partner.chatId === info.chatId) {
            recordPast({ clientKey: info.clientKey, nickname: info.nickname, theme: info.theme, chatId: info.chatId }, partner);
            partner.state = "idle"; partner.partnerId = null; partner.partnerClientKey = null; partner.chatId = null;
            send(partner, { type: "partner_left" });
          }
        }
      }, GRACE_MS);
    }
  }
}

// ---------- HTTP ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const json = (obj, status = 200) => {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify(obj));
  };
  if (url.pathname === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
    res.end(PAGE_HTML);
    return;
  }
  if (url.pathname === "/api/counts") { json(counts()); return; }
  if (url.pathname === "/api/music") {
    const term = (url.searchParams.get("term") || "").slice(0, 100);
    if (!term) { json({ results: [] }); return; }
    try {
      const r = await fetch("https://api.deezer.com/search?q=" + encodeURIComponent(term) + "&limit=10");
      const d = await r.json();
      const results = (d.data || []).filter((t) => t.preview).map((t) => ({
        name: t.title, artist: t.artist ? t.artist.name : "",
        previewUrl: t.preview,
        artworkUrl: t.album ? (t.album.cover_medium || t.album.cover || "") : "",
      }));
      json({ results });
    } catch { json({ results: [] }); }
    return;
  }
  if (url.pathname === "/api/ytsearch") {
    const q = (url.searchParams.get("q") || "").slice(0, 100);
    if (!q) { json({ results: [] }); return; }
    try {
      const r = await fetch("https://www.youtube.com/youtubei/v1/search?key=AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context: { client: { clientName: "WEB", clientVersion: "2.20250101.00.00" } }, query: q }),
      });
      const d = await r.json();
      const text = JSON.stringify(d);
      const ids = [...text.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"/g)].map((m) => m[1]);
      const titles = [...text.matchAll(/"title":\{"runs":\[\{"text":"([^"]+)"/g)].map((m) => m[1]);
      const seen = new Set(); const results = [];
      ids.forEach((id, i) => {
        if (seen.has(id) || results.length >= 8) return;
        seen.add(id);
        results.push({ youtubeId: id, name: (titles[i] || "YouTube動画").slice(0, 100), artist: "YouTube", artworkUrl: "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg" });
      });
      json({ results });
    } catch { json({ results: [] }); }
    return;
  }
  if (url.pathname === "/admin/reports") {
    const token = process.env.ADMIN_TOKEN || "";
    if (!token || req.headers.authorization !== "Bearer " + token) { json({ error: "unauthorized" }, 401); return; }
    json({ reports: reports.slice().reverse() });
    return;
  }
  json({ error: "not found" }, 404);
});

const wss = new WebSocketServer({ server, path: "/ws" });
wss.on("connection", (ws) => {
  const info = { id: crypto.randomUUID(), ws, state: "idle", nickname: "名無し", oshi: "雑食・なんでも", theme: THEMES[0], adult: false, clientKey: null, partnerId: null, partnerClientKey: null, chatId: null, revealed: false, partnerRevealed: false, waitingSince: 0, lastPartnerClientKey: null, rate: [] };
  clients.set(info.id, info);
  ws.on("message", (raw) => { handleMessage(info, raw.toString()).catch(() => {}); });
  ws.on("close", () => onDisconnect(info));
  ws.on("error", () => {});
});

server.listen(PORT, () => console.log("listening on " + PORT));
