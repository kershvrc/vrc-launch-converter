<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>VRC Launch Converter & Instance Builder</title>
<style>
  :root{--bg:#0f1117;--card:#181c25;--border:#2a3142;--text:#e6e9f0;--muted:#94a3b8;--accent:#3b82f6;--ok:#10b981;}
  *{box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif;}
  body{background:var(--bg);color:var(--text);margin:0;padding:24px;display:flex;justify-content:center;}
  .container{width:100%;max-width:920px;display:flex;flex-direction:column;gap:18px;}
  .card{background:var(--card);border:1px solid var(--border);border-radius:10px;padding:18px;}
  h1{margin:0 0 6px;font-size:1.35rem;}
  h2{margin:0 0 10px;font-size:1.05rem;}
  p.sub{margin:0;color:var(--muted);font-size:0.9rem;line-height:1.45;}
  .tip{margin-top:12px;padding:10px 12px;border-radius:8px;background:rgba(59,130,246,0.12);border:1px solid rgba(59,130,246,0.35);font-size:0.86rem;line-height:1.45;color:#dbeafe;}
  .guide-list{margin:8px 0 0;padding-left:20px;color:#cbd5e1;font-size:0.88rem;line-height:1.55;}
  .guide-list li{margin-bottom:6px;}
  label.title{display:block;font-weight:600;margin-bottom:8px;font-size:0.95rem;}
  .field-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;gap:6px;}
  label.small{font-weight:600;font-size:0.8rem;color:var(--muted);}
  .ext-link{color:#60a5fa;text-decoration:none;font-size:0.78rem;font-weight:600;display:none;}
  .ext-link:hover{text-decoration:underline;}
  textarea,input,select{width:100%;background:#0b0d12;color:var(--text);border:1px solid var(--border);border-radius:6px;padding:9px 10px;font-family:ui-monospace,Consolas,monospace;font-size:0.84rem;}
  textarea{resize:vertical;min-height:68px;}
  .world-preview{display:none;margin-top:12px;padding:12px;border-radius:8px;background:#111827;border:1px solid #334155;gap:14px;align-items:center;}
  .world-preview img{width:136px;height:102px;object-fit:cover;border-radius:6px;background:#0b0d12;flex-shrink:0;}
  .world-meta{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1;}
  .world-title{font-weight:700;font-size:1rem;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .world-author{font-size:0.83rem;color:#94a3b8;}
  .world-desc{font-size:0.8rem;color:#cbd5e1;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
  .world-tags{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;font-size:0.76rem;color:#93c5fd;}
  .builder-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:10px;margin-top:12px;}
  .preset-bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;}
  .preset-btn{background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:7px 12px;font-size:0.82rem;font-weight:600;cursor:pointer;}
  .preset-btn:hover{background:#334155;}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px;}
  .toggle-item{display:flex;flex-direction:column;justify-content:space-between;gap:8px;background:#12151d;border:1px solid var(--border);border-radius:8px;padding:10px 12px;}
  .toggle-top{display:flex;align-items:center;justify-content:space-between;gap:8px;}
  .toggle-left{display:flex;align-items:center;gap:8px;font-weight:600;font-size:0.86rem;cursor:pointer;}
  .toggle-left input{width:auto;}
  .toggle-desc{color:var(--muted);font-size:0.79rem;line-height:1.35;margin:0;}
  .toggle-item input[type="number"],.toggle-item input[type="text"],.toggle-item select{width:96px;padding:4px 6px;font-size:0.8rem;}
  .row{display:flex;gap:10px;align-items:center;margin-top:10px;flex-wrap:wrap;}
  button.primary{background:var(--accent);color:#fff;border:none;border-radius:6px;padding:10px 16px;font-weight:600;cursor:pointer;font-size:0.9rem;}
  button.primary.copied{background:var(--ok);}
  .warn{color:#f59e0b;font-size:0.82rem;margin-top:8px;display:none;}
</style>
</head>
<body>
<div class="container">
  <div class="card">
    <h1>VRChat Launch Option Converter &amp; Instance Builder</h1>
    <p class="sub">Build a custom shared homeworld link from scratch or paste an existing VRChat / VRCX link to convert and customize it.</p>
    <div class="tip"><strong>Steam Tip:</strong> Leave all toggles unchecked and paste <em>only</em> <code>--url="..."</code> into Steam Launch Options to work with both Steam&#39;s <strong>VR</strong> and <strong>Desktop</strong> launch buttons.</div>
  </div>

  <div class="card">
    <h2>How a Shared Homeworld Works</h2>
    <ul class="guide-list">
      <li><strong>Same Launch URL = Same Spawn:</strong> When you and your friends put the exact same <code>--url="vrchat://launch?..."</code> string in your Steam Launch Options, everyone boots straight into that shared instance instead of their personal homeworld.</li>
      <li><strong>Build From Scratch or Paste a Link:</strong> Type a <code>wrld_...</code> ID and choose your own Instance Name, Region, and Access Type below&mdash;or paste any link from the VRChat website or VRCX to auto-fill and edit the fields.</li>
      <li><strong>Permissions Note:</strong> For Friends+, Friends, or Invite instances, VRChat requires your <code>usr_...</code> ID in the instance tag. For Group instances, enter your <code>grp_...</code> ID (18+ Age Gate is only supported on Group instances).</li>
    </ul>
  </div>

  <div class="card">
    <label class="title" for="rawUrl">1. Paste VRChat / VRCX Link (Optional) or Build Below</label>
    <textarea id="rawUrl" placeholder="Paste https://vrchat.com?... or vrchat://launch?... to auto-fill fields, or build directly below..."></textarea>
    <div id="warnMsg" class="warn"></div>

    <div id="worldPreview" class="world-preview">
      <img id="wpImg" alt="World thumbnail">
      <div class="world-meta">
        <div class="world-title" id="wpTitle">Loading world info...</div>
        <div class="world-author" id="wpAuthor"></div>
        <div class="world-desc" id="wpDesc"></div>
        <div class="world-tags" id="wpTags"></div>
      </div>
    </div>

    <div class="builder-grid">
      <div>
        <div class="field-hdr">
          <label class="small" for="bWorld">World ID (Required)</label>
          <div>
            <a id="worldLink" class="ext-link" href="#" target="_blank" rel="noopener">VRC &nearr;</a>
            <a id="wwtLink" class="ext-link" href="#" target="_blank" rel="noopener" style="margin-left:6px;">WWT &nearr;</a>
          </div>
        </div>
        <input type="text" id="bWorld" placeholder="wrld_xxxxxxxx-xxxx-...">
      </div>
      <div>
        <div class="field-hdr"><label class="small" for="bInst">Instance ID / Custom Name</label></div>
        <input type="text" id="bInst" placeholder="e.g. OurHome or 20926">
      </div>
      <div>
        <div class="field-hdr"><label class="small" for="bRegion">Region</label></div>
        <select id="bRegion">
          <option value="use">US East (use)</option>
          <option value="us">US West (us)</option>
          <option value="eu">Europe (eu)</option>
          <option value="jp">Japan (jp)</option>
        </select>
      </div>
      <div>
        <div class="field-hdr"><label class="small" for="bAccess">Access Type</label></div>
        <select id="bAccess">
          <option value="group">Group Instance</option>
          <option value="hidden">Friends+ (hidden)</option>
          <option value="friends">Friends Only</option>
          <option value="private">Invite / Invite+</option>
          <option value="public">Public</option>
        </select>
      </div>
      <div id="groupWrap">
        <div class="field-hdr">
          <label class="small" for="bGroup">Group ID (grp_...)</label>
          <a id="groupLink" class="ext-link" href="#" target="_blank" rel="noopener">Open Group &nearr;</a>
        </div>
        <input type="text" id="bGroup" placeholder="grp_xxxxxxxx-xxxx-...">
      </div>
      <div id="groupAccessWrap">
        <div class="field-hdr"><label class="small" for="bGroupAccess">Group Access Type</label></div>
        <select id="bGroupAccess">
          <option value="plus">Group+ (plus)</option>
          <option value="public">Group Public (public)</option>
          <option value="members">Group Only (members)</option>
        </select>
      </div>
      <div id="userWrap" style="display:none;">
        <div class="field-hdr"><label class="small" for="bUser">Owner User ID (usr_...)</label></div>
        <input type="text" id="bUser" placeholder="usr_xxxxxxxx-xxxx-...">
      </div>
      <div>
        <div class="field-hdr"><label class="small" for="bShort">Short Name (Optional)</label></div>
        <input type="text" id="bShort" placeholder="Leave blank if building">
      </div>
      <div id="ageWrap" style="display:flex;align-items:flex-end;padding-bottom:6px;">
        <label class="toggle-left"><input type="checkbox" id="bAge"> <span>18+ Age Gate (~ageGate)</span></label>
      </div>
    </div>
  </div>

  <div class="card">
    <label class="title">2. Boot Option Presets &amp; Toggles</label>
    <div class="preset-bar">
      <button type="button" class="preset-btn" data-preset="clean">Daily VR (None)</button>
      <button type="button" class="preset-btn" data-preset="desktop">Desktop 90 FPS</button>
      <button type="button" class="preset-btn" data-preset="creator">Creator Debug</button>
      <button type="button" class="preset-btn" data-preset="multiclient">Second Client</button>
    </div>
    <div class="grid" id="flagsGrid"></div>
  </div>

  <div class="card">
    <label class="title" for="output">3. Steam Launch Options Output</label>
    <textarea id="output" readonly></textarea>
    <div class="row">
      <button id="copyBtn" class="primary" type="button">Copy Launch Options</button>
### 2. Write `app.js` and Push to GitHub
```powershell
@'
const PROTO = "vrchat:" + "//launch";
const VRC_HOME = "https://vrchat.com/home/";
const WWT_BASE = "https://search.vrcwwt.com";

const FLAGS = [
  {id:"novr",label:"Force Desktop (--no-vr)",flag:"--no-vr",desc:"Forces Desktop mode on startup even if a VR headset is connected."},
  {id:"debug",label:"Debug GUI",flag:"--enable-debug-gui",desc:"Enables RShift + ` + 1-9 debug overlays for network and Udon stats."},
  {id:"sdklog",label:"SDK Log Levels",flag:"--enable-sdk-log-levels",desc:"Outputs detailed SDK debug messages to your local output log."},
  {id:"udonlog",label:"Udon Debug Logging",flag:"--enable-udon-debug-logging",desc:"Logs Udon script errors and stack traces for world creators."},
  {id:"watchw",label:"Watch Worlds",flag:"--watch-worlds",desc:"Auto-reloads local test worlds whenever rebuilt in Unity."},
  {id:"watcha",label:"Watch Avatars",flag:"--watch-avatars",desc:"Auto-reloads local test avatars whenever rebuilt in Unity."},
  {id:"skipreg",label:"Skip Registry Install",flag:"--skip-registry-install",desc:"Skips updating the Windows protocol handler on launch."},
  {id:"nohwvid",label:"Disable HW Video Decode",flag:"--disable-hw-video-decoding",desc:"Forces CPU software video decoding to fix green screens."},
  {id:"hwvid",label:"Enable HW Video Decode",flag:"--enable-hw-video-decoding",desc:"Forces GPU hardware acceleration for in-world video players."},
  {id:"amd",label:"AMD Stutter Workaround",flag:"--enable-amd-stutter-workaround",desc:"Applies frame-pacing workaround for micro-stutters on AMD GPUs."},
  {id:"checks",label:"Enforce Server Checks",flag:"--enforce-world-server-checks",desc:"Enforces strict server-side world validation checks."},
  {id:"popup",label:"Borderless (-popupwindow)",flag:"-popupwindow",desc:"Runs Desktop mode in a borderless windowed frame."},
  {id:"fps",label:"FPS Cap (--fps=)",type:"number",def:"90",prefix:"--fps=",desc:"Sets maximum target frame rate in Desktop mode."},
  {id:"profile",label:"Profile (--profile=)",type:"number",def:"1",prefix:"--profile=",desc:"Launches with a separate local cache and login slot (0, 1, 2...)."},
  {id:"prio",label:"Process Priority (-2..2)",type:"number",def:"1",prefix:"--process-priority=",desc:"Sets Windows process priority from -2 (Low) to 2 (High)."},
  {id:"mprio",label:"Main Thread Priority",type:"number",def:"1",prefix:"--main-thread-priority=",desc:"Sets priority for Unity main thread (-2 to 2)."},
  {id:"aff",label:"CPU Affinity Mask",type:"text",def:"FFFF",prefix:"--affinity=",desc:"Hex bitmask restricting VRChat to specific CPU cores."},
  {id:"midi",label:"MIDI Device",type:"text",def:"",prefix:"--midi=",quote:true,desc:"Connects a specific MIDI controller name for Udon MIDI input."},
  {id:"fs",label:"Fullscreen (0 or 1)",type:"select",opts:["0","1"],prefix:"-screen-fullscreen ",desc:"Unity flag: 0 = Windowed mode, 1 = Fullscreen."},
  {id:"res",label:"Resolution (WxH)",type:"text",def:"1920x1080",isRes:true,desc:"Unity flag: Sets custom Desktop width and height in pixels."}
];

const PRESETS = {
  clean: { checks: new Array(), vals: {} },
  desktop: { checks: ["novr", "fps", "fs", "res"], vals: { fps: "90", fs: "0", res: "1600x900" } },
  creator: { checks: ["novr", "debug", "sdklog", "udonlog", "watchw", "watcha"], vals: {} },
  multiclient: { checks: ["novr", "profile", "skipreg", "fps"], vals: { profile: "1", fps: "30" } }
};

const grid = document.getElementById("flagsGrid");
const rawUrl = document.getElementById("rawUrl");
const output = document.getElementById("output");
const warnMsg = document.getElementById("warnMsg");
const worldLink = document.getElementById("worldLink");
const wwtLink = document.getElementById("wwtLink");
const groupLink = document.getElementById("groupLink");
const worldPreview = document.getElementById("worldPreview");
const wpImg = document.getElementById("wpImg");
const wpTitle = document.getElementById("wpTitle");
const wpAuthor = document.getElementById("wpAuthor");
const wpDesc = document.getElementById("wpDesc");
const wpTags = document.getElementById("wpTags");
const bWorld = document.getElementById("bWorld");
const bInst = document.getElementById("bInst");
const bRegion = document.getElementById("bRegion");
const bAccess = document.getElementById("bAccess");
const bGroup = document.getElementById("bGroup");
const bGroupAccess = document.getElementById("bGroupAccess");
const bUser = document.getElementById("bUser");
const bShort = document.getElementById("bShort");
const bAge = document.getElementById("bAge");
const groupWrap = document.getElementById("groupWrap");
const groupAccessWrap = document.getElementById("groupAccessWrap");
const userWrap = document.getElementById("userWrap");
const ageWrap = document.getElementById("ageWrap");

let lastLookedUpWorld = "";

for (const f of FLAGS) {
  const div = document.createElement("div");
  div.className = "toggle-item";
  const top = document.createElement("div");
  top.className = "toggle-top";
  const lbl = document.createElement("label");
  lbl.className = "toggle-left";
  const chk = document.createElement("input");
  chk.type = "checkbox"; chk.id = "chk_" + f.id;
  const spn = document.createElement("span");
  spn.textContent = f.label;
  lbl.append(chk, spn);
  top.appendChild(lbl);
  if (f.type === "number" || f.type === "text") {
    const inp = document.createElement("input");
    inp.type = f.type; inp.id = "val_" + f.id; inp.value = f.def;
    top.appendChild(inp);
  } else if (f.type === "select") {
    const sel = document.createElement("select");
    sel.id = "val_" + f.id;
    for (const o of f.opts) { const opt = document.createElement("option"); opt.textContent = o; sel.appendChild(opt); }
    top.appendChild(sel);
  }
  const p = document.createElement("p");
  p.className = "toggle-desc";
  p.textContent = f.desc;
  div.append(top, p);
  grid.appendChild(div);
}

async function fetchWorldInfo(worldId) {
  if (!worldId.startsWith("wrld_") || worldId.length < 20) {
    worldPreview.style.display = "none";
    lastLookedUpWorld = "";
    return;
  }
  if (worldId === lastLookedUpWorld) return;
  lastLookedUpWorld = worldId;

  worldPreview.style.display = "flex";
  wpImg.style.display = "none";
  wpTitle.textContent = "Looking up world info on VRC Search...";
  wpAuthor.textContent = worldId;
  wpDesc.textContent = "";
  wpTags.textContent = "";

  const endpoints = [
    WWT_BASE + "/api/worlds/" + encodeURIComponent(worldId),
    WWT_BASE + "/api/v1/worlds/" + encodeURIComponent(worldId),
    WWT_BASE + "/api/worlds?q=" + encodeURIComponent(worldId)
  ];

  for (const url of endpoints) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const item = Array.isArray(data) ? data.shift() : (data.worlds ? data.worlds.shift() : (data.results ? data.results.shift() : data));
      if (item && (item.name || item.title)) {
        wpTitle.textContent = item.name || item.title;
        wpAuthor.textContent = item.authorName ? ("By " + item.authorName) : (item.author ? ("By " + item.author) : worldId);
        wpDesc.textContent = item.description || "";
        const thumb = item.thumbnailImageUrl || item.imageUrl || item.thumbnail || "";
        if (thumb) { wpImg.src = thumb; wpImg.style.display = "block"; }
        const stats = new Array();
        if (item.visits) stats.push("Visits: " + Number(item.visits).toLocaleString());
        if (item.favorites) stats.push("Favorites: " + Number(item.favorites).toLocaleString());
        if (item.capacity) stats.push("Capacity: " + item.capacity);
        wpTags.textContent = stats.join("  •  ");
        return;
      }
    } catch (e) {}
  }

  wpTitle.textContent = "World Preview Unavailable (Private/Unindexed or CORS Blocked)";
  wpAuthor.textContent = "Use the VRC ↗ or WWT ↗ links below to view this world's full page.";
}

function syncAccessVisibility() {
  const isGroup = (bAccess.value === "group");
  groupWrap.style.display = isGroup ? "block" : "none";
  groupAccessWrap.style.display = isGroup ? "block" : "none";
  ageWrap.style.display = isGroup ? "flex" : "none";
  if (!isGroup) bAge.checked = false;
  userWrap.style.display = (!isGroup && bAccess.value !== "public") ? "block" : "none";
}

function syncExtLinks() {
  const w = bWorld.value.trim();
  if (w.startsWith("wrld_")) {
    worldLink.href = VRC_HOME + "world/" + encodeURIComponent(w);
    worldLink.style.display = "inline";
    wwtLink.href = WWT_BASE + "/worlds/?q=" + encodeURIComponent(w);
    wwtLink.style.display = "inline";
    fetchWorldInfo(w);
  } else {
    worldLink.style.display = "none";
    wwtLink.style.display = "none";
    worldPreview.style.display = "none";
    lastLookedUpWorld = "";
  }
  const g = bGroup.value.trim();
  if (bAccess.value === "group" && g.startsWith("grp_")) {
    groupLink.href = VRC_HOME + "group/" + encodeURIComponent(g);
    groupLink.style.display = "inline";
  } else {
    groupLink.style.display = "none";
  }
}

function parseIntoBuilder(raw) {
  let s = raw.replace(/\s+/g, "").trim();
  if (!s) return;
  if (s.startsWith("--url=")) s = s.slice(6).replace(/^["']|["']$/g, "");
  s = s.replace(/~shortName\(([^)]+)\)/gi, "&shortName=$1");

  try {
    const qIdx = s.indexOf("?");
    const queryStr = qIdx !== -1 ? s.slice(qIdx + 1) : "";
    const params = new URLSearchParams(queryStr);
    const w = params.get("worldId") || params.get("id") || "";
    const instParam = params.get("instanceId") || "";
    const sn = params.get("shortName") || "";
    let fullInst = instParam;

    if (w.includes(":")) {
      const idx = w.indexOf(":");
      bWorld.value = w.slice(0, idx);
      fullInst = w.slice(idx + 1);
    } else if (w) {
      bWorld.value = w;
    }

    bShort.value = sn;

    if (fullInst) {
      const parts = fullInst.split("~");
      bInst.value = parts.shift() || "";
      bAge.checked = false;bAccess.value = "public";
for (const p of parts) {
if (p.startsWith("region(")) bRegion.value = p.slice(7, -1);
else if (p.startsWith("group(")) { bGroup.value = p.slice(6, -1); bAccess.value = "group"; }
else if (p.startsWith("groupAccessType(")) bGroupAccess.value = p.slice(16, -1);
else if (p.startsWith("hidden(")) { bAccess.value = "hidden"; bUser.value = p.slice(7, -1); }
else if (p.startsWith("friends(")) { bAccess.value = "friends"; bUser.value = p.slice(8, -1); }
else if (p.startsWith("private(")) { bAccess.value = "private"; bUser.value = p.slice(8, -1); }
else if (p === "ageGate") bAge.checked = true;
}
if (bAccess.value !== "group") bAge.checked = false;
}
} catch (e) {}
}
function buildLaunchUri() {
warnMsg.style.display = "none";
syncAccessVisibility();
syncExtLinks();
const w = bWorld.value.trim();
if (!w) return "";
const inst = bInst.value.trim() || "12345";
let tags = "";
const acc = bAccess.value;
if (acc === "group") {
const g = bGroup.value.trim();
if (g) {
tags += "~group(" + g + ")~groupAccessType(" + bGroupAccess.value + ")";
} else {
warnMsg.textContent = "Enter a Group ID (grp_...) for a Group instance, or switch Access Type.";
warnMsg.style.display = "block";
}
if (bAge.checked) tags += "~ageGate";
} else if (acc === "hidden" || acc === "friends" || acc === "private") {
const u = bUser.value.trim();
if (u) {
tags += "~" + acc + "(" + u + ")";
} else {
warnMsg.textContent = "Enter your Owner User ID (usr_...) for Friends+, Friends, or Invite instances.";
warnMsg.style.display = "block";
}
}
tags += "~region(" + bRegion.value + ")";
let uri = PROTO + "?id=" + w + ":" + inst + tags;
const sn = bShort.value.trim();
if (sn) uri += "&shortName=" + sn;
return '--url="' + uri + '"';
}
function update() {
const parts = new Array();
const u = buildLaunchUri();
if (u) parts.push(u);
for (const f of FLAGS) {
const chk = document.getElementById("chk_" + f.id);
if (chk && chk.checked) {
if (f.isRes) {
const rawRes = document.getElementById("val_" + f.id).value.toLowerCase();
const xIdx = rawRes.indexOf("x");
if (xIdx > 0) {
const w = rawRes.slice(0, xIdx).trim();
const h = rawRes.slice(xIdx + 1).trim();
if (w && h) parts.push("-screen-width " + w + " -screen-height " + h);
}
} else if (f.prefix) {
const v = document.getElementById("val_" + f.id).value;
parts.push(f.quote ? (f.prefix + '"' + v + '"') : (f.prefix + v));
} else { parts.push(f.flag); }
}
}
output.value = parts.join(" ");
}
rawUrl.addEventListener("input", function() { parseIntoBuilder(rawUrl.value); update(); });
for (const el of [bWorld, bInst, bRegion, bAccess, bGroup, bGroupAccess, bUser, bShort, bAge]) {
el.addEventListener("input", update);
el.addEventListener("change", update);
}
grid.addEventListener("input", update);
grid.addEventListener("change", update);
for (const btn of document.querySelectorAll(".preset-btn")) {
btn.addEventListener("click", function() {
const p = PRESETS[btn.dataset.preset];
if (!p) return;
for (const f of FLAGS) {
document.getElementById("chk_" + f.id).checked = p.checks.includes(f.id);
if (p.vals[f.id] !== undefined) document.getElementById("val_" + f.id).value = p.vals[f.id];
}
update();
});
}
document.getElementById("copyBtn").addEventListener("click", function() {
if (!output.value) return;
navigator.clipboard.writeText(output.value);
const b = document.getElementById("copyBtn");
b.textContent = "Copied!"; b.classList.add("copied");
setTimeout(function() { b.textContent = "Copy Launch Options"; b.classList.remove("copied"); }, 1500);
});
document.getElementById("clearBtn").addEventListener("click", function() {
rawUrl.value = ""; bWorld.value = ""; bInst.value = ""; bGroup.value = ""; bUser.value = ""; bShort.value = ""; bAge.checked = false;
for (const f of FLAGS) document.getElementById("chk_" + f.id).checked = false;
update();
});
update();
