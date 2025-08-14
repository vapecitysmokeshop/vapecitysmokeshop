import express from "express";
import session from "express-session";
import path from "path";
import { fileURLToPath } from "url";
import helmet from "helmet";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set("view engine","ejs");
app.set("views", path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use(helmet({contentSecurityPolicy:false}));
app.use(express.static(path.join(__dirname,"public")));

app.use(session({secret: process.env.SESSION_SECRET || "change-me", resave:false, saveUninitialized:false, cookie:{httpOnly:true,sameSite:"lax"}}));

const dataDir = path.join(__dirname,"data");
if(!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
const subsFile = path.join(dataDir,"subscribers.json");
if(!fs.existsSync(subsFile)) fs.writeFileSync(subsFile,"[]","utf8");

app.get("/", (req,res)=>{
  res.render("coming-soon", {
    store: {
      name: process.env.STORE_NAME || "Vape City Smoke Shop",
      phone: process.env.STORE_PHONE || "419-709-8931",
      email: process.env.STORE_EMAIL || "vapecityontario@gmail.com",
      address: process.env.STORE_ADDRESS || "2072 Walker Lake Rd, Ontario, OH 44906",
      city: process.env.STORE_CITY || "Ontario",
      state: process.env.STORE_STATE || "OH",
      zip: process.env.STORE_ZIP || "44906"
    },
    baseUrl: process.env.BASE_URL || "http://localhost:" + (process.env.PORT || 3000)
  });
});

app.post("/subscribe",(req,res)=>{
  const { email } = req.body || {};
  const ok = email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if(!ok) return res.status(400).json({ok:false});
  const list = JSON.parse(fs.readFileSync(subsFile,"utf8"));
  if(!list.find(e=>e.email.toLowerCase()===email.toLowerCase())){
    list.push({ email, createdAt: new Date().toISOString() });
    fs.writeFileSync(subsFile, JSON.stringify(list,null,2));
  }
  res.json({ok:true});
});

function requireAdmin(req,res,next){
  if(req.session && req.session.admin) return next();
  res.redirect("/admin/login");
}
app.get("/admin/login",(req,res)=> res.render("admin-login",{error:null}));
app.post("/admin/login",(req,res)=>{
  const { email, password } = req.body || {};
  if(email === (process.env.ADMIN_USER||'admin@example.com') && password === (process.env.ADMIN_PASS||'password')){
    req.session.admin = { email };
    return res.redirect("/admin");
  }
  res.status(401).render("admin-login",{error:"Invalid credentials"});
});
app.get("/admin/logout",(req,res)=> req.session.destroy(()=>res.redirect("/admin/login")));
app.get("/admin", requireAdmin, (req,res)=>{
  const subs = JSON.parse(fs.readFileSync(subsFile,"utf8"));
  res.render("admin-dashboard", { subs, adminEmail: req.session.admin.email });
});

app.get("/robots.txt", (_,res)=> res.sendFile(path.join(__dirname,"public","robots.txt")));
app.get("/sitemap.xml",(req,res)=>{
  const base = process.env.BASE_URL || (req.protocol + "://" + req.get("host"));
  res.type("application/xml").send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${base}/</loc></url>
<url><loc>${base}/admin/login</loc></url>
</urlset>`);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log("Vape City running on http://localhost:"+PORT));