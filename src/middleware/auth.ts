import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { db } from '../database/client';
import { HttpError } from '../utils/errors';
export const requireAdmin:RequestHandler=async(req,res,next)=>{
 const token=req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
 if(!token)throw new HttpError(401,'Please sign in.');
 let payload:jwt.JwtPayload;
 try{const decoded=jwt.verify(token,env.JWT_SECRET,{algorithms:['HS256'],issuer:'sri-yaksha',audience:'sri-yaksha-admin'});if(typeof decoded==='string'||decoded.role!=='admin'||!decoded.sub)throw Error();payload=decoded;}catch{throw new HttpError(401,'Session expired or invalid.');}
 const admin=await db.adminUser.findUnique({where:{id:payload.sub},select:{id:true,email:true}});
 if(!admin)throw new HttpError(401,'Account unavailable.');
 res.locals.admin=admin;next();
};
