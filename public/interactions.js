(() => {
  const $ = selector => document.querySelector(selector);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const sound = $("#sound");
  const theme = $("#theme");
  let enabled = true;
  try { enabled = localStorage.getItem("sound") !== "off"; } catch {}
  sound.setAttribute("aria-pressed", enabled);

  // Short, pitched transients. Each layer has a start pitch, end pitch, length and delay.
  const cues = {
    plop: [[520, 188, .095, 0, .05], [1010, 810, .04, .012, .018]],
    bell: [
      [1510, 1505, .32, 0, .028], [2390, 2386, .19, 0, .013],
      [3540, 3530, .12, .008, .009], [1730, 1724, .42, .095, .023],
      [2910, 2905, .28, .096, .012], [4070, 4060, .14, .099, .006],
    ],
    hover: [[1250, 730, .026, 0, .012]],
    tap: [[840, 300, .045, 0, .04]],
    open: [[510, 850, .065, 0, .035], [850, 1080, .048, .025, .015]],
    close: [[680, 340, .075, 0, .032]],
    on: [[420, 670, .055, 0, .05], [780, 940, .064, .036, .028]],
    off: [[890, 650, .055, 0, .05], [570, 390, .064, .036, .028]],
    success: [[760, 800, .09, 0, .04], [1100, 1190, .13, .065, .036]],
  };
  let audio;
  function cue(name) {
    if (!enabled || !window.AudioContext || !navigator.userActivation?.hasBeenActive) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      for (const [from, to, duration, offset, volume] of cues[name]) {
        const wave = audio.createOscillator();
        const envelope = audio.createGain();
        const t = audio.currentTime + offset;
        wave.type = name === "tap" ? "triangle" : "sine";
        wave.frequency.setValueAtTime(from, t);
        wave.frequency.exponentialRampToValueAtTime(to, t + duration);
        envelope.gain.setValueAtTime(0, t);
        envelope.gain.linearRampToValueAtTime(volume, t + .002);
        envelope.gain.exponentialRampToValueAtTime(.0001, t + duration);
        wave.connect(envelope).connect(audio.destination);
        wave.start(t);
        wave.stop(t + duration + .005);
      }
    } catch { /* Controls remain usable without audio output. */ }
  }

  const sky = $(".winter");
  const sleigh = $(".flight");
  const hat = $(".hat");
  const portrait = $(".portrait");
  const delivery = $(".delivery");
  const parcels = [...delivery.querySelectorAll(".parcel")];
  const bag = [...delivery.querySelectorAll("svg")];
  const herd = [...sleigh.querySelectorAll(".deer")];
  const reins = sleigh.querySelector(".reins");
  const clamp = value => Math.max(0, Math.min(1, value));
  let flight, nextFlight;

  function clearFlight() {
    cancelAnimationFrame(flight);
    clearTimeout(nextFlight);
    flight = null;
    sleigh.style.opacity = 0;
    parcels.forEach(parcel => parcel.style.opacity = 0);
    bag.forEach(part => part.style.transform = "");
  }

  function schedule(delay = 60000 + Math.random() * 18000) {
    clearFlight();
    if (!reduce.matches && !document.hidden) nextFlight = setTimeout(fly, delay);
  }

  // One continuous pass. Each parcel leaves the sleigh at its actual position.
  function fly(manual = false) {
    if (reduce.matches || document.hidden || flight) return;
    const target = delivery.getBoundingClientRect();
    if (target.top < 45 || target.top > innerHeight || $("#work").open) return schedule();
    clearTimeout(nextFlight);
    const width = sleigh.getBoundingClientRect().width;
    const speed = Math.max(62, (innerWidth + width) / 13);
    const start = performance.now();
    const origin = width * .11;
    const bagX = target.left + target.width / 2;
    const bagY = target.top + 8;
    const altitude = Math.max(2, Math.min(innerHeight * .11, (target.top - 27) / 2 - width / 9));
    const arc = t => altitude + 3 * Math.sin(t * 1.45);
    const overBag = (width - origin + bagX) / speed;
    const stagger = Math.min(.33, 31 / speed);
    const drops = parcels.slice(0, Math.random() < .5 ? 2 : 3).map((el,i) => {
      const time = overBag + (i - 1.15 + Math.random() * .35) * stagger;
      const height = bagY - arc(time) - width * .185;
      return { el, time, height, x: (time - overBag) * speed,
        duration: Math.sqrt(2 * height / 770), spin: (i%2 ? -1 : 1) * (20 + Math.random()*30), landed:false };
    });
    sleigh.style.opacity = "";
    function draw(now) {
      const t = (now - start) / 1000;
      const x = t * speed - width;
      sleigh.style.transform = 'translate3d('+x+'px,'+arc(t)+'px,0)';
      let path = "M29 26", lastX = 29, lastY = 26;
      herd.forEach((animal,i) => {
        const beat = t * 6.1 - i * .86;
        const lift = Math.sin(beat);
        const left = 57 + i*56, top = 14 - i*5 + lift*1.65;
        animal.setAttribute("transform", 'translate('+left+' '+top+') rotate('+(3*lift)+' 16 12)');
        const ax = left+16, ay = top+12;
        path += ' Q'+(lastX+ax)/2+' '+((lastY+ay)/2+7+Math.cos(beat))+' '+ax+' '+ay;
        lastX = ax;
        lastY = ay;
      });
      reins.setAttribute("d", path);

      let bounce = 0;
      for (const drop of drops) {
        const age = t - drop.time;
        if (age < 0) continue;
        const after = age - drop.duration;
        if (after >= 0 && !drop.landed) {
          drop.landed = true;
          if (manual && after < .12) cue("plop");
        }
        if (after > .5) continue;
        if (after > 0) bounce += Math.sin(28*after) * Math.exp(-11*after);
        const u = clamp(age / drop.duration);
        // Carry forward momentum, then converge on the opening before sinking behind the rim.
        const px = (1-u) * (drop.x + u * Math.min(24,speed*drop.duration*.55));
        const py = drop.height * (u*u - 1) + 6 * clamp(after/.09);
        drop.el.style.opacity = clamp(age/.065) * (1-clamp(after/.085));
        drop.el.style.transform = 'translate3d('+px+'px,'+py+'px,0) rotate('+(drop.spin*(1-u))+'deg)';
      }
      bag.forEach(part => part.style.transform = 'scale('+(1+.15*bounce)+','+(1-.12*bounce)+')');
      if (x < innerWidth) flight = requestAnimationFrame(draw);
      else schedule();
    }
    flight = requestAnimationFrame(draw);
  }

  function motionChanged() {
    hat.getAnimations().forEach(animation => animation.cancel());
    const label = reduce.matches ? "Ring the sleigh bells" : "Send Santa across the sky";
    portrait.setAttribute("aria-label",label);
    portrait.title = label;
    schedule(3500);
  }
  reduce.addEventListener("change", motionChanged);
  document.addEventListener("visibilitychange", () => schedule());
  window.addEventListener("resize", () => { if (flight) schedule(); });
  motionChanged();

  // Leave the reading column clear, especially on phones.
  function lights() {
    sky.querySelectorAll("i").forEach(light => light.remove());
    const headroom = $("header").offsetTop;
    const count = Math.ceil(innerWidth / 105);
    for (let i = 0; i < count * 3; i++) {
      const light = document.createElement("i");
      const bulb = i < count;
      light.className = bulb ? "bulb" : "star";
      const x = bulb ? (i + .5) / count : Math.random();
      light.style.left = x * 100 + "%";
      if (bulb) light.style.bottom = (10 + 5 * Math.cos(i * 1.7)) + "px";
      else {
        const margin = Math.abs(x - .5) * innerWidth;
        light.style.top = Math.random() * (margin > 310 ? innerHeight * .91 : headroom * .8) + "px";
        light.style.scale = .55 + Math.random() * .7;
      }
      light.style.setProperty("--period", (2 + Math.random() * 2) + "s");
      light.style.setProperty("--delay", -Math.random() * 6 + "s");
      sky.append(light);
    }
  }
  document.fonts.ready.then(lights);
  window.addEventListener("resize", lights);

  $(".portrait").onclick = () => {
    cue("bell");
    if (reduce.matches) return;
    hat.getAnimations().forEach(animation => animation.cancel());
    hat.animate([
      {transform:"none"}, {transform:"translateY(-7px) rotate(13deg)"},
      {transform:"rotate(-6deg)"}, {transform:"translateY(-2px) rotate(3deg)"},
      {transform:"none"},
    ], {duration:550, easing:"ease-out"});
    fly(true);
  };

  let lastHover = -Infinity;
  document.addEventListener("pointerover", e => {
    const target = e.target.closest("a:not(.brand),button:not(#more)");
    if (!target || target.contains(e.relatedTarget) || e.pointerType !== "mouse") return;
    if (performance.now() - lastHover < 90) return;
    lastHover = performance.now();
    cue("hover");
  });
  document.addEventListener("click", e => {
    if (e.target.closest("a,.tool")) cue("tap");
  });
  $("#work").addEventListener("close", () => cue("close"));
  $("#view").addEventListener("click", () => cue("open"));
  sound.onclick = () => {
    enabled = !enabled;
    sound.setAttribute("aria-pressed", enabled);
    try { localStorage.setItem("sound", enabled ? "on" : "off"); } catch {}
    if (enabled) cue("on");
    else if (audio) {
      audio.close().catch(() => {});
      audio = null;
    }
  };

  const root = document.documentElement;
  let dark = root.classList.contains("dark");
  theme.setAttribute("aria-pressed", dark);
  theme.onclick = () => {
    dark = !dark;
    cue(dark ? "off" : "on");
    const update = () => {
      root.classList.toggle("dark", dark);
      $("meta[name=theme-color]").content = dark ? "#121416" : "#fbf8f2";
      theme.setAttribute("aria-pressed", dark);
      try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
    };
    if (reduce.matches || !document.startViewTransition) return update();
    const rect = theme.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(update).ready.then(() => {
      root.animate({clipPath: [0, radius].map(r => 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)')},
        {pseudoElement: "::view-transition-new(root)", duration: 500, easing: "cubic-bezier(.45,0,.35,1)", fill: "both"});
    }).catch(() => {}); // Another toggle can supersede a running transition.
  };

  const copy = $("#copy");
  const [normal, copied] = copy.children;
  let reset;
  copy.onclick = async () => {
    const address = $("#email").href.slice(7);
    try {
      await navigator.clipboard.writeText(address);
      cue("success");
      copy.dispatchEvent(new Event("snowburst"));
      normal.setAttribute("aria-hidden", true);
      copied.setAttribute("aria-hidden", false);
      clearTimeout(reset);
      reset = setTimeout(() => {
        normal.setAttribute("aria-hidden", false);
        copied.setAttribute("aria-hidden", true);
      }, 1600);
    } catch {
      normal.textContent = address;
      normal.classList.add("fallback");
      getSelection().selectAllChildren(normal);
    }
  };

  // Keep floating panels inside the viewport, even when the trigger wraps.
  function position(panel, trigger, gap, preferAbove = false) {
    const box = trigger.getBoundingClientRect();
    const above = box.top > panel.offsetHeight + gap &&
      (preferAbove || box.bottom + panel.offsetHeight + gap > innerHeight);
    const left = box.left + (box.width - panel.offsetWidth) / 2;
    panel.style.left = Math.max(6, Math.min(left, innerWidth - panel.offsetWidth - 6)) + "px";
    panel.style.top = Math.max(6, above ? box.top - panel.offsetHeight - gap : box.bottom + gap) + "px";
    return above;
  }

  const tip = document.createElement("div");
  tip.className = "tip";
  tip.setAttribute("aria-hidden", "true");
  document.body.append(tip);
  let delay;
  function hideTip() {
    clearTimeout(delay);
    tip.classList.remove("visible");
  }
  for (const icon of document.querySelectorAll(".tool")) {
    const show = () => {
      hideTip();
      tip.textContent = icon.getAttribute("aria-label");
      position(tip, icon, 8, true);
      tip.classList.add("visible");
    };
    icon.onpointerenter = e => {
      hideTip();
      if (e.pointerType === "mouse") delay = setTimeout(show, 500);
    };
    icon.onfocus = () => { if (icon.matches(":focus-visible")) show(); };
    icon.onclick = () => { icon.focus(); show(); };
    icon.onpointerleave = icon.onblur = hideTip;
  }

  const more = $("#more");
  const tools = $("#tools");
  let toolboxTimer;
  function hoverPair(trigger, panel, enter, leave) {
    for (const element of [trigger, panel]) {
      element.onpointerenter = e => { if (e.pointerType === "mouse") enter(element); };
      element.onpointerleave = e => { if (e.pointerType === "mouse") leave(); };
    }
  }
  const placeTools = () => {
    if (tools.matches(":popover-open")) position(tools, more, 10);
  };
  hoverPair(more, tools, () => {
    clearTimeout(toolboxTimer);
    if (!tools.matches(":popover-open")) toolboxTimer = setTimeout(() => tools.showPopover(), 150);
  }, () => {
    clearTimeout(toolboxTimer);
    toolboxTimer = setTimeout(() => tools.hidePopover(), 150);
  });
  tools.onbeforetoggle = event => {
    if (event.newState === "open") requestAnimationFrame(placeTools);
  };
  tools.ontoggle = () => {
    clearTimeout(toolboxTimer);
    placeTools();
    cue(tools.matches(":popover-open") ? "open" : "close");
  };
  more.addEventListener("click", () => clearTimeout(toolboxTimer));

  // Draw a curved, widening sheet from the product link to the full preview.
  const preview = document.createElement("div");
  preview.className = "preview";
  preview.hidden = true;
  preview.setAttribute("aria-hidden", "true");
  const image = new Image();
  image.alt = "";
  const canvas = document.createElement("canvas");
  canvas.hidden = true;
  preview.append(image, canvas);
  document.body.append(preview);
  let active, timer, frame, progress = 0, above;
  function animatePreview(open) {
    cancelAnimationFrame(frame);
    const width = preview.offsetWidth, height = preview.offsetHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    const ctx = canvas.getContext("2d");
    const end = open ? 1 : 0;
    function finish() {
      progress = end;
      canvas.hidden = true;
      preview.classList.remove("pulling");
      preview.hidden = !open;
      if (!open) active = null;
    }
    if (!ctx || reduce.matches || !image.naturalWidth) return finish();
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio, ratio);
    const sheet = document.createElement("canvas");
    sheet.width = canvas.width;
    sheet.height = canvas.height;
    const paint = sheet.getContext("2d");
    paint.scale(ratio, ratio);
    paint.fillStyle = getComputedStyle(root).getPropertyValue("--soft");
    paint.beginPath();
    paint.roundRect(0, 0, width, height, 20);
    paint.fill();
    paint.beginPath();
    paint.roundRect(6, 6, width - 12, height - 12, 14);
    paint.clip();
    paint.drawImage(image, 6, 6, width - 12, height - 12);
    preview.classList.add("pulling");
    canvas.hidden = false;
    const link = active.getBoundingClientRect();
    const origin = link.left + link.width / 2 - preview.getBoundingClientRect().left;
    const start = performance.now(), initial = progress;
    function draw(time) {
      const elapsed = Math.min(1, (time - start) / (open ? 300 : 170));
      progress = initial + (end - initial) * elapsed;
      if (elapsed === 1) return finish();
      const stretch = 1 - Math.pow(1 - progress, 3);
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = Math.min(1, progress * 8);
      for (let row = 0; row < height; row++) {
        const distance = above ? 1 - row / height : row / height;
        const t = Math.min(1, Math.max(0, progress * 1.5 - distance * .5));
        const spread = t * t * (3 - 2 * t);
        const w = 52 + (width - 52) * spread;
        const x = (origin - 26) * (1 - spread);
        const y = above ? height - (height - row) * stretch : row * stretch;
        ctx.drawImage(sheet, 0, row * ratio, sheet.width, ratio, x, y, w, stretch + .7);
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }

  function dismiss() {
    clearTimeout(timer);
    if (!active) return;
    cue("close");
    animatePreview(false);
  }
  function show(link) {
    clearTimeout(timer);
    if (!link.preview.naturalWidth) {
      link.preview.decode().then(() => {
        if (link.matches(":hover,:focus-visible") && link.preview.naturalWidth) show(link);
      }).catch(() => {});
      return;
    }
    if (active !== link) {
      cancelAnimationFrame(frame);
      progress = 0;
      active = link;
      image.src = link.preview.src;
      image.style.aspectRatio = link.preview.naturalWidth + " / " + link.preview.naturalHeight;
      cue("open");
    }
    preview.hidden = false;
    above = position(preview, link, 10, true);
    animatePreview(true);
  }
  const leave = () => {
    clearTimeout(timer);
    timer = setTimeout(dismiss, 120);
  };
  for (const link of document.querySelectorAll("a.brand")) {
    const project = [...document.querySelectorAll("#work a")].find(a => a.href === link.href);
    link.preview = new Image();
    link.preview.src = project.querySelector("img").src;
    link.onpointerenter = e => {
      if (e.pointerType !== "mouse") return;
      clearTimeout(timer);
      timer = setTimeout(() => show(link), 60);
    };
    link.onpointerleave = leave;
    link.onfocus = () => { if (link.matches(":focus-visible")) show(link); };
    link.onblur = leave;
  }
  preview.onpointerenter = () => clearTimeout(timer);
  preview.onpointerleave = leave;
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      clearTimeout(toolboxTimer);
      dismiss();
      hideTip();
    }
  });
  for (const event of ["resize", "scroll"]) {
    window.addEventListener(event, () => {
      hideTip();
      placeTools();
      if (active) above = position(preview, active, 10, true);
    }, {passive:true});
  }
})();
