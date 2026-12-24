import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { HttpError } from '../utils/errors';
export const errorHandler:ErrorRequestHandler=(error,_req,res,_next)=>{
  if(error instanceof ZodError){res.status(400).json({error:'Please check the submitted fields.',issues:error.issues.map(i=>({field:i.path.join('.'),message:i.message}))});return;}
  if(error instanceof HttpError){res.status(error.status).json({error:error.message});return;}
  if(error instanceof Prisma.PrismaClientKnownRequestError){
    if(error.code==='P2025'){res.status(404).json({error:'Record not found.'});return;}
    if(error.code==='P2002'){res.status(409).json({error:'A record with this unique value already exists.'});return;}
    if(error.code==='P2003'){res.status(409).json({error:'Related record no longer exists.'});return;}
  }
  if(error?.type==='entity.parse.failed'){res.status(400).json({error:'Invalid JSON.'});return;}
  if(error?.type==='entity.too.large'){res.status(413).json({error:'Request too large.'});return;}
  console.error('Unhandled request error:',error?.name ?? 'UnknownError');
  res.status(500).json({error:'Something went wrong. Please try again later.'});
};
