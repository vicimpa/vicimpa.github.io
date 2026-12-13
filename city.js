// Orthographic view of central Vespera. The footprints, heights, centre lines
// and trees come from City Labs. Only the palette and the projection live here.
function drawVespera(ctx, data, angle, night) {
  const {limit, blocks, roads, trees} = data;
  const {sin, cos, round, abs} = Math;
  const c = cos(angle), s = sin(angle);
  const depth = (x,y) => x*s + y*c;
  function point([x,y],z=0) {
    return [320+x*c-y*s, 298+depth(x,y)*.43-z*.903];
  }
  function path(vertices, fill, line, width=1) {
    ctx.beginPath();
    for (const p of vertices) ctx.lineTo(...p);
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (line) {
      ctx.strokeStyle = line;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function dot(pos, color, size=1, h=size) {
    ctx.fillStyle=color;
    ctx.fillRect(round(pos[0]),round(pos[1]),size,h);
  }
  const warm = night ? "#85ceff" : "#ffbc83";
  const cool = night ? "#6288bc" : "#8a7aad";
  const walls = night
    ? [["#142341","#263c69","#4e7395"],["#13283d","#244a62","#4f95a5"],["#1b254d","#333c70","#6d7fab"]]
    : [["#342944","#784256","#bf7260"],["#252840","#44426c","#a36c7a"],["#222d43","#425270","#a58288"]];
  ctx.clearRect(0,0,640,456);
  // The cut edge of the model, with the original roads at street level.
  const quad = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[x*limit,y*limit]);
  for (const [z,color] of [[-13,"#12162c"],[-8,night?"#1a2e47":"#3f2a41"],[0,night?"#1d3051":"#42344d"]]) {
    path(quad.map(p=>point(p,z)),color,z===0 ? cool : null);
  }
  for (const [size,road] of roads) {
    const points=road.map(p=>point(p));
    path(points,null,night?"#344763":"#624659",size+1);
    path(points,null,"#181b32",size-1);
    ctx.setLineDash([3,5]);
    path(points,null,warm,.6);
    ctx.setLineDash([]);
  }
  for (const tree of trees) {
    const [x,y]=point(tree), h=4+round(abs(tree[0])%5);
    dot([x-2,y],"#19192c",h,2);
    dot([x-1,y-h+1],"#141a2e",2,h);
    dot([x-3,y-h],night?"#154562":"#493356",6,h-1);
    dot([x-3,y-h],night?"#267894":"#a54b63",4,h-3);
    dot([x-2,y-h-2],night?"#59b4bd":"#ff9569",3,3);
  }

  function building([x,y,parts]) {
    const id = abs(round(x*7+y*41));
    const [shade,mid,lit] = walls[id%walls.length];
    for (const [z,h,ring] of parts) {
      const bottom = ring.map(p=>point(p,z));
      const roof = ring.map(p=>point(p,z+h));
      const winding = ring.reduce((sum,[x,y],i) => {
        const [u,v] = ring[(i+1)%ring.length];
        return sum + x*v-y*u;
      },0);
      for (let i=0; i<ring.length; i++) {
        const j = (i+1)%ring.length;
        const [a,b]=roof[i], dx=roof[j][0]-a, dy=roof[j][1]-b;
        if (dx*winding>=0) continue;
        const light = dx*dy<0;
        const color = light ? mid : shade;
        path([roof[i],roof[j],bottom[j],bottom[i]],color,color,.82);
        if (abs(dx)>3 && h>7) {
          const columns=Math.max(1,round(abs(dx)/3.3));
          for (let floor=3; floor<h*.9-1; floor+=4) {
            for (let k=0; k<columns; k++) {
              const u=(k+.5)/columns;
              const noise=abs(Math.imul(id+floor*541+k*7,374761393)^(floor*61+k))%31;
              const on=noise<(night?10:5);
              const tint=on ? (noise%4===0 ? "#fff0bc" : warm) : (light ? shade : "#121b35");
              dot([a+dx*u-1,b+dy*u+floor],tint,2,id%3===0?2:1);
            }
          }
        }
        if (light && h>4) path([roof[i],bottom[i]],null,lit,1.15);
      }
      path(roof,lit,lightEdge(h),.8);
      if (h>10 && ring.length===4) {
        const small=ring.map(([a,b])=>point([x+(a-x)*.67,y+(b-y)*.67],z+h+.2));
        path(small,mid,lit);
      }
    }
    const height=parts.reduce((max,[z,h])=>Math.max(max,z+h),0);
    if (height>150) dot(point([x,y],height+1),"#ff694f",2);
    function lightEdge(h) { return h>9 ? warm : cool; }
  }
  const order=[...blocks].sort(([x,y],[u,v])=>depth(x-u,y-v));
  for (const block of order) building(block);
}
