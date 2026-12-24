import { mailTransport } from '../config/mail';
async function verify(){
 if(!mailTransport)throw new Error('SMTP not configured. Set SMTP_USER, SMTP_APP_PASSWORD and INQUIRY_NOTIFY_EMAIL.');
 await mailTransport.verify();
 console.log('SMTP connection and authentication verified (no email sent).');
}
verify().catch(()=>{console.error('SMTP verification failed. Check your app password, email, network and hosting SMTP restrictions.');process.exitCode=1;});
