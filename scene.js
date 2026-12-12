(() => {
  "use strict";
  const scene = document.querySelector(".scene");
  if (!scene) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const cat = scene.querySelector(".cat");
  const dusk = scene.querySelector(".dusk");
  const night = scene.querySelector(".night");
  const tracks = new Map();
  let time = 0, last = 0, frame = 0, visible = true, pet = -2;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = x => Math.max(0, Math.min(1, x));
  const { sin, cos, PI, round } = Math;

  // Logical coordinates refer to the unscaled illustration. Each moving part
  // has its own small backing store, including on high-DPI screens.
  function part(image, name, x, y, w, h, scale = 1) {
    const canvas = document.createElement("canvas");
    canvas.className = name;
    canvas.setAttribute("aria-hidden", "true");
    canvas.width = w * scale;
    canvas.height = h * scale;
    const px = v => 100 * v / image.naturalWidth + "%";
    const py = v => 100 * v / image.naturalHeight + "%";
    Object.assign(canvas.style, { left:px(x), top:py(y), width:px(w), height:py(h) });
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = false;
    image.parentElement.append(canvas);
    return ctx;
  }

  // Reconstruct just the strips occluded by the original, stationary sprites.
  // Read once per theme. The sill, skyline and monitor bevel remain untouched.
  function backdrop(image, x, y, w, h, strips) {
    const layer = document.createElement("canvas");
    layer.width = w;
    layer.height = h;
    const ctx = layer.getContext("2d");
    ctx.drawImage(image, x, y, w, h, 0, 0, w, h);
    const pixels = ctx.getImageData(0, 0, w, h);
    const rgba = pixels.data;
    const plate = ctx.createImageData(w, h);
    for (const [left, top, right, bottom] of strips) {
      for (let row = top; row < bottom; row++) {
        const start = (row-y) * w - x;
        const a = 4 * (start + left - 1), b = 4 * (start + right);
        for (let col = left; col < right; col++) {
          const i = 4 * (start + col);
          const fraction = (col - left + 1) / (right - left + 1);
          for (let c = 0; c < 3; c++) plate.data[i+c] = mix(rgba[a+c], rgba[b+c], fraction);
          plate.data[i+3] = 255;
        }
      }
    }
    ctx.putImageData(plate, 0, 0);
    return layer;
  }

  function steam(image, cool) {
    const ctx = part(image, "steam", 1046, 492, 78, 132);
    const wall = backdrop(image, 1046, 492, 78, 132, [
      [1062,501,1086,518], [1061,518,1103,545], [1053,545,1105,581],
      [1056,581,1114,602], [1069,602,1113,624]
    ]);
    const colors = cool ? ["#b6b9eb","#e3ddeb"] : ["#f1a799","#ffdbb0"];
    return t => {
      ctx.clearRect(0,0,78,132);
      ctx.drawImage(wall,0,0);
      // A packet rises with age. Sideways drift grows as the column
      // expands, while older packets break into two thinner wisps.
      for (let height = 0; height < 128; height += 2) {
        const u = height/128;
        const age = height/34;
        const phase = t-age;
        const sway = (1-Math.exp(-u*9)) * (13*sin(phase*2.35) + 5*sin(phase*4.1 + t*.55));
        const x = 43 + sway - u*5 + 2*sin(phase*1.6);
        const width = (7 + 4*sin(phase*3.1 + 1.6) + 2*cos(phase*5)) * (1-u*.35);
        const y = 130-height;
        const density = (1-u**1.72) * (.93 + .07*cos(phase*5));
        const stripe = (center, radius, alpha, color) => {
          ctx.globalAlpha = density * alpha;
          ctx.fillStyle = colors[color];
          ctx.fillRect(2*round((center-radius)/2),y,2*Math.max(1,round(radius)),2);
        };
        stripe(x, width+2, .25, 0);
        stripe(x-1, width*.76, .31, 1);
        stripe(x+u*11*sin(phase*3.25 + .8)+5, width*.38, .21, 1);
      }
      ctx.globalAlpha = 1;
    };
  }

  // Render the ear edges on the illustration's pixel grid. The base of
  // each ear stays attached while the tip folds out, then springs upright.
  function polygon(ctx, color, points) {
    ctx.fillStyle = color;
    const ys = points.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
      const edges = [];
      for (let i=0; i<points.length; i++) {
        const [ax,ay] = points[i], [bx,by] = points[(i+1)%points.length];
        if ((ay>y) !== (by>y)) edges.push(round(mix(ax,bx,(y-ay)/(by-ay))));
      }
      edges.sort((a,b) => a-b);
      for (let i=0; i<edges.length; i+=2) ctx.fillRect(edges[i],y,edges[i+1]-edges[i],1);
    }
  }

  function ears(image, cool) {
    const ctx = part(image, "ears", 980, 368, 82, 36);
    const city = backdrop(image, 980, 368, 82, 36, [
      [996,374,1016,386],[996,386,1013,397],
      [1027,374,1046,386],[1029,386,1046,397]
    ]);
    const rim = cool ? "#72f6ff" : "#ffda67";
    const edge = cool ? "#0588bb" : "#e56819";
    const fur = cool ? "#03041a" : "#0c061b";
    const twitch = t => t<0 || t>.46 ? 0 : sin(PI*(t/.46)**.65)**2;
    let old = "";
    return t => {
      const phase = t%10.8, response = t-pet;
      const folds = [
        Math.max(twitch(phase-1.3), .6*twitch(phase-1.69), .71*twitch(phase-7.5),
                 twitch(response), .6*twitch(response-.43)),
        Math.max(.77*twitch(phase-4.9), twitch(phase-7.62), twitch(response-.12))
      ].map(v=>round(12*v));
      const key = folds.join(",");
      if (key === old) return;
      old = key;
      ctx.clearRect(0,0,82,36);
      for (const [i,fold] of folds.entries()) {
        if (!fold) continue;
        const side = i ? 1 : -1;
        const offset = i*41;
        ctx.drawImage(city,offset,0,41,36,offset,0,41,36);
        const tip = 19 + fold*.88, rise = 8 + round(fold*.57);
        function shape(color, vertices) {
          polygon(ctx,color,vertices.map(([x,y])=>[41+side*x,y]));
        }
        shape(rim, [[4,21],[9,18],[tip-2,rise],[tip+1,rise],[tip+3,rise+4],[23,30],[20,33]]);
        shape(edge, [[5,22],[10,19],[tip,rise+1],[tip+2,rise+4],[22,31],[17,34]]);
        shape(fur, [[3,23],[10,21],[tip-1,rise+3],[tip+1,rise+5],[20,28],[22,32],[17,35],[3,32]]);
      }
    };
  }

  const code = [
    "import { vec2 } from './math'",
    "import { world } from './scene'",
    "",
    "const gravity = 480",
    "const coins = world.coins",
    "const spawn = vec2(12, 42)",
    "",
    "class Runner {",
    "  pos = spawn.clone()",
    "  vel = vec2(0, 0)",
    "  score = 0",
    "",
    "  jump() {",
    "    if (!this.grounded) return",
    "    this.vel.y = -220",
    "    this.grounded = false",
    "  }",
    "",
    "  update(dt: number) {",
    "    const { pos, vel } = this",
    "    vel.y += gravity * dt",
    "    pos.x += vel.x * dt",
    "    pos.y += vel.y * dt",
    "    this.collide(world.tiles)",
    "",
    "    for (const coin of coins) {",
    "      if (!coin.touches(pos)) continue",
    "      this.score += coin.value",
    "      coin.collect()",
    "      world.emit('spark', coin.pos)",
    "    }",
    "  }",
    "}",
    "",
    "const player = new Runner()",
    "world.add(player)",
    "world.start()",
    ""
  ];

  function editor(image, cool) {
    const ctx = part(image, "editor", 1216, 446, 222, 164, 2);
    const sheet = document.createElement("canvas");
    const rows = 17, lineHeight = 8.6;
    sheet.width = 380;
    sheet.height = code.length*18;
    const ink = sheet.getContext("2d");
    ink.font = "bold 14px Menlo, Consolas, monospace";
    ink.lineWidth = .55;
    ctx.imageSmoothingEnabled = true;
    const timing = [];
    let duration = 0;
    for (let i=0; i<code.length; i++) {
      const row = code[i];
      let x = 0;
      for (const token of row.match(/'[^']*'|\w+|\s+|./g) || []) {
        const color = /^(const|for|if|from|of|import|this|class|false|new|return|continue)$/.test(token)
          ? "#ff548e" : /^'/.test(token) ? "#c4ec77" : /^\d/.test(token) ? "#ffbe5c"
          : /^(world|coin|vec2|jump|emit|clone|update|player|collide|collect|touches|start|add)$/.test(token)
          ? "#5ee9ff" : /^\w/.test(token) ? "#ffb68f" : "#c0adff";
        ink.fillStyle = ink.strokeStyle = color;
        ink.strokeText(token, x, i*18+14);
        ink.fillText(token, x, i*18+14);
        x += ink.measureText(token).width;
      }
      timing.push({start:duration, width:x/2});
      duration += .36 + row.length*.051 + (i%7===0 ? .43 : 0);
    }
    const screen = new Path2D();
    screen.moveTo(5,5);
    screen.lineTo(201,11);
    screen.lineTo(217,152);
    screen.lineTo(18,158);
    screen.closePath();
    ctx.clip(screen);
    const fill = ctx.createLinearGradient(0,0,50,165);
    fill.addColorStop(0,cool ? "#101738" : "#191a40");
    fill.addColorStop(.79,cool ? "#121c42" : "#191e49");
    fill.addColorStop(1,cool ? "#153474" : "#242653");
    let previous = "";
    return t => {
      const clock = (t + timing[20].start) % duration;
      const current = timing.findLastIndex(row=>row.start<=clock);
      const age = clock-timing[current].start;
      const progress = clamp(age / Math.max(.01, code[current].length*.051));
      const count = Math.floor(progress*code[current].length);
      const cursor = timing[current].width * count / Math.max(1,code[current].length);
      const shift = (1-clamp(age/.16))**2;
      const blink = progress<1 || Math.floor(t*3)%2===0;
      const key = [current,count,round(16*shift),blink].join("/");
      if (key === previous) return;
      previous = key;
      ctx.fillStyle = fill;
      ctx.fillRect(0,0,222,164);
      for (let line=-2; line<rows; line++) {
        const active = line===rows-1;
        const index = (code.length + current + line - rows + 1)%code.length;
        const y = 5+(line+shift)*lineHeight;
        ctx.save();
        ctx.transform(1,.031-.063*y/154,.09,1,6+.09*y,y);
        if (active) {
          ctx.fillStyle = "#4873ba3b";
          ctx.fillRect(0,0,202,8.5);
        }
        ctx.fillStyle = "#697db890";
        ctx.fillRect(4,3.8,2+index%3,.9);
        ctx.fillStyle = "#49588b66";
        ctx.fillRect(11,0,.7,9);
        const length = active ? cursor : 178;
        if (length>0) ctx.drawImage(sheet,0,index*18,length*2,18,16,0,length,8.7);
        if (active && blink) {
          ctx.fillStyle = cool ? "#9deaff" : "#ffe392";
          ctx.fillRect(16+cursor,1,2.1,7.2);
        }
        ctx.restore();
      }
    };
  }

  const runner = [
    "    kkkkk    ",
    "   krrrrrk   ",
    "  krhhhrrrk  ",
    "  khrroooork ",
    "  krrokfffkk ",
    "  krrokfkffk ",
    "  krrokwkffk ",
    "   koookwwwk ",
    "    krrrrrk  ",
    "    kbbbkk   ",
    "   kbbbwfbk  ",
    "   kfkwwwkk  ",
    "    kkbbb k  "
  ];
  const palette = {
    k:"#211335", r:"#d32a4e", h:"#ff6368", o:"#871644",
    f:"#ffda9d", w:"#fef9dd", b:"#464492"
  };

  function platformer(image, cool) {
    // The second illustration has two extra columns at its right edge.
    const dx = cool ? 2 : 0;
    const ctx = part(image, "game", 1814+dx, 428, 148, 101);
    const mountains = backdrop(image,1814+dx,428,148,101,[
      [1840+dx,490,1888+dx,526], [1929+dx,496,1940+dx,509], [1944+dx,496,1956+dx,509]
    ]);
    const body = document.createElement("canvas");
    body.width = 26; body.height = 26;
    const paint = body.getContext("2d");
    runner.forEach((row,y)=>[...row].forEach((key,x)=>{
      if (key !== " ") {
        paint.fillStyle = palette[key];
        paint.fillRect(x*2,y*2,2,2);
      }
    }));

    function coin(x, ground, age, collected, t) {
      const y = ground-8-round(1.6*sin(t*4+x));
      if (age >= collected && age < 4.65) {
        const f = (age-collected)/.5;
        if (f>=1) return;
        ctx.fillStyle = "#ffef89";
        for (let i=0; i<7; i++) {
          const a = i*PI*2/7;
          const radius = 4+f*11;
          ctx.fillRect(round(x+radius*cos(a)),round(y-f*19+radius*sin(a)),2,2);
        }
        ctx.fillStyle = "#fffbb3";
        ctx.fillRect(x-1,y-12-round(f*13),2,7);
        ctx.fillRect(x-3,y-10-round(f*13),6,2);
        return;
      }
      const radius = round(1+2.6*Math.abs(sin(t*4+x)));
      ctx.fillStyle = "#d66718";
      ctx.fillRect(x-radius,y-4,radius*2,9);
      ctx.fillStyle = "#ffbe34";
      ctx.fillRect(x-radius,y-4,2*radius-1,7);
      ctx.fillStyle = "#fff9a7";
      ctx.fillRect(x-1,y-4,2,5);
    }

    return t => {
      const age = t%6.6;
      ctx.clearRect(0,0,148,101);
      ctx.drawImage(mountains,0,0);
      coin(120,82,age,1.88,t);
      coin(135,82,age,2.13,t);
      const phase = (a,b) => clamp((age-a)/(b-a));
      const out = phase(1.1,1.94), back = phase(3.12,4.05);
      const x = round(50 + 21*phase(.70,1.1) + 49*out + 12*phase(1.94,2.2)
                      - 12*phase(2.82,3.12) - 56*back - 31*phase(4.05,4.64) + 17*phase(5.35,5.75));
      const direction = age>=2.6 && age<5.1 ? -1 : 1;
      const jump = out*(1-out)*176 + back*(1-back)*162;
      const ground = 98-16*(out-back);
      const feet = round(ground-jump);
      const running = (age>=.70 && age<2.2) || (age>=2.82 && age<4.64) || (age>=5.35 && age<5.75);
      const stride = jump>0 ? 1 : running ? round(sin(t*25)) : 0;
      const bob = jump>0 ? 0 : running ? Math.abs(stride) : round(.6*sin(t*4));
      ctx.save();
      ctx.translate(x,feet);
      ctx.scale(direction,1);
      if (jump<2) {
        ctx.fillStyle = "#23163773";
        ctx.fillRect(-10,-2,20,2);
      }
      // Scarf, boots, then the hood and torso.
      for (let i=0; i<7; i++) {
        const sy = round(-17 + 2*sin(9*t-i*.7) - i*.48 + bob);
        ctx.fillStyle = i>4 ? "#d42a50" : "#b82143";
        ctx.fillRect(-7-i*2,sy,3,4);
        ctx.fillStyle = "#ff556d";
        ctx.fillRect(-7-i*2,sy,2,1);
      }
      for (const foot of [-1,1]) {
        const step = foot*stride, lift = step===-1 ? 3 : 0;
        ctx.fillStyle = palette.k;
        ctx.fillRect(foot*4+step*3-3,-9,6,9-lift);
        ctx.fillRect(foot*4+step*3,-4-lift,5,4);
        ctx.fillStyle = "#655ebb";
        ctx.fillRect(foot*4+step*3-2,-8,3,4);
      }
      ctx.drawImage(body,-13,-33+bob);
      ctx.restore();
      for (const at of [1.94,4.05]) {
        const f = (age-at)/.3;
        if (f<0 || f>1) continue;
        ctx.fillStyle = "#f3eaad";
        for (let i=0; i<5; i++) {
          ctx.fillRect((at===1.94?120:64)+round((i-2)*(3+f*5)),feet-round(f*(1-f)*(i%2?34:18))-2,2,2);
        }
      }
    };
  }

  function prepare(layer) {
    const image = layer.querySelector("img");
    if (!image || tracks.has(layer) || reduced.matches) return;
    if (!image.complete) {
      image.addEventListener("load", () => { prepare(layer); schedule(); }, {once:true});
      return;
    }
    if (!image.naturalWidth) return;
    const cool = layer === night;
    const draw = [steam, ears, editor, platformer].map(make => make(image,cool));
    tracks.set(layer, draw);
    draw.forEach(update => update(time));
  }

  // Share the animation clock through the sky crossfade. The inactive layer
  // stops rendering after the transition, and both pause off screen.
  let activeLayer = dusk, blendUntil = 0;
  function tick(now) {
    frame = 0;
    if (!visible || reduced.matches || document.hidden) return;
    if (now-last >= 1000/24) {
      const elapsed = last ? Math.min(now-last,100) : 0;
      time += elapsed/1000;
      last = now;
      const dark = document.documentElement.hasAttribute("data-night") && night.classList.contains("ready");
      const target = dark ? night : dusk;
      if (activeLayer !== target) {
        activeLayer = target;
        blendUntil = time+.9;
      }
      for (const [layer, draw] of tracks) {
        if (layer === target || time < blendUntil) {
          for (const update of draw) update(time);
        }
      }
    }
    schedule();
  }

  function schedule() {
    if (reduced.matches || document.hidden || !visible) {
      if (frame) cancelAnimationFrame(frame);
      frame = last = 0;
    } else if (!frame && tracks.size) {
      frame = requestAnimationFrame(tick);
    }
  }

  function refresh() {
    for (const layer of [dusk,night]) prepare(layer);
    schedule();
  }
  cat.addEventListener("pointerenter", () => { pet = time; });
  cat.addEventListener("click", () => { pet = time; });
  document.addEventListener("portfolio:scene",refresh);
  document.addEventListener("visibilitychange",schedule);
  reduced.addEventListener("change",refresh);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(scene);
  }
  refresh();
})();
