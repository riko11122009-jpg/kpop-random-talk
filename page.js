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

  .home-tabs{display:flex;gap:6px;margin:14px 0}
  .home-tab{flex:1;text-align:center;padding:10px;border-radius:999px;background:#fff;font-size:13px;font-weight:700;color:#8b7bb8;border:1px solid #eadcf5;cursor:pointer}
  .home-tab.on{background:#2b2430;color:#fff;border-color:#2b2430}
  .oshi-switch{display:flex;gap:12px;overflow-x:auto;padding:4px 2px 12px}
  .oshi-sw{text-align:center;font-size:10px;font-weight:700;color:#8b7bb8;flex:none;width:62px;background:none;border:none;cursor:pointer;padding:0}
  .oshi-sw img{width:52px;height:52px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 4px;background:#f3e8ff}
  .oshi-sw.main img{box-shadow:0 0 0 3px #fff,0 0 0 5px #f472b6}
  .oshi-sw.main{color:#db2777}
  .oshi-sw small{display:block;font-size:9px;color:#f472b6}
  .oshi-add{display:flex;width:52px;height:52px;border-radius:50%;margin:0 auto 4px;align-items:center;justify-content:center;background:#fff;border:1.5px dashed #d8b4fe;color:#9333ea;font-size:20px}
  .oshi-hero{text-align:center}
  .oshi-hero img{width:88px;height:88px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 3px #fff,0 0 0 5px #f9a8d4;background:#f3e8ff}
  .oshi-name{font-size:22px;font-weight:800;margin-top:8px}
  .oshi-sub{font-size:12px;color:#8b7bb8;margin-top:2px}
  .oshi-actions{display:flex;gap:8px;justify-content:center;margin-top:12px;flex-wrap:wrap}
  .album-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
  .album-item{text-align:center;font-size:11px;font-weight:700;color:#6d5b96}
  .album-item img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;display:block;margin-bottom:5px;background:#f3e8ff}
  .album-item small{display:block;color:#a08fc0;font-weight:500}
  .oshi-sec-title{font-size:13px;font-weight:800;color:#6d5b96;margin:18px 0 10px}
  .mv-row{display:flex;align-items:center;gap:11px;padding:9px 0;border-bottom:1px solid #f5eefb;font-size:13px;font-weight:600;cursor:pointer;background:none;border-left:none;border-right:none;border-top:none;width:100%;text-align:left;color:inherit}
  .mv-row img{width:72px;height:44px;border-radius:10px;object-fit:cover;flex:none;background:#f3e8ff}
  .mv-row small{display:block;color:#a08fc0;font-size:11px;margin-top:2px;font-weight:500}
  .artist-result{display:flex;align-items:center;gap:11px;width:100%;padding:10px;border:1px solid #f0e2f7;border-radius:14px;background:#fff;margin-bottom:8px;cursor:pointer;font-size:14px;font-weight:700;color:inherit;text-align:left}
  .artist-result img{width:44px;height:44px;border-radius:50%;object-fit:cover;background:#f3e8ff}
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


  <div class="home-tabs" id="homeTabs">
    <button type="button" class="home-tab on" id="tabChat">ランダムチャット</button>
    <button type="button" class="home-tab" id="tabOshi">✦ 推しページ</button>
  </div>

  <section id="oshiScreen" class="card hidden">
    <div class="oshi-switch" id="oshiSwitch"></div>
    <div id="oshiEmpty">
      <div class="oshi-hero">
        <div class="oshi-name">推しを登録しよう</div>
        <div class="oshi-sub">グループでも個人でも、いくらでも登録できます</div>
      </div>
    </div>
    <div id="oshiDetail" class="hidden">
      <div class="oshi-hero">
        <img id="oshiImg" alt="">
        <div class="oshi-name" id="oshiName"></div>
        <div class="oshi-sub" id="oshiMeta"></div>
        <div class="oshi-actions">
          <button type="button" class="chip" id="oshiMainBtn">メイン推しにする</button>
          <button type="button" class="chip" id="oshiRemoveBtn">登録を外す</button>
        </div>
      </div>
      <div class="oshi-sec-title">推し活メニュー</div>
      <div class="grid" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center">
        <button type="button" class="chip" data-oshi-menu="tracks" style="padding:14px 4px">♪<br>人気曲</button>
        <button type="button" class="chip" data-oshi-menu="albums" style="padding:14px 4px">✦<br>アルバム</button>
        <button type="button" class="chip" data-oshi-menu="mvs" style="padding:14px 4px">▶<br>MV一覧</button>
        <button type="button" class="chip" data-oshi-menu="schedule" style="padding:14px 4px">✦<br>スケジュール</button>
        <button type="button" class="chip" data-oshi-menu="links" style="padding:14px 4px">✦<br>公式リンク集</button>
        <button type="button" class="chip" data-oshi-menu="poll" style="padding:14px 4px">✦<br>同担アンケート</button>
      </div>
      <div id="oshiSecTracks" class="hidden">
        <div class="oshi-sec-title">人気曲</div>
        <div id="oshiTracks"></div>
      </div>
      <div id="oshiSecAlbums" class="hidden">
        <div class="oshi-sec-title">アルバム</div>
        <div class="album-grid" id="oshiAlbums"></div>
      </div>
      <div id="oshiSecMvs" class="hidden">
        <div class="oshi-sec-title">MV</div>
        <div style="display:flex;gap:8px;margin-bottom:10px">
          <input id="mvQuery" type="text" maxlength="40" placeholder="MVを検索（例：Dynamite）" autocomplete="off" style="flex:1">
          <button type="button" class="chip" id="mvSearchBtn">検索</button>
        </div>
        <div id="oshiMvs"></div>
      </div>
      <div id="oshiSecSchedule" class="hidden">
        <div class="oshi-sec-title">スケジュール</div>
        <div class="chips">
          <button type="button" class="chip" id="schedLiveBtn" aria-pressed="true">ライブ情報</button>
          <button type="button" class="chip" id="schedAlbumBtn" aria-pressed="false">アルバム情報</button>
        </div>
        <div id="oshiSchedule"></div>
        <div class="note">確認できた情報のみ表示しています</div>
      </div>
      <div id="oshiSecLinks" class="hidden">
        <div class="oshi-sec-title">公式リンク集</div>
        <div id="oshiLinks"></div>
      </div>
      <div id="oshiSecPoll" class="hidden">
        <div class="oshi-sec-title">同担アンケート「一番好きな曲は？」</div>
        <div id="oshiPoll"></div>
      </div>
      <button type="button" class="btn" id="oshiMatchBtn" style="margin-top:16px">同担を探す</button>
    </div>
    <div class="oshi-sec-title">アーティストを追加</div>
    <div style="display:flex;gap:8px">
      <input id="artistQuery" type="text" maxlength="40" placeholder="例：BTS / ジョングク / aespa" autocomplete="off" style="flex:1">
      <button type="button" class="chip" id="artistSearchBtn">検索</button>
    </div>
    <div id="artistResults" style="margin-top:12px"></div>
    <div class="note">情報は音楽サービスの公式データをもとに表示しています</div>
  </section>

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

    <label>中小事務所のグループ</label>
    <div class="chips" id="agencyChips">
      <button type="button" class="chip" data-agency="know" aria-pressed="false">中小も知ってる</button>
      <button type="button" class="chip" data-agency="major" aria-pressed="false">大手中心</button>
      <button type="button" class="chip" data-agency="any" aria-pressed="true">どちらでも</button>
    </div>

    <label>話したい相手</label>
    <div class="chips" id="groupChips">
      <button type="button" class="chip" data-group="namja" aria-pressed="false">ナムジャドル</button>
      <button type="button" class="chip" data-group="yeoja" aria-pressed="false">ヨジャドル</button>
      <button type="button" class="chip" data-group="mix" aria-pressed="true">ミックス</button>
    </div>

    <label class="agree">
      <input id="sameOshi" type="checkbox">
      <span>同じ推しグループの人を優先する</span>
    </label>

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
    <div class="note" id="entryNote">同じテーマ・希望に合う人を優先して探します。見つからない場合は条件を広げて繋がります。</div>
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
    <button id="waitingMusicBtn" class="music-btn">♪ 待ってる間に曲を聴く</button>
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
      <button id="topicBtn" class="music-btn">✦ 話題ガチャ</button>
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
  var selectedAgency = storeGet("krt_agency") || "any";
  if(["know","major","any"].indexOf(selectedAgency) < 0) selectedAgency = "any";
  var selectedGroup = storeGet("krt_group") || "mix";
  if(["namja","yeoja","mix"].indexOf(selectedGroup) < 0) selectedGroup = "mix";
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
  var clientIdExisted = false;
  function clientId(){
    if(cachedClientId) return cachedClientId;
    var id = storeGet("art_client_id");
    if(id){
      clientIdExisted = true;
    } else {
      id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
      storeSet("art_client_id", id);
    }
    cachedClientId = id;
    return id;
  }
  // 部屋割り当て: 一度決めたら端末に固定保存して、毎回同じ部屋に戻る。
  // 既存ユーザー（clientId保存済み）は従来の10部屋割り当てのまま
  // （過去の相手・履歴が保存されている部屋を引き継ぐため）。
  // 新規ユーザーは20部屋に分散する。
  var cachedShard = null;
  function shardId(){
    if(cachedShard !== null) return cachedShard;
    var stored = parseInt(storeGet("art_shard"), 10);
    if(isFinite(stored) && stored >= 0 && stored < 20){
      cachedShard = stored;
      return cachedShard;
    }
    var cid = clientId();
    var mod = clientIdExisted ? 10 : 20;
    var shard = 0;
    for(var i = 0; i < cid.length; i++) shard = (shard * 31 + cid.charCodeAt(i)) % mod;
    storeSet("art_shard", String(shard));
    cachedShard = shard;
    return cachedShard;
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
function paintPrefChips(){
    Array.prototype.forEach.call(document.querySelectorAll("#agencyChips .chip"), function(c){
c.setAttribute("aria-pressed", c.getAttribute("data-agency") === selectedAgency ? "true" : "false");
    });
    Array.prototype.forEach.call(document.querySelectorAll("#groupChips .chip"), function(c){
c.setAttribute("aria-pressed", c.getAttribute("data-group") === selectedGroup ? "true" : "false");
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll("#agencyChips .chip"), function(c){
    c.addEventListener("click", function(){
selectedAgency = c.getAttribute("data-agency");
storeSet("krt_agency", selectedAgency);
paintPrefChips();
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("#groupChips .chip"), function(c){
    c.addEventListener("click", function(){
selectedGroup = c.getAttribute("data-group");
storeSet("krt_group", selectedGroup);
paintPrefChips();
    });
  });
  paintPrefChips();
  paintChips();
  $("nickname").value = storeGet("art_nickname") || "";
  $("oshi").value = storeGet("krt_oshi") || "";
  $("sameOshi").checked = storeGet("krt_same_oshi") === "1";
  $("sameOshi").addEventListener("change", function(){
    storeSet("krt_same_oshi", $("sameOshi").checked ? "1" : "0");
  });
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
      btns.appendChild(makePlayBtn("前半", track, 0));
      btns.appendChild(makePlayBtn("後半", track, 15));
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
      agency: selectedAgency,
      groupType: selectedGroup,
      sameOshi: $("sameOshi").checked,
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
    var sock = new WebSocket(proto + "//" + location.host + "/ws?shard=" + shardId());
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
    var delay = state === "chatting" ? Math.min(reconnectDelay, 15000) : reconnectDelay;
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
    if(document.visibilityState === "visible") fetchCounts();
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


  function autoRegisterOshi(){
    var q = $("oshi").value.trim();
    if(!q || q === "雑食" || q === "雑食・なんでも") return;
    fetch("/api/artistsearch?q=" + encodeURIComponent(q), { headers: { "Accept": "application/json" } })
      .then(function(res){ return res.ok ? res.json() : fetch("/api/artistsearch?q=" + encodeURIComponent(q)).then(function(r2){ return r2.ok ? r2.json() : null; }); })
      .then(function(data){
        var r = data && data.results && data.results[0];
        if(!r) return;
        var exists = oshiList.some(function(x){ return String(x.id)===String(r.id); });
        if(!exists){
          oshiList.push({ id:r.id, name:r.name, picture:r.picture });
          if(!oshiMainId) oshiMainId = String(r.id);
          saveOshi();
        }
      }).catch(function(){});
  }
  $("searchBtn").addEventListener("click", function(){ autoRegisterOshi(); startSearch(); });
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
  var TOPICS = [
    "一番好きなMVは？理由も聞きたい！",
    "現場で泣いた曲ある？",
    "推しの沼落ちした瞬間は？",
    "最近ずっとリピートしてる曲は？",
    "ライブで一番聴きたい曲は？",
    "推しの好きなパート（歌詞・ダンス）は？",
    "初めて買ったアルバム・グッズは？",
    "トレカ交換で嬉しかった思い出ある？",
    "推しに一言だけ言えるなら何て言う？",
    "好きなカムバ・衣装の時期は？",
    "カラオケで絶対歌うK-POP曲は？",
    "推しの意外な一面で好きなところは？",
    "遠征で一番楽しかった思い出は？",
    "好きな振り付け・ダンスブレイクは？",
    "最近気になってる他のグループは？",
    "推し活で一番お金かけてよかったものは？",
    "好きなバラエティ・コンテンツの回は？",
    "もし1日推しと過ごせるなら何したい？",
    "好きな歌詞の一節は？",
    "推しの誕生日に何かしたことある？"
  ];
  $("topicBtn").addEventListener("click", function(){
    if(state !== "chatting") return;
    var t = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    send({type:"message", text:"✦ 話題ガチャ：" + t});
  });

  // 推しページ
  var oshiList = [];
  try { oshiList = JSON.parse(storeGet("krt_oshi_list") || "[]"); } catch(e){ oshiList = []; }
  var oshiMainId = storeGet("krt_oshi_main") || "";
  var oshiCurrentId = oshiMainId || (oshiList[0] ? String(oshiList[0].id) : "");
  function saveOshi(){
    storeSet("krt_oshi_list", JSON.stringify(oshiList));
    storeSet("krt_oshi_main", oshiMainId);
  }
  function currentOshi(){
    for(var i=0;i<oshiList.length;i++) if(String(oshiList[i].id)===String(oshiCurrentId)) return oshiList[i];
    return oshiList[0] || null;
  }
  function renderOshiSwitch(){
    var box = $("oshiSwitch"); box.innerHTML = "";
    var sorted = oshiList.slice().sort(function(a,b){
      return (String(b.id)===String(oshiMainId)?1:0) - (String(a.id)===String(oshiMainId)?1:0);
    });
    sorted.forEach(function(a){
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "oshi-sw" + (String(a.id)===String(oshiMainId) ? " main" : "");
      var img = document.createElement("img"); img.src = a.picture || ""; img.alt = "";
      btn.appendChild(img);
      btn.appendChild(document.createTextNode(a.name));
      if(String(a.id)===String(oshiMainId)){
        var sm = document.createElement("small"); sm.textContent = "メイン推し"; btn.appendChild(sm);
      }
      btn.addEventListener("click", function(){ oshiCurrentId = String(a.id); renderOshi(); });
      box.appendChild(btn);
    });
    var add = document.createElement("button");
    add.type = "button"; add.className = "oshi-sw";
    var plus = document.createElement("span"); plus.className = "oshi-add"; plus.textContent = "＋";
    add.appendChild(plus); add.appendChild(document.createTextNode("追加"));
    add.addEventListener("click", function(){ $("artistQuery").focus(); });
    box.appendChild(add);
  }
  var oshiSeq = 0;
  function renderOshi(){
    renderOshiSwitch();
    var a = currentOshi();
    $("oshiEmpty").classList.toggle("hidden", !!a);
    $("oshiDetail").classList.toggle("hidden", !a);
    if(!a) return;
    oshiCurrentId = String(a.id);
    $("oshiImg").src = a.picture || "";
    $("oshiName").textContent = a.name;
    $("oshiMeta").textContent = String(a.id)===String(oshiMainId) ? "メイン推し" : "登録中の推し";
    $("oshiMainBtn").style.display = String(a.id)===String(oshiMainId) ? "none" : "";
    ["oshiSecTracks","oshiSecAlbums","oshiSecMvs","oshiSecSchedule","oshiSecLinks","oshiSecPoll"].forEach(function(id){ $(id).classList.add("hidden"); });
    var seq = ++oshiSeq;
    $("oshiTracks").innerHTML = ""; $("oshiAlbums").innerHTML = ""; $("oshiMvs").innerHTML = "";
    fetch("/api/artist?id=" + encodeURIComponent(a.id), { headers: { "Accept": "application/json" } })
      .then(function(res){ return res.ok ? res.json() : null; })
      .then(function(data){
        if(seq !== oshiSeq || !data) return;
        (data.tracks || []).slice(0,5).forEach(function(r, idx){
          var row = document.createElement("div"); row.className = "mv-row";
          var no = document.createElement("span"); no.textContent = String(idx+1);
          var meta = document.createElement("div"); meta.style.flex = "1"; meta.textContent = r.trackName;
          var sm = document.createElement("small"); sm.textContent = r.artistName; meta.appendChild(sm);
          var btn = makePlayBtn("試聴", { title:r.trackName, artist:r.artistName, previewUrl:r.previewUrl, artworkUrl:r.artworkUrl100, startAt:0 }, 0);
          row.appendChild(no); row.appendChild(meta); row.appendChild(btn);
          $("oshiTracks").appendChild(row);
        });
        window.__oshiAlbums = data.albums || [];
        renderSchedule(a, "live");
        var links = $("oshiLinks"); links.innerHTML = "";
        var linkList = [
          ["YouTube公式", "https://www.youtube.com/results?search_query=" + encodeURIComponent(a.name + " official")],
          ["X（旧Twitter）公式検索", "https://x.com/search?q=" + encodeURIComponent(a.name + " 公式")],
          ["Instagram検索", "https://www.instagram.com/explore/search/keyword/?q=" + encodeURIComponent(a.name)],
          ["TikTok検索", "https://www.tiktok.com/search?q=" + encodeURIComponent(a.name)],
          ["Spotifyで聴く", "https://open.spotify.com/search/" + encodeURIComponent(a.name)],
          ["Apple Musicで聴く", "https://music.apple.com/jp/search?term=" + encodeURIComponent(a.name)]
        ];
        linkList.forEach(function(pair){
          var row = document.createElement("button"); row.type = "button"; row.className = "mv-row";
          row.textContent = pair[0];
          row.addEventListener("click", function(){ window.open(pair[1], "_blank"); });
          links.appendChild(row);
        });
        renderPoll(a, (data.tracks || []).slice(0,4).map(function(r){ return r.trackName; }));
        (data.albums || []).forEach(function(al){
          var item = document.createElement("button"); item.type = "button"; item.className = "album-item";
          item.style.background = "none"; item.style.border = "none"; item.style.cursor = "pointer"; item.style.padding = "0";
          item.addEventListener("click", function(){ openAlbum(a, al); });
          var img = document.createElement("img"); img.src = al.cover || ""; img.alt = "";
          item.appendChild(img);
          item.appendChild(document.createTextNode(al.title));
          var sm = document.createElement("small"); sm.textContent = (al.date || "").slice(0,4); item.appendChild(sm);
          $("oshiAlbums").appendChild(item);
        });
      }).catch(function(){});
    loadMvs(a, a.name + " MV", seq);
  }




  function openAlbum(a, al){
    ["oshiSecTracks","oshiSecAlbums","oshiSecMvs","oshiSecSchedule","oshiSecLinks","oshiSecPoll"].forEach(function(id){ $(id).classList.add("hidden"); });
    var sec = $("oshiSecAlbums"); sec.classList.remove("hidden");
    var grid = $("oshiAlbums");
    grid.style.display = "block";
    grid.innerHTML = "";
    var back = document.createElement("button"); back.type = "button"; back.className = "chip";
    back.textContent = "← アルバム一覧に戻る";
    back.addEventListener("click", function(){ grid.style.display = ""; renderOshi(); $("oshiSecAlbums").classList.remove("hidden"); });
    grid.appendChild(back);
    var head = document.createElement("div"); head.className = "oshi-sec-title";
    head.textContent = al.title + "（" + (al.date || "") + "）";
    grid.appendChild(head);
    var list = document.createElement("div"); list.textContent = "読み込み中…";
    grid.appendChild(list);
    fetch("/api/album?id=" + encodeURIComponent(al.id), { headers: { "Accept": "application/json" } })
      .then(function(res){ return res.ok ? res.json() : null; })
      .then(function(data){
        list.innerHTML = "";
        (data && data.tracks ? data.tracks : []).forEach(function(r, idx){
          var row = document.createElement("div"); row.className = "mv-row";
          var no = document.createElement("span"); no.textContent = String(idx+1);
          var meta = document.createElement("div"); meta.style.flex = "1"; meta.textContent = r.trackName;
          row.appendChild(no); row.appendChild(meta);
          if(r.previewUrl){
            row.appendChild(makePlayBtn("試聴", { title:r.trackName, artist:r.artistName, previewUrl:r.previewUrl, artworkUrl:al.cover, startAt:0 }, 0));
          }
          var mvBtn = document.createElement("button"); mvBtn.type = "button"; mvBtn.className = "chip";
          mvBtn.textContent = "MV";
          mvBtn.disabled = true;
          mvBtn.style.opacity = "0.4";
          fetch("/api/ytsearch?sort=relevance&q=" + encodeURIComponent(a.name + " " + r.trackName + " Official MV"), { headers: { "Accept": "application/json" } })
            .then(function(res){ return res.ok ? res.json() : null; })
            .then(function(d){
              var norm = function(t){ return String(t || "").toLowerCase().replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]/g, ""); };
              var trackNorm = norm(r.trackName);
              var officialChannels = ["hybe labels", "bangtantv", "big hit", "sm entertainment", "jyp entertainment", "yg entertainment", "pledis", "starship", "cube entertainment", "source music", "ador", "belift", "kq entertainment", "ateez", "vevo", "official"];
              var match = (d && d.results ? d.results : []).find(function(v){
                var titleOk = norm(v.title).indexOf(trackNorm) !== -1;
                var lt = String(v.title || "").toLowerCase();
                var officialTitle = lt.indexOf("official mv") !== -1 || lt.indexOf("official m/v") !== -1 || lt.indexOf("official music video") !== -1;
                var ch = String(v.artist || "").toLowerCase();
                var officialChannel = officialChannels.some(function(c){ return ch.indexOf(c) !== -1; }) ||
                  ch.indexOf(a.name.toLowerCase()) !== -1;
                return titleOk && officialTitle && officialChannel;
              });
              if(match){
                mvBtn.disabled = false;
                mvBtn.style.opacity = "";
                mvBtn.addEventListener("click", function(){
                  window.open("https://www.youtube.com/watch?v=" + match.youtubeId, "_blank");
                });
              } else {
                mvBtn.textContent = "MVなし";
              }
            }).catch(function(){ mvBtn.textContent = "MVなし"; });
          row.appendChild(mvBtn);
          list.appendChild(row);
        });
        if(!list.children.length) list.textContent = "収録曲が取得できませんでした。";
      }).catch(function(){ list.textContent = "取得できませんでした。"; });
  }
  function loadMvs(a, query, seq){
    var box = $("oshiMvs"); box.innerHTML = "読み込み中…";
    fetch("/api/ytsearch?sort=relevance&q=" + encodeURIComponent(query), { headers: { "Accept": "application/json" } })
      .then(function(res){ return res.ok ? res.json() : null; })
      .then(function(data){
        if(seq !== undefined && seq !== oshiSeq) return;
        box.innerHTML = "";
        var results = data && data.results ? data.results : [];
        var nameVariants = { "Jungkook": ["jung kook", "jungkook", "정국"], "V": ["v of bts", "뷔"], "Jimin": ["jimin", "지민"], "Jin": ["jin of bts", "진"], "SUGA": ["suga", "슈가"], "RM": ["rm of bts"], "j-hope": ["j-hope", "제이홉"] };
        var variants = nameVariants[a.name] || [a.name.toLowerCase()];
        var filtered = results.filter(function(r){
          var t = (r.title + " " + r.artist).toLowerCase();
          return variants.some(function(v){ return t.indexOf(v) !== -1; });
        });
        if(filtered.length >= 2) results = filtered;
        if(!results.length){ box.textContent = "見つかりませんでした。"; return; }
        results.slice(0,8).forEach(function(r){
          var row = document.createElement("button"); row.type = "button"; row.className = "mv-row";
          var img = document.createElement("img"); img.src = r.artworkUrl || ""; img.alt = "";
          var meta = document.createElement("div"); meta.textContent = r.title;
          var sm = document.createElement("small"); sm.textContent = r.artist; meta.appendChild(sm);
          row.appendChild(img); row.appendChild(meta);
          row.addEventListener("click", function(){
            window.open("https://www.youtube.com/watch?v=" + r.youtubeId, "_blank");
          });
          box.appendChild(row);
        });
      }).catch(function(){ box.textContent = "取得できませんでした。"; });
  }
  $("mvSearchBtn").addEventListener("click", function(){
    var a = currentOshi(); if(!a) return;
    var q = $("mvQuery").value.trim();
    loadMvs(a, q ? a.name + " " + q + " MV" : a.name + " MV");
  });
  $("mvQuery").addEventListener("keydown", function(e){
    if(e.key === "Enter") $("mvSearchBtn").click();
  });
  var schedMode = "live";
  function renderSchedule(a, mode){
    schedMode = mode;
    $("schedLiveBtn").setAttribute("aria-pressed", mode === "live" ? "true" : "false");
    $("schedAlbumBtn").setAttribute("aria-pressed", mode === "album" ? "true" : "false");
    var box = $("oshiSchedule"); box.innerHTML = "";
    if(mode === "album"){
      (window.__oshiAlbums || []).slice(0,8).forEach(function(al){
        var row = document.createElement("div"); row.className = "mv-row";
        var meta = document.createElement("div"); meta.style.flex = "1"; meta.textContent = al.title;
        var sm = document.createElement("small"); sm.textContent = "発売日 " + (al.date || ""); meta.appendChild(sm);
        row.appendChild(meta); box.appendChild(row);
      });
      if(!box.children.length) box.textContent = "アルバム情報が取得できませんでした。";
      return;
    }
    var tourData = {
      "BTS": [
        ["2026-12-19・20・22", "シンガポール・ナショナル・スタジアム"],
        ["2026-12-26・27・29", "ジャカルタ・ゲロラ・ブン・カルノ主競技場"],
        ["2027-02-12・13", "メルボルン・マーベル・スタジアム"],
        ["2027-02-20・21", "シドニー・アコー・スタジアム"],
        ["2027-03-04・06・07", "香港・カイタック・スタジアム"],
        ["2027-03-13・14", "ブラカン・フィリピン・スポーツ・スタジアム"]
      ]
    };
    var dates = tourData[a.name];
    if(dates){
      var title = document.createElement("div"); title.className = "oshi-sec-title";
      title.textContent = "次のツアー日程";
      box.appendChild(title);
      dates.forEach(function(d){
        var row = document.createElement("div"); row.className = "mv-row";
        var meta = document.createElement("div"); meta.style.flex = "1"; meta.textContent = d[1];
        var sm = document.createElement("small"); sm.textContent = d[0]; meta.appendChild(sm);
        row.appendChild(meta); box.appendChild(row);
      });
    } else {
      var msg = document.createElement("div");
      msg.textContent = "登録済みのツアー日程はまだありません。公式情報を確認してね。";
      box.appendChild(msg);
    }
    var link = document.createElement("button"); link.type = "button"; link.className = "mv-row";
    link.textContent = a.name + " 公式ツアー・チケット情報を検索";
    link.addEventListener("click", function(){
      window.open("https://www.google.com/search?q=" + encodeURIComponent(a.name + " ツアー 日程 公式"), "_blank");
    });
    box.appendChild(link);
  }
  $("schedLiveBtn").addEventListener("click", function(){ var a = currentOshi(); if(a) renderSchedule(a, "live"); });
  $("schedAlbumBtn").addEventListener("click", function(){ var a = currentOshi(); if(a) renderSchedule(a, "album"); });
  function renderPoll(a, choices){
    var box = $("oshiPoll"); box.innerHTML = "";
    if(!choices.length){ box.textContent = "曲情報が取得できませんでした。"; return; }
    var votedKey = "krt_poll_" + a.id;
    function draw(votes){
      box.innerHTML = "";
      var total = 0;
      choices.forEach(function(c){ total += votes[c] || 0; });
      choices.forEach(function(c){
        var pct = total ? Math.round((votes[c] || 0) / total * 100) : 0;
        var row = document.createElement("button"); row.type = "button"; row.className = "mv-row";
        var meta = document.createElement("div"); meta.style.flex = "1";
        meta.textContent = c + (storeGet(votedKey) ? "　" + pct + "%" : "");
        row.appendChild(meta);
        row.addEventListener("click", function(){
          if(storeGet(votedKey)) return;
          storeSet(votedKey, c);
          fetch("/api/poll?artist=" + encodeURIComponent(String(a.id)), {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ choice: c })
          }).then(function(res){ return res.ok ? res.json() : null; })
            .then(function(d){ draw(d && d.votes ? d.votes : votes); })
            .catch(function(){ draw(votes); });
        });
        box.appendChild(row);
      });
      var note = document.createElement("div"); note.className = "note";
      note.textContent = storeGet(votedKey) ? "投票済み・" + total + "票" : "タップで投票できます";
      box.appendChild(note);
      renderCustomPolls(a, box);
    }
    fetch("/api/poll?artist=" + encodeURIComponent(String(a.id)), { headers: { "Accept": "application/json" } })
      .then(function(res){ return res.ok ? res.json() : null; })
      .then(function(d){ draw(d && d.votes ? d.votes : {}); })
      .catch(function(){ draw({}); });
  }

  function renderCustomPolls(a, box){
    fetch("/api/poll?artist=" + encodeURIComponent(String(a.id)), { headers: { "Accept": "application/json" } })
      .then(function(res){ return res.ok ? res.json() : null; })
      .then(function(d){
        var customs = d && d.custom ? d.custom : [];
        customs.forEach(function(cp){
          var title = document.createElement("div"); title.className = "oshi-sec-title";
          title.textContent = cp.question;
          box.appendChild(title);
          var total = 0;
          cp.choices.forEach(function(c){ total += cp.votes[c] || 0; });
          var votedKey = "krt_poll_custom_" + cp.id;
          cp.choices.forEach(function(c){
            var pct = total ? Math.round((cp.votes[c] || 0) / total * 100) : 0;
            var row = document.createElement("button"); row.type = "button"; row.className = "mv-row";
            row.textContent = c + (storeGet(votedKey) ? "　" + pct + "%" : "");
            row.addEventListener("click", function(){
              if(storeGet(votedKey)) return;
              storeSet(votedKey, c);
              fetch("/api/poll?artist=" + encodeURIComponent(String(a.id)), {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ customId: cp.id, choice: c })
              }).then(function(){ renderOshi(); }).catch(function(){});
            });
            box.appendChild(row);
          });
        });
        var title2 = document.createElement("div"); title2.className = "oshi-sec-title";
        title2.textContent = "アンケートを作る";
        box.appendChild(title2);
        var qInput = document.createElement("input");
        qInput.type = "text"; qInput.maxLength = 60; qInput.placeholder = "質問（例：一番好きなMVは？）";
        box.appendChild(qInput);
        var cInputs = [];
        for(var i=0;i<3;i++){
          var ci = document.createElement("input");
          ci.type = "text"; ci.maxLength = 40; ci.placeholder = "選択肢" + (i+1) + (i===2 ? "（任意）" : "");
          ci.style.marginTop = "8px";
          box.appendChild(ci); cInputs.push(ci);
        }
        var createBtn = document.createElement("button");
        createBtn.type = "button"; createBtn.className = "btn"; createBtn.style.marginTop = "12px";
        createBtn.textContent = "アンケートを作成";
        createBtn.addEventListener("click", function(){
          var q = qInput.value.trim();
          var choices = cInputs.map(function(x){ return x.value.trim(); }).filter(Boolean);
          if(!q || choices.length < 2) return;
          fetch("/api/poll?artist=" + encodeURIComponent(String(a.id)), {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ create: { question: q, choices: choices } })
          }).then(function(){ renderOshi(); }).catch(function(){});
        });
        box.appendChild(createBtn);
      }).catch(function(){});
  }
  function searchArtist(){
    var q = $("artistQuery").value.trim(); if(!q) return;
    var box = $("artistResults"); box.innerHTML = "検索中…";
    fetch("/api/artistsearch?q=" + encodeURIComponent(q), { headers: { "Accept": "application/json" } })
      .then(function(res){ return res.ok ? res.json() : fetch("/api/artistsearch?q=" + encodeURIComponent(q)).then(function(r2){ return r2.ok ? r2.json() : null; }); })
      .then(function(data){
        box.innerHTML = "";
        var results = data && data.results ? data.results : [];
        if(!results.length){ box.textContent = "見つかりませんでした。英語名でも試してみてね。"; return; }
        results.forEach(function(r){
          var btn = document.createElement("button"); btn.type = "button"; btn.className = "artist-result";
          var img = document.createElement("img"); img.src = r.picture || ""; img.alt = "";
          btn.appendChild(img); btn.appendChild(document.createTextNode(r.name));
          btn.addEventListener("click", function(){
            var exists = oshiList.some(function(x){ return String(x.id)===String(r.id); });
            if(!exists) oshiList.push({ id:r.id, name:r.name, picture:r.picture });
            if(!oshiMainId) oshiMainId = String(r.id);
            oshiCurrentId = String(r.id);
            saveOshi(); box.innerHTML = ""; $("artistQuery").value = "";
            renderOshi();
          });
          box.appendChild(btn);
        });
      }).catch(function(){ box.textContent = "検索できませんでした。"; });
  }
  $("artistSearchBtn").addEventListener("click", searchArtist);
  $("artistQuery").addEventListener("keydown", function(e){ if(e.key === "Enter") searchArtist(); });
  $("oshiMainBtn").addEventListener("click", function(){
    var a = currentOshi(); if(!a) return;
    oshiMainId = String(a.id); saveOshi(); renderOshi();
  });
  $("oshiRemoveBtn").addEventListener("click", function(){
    var a = currentOshi(); if(!a) return;
    oshiList = oshiList.filter(function(x){ return String(x.id)!==String(a.id); });
    if(String(oshiMainId)===String(a.id)) oshiMainId = oshiList[0] ? String(oshiList[0].id) : "";
    oshiCurrentId = oshiMainId;
    saveOshi(); renderOshi();
  });
  $("oshiMatchBtn").addEventListener("click", function(){
    var a = currentOshi(); if(!a) return;
    $("oshi").value = a.name;
    storeSet("krt_oshi", a.name);
    $("sameOshi").checked = true;
    storeSet("krt_same_oshi", "1");
    showHomeTab(false);
    window.scrollTo(0,0);
  });
  function showHomeTab(oshi){
    $("tabChat").classList.toggle("on", !oshi);
    $("tabOshi").classList.toggle("on", oshi);
    $("oshiScreen").classList.toggle("hidden", !oshi);
    if(oshi){
      $("entryScreen").classList.add("hidden");
      renderOshi();
    } else if(state === "entry"){
      $("entryScreen").classList.remove("hidden");
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-oshi-menu]"), function(btn){
    btn.addEventListener("click", function(){
      var key = btn.getAttribute("data-oshi-menu");
      ["tracks","albums","mvs","schedule","links","poll"].forEach(function(k){
        var sec = $("oshiSec" + k.charAt(0).toUpperCase() + k.slice(1));
        if(k === key) sec.classList.toggle("hidden");
        else sec.classList.add("hidden");
      });
    });
  });
  $("tabChat").addEventListener("click", function(){ showHomeTab(false); });
  $("tabOshi").addEventListener("click", function(){ showHomeTab(true); });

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
      var introBtn = makePlayBtn("前半", track, 0);
      var sabiBtn = makePlayBtn("後半", track, 15);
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
      if(state === "chatting") btns.appendChild(sendBtn);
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
  $("waitingMusicBtn").addEventListener("click", function(){
    $("musicModal").classList.remove("hidden");
    $("musicQuery").focus();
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
    if(document.hidden) return;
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
