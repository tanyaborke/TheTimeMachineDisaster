"use strict";

const PATHS = {
  music: "Assets/Audio/Music/main_theme.mp3",
  sfx: {
    click: "Assets/Audio/sfx/sfx_button_click.wav",
    correct: "Assets/Audio/sfx/sfx_correct.wav",
    wrong: "Assets/Audio/sfx/sfx_wrong.wav",
    doorOpen: "Assets/Audio/sfx/sfx_door_open.wav",
    doorLocked: "Assets/Audio/sfx/sfx_door_locked.wav",
    crystalCollect: "Assets/Audio/sfx/sfx_crystal_collect.wav",
    crystalFly: "Assets/Audio/sfx/sfx_crystal_fly.wav",
    crystalInsert: "Assets/Audio/sfx/sfx_crystal_insert.wav",
    levelComplete: "Assets/Audio/sfx/sfx_level_complete.wav",
    machineStart: "Assets/Audio/sfx/sfx_machine_start.wav",
    machineShaking: "Assets/Audio/sfx/sfx_machine_shaking.wav",
    magicExplosion: "Assets/Audio/sfx/sfx_magic_explosion.wav",
    portalOpen: "Assets/Audio/sfx/sfx_portal_open.wav",
    typing: "Assets/Audio/sfx/sfx_typing.wav"
  }
};

const gameState = {
  currentScene: "START",
  dinosaurCompleted: false,
  castleCompleted: false,
  futureCompleted: false,
  greenCrystal: false,
  blueCrystal: false,
  redCrystal: false,
  soundEnabled: true
};

const scene = document.querySelector("#scene");
const liveRegion = document.querySelector("#live-region");
const game = document.querySelector("#game");
const fullscreenButton = document.querySelector("#fullscreen-button");
const vocabulary = {
  categories: window.VOCABULARY,
  castle_image_subset: window.CASTLE_VOCABULARY
};
let sceneCleanup = () => {};
let modalCleanup = () => {};

class AudioManager {
  constructor() {
    this.music = new Audio(PATHS.music);
    this.music.loop = true;
    this.music.volume = 0.22;
    this.started = false;
    this.activeEffects = new Set();
  }

  async startMusic() {
    this.started = true;
    if (!gameState.soundEnabled) return;
    try { await this.music.play(); } catch (error) { console.info("Music awaits a user gesture.", error); }
  }

  play(key, volume = 0.7) {
    if (!gameState.soundEnabled || !PATHS.sfx[key]) return null;
    const audio = new Audio(PATHS.sfx[key]);
    audio.volume = volume;
    this.activeEffects.add(audio);
    const forget = () => this.activeEffects.delete(audio);
    audio.addEventListener("ended", forget, { once: true });
    audio.play().catch(forget);
    return audio;
  }

  toggle() {
    gameState.soundEnabled = !gameState.soundEnabled;
    if (gameState.soundEnabled) {
      if (this.started) this.startMusic();
    } else {
      this.music.pause();
      this.activeEffects.forEach(audio => { audio.pause(); audio.currentTime = 0; });
      this.activeEffects.clear();
    }
    document.querySelectorAll("[data-sound]").forEach(updateSoundButton);
    announce(gameState.soundEnabled ? "Sound on" : "Sound off");
  }
}

const audio = new AudioManager();

function updateFullscreenButton() {
  const isFullscreen = document.fullscreenElement === game;
  fullscreenButton.textContent = isFullscreen ? "EXIT FULLSCREEN" : "FULLSCREEN";
  fullscreenButton.setAttribute("aria-label", isFullscreen ? "Exit fullscreen" : "Enter fullscreen");
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (game.requestFullscreen) await game.requestFullscreen();
    else announce("Fullscreen is not available in this browser.");
  } catch (error) {
    console.info("Fullscreen request was blocked.", error);
    announce("Fullscreen could not be opened.");
  }
}

fullscreenButton.addEventListener("click", () => {
  audio.play("click", 0.45);
  toggleFullscreen();
});
document.addEventListener("fullscreenchange", updateFullscreenButton);
updateFullscreenButton();

function updateSoundButton(button) {
  button.textContent = gameState.soundEnabled ? "🔊 SOUND" : "🔇 SOUND";
  button.setAttribute("aria-pressed", String(gameState.soundEnabled));
}

