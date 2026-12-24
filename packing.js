// Shared geometry for the browser and the Node test runner.
((root) => {
  'use strict';
  const dims = i => i.rot ? [i.h,i.w] : [i.w,i.h];
  function overlap(a,b) {
    const [aw,ah]=dims(a), [bw,bh]=dims(b);
    return a.x < b.x+bw && a.x+aw > b.x && a.y < b.y+bh && a.y+ah > b.y;
  }
  function fits(i,b,others) {
    const [w,h]=dims(i);
    return i.x>=0 && i.y>=0 && i.x+w<=b.w && i.y+h<=b.h && !others.some(o=>o.id!==i.id && overlap(i,o));
  }
  function findSpot(i,b,others) {
    const xs=[...new Set([0,...others.map(o=>o.x+dims(o)[0])])].sort((a,b)=>a-b);
    const ys=[...new Set([0,...others.map(o=>o.y+dims(o)[1])])].sort((a,b)=>a-b);
    for(const y of ys) for(const x of xs) for(const rot of [i.rot,!i.rot]) {
      const candidate={...i,x,y,rot};
      if(fits(candidate,b,others)) return candidate;
    }
    return null;
  }
  const api={dims,overlap,fits,findSpot};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.PackloomPacking=api;
})(globalThis);
