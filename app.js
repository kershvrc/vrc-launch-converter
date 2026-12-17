const PROTO = "vrchat:" + "//launch";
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
  clean: { checks: [], vals: {} },
  desktop: { checks: ["novr", "fps", "fs", "res"], vals: { fps: "90", fs: "0", res: "1600x900" } },
  creator: { checks: ["novr", "debug", "sdklog", "udonlog", "watchw", "watcha"], vals: {} },
  multiclient: { checks: ["novr", "profile", "skipreg", "fps"], vals: { profile: "1", fps: "30" } }
};

const grid = document.getElementById("flagsGrid");
const rawUrl = document.getElementById("rawUrl");
const output = document.getElementById("output");
const warnMsg = document.getElementById("warnMsg");
const summaryBox = document.getElementById("summaryBox");
const sumWorldName = document.getElementById("sumWorldName");
const sumGroupName = document.getElementById("sumGroupName");
const worldLink = document.getElementById("worldLink");
const groupLink = document.getElementById("groupLink");
const groupRow = document.getElementById("groupRow");
const nickWorld = document.getElementById("nickWorld");
const nickGroup = document.getElementById("nickGroup");
const nickGroupWrap = document.getElementById("nickGroupWrap");
const pWorld = document.getElementById("pWorld");
const pInst = document.getElementById("pInst");
const pRegion = document.getElementById("pRegion");
const pAccess = document.getElementById("pAccess");
const pGroup = document.getElementById("pGroup");
const pAge = document.getElementById("pAge");
const pShort = document.getElementById("pShort");

let activeWorldId = "";
let activeGroupId = "";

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

function getSavedLabel(id) {
  try { return localStorage.getItem("vrc_lbl_" + id) || ""; } catch (e) { return ""; }
}
function saveLabel(id, val) {
  try {
    if (val.trim()) localStorage.setItem("vrc_lbl_" + id, val.trim());
    else localStorage.removeItem("vrc_lbl_" + id);
  } catch (e) {}
}

function refreshSummaryUI() {
  if (!activeWorldId) {
    summaryBox.style.display = "none";
    return;
  }
  summaryBox.style.display = "flex";
  worldLink.href = "https://vrchat.com" + encodeURIComponent(activeWorldId);
  const wNick = getSavedLabel(activeWorldId);
  sumWorldName.textContent = wNick ? (wNick + " (" + activeWorldId + ")") : activeWorldId;

  if (activeGroupId) {
    groupRow.style.display = "flex";
    nickGroupWrap.style.display = "block";
    groupLink.href = "https://vrchat.com" + encodeURIComponent(activeGroupId);
    const gNick = getSavedLabel(activeGroupId);
    sumGroupName.textContent = gNick ? (gNick + " (" + activeGroupId + ")") : activeGroupId;
  } else {
    groupRow.style.display = "none";
    nickGroupWrap.style.display = "none";
  }
}

function clearParsed() {
  activeWorldId = ""; activeGroupId = "";
  pWorld.value = ""; pInst.value = ""; pRegion.value = "";
  pAccess.value = ""; pGroup.value = ""; pAge.value = ""; pShort.value = "";
  nickWorld.value = ""; nickGroup.value = "";
  summaryBox.style.display = "none";
}

