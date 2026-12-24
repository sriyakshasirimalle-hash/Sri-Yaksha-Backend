import { db } from '../database/client';
import { itemSchema,serviceSchema } from '../validators/schemas';
export type Kind='services'|'products'|'projects';
export async function listCatalog(kind:Kind,admin:boolean,skip:number,take:number){
 const where=admin?{}:{published:true};const orderBy=[{sortOrder:'asc' as const},{createdAt:'desc' as const},{id:'asc' as const}];
 switch(kind){
  case 'services':return db.$transaction([db.service.findMany({where,skip,take,orderBy}),db.service.count({where})]);
  case 'products':return db.$transaction([db.product.findMany({where,skip,take,orderBy}),db.product.count({where})]);
  case 'projects':return db.$transaction([db.project.findMany({where,skip,take,orderBy}),db.project.count({where})]);
 }
}
export async function getCatalog(kind:Kind,id:string,admin:boolean){
 const where={id,...(admin?{}:{published:true})};
 switch(kind){case 'services':return db.service.findFirst({where});case 'products':return db.product.findFirst({where});case 'projects':return db.project.findFirst({where});}
}
export async function saveCatalog(kind:Kind,body:unknown,id?:string){
 if(kind==='services'){const data=serviceSchema.parse(body);return id?db.service.update({where:{id},data}):db.service.create({data});}
 const data=itemSchema.parse(body);
 if(kind==='products')return id?db.product.update({where:{id},data}):db.product.create({data});
 return id?db.project.update({where:{id},data}):db.project.create({data});
}
export async function deleteCatalog(kind:Kind,id:string){
 switch(kind){case 'services':return db.service.delete({where:{id}});case 'products':return db.product.delete({where:{id}});case 'projects':return db.project.delete({where:{id}});}
}
