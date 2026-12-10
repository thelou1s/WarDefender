const { spawn } = require('child_process'); const fs = require('fs'); const path = require('path');
// Preflight: a WebGL page needs headroom, and browsers leaked by an aborted run are exactly
// what eats it. Check both before we allocate anything.
{
  const { execFileSync } = require('child_process');
  try {
    const ps = +execFileSync('sysctl', ['-n', 'hw.pagesize']).toString().trim() || 16384;
    const out = execFileSync('vm_stat').toString();
    const free = (+(out.match(/Pages free:\s+(\d+)/) || [0, 0])[1]) * ps / 1048576;
    const min = +(process.env.MIN_FREE_MB || 700);
    if (free && free < min) {
      console.error('[cdp] only ' + free.toFixed(0) + ' MB free (< ' + min + ' MB). Tidy up (or restart) first;');
      console.error('[cdp] set MIN_FREE_MB=0 to run anyway.');
      process.exit(3);
    }
  } catch (e) { }
  if (!process.env.NO_SWEEP) {
    try { execFileSync('pkill', ['-9', '-f', '--user-data-dir=.*wardefender-'], { stdio: 'ignore' }); } catch (e) { }
  }
}
const SP = __dirname; const ROOT = path.dirname(__dirname); fs.mkdirSync(path.join(SP, 'shots'), { recursive: true }); const args = process.argv.slice(2); const hash = args.shift(); let size = '1440,900';
if (/^\d+,\d+$/.test(args[0])) size = args.shift();
const port = 9300 + Math.floor(Math.random() * 500);
const prof = path.join(require('os').tmpdir(), 'wardefender-chrome-' + port);
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--use-angle=' + (process.env.ANGLE || 'metal'), '--enable-gpu', '--ignore-gpu-blocklist', '--force-device-scale-factor=' + (process.env.DPR || 1), '--window-size=' + size, '--remote-debugging-port=' + port, '--user-data-dir=' + prof, '--autoplay-policy=no-user-gesture-required', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws = null, closed = false;
// Chrome is a separate process tree: if this script dies (error, timeout, SIGKILL from a
// parent) the page would keep running the render loop forever. Tear it down on every exit
// path, and leave a detached reaper in case we get SIGKILLed and cannot run a handler.
const quit = (code = 0) => {
  if (closed) return; closed = true;
  try { if (ws) ws.close(); } catch (e) { }
  try { chrome.kill('SIGKILL'); } catch (e) { }
  try { require('child_process').execFileSync('pkill', ['-9', '-f', '--', '--user-data-dir=' + prof], { stdio: 'ignore' }); } catch (e) { }
  try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { }
  process.exit(code);
};
process.on('exit', () => { try { chrome.kill('SIGKILL'); } catch (e) { } });
process.on('uncaughtException', e => { console.error('[cdp] ' + ((e && e.stack) || e)); quit(1); });
process.on('unhandledRejection', e => { console.error('[cdp] ' + ((e && e.stack) || e)); quit(1); });
process.on('SIGINT', () => quit(130));
process.on('SIGTERM', () => quit(143));
setTimeout(() => { console.error('[cdp] watchdog: still running after 10 min, closing'); quit(124); }, 600000).unref();
try {
  const reaper = 'i=0; while kill -0 ' + process.pid + ' 2>/dev/null && [ $i -lt 200 ]; do sleep 5; i=$((i+1)); done; ' +
    'pkill -9 -f -- "user-data-dir=' + prof + '" >/dev/null 2>&1';
  spawn('/bin/sh', ['-c', reaper], { detached: true, stdio: 'ignore' }).unref();
} catch (e) { }
(async () => {
  for (let i = 0; i < 50 && !ws; i++) { await sleep(150); try { const r = await fetch('http://127.0.0.1:' + port + '/json'); const j = await r.json(); const pg = j.find(t => t.type === 'page'); if (pg) ws = new WebSocket(pg.webSocketDebuggerUrl); } catch (e) { } }
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pend = new Map();
  ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } else if (m.method === 'Runtime.consoleAPICalled') { console.log('[console.' + m.params.type + ']', m.params.args.map(a => a.value !== undefined ? a.value : a.description).join(' ').slice(0, 600)); } else if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; console.log('[EXCEPTION]', (d.exception && d.exception.description || d.text).slice(0, 900), 'line', d.lineNumber); } else if (m.method === 'Log.entryAdded') { console.log('[log.' + m.params.entry.level + ']', m.params.entry.text.slice(0, 500)); } });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
  const [vw, vh] = size.split(',').map(Number), dsf = +(process.env.DPR || 1), mobile = !!process.env.MOBILE;
  const metrics = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dsf, mobile: true, screenOrientation: { type: w > h ? 'landscapePrimary' : 'portraitPrimary', angle: w > h ? 90 : 0 } });
  if (mobile) { await metrics(vw, vh); await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await send('Emulation.setEmitTouchEventsForMouse', { enabled: false }); }
  const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p[0], y: p[1], id: i })) });
  const tap = async (x, y, hold = 60) => { await touch('touchStart', [[x, y]]); await sleep(hold); await touch('touchEnd', []); };
  await send('Page.navigate', { url: process.env.PAGE || 'file://' + ROOT + '/index.html#' + hash });
  await sleep(600);
  for (const op of args) {
    const k = op.slice(0, op.indexOf(':')), v = op.slice(op.indexOf(':') + 1);
    if (k === 'save') { // save:PATH:EXPR — evaluate EXPR (a base64 string) and write the bytes
      const cut = v.indexOf(':'); const outPath = v.slice(0, cut), expr = v.slice(cut + 1);
      const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      const val = r.result && r.result.result && r.result.result.value;
      if (typeof val !== 'string') { console.error('[cdp] save: expression did not return a string'); quit(1); }
      fs.writeFileSync(outPath, Buffer.from(val, 'base64')); console.log('saved', outPath, fs.statSync(outPath).size, 'bytes');
    }
    else if (k === 'prof') { // CPU profile for v ms, self-time ranking by function
      await send('Profiler.enable'); await send('Profiler.setSamplingInterval', { interval: 200 }); await send('Profiler.start');
      await sleep(+v || 4000);
      const r = await send('Profiler.stop'); const p = r.result.profile;
      const byId = new Map(p.nodes.map(n => [n.id, n])); const self = new Map();
      const dt = p.timeDeltas || []; const counts = new Map();
      p.samples.forEach((id, i) => counts.set(id, (counts.get(id) || 0) + (dt[i] || 0)));
      for (const [id, us] of counts) {
        const n = byId.get(id); if (!n) continue; const f = n.callFrame;
        const key = (f.functionName || '(anon)') + '  ' + (f.url ? f.url.split('/').pop() : '') + ':' + (f.lineNumber + 1);
        self.set(key, (self.get(key) || 0) + us);
      }
      const total = [...self.values()].reduce((a, b) => a + b, 0) || 1;
      const rows = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25);
      console.log('profile ' + (total / 1000).toFixed(0) + 'ms total');
      for (const [k2, us] of rows) console.log('  ' + (100 * us / total).toFixed(1).padStart(5) + '%  ' + (us / 1000).toFixed(0).padStart(5) + 'ms  ' + k2);
      fs.writeFileSync(path.join(SP, 'shots', 'profile-' + Date.now() + '.json'), JSON.stringify(p));
    }
    else if (k === 'shot') { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SP, 'shots', v + '.png'), Buffer.from(r.result.data, 'base64')); console.log('shot', v); }
    else if (k === 'eval') { const r = await send('Runtime.evaluate', { expression: v, returnByValue: true, awaitPromise: true }); console.log('eval>', JSON.stringify(r.result.result.value !== undefined ? r.result.result.value : (r.result.exceptionDetails ? r.result.exceptionDetails.exception.description : r.result.result.description)).slice(0, 1500)); }
    else if (k === 'click' || k === 'move') { const [x, y] = v.split(',').map(Number); await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); if (k === 'click') { await sleep(60); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); } }
    else if (k === 'clickat' || k === 'moveat') { const r = await send('Runtime.evaluate', { expression: v, returnByValue: true }); const [x, y] = String(r.result.result.value).split(',').map(Number); console.log(k, x, y); await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); if (k === 'clickat') { await sleep(120); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); } }
    else if (k === 'tap') { const [x, y, hold] = v.split(',').map(Number); await tap(x, y, hold || 60); }
    else if (k === 'tapat') { const r = await send('Runtime.evaluate', { expression: v, returnByValue: true }); const [x, y] = String(r.result.result.value).split(',').map(Number); console.log(k, x, y); await tap(x, y); }
    else if (k === 'mdrag') {
      const [x1, y1, x2, y2] = v.split(',').map(Number);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x1, y: y1 });
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x1, y: y1, button: 'left', buttons: 1, clickCount: 1 });
      for (let i = 1; i <= 8; i++) { await sleep(18); await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x1 + (x2 - x1) * i / 8, y: y1 + (y2 - y1) * i / 8, button: 'left', buttons: 1 }); }
      await sleep(40); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x2, y: y2, button: 'left', buttons: 0, clickCount: 1 });
    }
    else if (k === 'drag') { const [x1, y1, x2, y2] = v.split(',').map(Number); await touch('touchStart', [[x1, y1]]); for (let i = 1; i <= 8; i++) { await sleep(16); await touch('touchMove', [[x1 + (x2 - x1) * i / 8, y1 + (y2 - y1) * i / 8]]); } await touch('touchEnd', []); }
    else if (k === 'pinch') { const [cx, cy, d0, d1] = v.split(',').map(Number); await touch('touchStart', [[cx - d0, cy], [cx + d0, cy]]); for (let i = 1; i <= 8; i++) { await sleep(16); const d = d0 + (d1 - d0) * i / 8; await touch('touchMove', [[cx - d, cy], [cx + d, cy]]); } await touch('touchEnd', []); }
    else if (k === 'safe') { const [top, left, bottom, right] = v.split(',').map(Number); const r = await send('Emulation.setSafeAreaInsetsOverride', { insets: { top, left, bottom, right } }); if (r.error) console.log('safe: ' + r.error.message); }
    else if (k === 'pagezoom') { const r = await send('Emulation.setPageScaleFactor', { pageScaleFactor: +v }); if (r.error) console.log('pagezoom: ' + r.error.message); }
    else if (k === 'bpinch') { const [x, y, f] = v.split(',').map(Number); const r = await send('Input.synthesizePinchGesture', { x, y, scaleFactor: f, relativeSpeed: 800, gestureSourceType: 'touch' }); if (r.error) console.log('bpinch: ' + r.error.message); }
    else if (k === 'bdouble') { const [x, y] = v.split(',').map(Number); const r = await send('Input.synthesizeTapGesture', { x, y, tapCount: 2, duration: 40, gestureSourceType: 'touch' }); if (r.error) console.log('bdouble: ' + r.error.message); }
    else if (k === 'rotate') { const [w, h] = v.split(',').map(Number); await metrics(w, h); }
    else if (k === 'key') { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: v, text: v.length === 1 ? v : undefined }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: v }); }
  }
  quit(0);
})();
