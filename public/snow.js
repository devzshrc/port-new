(() => {
  const canvas = document.querySelector("body > canvas");
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const flakes = [];
  const spray = [];
  const burst = [];
  const copy = document.querySelector("#copy");
  copy.addEventListener("snowburst", () => {
    if (reduced.matches) return;
    const box = copy.getBoundingClientRect();
    burst.length = 0;
    for (let i = 0; i < 18; i++) {
      burst.push({
        x: box.left + box.width * (.1 + random() * .8), y: box.top,
        vx: random() * 110 - 55, vy: -60 - random() * 90,
        size: 1 + random() * 1.7, life: .42 + random() * .35, age: 0,
      });
    }
  });
  let pointer;
  const surfaces = [...document.querySelectorAll(".avatar,.brand img,.key,.btn,body > canvas")]
    .filter(el => !el.closest("dialog"))
    .map(el => ({ el, depth: [] }));
  let frame, last;
  const random = Math.random;

  // Heights are in CSS pixels. Rounded shoulders hold less snow than flat tops.
  function measure() {
    for (const s of surfaces) {
      const {left,top,width} = s.el.getBoundingClientRect();
      const floor = s.el === canvas;
      const radius = floor ? 0 : Math.min(width / 3, 10);
      if (s.left !== left || s.y !== (floor ? innerHeight : top)) s.path = null;
      s.left = left;
      s.y = floor ? innerHeight : top;
      const count = Math.ceil(width / 3);
      if (count === s.depth.length) continue;
      s.path = null;
      s.depth = new Float32Array(count);
      s.base = new Float32Array(count);
      s.cap = new Float32Array(count);
      const seed = random() * 10;
      for (let i = 0; i < count; i++) {
        const edge = Math.min(i*3,width-i*3);
        const slope = Math.max(0,radius-edge);
        s.base[i] = radius - Math.sqrt(radius*radius - slope*slope);
        const drift = .72 + .18*Math.sin(seed+i*(floor ? .039 : .36)) + .1*Math.cos(i*(floor ? .11 : .68));
        s.cap[i] = drift * (floor ? Math.min(37,innerHeight*.05) : 7*Math.min(1,edge/8));
        s.depth[i] = s.cap[i] * (.11 + random()*.07);
      }
    }
  }

  function settle(s, i, mass) {
    s.path = null;
    const depth = s.depth;
    for (let j = Math.max(0,i-3); j <= Math.min(i+3,depth.length-1); j++) {
      const weight = Math.exp(-.38*(j-i)**2);
      depth[j] += mass * weight;
      // Spill loose powder over the lip and redistribute steep ridges.
      if (depth[j] > s.cap[j]) {
        if (s.el !== canvas && s.base[j] > 1 && spray.length < 100 && random() < .18) {
          spray.push({x:s.left+j*3, y:s.y+s.base[j], size:1+random(),
            vx:(j < depth.length/2 ? -1 : 1)*(10+random()*24), vy:random()*12});
        }
        depth[j] = s.cap[j];
      }
      if (!j) continue;
      const delta = depth[j] - depth[j-1];
      if (Math.abs(delta) > 1.4) {
        const flow = (delta - Math.sign(delta)*1.4)*.35;
        depth[j] = Math.min(s.cap[j],depth[j]-flow);
        depth[j-1] = Math.min(s.cap[j-1],depth[j-1]+flow);
      }
    }
  }

  function flake(y) {
    const size = .65 + random() * 1.65;
    return {x: random() * innerWidth, y, size, speed: 13 + 14 * size, drift: random() * 6, vx: 0};
  }

  function resize() {
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = innerWidth * scale;
    canvas.height = innerHeight * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    measure();
    flakes.length = 0;
    const count = Math.min(170, Math.max(50, Math.round(innerWidth * innerHeight / 7500)));
    for (let i = 0; i < count; i++) flakes.push(flake(random() * innerHeight));
  }

  // Reuse the snow outline and shading between changes to a surface.
  function cacheSurface(s, dark) {
    const height = i => s.y + s.base[i] - s.depth[i];
    let peak = 0;
    for (const depth of s.depth) peak = Math.max(peak, depth);
    const top = s.y - peak;
    const shade = ctx.createLinearGradient(0,top,0,s.y+1);
    shade.addColorStop(0, dark ? "#f7fcff" : "#fff");
    shade.addColorStop(.55, dark ? "#dce8f5" : "#e8f2fc");
    shade.addColorStop(1, dark ? "#9db4cd" : "#b7cee1");
    s.shade = shade;
    s.dark = dark;
    const path = new Path2D();
    path.moveTo(s.left,height(0));
    for (let i=0; i<s.depth.length-1; i++) {
      path.quadraticCurveTo(s.left+i*3,height(i),s.left+i*3+1.5,(height(i)+height(i+1))/2);
    }
    for (let i=s.depth.length-1; i>=0; i--) {
      path.lineTo(s.left+i*3,s.y+s.base[i]+Math.min(.7,s.depth[i]));
    }
    path.closePath();
    s.path = path;
  }

  function draw(now) {
    const dt = Math.min(.05, (now - last) / 1000);
    const width = innerWidth, height = innerHeight;
    const drag = Math.exp(-2 * dt);
    last = now;
    ctx.clearRect(0, 0, width, height);
    const dark = document.documentElement.classList.contains("dark");
    ctx.fillStyle = dark ? "#fff" : "#bacbde";
    for (const f of flakes) {
      const before = f.y;
      f.y += f.speed * dt;
      f.x += (Math.sin(now / 1300 + f.drift) * 12 + f.vx) * dt;
      f.vx *= drag * drag;
      if (f.x > width) f.x = 0;
      if (f.x < 0) f.x = width;
      for (const s of surfaces) {
        const i = Math.floor((f.x - s.left) / 3);
        if (i < 0 || i >= s.depth.length) continue;
        const edge = s.y + s.base[i] - s.depth[i];
        if (before >= edge || f.y < edge) continue;
        settle(s,i,.3 + f.size * .49);
        Object.assign(f, flake(-5));
        break;
      }
      if (f.y > height) Object.assign(f, flake(-5));
      ctx.globalAlpha = f.size * (dark ? .29 : .24);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = burst.length - 1; i >= 0; i--) {
      const dot = burst[i];
      dot.age += dt;
      if (dot.age >= dot.life) {
        burst.splice(i, 1);
        continue;
      }
      dot.x += dot.vx * dt;
      dot.y += dot.vy * dt;
      dot.vy += 220 * dt;
      ctx.globalAlpha = 1 - dot.age / dot.life;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = .9;
    const ground = surfaces.at(-1);
    for (let i = spray.length - 1; i >= 0; i--) {
      const drop = spray[i];
      drop.vy += 260 * dt;
      drop.vx *= drag;
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;
      const index = Math.floor(drop.x / 3);
      if (drop.y >= height - (ground.depth[index] || 0) && drop.vy > 0) {
        if (index >= 0 && index < ground.depth.length) {
          settle(ground,index,.45);
        }
        spray.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(drop.x, drop.y, drop.size, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.globalAlpha = .94;
    for (const s of surfaces) {
      if (s.y < -10 || s.y > height + 45 || !s.depth.length) continue;
      if (!s.path || s.dark !== dark) cacheSurface(s, dark);
      ctx.fillStyle = s.shade;
      ctx.fill(s.path);
    }
    frame = requestAnimationFrame(draw);
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (reduced.matches || document.hidden) {
      ctx.clearRect(0,0,innerWidth,innerHeight);
      return;
    }
    resize();
    last = performance.now();
    frame = requestAnimationFrame(draw);
  }
  window.addEventListener("pointermove", e => {
    if (reduced.matches) return;
    for (const f of flakes) {
      const dx = f.x - e.clientX;
      const dy = f.y - e.clientY;
      if (dx * dx + dy * dy < 65 * 65) f.vx = dx * 3;
    }
    const {clientX:x, clientY:y, timeStamp:time} = e;
    const prev = pointer;
    pointer = {x,y,time};
    if (!prev || time - prev.time > 180) return;
    const seconds = Math.max(.008,(time - prev.time) / 1000);
    const vx = (x - prev.x) / seconds;
    if (Math.hypot(vx, (y - prev.y) / seconds) < 40) return;
    for (const s of surfaces) {
      const min = Math.max(0,Math.floor((Math.min(x,prev.x) - s.left - 28) / 3));
      const max = Math.min(s.depth.length,Math.ceil((Math.max(x,prev.x) - s.left + 28) / 3));
      for (let i = min; i < max; i++) {
        const px = s.left + i * 3;
        const top = s.y + s.base[i] - s.depth[i];
        if (s.depth[i] < .5 || y < top - 10 || y > s.y + 8) continue;
        const distance = Math.max(0, Math.min(x,prev.x) - px, px - Math.max(x,prev.x));
        const amount = s.depth[i] * Math.min(1, seconds * 22) * (1 - distance / 28) ** 2;
        s.path = null;
        s.depth[i] -= amount;
        if (spray.length < 140 && random() < amount * .7) {
          spray.push({x:px,y:top,size:1 + random(),vx:Math.max(-300, Math.min(300, vx * .12)) + random()*60 - 30,
            vy:s.el === canvas ? -35 - random()*75 : -40 + random()*50});
        }
      }
    }
  });
  document.documentElement.addEventListener("pointerleave", () => pointer = null);
  window.addEventListener("pointercancel", () => pointer = null);
  window.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") pointer = null; });
  window.addEventListener("resize", sync);
  window.addEventListener("scroll", measure, {passive:true});
  document.fonts.ready.then(measure);
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  sync();
})();
