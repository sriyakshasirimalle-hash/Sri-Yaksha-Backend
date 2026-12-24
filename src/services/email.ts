import { randomUUID } from 'node:crypto';
import { db } from '../database/client';
import { env } from '../config/env';
import { mailTransport,mailEnabled } from '../config/mail';
import { buildInquiryMail } from './email-template';

const MAX_ATTEMPTS=5;
const LEASE_MS=180_000;
let running:Promise<void>|null=null;
let timer:ReturnType<typeof setInterval>|null=null;
let stopped=false;
async function processQueue(){
 if(!mailTransport||!mailEnabled||stopped)return;
 const now=new Date();
 // A process might be stopped after claiming a final attempt.
 await db.inquiryEmail.updateMany({where:{status:'SENDING',leaseUntil:{lt:now},attempts:{gte:MAX_ATTEMPTS}},data:{status:'FAILED',leaseToken:null,leaseUntil:null}});
 const eligible={OR:[{status:'PENDING' as const,nextAttemptAt:{lte:now}},{status:'SENDING' as const,leaseUntil:{lt:now}}],attempts:{lt:MAX_ATTEMPTS}};
 const jobs=await db.inquiryEmail.findMany({where:eligible,orderBy:{nextAttemptAt:'asc'},take:10});
 // A conditional database claim prevents normal multi-instance duplicate sends.
 for(const candidate of jobs){
  if(stopped)break;
  const leaseToken=randomUUID();
  const claim=await db.inquiryEmail.updateMany({where:{id:candidate.id,...eligible},data:{status:'SENDING',attempts:{increment:1},leaseToken,leaseUntil:new Date(Date.now()+LEASE_MS)}});
  if(!claim.count)continue;
  const job=await db.inquiryEmail.findFirst({where:{id:candidate.id,leaseToken},include:{inquiry:true}});
  if(!job)continue;
  try{
   const message=buildInquiryMail(job.kind,job.inquiry,{senderName:env.SMTP_FROM_NAME,senderEmail:env.SMTP_USER!,notifyEmail:env.INQUIRY_NOTIFY_EMAIL!});
   // A stable message ID helps correlate retries; SMTP itself does not guarantee exactly-once delivery.
   const info=await mailTransport.sendMail({...message,messageId:'<'+job.id+'@'+env.SMTP_USER!.split('@').at(-1)+'>'});
   if(!info.accepted?.length)throw new Error('SMTP did not accept the message');
   await db.inquiryEmail.updateMany({where:{id:job.id,leaseToken},data:{status:'SENT',sentAt:new Date(),leaseToken:null,leaseUntil:null}});
   console.log('Inquiry email accepted by SMTP:',job.id,job.kind);
  }catch{
   const failed=job.attempts>=MAX_ATTEMPTS;
   await db.inquiryEmail.updateMany({where:{id:job.id,leaseToken},data:{status:failed?'FAILED':'PENDING',nextAttemptAt:new Date(Date.now()+60_000*2**(job.attempts-1)),leaseToken:null,leaseUntil:null}});
   console.warn('Inquiry email attempt failed:',job.id,job.kind,job.attempts);
  }
 }
}
export function wakeEmailWorker(){
 if(!mailEnabled||stopped||running)return;
 running=processQueue().catch(()=>{console.warn('Inquiry email queue unavailable. Will retry.');}).finally(()=>{running=null;});
}
export function startEmailWorker(){
 if(!mailEnabled){console.log('SMTP not configured; new inquiries will still be saved and emails queued.');return;}
 stopped=false;
 timer=setInterval(wakeEmailWorker,5000);
 timer.unref();
 wakeEmailWorker();
}
export async function stopEmailWorker(){
 stopped=true;
 if(timer)clearInterval(timer);
 await running;
}