function announce(message) {
  liveRegion.textContent = "";
  requestAnimationFrame(() => { liveRegion.textContent = message; });
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function titleCase(value) { return value.charAt(0).toUpperCase() + value.slice(1); }

function setScene(className, html) {
  modalCleanup();
  modalCleanup = () => {};
  sceneCleanup();
  sceneCleanup = () => {};
  scene.className = `scene ${className}`;
  scene.innerHTML = html;
  window.setTimeout(() => scene.focus?.(), 0);
}

function bindButton(selector, handler, { withClick = true } = {}) {
  const button = document.querySelector(selector);
  if (!button) return null;
  button.addEventListener("click", event => {
    if (withClick) audio.play("click", 0.45);
    handler(event);
  });
  return button;
}

function controls({ help = "" } = {}) {
  return `
    <nav class="top-controls" aria-label="Game controls">
      <button class="icon-btn" data-home aria-label="Go home">⌂ HOME</button>
      <button class="icon-btn" data-sound aria-label="Toggle sound" aria-pressed="${gameState.soundEnabled}">${gameState.soundEnabled ? "🔊 SOUND" : "🔇 SOUND"}</button>
    </nav>
    ${help ? `<button class="icon-btn help-control" data-help aria-label="How to play">? HELP</button>` : ""}`;
}

function bindControls(helpText = "", pauseHandler = null) {
  bindButton("[data-home]", () => renderStart());
  bindButton("[data-sound]", () => audio.toggle(), { withClick: false });
  if (helpText) bindButton("[data-help]", () => showModal({ title: "HOW TO PLAY", text: helpText, closeLabel: "GOT IT!", onPause: pauseHandler }));
}

function showModal({ title, text = "", image = "", closeLabel = "CLOSE", canEscape = true, onClose = null, onPause = null, buttons = [] }) {
  const previousFocus = document.activeElement;
  if (onPause) onPause(true);
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = `
    <section class="panel modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <h2 id="modal-title">${title}</h2>
      ${image ? `<img class="reward-image" src="${image}" alt="Time Crystal reward">` : ""}
      ${text ? `<p>${text}</p>` : ""}
      <div class="modal-actions"></div>
    </section>`;
  const actions = overlay.querySelector(".modal-actions");
  const actualButtons = buttons.length ? buttons : [{ label: closeLabel, action: "close" }];
  actualButtons.forEach(({ label, action, className = "" }) => {
    const button = document.createElement("button");
    button.className = `btn ${className}`;
    button.textContent = label;
    button.dataset.action = action;
    actions.append(button);
  });
  scene.append(overlay);

  const close = (result = "close") => {
    overlay.remove();
    document.removeEventListener("keydown", onKeyDown);
    if (onPause) onPause(false);
    if (onClose) onClose(result);
    else previousFocus?.focus?.();
    modalCleanup = () => {};
  };
  const onKeyDown = event => {
    if (event.key === "Escape" && canEscape) close();
    if (event.key === "Tab") {
      const focusables = [...overlay.querySelectorAll("button")];
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  };
  overlay.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    audio.play("click", 0.45);
    close(button.dataset.action);
  });
  document.addEventListener("keydown", onKeyDown);
  overlay.querySelector("button")?.focus();
  modalCleanup = () => { document.removeEventListener("keydown", onKeyDown); overlay.remove(); };
  return close;
}

function flash(kind) {
  scene.classList.remove("flash-good", "flash-bad");
  void scene.offsetWidth;
  scene.classList.add(kind === "good" ? "flash-good" : "flash-bad");
}

function renderStart() {
  gameState.currentScene = "START";
  setScene("bg-main", `
    <button class="hotspot start-hotspot" data-start aria-label="Start game"></button>
    <button class="hotspot start-sound-hotspot" data-sound aria-label="Toggle sound" aria-pressed="${gameState.soundEnabled}"></button>`);
  bindButton("[data-start]", () => { audio.startMusic(); renderStory(); });
  bindButton("[data-sound]", () => { audio.started = true; audio.toggle(); }, { withClick: false });
}

function renderStory() {
  gameState.currentScene = "STORY";
  setScene("bg-lab", `
    <section class="panel story-panel story-panel-ru">
      <h1>ОЙ-ОЙ! МАШИНА ВРЕМЕНИ СЛОМАЛАСЬ!</h1>
      <p>Три Кристалла Времени разлетелись<br>по разным эпохам.</p>
      <p>Помоги Юной Волшебнице<br>и её Умному Ассистенту найти их!</p>
      <p>Тебе предстоит отправиться<br>в три разных мира,<br>пройти испытания<br>и собрать все 3 Кристалла Времени.</p>
      <p>Когда все кристаллы будут собраны,<br>мы сможем починить Машину Времени!</p>
      <button class="btn" data-next>NEXT</button>
    </section>`);
  bindButton("[data-next]", renderLab);
}