function convertAndInspect(raw) {
  warnMsg.style.display = "none";
  clearParsed();
  let s = raw.replace(/\s+/g, "").trim();
  if (!s) return "";
  if (s.startsWith("--url=")) s = s.slice(6).replace(/^["']|["']$/g, "");
  s = s.replace(/~shortName\(([^)]+)\)/gi, "&shortName=$1");

  let finalUri = "";
  let worldId = "";
  let fullInst = "";
  let shortName = "";

  if (s.startsWith(PROTO)) finalUri = s;

  try {
    const qIdx = s.indexOf("?");
    const queryStr = qIdx !== -1 ? s.slice(qIdx + 1) : "";
    const params = new URLSearchParams(queryStr);
    const w = params.get("worldId") || params.get("id") || "";
    const instParam = params.get("instanceId") || "";
    shortName = params.get("shortName") || "";

    if (w.includes(":")) {
      const idx = w.indexOf(":");
      worldId = w.slice(0, idx);
      fullInst = w.slice(idx + 1);
    } else {
      worldId = w;
      fullInst = instParam;
    }

    if (!finalUri && worldId) {
      finalUri = PROTO + "?id=" + (fullInst ? (worldId + ":" + fullInst) : worldId);
      if (shortName) finalUri += "&shortName=" + shortName;
    }
  } catch (e) {}

  if (!finalUri || !worldId) {
    warnMsg.textContent = "Could not parse a valid VRChat world/instance link.";
    warnMsg.style.display = "block";
    return "";
  }

  activeWorldId = worldId;
  pWorld.value = worldId;
  pShort.value = shortName || "Missing!";
  pAge.value = "No";
  pAccess.value = "Public";
  pRegion.value = "Default (us)";
  pGroup.value = "None";

  if (fullInst) {
    const parts = fullInst.split("~");
    pInst.value = parts.shift() || "";
    let groupAccess = "";
    for (const p of parts) {
      if (p.startsWith("region(")) pRegion.value = p.slice(7, -1);
      else if (p.startsWith("group(")) { activeGroupId = p.slice(6, -1); pGroup.value = activeGroupId; pAccess.value = "Group"; }
      else if (p.startsWith("groupAccessType(")) groupAccess = p.slice(16, -1);
      else if (p.startsWith("hidden(")) pAccess.value = "Friends+";
      else if (p.startsWith("friends(")) pAccess.value = "Friends Only";
      else if (p.startsWith("private(")) pAccess.value = "Invite / Invite+";
      else if (p === "ageGate") pAge.value = "Yes (18+)";
    }
    if (pAccess.value === "Group" && groupAccess) pAccess.value = "Group (" + groupAccess + ")";
  }

  nickWorld.value = getSavedLabel(activeWorldId);
  nickGroup.value = activeGroupId ? getSavedLabel(activeGroupId) : "";
  refreshSummaryUI();

  if (!finalUri.includes("shortName=")) {
    warnMsg.textContent = "Warning: Missing &shortName=... token! Copy the full link from VRChat or VRCX.";
    warnMsg.style.display = "block";
  }

  return '--url="' + finalUri + '"';
}

function update() {
  const parts = [];
  const u = convertAndInspect(rawUrl.value);
  if (u) parts.push(u);
  for (const f of FLAGS) {
    const chk = document.getElementById("chk_" + f.id);
    if (chk && chk.checked) {
      if (f.isRes) {
        const sp = document.getElementById("val_" + f.id).value.toLowerCase().split("x");
const w = sp.shift(); const h = sp.shift();
if (w && h && w.trim() && h.trim()) parts.push("-screen-width " + w.trim() + " -screen-height " + h.trim());
} else if (f.prefix) {
const v = document.getElementById("val_" + f.id).value;
parts.push(f.quote ? (f.prefix + '"' + v + '"') : (f.prefix + v));
} else { parts.push(f.flag); }
}
}
output.value = parts.join(" ");
}
nickWorld.addEventListener("input", function() {
if (activeWorldId) { saveLabel(activeWorldId, nickWorld.value); refreshSummaryUI(); }
});
nickGroup.addEventListener("input", function() {
if (activeGroupId) { saveLabel(activeGroupId, nickGroup.value); refreshSummaryUI(); }
});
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
rawUrl.addEventListener("input", update);
grid.addEventListener("input", update);
grid.addEventListener("change", update);
document.getElementById("copyBtn").addEventListener("click", function() {
if (!output.value) return;
navigator.clipboard.writeText(output.value);
const b = document.getElementById("copyBtn");
b.textContent = "Copied!"; b.classList.add("copied");
setTimeout(function() { b.textContent = "Copy Launch Options"; b.classList.remove("copied"); }, 1500);
});
document.getElementById("clearBtn").addEventListener("click", function() {
rawUrl.value = "";
clearParsed();
for (const f of FLAGS) document.getElementById("chk_" + f.id).checked = false;
update();
});
update();
