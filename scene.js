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
      if (count) press(code[current][count-1], t-age+count*.051);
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

  // Render the passing clouds once, on a coarser grid than the birds.
  // Three bands of stepped colour pick up the light underneath each wisp.
  function cloud(seed, colors) {
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 32;
    const ctx = canvas.getContext("2d");
    const noise = () => (seed = seed*16807 % 2147483647)/2147483647;
    const slope = (noise()-.5)*.043;
    const lobes = Array.from({length:15}, () => {
      const x = 33+noise()*100;
      return [x, 6+noise()*21, (5+noise()*16)*sin(PI*x/160)];
    });
    let edge = 0;
    for (let x=0; x<160; x++) {
      const taper = sin(PI*x/160);
      let h = taper*4;
      for (const [cx,r,alt] of lobes) h = Math.max(h, alt*(1-((x-cx)/r)**2));
      edge = edge*.72+(noise()-.5)*.72;
      const bottom = round(23 + slope*(x-80) + 1.4*sin(x/22) + .5*sin(x/7) + edge);
      const top = round(bottom-h+edge*2);
      const middle = round(mix(top,bottom,.54+.23*sin(x/8))+noise()*.3);
      if (top>=bottom) continue;
      ctx.fillStyle = colors[0];
      ctx.fillRect(x,top,1,middle-top);
      ctx.fillStyle = colors[1];
      ctx.fillRect(x,middle,1,bottom-middle);
      ctx.fillStyle = colors[2];
      ctx.fillRect(x,bottom,1,round(taper*(1.4+sin(x/6)+.3*noise())));
    }
    for (let i=0; i<12; i++) {
      ctx.fillStyle = colors[i%3];
      ctx.fillRect(round(noise()*144),24+round(noise()*6),1+round(noise()*15),1);
    }
    return canvas;
  }

  function bird(ctx, x, y, scale, phase, cool) {
    // The wrist leads the wingtip on the upstroke. Short glides interrupt
    // the flapping cycle, with a slower rhythm for the vertical body motion.
    const glide = clamp((sin(phase*.143)-.48)*4);
    const wrist = mix(4.3*sin(phase)-3.4, -2, glide);
    const tip = mix(10*sin(phase-.85)-4, -4, glide);
    const ink = cool ? "#050b25" : "#1e1738";
    y = round(y + (1-glide)*1.6*cos(phase-.3));
    ctx.fillStyle = ink;
    ctx.fillRect(x-round(2*scale),y-1,2*round(2*scale),round(4*scale));
    for (const side of [-1,1]) {
      const point = (a,b) => [x+side*a*scale,y+b*scale];
      const wing = [point(0,-1),point(5,wrist-1.6),point(9,wrist-1.3),
        point(15,tip),point(14,tip+2.1),point(8,wrist+1.8),point(5,wrist+2.1),point(2,2),point(0,2)];
      if (cool) polygon(ctx,"#5daaff99",wing.map(([u,v])=>[u,v-1]));
      polygon(ctx,ink,wing);
    }
  }

  function sky(image, cool) {
    const ctx = part(image, "sky", 684, 0, 1246, 278);
    const strips = [[1054,252,1089,267], [1101,231,1135,246], [1149,243,1181,260]];
    const showers = [[1007,111],[1496,176]];
    if (cool) {
      // The poster captures two falling stars mid-flight.
      for (const [x,y] of showers) {
        for (let j=-5; j<65; j++) {
          const cx = x+round(1.69*j);
          strips.push([cx-8,y-j,cx+9,y-j+1]);
        }
      }
    }
    const clear = backdrop(image, 980, 35, 642, 236, strips);
    const tint = cool ? ["#18226a","#2c469a","#4f91db"] : ["#c03d80","#ff7665","#ffad71"];
    const wisps = [
      [890,117,7,320,57,.49], [1320,80,5,243,37,.44],
      [1530,134,9,306,65,.58], [1155,205,13,226,31,.68],
      [1690,208,11,181,25,.63], [695,194,10,163,19,.58]
    ].map(([x,y,v,w,h,opacity],i)=>({x,y,v,w,h,opacity,sprite:cloud(456+i*511,tint)}));
    ctx.translate(-684,0);
    ctx.beginPath();
    // Window panes in native coordinates, cutting around the hanging ivy,
    // the distant radio antenna and the rim of the hat.
    for (const pane of [
      [[689,222],[730,219],[730,152],[787,94],[796,56],[870,49],[900,60],[900,253],[689,247]],
      [[915,39],[943,0],[1212,6],[1212,277],[1007,277],[1007,261],[991,261],[991,277],[915,277]],
      [[1226,6],[1627,22],[1627,271],[1226,277]],
      [[1642,25],[1763,31],[1801,37],[1801,96],[1818,156],[1855,157],[1854,205],
       [1826,216],[1826,267],[1733,264],[1712,261],[1690,272],[1642,274]]
    ]) {
      ctx.moveTo(...pane[0]);
      for (const p of pane.slice(1)) ctx.lineTo(...p);
      ctx.closePath();
    }
    ctx.clip();
    const [cx,cy] = cool ? [1374,199] : [1366,298];
    const glow = ctx.createRadialGradient(cx,cy,30,cx,cy,122);
    glow.addColorStop(0,cool ? "#42e4ff" : "#fff3a7");
    glow.addColorStop(1,cool ? "#3180ff00" : "#ffbc5700");
    const stars = [[865,94],[1044,134],[1086,156],[1142,69],[1241,48],[1298,236],
      [1454,73],[1528,45],[1581,89],[1667,68],[1716,110],[1762,37],[1181,189]];
    return t => {
      ctx.clearRect(684,0,1246,278);
      ctx.drawImage(clear,980,35);
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = .17+.09*sin(t*1.22);
      ctx.fillStyle = glow;
      ctx.fillRect(cx-122,cy-122,244,244);
      if (cool) {
        for (const [i,[x,y]] of stars.entries()) {
          const amount = Math.max(0,cos(t*(1.3+.06*i)+i*4.8))**5;
          if (amount<.05) continue;
          ctx.fillStyle = "#abeaff";
          ctx.globalAlpha = amount*.87;
          const size = 2+round(amount*5);
          ctx.fillRect(x-1,y-size,2,size*2);
          ctx.fillRect(x-size,y-1,size*2,2);
        }
        for (const [i,[x,y]] of showers.entries()) {
          const p = (t + (i ? 10.1 : 5)) % 10.2;
          if (p>1.3) continue;
          const u = x+137-p*253, v = y-81+p*149;
          for (let k=0; k<50; k++) {
            ctx.globalAlpha = (1-k/50)**2 * clamp((p-k*.011)*6) * clamp((1.3-p)*3);
            ctx.fillStyle = k<3 ? "#ebffff" : "#51edff";
            ctx.fillRect(round(u+k*2.7), round(v-k*1.59),k<2 ? 5 : 4,k<2 ? 5 : 2);
          }
        }
      }
      ctx.globalCompositeOperation = "source-over";
      for (const {x,y,v,w,h,opacity,sprite} of wisps) {
        const left = 340 + (x-340+t*v)%1540;
        ctx.globalAlpha = opacity * (cool ? .68 : 1);
        ctx.drawImage(sprite,round(left),y,w,h);
      }
      ctx.globalAlpha = 1;
      for (const [i,formation] of [
        [[-46,15,1],[0,-4,1.05],[47,11,.93]],
        [[0,0,.7],[34,-12,.66]]
      ].entries()) {
        for (const [j,[dx,dy,size]] of formation.entries()) {
          const x = 648 + ((i ? 1080 : 470) + dx + t*66+sin(t*.22)*(i ? -70 : 22))%1250;
          const y = (i ? 133 : 207) + dy + 36*cos((x-1118)/157) + 4*sin(t*2.3+j*2.8);
          bird(ctx,round(x),y,size,t*(i?13:10.4)+j*2.8+i*5+.6*sin(1.5*t+j),cool);
        }
      }
    };
  }

  // Cut each jointed piece on the native pixel grid. Extend neighbouring
  // background pixels inwards once, so a moving outline leaves no duplicate.
  function joint(image, outline, pivot, inset = 4) {
    const xs = outline.map(p => p[0]), ys = outline.map(p => p[1]);
    const pad = inset+2;
    const x = Math.min(...xs)-pad, y = Math.min(...ys)-pad;
    const w = Math.max(...xs)-x+pad, h = Math.max(...ys)-y+pad;
    const sprite = document.createElement("canvas");
    const plate = document.createElement("canvas");
    sprite.width = plate.width = w;
    sprite.height = plate.height = h;
    const fg = sprite.getContext("2d"), bg = plate.getContext("2d");
    polygon(fg,"#fff",outline.map(([a,b])=>[a-x,b-y]));
    const mask = fg.getImageData(0,0,w,h);
    bg.drawImage(image,x,y,w,h,0,0,w,h);
    const pixels = bg.getImageData(0,0,w,h);
    const src = new Uint32Array(pixels.data.buffer);
    const dst = new Uint32Array(mask.data.buffer);
    const queue = new Uint32Array(w*h);
    const steps = [-1,1,-w,w];
    const cover = new Uint8Array(src.length);
    // Expand the restoration area past the anti-aliased rim. Never sample
    // the edge lighting on the beanie as part of the evening sky.
    for (let i=0; i<dst.length; i++) {
      if (!dst[i]) continue;
      dst[i] = src[i];
      cover[i] = 1;
    }
    for (let d=1; d<=inset; d++) {
      for (let i=w; i<cover.length-w; i++) {
        if (cover[i]!==d) continue;
        for (const step of steps) if (!cover[i+step]) cover[i+step] = d+1;
      }
    }
    let end = 0;
    for (let i=0; i<src.length; i++) {
      if (!cover[i]) continue;
      src[i] = 0;
      if (cover[i]!==inset+1) continue;
      for (const step of steps) {
        if (cover[i+step]) continue;
        src[i] = src[i+step];
        queue[end++] = i;
        break;
      }
    }
    for (let j=0; j<end; j++) {
      const i = queue[j];
      for (const step of steps) {
        const next = i+step;
        if (src[next]) continue;
        src[next] = src[i];
        queue[end++] = next;
      }
    }
    for (let i=0; i<src.length; i++) if (!cover[i]) src[i] = 0;
    fg.putImageData(mask,0,0);
    bg.putImageData(pixels,0,0);
    const [px,py] = pivot;
    return {
      fg, x, y,
      restore(ctx) { ctx.drawImage(plate,x,y); },
      pose(ctx,dx,dy,angle,detail) {
        ctx.save();
        ctx.translate(px+round(dx),py+round(dy));
        ctx.rotate(angle);
        ctx.translate(-px,-py);
        ctx.drawImage(sprite,x,y);
        if (detail) detail(ctx);
        ctx.restore();
      }
    };
  }

  let beat = -1000;
  document.addEventListener("portfolio:beat", event => { beat = event.detail; });
  function portrait(image, cool) {
    const ctx = part(image, "portrait", 1448, 236, 428, 420);
    ctx.translate(-1448,-236);
    const offset = cool ? 1 : 0;
    const piece = (pivot,outline) => joint(image, outline.map(([x,y])=>[x+offset,y]),pivot);
    const head = piece([1653,476],[
      [1532,361],[1541,364],[1549,361],[1559,351],[1553,351],[1542,343],
      [1538,329],[1543,334],[1546,338],[1555,338],[1566,334],[1559,328],
      [1558,318],[1562,307],[1565,317],[1574,321],[1580,321],[1583,313],
      [1593,302],[1609,295],[1624,283],[1646,276],[1669,276],[1674,279],
      [1684,275],[1695,275],[1705,268],[1716,264],[1727,264],[1741,270],
      [1747,276],[1760,280],[1775,292],[1783,304],[1784,329],[1779,337],
      [1771,341],[1778,356],[1778,378],[1774,384],[1769,387],[1773,393],
      [1769,402],[1760,423],[1751,424],[1752,439],[1760,445],[1760,451],
      [1753,449],[1747,442],[1743,449],[1745,458],[1740,458],[1739,454],
      [1732,462],[1732,472],[1729,474],[1733,484],[1642,484],
      [1618,490],[1580,491],[1572,484],[1569,474],[1572,460],[1569,453],
      [1571,440],[1566,435],[1570,428],[1561,427],[1557,420],[1553,400],
      [1570,395],[1568,391],[1570,374],[1558,384],[1556,390],[1553,386],
      [1555,376],[1559,372],[1550,373],[1541,369]
    ]);
    // Carry the neck shading a little further under the raised collar.
    head.fg.drawImage(image,1622+offset,476,104,1,1622+offset-head.x,477-head.y,104,17);
    const jacket = piece([1591,633],[
      [1464,639],[1474,615],[1497,576],[1515,553],[1534,541],[1544,537],
      [1545,530],[1555,519],[1566,515],[1572,505],[1588,497],[1610,491],
      [1624,488],[1657,480],[1690,478],[1735,479],[1755,474],[1778,474],
      [1790,479],[1801,493],[1802,510],[1819,518],[1824,529],[1825,536],
      [1844,547],[1856,566],[1857,584],[1610,640],[1597,650],[1530,622],
      [1533,598],[1513,612],[1491,626]
    ]);
    // Keep the seat and the forearm in front of the rising shoulders.
    ctx.beginPath();
    for (const [x,y] of [[1448,236],[1876,236],[1876,564],[1810,567],[1765,569],[1710,573],
      [1670,582],[1646,592],[1627,604],[1614,618],[1596,653],[1512,653],[1520,610],[1497,628],[1464,638],[1448,642]]) ctx.lineTo(x,y);
    ctx.clip();
    const ease = v => .5-.5*cos(PI*clamp(v));
    function glance(t,start,hold) {
      return ease((t-start)/.62)-ease((t-start-hold)/.86);
    }
    let previous = "";
    return t => {
      const clock = t%15.6;
      const breath = -.5-.5*sin(1.47*t-.9);
      const down = Math.max(glance(t,pet,.9),glance(clock,.8,1.04)+glance(clock,9.7,1.55));
      const up = (1-down)*(glance(clock,4.35,1.82)+glance(clock,12.85,1.1));
      const tap = (last-beat)/1000;
      const pulse = tap<-.22 || tap>.43 ? 0 : .5+.5*cos((tap-.105)*PI/.325);
      const tilt = round((.011*sin(t*2.15)-.061*down+.049*up-.033*pulse)*240)/240;
      const lift = round(4*breath + down - up);
      const lean = round(-3*down+2*up+sin(.88*t));
      const bob = round(3*pulse+sin(t*1.03)+down-up);
      const playing = tap>=-.28 && tap<.61;
      const key = [lift,lean,tilt,bob,playing,round(pulse*6)].join("/");
      if (key===previous) return;
      previous = key;
      ctx.clearRect(1448,236,428,420);
      head.restore(ctx);
      jacket.restore(ctx);
      ctx.drawImage(image,1529,476,38,20,1585,476,42,20);
      head.pose(ctx,lean,lift+bob,tilt, glass => {
        // Light from the moving code reflects inside the spectacle frame.
        glass.fillStyle = cool ? "#89edff80" : "#ffd3ac88";
        const line = 1562+offset+round(2*sin(t*3));
        glass.fillRect(line,407,6,2);
        glass.fillRect(line+2,411,4,1);
        if (!playing) return;
        glass.fillStyle = cool ? "#6cddff" : "#ffa362";
        glass.globalAlpha = .45+.5*pulse;
        for (let i=0; i<5; i++) {
          const h = 2+2*round(pulse*(2+1.5*sin(9*t+i*1.9)));
          glass.fillRect(1612+offset+i*4,406-h/2,2,h);
        }
      });
      polygon(ctx,cool ? "#0a1238" : "#151740",[[1468,639],[1498,616],[1531,591],[1495,638]]);
      jacket.pose(ctx,lean,lift,0);
    };
  }

  // The editor supplies actual key times, including spaces and pauses.
  // Assign QWERTY columns to the fingers visible from this angle.
  const strokes = [-1,-1,-1,-1,-1];
  const columns = ["qaz1","wsxe23","frvtgcb45d"," "];
  function press(key, at) {
    const i = columns.findIndex(keys=>keys.includes(key.toLowerCase()));
    strokes[i<0 ? 4 : i] = at;
  }

  function hands(image, cool) {
    const ctx = part(image, "hands", 1260, 620, 201, 88);
    ctx.translate(-1260, -620);
    const offset = cool ? 1 : 0;
    const hand = (pivot,outline) => joint(image,outline.map(([x,y])=>[x+offset,y]),pivot,2);
    const left = hand([1338,681],[
      [1275,677],[1277,668],[1283,661],[1282,658],[1293,645],[1299,645],
      [1304,639],[1313,639],[1319,644],[1322,639],[1330,639],[1336,644],
      [1340,645],[1361,670],[1349,672],[1331,683],[1323,698],[1316,697],
      [1298,678],[1289,670],[1283,677]
    ]);
    const right = hand([1442,660],[
      [1370,661],[1384,645],[1390,638],[1395,638],[1401,632],[1409,632],
      [1415,635],[1419,633],[1425,633],[1436,638],[1448,647],[1442,654],
      [1442,670],[1427,670],[1413,678],[1388,674],[1384,671],[1385,667],
      [1392,664],[1412,667],[1416,664],[1407,653],[1391,651],[1378,662]
    ]);
    function finger(palm,pivot,outline) {
      const digit = hand(pivot,outline);
      palm.fg.globalCompositeOperation = "destination-out";
      polygon(palm.fg,"#000",outline.map(([x,y])=>[x+offset-palm.x,y-palm.y]));
      palm.fg.globalCompositeOperation = "source-over";
      palm.fg.fillStyle = cool ? "#8c5476" : "#dd695d";
      palm.fg.fillRect(pivot[0]-palm.x-3,pivot[1]-palm.y-4,9,10);
      return digit;
    }
    const pinky = finger(left,[1304,668],[
      [1275,677],[1277,668],[1283,661],[1290,659],[1306,665],[1302,676],
      [1289,670],[1283,677]
    ]);
    const index = finger(right,[1399,647],[
      [1370,661],[1384,645],[1390,638],[1395,638],[1404,641],[1402,654],
      [1391,651],[1378,662]
    ]);
    let previous = "";
    return t => {
      const [a,b,c,space,d] = strokes.map(at=>round(5*clamp(1-Math.abs(t-at-.045)/.098)));
      const l = Math.max(a,b,c), r = Math.max(space,d);
      const key = [a,b,c,space,d].join("/");
      if (key===previous) return;
      previous = key;
      ctx.clearRect(1260,620,201,88);
      left.restore(ctx);
      right.restore(ctx);
      ctx.fillStyle = cool ? "#72ebff" : "#ffd460";
      for (const [x,y,amount] of [[1276,678,a],[1284,663,b],[1302,649,c],[1385,674,space],[1371,662,d]]) {
        ctx.globalAlpha = amount/5;
        ctx.fillRect(x-4,y,9,2);
        ctx.fillRect(x-2,y+2,8,2);
      }
      ctx.globalAlpha = 1;
      left.pose(ctx,(c-a)*.44,round(l*.4)-1,.048-.009*l, palm => {
        pinky.pose(palm,0,0,.045-.026*a);
      });
      right.pose(ctx,-d*.35,round(r*.4)-1,.042-.008*r, palm => {
        index.pose(palm,0,0,.075-.034*d);
      });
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
    const draw = [sky, steam, ears, editor, platformer, portrait, hands].map(make => make(image,cool));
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