function renderLab() {
  if (gameState.futureCompleted) { renderFinal(); return; }
  gameState.currentScene = "LAB";
  const stage = gameState.castleCompleted ? 2 : gameState.dinosaurCompleted ? 1 : 0;
  setScene(`bg-era-${stage}`, `
    ${controls()}
    <button class="hotspot portal portal-dino" data-era="dinosaur" aria-label="Enter Dinosaur Age"></button>
    <button class="hotspot portal portal-castle ${gameState.dinosaurCompleted ? "" : "locked"}" data-era="castle" aria-label="${gameState.dinosaurCompleted ? "Enter Medieval Castle" : "Medieval Castle locked"}"></button>
    <button class="hotspot portal portal-future ${gameState.castleCompleted ? "" : "locked"}" data-era="future" aria-label="${gameState.castleCompleted ? "Enter Future City" : "Future City locked"}"></button>
    <div class="panel portal-message" role="status">Complete the previous world first!</div>`);
  bindControls();
  document.querySelectorAll("[data-era]").forEach(portal => portal.addEventListener("click", () => {
    const era = portal.dataset.era;
    const unlocked = era === "dinosaur" || (era === "castle" && gameState.dinosaurCompleted) || (era === "future" && gameState.castleCompleted);
    if (!unlocked) {
      audio.play("doorLocked");
      const message = document.querySelector(".portal-message");
      message.classList.add("show");
      window.setTimeout(() => message.classList.remove("show"), 1400);
      return;
    }
    audio.play("portalOpen");
    if (era === "dinosaur") renderDinosaur();
    if (era === "castle") renderCastle();
    if (era === "future") renderFuture();
  }));
}

function renderFinal() {
  gameState.currentScene = "FINAL";
  const sparkles = Array.from({ length: 14 }, (_, index) => `<span class="final-sparkle sparkle-${index + 1}"></span>`).join("");
  setScene("bg-lab-final", `
    <div class="machine-live-layer" aria-hidden="true"></div>
    <div class="final-machine-effects" aria-hidden="true">
      <span class="portal-energy"></span>
      <span class="inserted-crystal-glow crystal-glow-green"></span>
      <span class="inserted-crystal-glow crystal-glow-blue"></span>
      <span class="inserted-crystal-glow crystal-glow-red"></span>
      <span class="ambient-shimmer"></span>
      ${sparkles}
    </div>
    <section class="panel final-panel" data-success-banner>
      <h1>TIME MACHINE REPAIRED!</h1>
      <h2>YOU DID IT!</h2>
    </section>
    <button class="btn final-play-again" data-play-again>PLAY AGAIN</button>`);
  audio.play("machineShaking", 0.55);
  const timers = [
    window.setTimeout(() => audio.play("machineStart", 0.65), 650),
    window.setTimeout(() => audio.play("magicExplosion", 0.55), 1250),
    window.setTimeout(() => document.querySelector("[data-success-banner]")?.classList.add("banner-fade-out"), 4000),
    window.setTimeout(() => document.querySelector("[data-success-banner]")?.remove(), 4900)
  ];
  bindButton("[data-play-again]", () => {
    Object.assign(gameState, {
      currentScene: "START", dinosaurCompleted: false, castleCompleted: false, futureCompleted: false,
      greenCrystal: false, blueCrystal: false, redCrystal: false
    });
    renderStart();
  });
  sceneCleanup = () => timers.forEach(clearTimeout);
}

