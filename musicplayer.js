(function () {

  /* =====================================================
     1) TVOJA LISTA PJESAMA – ovdje samo mijenjaš nazive
        i putanje do mp3 fajlova (7 komada)
  ===================================================== */
  const playlist = [
    { title: "Klasika (originalna)",                 src: "muzika.mp3" },
    { title: "Dino Merlin - Godinama",               src: "muzika1.mp3" },
    { title: "Parni Valjak - Sve još miriše na nju", src: "muzika2.mp3" },
    { title: "Halid Bešlić - Ljiljani",              src: "muzika3.mp3" },
    { title: "Tanja Savić - Zlatnik",                src: "muzika4.mp3" },
    { title: "Magazin - Oko moje sanjivo",           src: "muzika5.mp3" },
	{ title: "Magazin - Minus i plus",           	 src: "muzika6.mp3" },
    { title: "Mina Kostić - Ljubav",                 src: "muzika7.mp3" }
  ];

  /* ===================================================== */

  const audio     = document.getElementById("backgroundMusic");
  if (!audio) return;

  const box       = document.querySelector(".control-glass");
  const musicBox  = document.getElementById("musicControls");
  const toggleBtn = document.getElementById("musicToggle");

  let index = 0;
  let errorCount = 0;

  // pjesme idu jedna za drugom, ne ponavljaju se u krug
  audio.loop = false;
  audio.removeAttribute("loop");

  /* ---------- CSS ---------- */
  const style = document.createElement("style");
  style.textContent = `
    /* desktop */
    .mp-box{
      display:flex;
      align-items:center;
      gap:6px;
    }
    .mp-title{
      max-width:150px;
      overflow:hidden;
      text-overflow:ellipsis;
      white-space:nowrap;
      font-size:12px;
      color:rgba(255,255,255,.8);
      letter-spacing:.03em;
    }

    /* mobitel (ispod 1024px, tamo gdje je gornji panel skriven) */
    .mp-mobile{
      display:none;
      position:fixed;
      left:12px;
      bottom:calc(12px + env(safe-area-inset-bottom, 0px));
      z-index:45;
      align-items:flex-end;
      gap:8px;
    }
    @media (max-width:1023px){
      .mp-mobile{ display:flex; }
    }
    .mp-m-btn{
      width:42px;
      height:42px;
      flex-shrink:0;
      border-radius:50%;
      border:1px solid rgba(246,221,140,.5);
      background:rgba(5,8,22,.88);
      color:#fff;
      font-size:18px;
      display:flex;
      align-items:center;
      justify-content:center;
      box-shadow:0 4px 18px rgba(0,0,0,.45);
      -webkit-tap-highlight-color:transparent;
      cursor:pointer;
    }
    .mp-m-panel{
      display:none;
      flex-direction:column;
      align-items:center;
      gap:6px;
      padding:8px 10px;
      border-radius:20px;
      background:rgba(5,8,22,.88);
      border:1px solid rgba(246,221,140,.4);
      box-shadow:0 4px 18px rgba(0,0,0,.45);
    }
    .mp-mobile.open .mp-m-panel{ display:flex; }
    .mp-m-row{ display:flex; gap:6px; }
    .mp-m-row .mp-m-btn{ box-shadow:none; }
    .mp-m-title{
      max-width:150px;
      overflow:hidden;
      text-overflow:ellipsis;
      white-space:nowrap;
      font-size:11px;
      color:rgba(255,255,255,.85);
    }
  `;
  document.head.appendChild(style);

  /* ---------- DESKTOP (gornji panel) ---------- */
  if (box && musicBox) {
    const player = document.createElement("div");
    player.className = "mp-box";
    player.innerHTML = `
      <button class="control-btn mp-prev" title="Prethodna pjesma">⏮</button>
      <button class="control-btn mp-play" title="Pauza / Play">⏸</button>
      <button class="control-btn mp-next" title="Sljedeća pjesma">⏭</button>
      <span class="mp-title"></span>
    `;
    box.insertBefore(player, musicBox);
  }

  /* ---------- MOBITEL (plutajući plejer) ---------- */
  const mobile = document.createElement("div");
  mobile.className = "mp-mobile";
  mobile.innerHTML = `
    <button class="mp-m-btn mp-fab" title="Muzika">🎵</button>
    <div class="mp-m-panel">
      <span class="mp-m-title"></span>
      <div class="mp-m-row">
        <button class="mp-m-btn mp-prev" title="Prethodna">⏮</button>
        <button class="mp-m-btn mp-play" title="Pauza / Play">⏸</button>
        <button class="mp-m-btn mp-next" title="Sljedeća">⏭</button>
      </div>
    </div>
  `;
  document.body.appendChild(mobile);

  const fab = mobile.querySelector(".mp-fab");
  fab.addEventListener("click", function () {
    mobile.classList.toggle("open");
    fab.textContent = mobile.classList.contains("open") ? "✕" : "🎵";
  });

  /* ---------- zajednička logika ---------- */
  function all(sel) {
    return document.querySelectorAll(sel);
  }

  function updateTitle() {
    const t = (index + 1) + "/" + playlist.length + " · " + playlist[index].title;
    all(".mp-title, .mp-m-title").forEach(function (el) {
      el.textContent = t;
    });
  }

  function updatePlayIcon() {
    all(".mp-play").forEach(function (b) {
      b.textContent = audio.paused ? "▶️" : "⏸";
    });
    if (toggleBtn) toggleBtn.textContent = audio.paused ? "🔇" : "🔊";
  }

  function loadTrack(i, autoplay) {
    index = (i + playlist.length) % playlist.length;
    audio.src = playlist[index].src;
    updateTitle();
    if (autoplay) {
      audio.play().catch(function () {});
    }
  }

  all(".mp-next").forEach(function (b) {
    b.addEventListener("click", function () { loadTrack(index + 1, true); });
  });

  all(".mp-prev").forEach(function (b) {
    b.addEventListener("click", function () { loadTrack(index - 1, true); });
  });

  all(".mp-play").forEach(function (b) {
    b.addEventListener("click", function () {
      if (audio.paused) {
        audio.play().catch(function () {});
      } else {
        audio.pause();
      }
    });
  });

  // kad pjesma završi, ide sljedeća
  audio.addEventListener("ended", function () {
    loadTrack(index + 1, true);
  });

  // ako fajl ne postoji, preskoči (najviše jedan krug)
  audio.addEventListener("error", function () {
    console.warn("Ne mogu učitati:", playlist[index].src);
    errorCount++;
    if (errorCount < playlist.length) {
      loadTrack(index + 1, true);
    }
  });

  audio.addEventListener("playing", function () { errorCount = 0; });
  audio.addEventListener("play",    updatePlayIcon);
  audio.addEventListener("pause",   updatePlayIcon);

  // prva pjesma je već učitana iz <audio>, samo prikaži naziv i ikonu
  updateTitle();
  updatePlayIcon();

})();