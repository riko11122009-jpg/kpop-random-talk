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

const GROUP_ALIASES = [
  ["bts", ["bts", "バンタン", "防弾少年団", "방탄소년단", "bangtan"]],
  ["seventeen", ["seventeen", "セブチ", "세븐틴", "svt"]],
  ["straykids", ["straykids", "スキズ", "스트레이키즈", "skz"]],
  ["txt", ["txt", "トゥバ", "tomorrowxtogether", "투모로우바이투게더"]],
  ["enhypen", ["enhypen", "エナプ", "엔하이픈"]],
  ["ateez", ["ateez", "アチズ", "에이티즈"]],
  ["nct", ["nct", "엔시티", "イリチル", "nct127", "nctdream", "ドリム", "wayv", "威神v"]],
  ["exo", ["exo", "엑소"]],
  ["shinee", ["shinee", "シャイニー", "샤이니"]],
  ["superjunior", ["superjunior", "スジュ", "슈퍼주니어", "sj"]],
  ["twice", ["twice", "トゥワイス", "트와이스"]],
  ["blackpink", ["blackpink", "ブルピン", "블랙핑크"]],
  ["aespa", ["aespa", "エスパ", "에스파"]],
  ["ive", ["ive", "アイヴ", "아이브"]],
  ["newjeans", ["newjeans", "ニュジ", "뉴진스", "njz"]],
  ["lesserafim", ["lesserafim", "ルセラ", "르세라핌"]],
  ["gidle", ["gidle", "アイドゥル", "여자아이들", "idle"]],
  ["itzy", ["itzy", "イッチ", "있지"]],
  ["redvelvet", ["redvelvet", "レドベル", "레드벨벳"]],
  ["nmixx", ["nmixx", "エンミックス", "엔믹스"]],
  ["babymonster", ["babymonster", "ベビモン", "베이비몬스터"]],
  ["illit", ["illit", "アイリット", "아일릿"]],
  ["treasure", ["treasure", "トレジャー", "트레저"]],
  ["theboyz", ["theboyz", "ドボイズ", "더보이즈"]],
  ["riize", ["riize", "ライズ", "라이즈"]],
  ["zerobaseone", ["zerobaseone", "ゼベワン", "zb1", "제로베이스원"]],
  ["tws", ["tws", "トゥアス", "투어스"]],
  ["boynextdoor", ["boynextdoor", "ボネクド", "보이넥스트도어", "bnd"]],
  ["astro", ["astro", "アストロ", "아스트로"]],
  ["got7", ["got7", "ガッセ", "갓세븐"]],
  ["monstax", ["monstax", "モネク", "몬스타엑스"]],
  ["day6", ["day6", "デイシックス", "데이식스"]],
  ["winner", ["winner", "ウィナー", "위너"]],
  ["ikon", ["ikon", "アイコン", "아이콘"]],
  ["bigbang", ["bigbang", "ビッベン", "빅뱅"]],
  ["girlsgen", ["少女時代", "ソシ", "소녀시대", "girlsgeneration", "snsd"]],
  ["mamamoo", ["mamamoo", "ママム", "마마무"]],
  ["stayc", ["stayc", "ステイシー", "스테이씨"]],
  ["kep1er", ["kep1er", "ケプラー", "케플러"]],
  ["fromis9", ["fromis9", "プロミ", "프로미스나인"]],
  ["p1harmony", ["p1harmony", "ピーワン", "피원하모니"]],
  ["xikers", ["xikers", "サイカース", "싸이커스"]],
  ["evnne", ["evnne", "イブン", "이븐"]],
  ["nssign", ["nssign", "エンサイン", "엔싸인"]],
  ["andteam", ["&team", "andteam", "エンティーム", "앤팀"]],
  ["nexz", ["nexz", "ネクスジ", "넥스지"]],
  ["kissoflife", ["kissoflife", "キオプ", "키스오브라이프"]],
  ["triples", ["triples", "トリプルエス", "트리플에스"]],
  ["qwer", ["qwer", "キューダブルイーアール"]],
  ["plave", ["plave", "プレイブ", "플레이브"]],
];
function canonicalGroup(oshi) {
  const norm = String(oshi || "").toLowerCase().replace(/[\s　・/]/g, "");
  if (!norm) return "";
  for (const [canonical, aliases] of GROUP_ALIASES) {
    for (const a of aliases) {
      if (norm.includes(a)) return canonical;
    }
  }
  return norm;
}

