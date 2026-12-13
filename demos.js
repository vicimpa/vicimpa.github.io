(() => {
  "use strict";
  const night = () => document.documentElement.hasAttribute("data-night");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const all = (root, selector) => [...root.querySelectorAll(selector)];
  const theme = fn => {
    document.addEventListener("portfolio:scene",fn);
    fn();
  };
  function visible(element, fn, margin = "0px") {
    let inView = !("IntersectionObserver" in window);
    const refresh = () => fn(inView && !document.hidden && !element.closest("[hidden]"));
    if (!inView) new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      refresh();
    }, {rootMargin: margin}).observe(element);
    document.addEventListener("visibilitychange",refresh);
    document.addEventListener("portfolio:filter",refresh);
    refresh();
  }

  // Keep the original screenshots as fallbacks while loading the two source files.
  function example(selector, url, start) {
    const figure = document.querySelector(selector);
    if (!figure) return;
    let loaded = false;
    visible(figure, async active => {
      if (!active || loaded) return;
      loaded = true;
      try {
        const response = await fetch(url);
        if (!response.ok) throw Error(response.statusText);
        start(figure, await response.json());
        figure.querySelector("img").hidden = true;
        figure.querySelector("canvas").hidden = false;
      } catch {
        loaded = false;
      }
    }, "460px");
  }

  for (const gallery of all(document,".gallery")) {
    const shots = all(gallery,".shot"), choices = all(gallery,"button");
    function select(i) {
      shots.forEach((shot,j)=>{shot.hidden = i!==j;});
      choices.forEach((button,j)=>button.setAttribute("aria-pressed",String(i===j)));
    }
    theme(()=>select(night()?1:0));
    choices.forEach((button,i)=>button.addEventListener("click",()=>select(i)));
    gallery.querySelector("figcaption").hidden = false;
  }

  // Read the same linked cels, offsets and opacity as the Pixprite document.
  example(".beacon","/assets/work/beacon.pixprite",(figure,doc)=>{
    const canvas=figure.querySelector("canvas"), ctx=canvas.getContext("2d");
    const bitmaps=new Map(doc.images.map(({id,w,h,d})=>{
      const cel=document.createElement("canvas");
      cel.width=w; cel.height=h;
      const bytes=Uint8ClampedArray.from(atob(d),ch=>ch.charCodeAt(0));
      cel.getContext("2d").putImageData(new ImageData(bytes,w,h),0,0);
      return [id,cel];
    }));
    const play=figure.querySelector(".run"), frames=all(figure,".frames button");
    let index=0, timer, running=!reduced.matches, onScreen=false;
    function draw(i) {
      index=i;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      for (const layer of doc.layers) {
        if (!layer.visible) continue;
        let cel=layer.cels[i];
        if (cel.link!==undefined) cel=layer.cels[cel.link];
        ctx.globalAlpha=layer.opacity;
        ctx.drawImage(bitmaps.get(cel.image.id),cel.x,cel.y);
      }
      frames.forEach((button,j)=>button.setAttribute("aria-pressed",String(i===j)));
      schedule();
    }
    function schedule() {
      clearTimeout(timer);
      play.setAttribute("aria-pressed",String(running));
      if (running && onScreen) timer=setTimeout(()=>draw((index+1)%frames.length),doc.frames[index].duration);
    }
    frames.forEach((button,i)=>button.addEventListener("click",()=>{
      running=false;
      draw(i);
    }));
    play.addEventListener("click",()=>{running=!running; schedule();});
    visible(figure,value=>{onScreen=value; schedule();});
    reduced.addEventListener("change",()=>{running=!reduced.matches; schedule();});
    draw(0);
    figure.querySelector(".film").hidden=false;
  });

  example(".district","/assets/work/vespera.json",(figure,tile)=>{
    const canvas=figure.querySelector("canvas"), ctx=canvas.getContext("2d");
    let angle=35, start, frame;
    function draw() {
      frame=0;
      // Positive input moves the near edge right. The projection turns it left.
      drawVespera(ctx,tile,-angle*Math.PI/180,night());
      canvas.setAttribute("aria-valuenow", (Math.round(angle)%360+360)%360);
    }
    function rotate(to) {
      angle=to;
      if (!frame) frame=requestAnimationFrame(draw);
    }
    theme(draw);
    const [left,right]=all(figure,"button");
    left.addEventListener("click",()=>rotate(angle-20));
    right.addEventListener("click",()=>rotate(angle+20));
    canvas.addEventListener("pointerdown",e=>{
      if (!e.isPrimary || e.button!==0) return;
      canvas.setPointerCapture(e.pointerId);
      start={id:e.pointerId,x:e.clientX,angle};
    });
    canvas.addEventListener("pointermove",e=>{
      if (start?.id===e.pointerId) rotate(start.angle+(e.clientX-start.x)*240/canvas.clientWidth);
    });
    canvas.addEventListener("lostpointercapture",()=>{start=null;});
    canvas.addEventListener("keydown",e=>{
      const move={ArrowRight:angle+5,ArrowLeft:angle-5,ArrowUp:angle+5,ArrowDown:angle-5,Home:0,End:359};
      if (!Object.hasOwn(move,e.key)) return;
      e.preventDefault();
      rotate(move[e.key]);
    });
    figure.querySelector("figcaption").hidden=false;
  });

  // One playable octave. Draw the analyser output while notes ring out and
  // a reference cycle when silent. Never open an audio context on page load.
  function instrument(element) {
    const scope=element.querySelector("canvas"), ctx=scope.getContext("2d");
    const keyboard=element.querySelector(".keyboard");
    const keys=all(keyboard,"button"), shapes=all(element,"[data-wave]");
    const notes="awsedftgyhujk";
    const samples=new Float32Array(512);
    let wave="sine", audio, analyser, end=0, frame;
    const signal={
      sine:x=>Math.sin(2*Math.PI*x),
      triangle:x=>2/Math.PI*Math.asin(Math.sin(2*Math.PI*x)),
      sawtooth:x=>2*((x+.5)%1)-1
    };
    function plot() {
      cancelAnimationFrame(frame);
      const live=audio && audio.currentTime<end && audio.state==="running" && !reduced.matches;
      if (live) analyser.getFloatTimeDomainData(samples);
      ctx.clearRect(0,0,560,112);
      ctx.fillStyle=night()?"#8bd5ff":"#ffad72";
      let last;
      for(let x=0;x<560;x+=2) {
        const v=live ? samples[Math.floor(x*512/560)]*4 : signal[wave](x/140);
        const y=56-2*Math.round(21*Math.min(1,Math.max(-1,v)));
        ctx.fillRect(x,Math.min(last??y,y),2,Math.abs((last??y)-y)+3);
        last=y;
      }
      if (live) frame=requestAnimationFrame(plot);
    }
    function play(i) {
      try {
        if (!audio) {
          audio=new AudioContext();
          analyser=audio.createAnalyser();
          analyser.fftSize=512;
          analyser.connect(audio.destination);
        }
        if (audio.state!=="running") audio.resume().then(plot).catch(failed);
        const oscillator=audio.createOscillator(), amp=audio.createGain(), filter=audio.createBiquadFilter();
        const t=audio.currentTime;
        oscillator.type=wave;
        oscillator.frequency.value=261.626*2**(i/12);
        filter.frequency.setValueAtTime(2400,t);
        filter.frequency.exponentialRampToValueAtTime(670,t+.6);
        amp.gain.setValueAtTime(0,t);
        amp.gain.linearRampToValueAtTime(.17,t+.016);
        amp.gain.exponentialRampToValueAtTime(.0001,t+1.15);
        oscillator.connect(filter);
        filter.connect(amp);
        amp.connect(analyser);
        oscillator.start(t);
        oscillator.stop(t+1.2);
        end=t+.66;
        plot();
        keys[i].classList.add("sounding");
        setTimeout(()=>keys[i].classList.remove("sounding"),190);
      } catch { failed(); }
    }
    function failed() {element.querySelector("small").hidden=false;}
    keys.forEach((key,i)=>key.addEventListener("click",()=>play(i)));
    keyboard.addEventListener("keydown",e=>{
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      const i=notes.indexOf(e.code.replace(/^Key/,"").toLowerCase());
      if (i>=0 && e.code.startsWith("Key")) play(i);
    });
    shapes.forEach(button=>button.addEventListener("click",()=>{
      wave=button.dataset.wave;
      shapes.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
      play(0);
    }));
    theme(plot);
    element.hidden=false;
    element.previousElementSibling.hidden=true;
  }
  const synth=document.querySelector(".instrument");
  if (synth && window.AudioContext) instrument(synth);

  const plot=document.querySelector(".plot");
  if (plot) {
    const canvas=plot.querySelector("canvas"), ctx=canvas.getContext("2d");
    const frequency=plot.querySelector("input");
    function graph() {
      plot.querySelector("output").value=frequency.value;
      ctx.clearRect(0,0,620,360);
      ctx.fillStyle="#ffffff16";
      for(let x=-10;x<=10;x++) ctx.fillRect(310+x*30,0,1,360);
      for(let y=-6;y<=6;y++) ctx.fillRect(0,180+y*30,620,1);
      ctx.fillStyle="#ffffff47";
      ctx.fillRect(0,180,620,1);
      ctx.fillRect(310,0,1,360);
      ctx.fillStyle=night()?"#8bd5ff":"#ffab69";
      let last;
      for(let x=0;x<=620;x++) {
        const t=(x-310)/43, v=Math.sin(t*frequency.value)*Math.cos(t);
        const y=Math.round(180-v*132);
        ctx.fillRect(x,Math.min(y,last??y),2,Math.abs(y-(last??y))+3);
        last=y;
      }
    }
    frequency.addEventListener("input",graph);
    theme(graph);
    canvas.hidden=plot.querySelector("label").hidden=false;
    plot.querySelector("a").hidden=true;
  }

  const particles=document.querySelector(".particles");
  if (particles) {
    const canvas=particles.querySelector("canvas"), ctx=canvas.getContext("2d");
    const mark=particles.querySelector("img");
    function build() {
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(mark,0,0,48,48);
      const pixels=ctx.getImageData(0,0,48,48).data, dots=[];
      for(let i=0;i<48*48;i++) {
        const [r,g,b,a]=pixels.subarray(i*4,i*4+4);
        if (a>128) dots.push([119+(i%48)*6,26+Math.floor(i/48)*6,`rgb(${r},${g},${b})`]);
      }
      let mouse, frame, power=0;
      function draw() {
        frame=0;
        ctx.clearRect(0,0,520,335);
        for (const [x,y,color] of dots) {
          const dx=x-(mouse?.x||0),dy=y-(mouse?.y||0);
          const f=power*1800/(240+dx*dx+dy*dy);
          ctx.fillStyle=color;
          ctx.fillRect(x+Math.round(dx*f),y+Math.round(dy*f),5,5);
        }
        power*=.85;
        if (power>.01 && !reduced.matches) frame=requestAnimationFrame(draw);
      }
      canvas.hidden=particles.querySelector("figcaption").hidden=false;
      mark.hidden=true;
      canvas.addEventListener("pointermove",e=>{
        const box=canvas.getBoundingClientRect();
        mouse={x:(e.clientX-box.left)*520/box.width,y:(e.clientY-box.top)*335/box.height};
        power=1;
        if (!frame) frame=requestAnimationFrame(draw);
      });
      canvas.addEventListener("pointerleave",()=>{power=0;draw();});
      draw();
    }
    if (mark.complete && mark.naturalWidth) build();
    else mark.addEventListener("load",build,{once:true});
  }
})();
