const PROTO = "vrchat:" + "//launch";
const FLAGS = [
  {id:"novr",label:"Force Desktop (--no-vr)",flag:"--no-vr",desc:"Forces Desktop mode on startup even if a VR headset is connected (not needed if using Steam Desktop launch button)."},
  {id:"debug",label:"Debug GUI (--enable-debug-gui)",flag:"--enable-debug-gui",desc:"Enables RShift + ` + 1-9 debug overlays for network stats, Udon values, and player info."},
  {id:"sdklog",label:"SDK Log Levels",flag:"--enable-sdk-log-levels",desc:"Outputs detailed VRChat SDK debug messages to your local output log."},
  {id:"udonlog",label:"Udon Debug Logging",flag:"--enable-udon-debug-logging",desc:"Logs Udon script errors, exceptions, and stack traces for world creators."},
  {id:"watchw",label:"Watch Worlds",flag:"--watch-worlds",desc:"Auto-reloads local test worlds whenever rebuilt in Unity."},
  {id:"watcha",label:"Watch Avatars",flag:"--watch-avatars",desc:"Auto-reloads local test avatars whenever rebuilt in Unity."},
  {id:"skipreg",label:"Skip Registry Install",flag:"--skip-registry-install",desc:"Skips updating the Windows protocol handler on launch (useful for multiple clients)."},
  {id:"nohwvid",label:"Disable HW Video Decode",flag:"--disable-hw-video-decoding",desc:"Forces CPU software video decoding; fixes green screens or crashes on certain GPU drivers."},
  {id:"hwvid",label:"Enable HW Video Decode",flag:"--enable-hw-video-decoding",desc:"Explicitly forces GPU hardware acceleration for in-world video players."},
  {id:"amd",label:"AMD Stutter Workaround",flag:"--enable-amd-stutter-workaround",desc:"Applies frame-pacing workaround for periodic micro-stutters on some AMD GPUs."},
  {id:"checks",label:"Enforce World Server Checks",flag:"--enforce-world-server-checks",desc:"Enforces strict server-side world validation checks for testing local builds."},
  {id:"popup",label:"Borderless (-popupwindow)",flag:"-popupwindow",desc:"Runs Desktop mode in a borderless windowed frame when paired with windowed mode."},
  {id:"fps",label:"FPS Cap (--fps=)",type:"number",def:"90",prefix:"--fps=",desc:"Sets maximum target frame rate in Desktop mode."},
  {id:"profile",label:"Profile (--profile=)",type:"number",def:"1",prefix:"--profile=",desc:"Launches with a separate local cache and login session slot (0, 1, 2...) for multi-client testing."},
  {id:"prio",label:"Process Priority (-2..2)",type:"number",def:"1",prefix:"--process-priority=",desc:"Sets Windows process priority from -2 (Low) to 2 (High); 1 = Above Normal."},
  {id:"mprio",label:"Main Thread Priority",type:"number",def:"1",prefix:"--main-thread-priority=",desc:"Sets priority specifically for Unity main thread (-2 to 2)."},
  {id:"aff",label:"CPU Affinity Mask",type:"text",def:"FFFF",prefix:"--affinity=",desc:"Hex bitmask restricting VRChat to specific CPU cores (e.g., FFFF for first 16 threads)."},
  {id:"midi",label:"MIDI Device",type:"text",def:"",prefix:"--midi=",quote:true,desc:"Connects a specific MIDI controller name for Udon MIDI input."},
  {id:"fs",label:"Fullscreen (0 or 1)",type:"select",opts:["0","1"],prefix:"-screen-fullscreen ",desc:"Unity flag: 0 launches in Windowed mode, 1 launches in Fullscreen."},
  {id:"res",label:"Resolution (WxH)",type:"text",def:"1920x1080",isRes:true,desc:"Unity flag: Sets custom Desktop window/screen width and height in pixels."}
];