function renderDinosaur() {
  gameState.currentScene = "DINOSAUR";
  const categories = Object.keys(vocabulary.categories);
  const target = categories[Math.floor(Math.random() * categories.length)];
  const state = {
    target, lives: 3, correct: 0, running: true, paused: true, ended: false,
    witchX: 42, keys: new Set(), objects: [], lastTime: 0, spawnIn: 2200 + Math.random() * 800, raf: 0, targetDebt: 0
  };
  const categoryTranslations = {
    food: "ЕДА", animals: "ЖИВОТНЫЕ", colours: "ЦВЕТА", numbers: "ЧИСЛА",
    toys: "ИГРУШКИ", house: "ДОМ", actions: "ДЕЙСТВИЯ"
  };
  const targetEnglish = target.toUpperCase();
  const targetRussian = categoryTranslations[target];
  const dinosaurInstructions = `Лови только слова по теме:
      <span class="instruction-target-en">${targetEnglish}</span>
      <span class="instruction-target-ru">${targetRussian}</span>
      <span class="instruction-rules">Поймай 5 правильных слов!<br><br>
      У тебя 3 жизни.<br><br>
      Будь внимателен:<br>жизнь теряется только тогда,<br>когда ты ловишь неправильное слово.<br><br>
      Если не уверен — просто пропусти кристалл.<br><br>
      За пропущенные кристаллы<br>жизнь <strong>НЕ теряется!</strong></span>`;
  setScene("bg-dinosaur", `
    ${controls({ help: "yes" })}
    <div class="dinosaur-target-banner">ЛОВИ: <strong>${targetEnglish}</strong> — ${targetRussian}</div>
    <div class="hud dinosaur-hud"><span class="lives" data-lives>♥♥♥</span><span data-progress>0 / 5</span></div>
    <img class="witch" src="Assets/Images/dinosaur/witch_dinosaur.png" alt="The Witch">
    <div class="touch-controls" aria-label="Movement controls"><button class="touch-control" data-move="left" aria-label="Move left">◀</button><button class="touch-control" data-move="right" aria-label="Move right">▶</button></div>`);

  const witch = document.querySelector(".witch");
  const field = scene;
  const onKeyDown = event => {
    if (["ArrowLeft", "ArrowRight", "a", "A", "d", "D"].includes(event.key)) { event.preventDefault(); state.keys.add(event.key.toLowerCase()); }
  };
  const onKeyUp = event => state.keys.delete(event.key.toLowerCase());
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);
  document.querySelectorAll("[data-move]").forEach(button => {
    const key = button.dataset.move === "left" ? "arrowleft" : "arrowright";
    const down = event => { event.preventDefault(); state.keys.add(key); button.setPointerCapture?.(event.pointerId); };
    const up = () => state.keys.delete(key);
    button.addEventListener("pointerdown", down);
    button.addEventListener("pointerup", up);
    button.addEventListener("pointercancel", up);
  });
  const onVisibility = () => { state.paused = document.hidden; state.lastTime = performance.now(); };
  document.addEventListener("visibilitychange", onVisibility);
  bindControls(dinosaurInstructions, paused => { state.paused = paused; state.lastTime = performance.now(); });

  function spawnCrystal() {
    const mustTarget = state.targetDebt >= 3;
    const useTarget = mustTarget || Math.random() < 0.48;
    const category = useTarget ? target : shuffle(categories.filter(item => item !== target))[0];
    state.targetDebt = useTarget ? 0 : state.targetDebt + 1;
    const words = vocabulary.categories[category];
    const word = words[Math.floor(Math.random() * words.length)];
    const element = document.createElement("div");
    element.className = "crystal-word";
    if (word.length > 8 || word.includes(" ")) element.classList.add("long-word");
    element.textContent = word;
    element.setAttribute("aria-hidden", "true");
    field.append(element);
    const size = Math.max(120, Math.min(150, field.clientWidth * 0.09));
    const lanes = [3, 23, 43, 63, 81];
    const occupiedNearTop = new Set(state.objects
      .filter(item => !item.handled && item.y < field.clientHeight * 0.3)
      .map(item => item.lane));
    const availableLanes = lanes.map((_, index) => index).filter(index => !occupiedNearTop.has(index));
    const lane = (availableLanes.length ? availableLanes : lanes.map((_, index) => index))[Math.floor(Math.random() * (availableLanes.length || lanes.length))];
    const x = lanes[lane];
    element.style.left = `${x}%`;
    element.style.top = `${-size}px`;
    const fallDuration = 8 + Math.random() * 2;
    const speed = (field.clientHeight + size) / fallDuration;
    state.objects.push({ element, word, category, lane, xPercent: x, y: -size, speed, size, handled: false });
  }

  function updateHud() {
    document.querySelector("[data-lives]").textContent = "♥".repeat(state.lives) + "♡".repeat(3 - state.lives);
    document.querySelector("[data-progress]").textContent = `${state.correct} / 5`;
  }

  function resolveCatch(object) {
    object.handled = true;
    if (object.category === state.target) {
      state.correct += 1;
      object.element.classList.add("good-pop");
      audio.play("correct", 0.55);
      flash("good");
      announce(`Correct! ${object.word}`);
    } else {
      state.lives -= 1;
      object.element.classList.add("bad-pop");
      audio.play("wrong", 0.55);
      flash("bad");
      announce(`${object.word} is not ${target}`);
    }
    updateHud();
    window.setTimeout(() => object.element.remove(), 360);
    if (state.correct >= 5) win();
    else if (state.lives <= 0) lose();
  }

  function win() {
    if (state.ended) return;
    state.ended = true; state.running = false;
    gameState.dinosaurCompleted = true; gameState.greenCrystal = true;
    audio.play("levelComplete");
    window.setTimeout(() => audio.play("crystalFly"), 200);
    showModal({
      title: "GREEN TIME CRYSTAL!", image: "Assets/Images/dinosaur/time_crystal_dinosaur.png",
      text: "Dinosaur Age complete!", canEscape: false,
      buttons: [{ label: "BACK TO LAB", action: "lab", className: "secondary" }],
      onClose: () => { audio.play("crystalCollect"); renderLab(); }
    });
  }

  function lose() {
    if (state.ended) return;
    state.ended = true; state.running = false;
    showModal({ title: "TRY AGAIN", text: "The crystals got away. You can do it!", canEscape: false,
      buttons: [{ label: "TRY AGAIN", action: "retry" }, { label: "BACK TO LAB", action: "lab", className: "secondary" }],
      onClose: action => action === "retry" ? renderDinosaur() : renderLab() });
  }

  function loop(time) {
    if (!state.running) return;
    const delta = Math.min(0.04, (time - (state.lastTime || time)) / 1000);
    state.lastTime = time;
    if (!state.paused) {
      const left = state.keys.has("arrowleft") || state.keys.has("a");
      const right = state.keys.has("arrowright") || state.keys.has("d");
      state.witchX = Math.max(0, Math.min(82, state.witchX + (right - left) * 48 * delta));
      witch.style.left = `${state.witchX}%`;
      state.spawnIn -= delta * 1000;
      const visibleCrystals = state.objects.filter(item => item.element.isConnected).length;
      if (state.spawnIn <= 0 && visibleCrystals < 3) {
        spawnCrystal(); state.spawnIn = 2200 + Math.random() * 800;
      }
      const fieldRect = field.getBoundingClientRect();
      const witchRect = witch.getBoundingClientRect();
      state.objects.forEach(object => {
        if (object.handled) return;
        object.y += object.speed * delta;
        object.element.style.transform = `translateY(${object.y + object.size}px) rotate(${object.y * .08}deg)`;
        const rect = object.element.getBoundingClientRect();
        const padX = rect.width * .23, padY = rect.height * .2;
        const overlaps = rect.right - padX > witchRect.left + witchRect.width * .2 && rect.left + padX < witchRect.right - witchRect.width * .2 && rect.bottom - padY > witchRect.top + witchRect.height * .18 && rect.top + padY < witchRect.bottom;
        if (overlaps) resolveCatch(object);
        else if (rect.top > fieldRect.bottom) { object.handled = true; object.element.remove(); }
      });
      state.objects = state.objects.filter(item => !item.handled || item.element.isConnected);
    }
    state.raf = requestAnimationFrame(loop);
  }
  state.raf = requestAnimationFrame(loop);
  showModal({
    title: "ДИНОЗАВРЫ: ИСПЫТАНИЕ",
    text: dinosaurInstructions,
    closeLabel: "НАЧАТЬ",
    canEscape: false,
    onPause: paused => { state.paused = paused; state.lastTime = performance.now(); }
  });
  sceneCleanup = () => {
    state.running = false; cancelAnimationFrame(state.raf);
    document.removeEventListener("keydown", onKeyDown); document.removeEventListener("keyup", onKeyUp);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

function renderCastle() {
  gameState.currentScene = "CASTLE";
  const pool = Object.entries(vocabulary.castle_image_subset).flatMap(([category, words]) => words.map(word => ({
    category, word,
    imagePath: `Assets/Images/castle/vocab_images/${category}/${word.toLowerCase().replaceAll(" ", "_")}.png`
  })));
  const castleInstructions = `<span class="instruction-rules instruction-rules-large">
    Перед тобой 5 волшебных дверей.<br><br>
    Чтобы открыть дверь,<br>посмотри на картинку<br>и напиши английское слово.<br><br>
    Нажимай буквы на клавиатуре,<br>а затем нажми <strong>CHECK</strong>.<br><br>
    Если ошибёшься,<br>ты потеряешь одну жизнь.<br><br>
    После первой ошибки<br>ты получишь подсказку.<br><br>
    Открой все 5 дверей<br>и найди <strong>Синий Кристалл Времени!</strong><br><br>
    У тебя 3 жизни.</span>`;
  const state = { challenges: [], index: 0, lives: 3, typed: "", wrongAttempts: 0, locked: false, ended: false, paused: true };
  setScene("bg-castle", `
    ${controls({ help: "yes" })}
    <div class="hud"><span data-door></span><span class="lives" data-lives>♥♥♥</span></div>
    <div class="castle-layout">
      <div class="door-wrap"><img class="door-image" src="Assets/Images/castle/castle_door_closed.png" alt="Closed magic door"></div>
      <section class="panel challenge-panel">
        <img class="challenge-image" alt="Vocabulary challenge">
        <div class="answer-slots" aria-label="Your answer"></div>
        <div class="feedback" role="status"></div>
        <div class="keyboard" aria-label="Letter keyboard"></div>
        <div class="castle-actions"><button class="btn castle-check" data-check>CHECK</button><button class="btn secondary castle-clear" data-clear>CLEAR</button><button class="btn danger castle-delete" data-backspace aria-label="Delete last letter">⌫</button></div>
      </section>
    </div>`);
  const keyboard = document.querySelector(".keyboard");
  ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].forEach((letters, rowIndex) => {
    const row = document.createElement("div"); row.className = `keyboard-row keyboard-row-${rowIndex + 1}`;
    letters.split("").forEach(letter => {
      const button = document.createElement("button"); button.className = "key"; button.textContent = letter; button.dataset.letter = letter; row.append(button);
    });
    keyboard.append(row);
  });
  const answerSlots = document.querySelector(".answer-slots");
  const challengeImage = document.querySelector(".challenge-image");
  const feedback = document.querySelector(".feedback");
  const doorImage = document.querySelector(".door-image");

  function current() { return state.challenges[state.index]; }
  function normalized(value) { return value.toLowerCase().trim().replace(/[\s-]+/g, ""); }
  function expectedLetters() { return current().word.replace(/[^a-z]/gi, "").length; }
  function renderSlots() {
    const compactTyped = state.typed.split(""); let typedIndex = 0;
    answerSlots.innerHTML = "";
    [...current().word].forEach((character, index) => {
      const slot = document.createElement("span");
      if (character === " ") { slot.className = "slot space"; slot.textContent = " "; }
      else {
        const isHint = state.wrongAttempts > 0 && index === 0;
        slot.className = `slot ${isHint ? "hint" : ""}`;
        slot.textContent = isHint ? character.toUpperCase() : (compactTyped[typedIndex] || "");
        typedIndex += 1;
      }
      answerSlots.append(slot);
    });
  }
  function loadChallenge() {
    state.typed = ""; state.wrongAttempts = 0; state.locked = false;
    challengeImage.src = current().imagePath; challengeImage.alt = `Picture for door ${state.index + 1}`;
    doorImage.src = "Assets/Images/castle/castle_door_closed.png"; doorImage.alt = "Closed magic door";
    document.querySelector("[data-door]").textContent = `Door ${state.index + 1} / 5`;
    feedback.textContent = "What is it?";
    renderSlots();
  }
  function addLetter(letter) {
    if (state.paused || state.locked || state.ended || state.typed.length >= expectedLetters()) return;
    state.typed += letter.toUpperCase(); audio.play("typing", 0.18); renderSlots();
  }
  function backspace() {
    if (!state.paused && !state.locked) {
      const minimum = state.wrongAttempts > 0 ? 1 : 0;
      if (state.typed.length > minimum) state.typed = state.typed.slice(0, -1);
      renderSlots();
    }
  }
  function check() {
    if (state.paused || state.locked || state.ended) return;
    if (normalized(state.typed) === normalized(current().word)) {
      state.locked = true;
      feedback.textContent = "Great!"; doorImage.src = "Assets/Images/castle/castle_door_open.png"; doorImage.alt = "Open magic door";
      audio.play("correct", .55); audio.play("doorOpen", .65); flash("good"); announce("Correct! Door open.");
      window.setTimeout(() => {
        if (state.index === 4) win(); else { state.index += 1; loadChallenge(); }
      }, 900);
    } else {
      state.lives -= 1; state.wrongAttempts += 1; state.typed = current().word[0].toUpperCase();
      document.querySelector("[data-lives]").textContent = "♥".repeat(state.lives) + "♡".repeat(3 - state.lives);
      feedback.textContent = `Try again! First letter: ${current().word[0].toUpperCase()}`;
      audio.play("wrong", .55); flash("bad"); announce("Try again. A hint is shown."); renderSlots();
      if (state.lives <= 0) lose();
    }
  }
  function win() {
    if (state.ended) return; state.ended = true;
    gameState.castleCompleted = true; gameState.blueCrystal = true; audio.play("levelComplete");
    showModal({ title: "BLUE TIME CRYSTAL!", image: "Assets/Images/castle/time_crystal_castle.png", text: "All five magic doors are open!", canEscape: false,
      buttons: [{ label: "BACK TO LAB", action: "lab", className: "secondary" }], onClose: () => { audio.play("crystalCollect"); renderLab(); } });
  }
  function lose() {
    if (state.ended) return; state.ended = true;
    showModal({ title: "TRY AGAIN", text: "The magic doors are still closed. Try a new set!", canEscape: false,
      buttons: [{ label: "TRY AGAIN", action: "retry" }, { label: "BACK TO LAB", action: "lab", className: "secondary" }],
      onClose: action => action === "retry" ? renderCastle() : renderLab() });
  }
  const onKeyDown = event => {
    if (state.paused || event.ctrlKey || event.metaKey || event.altKey) return;
    if (/^[a-z]$/i.test(event.key)) addLetter(event.key);
    else if (event.key === "Backspace") { event.preventDefault(); backspace(); }
    else if (event.key === "Enter") { event.preventDefault(); check(); }
  };
  keyboard.addEventListener("click", event => { const key = event.target.closest("[data-letter]"); if (key) addLetter(key.dataset.letter); });
  bindButton("[data-check]", check);
  bindButton("[data-clear]", () => { if (!state.paused && !state.locked) { state.typed = state.wrongAttempts > 0 ? current().word[0].toUpperCase() : ""; renderSlots(); } });
  bindButton("[data-backspace]", backspace);
  bindControls(castleInstructions, paused => { state.paused = paused; });
  document.addEventListener("keydown", onKeyDown);
  showModal({
    title: "ЗАМОК: ПЯТЬ ВОЛШЕБНЫХ ДВЕРЕЙ",
    text: castleInstructions,
    closeLabel: "НАЧАТЬ",
    canEscape: false,
    onPause: paused => { state.paused = paused; },
    onClose: () => { state.challenges = shuffle(pool).slice(0, 5); loadChallenge(); }
  });
  sceneCleanup = () => document.removeEventListener("keydown", onKeyDown);
}

