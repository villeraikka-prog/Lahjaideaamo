(() => {
  "use strict";

  const config = window.DEMO_GAME_CONFIG;
  const gameId = document.documentElement.dataset.demoGameId;
  const game = config?.games?.[gameId];
  const playButton = document.querySelector("[data-play-demo]");
  const centeredPlayButton = document.querySelector("[data-play-demo-center]");
  const fullscreenButton = document.querySelector("[data-fullscreen]");
  const stage = document.querySelector("[data-game-stage]");
  const status = document.querySelector("[data-game-status]");
  const playGuide = document.querySelector("[data-play-guide]");
  const playerPanel = document.querySelector("[data-demo-player]");
  if (!playButton || !fullscreenButton || !stage || !status) return;

  if (!game || !config.embedToken) {
    status.dataset.state = "error";
    status.textContent = "Pelin demoa ei voitu valmistella.";
    playButton.disabled = true;
    if (centeredPlayButton) centeredPlayButton.disabled = true;
    return;
  }

  let frame;
  let loadTimer;

  const startDemo = () => {
    if (playButton.disabled) return;
    window.clearTimeout(loadTimer);
    status.dataset.state = "loading";
    status.textContent = `Ladataan ${game.name} -demopeliä…`;
    playButton.disabled = true;
    if (playerPanel) playerPanel.dataset.started = "true";
    if (playGuide) playGuide.hidden = true;

    if (!frame) {
      frame = document.createElement("iframe");
      frame.className = "demo-game-frame";
      frame.title = `${game.name} – ${game.provider}, SlotsReach-demopeli`;
      frame.setAttribute("allowfullscreen", "");
      frame.setAttribute("allow", "fullscreen; autoplay");
      frame.setAttribute("referrerpolicy", "no-referrer");
      frame.addEventListener("load", () => {
        window.clearTimeout(loadTimer);
        status.dataset.state = "loaded";
        status.textContent = "Peliupotus latautui. Pelin käynnistyminen voi vielä kestää hetken.";
        playButton.disabled = false;
        playButton.textContent = "Lataa demo uudelleen";
      });
      frame.addEventListener("error", () => {
        window.clearTimeout(loadTimer);
        status.dataset.state = "error";
        status.textContent = "Pelin upotusta ei voitu ladata. Yritä myöhemmin uudelleen.";
        playButton.disabled = false;
      });
      stage.replaceChildren(frame);
      fullscreenButton.disabled = false;
    }

    frame.src = `${config.embedBaseUrl}/${encodeURIComponent(game.slug)}?token=${encodeURIComponent(config.embedToken)}`;
    loadTimer = window.setTimeout(() => {
      status.dataset.state = "error";
      status.textContent = "Peli ei vastannut määräajassa. Upotus ei välttämättä ole käytettävissä.";
      playButton.disabled = false;
    }, 45000);
  };

  playButton.addEventListener("click", startDemo);
  centeredPlayButton?.addEventListener("click", startDemo);

  fullscreenButton.addEventListener("click", async () => {
    if (!frame) return;
    try {
      await frame.requestFullscreen();
    } catch {
      status.dataset.state = "error";
      status.textContent = "Koko näytön tilaa ei voitu avata tässä selaimessa.";
    }
  });
})();
