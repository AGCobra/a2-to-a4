const assert=require("node:assert/strict");
const {cuts}=require("./docs/pdf.js");
assert.equal(cuts.length,6);
for (const [x,y,w,h] of cuts) {
  assert(Math.min(w,h)<=200 && Math.max(w,h)<=287);
  assert(x>=0 && y>=0 && x+w<=420 && y+h<=594);
}
// On every horizontal and vertical line there must be a chain of crops
// from one edge to the other with at least 10 mm shared at each join.
for (const flip of [false,true]) {
  const spans=cuts.map(([x,y,w,h])=>flip?[y,x,h,w]:[x,y,w,h]);
  for (let z=0;z<(flip?420:594);z++) {
    let edge=0;
    const active=spans.filter(([x,y,w,h])=>y<=z && z<y+h).sort((u,v)=>u[0]-v[0]);
    for (const [x,y,w] of active) {
      if (x+w>edge) {
        assert(edge?x<=edge-10:x===0);
        edge=x+w;
      }
    }
    assert.equal(edge,flip?594:420);
  }
}
console.log("Six cuts validated across 1,014 cross-sections.");
