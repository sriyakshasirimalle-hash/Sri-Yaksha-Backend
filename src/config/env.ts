import 'dotenv/config';
import { z } from 'zod';
const optional=(s: string|undefined)=>s?.trim()||undefined;
const schema=z.object({
 NODE_ENV:z.enum(['development','test','production']).default('development'),
 PORT:z.coerce.number().int().min(1).max(65535).default(4000),
 DATABASE_URL:z.string().min(1),
 JWT_SECRET:z.string().min(32),
 FRONTEND_URL:z.string().min(1),
 TRUST_PROXY:z.enum(['0','1']).default('0'),
 SMTP_HOST:z.string().default('smtp.gmail.com'),
 SMTP_PORT:z.coerce.number().int().min(1).max(65535).default(465),
 SMTP_SECURE:z.enum(['true','false']).default('true'),
 SMTP_USER:z.preprocess(v=>typeof v==='string'?optional(v):v,z.string().email().optional()),
 SMTP_APP_PASSWORD:z.preprocess(v=>typeof v==='string'?optional(v)?.replace(/\s/g,''):v,z.string().min(1).optional()),
 SMTP_FROM_NAME:z.string().trim().min(1).max(120).default('Sri Yaksha Technologies'),
 INQUIRY_NOTIFY_EMAIL:z.preprocess(v=>typeof v==='string'?optional(v):v,z.string().email().optional()),
}).superRefine((v,ctx)=>{
 if(Boolean(v.SMTP_USER)!==Boolean(v.SMTP_APP_PASSWORD))ctx.addIssue({code:z.ZodIssueCode.custom,path:['SMTP_USER'],message:'Configure both SMTP_USER and SMTP_APP_PASSWORD, or leave both empty.'});
 if(v.SMTP_USER&&!v.INQUIRY_NOTIFY_EMAIL)ctx.addIssue({code:z.ZodIssueCode.custom,path:['INQUIRY_NOTIFY_EMAIL'],message:'Set a company notification email when SMTP is enabled.'});
});
export const env=schema.parse(process.env);
export const origins=env.FRONTEND_URL.split(',').map(s=>new URL(s.trim()).origin);
const database=new URL(env.DATABASE_URL);
if(database.protocol!=='mysql:')throw new Error('DATABASE_URL must use mysql://.');
if(env.NODE_ENV==='production'){
 if(database.searchParams.get('sslaccept')!=='strict'||!database.searchParams.get('sslcert')){
  throw new Error('Production MySQL DATABASE_URL must specify sslaccept=strict and sslcert (trusted CA path).');
 }
 if(origins.some(origin=>!origin.startsWith('https://')))throw new Error('Production FRONTEND_URL must use HTTPS.');
}
