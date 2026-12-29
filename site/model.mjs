export const mins=[0,10,20],maxs=[100,150,200],steps=[10,25,50];
export const defaults={min:0,max:100,step:25,value:"0.5"};
export const presets={
  quarter:{...defaults},
  offset:{min:10,max:100,step:25,value:"0.6"},
  coarse:{min:20,max:150,step:50,value:"1.2"},
  fine:{min:0,max:200,step:10,value:"1.3"}
};
export const decimal=c=>String(c/100);
export function ticks(s){
  if(!mins.includes(s.min)||!maxs.includes(s.max)||!steps.includes(s.step))
    throw new RangeError("Unknown bounded configuration");
  const count=Math.floor((s.max-s.min)/s.step);
  return Array.from({length:count+1},(_,i)=>s.min+i*s.step);
}
export function inspect(s){
  const grid=ticks(s);
  if(s.value.trim()==="")return {valid:false,reason:"Required",nearest:null,grid};
  const n=Number(s.value)*100;
  if(!Number.isFinite(n))return {valid:false,reason:"Not numeric",nearest:null,grid};
  const c=Math.round(n);
  const exact=Math.abs(n-c)<1e-8;
  const normalized=exact?c:n;
  const index=Math.max(0,Math.min(grid.length-1,Math.round((normalized-s.min)/s.step)));
  const nearest=grid[index];
  const reason=n<s.min-1e-8?"Below minimum":n>s.max+1e-8?"Above maximum":
    !exact||(c-s.min)%s.step!==0?"Off the step grid":"On the step grid";
  return {valid:reason==="On the step grid",reason,nearest,grid,cents:exact?c:null};
}
export function position(c,s){return 20+(c-s.min)*360/(s.max-s.min)}
