const $=s=>document.querySelector(s),video=$("#video"),shots=[],canvas=$("#canvas"),ctx=canvas.getContext("2d");
let stream=null,filter="none",templateId="classic",cameraMode="user",maxShots=4,templates=[],lastSavedUrl="";
const filterDefs=[["none","Normal"],["warm","Warm"],["vintage","Vintage"],["bw","B&W"],["pink","Pink"],["cool","Cool"],["soft","Soft"],["film","Film"],["bright","Bright"],["moody","Moody"],["sepia","Sepia"],["retro","Retro"]];
const filterCss={none:"none",warm:"sepia(.18) saturate(1.25) contrast(1.04)",vintage:"sepia(.6) contrast(.85) brightness(1.05)",bw:"grayscale(1)",pink:"hue-rotate(330deg) saturate(1.3) brightness(1.04)",cool:"hue-rotate(12deg) saturate(.85)",soft:"brightness(1.12) saturate(.65)",film:"sepia(.2) contrast(1.18) saturate(.9)",bright:"brightness(1.3) contrast(.92)",moody:"brightness(.72) contrast(1.2) saturate(.85)",sepia:"sepia(1)",retro:"sepia(.35) hue-rotate(340deg) saturate(1.2)"};
const filterClass={none:"",warm:"chip-warm",vintage:"chip-vintage",bw:"chip-bw",pink:"chip-pink",cool:"chip-cool",soft:"chip-soft",film:"chip-film",bright:"chip-bright",moody:"chip-moody",sepia:"chip-sepia",retro:"chip-retro"};
async function init(){
 templates=await (await fetch("/api/templates")).json();
 $("#filters").innerHTML=filterDefs.map(([id,name])=>`<button class="filter-btn ${id===filter?"active":""}" data-filter="${id}"><span class="filter-chip ${filterClass[id]}"></span>${name}</button>`).join("");
 $("#templateGrid").innerHTML=templates.map(t=>`<button class="template-choice ${t.id===templateId?"active":""}" data-template="${t.id}"><div class="template-sample" style="--bg:${t.bg};--accent:${t.accent}">✦</div><b>${t.name}</b><small>${t.tag}</small></button>`).join("");
 bind();loadGallery();
}
function bind(){
 $("#filters").onclick=e=>{const b=e.target.closest("[data-filter]");if(!b)return;filter=b.dataset.filter;document.querySelectorAll(".filter-btn").forEach(x=>x.classList.toggle("active",x===b));video.style.filter=filterCss[filter];};
 $("#templateGrid").onclick=e=>{const b=e.target.closest("[data-template]");if(!b)return;templateId=b.dataset.template;document.querySelectorAll(".template-choice").forEach(x=>x.classList.toggle("active",x===b));$("#styleName").textContent=templates.find(t=>t.id===templateId).name;};
 document.querySelectorAll(".tab").forEach(tab=>tab.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===tab));$("#filterContent").classList.toggle("hidden",tab.dataset.tab!=="filters");$("#frameContent").classList.toggle("hidden",tab.dataset.tab!=="frames");$("#extraContent").classList.toggle("hidden",tab.dataset.tab!=="extras");});
 $("#startCamera").onclick=startCamera;$("#capture").onclick=capture;$("#reset").onclick=resetShots;$("#switchCamera").onclick=switchCamera;$("#createStrip").onclick=generate;
 $("#download").onclick=download;$("#save").onclick=savePhoto;$("#share").onclick=sharePhoto;$("#retake").onclick=()=>{$("#result").classList.add("hidden");resetShots();$("#booth").scrollIntoView({behavior:"smooth"})};
 $("#refreshGallery").onclick=loadGallery;$("#showQR").onclick=showQR;$("#helpBtn").onclick=()=>toast("Allow camera access, take your photos, customize filters and frame, then generate and download your photostrip.");
}
async function startCamera(){
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:cameraMode},audio:false});video.srcObject=stream;video.style.display="block";$("#placeholder").classList.add("hidden");$("#capture").disabled=false;toast("Camera connected! Smile ✨");}
 catch(e){$("#placeholder p").textContent="Camera permission blocked. Please allow access in your browser settings.";toast("Camera permission is needed.");}
}
async function switchCamera(){cameraMode=cameraMode==="user"?"environment":"user";if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;await startCamera();}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function capture(){
 if(!stream||shots.length>=maxShots)return;$("#capture").disabled=true;
 const count=Number($("#timerSelect").value);
 for(let i=count;i>0;i--){$("#timer").textContent=i;$("#timer").classList.remove("hidden");await wait(850)}
 $("#timer").classList.add("hidden");
 const snap=document.createElement("canvas");snap.width=video.videoWidth||1280;snap.height=video.videoHeight||720;
 const c=snap.getContext("2d");c.translate(snap.width,0);c.scale(-1,1);c.filter=filterCss[filter];c.drawImage(video,0,0,snap.width,snap.height);shots.push(snap);updateShots();
 $("#capture").disabled=shots.length>=maxShots;$("#createStrip").disabled=shots.length!==maxShots;
}
function updateShots(){
 $("#counter").textContent=`${shots.length} / ${maxShots} shots`;
 $("#shotRow").innerHTML=shots.map(s=>`<img class="shot-thumb" src="${s.toDataURL("image/jpeg",.78)}">`).join("")+Array.from({length:maxShots-shots.length},(_,i)=>`<div class="shot-slot">SHOT ${String(shots.length+i+1).padStart(2,"0")}</div>`).join("");
}
function resetShots(){shots.length=0;updateShots();$("#capture").disabled=!stream;$("#createStrip").disabled=true;}
function coverDraw(image,x,y,w,h){let scale=Math.max(w/image.width,h/image.height),sw=w/scale,sh=h/scale,sx=(image.width-sw)/2,sy=(image.height-sh)/2;ctx.drawImage(image,sx,sy,sw,sh,x,y,w,h);}
function generate(){
 const t=templates.find(x=>x.id===templateId)||templates[0],count=shots.length,W=800,margin=45,gap=18,photoH=590;
 const H=margin*2+count*photoH+(count-1)*gap+150;canvas.width=W;canvas.height=H;
 ctx.fillStyle=t.bg;ctx.fillRect(0,0,W,H);
 shots.forEach((shot,i)=>coverDraw(shot,margin,margin+i*(photoH+gap),W-margin*2,photoH));
 const sticker=$("#sticker").value,caption=$("#caption").value.trim()||t.caption;
 ctx.textAlign="center";ctx.fillStyle=t.accent;
 if(sticker){ctx.font="44px Arial";ctx.fillText(sticker,W/2,H-120)}
 ctx.font="bold 42px Georgia";ctx.fillText(caption,W/2,H-82);
 ctx.font="18px Arial";ctx.fillText("PHOTOBOOTH PRO  ·  2026",W/2,H-37);
 $("#result").classList.remove("hidden");$("#result").scrollIntoView({behavior:"smooth"});
}
function download(){const a=document.createElement("a");a.download="photobooth-pro.png";a.href=canvas.toDataURL("image/png");a.click();}
async function savePhoto(){
 $("#saveMessage").textContent="Saving to gallery…";
 const blob=await new Promise(r=>canvas.toBlob(r,"image/png"));const fd=new FormData();fd.append("photo",blob,"photostrip.png");fd.append("label",templates.find(t=>t.id===templateId)?.name||"Photostrip");
 try{const data=await(await fetch("/api/save",{method:"POST",body:fd})).json();lastSavedUrl=data.item.url;$("#saveMessage").textContent="Saved successfully to gallery!";loadGallery();toast("Photostrip saved in gallery");}
 catch(e){$("#saveMessage").textContent="Save failed. Please try again.";}
}
async function sharePhoto(){
 try{const blob=await new Promise(r=>canvas.toBlob(r,"image/png")),file=new File([blob],"photobooth.png",{type:"image/png"});
 if(navigator.share&&navigator.canShare({files:[file]}))await navigator.share({files:[file],title:"My Photobooth Pro photo"});
 else {download();toast("Sharing unavailable. Downloaded instead.");}}
 catch(e){if(e.name!=="AbortError")toast("Share cancelled or unavailable.");}
}
async function loadGallery(){
 const list=await(await fetch("/api/gallery")).json(),grid=$("#galleryGrid");
 if(!list.length){grid.innerHTML='<div class="gallery-empty">Your saved photos will appear here after you save a photostrip.</div>';return;}
 grid.innerHTML=list.map(item=>`<article class="gallery-item"><img src="${item.url}" alt="Saved photostrip"><button class="delete-photo" data-delete="${item.id}">✕</button><small>${item.label} · ${new Date(item.createdAt).toLocaleDateString()}</small><a class="text-button" href="${item.url}" download>Download again ↓</a></article>`).join("");
 grid.querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{await fetch("/api/gallery/"+b.dataset.delete,{method:"DELETE"});loadGallery();toast("Photo removed from gallery")});
}
async function showQR(){try{const data=await(await fetch("/api/qr")).json();$("#qrImage").src=data.url;$("#qrBox").classList.remove("hidden")}catch{toast("Could not create QR code")}}
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.remove("hidden");setTimeout(()=>el.classList.add("hidden"),2600)}
init();
