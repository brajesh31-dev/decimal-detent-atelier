import assert from "node:assert/strict";
import test from "node:test";
import {mins,maxs,steps,defaults,inspect,ticks,position} from "../site/model.mjs";
test("All cent values for each bounded configuration against explicit list oracle",()=>{
  let n=0;
  for(const min of mins)for(const max of maxs)for(const step of steps){
    const grid=[];
    for(let c=min;c<=max;c++)if((c-min)%step===0)grid.push(c);
    for(let c=-10;c<=210;c++){
      const s={min,max,step,value:String(c/100)};
      const r=inspect(s);
      const close=[...grid].sort((a,b)=>Math.abs(c-a)-Math.abs(c-b)||b-a)[0];
      assert.equal(r.valid,grid.includes(c));
      assert.equal(r.nearest,close);
      assert.deepEqual(r.grid,grid);
      n++;
    }
  }
  assert.equal(n,5967);
});
test("Default, offset step base, tie upward, required and endpoints",()=>{
  assert.deepEqual(ticks(defaults),[0,25,50,75,100]);
  assert.equal(position(50,defaults),200);
  const s={min:10,max:100,step:25,value:"0.5"};
  assert.equal(inspect(s).valid,false);assert.equal(inspect(s).nearest,60);
  assert.equal(inspect({...s,value:"0.475"}).nearest,60);
  assert.equal(inspect({...s,value:""}).reason,"Required");
  assert.equal(inspect({...s,value:"0"}).reason,"Below minimum");
  assert.equal(inspect({...s,value:"1.1"}).reason,"Above maximum");
});

test("Half-cent midpoints use the higher detent without binary rounding drift",()=>{
  let n=0;
  for(const min of mins)for(const max of maxs)for(const step of steps){
    const grid=[];
    for(let c=min;c<=max;c++)if((c-min)%step===0)grid.push(c);
    for(let half=-20;half<=420;half++){
      const s={min,max,step,value:String(half/200)};
      const close=[...grid].sort((a,b)=>Math.abs(half-2*a)-Math.abs(half-2*b)||b-a)[0];
      const r=inspect(s);
      assert.equal(r.nearest,close);
      assert.equal(r.valid,half%2===0&&grid.includes(half/2));
      assert.deepEqual(r.grid,grid);n++;
    }
  }
  assert.equal(n,11907);
  const cfg={min:20,max:100,step:25};
  assert.equal(inspect({...cfg,value:"0.575"}).nearest,70);
  assert.equal(inspect({...cfg,value:"0.574999999999"}).nearest,45);
  assert.equal(inspect({...cfg,value:"0.575000000001"}).nearest,70);
});
