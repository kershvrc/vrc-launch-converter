const Q = String.fromCharCode(63);
const PROTO = "vrchat:" + "//launch";
const VRC_HOME = "https://vrchat.com";
const WWT_BASE = "https://vrcwwt.com";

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

try {
  const savedUser = localStorage.getItem("vrc_saved_usr");
  const savedGroup = localStorage.getItem("vrc_saved_grp");
  if (savedUser) bUser.value = savedUser;
  if (savedGroup) bGroup.value = savedGroup;
} catch (e) {}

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

function setThumbnailWithFallback(rawThumb) {
  if (!rawThumb) {
    wpImg.style.display = "none";
    return;
  }
  const proxyUrl = "https://wsrv.nl" + Q + "url=" + encodeURIComponent(rawThumb) + "&w=320&output=webp";
  wpImg.referrerPolicy = "no-referrer";
  wpImg.onerror = function() {
    if (wpImg.src !== proxyUrl) {
      wpImg.src = proxyUrl;
    } else {
      wpImg.style.display = "none";
    }
  };
  wpImg.src = proxyUrl;
  wpImg.style.display = "block";
}

function extractWorldRecord(data, worldId) {
  if (!data) return null;
  if (data.contents && typeof data.contents === "string") {
    try { data = JSON.parse(data.contents); } catch (e) { return null; }
  }
  if (Array.isArray(data)) {
    return data.find(function(x) { return x && (x.id === worldId || x.world_id === worldId); }) || data.shift();
  }
  if (data.worlds && Array.isArray(data.worlds)) {
    return data.worlds.find(function(x) { return x && (x.id === worldId || x.world_id === worldId); }) || data.worlds.shift();
  }
  if (data.results && Array.isArray(data.results)) {
    return data.results.find(function(x) { return x && (x.id === worldId || x.world_id === worldId); }) || data.results.shift();
  }
  if (data.world) return data.world;
  return data;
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
  wpTitle.textContent = "Loading world info from VRC Search (WWT)...";
  wpAuthor.textContent = worldId;
  wpDesc.textContent = "";
  wpTags.textContent = "";

  const wwtDirect = WWT_BASE + "/api/worlds/" + encodeURIComponent(worldId);
  const wwtSearch = WWT_BASE + "/api/worlds" + Q + "q=" + encodeURIComponent(worldId);
  const endpoints = [
    wwtDirect,
    "https://corsproxy.io" + Q + encodeURIComponent(wwtDirect),
    "https://allorigins.win" + Q + "url=" + encodeURIComponent(wwtDirect),
    "https://corsproxy.io" + Q + encodeURIComponent(wwtSearch),
    "https://allorigins.win" + Q + "url=" + encodeURIComponent(wwtSearch)
  ];

  for (const url of endpoints) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const rawJson = await res.json();
      const item = extractWorldRecord(rawJson, worldId);
      if (item && (item.name || item.title)) {
        wpTitle.textContent = item.name || item.title;
        const author = item.authorName || item.author_name || item.author || "";
        wpAuthor.textContent = author ? ("By " + author) : worldId;
        wpDesc.textContent = item.description || "";
        const thumb = item.thumbnailImageUrl || item.imageUrl || item.thumbnail_url || item.image_url || item.thumbnail || "";
        setThumbnailWithFallback(thumb);
        const stats = new Array();
        if (item.visits) stats.push("Visits: " + Number(item.visits).toLocaleString());
        if (item.favorites) stats.push("Favorites: " + Number(item.favorites).toLocaleString());
        if (item.capacity) stats.push("Capacity: " + item.capacity);
        wpTags.textContent = stats.join("  •  ");
        return;
      }
    } catch (e) {}
  }

  wpTitle.textContent = "World Preview Unavailable (Private/Unindexed)";
  wpAuthor.textContent = "Click WWT ↗ or VRC ↗ below to open this world page.";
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
wwtLink.href = WWT_BASE + "/worlds/" + Q + "q=" + encodeURIComponent(w);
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
const pathWorld = s.match(/(wrld_[a-f0-9-]{36})/i);
const pathGroup = s.match(/(grp_[a-f0-9-]{36})/i);
const pathUser = s.match(/(usr_[a-f0-9-]{36})/i);
if (pathWorld) bWorld.value = pathWorld[1];
if (pathGroup) {
bGroup.value = pathGroup[1];
bAccess.value = "group";
}
if (pathUser) bUser.value = pathUser[1];
try {
const qIdx = s.indexOf(Q);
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
bAge.checked = false;
bAccess.value = "public";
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
try { localStorage.setItem("vrc_saved_grp", g); } catch (e) {}
tags += "~group(" + g + ")~groupAccessType(" + bGroupAccess.value + ")";
} else {
warnMsg.textContent = "Enter a Group ID (grp_...) for a Group instance, or switch Access Type.";
warnMsg.style.display = "block";
}
if (bAge.checked) tags += "~ageGate";
} else if (acc === "hidden" || acc === "friends" || acc === "private") {
const u = bUser.value.trim();
if (u) {
try { localStorage.setItem("vrc_saved_usr", u); } catch (e) {}
tags += "~" + acc + "(" + u + ")";
} else {
warnMsg.textContent = "Enter your Owner User ID (usr_...) for Friends+, Friends, or Invite instances.";
warnMsg.style.display = "block";
}
}
tags += "~region(" + bRegion.value + ")";
let uri = PROTO + Q + "id=" + w + ":" + inst + tags;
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
rawUrl.value = ""; bWorld.value = ""; bInst.value = ""; bShort.value = ""; bAge.checked = false;
for (const f of FLAGS) document.getElementById("chk_" + f.id).checked = false;
update();
});
update();
