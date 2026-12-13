// Continue the view from the desk below the contact links. Static at rest.
(() => {
  const canvas=document.querySelector(".horizon"), ctx=canvas.getContext("2d");
  if (!ctx) return;
  function paint() {
    const night=document.documentElement.hasAttribute("data-night");
    const width=Math.max(300,Math.round(canvas.clientWidth/2));
    canvas.width=width;
    const h=canvas.height=192;
    const sun=width*.77;
    let seed=217;
    function random(n) {
      seed=(16807*seed)%2147483647;
      return Math.floor((seed-1)/2147483646*n);
    }
    function rect(x,y,w,h,ink) {
      ctx.fillStyle=ink;
      ctx.fillRect(Math.floor(x),Math.floor(y),w,h);
    }
    const sky=ctx.createRadialGradient(sun,157,6,sun,157,240);
    const colors=night?["#4774aa","#203d7b","#141933","#0b0c16"]:["#ffac69","#bb4961","#381f49","#0b0c16"];
    colors.forEach((v,i)=>sky.addColorStop([0,.23,.55,1][i],v));
    rect(0,0,width,h,sky);
    for(let i=0;i<width*.14;i++) {
      const x=random(width),y=random(125),k=random(80);
      rect(x,y,1,1,`rgba(211,212,248,${k/100})`);
    }
    for (let n=0; n<39; n++) {
      const x=sun+random(344)-172, y=75+random(74);
      rect(x,y,8+random(40),1,night?"#589af522":"#ffa07524");
    }
    const palette=night?["#222e59","#141f3e","#10162d","#090b16"]:["#713553","#392340","#211932","#0c0c18"];
    const lights=night?["#8b95de","#48c0ec","#58e4f3"]:["#f58968","#fec673","#ff9665"];
    for(let layer=0;layer<4;layer++) {
      const ink=palette[layer];
      for(let x=-15;x<width;) {
        const w=9+random(17)+layer*6;
        const height=26+random(38)+(layer===0?random(29):0)-layer*4;
        const y=h-height;
        rect(x,y,w,height,ink);
        rect(x+3,y-3,w-7,4,ink);
        if(random(5)===0) {
          rect(x+6,y-12,1,12,ink);
          rect(x+6,y-12,1,1,lights[0]);
        }
        ctx.globalAlpha=.6-layer*.11;
        for(let i=2;i<w-2;i+=3+layer) {
          for(let j=3;j<height;j+=4+layer) if(random(5)===0) rect(x+i,y+j,1+layer%2,2,lights[random(3)]);
        }
        ctx.globalAlpha=1;
        x+=w+random(3);
      }
    }
    const roof=Math.floor(sun+12),black="#090a15";
    rect(roof-28,121,62,71,black);
    rect(roof-30,119,66,2,black);
    rect(roof-29,118,64,1,night?"#467da6":"#ba5965");
    // Aerial and the cat from the window, seen from the other side.
    rect(roof+22,84,1,35,black);
    rect(roof+13,88,20,1,black);
    for(let x=14;x<34;x+=5) rect(roof+x,85,1,7,black);
    const cat=["#        #","##      ##","##########","##########","##########"," ######## ","  ######  "," #######  "," ######## "," ######## "," #########","##########","##########","###########  #####"," #############  #","  #########"];
    cat.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==="#")rect(roof-7+x,103+y,1,1,black);}));
    const shade=ctx.createLinearGradient(0,0,width,0);
    shade.addColorStop(0,"#0b0c16");
    shade.addColorStop(.4,"#0b0c16ed");
    shade.addColorStop(.72,"#0b0c1600");
    rect(0,0,width,h,shade);
  }
  document.addEventListener("portfolio:scene",paint);
  if ("ResizeObserver" in window) new ResizeObserver(paint).observe(canvas);
  paint();
})();