const grid = document.getElementById("flagsGrid");
const rawUrl = document.getElementById("rawUrl");
const output = document.getElementById("output");
const warnMsg = document.getElementById("warnMsg");
const bWorld = document.getElementById("bWorld");
const bInst = document.getElementById("bInst");
const bRegion = document.getElementById("bRegion");
const bAccess = document.getElementById("bAccess");
const bGroup = document.getElementById("bGroup");
const bGroupAccess = document.getElementById("bGroupAccess");
const bShort = document.getElementById("bShort");
const bAge = document.getElementById("bAge");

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

function parseIntoBuilder(raw) {
  let s = raw.trim();
  if (!s) return;
  if (s.startsWith("--url=")) s = s.slice(6).replace(/^["']|["']$/g, "");
  s = s.replace(/~shortName\(([^)]+)\)/gi, "&shortName=$1");
  try {
    const norm = s.startsWith(PROTO) ? ("https://vrchat.com/home/launch?" + s.split("?")[1]) : (s.startsWith("http") ? s : "https://" + s);
    const u = new URL(norm);
    const w = u.searchParams.get("worldId") || u.searchParams.get("id") || "";
    const instParam = u.searchParams.get("instanceId") || "";
    const sn = u.searchParams.get("shortName") || "";
    let fullInst = instParam;
    if (w.includes(":")) {
      const idx = w.indexOf(":");
      bWorld.value = w.slice(0, idx);
      fullInst = w.slice(idx + 1);
    } else if (w) {
      bWorld.value = w;
    }
    if (sn) bShort.value = sn;
    if (fullInst) {
      const parts = fullInst.split("~");
      bInst.value = parts.shift() || "";
      bAge.checked = false;
      for (const p of parts) {
        if (p.startsWith("region(")) bRegion.value = p.slice(7, -1);
        else if (p.startsWith("group(")) { bGroup.value = p.slice(6, -1); bAccess.value = "group"; }
        else if (p.startsWith("groupAccessType(")) bGroupAccess.value = p.slice(16, -1);
        else if (p.startsWith("hidden(")) bAccess.value = "hidden";
        else if (p.startsWith("friends(")) bAccess.value = "friends";
        else if (p.startsWith("private(")) bAccess.value = "private";
        else if (p === "ageGate") bAge.checked = true;
      }
    }
  } catch (e) {}
}

function buildLaunchUri() {
  warnMsg.style.display = "none";
  const w = bWorld.value.trim();
  if (!w) return "";
  const inst = bInst.value.trim() || "12345";
  let tags = "";
  const acc = bAccess.value;
  if (acc === "group" && bGroup.value.trim()) {
    tags += "~group(" + bGroup.value.trim() + ")~groupAccessType(" + bGroupAccess.value + ")";
  } else if (acc !== "public" && acc !== "group") {
    tags += "~" + acc + "(usr_00000000-0000-0000-0000-000000000000)";
  }
  if (bAge.checked) tags += "~ageGate";
  tags += "~region(" + bRegion.value + ")";
  let uri = PROTO + "?id=" + w + ":" + inst + tags;
  const sn = bShort.value.trim();
  if (sn) {
    uri += "&shortName=" + sn;
  } else {
    warnMsg.textContent = "Note: No Short Name entered. VRChat requires a real &shortName=... from the website or VRCX or it may send you to the Error World.";
    warnMsg.style.display = "block";
  }
  return '--url="' + uri + '"';
}

function update() {
  const parts = [];
  const u = buildLaunchUri();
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

rawUrl.addEventListener("input", function() { parseIntoBuilder(rawUrl.value); update(); });
for (const el of [bWorld, bInst, bRegion, bAccess, bGroup, bGroupAccess, bShort, bAge]) {
  el.addEventListener("input", update);
  el.addEventListener("change", update);
}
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
  rawUrl.value = ""; bWorld.value = ""; bInst.value = ""; bGroup.value = ""; bShort.value = ""; bAge.checked = false;
  for (const f of FLAGS) document.getElementById("chk_" + f.id).checked = false;
  update();
});
