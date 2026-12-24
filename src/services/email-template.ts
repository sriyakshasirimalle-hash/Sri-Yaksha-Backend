import type { Inquiry,EmailKind } from '@prisma/client';
import type { SendMailOptions } from 'nodemailer';
type Contact=Pick<Inquiry,'id'|'name'|'email'|'phone'|'company'|'serviceName'|'budget'|'message'>;
type Settings={senderName:string;senderEmail:string;notifyEmail:string};
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
function frame(title:string,body:string){
 return '<!doctype html><html lang="en"><body style="background:#fffdf5;font-family:Arial,sans-serif;color:#272721;margin:0;padding:20px"><div style="max-width:600px;margin:auto;background:#fff;border:1px solid #eae3c9;border-radius:12px;overflow:hidden"><div style="background:#fff0b9;padding:22px 28px"><strong style="font-size:19px">Sri Yaksha Technologies</strong><div style="font-size:12px;margin-top:5px">Creating Technology. Building Tomorrow.</div></div><div style="padding:28px"><h1 style="font-size:24px;margin-top:0">'+esc(title)+'</h1>'+body+'</div><div style="border-top:1px solid #ece8da;padding:18px 28px;color:#67665d;font-size:12px">Sri Yaksha Technologies · Telangana, India</div></div></body></html>';
}
export function buildInquiryMail(kind:EmailKind,inquiry:Contact,settings:Settings):SendMailOptions{
 const from={name:settings.senderName,address:settings.senderEmail};
 const fields=[['Inquiry reference',inquiry.id],['Client',inquiry.name],['Email',inquiry.email],['Phone',inquiry.phone],['Company',inquiry.company||'Not specified'],['Service',inquiry.serviceName],['Budget',inquiry.budget||'Not specified']];
 if(kind==='CLIENT_CONFIRMATION'){
  const title='Thank you for contacting us!';
  const text='Hello '+inquiry.name+',\n\nThank you for reaching out to Sri Yaksha Technologies. We have received your inquiry regarding '+inquiry.serviceName+'. Our team will review your requirements and contact you to discuss next steps.\n\nInquiry reference: '+inquiry.id+'\n\nBest regards,\nSri Yaksha Technologies';
  const html=frame(title,'<p>Hello '+esc(inquiry.name)+',</p><p>Thank you for reaching out to Sri Yaksha Technologies. We have received your inquiry regarding <strong>'+esc(inquiry.serviceName)+'</strong>.</p><p>Our team will review your requirements and contact you to discuss next steps.</p><p style="background:#fff8dc;padding:12px;overflow-wrap:anywhere"><strong>Inquiry reference:</strong> '+esc(inquiry.id)+'</p><p>Best regards,<br><strong>Sri Yaksha Technologies</strong></p>');
  return {from,to:{name:'',address:inquiry.email},replyTo:settings.notifyEmail,subject:'Thank you for contacting Sri Yaksha Technologies',text,html};
 }
 const text='New project inquiry\n\n'+fields.map(([k,v])=>k+': '+v).join('\n')+'\n\nMessage:\n'+inquiry.message;
 const rows=fields.map(([k,v])=>'<tr><td style="padding:9px;border-bottom:1px solid #eee8d9;font-weight:bold;vertical-align:top">'+esc(k)+'</td><td style="padding:9px;border-bottom:1px solid #eee8d9;overflow-wrap:anywhere">'+esc(v)+'</td></tr>').join('');
 return {from,to:{name:'',address:settings.notifyEmail},replyTo:{name:'',address:inquiry.email},subject:'New project inquiry — Sri Yaksha Technologies',text,html:frame('New project inquiry received','<table style="border-collapse:collapse;width:100%;font-size:14px">'+rows+'</table><h2 style="font-size:17px">Project requirements</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(inquiry.message)+'</p><p>Sign into your admin dashboard to manage this inquiry.</p>')};
}
