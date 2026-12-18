// フロントエンド（単一ページ）。Worker からそのまま配信します。
export const PAGE_HTML = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>K-POP RANDOM TALK | K-POPファン向けランダムチャット</title>
<meta name="description" content="K-POPファン同士が匿名でランダムに1対1で話せるファンメイドのチャットです。">
<style>
:root{
  --ink:#2a2036; --muted:#8a7f99; --line:#ece4f5;
  --violet:#8b5cf6; --pink:#f472b6; --peach:#ffb59e;
  --grad:linear-gradient(100deg,#8b5cf6,#ec4899 60%,#fb923c);
  --warn:#b45309; --danger:#e11d63;
}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{
  font-family:-apple-system,BlinkMacSystemFont,"Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif;
  background:
    radial-gradient(560px 380px at 100% -5%, rgba(244,114,182,.28), transparent 65%),
    radial-gradient(640px 440px at -10% 0%, rgba(139,92,246,.26), transparent 65%),
    radial-gradient(520px 360px at 50% 110%, rgba(255,181,158,.30), transparent 65%),
    linear-gradient(180deg,#fdfaff,#f7f1ff);
  color:var(--ink); min-height:100dvh; -webkit-font-smoothing:antialiased;
}
.wrap{max-width:520px;margin:0 auto;padding:26px 18px 36px}
header{text-align:center;padding:10px 0 4px}
.logo{font-size:27px;font-weight:800;letter-spacing:.14em;line-height:1.2}
.logo .pink{background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.sub{color:var(--muted);font-size:12.5px;letter-spacing:.08em;margin-top:8px}
.stats{display:flex;gap:8px;justify-content:center;margin:16px 0 2px;flex-wrap:wrap}
.pill{background:rgba(255,255,255,.72);border:1px solid var(--line);border-radius:999px;
  padding:6px 14px;font-size:12.5px;color:var(--muted);backdrop-filter:blur(8px)}
.pill b{color:var(--ink);font-weight:800}
.card{background:rgba(255,255,255,.86);border:1px solid rgba(255,255,255,.9);border-radius:26px;
  padding:24px 22px;margin-top:16px;box-shadow:0 24px 50px rgba(120,80,180,.14);backdrop-filter:blur(14px)}
label{display:block;font-size:12px;color:var(--muted);margin:18px 0 8px;font-weight:700;letter-spacing:.06em}
label:first-child{margin-top:0}
input[type=text],select,textarea{
  width:100%;padding:14px 16px;border-radius:16px;border:1.5px solid var(--line);
  background:#fff;color:var(--ink);font-size:16px;outline:none;transition:border-color .15s, box-shadow .15s;
}
input[type=text]::placeholder,textarea::placeholder{color:#c4b8d4}
input[type=text]:focus,select:focus,textarea:focus{border-color:#d8b4fe;box-shadow:0 0 0 4px rgba(216,180,254,.25)}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{border:1.5px solid var(--line);background:#fff;color:var(--ink);
  padding:9px 16px;border-radius:999px;font-size:14px;cursor:pointer;transition:all .15s}
.chip[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:#fff;font-weight:700}
.rules{background:#faf6ff;border:1px solid var(--line);border-radius:18px;padding:14px 16px;
  font-size:12.5px;line-height:1.8;color:var(--muted);margin-top:20px}
.rules b{color:var(--ink)}
.agree{display:flex;gap:10px;align-items:flex-start;margin-top:16px;font-size:14px;line-height:1.6;cursor:pointer;color:var(--ink)}
.agree input{width:20px;height:20px;margin-top:2px;accent-color:#ec4899;flex:none}
.btn{display:block;width:100%;border:0;border-radius:999px;padding:17px;font-size:16px;font-weight:800;
  letter-spacing:.06em;cursor:pointer;color:#fff;background:var(--grad);margin-top:20px;
  box-shadow:0 14px 28px rgba(236,72,153,.32);transition:transform .12s, opacity .12s}
.btn:active{transform:scale(.985)}
.btn:disabled{opacity:.4;cursor:not-allowed;box-shadow:none}
.btn-sub{background:#fff;border:1.5px solid var(--line);color:var(--ink);font-size:14px;padding:14px;box-shadow:none}
.note{font-size:12px;color:var(--muted);text-align:center;margin-top:14px;line-height:1.7}
.hidden{display:none !important}
.spinner{width:54px;height:54px;border-radius:50%;margin:28px auto 18px;
  border:5px solid #f1e7fb;border-top-color:#ec4899;animation:spin .9s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.wait-title{text-align:center;font-size:19px;font-weight:800;letter-spacing:.04em}
.wait-sub{text-align:center;color:var(--muted);font-size:13.5px;line-height:1.8;margin-top:8px}
.chat-head{display:flex;align-items:center;gap:12px;padding-bottom:16px;border-bottom:1px solid var(--line)}
.avatar{width:46px;height:46px;border-radius:50%;flex:none;display:grid;place-items:center;font-size:19px;color:#fff;
  background:var(--grad);box-shadow:0 10px 20px rgba(236,72,153,.30)}
.partner-name{font-weight:800;font-size:16.5px;word-break:break-all}
.partner-meta{color:var(--muted);font-size:12.5px;margin-top:3px}
.messages{height:min(50dvh,500px);overflow-y:auto;padding:18px 2px;display:flex;flex-direction:column;gap:9px}
.msg{max-width:82%;padding:11px 15px;border-radius:20px;line-height:1.65;font-size:15px;word-break:break-word;white-space:pre-wrap}
.msg.me{align-self:flex-end;background:var(--ink);color:#fff;border-bottom-right-radius:6px;
  box-shadow:0 10px 20px rgba(42,32,54,.18)}
.msg.them{align-self:flex-start;background:#fff;border:1px solid var(--line);border-bottom-left-radius:6px}
.msg.sys{align-self:center;background:transparent;color:var(--muted);font-size:12px;text-align:center;padding:4px 8px}
.msg.warn{align-self:center;background:#fef3c7;color:var(--warn);font-size:13px;text-align:center}
.msg.reveal{align-self:center;max-width:94%;text-align:center;font-weight:800;font-size:16.5px;line-height:1.75;
  color:var(--ink);border-radius:24px;padding:18px 22px;animation:pakka .45s cubic-bezier(.2,1.6,.4,1);
  background:linear-gradient(#fff,#fff) padding-box, var(--grad) border-box;border:2px solid transparent;
  box-shadow:0 18px 36px rgba(236,72,153,.22)}
@keyframes pakka{0%{transform:scale(.6) rotate(-3deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}
.reveal-btn{width:100%;border:0;border-radius:999px;color:#fff;font-weight:800;font-size:14.5px;letter-spacing:.05em;
  cursor:pointer;padding:14px 4px;margin-top:12px;background:var(--grad);
  box-shadow:0 12px 24px rgba(236,72,153,.28);transition:transform .12s, opacity .12s}
.reveal-btn:active{transform:scale(.985)}
.reveal-btn:disabled{opacity:.4;box-shadow:none}
.typing{height:20px;color:var(--muted);font-size:12.5px;padding:0 4px}
.composer{display:flex;gap:9px;margin-top:6px}
.composer textarea{flex:1;resize:none;height:52px;padding:14px 16px;border-radius:999px}
.send{flex:none;width:72px;border:0;border-radius:999px;color:#fff;font-weight:800;font-size:14.5px;cursor:pointer;
  background:var(--ink)}
.send:disabled{opacity:.4}
.chat-actions{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-top:12px}
.chat-actions button{border:1.5px solid var(--line);background:#fff;color:var(--ink);
  border-radius:999px;padding:12px 4px;font-size:13.5px;font-weight:700;cursor:pointer}
.chat-actions .danger{color:var(--danger)}
.chat-tools{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:12px}
.chat-tools .reveal-btn{margin-top:0}
.music-btn{border:1.5px solid var(--line);background:#fff;color:var(--ink);border-radius:999px;
  font-weight:800;font-size:14.5px;letter-spacing:.05em;cursor:pointer;padding:14px 4px}
.music-btn:active{transform:scale(.985)}
.msg.track{align-self:center;max-width:94%;width:100%;background:#fff;border:1px solid var(--line);
  border-radius:22px;padding:14px;box-shadow:0 14px 30px rgba(120,80,180,.12)}
.track-row{display:flex;gap:12px;align-items:center}
.track-art{width:56px;height:56px;border-radius:14px;flex:none;object-fit:cover;background:#f4eefc}
.track-meta{min-width:0;flex:1}
.track-title{font-weight:800;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.track-artist{color:var(--muted);font-size:12.5px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.track-btns{display:flex;gap:8px;margin-top:12px}
.track-btns button{flex:1;border:1.5px solid var(--line);background:#fff;color:var(--ink);
  border-radius:999px;padding:10px 4px;font-size:13px;font-weight:800;cursor:pointer}
.track-btns button.playing{background:var(--ink);color:#fff;border-color:var(--ink)}
.track-btns button.selected{border-color:#ec4899;color:#ec4899}
.music-search-row{display:flex;gap:9px;margin-top:6px}
.music-search-row input{flex:1}
.music-search-row button{flex:none;width:76px;border:0;border-radius:999px;color:#fff;
  font-weight:800;font-size:14px;cursor:pointer;background:var(--grad)}
.music-results{max-height:46dvh;overflow-y:auto;margin-top:14px;display:flex;flex-direction:column;gap:10px}
.music-item{display:flex;gap:12px;align-items:center;border:1px solid var(--line);
  border-radius:18px;padding:10px;background:#fff}
.music-item .track-btns{margin-top:8px}
.music-note{color:var(--muted);font-size:11px;line-height:1.7;margin-top:14px;text-align:center}
.music-empty{color:var(--muted);font-size:13px;text-align:center;padding:18px 0}
.track-yt{width:100%;aspect-ratio:16/9;border:0;border-radius:12px;margin-top:12px;background:#000}
.yt-row{display:flex;gap:8px;margin-top:10px}
.yt-row input{flex:1;min-width:0;border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;font-size:14px;background:#fff}
.yt-row button{border:0;border-radius:14px;padding:0 16px;background:var(--ink);color:#fff;font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap}
.modal-back{position:fixed;inset:0;background:rgba(42,32,54,.5);display:grid;place-items:center;padding:18px;z-index:20;backdrop-filter:blur(6px)}
.modal{background:#fff;border-radius:26px;padding:24px;max-width:440px;width:100%;box-shadow:0 30px 60px rgba(42,32,54,.25)}
.modal h2{margin:0 0 6px;font-size:18px}
.modal p{color:var(--muted);font-size:13.5px;line-height:1.7}
.past-box{margin-top:18px;border-top:1px dashed var(--line);padding-top:16px}
.past-title{font-weight:800;font-size:14px;margin-bottom:4px}
.past-sub{color:var(--muted);font-size:12px;line-height:1.7;margin-bottom:10px}
.past-item{display:flex;align-items:center;gap:10px;background:#fff;border:1.5px solid var(--line);border-radius:16px;padding:12px 14px;margin-bottom:8px}
.past-meta{flex:1;min-width:0}
.past-name{font-weight:700;font-size:14px}
.past-status{color:var(--muted);font-size:12px;margin-top:2px}
.past-status .on{color:#16a34a;font-weight:700}
.past-btn{border:0;border-radius:999px;padding:9px 16px;background:var(--ink);color:#fff;font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap}
.past-btn:disabled{background:#e5e0ee;color:#9a93ad;cursor:default}
footer{text-align:center;color:var(--muted);font-size:11px;line-height:1.8;margin-top:24px;letter-spacing:.04em}
a{color:#ec4899}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div class="logo">K-POP <span class="pink">RANDOM</span> TALK</div>
    <div class="sub">K-POPファン同士、匿名でランダムに1対1トーク</div>
    <div class="stats">
      <span class="pill">オンライン <b id="onlineCount">-</b> 人</span>
      <span class="pill">探し中 <b id="waitingCount">-</b> 人</span>
    </div>
  </header>

  <!-- 入口 -->
  <section id="entryScreen" class="card">
    <label for="nickname">ニックネーム（任意）</label>
    <input id="nickname" type="text" maxlength="20" placeholder="名無し" autocomplete="off">

    <label for="oshi">推し（グループ・メンバー名、任意）</label>
    <input id="oshi" type="text" maxlength="24" placeholder="例：BTS ジョングク / SEVENTEEN / 雑食" autocomplete="off">

    <label>話したいテーマ</label>
    <div class="chips" id="themeChips">
      <button type="button" class="chip" data-theme="なんでも雑談" aria-pressed="true">なんでも雑談</button>
      <button type="button" class="chip" data-theme="推し語り" aria-pressed="false">推し語り</button>
      <button type="button" class="chip" data-theme="ライブ・ツアー" aria-pressed="false">ライブ・ツアー</button>
      <button type="button" class="chip" data-theme="曲・アルバム" aria-pressed="false">曲・アルバム</button>
      <button type="button" class="chip" data-theme="グッズ・トレカ" aria-pressed="false">グッズ・トレカ</button>
      <button type="button" class="chip" data-theme="日常・趣味" aria-pressed="false">日常・趣味</button>
    </div>

    <div class="rules">
      <b>ルール</b><br>
      ・16歳以上の方のみ利用できます<br>
      ・電話番号、メール、LINE ID、SNSアカウント、URLなど個人情報の交換は禁止です<br>
      ・誹謗中傷、性的内容、出会い目的の利用は禁止です<br>
      ・画像・ファイルは送れません。通報時は確認のため直近の会話が保存される場合があります
    </div>

    <label class="agree">
      <input id="agree" type="checkbox">
      <span>16歳以上で、上記のルールに同意します</span>
    </label>

    <button id="searchBtn" class="btn" disabled>ランダムに探す</button>
    <div class="note" id="entryNote">同じテーマの人を優先して探します。見つからない場合はテーマ不問で繋がります。</div>
    <div class="past-box hidden" id="pastBox">
      <div class="past-title">過去の相手</div>
      <div class="past-sub">直近2人まで履歴が残ります。お互いオンラインなら、また話せます。</div>
      <div id="pastList"></div>
      <div class="note" id="pastNote"></div>
    </div>
  </section>

  <!-- 待機 -->
  <section id="waitingScreen" class="card hidden">
    <div class="spinner"></div>
    <div class="wait-title">相手を探しています…</div>
    <div class="wait-sub" id="waitingSub">同じテーマのK-POPファンを探しています。</div>
    <button id="cancelBtn" class="btn btn-sub">キャンセル</button>
  </section>

  <!-- チャット -->
  <section id="chatScreen" class="card hidden">
    <div class="chat-head">
      <div class="avatar">✦</div>
      <div>
        <div class="partner-name" id="partnerName">名無し</div>
        <div class="partner-meta" id="partnerMeta"></div>
      </div>
    </div>
    <div class="messages" id="messages"></div>
    <div class="typing" id="typing"></div>
    <div class="composer">
      <textarea id="input" maxlength="500" placeholder="メッセージを入力（500文字まで）"></textarea>
      <button id="sendBtn" class="send">送信</button>
    </div>
    <div class="chat-tools">
      <button id="musicBtn" class="music-btn">♪ 曲を検索</button>
      <button id="revealBtn" class="reveal-btn">✦ 推し開示（パカッ！）</button>
    </div>
    <div class="chat-actions">
      <button id="nextBtn">次の人</button>
      <button id="reportBtn" class="danger">通報</button>
      <button id="leaveBtn">終了</button>
    </div>
  </section>

  <!-- 終了後 -->
  <section id="endedScreen" class="card hidden">
    <div class="wait-title" id="endedTitle">チャットが終了しました</div>
    <div class="wait-sub" id="endedSub"></div>
    <button id="againBtn" class="btn">もう一度探す</button>
    <button id="backBtn" class="btn btn-sub">入口に戻る</button>
    <div class="past-box hidden" id="endedPastBox">
      <div class="past-title">過去の相手と再会</div>
      <div class="past-sub">切断で終わってしまった相手とも、オンラインなら履歴そのままで再会できます。</div>
      <div id="endedPastList"></div>
      <div class="note" id="endedPastNote"></div>
    </div>
  </section>

  <footer>
    ファンメイドの非公式サイトです。各アーティスト・所属事務所とは関係ありません。<br>
    公式ロゴ・公式画像は使用していません。
  </footer>
</div>

<!-- 音楽検索モーダル -->
<div id="musicModal" class="modal-back hidden">
  <div class="modal">
    <h2>♪ 曲を検索</h2>
    <p>曲名やアーティスト名で探して、30秒プレビューを聴いたり相手に送ったりできます。</p>
    <div class="music-search-row">
      <input id="musicQuery" type="text" maxlength="80" placeholder="例：Dynamite / aespa" autocomplete="off">
      <button id="musicSearchBtn" type="button">検索</button>
    </div>
    <div class="music-results" id="musicResults"></div>
    <div class="music-note">「イントロ」はプレビューの先頭から、「サビ」はプレビュー後半（15秒地点）から再生します。<br>プレビュー音源：Deezer の30秒試聴</div>
    <div class="music-note">MVや未配信の曲はYouTubeで検索できます</div>
    <div class="yt-row">
      <input id="ytQuery" type="text" maxlength="80" placeholder="例：aespa Whiplash MV" autocomplete="off">
      <button id="ytSearchBtn" type="button">YouTube検索</button>
    </div>
    <div class="music-results" id="ytResults"></div>
    <button id="musicClose" class="btn btn-sub">閉じる</button>
  </div>
</div>

<!-- 再会招待モーダル -->
<div id="inviteModal" class="modal-back hidden">
  <div class="modal">
    <h2>再会のお誘い</h2>
    <p id="inviteText"></p>
    <button id="inviteAccept" class="btn">話す</button>
    <button id="inviteDecline" class="btn btn-sub">今はやめておく</button>
  </div>
</div>

<!-- 通報モーダル -->
<div id="reportModal" class="modal-back hidden">
  <div class="modal">
    <h2>通報する</h2>
    <p>通報するとこのチャットは終了します。内容は運営確認用に保存されます。</p>
    <label for="reportReason">理由</label>
    <select id="reportReason">
      <option>誹謗中傷・暴言</option>
      <option>個人情報を聞かれた／送られた</option>
      <option>性的内容・出会い目的</option>
      <option>荒らし・スパム</option>
      <option>その他</option>
    </select>
    <label for="reportDetail">詳しく（任意・200文字まで）</label>
    <textarea id="reportDetail" maxlength="200" rows="3"></textarea>
    <button id="reportSubmit" class="btn">通報して終了</button>
    <button id="reportCancel" class="btn btn-sub">やめる</button>
  </div>
</div>
<script>
(function(){
  "use strict";
  var THEMES = ["なんでも雑談","推し語り","ライブ・ツアー","曲・アルバム","グッズ・トレカ","日常・趣味"];
  function storeGet(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
  function storeSet(k,v){ try { localStorage.setItem(k,v); } catch(e){} }
  var selectedTheme = storeGet("art_theme") || "なんでも雑談";
  if(THEMES.indexOf(selectedTheme) < 0) selectedTheme = "なんでも雑談";
  var ws = null;
  var state = "entry"; // entry | waiting | chatting | ended
  var waitTimer = null;
  var pingTimer = null;
  var typingTimer = null;
  var lastTypingSent = 0;
  var partnerTheme = "";
  var reconnectTimer = null;
  var reconnectDelay = 1000;
  var manualClose = false;
  var lastPongAt = Date.now();
  var outbox = []; // 切断中に送ろうとしたメッセージ等
  var audio = new Audio();
  audio.preload = "none";
  var playingKey = "";
  var playingBtn = null;

  function $(id){ return document.getElementById(id); }
  var cachedClientId = null;
  function clientId(){
    if(cachedClientId) return cachedClientId;
    var id = storeGet("art_client_id");
    if(!id){
      id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
      storeSet("art_client_id", id);
    }
    cachedClientId = id;
    return id;
  }
  function paintChips(){
    Array.prototype.forEach.call(document.querySelectorAll("#themeChips .chip"), function(c){
      c.setAttribute("aria-pressed", c.getAttribute("data-theme") === selectedTheme ? "true" : "false");
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll("#themeChips .chip"), function(c){
    c.addEventListener("click", function(){
      selectedTheme = c.getAttribute("data-theme");
      storeSet("art_theme", selectedTheme);
      paintChips();
    });
  });
  paintChips();
  $("nickname").value = storeGet("art_nickname") || "";
  $("oshi").value = storeGet("krt_oshi") || "";
  $("agree").addEventListener("change", function(){
    $("searchBtn").disabled = !$("agree").checked;
  });

  function show(screen){
    ["entryScreen","waitingScreen","chatScreen","endedScreen"].forEach(function(id){
      $(id).classList.toggle("hidden", id !== screen);
    });
  }
  function setCounts(online, waiting){
    if(typeof online === "number") $("onlineCount").textContent = online;
    if(typeof waiting === "number") $("waitingCount").textContent = waiting;
  }
  function addMessage(text, kind){
    var div = document.createElement("div");
    div.className = "msg " + kind;
    div.textContent = text;
    $("messages").appendChild(div);
    $("messages").scrollTop = $("messages").scrollHeight;
    return div;
  }
  function addReveal(oshi){
    var div = document.createElement("div");
    div.className = "msg reveal";
    div.textContent = ["✦ ✦ ✦", "パカッ！", "推しは「" + oshi + "」でしたー！！"].join(String.fromCharCode(10));
    $("messages").appendChild(div);
    $("messages").scrollTop = $("messages").scrollHeight;
  }
  function stopAudio(){
    try { audio.pause(); } catch(e){}
    if(playingBtn){ playingBtn.classList.remove("playing"); playingBtn.textContent = playingBtn.getAttribute("data-label") || "再生"; }
    playingKey = "";
    playingBtn = null;
  }
  audio.addEventListener("ended", stopAudio);
  function togglePlay(btn, previewUrl, startAt){
    var key = previewUrl + "@" + startAt;
    if(playingKey === key && !audio.paused){ stopAudio(); return; }
    stopAudio();
    audio.src = previewUrl;
    var seek = function(){
      try { audio.currentTime = startAt; } catch(e){}
      audio.removeEventListener("loadedmetadata", seek);
    };
    if(startAt > 0) audio.addEventListener("loadedmetadata", seek);
    playingKey = key;
    playingBtn = btn;
    btn.classList.add("playing");
    btn.textContent = "停止";
    var pr = audio.play();
    if(pr && pr.catch) pr.catch(function(){ stopAudio(); });
  }
  function makePlayBtn(label, track, startAt){
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.setAttribute("data-label", label);
    if(track.startAt === startAt) b.className = "selected";
    b.addEventListener("click", function(){ togglePlay(b, track.previewUrl, startAt); });
    return b;
  }
  function addTrack(track, mine){
    var div = document.createElement("div");
    div.className = "msg track";
    var row = document.createElement("div");
    row.className = "track-row";
    if(track.artworkUrl){
      var img = document.createElement("img");
      img.className = "track-art";
      img.src = track.artworkUrl;
      img.alt = "";
      row.appendChild(img);
    }
    var meta = document.createElement("div");
    meta.className = "track-meta";
    var t = document.createElement("div");
    t.className = "track-title";
    t.textContent = "♪ " + track.title;
    var a = document.createElement("div");
    a.className = "track-artist";
    a.textContent = track.artist;
    meta.appendChild(t);
    meta.appendChild(a);
    row.appendChild(meta);
    div.appendChild(row);
    if(track.youtubeId){
      var frame = document.createElement("iframe");
      frame.className = "track-yt";
      frame.src = "https://www.youtube-nocookie.com/embed/" + track.youtubeId;
      frame.setAttribute("allow", "accelerometer; autoplay; encrypted-media; picture-in-picture");
      frame.setAttribute("allowfullscreen", "");
      frame.setAttribute("loading", "lazy");
      div.appendChild(frame);
    } else {
      var btns = document.createElement("div");
      btns.className = "track-btns";
      btns.appendChild(makePlayBtn("イントロ", track, 0));
      btns.appendChild(makePlayBtn("サビ", track, 15));
      div.appendChild(btns);
    }
    $("messages").appendChild(div);
    $("messages").scrollTop = $("messages").scrollHeight;
    return div;
  }
  function send(obj){
    if(ws && ws.readyState === WebSocket.OPEN){
      ws.send(JSON.stringify(obj));
    } else if(state === "chatting" &&
        (obj.type === "message" || obj.type === "track" || obj.type === "reveal")){
      outbox.push(obj);
    }
  }
  function flushOutbox(){
    var queued = outbox;
    outbox = [];
    queued.forEach(function(obj){ send(obj); });
  }
  function helloPayload(){
    return {
      type: "hello",
      clientId: clientId(),
      nickname: $("nickname").value.trim(),
      oshi: $("oshi").value.trim(),
      theme: selectedTheme,
      adult: $("agree").checked,
      resume: reconnectDelay > 1000 || state === "chatting" || state === "waiting",
      wasChatting: state === "chatting"
    };
  }
  function connect(onOpen){
    if(ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)){
      if(onOpen && ws.readyState === WebSocket.OPEN) onOpen();
      return;
    }
    manualClose = false;
    var proto = location.protocol === "https:" ? "wss:" : "ws:";
    var shard = 0;
    var cid = clientId();
    for(var i = 0; i < cid.length; i++) shard = (shard * 31 + cid.charCodeAt(i)) % 10;
    var sock = new WebSocket(proto + "//" + location.host + "/ws?shard=" + shard);
    ws = sock;
    sock.addEventListener("open", function(){
      reconnectDelay = 1000;
      send(helloPayload());
      clearInterval(pingTimer);
      lastPongAt = Date.now();
      pingTimer = setInterval(function(){
        if(Date.now() - lastPongAt > 90000 && ws === sock){
          try { sock.close(); } catch(e){}
          return;
        }
        send({type:"ping"});
      }, 30000);
      if(onOpen) onOpen();
    });
    sock.addEventListener("message", function(ev){
      var data;
      try { data = JSON.parse(ev.data); } catch(e){ return; }
      handle(data);
    });
    sock.addEventListener("close", function(ev){
      if(ws === sock) ws = null;
      clearInterval(pingTimer);
      if(manualClose) return;
      // 別タブに引き継がれた場合は再接続しない（奪い合い防止）
      if(ev && ev.code === 4001){
        manualClose = true;
        if(state === "chatting") $("typing").textContent = "別のタブで開いているため、こちらは停止しました。";
        return;
      }
      // 他アプリを開く等で切れても、自動で再接続して会話に復帰する
      if(state === "chatting"){
        $("typing").textContent = "接続が切れました。再接続しています…";
      }
      scheduleReconnect();
    });
  }
  function scheduleReconnect(){
    if(reconnectTimer) return;
    var delay = state === "chatting" ? Math.min(reconnectDelay, 1000) : reconnectDelay;
    reconnectDelay = Math.min(reconnectDelay * 2, 30000);
    reconnectTimer = setTimeout(function(){
      reconnectTimer = null;
      connect(function(){
        if(state === "waiting") send({type:"search"});
      });
    }, delay);
  }
  document.addEventListener("visibilitychange", function(){
    if(document.visibilityState === "visible" && ws && ws.readyState === WebSocket.OPEN){
      send({type:"ping"});
    }
    if(document.visibilityState === "visible" &&
        (!ws || ws.readyState === WebSocket.CLOSED)){
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
      reconnectDelay = 1000;
      connect(function(){
        if(state === "waiting") send({type:"search"});
      });
    }
  });
  window.addEventListener("online", function(){
    if(!ws || ws.readyState === WebSocket.CLOSED){
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
      reconnectDelay = 1000;
      connect(null);
    }
  });
  function startSearch(){
    storeSet("art_nickname", $("nickname").value.trim());
    storeSet("krt_oshi", $("oshi").value.trim());
    state = "waiting";
    show("waitingScreen");
    $("waitingSub").textContent = "テーマ「" + selectedTheme + "」のK-POPファンを優先して探しています。";
    connect(function(){
      send(helloPayload());
      send({type:"search"});
    });
    clearInterval(waitTimer);
    // 待機が長引いたらサーバー側でテーマ不問マッチに切り替えるため、定期的に再送する
    waitTimer = setInterval(function(){
      if(state === "waiting") send({type:"search"});
    }, 8000);
  }
  function endToScreen(title, sub){
    state = "ended";
    outbox = [];
    stopAudio();
    clearInterval(waitTimer);
    $("typing").textContent = "";
    $("endedTitle").textContent = title;
    $("endedSub").textContent = sub || "";
    show("endedScreen");
    send({type:"past_list"});
  }
  function handleResumed(data, sysText){
    state = "chatting";
      clearInterval(waitTimer);
      $("messages").innerHTML = "";
      $("partnerName").textContent = data.partner.nickname || "名無し";
      partnerTheme = data.partner.theme || "";
      $("partnerMeta").textContent = data.partner.oshi
        ? "推し：" + data.partner.oshi + "　テーマ：" + partnerTheme
        : "推し：？？？　テーマ：" + partnerTheme;
      if(data.revealed){
        $("revealBtn").disabled = true;
        $("revealBtn").style.display = "none";
      } else {
        $("revealBtn").disabled = false;
        $("revealBtn").style.display = "";
        $("revealBtn").textContent = "✦ 推し開示（パカッ！）";
      }
      show("chatScreen");
      addMessage(sysText, "sys");
      (data.history || []).forEach(function(h){
        if(h.kind === "message") addMessage(h.text, h.mine ? "me" : "them");
        else if(h.kind === "reveal") addReveal(h.oshi || "雑食・なんでも");
        else if(h.kind === "track" && h.track) addTrack(h.track, h.mine);
      });
      $("typing").textContent = data.partnerAway ? "相手が一時的に離席中…" : "";
      flushOutbox();
  }
  function renderPast(items){
    renderPastInto($("pastBox"), $("pastList"), items);
    renderPastInto($("endedPastBox"), $("endedPastList"), items);
    var onlineNames = items.filter(function(i){ return i.online && !i.busy; })
      .map(function(i){ return i.nickname || "名無し"; });
    if(onlineNames.length && state === "entry"){
      $("pastNote").textContent = "過去の相手「" + onlineNames.join("」「") + "」さんがオンラインです。「また話す」で再会できるよ。";
    }
  }
  function renderPastInto(box, list, items){
    list.innerHTML = "";
    if(!items.length){ box.classList.add("hidden"); return; }
    box.classList.remove("hidden");
    items.forEach(function(item){
      var row = document.createElement("div");
      row.className = "past-item";
      var meta = document.createElement("div");
      meta.className = "past-meta";
      var name = document.createElement("div");
      name.className = "past-name";
      name.textContent = item.nickname || "名無し";
      var status = document.createElement("div");
      status.className = "past-status";
      if(item.online && !item.busy) status.innerHTML = '<span class="on">● オンライン</span>';
      else if(item.busy) status.textContent = "● ほかの人と話し中";
      else status.textContent = "○ オフライン";
      meta.appendChild(name);
      meta.appendChild(status);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "past-btn";
      btn.textContent = "また話す";
      btn.disabled = !(item.online && !item.busy);
      btn.addEventListener("click", function(){
        if(!$("agree").checked && state === "entry"){
          $("pastNote").textContent = "先に16歳以上確認とルール同意にチェックしてね。";
          return;
        }
        send(helloPayload());
        send({type:"invite", partnerKey:item.partnerKey});
        btn.disabled = true;
        $("pastNote").textContent = "招待を送っています…";
        $("endedPastNote").textContent = "招待を送っています…";
      });
      row.appendChild(meta);
      row.appendChild(btn);
      list.appendChild(row);
    });
  }
  var pendingInviteId = null;
  $("inviteAccept").addEventListener("click", function(){
    $("inviteModal").classList.add("hidden");
    if(!$("agree").checked){
      $("pastNote").textContent = "先に16歳以上確認とルール同意にチェックしてね。";
      return;
    }
    send(helloPayload());
    send({type:"invite_response", inviteId:pendingInviteId, accept:true});
  });
  $("inviteDecline").addEventListener("click", function(){
    $("inviteModal").classList.add("hidden");
    send({type:"invite_response", inviteId:pendingInviteId, accept:false});
  });
  setInterval(function(){
    if(state === "entry" || state === "ended") send({type:"past_list"});
  }, 60000);
  function handle(data){
    if(data.type === "counts" || data.type === "welcome" || data.type === "pong"){
      lastPongAt = Date.now();
      if(data.type === "welcome") send({type:"past_list"});
    } else if(data.type === "past_partners"){
      renderPast(data.items || []);
    } else if(data.type === "invite"){
      pendingInviteId = data.inviteId;
      $("inviteText").textContent = "前に話した「" + (data.fromNickname || "名無し") + "」さんが、もう一度話したがっています。履歴もそのまま残っています。";
      $("inviteModal").classList.remove("hidden");
    } else if(data.type === "invite_result"){
      $("pastNote").textContent = data.message || "";
      $("endedPastNote").textContent = data.message || "";
      if(state === "ended") $("endedSub").textContent = data.message || "";
    } else if(data.type === "reunited"){
      handleResumed(data, "再会しました✦ 続きから話せるよ。");
    } else if(data.type === "waiting"){
      if(data.broadened){
        $("waitingSub").textContent = "テーマ不問で相手を探しています。少し待ってね。";
      }
    } else if(data.type === "matched"){
      state = "chatting";
      clearInterval(waitTimer);
      $("messages").innerHTML = "";
      $("partnerName").textContent = data.partner.nickname || "名無し";
      partnerTheme = data.partner.theme || "";
      $("partnerMeta").textContent = "推し：？？？　テーマ：" + partnerTheme;
      $("revealBtn").disabled = false;
      $("revealBtn").style.display = "";
      $("revealBtn").textContent = "✦ 推し開示（パカッ！）";
      show("chatScreen");
      addMessage("繋がりました。相手の推しはまだ秘密…パカッを待とう✦ 個人情報の交換は禁止です。", "sys");
      flushOutbox();
      $("input").focus();
    } else if(data.type === "resumed"){
      handleResumed(data, "会話に復帰しました✦");
    } else if(data.type === "resumed_waiting"){
      state = "waiting";
      show("waitingScreen");
      $("waitingSub").textContent = "テーマ「" + selectedTheme + "」のK-POPファンを優先して探しています。";
      clearInterval(waitTimer);
      waitTimer = setInterval(function(){
        if(state === "waiting") send({type:"search"});
      }, 8000);
    } else if(data.type === "resume_failed"){
      if(state === "chatting"){
        endToScreen("会話が終了しました", "入口の「過去の相手」から、また話せる場合があります。"); send({type:"past_list"});
      }
    } else if(data.type === "partner_away"){
      if(state === "chatting"){
        $("typing").textContent = "相手が一時的に離席中…";
        addMessage("相手が一時的に離席中です。戻ってくるまで待ってね。", "sys");
      }
    } else if(data.type === "partner_back"){
      if(state === "chatting"){
        $("typing").textContent = "";
        addMessage("相手が戻ってきました✦", "sys");
      }
    } else if(data.type === "track"){
      addTrack(data.track, false);
      $("typing").textContent = "";
    } else if(data.type === "track_ack"){
      addTrack(data.track, true);
    } else if(data.type === "message"){
      addMessage(data.text, "them");
    } else if(data.type === "message_ack"){
      // サーバー側のフィルターを通ったものだけ自分の画面にも表示する
      addMessage(data.text, "me");
      $("typing").textContent = "";
    } else if(data.type === "reveal" || data.type === "reveal_ack"){
      addReveal(data.oshi || "雑食・なんでも");
      $("typing").textContent = "";
      if(data.type === "reveal_ack"){
        $("revealBtn").disabled = true;
        $("revealBtn").style.display = "none";
      }
      if(data.type === "reveal"){
        $("partnerMeta").textContent =
          "推し：" + (data.oshi || "雑食・なんでも") + "　テーマ：" + partnerTheme;
      }
    } else if(data.type === "typing"){
      $("typing").textContent = data.isTyping ? "相手が入力中…" : "";
    } else if(data.type === "blocked"){
      addMessage(data.reason || "その内容は送信できません。", "warn");
    } else if(data.type === "partner_left"){
      endToScreen("相手が退出しました", "また別のK-POPファンを探せます。");
    } else if(data.type === "chat_ended"){
      endToScreen("チャットが終了しました", data.message || "");
    } else if(data.type === "report_done"){
      endToScreen("通報を受け付けました", "ご協力ありがとうございます。また別のK-POPファンを探せます。");
    } else if(data.type === "penalty"){
      state = "entry";
      clearInterval(waitTimer);
      show("entryScreen");
      $("entryNote").textContent =
        "通報により、しばらくマッチングできません。あと約" + data.minutes + "分お待ちください。";
    } else if(data.type === "error"){
      if(state === "waiting" || state === "entry"){
        state = "entry";
        clearInterval(waitTimer);
        show("entryScreen");
        $("entryNote").textContent = data.message || "エラーが発生しました。";
      } else {
        addMessage(data.message || "エラーが発生しました。", "warn");
      }
    }
  }

  $("searchBtn").addEventListener("click", startSearch);
  $("againBtn").addEventListener("click", startSearch);
  $("backBtn").addEventListener("click", function(){
    state = "entry"; show("entryScreen");
  });
  $("cancelBtn").addEventListener("click", function(){
    send({type:"cancel"});
    state = "entry";
    clearInterval(waitTimer);
    show("entryScreen");
  });
  function sendMessage(){
    var text = $("input").value.trim();
    if(!text || state !== "chatting") return;
    send({type:"message", text:text});
    $("input").value = "";
    send({type:"typing", isTyping:false});
  }
  $("sendBtn").addEventListener("click", sendMessage);
  $("input").addEventListener("keydown", function(ev){
    if(ev.key === "Enter" && !ev.shiftKey && !ev.isComposing){
      ev.preventDefault();
      sendMessage();
    }
  });
  $("input").addEventListener("input", function(){
    var now = Date.now();
    if(now - lastTypingSent > 1500){
      lastTypingSent = now;
      send({type:"typing", isTyping:true});
    }
    clearTimeout(typingTimer);
    typingTimer = setTimeout(function(){
      send({type:"typing", isTyping:false});
    }, 2500);
  });
  $("revealBtn").addEventListener("click", function(){
    if(state !== "chatting") return;
    $("revealBtn").disabled = true;
    $("revealBtn").style.display = "none";
    send({type:"reveal"});
  });
  $("nextBtn").addEventListener("click", function(){
    // 直前の相手とはすぐ再マッチしないよう、サーバー側で除外される
    state = "waiting";
    show("waitingScreen");
    $("waitingSub").textContent = "次のK-POPファンを探しています。";
    send({type:"next"});
    clearInterval(waitTimer);
    waitTimer = setInterval(function(){
      if(state === "waiting") send({type:"search"});
    }, 8000);
  });
  $("leaveBtn").addEventListener("click", function(){
    send({type:"leave"});
    endToScreen("チャットが終了しました", "またいつでも探せます。");
  });
  $("reportBtn").addEventListener("click", function(){
    $("reportModal").classList.remove("hidden");
  });
  $("reportCancel").addEventListener("click", function(){
    $("reportModal").classList.add("hidden");
  });
  $("reportSubmit").addEventListener("click", function(){
    send({
      type:"report",
      reason: $("reportReason").value,
      detail: $("reportDetail").value.trim()
    });
    $("reportModal").classList.add("hidden");
    $("reportDetail").value = "";
  });

  // ---- 音楽検索（iTunes Search API / JSONP） ----
  var musicSeq = 0;
  function searchMusic(){
    var q = $("musicQuery").value.trim();
    var box = $("musicResults");
    if(!q) return;
    box.innerHTML = "";
    var loading = document.createElement("div");
    loading.className = "music-empty";
    loading.textContent = "検索中…";
    box.appendChild(loading);
    var seq = ++musicSeq;
    fetch("/api/music?term=" + encodeURIComponent(q), { headers: { "Accept": "application/json" } })
      .then(function(res){ return res.ok ? res.json() : null; })
      .then(function(data){ if(seq === musicSeq) renderMusicResults(data); })
      .catch(function(){ if(seq === musicSeq) renderMusicResults(null); });
  }
  function renderMusicResults(data){
    var box = $("musicResults");
    box.innerHTML = "";
    var results = data && data.results ? data.results.filter(function(r){ return r.previewUrl; }) : [];
    if(!results.length){
      var empty = document.createElement("div");
      empty.className = "music-empty";
      empty.textContent = "見つかりませんでした。MVや未配信の曲は、下のYouTube検索から探せるよ。";
      box.appendChild(empty);
      return;
    }
    results.forEach(function(r){
      var track = {
        title: r.trackName || "",
        artist: r.artistName || "",
        previewUrl: r.previewUrl,
        artworkUrl: r.artworkUrl100 || "",
        startAt: 0
      };
      var item = document.createElement("div");
      item.className = "music-item";
      if(track.artworkUrl){
        var img = document.createElement("img");
        img.className = "track-art";
        img.src = track.artworkUrl;
        img.alt = "";
        item.appendChild(img);
      }
      var meta = document.createElement("div");
      meta.className = "track-meta";
      var t = document.createElement("div");
      t.className = "track-title";
      t.textContent = track.title;
      var a = document.createElement("div");
      a.className = "track-artist";
      a.textContent = track.artist;
      meta.appendChild(t);
      meta.appendChild(a);
      var btns = document.createElement("div");
      btns.className = "track-btns";
      var introBtn = makePlayBtn("イントロ", track, 0);
      var sabiBtn = makePlayBtn("サビ", track, 15);
      introBtn.addEventListener("click", function(){
        track.startAt = 0;
        introBtn.classList.add("selected");
        sabiBtn.classList.remove("selected");
      });
      sabiBtn.addEventListener("click", function(){
        track.startAt = 15;
        sabiBtn.classList.add("selected");
        introBtn.classList.remove("selected");
      });
      var sendBtn = document.createElement("button");
      sendBtn.type = "button";
      sendBtn.textContent = "相手に送る";
      sendBtn.addEventListener("click", function(){
        if(state !== "chatting") return;
        send({type:"track", track:track});
        $("musicModal").classList.add("hidden");
      });
      btns.appendChild(introBtn);
      btns.appendChild(sabiBtn);
      btns.appendChild(sendBtn);
      meta.appendChild(btns);
      item.appendChild(meta);
      box.appendChild(item);
    });
  }
  function parseYoutubeId(text){
    var t = String(text || "").trim();
    if(/^[A-Za-z0-9_-]{11}$/.test(t)) return t;
    var markers = ["youtu.be/", "shorts/", "embed/", "live/", "v="];
    for(var i = 0; i < markers.length; i++){
      var idx = t.indexOf(markers[i]);
      if(idx >= 0){
        var cand = t.slice(idx + markers[i].length, idx + markers[i].length + 11);
        if(/^[A-Za-z0-9_-]{11}$/.test(cand)) return cand;
      }
    }
    return "";
  }
  function searchYoutube(){
    var q = $("ytQuery").value.trim();
    var box = $("ytResults");
    if(!q) return;
    box.innerHTML = "";
    var loading = document.createElement("div");
    loading.className = "music-empty";
    loading.textContent = "YouTubeで検索中…";
    box.appendChild(loading);
    fetch("/api/ytsearch?q=" + encodeURIComponent(q), { headers: { "Accept": "application/json" } })
      .then(function(res){ return res.ok ? res.json() : null; })
      .catch(function(){ return null; })
      .then(function(data){
        box.innerHTML = "";
        var results = data && data.results ? data.results : [];
        if(!results.length){
          var empty = document.createElement("div");
          empty.className = "music-empty";
          empty.textContent = "見つかりませんでした。別の言葉で探してみてね。";
          box.appendChild(empty);
          return;
        }
        results.forEach(function(r){
          var item = document.createElement("div");
          item.className = "music-item";
          var img = document.createElement("img");
          img.className = "track-art";
          img.src = r.artworkUrl;
          img.alt = "";
          item.appendChild(img);
          var meta = document.createElement("div");
          meta.className = "track-meta";
          var t = document.createElement("div");
          t.className = "track-title";
          t.textContent = r.title;
          var a = document.createElement("div");
          a.className = "track-artist";
          a.textContent = r.artist;
          meta.appendChild(t);
          meta.appendChild(a);
          var btns = document.createElement("div");
          btns.className = "track-btns";
          var playBtn = document.createElement("button");
          playBtn.type = "button";
          playBtn.textContent = "ここで見る";
          playBtn.addEventListener("click", function(){
            if(item.querySelector("iframe")) return;
            var frame = document.createElement("iframe");
            frame.className = "track-yt";
            frame.src = "https://www.youtube-nocookie.com/embed/" + r.youtubeId + "?autoplay=1";
            frame.setAttribute("allow", "accelerometer; autoplay; encrypted-media; picture-in-picture");
            frame.setAttribute("allowfullscreen", "");
            item.appendChild(frame);
          });
          var sendBtn = document.createElement("button");
          sendBtn.type = "button";
          sendBtn.textContent = "相手に送る";
          sendBtn.addEventListener("click", function(){
            if(state !== "chatting") return;
            send({type:"track", track:{
              title: r.title, artist: r.artist, previewUrl: "",
              artworkUrl: r.artworkUrl, startAt: 0, youtubeId: r.youtubeId
            }});
            $("musicModal").classList.add("hidden");
          });
          btns.appendChild(playBtn);
          btns.appendChild(sendBtn);
          meta.appendChild(btns);
          item.appendChild(meta);
          box.appendChild(item);
        });
      });
  }
  $("ytSearchBtn").addEventListener("click", searchYoutube);
  $("ytQuery").addEventListener("keydown", function(ev){
    if(ev.key === "Enter" && !ev.isComposing){ ev.preventDefault(); searchYoutube(); }
  });
  $("musicBtn").addEventListener("click", function(){
    $("musicModal").classList.remove("hidden");
    $("musicQuery").focus();
  });
  $("musicClose").addEventListener("click", function(){
    $("musicModal").classList.add("hidden");
  });
  $("musicSearchBtn").addEventListener("click", searchMusic);
  $("musicQuery").addEventListener("keydown", function(ev){
    if(ev.key === "Enter" && !ev.isComposing){
      ev.preventDefault();
      searchMusic();
    }
  });

  function fetchCounts(){
    fetch("/api/counts", { headers: { "Accept": "application/json" } })
      .then(function(res){ return res.ok ? res.json() : null; })
      .then(function(data){ if(data) setCounts(data.online, data.waiting); })
      .catch(function(){});
  }
  fetchCounts();
  setInterval(fetchCounts, 300000);
  // オンライン人数表示のため、入口でも接続しておく（検索はしない）
  connect(null);
})();
</script>
</body>
</html>
`;