const polls = new Map(); // artist -> {votes, custom}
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
  send(info, { type: "past_partners", items: list });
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
      partner: { nickname: other.nickname, theme: other.theme, oshi: me.partnerRevealed ? other.oshi : null },
      history: history || undefined,
      revealed: !!me.revealed,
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
    const pairBroadened = broadened || now - other.waitingSince >= BROADEN_AFTER_MS;
    if (!pairBroadened && info.lastPartnerClientKey && other.clientKey === info.lastPartnerClientKey) continue;
    const groupOk = !info.groupType || info.groupType === "mix" || !other.groupType || other.groupType === "mix" || other.groupType === info.groupType;
    const agencyOk = !info.agency || info.agency === "any" || !other.agency || other.agency === "any" || other.agency === info.agency;
    const oshiOk = (!info.sameOshi && !other.sameOshi) || (canonicalGroup(info.oshi) && canonicalGroup(info.oshi) === canonicalGroup(other.oshi));
    if (!pairBroadened && (other.theme !== info.theme || !groupOk || !agencyOk || !oshiOk)) continue;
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
    info.agency = ["know", "major", "any"].includes(data.agency) ? data.agency : "any";
    info.groupType = ["namja", "yeoja", "mix"].includes(data.groupType) ? data.groupType : "mix";
    info.sameOshi = data.sameOshi === true;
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
        send(info, { type: "resumed", partner: { nickname: partner.nickname, theme: partner.theme, oshi: info.partnerRevealed ? partner.oshi : null }, history, revealed: !!info.revealed });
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
    if (!other || other.state === "chatting") { send(info, { type: "invite_result", ok: false, message: "相手は今オンラインではありません。" }); return; }
    other.pendingInvite = { fromId: info.id, chatId: entry.chatId };
    send(other, { type: "invite", fromNickname: info.nickname });
    send(info, { type: "invite_result", ok: true, message: "招待を送りました。相手の返事を待ってね。" });
    return;
  }
  if (data.type === "invite_response") {
    const inv = info.pendingInvite;
    info.pendingInvite = null;
    if (!inv) return;
    const other = clients.get(inv.fromId);
    if (!other) return;
    if (data.accept !== true) { send(other, { type: "invite_result", ok: false, message: "相手は今は話せないみたいです。" }); return; }
    if (info.state === "chatting" || other.state === "chatting") return;
    const history = histories.get(inv.chatId) || [];
    startChat(other, info, inv.chatId, undefined);
    for (const me of [other, info]) {
      const hist = history.map((h) => ({ ...h, mine: h.fromClientKey === me.clientKey }));
      const partner = partnerOf(me);
      // 開示状態を履歴から復元
      me.revealed = history.some((h) => h.kind === "reveal" && h.fromClientKey === me.clientKey);
      me.partnerRevealed = history.some((h) => h.kind === "reveal" && h.fromClientKey !== me.clientKey);
      send(me, { type: "reunited", partner: { nickname: partner.nickname, theme: partner.theme, oshi: me.partnerRevealed ? partner.oshi : null }, history: hist, revealed: !!me.revealed });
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
    const name = String(t.name || t.title || "").slice(0, 100);
    const artist = String(t.artist || "").slice(0, 100);
    if (!name || containsPersonalInfo(name + artist)) return;
    const previewUrl = typeof t.previewUrl === "string" && /^https:\/\/[a-z0-9.-]*(dzcdn\.net|mzstatic\.com)\//i.test(t.previewUrl) ? t.previewUrl : "";
    const artworkUrl = typeof t.artworkUrl === "string" && /^https:\/\/[a-z0-9.-]*(dzcdn\.net|mzstatic\.com|ytimg\.com)\//i.test(t.artworkUrl) ? t.artworkUrl : "";
    const youtubeId = typeof t.youtubeId === "string" && /^[A-Za-z0-9_-]{11}$/.test(t.youtubeId) ? t.youtubeId : "";
    if (!previewUrl && !youtubeId) return;
    const startAt = Math.min(29, Math.max(0, Number(t.startAt) || 0));
    const track = { name, title: name, artist, previewUrl, artworkUrl, youtubeId, startAt };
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
    send(info, { type: "reveal_ack", oshi: info.oshi });
    if (partner) {
      partner.partnerRevealed = true;
      send(partner, { type: "reveal", oshi: info.oshi });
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
    send(info, { type: "report_done" });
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
  const DZ = { headers: { "Accept": "application/json", "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15" } };
  const dzFetch = (u) => fetch(u, { ...DZ, signal: AbortSignal.timeout(8000) });
  if (url.pathname === "/healthz") { json({ ok: true }); return; }
  if (url.pathname === "/api/poll") {
    const artist = (url.searchParams.get("artist") || "").slice(0, 40);
    if (!artist) { json({ error: "bad artist" }, 400); return; }
    let poll = polls.get(artist) || { votes: {}, custom: [] };
    if (!poll.custom) poll.custom = [];
    polls.set(artist, poll);
    if (req.method === "POST") {
      let body = {};
      try { let raw = ""; for await (const ch of req) { raw += ch; if (raw.length > 10000) break; } body = JSON.parse(raw || "{}"); } catch {}
      if (body.create && body.create.question) {
        const q = String(body.create.question).slice(0, 60);
        const choices = (Array.isArray(body.create.choices) ? body.create.choices : []).map((c) => String(c).slice(0, 40)).filter(Boolean).slice(0, 4);
        if (q && choices.length >= 2 && !containsPersonalInfo(q + choices.join(" "))) {
          poll.custom.unshift({ id: Date.now().toString(36), question: q, choices, votes: {} });
          poll.custom = poll.custom.slice(0, 10);
        }
        json(poll); return;
      }
      if (body.customId && body.choice) {
        const target = poll.custom.find((c) => c.id === String(body.customId));
        const choice = String(body.choice).slice(0, 40);
        if (target && target.choices.includes(choice)) target.votes[choice] = (target.votes[choice] || 0) + 1;
        json(poll); return;
      }
      const choice = String(body.choice || "").slice(0, 60);
      if (choice) poll.votes[choice] = (poll.votes[choice] || 0) + 1;
    }
    json(poll); return;
  }
  if (url.pathname === "/api/music") {
    const term = (url.searchParams.get("term") || "").trim().slice(0, 80);
    if (!term) { json({ results: [] }); return; }
    const groupKey = canonicalGroup(term);
    const knownGroup = GROUP_ALIASES.some(([k]) => k === groupKey);
    let searchTerm = term, artistId = null;
    if (knownGroup) {
      const display = { bts: "BTS", txt: "TOMORROW X TOGETHER", gidle: "(G)I-DLE", girlsgen: "Girls' Generation", andteam: "&TEAM", zerobaseone: "ZEROBASEONE", boynextdoor: "BOYNEXTDOOR", babymonster: "BABYMONSTER", lesserafim: "LE SSERAFIM", straykids: "Stray Kids", superjunior: "SUPER JUNIOR", redvelvet: "Red Velvet", newjeans: "NewJeans", blackpink: "BLACKPINK", kissoflife: "KISS OF LIFE" }[groupKey] || groupKey.toUpperCase();
      const normTerm = term.toLowerCase().replace(/[\s　・/]/g, "");
      const aliases = (GROUP_ALIASES.find(([k]) => k === groupKey) || [])[1] || [];
      let rest = normTerm;
      for (const a of aliases) rest = rest.split(a).join("");
      searchTerm = rest ? display + " " + rest : display;
      if (!rest) {
        try {
          const ares = await dzFetch("https://api.deezer.com/search/artist?q=" + encodeURIComponent(display) + "&limit=5");
          if (ares.ok) { const adata = await ares.json(); const exact = (adata.data || []).find((a) => String(a.name || "").toLowerCase() === display.toLowerCase()) || (adata.data || [])[0]; if (exact) artistId = exact.id; }
        } catch {}
      }
    }
    const api = artistId ? "https://api.deezer.com/artist/" + artistId + "/top?limit=50" : "https://api.deezer.com/search?q=" + encodeURIComponent(searchTerm) + "&limit=50";
    try {
      const res = await fetch(api);
      if (!res.ok) { json({ results: [] }, 502); return; }
      const data = await res.json();
      const seen = new Set();
      const tokens = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
      const scored = (data.data || []).filter((r) => r.preview).map((r) => {
        const title = r.title || "", artist = (r.artist && r.artist.name) || "";
        const key = (title + "|" + artist).toLowerCase();
        let score = artistId ? (r.rank || 0) : (r.rank || 0) / 1000;
        if (artistId && canonicalGroup(artist) !== groupKey) score -= 1000000;
        const lt = title.toLowerCase(), la = artist.toLowerCase();
        for (const t of tokens) { if (la === t) score += 50; else if (la.includes(t)) score += 20; if (lt === t) score += 40; else if (lt.includes(t)) score += 15; }
        return { key, score, item: { trackName: title, artistName: artist, previewUrl: r.preview, artworkUrl100: (r.album && (r.album.cover_medium || r.album.cover)) || "" } };
      }).sort((a, b) => b.score - a.score);
      const results = [];
      for (const e of scored) { if (seen.has(e.key)) continue; seen.add(e.key); results.push(e.item); if (results.length >= 30) break; }
      json({ results });
    } catch { json({ results: [] }, 502); }
    return;
  }
  if (url.pathname === "/api/artistsearch" || url.pathname === "/api/artist") {
    try {
      if (url.pathname === "/api/artistsearch") {
        const q = (url.searchParams.get("q") || "").trim().slice(0, 80);
        if (!q) { json({ results: [] }); return; }
        const groupKey = canonicalGroup(q);
        const known = GROUP_ALIASES.some(([k]) => k === groupKey);
        const memberMap = { "グク": "Jungkook", "ジョングク": "Jungkook", "テテ": "V", "テヒョン": "V", "ジミン": "Jimin", "ジン": "Jin", "ユンギ": "SUGA", "シュガ": "SUGA", "ナム": "RM", "ホビ": "j-hope", "ジェイホープ": "j-hope", "カリナ": "KARINA", "ウィンター": "WINTER", "ジゼル": "GISELLE", "ニンニン": "NINGNING", "ウォニョン": "JANG WONYOUNG", "ユジン": "AN YUJIN", "レイ": "REI", "チェウォン": "KIM CHAEWON", "サクラ": "SAKURA", "カズハ": "KAZUHA", "ウンチェ": "HONG EUNCHAE", "ユンジン": "HUH YUNJIN", "ホシ": "HOSHI", "ミンギュ": "MINGYU", "ジョンハン": "JEONGHAN", "スングァン": "SEUNGKWAN", "ドギョム": "DK", "ウジ": "WOOZI", "ウォヌ": "WONWOO", "ジュン": "JUN", "ディノ": "DINO", "バーノン": "VERNON", "ジョシュア": "JOSHUA", "エスクプス": "S.COUPS", "ディエイト": "THE 8", "ヒョンジン": "Hyunjin", "フィリックス": "Felix", "バンチャン": "Bang Chan", "リノ": "Lee Know", "ハン": "HAN", "スンミン": "Seungmin", "アイエン": "I.N", "チャンビン": "Changbin", "ジェニ": "JENNIE", "リサ": "LISA", "ジス": "JISOO", "ロゼ": "ROSÉ", "ナヨン": "NAYEON", "サナ": "SANA", "モモ": "MOMO", "ミナ": "MINA", "ツウィ": "TZUYU", "ジヒョ": "JIHYO", "ダヒョン": "DAHYUN", "チェヨン": "CHAEYOUNG", "ジョンヨン": "JEONGYEON" };
        const memberTerm = memberMap[q] || memberMap[q.replace(/[\s　]/g, "")];
        const term = memberTerm || (known ? ({ bts: "BTS", txt: "TOMORROW X TOGETHER", gidle: "(G)I-DLE", andteam: "&TEAM", zerobaseone: "ZEROBASEONE", boynextdoor: "BOYNEXTDOOR", babymonster: "BABYMONSTER", lesserafim: "LE SSERAFIM", straykids: "Stray Kids", superjunior: "SUPER JUNIOR", redvelvet: "Red Velvet", newjeans: "NewJeans", blackpink: "BLACKPINK", kissoflife: "KISS OF LIFE" }[groupKey] || groupKey.toUpperCase()) : q);
        const knownArtists = {
          "aespa": { id: 113547672, name: "aespa", picture: "https://cdn-images.dzcdn.net/images/artist/c963d7469a999feb764ad6f16c31dd74/250x250-000000-80-0-0.jpg" },
          "bts": { id: 6982223, name: "BTS", picture: "https://cdn-images.dzcdn.net/images/artist/b5c64fa8216ca158e52b4d88bd9388ff/250x250-000000-80-0-0.jpg" },
          "seventeen": { id: 240582, name: "SEVENTEEN", picture: "https://cdn-images.dzcdn.net/images/artist/f24702900c1454ea23c573a3eed5b149/250x250-000000-80-0-0.jpg" },
          "jungkook": { id: 9172904, name: "Jungkook", picture: "https://cdn-images.dzcdn.net/images/artist/7e8a65d06b7c0293ff33f44e34a8b7e6/250x250-000000-80-0-0.jpg" }
        };
        const knownHit = knownArtists[term.toLowerCase()];
        if (knownHit) { json({ results: [knownHit] }); return; }
        let res = await dzFetch("https://api.deezer.com/search/artist?q=" + encodeURIComponent(term) + "&limit=10");
        if (!res.ok) res = await dzFetch("https://api.deezer.com/search/artist?q=" + encodeURIComponent(term) + "&limit=10");
        if (!res.ok) { json({ results: [] }, 502); return; }
        const data = await res.json();
        json({ results: (data.data || []).map((a) => ({ id: a.id, name: a.name || "", picture: a.picture_medium || "" })) });
        return;
      }
      const id = url.searchParams.get("id") || "";
      if (!/^\d+$/.test(id)) { json({ error: "bad id" }, 400); return; }
      const [albRes, topRes] = await Promise.all([dzFetch("https://api.deezer.com/artist/" + id + "/albums?limit=30"), dzFetch("https://api.deezer.com/artist/" + id + "/top?limit=10")]);
      const alb = albRes.ok ? await albRes.json() : { data: [] };
      const top = topRes.ok ? await topRes.json() : { data: [] };
      const seen = new Set(); const albums = [];
      for (const a of (alb.data || [])) { const key = String(a.title || "").toLowerCase(); if (seen.has(key)) continue; seen.add(key); albums.push({ id: a.id, title: a.title || "", date: a.release_date || "", cover: a.cover_medium || "" }); if (albums.length >= 18) break; }
      json({ albums, tracks: (top.data || []).filter((r) => r.preview).map((r) => ({ trackName: r.title || "", artistName: (r.artist && r.artist.name) || "", previewUrl: r.preview, artworkUrl100: (r.album && r.album.cover_medium) || "" })) });
    } catch { json({ results: [], albums: [], tracks: [] }, 502); }
    return;
  }
  if (url.pathname === "/api/album") {
    const id = url.searchParams.get("id") || "";
    if (!/^\d+$/.test(id)) { json({ error: "bad id" }, 400); return; }
    try {
      const res = await dzFetch("https://api.deezer.com/album/" + id + "/tracks?limit=50");
      if (!res.ok) { json({ tracks: [] }, 502); return; }
      const data = await res.json();
      json({ tracks: (data.data || []).map((r) => ({ trackName: r.title || "", artistName: (r.artist && r.artist.name) || "", previewUrl: r.preview || "" })) });
    } catch { json({ tracks: [] }, 502); }
    return;
  }
  if (url.pathname === "/api/youtube") {
    const id = url.searchParams.get("id") || "";
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) { json({ error: "bad id" }, 400); return; }
    try {
      const res = await fetch("https://www.youtube.com/oembed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id) + "&format=json", { headers: { "Accept": "application/json" } });
      if (!res.ok) { json({ title: "YouTube動画", author: "", thumbnail: "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg" }); return; }
      const data = await res.json();
      json({ title: String(data.title || "YouTube動画").slice(0, 100), author: String(data.author_name || "").slice(0, 100), thumbnail: "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg" });
    } catch { json({ title: "YouTube動画", author: "", thumbnail: "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg" }); }
    return;
  }
  if (url.pathname === "/api/ytsearch") {
    const q = (url.searchParams.get("q") || "").trim().slice(0, 80);
    if (!q) { json({ results: [] }); return; }
    const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
    const mk = (id, title, artist) => ({ youtubeId: id, title: String(title || "YouTube動画").slice(0, 100), artist: String(artist || "YouTube").slice(0, 100), artworkUrl: "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg" });
    try {
      const res = await fetch("https://www.youtube.com/youtubei/v1/search?prettyPrint=false", {
        method: "POST", headers: { "Content-Type": "application/json", "User-Agent": UA, "Accept-Language": "ja" },
        signal: AbortSignal.timeout(8000), body: JSON.stringify({ context: { client: { clientName: "WEB", clientVersion: "2.20240101.00.00", hl: "ja", gl: "JP" } }, query: q, ...(url.searchParams.get("sort") === "relevance" ? {} : { params: "CAMSAhAB" }) }),
      });
      if (res.ok) {
        const text = await res.text(); const results = []; const seen = new Set();
        const re = /"videoRenderer":\{"videoId":"([A-Za-z0-9_-]{11})"[\s\S]{0,1500}?"title":\{"runs":\[\{"text":"((?:[^"\\]|\\.)*)"/g;
        let m;
        while ((m = re.exec(text)) && results.length < 15) {
          if (seen.has(m[1])) continue; seen.add(m[1]);
          let title = m[2]; try { title = JSON.parse('"' + title + '"'); } catch {}
          const tail = text.slice(m.index, m.index + 5000);
          const owner = tail.match(/"ownerText":\{"runs":\[\{"text":"((?:[^"\\]|\\.)*)"/);
          let channel = "YouTube";
          if (owner) { try { channel = JSON.parse('"' + owner[1] + '"'); } catch { channel = owner[1]; } }
          results.push(mk(m[1], title, channel));
        }
        if (results.length) { json({ results }); return; }
      }
    } catch {}
    for (const host of ["pipedapi.kavin.rocks", "pipedapi.adminforge.de", "api.piped.yt", "pipedapi.leptons.xyz"]) {
      try {
        const res = await fetch("https://" + host + "/search?q=" + encodeURIComponent(q) + "&filter=videos", { headers: { "User-Agent": UA, "Accept": "application/json" } });
        if (!res.ok) continue;
        const data = await res.json();
        const items = (data.items || []).filter((i) => i.url && i.url.indexOf("/watch?v=") === 0);
        if (!items.length) continue;
        json({ results: items.slice(0, 15).map((i) => mk(i.url.slice(9, 20), i.title, i.uploaderName)) }); return;
      } catch {}
    }
    for (const host of ["inv.nadeko.net", "invidious.nerdvpn.de", "yt.artemislena.eu", "invidious.privacyredirect.com"]) {
      try {
        const res = await fetch("https://" + host + "/api/v1/search?q=" + encodeURIComponent(q) + "&type=video", { headers: { "User-Agent": UA, "Accept": "application/json" } });
        if (!res.ok) continue;
        const data = await res.json();
        const items = (Array.isArray(data) ? data : []).filter((i) => i.videoId);
        if (!items.length) continue;
        json({ results: items.slice(0, 15).map((i) => mk(i.videoId, i.title, i.author)) }); return;
      } catch {}
    }
    json({ results: [] }, 502); return;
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
