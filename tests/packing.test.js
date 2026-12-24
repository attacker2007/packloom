const test=require('node:test');
const assert=require('node:assert/strict');
const {dims,overlap,fits,findSpot}=require('../packing.js');
const piece=(id,w,h,x=0,y=0,rot=false)=>({id,w,h,x,y,rot});
test('rotation swaps dimensions',()=>assert.deepEqual(dims(piece('a',8,4,0,0,true)),[4,8]));
test('touching edges are allowed and overlaps are rejected',()=>{
  const a=piece('a',5,5), b=piece('b',5,5,5,0);
  assert.equal(overlap(a,b),false);
  assert.equal(overlap(a,{...b,x:4}),true);
});
test('fit checks boundaries and ignores the same item',()=>{
  const a=piece('a',5,5);
  assert.equal(fits(a,{w:5,h:5},[a]),true);
  assert.equal(fits({...a,x:1},{w:5,h:5},[]),false);
  assert.equal(fits({...a,y:-1},{w:5,h:5},[]),false);
});
test('findSpot rotates when needed',()=>{
  const s=findSpot(piece('a',8,3),{w:3,h:8},[]);
  assert.equal(s.rot,true);assert.equal(fits(s,{w:3,h:8},[]),true);
});
test('findSpot fills an adjacent gap and rejects full boxes',()=>{
  const a=piece('a',5,5), b=piece('b',5,5);
  const s=findSpot(b,{w:10,h:5},[a]);
  assert.equal(s.x,5);assert.equal(s.y,0);
  assert.equal(findSpot(b,{w:5,h:5},[a]),null);
});