function renderFuture() {
  gameState.currentScene = "FUTURE";
  const categories = Object.keys(vocabulary.categories);
  const futureInstructions = `<span class="instruction-rules instruction-rules-large">
    Умному Ассистенту нужна помощь!<br><br>
    Его память сломалась,<br>и все слова перепутались.<br><br>
    Перед тобой 7 модулей:<br><br>
    <strong>FOOD — ЕДА<br>
    ANIMALS — ЖИВОТНЫЕ<br>
    COLOURS — ЦВЕТА<br>
    NUMBERS — ЧИСЛА<br>
    TOYS — ИГРУШКИ<br>
    HOUSE — ДОМ<br>
    ACTIONS — ДЕЙСТВИЯ</strong><br><br>
    Перетаскивай каждое английское слово<br>в правильный модуль.<br><br>
    Если ошибёшься,<br>ты потеряешь одну жизнь.<br><br>
    Почини все 7 модулей<br>и найди <strong>Красный Кристалл Времени!</strong><br><br>
    У тебя 3 жизни.</span>`;
  let cards = [];
  const state = { lives: 3, counts: Object.fromEntries(categories.map(category => [category, 0])), modules: 0, selectedId: null, locked: false, ended: false, paused: true };
  setScene("bg-future", `
    ${controls({ help: "yes" })}
    <img class="assistant-panel" src="Assets/Images/future/assistant_repair_panel.png" alt="Smart Assistant repair panel">
    <div class="hud"><span>Modules repaired: <b data-modules>0 / 7</b></span><span class="lives" data-lives>♥♥♥</span></div>
    <div class="future-layout"><div class="modules-grid" aria-label="Memory modules"></div><div class="cards-tray" aria-label="Word cards"></div></div>`);
  const grid = document.querySelector(".modules-grid");
  const tray = document.querySelector(".cards-tray");
  categories.forEach(category => {
    const button = document.createElement("button"); button.className = "module"; button.dataset.category = category;
    button.innerHTML = `${titleCase(category)}<span class="module-count">0 / 2</span>`;
    button.setAttribute("aria-label", `${titleCase(category)} module, zero of two`); grid.append(button);
  });
  function createCards() {
    cards = shuffle(categories.flatMap(category => shuffle(vocabulary.categories[category]).slice(0, 2).map((word, index) => ({ id: `${category}-${index}-${Math.random()}`, word, category }))));
    cards.forEach(card => {
      const button = document.createElement("button");
      button.className = `word-card ${card.word.length > 8 || card.word.includes(" ") ? "long-word-card" : ""}`;
      button.dataset.cardId = card.id; button.textContent = card.word;
      button.setAttribute("aria-label", `${card.word}, select this word card`); button.draggable = false; tray.append(button);
    });
  }

  function selectCard(id) {
    if (state.locked || state.paused || state.ended) return;
    state.selectedId = state.selectedId === id ? null : id;
    document.querySelectorAll(".word-card").forEach(element => element.classList.toggle("selected", element.dataset.cardId === state.selectedId));
    document.querySelectorAll(".module").forEach(element => element.classList.toggle("selected-target", Boolean(state.selectedId)));
    if (state.selectedId) announce("Card selected. Choose a memory module.");
  }
  function attemptPlacement(id, category) {
    if (!id || state.locked || state.paused || state.ended) return;
    const card = cards.find(item => item.id === id);
    const cardElement = document.querySelector(`[data-card-id="${CSS.escape(id)}"]`);
    const module = document.querySelector(`[data-category="${category}"]`);
    if (!card || !cardElement || !module) return;
    state.locked = true;
    if (card.category === category) {
      state.counts[category] += 1;
      module.querySelector(".module-count").textContent = `${state.counts[category]} / 2`;
      module.setAttribute("aria-label", `${titleCase(category)} module, ${state.counts[category]} of two`);
      cardElement.classList.add("placed"); audio.play("correct", .5); flash("good"); announce(`Correct! ${card.word} is ${category}.`);
      if (state.counts[category] === 2) {
        module.classList.add("active"); state.modules += 1; document.querySelector("[data-modules]").textContent = `${state.modules} / 7`;
        announce(`${titleCase(category)} module repaired!`);
      }
      window.setTimeout(() => {
        cardElement.remove(); state.locked = false; state.selectedId = null;
        document.querySelectorAll(".module").forEach(element => element.classList.remove("selected-target"));
        if (state.modules === 7) win();
      }, 380);
    } else {
      state.lives -= 1; document.querySelector("[data-lives]").textContent = "♥".repeat(state.lives) + "♡".repeat(3 - state.lives);
      module.classList.add("wrong"); audio.play("wrong", .55); flash("bad"); announce(`Try again. ${card.word} is not ${category}.`);
      window.setTimeout(() => { module.classList.remove("wrong"); state.locked = false; }, 400);
      if (state.lives <= 0) window.setTimeout(lose, 420);
    }
  }

  let drag = null;
  function onPointerDown(event) {
    const element = event.target.closest(".word-card"); if (!element || state.locked || state.paused) return;
    event.preventDefault(); selectCard(element.dataset.cardId);
    drag = { id: element.dataset.cardId, element, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false };
    element.setPointerCapture?.(event.pointerId);
  }
  function onPointerMove(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const dx = event.clientX - drag.startX, dy = event.clientY - drag.startY;
    if (Math.hypot(dx, dy) > 8) drag.moved = true;
    if (drag.moved) { drag.element.style.position = "relative"; drag.element.style.zIndex = "50"; drag.element.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`; }
  }
  function onPointerUp(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const active = drag; drag = null;
    active.element.style.position = ""; active.element.style.zIndex = ""; active.element.style.transform = "";
    if (active.moved) {
      active.element.style.pointerEvents = "none";
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest(".module");
      active.element.style.pointerEvents = "";
      if (target) attemptPlacement(active.id, target.dataset.category);
    }
  }
  tray.addEventListener("pointerdown", onPointerDown); tray.addEventListener("pointermove", onPointerMove); tray.addEventListener("pointerup", onPointerUp); tray.addEventListener("pointercancel", onPointerUp);
  tray.addEventListener("click", event => {
    const card = event.target.closest(".word-card");
    if (card && event.detail === 0) selectCard(card.dataset.cardId);
  });
  grid.addEventListener("click", event => { const module = event.target.closest(".module"); if (module) attemptPlacement(state.selectedId, module.dataset.category); });

  function win() {
    if (state.ended) return; state.ended = true;
    gameState.futureCompleted = true; gameState.redCrystal = true; audio.play("levelComplete");
    showModal({ title: "RED TIME CRYSTAL!", image: "Assets/Images/future/future_reward_crystal_red.png", text: "Smart Assistant is repaired!", canEscape: false,
      buttons: [{ label: "FIX THE TIME MACHINE", action: "final", className: "secondary" }], onClose: () => { audio.play("crystalCollect"); renderFinal(); } });
  }
  function lose() {
    if (state.ended) return; state.ended = true;
    showModal({ title: "TRY AGAIN", text: "The memory needs another repair!", canEscape: false,
      buttons: [{ label: "TRY AGAIN", action: "retry" }, { label: "BACK TO LAB", action: "lab", className: "secondary" }], onClose: action => action === "retry" ? renderFuture() : renderLab() });
  }
  bindControls(futureInstructions, paused => { state.paused = paused; });
  showModal({
    title: "ГОРОД БУДУЩЕГО: РЕМОНТ ПАМЯТИ",
    text: futureInstructions,
    closeLabel: "НАЧАТЬ",
    canEscape: false,
    onPause: paused => { state.paused = paused; },
    onClose: createCards
  });
}

function initialize() {
  if (!vocabulary.categories || !vocabulary.castle_image_subset) {
    throw new Error("vocabulary.js must be loaded before script.js");
  }
  renderStart();
}

initialize();
