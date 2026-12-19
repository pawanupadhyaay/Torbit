const path=require("path"); const backend=path.resolve(process.argv[2]);
process.env.NODE_ENV="test"; process.env.JWT_SECRET="test-secret"; process.env.PORT="5099";
for (const k of ["R2_ACCOUNT_ID","R2_ACCESS_KEY_ID","R2_SECRET_ACCESS_KEY"]) delete process.env[k];
const pp=require.resolve("@prisma/client",{paths:[backend]});
class P{constructor(){return new Proxy(this,{get:(t,k)=>k==="$connect"?async()=>{}:new Proxy({},{get:()=>async()=>[]})})}}
require.cache[pp]={id:pp,filename:pp,loaded:true,exports:{PrismaClient:P}};
const jwt=require(require.resolve("jsonwebtoken",{paths:[backend]}));
const tok=jwt.sign({id:"u1",role:"JOB_SEEKER",email:"s@x.com"},"test-secret");
require(path.join(backend,"src/server.js"));
setTimeout(async()=>{
  const up=async(folder,auth,name="a.pdf")=>{const fd=new FormData();fd.append("folder",folder);fd.append("file",new Blob(["%PDF-1.4 test"],{type:"application/pdf"}),name);
    const r=await fetch("http://127.0.0.1:5099/api/upload",{method:"POST",body:fd,headers:auth?{Authorization:`Bearer ${tok}`}:{}});return r.status;};
  const res=[["resumes, no login -> 401",await up("resumes",false),401],["company-docs, no login -> 200",await up("company-docs",false),200],
   ["../src traversal, logged in -> 400",await up("../src",true),400],["resumes, logged in -> 200",await up("resumes",true),200]];
  const pub=await (await fetch("http://127.0.0.1:5099/api/settings/public")).json();
  res.push(["public settings has no subAdmins",("subAdmins" in pub.settings)?"present":"absent","absent"]);
  let failN=0; for(const [n,got,want] of res){ if(got!=want) failN++; console.log(got==want?"PASS":"FAIL",n,"->",got);} console.log(`\n${res.length-failN} passed, ${failN} failed`);
  process.exit(0);},1500);
