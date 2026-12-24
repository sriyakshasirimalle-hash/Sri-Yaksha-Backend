import { db } from '../database/client';
import { inquirySchema } from '../validators/schemas';
import { HttpError } from '../utils/errors';
import { wakeEmailWorker } from './email';
export async function createInquiry(body:unknown){
 const {website,serviceId,...fields}=inquirySchema.parse(body);
 const service=serviceId?await db.service.findFirst({where:{id:serviceId,published:true}}):null;
 if(serviceId&&!service)throw new HttpError(400,'Select an available service.');
 // The inquiry and both durable email jobs are created atomically.
 const inquiry=await db.inquiry.create({data:{...fields,serviceId:service?.id,serviceName:service?.title??'Other / not sure',emails:{create:[{kind:'CLIENT_CONFIRMATION'},{kind:'COMPANY_NOTIFICATION'}]}},select:{id:true,createdAt:true}});
 wakeEmailWorker();
 return inquiry;
}
