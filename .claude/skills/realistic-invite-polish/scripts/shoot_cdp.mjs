// CDP screenshot driver for template previews (no Playwright needed).  usage: node shoot_cdp.mjs plan.json
// 1. Start a headless Chrome once (absolute Windows profile path):
//    "C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --remote-debugging-port=9555 --user-data-dir=<abs scratch dir>/prof --hide-scrollbars --mute-audio about:blank
// 2. Serve public/:  python -m http.server 5599  (from public/)
// 3. plan: { out, width:390, height:844, dpr:2, reduce?:bool, steps:[{goto, after}, {wait}, {eval, print}, {shot, el?, jpg?}] }
//    Covers: dpr 1.3846 gives 540x1169 directly. The browser cache is disabled, so CSS edits always show.
import fs from "node:fs";
import path from "node:path";

const plan = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const port = Number(process.env.CDP_PORT || 9555);
const chrome = { kill() {} };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ver;
for (let i = 0; i < 50; i++) { try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(ver.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0; const pend = new Map(); const logs = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { const { res, rej } = pend.get(m.id); pend.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
  else if (m.method === "Runtime.exceptionThrown") logs.push("EXC " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  else if (m.method === "Runtime.consoleAPICalled" && (m.params.type === "error" || m.params.type === "warning" || m.params.type === "log")) logs.push(m.params.type + " " + m.params.args.map((a) => a.value ?? a.description).join(" "));
});
const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const { targetId } = await send("Target.createTarget", { url: "about:blank" });
const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);
await S("Page.enable"); await S("Runtime.enable"); await S("Network.enable"); await S("Network.setCacheDisabled", { cacheDisabled: true });
const W = plan.width || 390, H = plan.height || 844, DPR = plan.dpr || 2;
await S("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: DPR, mobile: true });
await S("Emulation.setTouchEmulationEnabled", { enabled: true });
if (plan.reduce) await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
const ev = async (expr) => { const r = await S("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) logs.push("EVAL " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result?.value; };
fs.mkdirSync(plan.out, { recursive: true });
for (const s of plan.steps) {
  if (s.goto) { await S("Page.navigate", { url: s.goto }); await sleep(s.after ?? 2500); }
  else if (s.wait) await sleep(s.wait);
  else if (s.eval) { const v = await ev(s.eval); if (s.print) console.log("eval:", JSON.stringify(v)); }
  else if (s.shot) {
    let clip;
    if (s.el) {
      const r = await ev(`(()=>{const e=document.querySelector(${JSON.stringify(s.el)}); if(!e) return null; const b=e.getBoundingClientRect(); return {x:b.left+scrollX,y:b.top+scrollY,width:b.width,height:b.height};})()`);
      if (!r) { logs.push("no el " + s.el); continue; }
      clip = { ...r, scale: 1 };
    }
    const r = await S("Page.captureScreenshot", { format: s.jpg ? "jpeg" : "png", quality: 88, ...(clip ? { clip, captureBeyondViewport: true } : {}) });
    fs.writeFileSync(path.join(plan.out, s.shot + (s.jpg ? ".jpg" : ".png")), Buffer.from(r.data, "base64"));
  }
}
if (logs.length) console.log(logs.slice(0, 40).join("\n"));
await send("Target.closeTarget", { targetId });
ws.close();
setTimeout(() => process.exit(0), 300);
