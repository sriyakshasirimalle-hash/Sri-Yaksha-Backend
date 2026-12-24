import { z } from 'zod';
const clean=(min:number,max:number)=>z.string().trim().min(min).max(max).refine(v=>!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v),'Invalid control characters');
const title=clean(2,160);
const list=z.array(clean(1,200)).max(25);
const url=z.string().trim().max(2048).url().refine(s=>/^https:\/\//i.test(s),'An HTTPS URL is required').nullable().optional();
const common={title,description:clean(10,5000),technologies:list,published:z.boolean(),sortOrder:z.number().int().min(0).max(10000)};
export const serviceSchema=z.object({...common,slug:z.string().min(2).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),features:list,benefits:list}).strict();
export const itemSchema=z.object({...common,imageUrl:url,link:url}).strict();
export const loginSchema=z.object({email:z.string().trim().toLowerCase().email().max(254),password:z.string().min(1).max(72).refine(v=>Buffer.byteLength(v)<=72,"Password too long")}).strict();
export const inquirySchema=z.object({
 name:clean(2,120),email:z.string().trim().toLowerCase().email().max(254),phone:z.string().trim().regex(/^\+?[\d ()-]{7,25}$/).refine(v=>v.replace(/\D/g,'').length>=7 && v.replace(/\D/g,'').length<=15,'Enter a valid phone number'),
 company:clean(0,160).optional(),serviceId:z.string().uuid().optional(),budget:clean(0,100).optional(),message:clean(10,4000),website:z.string().max(0).optional()
}).strict();
export const statusSchema=z.object({status:z.enum(['NEW','CONTACTED','IN_PROGRESS','COMPLETED'])}).strict();
export const idSchema=z.string().uuid();
export const pageSchema=z.object({page:z.coerce.number().int().min(1).max(100000).default(1),limit:z.coerce.number().int().min(1).max(100).default(25)});
