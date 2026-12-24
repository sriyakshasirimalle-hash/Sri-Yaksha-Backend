import nodemailer from 'nodemailer';
import { env } from './env';
export const mailEnabled=Boolean(env.SMTP_USER&&env.SMTP_APP_PASSWORD&&env.INQUIRY_NOTIFY_EMAIL);
export const mailTransport=mailEnabled?nodemailer.createTransport({
 host:env.SMTP_HOST,port:env.SMTP_PORT,secure:env.SMTP_SECURE==='true',
 requireTLS:env.SMTP_SECURE==='false',
 auth:{user:env.SMTP_USER,pass:env.SMTP_APP_PASSWORD},
 tls:{minVersion:'TLSv1.2',rejectUnauthorized:true},
 connectionTimeout:8000,greetingTimeout:8000,socketTimeout:20000,
 disableFileAccess:true,disableUrlAccess:true
}):null;
