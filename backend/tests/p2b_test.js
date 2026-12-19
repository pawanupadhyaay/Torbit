const path=require("path"); const backend=path.resolve(process.argv[2]);
process.env.NODE_ENV="test"; process.env.JWT_SECRET="test-secret";
const req=(m)=>require(require.resolve(m,{paths:[backend]})); const jwt=req("jsonwebtoken");
const st={updates:[],audit:[],dup:false};
const fm=(impl)=>new Proxy(impl,{get:(t,k)=>k in t?t[k]:async()=>null});
class P{constructor(){
  this.job=fm({update:async(a)=>{st.updates.push(a.data);return {id:a.where.id,...a.data};},
    findMany:async()=>[{id:"j1",title:"T",status:"ACTIVE",isFeatured:false,isFlagged:true,flagReason:"duplicate",flaggedAt:new Date(),createdAt:new Date(),company:{companyName:"C"},_count:{applications:0}}],
    findUnique:async()=>({id:"j1",status:"ACTIVE",customQuestions:null,company:{status:"APPROVED",companyName:"C",user:{email:"c@x.com"}}})});
  this.adminAuditLog=fm({create:async(a)=>{st.audit.push(a.data);}});
  this.user=fm({findUnique:async({where})=>where.id==="admin1"?{role:"ADMIN",adminRole:null}:null});
  this.seekerProfile=fm({findUnique:async()=>({id:"s1",experience:"Fresher"})});
  this.application=fm({findFirst:async()=>null,create:async()=>{if(st.dup){const e=new Error("Unique constraint failed");e.code="P2002";throw e;}return {id:"a1"};}});
  this.$connect=async()=>{};
}}
const pp=require.resolve("@prisma/client",{paths:[backend]}); require.cache[pp]={id:pp,filename:pp,loaded:true,exports:{PrismaClient:P}};
const ep=path.join(backend,"src/services/emailService.js"); require.cache[ep]={id:ep,filename:ep,loaded:true,exports:new Proxy({},{get:()=>async()=>({})})};
const express=req("express"); const app=express(); app.use(express.json());
app.use("/api/admin",require(path.join(backend,"src/routes/adminRoutes.js")));
app.use("/api/applications",require(path.join(backend,"src/routes/applicationRoutes.js")));
const A=jwt.sign({id:"admin1",role:"ADMIN"},"test-secret"), S=jwt.sign({id:"u1",role:"JOB_SEEKER"},"test-secret");
let pass=0,fail=0;
const srv=app.listen(0,async()=>{const b=`http://127.0.0.1:${srv.address().port}`;
 const c=async(m,p,t,body)=>{const r=await fetch(b+p,{method:m,headers:{"Content-Type":"application/json",Authorization:`Bearer ${t}`},body:body?JSON.stringify(body):undefined});return {status:r.status,json:await r.json().catch(()=>null)};};
 const t=(n,ok,r)=>{ok?pass++:fail++;console.log(`${ok?"PASS":"FAIL"}  ${n} -> ${r.status}${ok?"":" "+JSON.stringify(r.json).slice(0,150)}`);};
 let r=await c("PATCH","/api/admin/jobs/j1",A,{isFlagged:true,flagReason:"Duplicate of another listing"});
 t("flag job saves flag, reason, time + audit",r.status===200&&st.updates[0].isFlagged===true&&st.updates[0].flagReason==="Duplicate of another listing"&&st.updates[0].flaggedAt&&st.audit.some(a=>a.action==="JOB_FLAGGED"),r);
 r=await c("PATCH","/api/admin/jobs/j1",A,{isFlagged:false});
 t("clear flag resets fields + audit",r.status===200&&st.updates[1].isFlagged===false&&st.updates[1].flagReason===null&&st.updates[1].flaggedAt===null&&st.audit.some(a=>a.action==="JOB_UNFLAGGED"),r);
 r=await c("PATCH","/api/admin/jobs/j1",A,{isFeatured:true});
 t("feature still works, flag untouched",r.status===200&&st.updates[2].isFeatured===true&&!("isFlagged" in st.updates[2]),r);
 r=await c("GET","/api/admin/jobs",A);
 t("admin job list includes flag fields",r.status===200&&r.json.jobs[0].isFlagged===true&&r.json.jobs[0].flagReason==="duplicate",r);
 r=await c("PATCH","/api/admin/jobs/j1",S,{isFlagged:true});
 t("seeker cannot flag",r.status===403,r);
 st.dup=true; r=await c("POST","/api/applications",S,{jobId:"j1",resumeUrl:"https://cdn/r.pdf"});
 t("duplicate application (DB rule) -> clear 400",r.status===400&&/already applied/.test(r.json.error),r);
 console.log(`\n${pass} passed, ${fail} failed`);srv.close();process.exit(fail?1:0);});
