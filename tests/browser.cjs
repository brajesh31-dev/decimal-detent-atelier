const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/decimal-detent-atelier/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const requests=[];
  page.on("request",r=>requests.push({method:r.method(),url:r.url()}));
  async function native(value,min,max,step,flag,model,nearest){
    const s=await l("number").evaluate(e=>({value:e.value,
      number:Number.isFinite(e.valueAsNumber)?e.valueAsNumber:null,
      min:e.min,max:e.max,step:e.step,required:e.required,valid:e.checkValidity(),
      flags:["valueMissing","rangeUnderflow","rangeOverflow","stepMismatch","badInput"]
        .filter(k=>e.validity[k]),entry:new FormData(e.form).get("reading")}));
    assert.equal(s.value,value);assert.equal(s.entry,value);
    assert.equal(s.number,value===""?null:Number(value));
    assert.deepEqual([s.min,s.max,s.step,s.required],[min,max,step,true]);
    assert.equal(s.valid,flag==="None");
    assert.equal(s.flags.join(", ")||"None",flag);
    await text("native-value",value===""?"NaN":String(Number(value)));
    await text("form-value",value||"(empty)");await text("flags",flag);
    await text("model",model);await text("nearest",nearest);
  }
  async function applied(value,min,max,step,grid){
    await text("applied-value",value);await text("tick-count",grid.length);
    const lines=await l("ticks").locator("line").evaluateAll(es=>es.map(e=>({
      v:Number(e.dataset.cents),x1:Number(e.getAttribute("x1")),
      x2:Number(e.getAttribute("x2")),len:e.getTotalLength(),
      stroke:getComputedStyle(e).stroke
    })));
    assert.deepEqual(lines.map(e=>e.v),grid);
    for(const [i,e] of lines.entries()){
      const x=20+(grid[i]-min)*360/(max-min);
      assert.ok(Math.abs(e.x1-x)<.00001&&e.x1===e.x2&&e.len>0&&e.stroke!=="none");
    }
    const x=20+(Number(value)*100-min)*360/(max-min);
    assert.ok(Math.abs(Number(await l("pointer").getAttribute("cx"))-x)<.00001);
    assert.ok(await l("pointer").isVisible());
    await text("applied-config",[min,max,step].map(n=>String(n/100)).join(" / "));
  }
  await native("0.5","0","1","0.25","None","On the step grid","0.5");
  await applied("0.5",0,100,25,[0,25,50,75,100]);
  await l("number").focus();await page.keyboard.press("ArrowUp");
  await native("0.75","0","1","0.25","None","On the step grid","0.75");
  await applied("0.5",0,100,25,[0,25,50,75,100]);
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await applied("0.75",0,100,25,[0,25,50,75,100]);
  await l("min").selectOption("10");
  await native("0.75","0.1","1","0.25","stepMismatch","Off the step grid","0.85");
  assert.equal(await l("apply").isDisabled(),true);
  await l("snap").click();await native("0.85","0.1","1","0.25","None",
    "On the step grid","0.85");
  await l("apply").click();await applied("0.85",10,100,25,[10,35,60,85]);
  await l("number").fill("");await native("","0.1","1","0.25","valueMissing","Required","—");
  await l("number").fill("0.1");await l("restore").click();
  await applied("0.85",10,100,25,[10,35,60,85]);
  await l("number").fill("0.9");
  await native("0.9","0.1","1","0.25","stepMismatch","Off the step grid","0.85");
  await l("number").fill("-0.15");
  await native("-0.15","0.1","1","0.25","rangeUnderflow","Below minimum","0.1");
  await l("number").fill("1.1");
  await native("1.1","0.1","1","0.25","rangeOverflow","Above maximum","0.85");
  await l("undo").click();await applied("0.75",0,100,25,[0,25,50,75,100]);
  await l("reset").click();await applied("0.5",0,100,25,[0,25,50,75,100]);
  assert.equal(await l("undo").isDisabled(),true);await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=coarse"]').click();
  await applied("1.2",20,150,50,[20,70,120]);
  await l("max").selectOption("200");await l("step").selectOption("10");
  await l("apply").click();await applied("1.2",20,200,10,
    Array.from({length:19},(_,i)=>20+i*10));
  await l("max").selectOption("100");await l("step").selectOption("25");
  await l("number").fill("0.575");
  await native("0.575","0.2","1","0.25","stepMismatch","Off the step grid","0.7");
  assert.equal(await l("apply").isDisabled(),true);
  await applied("1.2",20,200,10,Array.from({length:19},(_,i)=>20+i*10));
  await l("snap").click();await native("0.7","0.2","1","0.25","None","On the step grid","0.7");
  await l("apply").click();await applied("0.7",20,100,25,[20,45,70,95]);
  assert.ok(requests.every(r=>r.method==="GET"&&r.url.startsWith(url)));
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1280])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted decimal number journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
