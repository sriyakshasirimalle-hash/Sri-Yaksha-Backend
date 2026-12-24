import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { db } from '../database/client';
import { env } from '../config/env';
import { HttpError } from '../utils/errors';
const dummyHash='$2b$12$C6UzMDM.H6dfI/f/IKcEe.5YlYhWnVr0i3aUFXRt6wO4sDrZFBsHq';
export async function login(email:string,password:string){
 const account=await db.adminUser.findUnique({where:{email}});
 const valid=await bcrypt.compare(password,account?.passwordHash??dummyHash);
 if(!account||!valid)throw new HttpError(401,'Incorrect email or password.');
 return {token:jwt.sign({role:'admin'},env.JWT_SECRET,{subject:account.id,issuer:'sri-yaksha',audience:'sri-yaksha-admin',algorithm:'HS256',expiresIn:'1h'}),user:{id:account.id,email:account.email}};
}
