import test from 'node:test';
import assert from 'node:assert/strict';
import nodemailer from 'nodemailer';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {buildInquiryMail}=require('../dist/services/email-template.js');
const inquiry={id:'ce56a166-dc1a-4e03-bff4-4cec723a9b11',name:'<script>alert(1)</script>',email:'customer@example.invalid',phone:'+919999999999',company:null,serviceName:'Website Development',budget:null,message:'<img src=x onerror=alert(1)> private client requirements'};
const settings={senderName:'Sri Yaksha Technologies',senderEmail:'sender@example.invalid',notifyEmail:'office@example.invalid'};
test('both email templates route safely and build real MIME without sending',async()=>{
 const transport=nodemailer.createTransport({streamTransport:true,buffer:true,newline:'unix'});
 const client=buildInquiryMail('CLIENT_CONFIRMATION',inquiry,settings);
 const office=buildInquiryMail('COMPANY_NOTIFICATION',inquiry,settings);
 assert.equal(client.to.address,inquiry.email);
 assert.equal(office.to.address,settings.notifyEmail);
 assert.equal(office.replyTo.address,inquiry.email);
 assert.ok(client.text.includes(inquiry.id));
 assert.ok(!client.text.includes(inquiry.message));
 assert.ok(office.text.includes(inquiry.message));
 assert.ok(!client.html.includes('<script>'));
 assert.ok(client.html.includes('&lt;script&gt;'));
 assert.ok(!office.html.includes('<img src=x'));
 assert.ok(office.html.includes('&lt;img'));
 const [a,b]=await Promise.all([transport.sendMail(client),transport.sendMail(office)]);
 for(const mail of [a,b]){
  const raw=mail.message.toString();
  assert.match(raw,/multipart\/alternative/i);
  assert.match(raw,/Content-Type: text\/plain/i);
  assert.match(raw,/Content-Type: text\/html/i);
 }
});
