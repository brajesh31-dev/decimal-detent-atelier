import {defaults,presets,decimal,inspect,position} from "./model.mjs";
const $=id=>document.getElementById(id);
const form=$("proof-form"),number=$("number");
let applied={...defaults},history=[];
function read(){
  return {min:Number($("min").value),max:Number($("max").value),
    step:Number($("step").value),value:number.value};
}
function constraints(){
  const s=read();
  number.min=decimal(s.min);number.max=decimal(s.max);number.step=decimal(s.step);
}
function sync(){
  constraints();
  const s=read(),r=inspect(s),v=number.validity;
  $("native-value").textContent=Number.isFinite(number.valueAsNumber)?
    String(number.valueAsNumber):"NaN";
  $("form-value").textContent=new FormData(form).get("reading")||"(empty)";
  $("native-valid").textContent=number.checkValidity()?"Valid":"Invalid";
  $("flags").textContent=["valueMissing","rangeUnderflow","rangeOverflow",
    "stepMismatch","badInput"].filter(k=>v[k]).join(", ")||"None";
  $("model").textContent=r.reason;
  $("nearest").textContent=r.nearest===null?"—":decimal(r.nearest);
  $("snap").disabled=r.nearest===null;
  $("apply").disabled=!v.valid||!r.valid;
  $("draft-status").textContent=JSON.stringify(s)===JSON.stringify(applied)?
    "Applied settings":"Draft not applied";
}
function set(s){
  for(const k of ["min","max","step"])$(k).value=s[k];
  constraints();number.value=s.value;sync();
}
function render(){
  const r=inspect(applied),g=$("ticks");
  g.replaceChildren();
  for(const c of r.grid){
    const line=document.createElementNS("http://www.w3.org/2000/svg","line");
    const x=position(c,applied);
    for(const [k,v] of Object.entries({x1:x,x2:x,y1:45,y2:78}))line.setAttribute(k,v);
    line.dataset.cents=c;g.append(line);
  }
  $("pointer").setAttribute("cx",position(r.cents,applied));
  $("applied-value").textContent=applied.value;
  $("applied-config").textContent=[applied.min,applied.max,applied.step].map(decimal).join(" / ");
  $("tick-count").textContent=r.grid.length;
  $("undo").disabled=history.length===0;
  set(applied);
}
form.addEventListener("input",sync);form.addEventListener("change",sync);
form.addEventListener("submit",e=>e.preventDefault());
$("snap").addEventListener("click",()=>{
  const r=inspect(read());if(r.nearest!==null)number.value=decimal(r.nearest);
  sync();
});
$("apply").addEventListener("click",()=>{
  const s=read();if(!number.reportValidity()||!inspect(s).valid)return;
  if(JSON.stringify(s)!==JSON.stringify(applied)){history.push({...applied});applied=s}
  render();
});
$("restore").addEventListener("click",()=>set(applied));
$("undo").addEventListener("click",()=>{if(history.length)applied=history.pop();render()});
$("reset").addEventListener("click",()=>{history=[];applied={...defaults};render()});
const chosen=new URL(location.href).searchParams.get("study");
if(Object.hasOwn(presets,chosen))applied={...presets[chosen]};
render();
