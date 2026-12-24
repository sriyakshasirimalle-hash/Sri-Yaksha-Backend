import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { db } from '../database/client';
import { requireAdmin } from '../middleware/auth';
import { createInquiry } from '../services/inquiries';
import { idSchema,pageSchema,statusSchema } from '../validators/schemas';
import { HttpError } from '../utils/errors';
export const inquiryRouter=Router();
inquiryRouter.post('/',rateLimit({windowMs:15*60*1000,limit:6,standardHeaders:true,legacyHeaders:false,message:{error:'Too many inquiries. Please try later.'}}),async(req,res)=>{res.status(201).json(await createInquiry(req.body));});
inquiryRouter.use(requireAdmin);
inquiryRouter.get('/',async(req,res)=>{const {page,limit}=pageSchema.parse(req.query);const [items,total]=await db.$transaction([db.inquiry.findMany({skip:(page-1)*limit,take:limit,orderBy:[{createdAt:'desc'},{id:'asc'}]}),db.inquiry.count()]);res.json({items,total,page,limit});});
inquiryRouter.get('/:id',async(req,res)=>{const result=await db.inquiry.findUnique({where:{id:idSchema.parse(req.params.id)},include:{emails:{select:{kind:true,status:true,attempts:true,sentAt:true}}}});if(!result)throw new HttpError(404,'Inquiry not found.');res.json(result);});
inquiryRouter.patch('/:id/status',async(req,res)=>{res.json(await db.inquiry.update({where:{id:idSchema.parse(req.params.id)},data:statusSchema.parse(req.body)}));});
inquiryRouter.delete('/:id',async(req,res)=>{await db.inquiry.delete({where:{id:idSchema.parse(req.params.id)}});res.status(204).end();});

inquiryRouter.post('/:id/emails/retry',async(req,res)=>{
 const id=idSchema.parse(req.params.id);
 if(!await db.inquiry.findUnique({where:{id},select:{id:true}}))throw new HttpError(404,'Inquiry not found.');
 const result=await db.inquiryEmail.updateMany({where:{inquiryId:id,status:'FAILED'},data:{status:'PENDING',attempts:0,nextAttemptAt:new Date(),leaseUntil:null,leaseToken:null}});
 res.json({queued:result.count});
});
