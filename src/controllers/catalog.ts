import { Router } from 'express';
import { requireAdmin } from '../middleware/auth';
import { idSchema,pageSchema } from '../validators/schemas';
import { Kind,listCatalog,getCatalog,saveCatalog,deleteCatalog } from '../services/catalog';
import { HttpError } from '../utils/errors';
export function catalogRouter(kind:Kind){
 const router=Router();
 router.get('/admin',requireAdmin,async(req,res)=>{const {page,limit}=pageSchema.parse(req.query);const [items,total]=await listCatalog(kind,true,(page-1)*limit,limit);res.json({items,total,page,limit});});
 router.get('/',async(req,res)=>{const {page,limit}=pageSchema.parse(req.query);const [items,total]=await listCatalog(kind,false,(page-1)*limit,limit);res.json({items,total,page,limit});});
 router.get('/admin/:id',requireAdmin,async(req,res)=>{const item=await getCatalog(kind,idSchema.parse(req.params.id),true);if(!item)throw new HttpError(404,'Record not found.');res.json(item);});
 router.get('/:id',async(req,res)=>{const item=await getCatalog(kind,idSchema.parse(req.params.id),false);if(!item)throw new HttpError(404,'Record not found.');res.json(item);});
 router.post('/',requireAdmin,async(req,res)=>{res.status(201).json(await saveCatalog(kind,req.body));});
 router.put('/:id',requireAdmin,async(req,res)=>{res.json(await saveCatalog(kind,req.body,idSchema.parse(req.params.id)));});
 router.delete('/:id',requireAdmin,async(req,res)=>{await deleteCatalog(kind,idSchema.parse(req.params.id));res.status(204).end();});
 return router;
}
