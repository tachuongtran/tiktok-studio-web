"use strict";
const samples = [
  {id:"ai-data",title:"AI và phân tích dữ liệu",category:"AI",description:"Minh họa cách đọc biểu đồ trong quy trình phân tích AI.",src:"media/ai-data.webm",caption:"AI và phân tích dữ liệu #AI #DuLieu"},
  {id:"work-management",title:"Quản lý công việc",category:"Quản lý",description:"Ba bước theo dõi công việc và đánh giá kết quả.",src:"media/work-management.webm",caption:"Quản lý công việc hiệu quả #QuanLy"},
  {id:"automation",title:"Quy trình tự động hóa",category:"Tự động hóa",description:"Minh họa luồng từ đầu vào đến kết quả tự động.",src:"media/automation.webm",caption:"Quy trình tự động hóa #Automation"}
];
const $ = id => document.getElementById(id);
const storageKey = "ai-management-studio-v1";
let state = {edits:{},uploads:[],ready:[]};
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
  if(saved && Array.isArray(saved.uploads) && Array.isArray(saved.ready)) state = {...state,...saved};
} catch(e) { console.warn("Local preferences unavailable"); }
function persist() {
  try {localStorage.setItem(storageKey,JSON.stringify(state));return true;}
  catch(e) {$("library-message").textContent="Không thể lưu thay đổi trong trình duyệt.";return false;}
}
function allVideos() {
  return [...state.uploads,...samples].map(v => ({...v,...(state.edits[v.id] || {})}));
}
function videoById(id) {return allVideos().find(v => v.id === id);}
const palettes = [["#62d8cd","#337b89"],["#b39aff","#6652a4"],["#ffba78","#a56555"]];
function artwork(id,category) {
  const i = category === "AI" ? 0 : category === "Quản lý" ? 1 : 2;
  const [c,d] = palettes[i];
  const motif = [
    '<path d="M60 155L112 125 159 141 215 95 280 75" fill="none" stroke="'+c+'" stroke-width="3"/><g fill="'+c+'">'+[52,79,66,104,92,128].map((h,k)=>'<rect x="'+(48+k*47)+'" y="'+(175-h)+'" width="25" height="'+h+'" rx="5" opacity="'+(.45+k*.1)+'"/>').join("")+'</g>',
    '<g>'+[0,1,2].map((k)=>'<rect x="54" y="'+(55+k*39)+'" width="252" height="30" rx="8" fill="#28314e" stroke="'+d+'"/><circle cx="72" cy="'+(70+k*39)+'" r="7" fill="'+c+'"/><path d="M92 '+(70+k*39)+'h'+(130-k*22)+'" stroke="'+c+'" opacity=".55" stroke-width="4" stroke-linecap="round"/>').join("")+'</g>',
    '<g fill="#302b42" stroke="'+c+'" stroke-width="2"><rect x="28" y="82" width="84" height="52" rx="12"/><rect x="138" y="82" width="84" height="52" rx="12"/><rect x="248" y="82" width="84" height="52" rx="12"/></g><g stroke="'+c+'" stroke-width="3"><path d="M112 108h26m84 0h26"/></g><g fill="'+c+'"><circle cx="70" cy="108" r="10"/><circle cx="180" cy="108" r="10"/><circle cx="290" cy="108" r="10"/></g>'
  ][i];
  return '<svg viewBox="0 0 360 202" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="g'+i+'" x2="1" y2="1"><stop stop-color="#1c2a43"/><stop offset="1" stop-color="'+d+'" stop-opacity=".55"/></linearGradient></defs><rect width="360" height="202" fill="url(#g'+i+')"/><g stroke="#ffffff" opacity=".055">'+Array.from({length:13},(_,k)=>'<path d="M'+k*30+' 0v202"/>').join("")+Array.from({length:7},(_,k)=>'<path d="M0 '+k*30+'h360"/>').join("")+'</g>'+motif+'</svg>';
}
function renderCards(target,items) {
  const root = $(target);root.replaceChildren();
  if(!items.length){const p=document.createElement("p");p.className="empty";p.textContent="Chưa có video phù hợp.";root.append(p);return;}
  items.forEach(v=>{
    const card=document.createElement("article");card.className="video-card";
    const button=document.createElement("button");button.className="card-open";button.type="button";
    const thumb=document.createElement("div");thumb.className="thumb";thumb.innerHTML=artwork(v.id,v.category);
    const play=document.createElement("span");play.className="play";play.textContent="▶";thumb.append(play);
    const body=document.createElement("div");body.className="card-body";
    const tag=document.createElement("span");tag.className="tag";tag.textContent=v.category;
    const title=document.createElement("div");title.className="card-title";title.textContent=v.title;
    const desc=document.createElement("p");desc.className="card-desc";desc.textContent=v.description;
    body.append(tag,title,desc);button.append(thumb,body);button.addEventListener("click",()=>openPreview(v.id));card.append(button);root.append(card);
  });
}
function render() {
  const list=allVideos();
  renderCards("featured",list.filter(v=>samples.some(s=>s.id===v.id)));
  const q=$("search").value.trim().toLocaleLowerCase("vi"), cat=$("category").value;
  renderCards("library-grid",list.filter(v=>(cat==="all"||v.category===cat)&&[v.title,v.description,v.caption].join(" ").toLocaleLowerCase("vi").includes(q)));
  const queue=$("queue");queue.replaceChildren();
  const ready=list.filter(v=>state.ready.includes(v.id));
  if(!ready.length){const p=document.createElement("p");p.className="empty";p.textContent="Hàng chờ đang trống. Mở một video và chọn Đưa vào hàng chờ.";queue.append(p);}
  ready.forEach(v=>{
    const row=document.createElement("div");row.className="queue-row";
    const title=document.createElement("strong");title.textContent=v.title+" · Sẵn sàng";
    const actions=document.createElement("div");actions.className="actions";
    const preview=document.createElement("button");preview.className="button secondary";preview.textContent="Xem";preview.onclick=()=>openPreview(v.id);
    const remove=document.createElement("button");remove.className="button secondary";remove.textContent="Bỏ khỏi hàng chờ";remove.onclick=()=>{state.ready=state.ready.filter(id=>id!==v.id);persist();render();};
    actions.append(preview,remove);row.append(title,actions);queue.append(row);
  });
}
function route() {
  const names={home:"Tổng quan",library:"Thư viện video",publishing:"Hàng chờ",contact:"Liên hệ"};
  const key=location.hash.slice(1) in names ? location.hash.slice(1) : "home";
  document.querySelectorAll(".view").forEach(el=>el.hidden=el.id!==key);
  document.querySelectorAll("[data-route]").forEach(a=>{a.classList.toggle("active",a.dataset.route===key);if(a.dataset.route===key)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
  $("crumb").textContent=names[key];render();
}
function dbOpen() {
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open("ai-management-media",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("videos");
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
async function mediaStore(mode,id,file) {
  const db=await dbOpen();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("videos",mode==="get"?"readonly":"readwrite"), store=tx.objectStore("videos");
    const req=mode==="get"?store.get(id):mode==="delete"?store.delete(id):store.put(file,id);
    let result;req.onsuccess=()=>{result=req.result;};
    tx.oncomplete=()=>{db.close();resolve(result);};tx.onerror=()=>{db.close();reject(tx.error);};tx.onabort=()=>{db.close();reject(tx.error);};
  });
}
let selected=null, objectUrl=null;
async function openPreview(id) {
  const v=videoById(id);if(!v)return;
  selected=id;$("dialog-message").textContent="";
  $("remove-local").hidden=!state.uploads.some(x=>x.id===id);
  $("preview-title").textContent=v.title;$("preview-desc").textContent=v.description;$("caption").value=v.caption || "";
  $("preview").showModal();
  try {
    let src=v.src;
    if(!src){const blob=await mediaStore("get",id);if(!blob)throw Error("Video không còn trong bộ nhớ.");objectUrl=URL.createObjectURL(blob);src=objectUrl;}
    if(selected===id && $("preview").open)$("player").src=src;
  } catch(e){$("dialog-message").textContent="Không thể mở video cục bộ.";}
}
function closePreview() {$("preview").close();}
$("preview").addEventListener("close",()=>{$("player").pause();$("player").removeAttribute("src");$("player").load();if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=null;selected=null;});
$("close").onclick=closePreview;
$("remove-local").onclick=async()=>{
  const id=selected;
  if(!state.uploads.some(x=>x.id===id)||!confirm("Xóa bản video đã lưu trong trình duyệt này?"))return;
  try{
    await mediaStore("delete",id);
    state.uploads=state.uploads.filter(x=>x.id!==id);state.ready=state.ready.filter(x=>x!==id);delete state.edits[id];persist();closePreview();render();
  }catch(e){$("dialog-message").textContent="Không xóa được video cục bộ.";}
};
function saveCaption() {
  if(!selected)return false;
  state.edits[selected]={...(state.edits[selected]||{}),caption:$("caption").value.trim()};
  const ok=persist();render();return ok;
}
$("save-caption").onclick=()=>{$("dialog-message").textContent=saveCaption()?"Đã lưu caption trong trình duyệt.":"Không lưu được caption.";};
$("ready").onclick=()=>{if(!saveCaption())return;if(!state.ready.includes(selected))state.ready.push(selected);if(persist())$("dialog-message").textContent="Đã đưa vào hàng chờ cục bộ. Video chưa được đăng.";};
$("search").addEventListener("input",render);$("category").addEventListener("change",render);
$("file").addEventListener("change",async e=>{
  const files=[...e.target.files];let count=0;
  $("library-message").textContent="Đang thêm video...";
  for(const file of files){
    if(!file.type.startsWith("video/"))continue;
    try{
      const id="local-"+Date.now()+"-"+Math.random().toString(36).slice(2,9);
      await mediaStore("put",id,file);
      state.uploads.unshift({id,title:file.name.replace(/\.[^.]+$/,""),category:"Khác",description:"Video được thêm từ thiết bị của bạn.",caption:""});
      if(persist())count++;
    }catch(err){console.warn("Local video storage unavailable");}
  }
  e.target.value="";$("library-message").textContent="Đã thêm "+count+" video vào trình duyệt.";render();
});
window.addEventListener("hashchange",route);route();
