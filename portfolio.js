(() => {
  "use strict";
  const root = document.documentElement;
  const $ = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  root.classList.add("js");

  // Keep the site navigable without JavaScript as well.
  const menu = $("#menu");
  const nav = $("#nav");
  menu.hidden = false;
  function showMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
  }
  menu.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    showMenu(open);
    if (open) nav.querySelector("a").focus({preventScroll:true});
  });
  document.addEventListener("click", e => {
    if (!menu.contains(e.target)) showMenu(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      showMenu(false);
      menu.focus();
    }
  });
  document.addEventListener("focusin", e => {
    if (!menu.contains(e.target) && !nav.contains(e.target)) showMenu(false);
  });
  matchMedia("(min-width:861px)").addEventListener("change", () => showMenu(false));

  const viewer = $("dialog");
  if (viewer && viewer.showModal) {
    all(".shot").forEach(link => link.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      viewer.querySelector("img").src = link.href;
      viewer.querySelector("img").alt = link.querySelector("img").alt;
      viewer.showModal();
    }));
    viewer.addEventListener("click", e => {
      if (e.target === viewer || e.target.tagName === "IMG") viewer.close();
    });
  }

  try {
    if (localStorage.getItem("scene") === "night") root.setAttribute("data-night", "");
  } catch {}
  if (!$(".hero")) return;

  // Filters show all matching projects, including items in the archive.
  const groups = all("[data-group]");
  const projects = all("[data-type]");
  const archive = $("#archive");
  const more = $(".more");
  let expanded = false;
  function filter(group) {
    const showAll = group === "all";
    for (const button of groups) button.setAttribute("aria-pressed", String(group === button.dataset.group));
    for (const item of projects) item.hidden = !showAll && item.dataset.type !== group;
    more.hidden = !showAll;
    more.setAttribute("aria-expanded", String(expanded));
    archive.hidden = showAll && !expanded;
    $(".cards").hidden = !$(".card:not([hidden])");
  }
  for (const button of groups) button.addEventListener("click", () => filter(button.dataset.group));
  more.addEventListener("click", () => {
    expanded = !expanded;
    filter("all");
    if (expanded) {
      archive.querySelector("a").focus({ preventScroll:true });
      archive.scrollIntoView({block:"start"});
    } else {
      more.scrollIntoView({block:"center"});
    }
  });
  filter("all");
  $(".filters").hidden = false;

  const cat = $(".cat");
  const scene = $(".scene");
  const controls = $(".controls");
  const music = $("#music");
  const theme = $("#theme");
  cat.hidden = controls.hidden = false;
  function state(button, on) {
    button.setAttribute("aria-pressed", String(on));
    const label = on ? button.dataset.on : button.dataset.off;
    button.title = label;
    button.setAttribute("aria-label", label);
  }
  document.addEventListener("portfolio:language", () => {
    for (const button of [music, theme]) state(button, button.getAttribute("aria-pressed") === "true");
  });
  function changeTheme(night) {
    if (night) {
      const layer = $(".night");
      if (!layer.querySelector("img")) {
        const image = new Image();
        image.alt = "";
        image.addEventListener("load", () => layer.classList.add("ready"), { once:true });
        layer.append(image);
        image.src = "/assets/night.webp";
      }
      for (const cover of all("[data-dark]")) {
        const image = new Image();
        image.className = "after-dark";
        image.loading = "lazy";
        image.alt = "";
        image.src = cover.dataset.dark;
        cover.append(image);
        cover.removeAttribute("data-dark");
      }
    }
    root.toggleAttribute("data-night", night);
    state(theme, night);
    document.dispatchEvent(new Event("portfolio:scene"));
  }
  changeTheme(root.hasAttribute("data-night"));
  theme.addEventListener("click", () => {
    const night = !root.hasAttribute("data-night");
    changeTheme(night);
    try { localStorage.setItem("scene", night ? "night" : "dusk"); } catch {}
  });
  cat.addEventListener("click", () => {
    const love = document.createElement("i");
    love.className = "heart";
    love.style.left = 38 + Math.random() * 30 + "%";
    cat.append(love);
    setTimeout(() => love.remove(), 1250);
  });
  const stars = $(".stars");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (let i=0; i<22; i++) {
      const spark = document.createElement("i");
      spark.style.left = 36 + Math.random()*61 + "%";
      spark.style.top = 16 + Math.random()*68 + "%";
      spark.style.animationDelay = -Math.random()*9 + "s";
      spark.style.animationDuration = 5 + Math.random()*6 + "s";
      stars.append(spark);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => { stars.hidden = !entry.isIntersecting; }).observe(scene);
    }
  }

  // An original, quiet loop. Schedule against the audio clock to avoid timer drift.
  let score;
  music.addEventListener("click", async () => {
    music.disabled = true;
    try {
      score ??= makeScore();
      if (music.getAttribute("aria-pressed") === "true") {
        await score.stop();
        state(music, false);
      } else {
        await score.play();
        state(music, true);
      }
    } catch {
      $(".audio-error").hidden = false;
      setTimeout(() => { $(".audio-error").hidden = true; }, 3500);
    } finally { music.disabled = false; }
  });
  window.addEventListener("pagehide", () => {
    if (score && music.getAttribute("aria-pressed") === "true") score.stop();
    state(music, false);
  });

  function makeScore() {
    const audio = new AudioContext();
    const master = audio.createGain();
    master.gain.value = 0;
    master.connect(audio.destination);
    const delay = audio.createDelay();
    delay.delayTime.value = .56;
    const echo = audio.createGain();
    echo.gain.value = .21;
    delay.connect(echo);
    echo.connect(delay);
    echo.connect(master);
    const chords = [
      [38,53,57,60,64], [34,53,57,60,62], [41,52,55,57,60], [36,52,55,60,62],
      [38,53,57,60,65], [34,50,53,57,60], [43,53,57,58,62], [36,52,55,58,62]
    ];
    const melody = [
      [69,0,72,0,0,76,0,72], [0,0,69,0,65,0,0,0],
      [67,0,69,0,72,0,0,76], [0,74,0,0,67,0,0,0],
      [0,69,0,72,77,0,76,0], [74,0,0,69,0,0,65,0],
      [67,0,70,0,74,0,0,77], [0,76,0,72,0,67,0,0]
    ];
    function note(pitch, time, length, volume, type="sine") {
      const oscillator = audio.createOscillator();
      const amp = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.value = 440 * 2 ** ((pitch-69) / 12);
      amp.gain.setValueAtTime(0, time);
      amp.gain.linearRampToValueAtTime(volume, time + .035);
      amp.gain.exponentialRampToValueAtTime(.0001, time + length);
      oscillator.connect(amp);
      amp.connect(master);
      if (pitch > 64) amp.connect(delay);
      oscillator.start(time);
      oscillator.stop(time + length + .04);
    }
    let timer, step=0, next=0;
    function schedule() {
      if (next < audio.currentTime) next = audio.currentTime + .03;
      while (next < audio.currentTime + .28) {
        const bar = Math.floor(step / 8) % chords.length;
        const beat = step % 8;
        const [bass, ...keys] = chords[bar];
        if (beat%2===0) {
          const at = performance.now() + (next-audio.currentTime)*1000;
          document.dispatchEvent(new CustomEvent("portfolio:beat", {detail:at}));
        }
        if (!beat || beat === 5) note(bass, next, 2.75, beat ? .09 : .16);
        if (!beat) keys.forEach((key,i) => note(key, next+i*.035, 3.4, .078, "triangle"));
        const lead = melody[bar][beat];
        if (lead) {
          note(lead, next, 1.95, .09);
          note(lead+12, next, .38, .024);
        }
        next += beat % 2 ? .35 : .40;
        step++;
      }
    }
    return {
      async play() {
        await audio.resume();
        master.gain.setTargetAtTime(.42, audio.currentTime, .14);
        schedule();
        timer = setInterval(schedule, 90);
      },
      async stop() {
        clearInterval(timer);
        master.gain.setTargetAtTime(0, audio.currentTime, .025);
        await new Promise(resolve => setTimeout(resolve,125));
        await audio.suspend();
      }
    };
  }
})();
