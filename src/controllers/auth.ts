import { RequestHandler } from 'express';
import { loginSchema } from '../validators/schemas';
import { login } from '../services/auth';
export const signIn:RequestHandler=async(req,res)=>{const {email,password}=loginSchema.parse(req.body);res.set('Cache-Control','no-store').json(await login(email,password));};
export const me:RequestHandler=(_req,res)=>{res.set('Cache-Control','no-store').json(res.locals.admin);};
