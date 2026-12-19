const path=require("path"); const svc=require(path.join(process.argv[2],"src/services/emailService.js"));
const sent=[]; svc.transporter.sendMail=async(o)=>{sent.push(o);return {};}; svc.transporter.close&&svc.transporter.close();
const bad='<b>X</b> Larsen & Toubro';
const job={title:bad,companyName:bad,location:bad,jobType:"Full Time",workMode:"Remote",salaryMin:5,salaryMax:9,expMin:1,expMax:3,company:{companyName:bad},hideSalary:false};
(async()=>{
 const calls=[
  ()=>svc.sendOtpEmail("a@x.com","123456",bad),
  ()=>svc.sendPasswordResetOtpEmail("a@x.com","123456",bad,"Job Seeker"),
  ()=>svc.sendCompanyApprovalEmail("a@x.com",bad,"Torbit#12345","https://r.example"),
  ()=>svc.sendCompanyRejectionEmail("a@x.com",bad,bad),
  ()=>svc.sendCompanyRegistrationAckEmail("a@x.com",bad,"06AAACD1234F1Z5","TR-REC-1"),
  ()=>svc.sendJobAlertConfirmationEmail("a@x.com",bad,{title:bad,location:bad,category:bad,frequency:bad},2),
  ()=>svc.sendMatchedJobsAlertEmail("a@x.com",bad,bad,[job]),
  ()=>svc.sendAdminCompanyApprovalAlertEmail({companyName:bad,workEmail:"a@x.com",phone:bad,gstNumber:bad,hqLocation:bad,referenceId:"R"}),
  ()=>svc.sendCompanyNewApplicantEmail({companyEmail:"a@x.com",companyName:bad,jobTitle:bad,applicantName:bad,applicantEmail:"s@x.com",applicantPhone:bad,noticePeriod:bad,expectedSalary:7,resumeUrl:"https://r/x.pdf"}),
  ()=>svc.sendApplicantStatusUpdateEmail({seekerEmail:"a@x.com",seekerName:bad,jobTitle:bad,companyName:bad,newStatus:"SHORTLISTED"}),
  ()=>svc.sendNewJobAlertMatchEmail({seekerEmail:"a@x.com",seekerName:bad,alertTitle:bad,job}),
  ()=>svc.sendNewsletterJobAlertConfirmationEmail({email:"a@x.com",recipientName:bad}),
  ()=>svc.sendJobAlertBroadcastEmail({toEmail:"a@x.com",recipientName:bad,job}),
 ];
 let ok=0,fail=0;
 for(const [i,c] of calls.entries()){ sent.length=0;
  try{ await c(); const m=sent[0]; if(!m) {console.log("FAIL",i,"nothing sent"); fail++; continue;}
   const rawTag=m.html.includes("<b>X</b>"); const escaped=m.html.includes("&lt;b&gt;X&lt;/b&gt;"); const dbl=m.html.includes("&amp;lt;");
   const good=!rawTag&&escaped&&!dbl; good?ok++:fail++;
   console.log(good?"PASS":"FAIL",i,`raw<b>:${rawTag} escaped:${escaped} double:${dbl} subject:"${(m.subject||'').slice(0,60)}"`);
  }catch(e){fail++;console.log("FAIL",i,e.message);} }
 console.log(ok,"passed,",fail,"failed"); process.exit(0);
})();
