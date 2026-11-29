const express=require("express"),multer=require("multer"),path=require("path"),fs=require("fs"),QRCode=require("qrcode");
const app=express(),PORT=process.env.PORT||3000;
const dataDir=path.join(__dirname,"data"),savedDir=path.join(__dirname,"saved");
fs.mkdirSync(dataDir,{recursive:true});fs.mkdirSync(savedDir,{recursive:true});
const dbFile=path.join(dataDir,"gallery.json");if(!fs.existsSync(dbFile))fs.writeFileSync(dbFile,"[]");
app.use(express.json({limit:"15mb"}));app.use(express.static(path.join(__dirname,"public")));app.use("/saved",express.static(savedDir));
const storage=multer.diskStorage({destination:(_,__,cb)=>cb(null,savedDir),filename:(_,file,cb)=>cb(null,`photo-${Date.now()}-${Math.random().toString(16).slice(2,7)}.png`)});
const upload=multer({storage,limits:{fileSize:15*1024*1024}});
const templates=[
{id:"classic",name:"Classic",tag:"Timeless",bg:"#fffaf4",accent:"#292522",caption:"little moments · big memories"},
{id:"pink",name:"Pink Crush",tag:"Sweet",bg:"#ffe8ef",accent:"#9b4968",caption:"♡ best days ♡"},
{id:"korean",name:"Korean Mood",tag:"Minimal",bg:"#eeeae2",accent:"#47443f",caption:"오늘의 우리 · today, us"},
{id:"film",name:"Vintage Film",tag:"Retro",bg:"#e5d5b8",accent:"#674c32",caption:"MEMORIES · EST. 2026"},
{id:"midnight",name:"Midnight",tag:"Dark",bg:"#222228",accent:"#f8f2e8",caption:"NIGHT OUT ✦"},
{id:"lavender",name:"Lavender",tag:"Dreamy",bg:"#e9e2ff",accent:"#6d5b91",caption:"dreamy days ✧"},
{id:"birthday",name:"Birthday",tag:"Party",bg:"#fff0d9",accent:"#bd704b",caption:"HAPPY BIRTHDAY!"},
{id:"love",name:"Love Notes",tag:"Romance",bg:"#f8dfe2",accent:"#a94c5c",caption:"love you endlessly"},
{id:"mono",name:"Monochrome",tag:"B&W",bg:"#f1f1f1",accent:"#222222",caption:"TIMELESS"},
{id:"blue",name:"Blue Hour",tag:"Cool",bg:"#dce8f5",accent:"#486b91",caption:"blue hour memories"}
];
app.get("/api/templates",(_,res)=>res.json(templates));
app.get("/api/gallery",(_,res)=>res.json(JSON.parse(fs.readFileSync(dbFile,"utf8"))));
app.post("/api/save",upload.single("photo"),(req,res)=>{
 if(!req.file)return res.status(400).json({error:"No image uploaded"});
 const list=JSON.parse(fs.readFileSync(dbFile,"utf8"));
 const item={id:Date.now().toString(),filename:req.file.filename,url:`/saved/${req.file.filename}`,createdAt:new Date().toISOString(),label:req.body.label||"Photobooth Pro"};
 list.unshift(item);fs.writeFileSync(dbFile,JSON.stringify(list,null,2));
 res.json({ok:true,item});
});
app.delete("/api/gallery/:id", (req,res)=>{
 let list=JSON.parse(fs.readFileSync(dbFile,"utf8"));const item=list.find(x=>x.id===req.params.id);
 if(item){try{fs.unlinkSync(path.join(savedDir,item.filename))}catch{};list=list.filter(x=>x.id!==req.params.id);fs.writeFileSync(dbFile,JSON.stringify(list,null,2))}
 res.json({ok:true});
});
app.get("/api/qr",(req,res)=>{const target=req.query.url||`http://localhost:${PORT}`;QRCode.toDataURL(target,{width:320,margin:2},(err,url)=>err?res.status(500).json({error:"QR failed"}):res.json({url}))});
app.get("/api/health",(_,res)=>res.json({status:"ok",app:"Photobooth Pro"}));
app.listen(PORT,()=>console.log(`Photobooth Pro ready: http://localhost:${PORT}`));
