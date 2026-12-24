import test from 'node:test';
import assert from 'node:assert/strict';
const base=process.env.TEST_API_URL||'http://localhost:4000/api';
if(process.env.ALLOW_TEST_WRITES!=='yes')throw Error('Use only an isolated test database; set ALLOW_TEST_WRITES=yes.');
const email=process.env.ADMIN_EMAIL,password=process.env.ADMIN_PASSWORD;
if(!email||!password)throw Error('Test admin environment variables required.');
let token;
async function call(path,{method='GET',body,auth=false,headers={}}={}){
 const response=await fetch(base+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(auth?{Authorization:'Bearer '+token}:{}),...headers},body:body?JSON.stringify(body):undefined});
 return {status:response.status,body:response.status===204?null:await response.json()};
}
test('database, auth, public reads, protected CRUD and inquiry lifecycle',async()=>{
 assert.equal((await call('/health')).body.database,'connected');
 assert.equal((await call('/inquiries')).status,401);
 assert.equal((await call('/services/admin')).status,401);
 assert.equal((await call('/products',{method:'POST',body:{}})).status,401);
 assert.equal((await call('/auth/login',{method:'POST',body:{email,password:'wrong-password'}})).status,401);
 const login=await call('/auth/login',{method:'POST',body:{email,password}});
 assert.equal(login.status,200);token=login.body.token;
 assert.equal((await call('/auth/me',{auth:true})).body.email,email);
 assert.equal((await call('/admin/overview',{auth:true})).status,200);
 assert.equal((await call('/health',{headers:{Origin:'https://untrusted.invalid'}})).status,403);
 const publicServices=await call('/services?limit=100');assert.equal(publicServices.status,200);assert.ok(publicServices.body.items.length>=7);
 assert.equal((await call('/inquiries',{method:'POST',body:{name:'x'}})).status,400);
 const ids=[];
 let inquiry;
 try{
 for(const kind of ['services','products','projects']){
  const record={title:'Integration test record',description:'Temporary record created by automated tests.',technologies:['TypeScript'],published:false,sortOrder:999,...(kind==='services'?{slug:'integration-'+Date.now(),features:['Test feature'],benefits:['Test benefit']}:{imageUrl:null,link:null})};
  const create=await call('/'+kind,{method:'POST',body:record,auth:true});assert.equal(create.status,201,JSON.stringify(create.body));const id=create.body.id;ids.push([kind,id]);
  assert.equal((await call('/'+kind+'/'+id)).status,404);
  assert.equal((await call('/'+kind+'/admin/'+id,{auth:true})).status,200);
  assert.equal((await call('/'+kind+'/'+id,{method:'PUT',body:{...record,published:true},auth:true})).status,200);
  assert.equal((await call('/'+kind+'/'+id)).status,200);
  assert.equal((await call('/'+kind+'/'+id,{method:'DELETE'})).status,401);
 }
 const submitted=await call('/inquiries',{method:'POST',body:{name:'Integration Test',email:'integration@example.invalid',phone:'+919999999999',serviceId:ids[0][1],message:'Temporary integration test inquiry.',website:''}});
 assert.equal(submitted.status,201,JSON.stringify(submitted.body));inquiry=submitted.body.id;
 assert.equal((await call('/inquiries/'+inquiry)).status,401);
 const details=await call('/inquiries/'+inquiry,{auth:true});
 assert.equal(details.body.status,'NEW');
 assert.deepEqual(details.body.emails.map(e=>e.kind).sort(),['CLIENT_CONFIRMATION','COMPANY_NOTIFICATION']);
 assert.ok(details.body.emails.every(e=>e.status==='PENDING'));
 assert.equal((await call('/inquiries/'+inquiry+'/emails/retry',{method:'POST'})).status,401);
 assert.equal((await call('/inquiries/'+inquiry+'/emails/retry',{method:'POST',auth:true})).body.queued,0);
 assert.equal((await call('/inquiries/'+inquiry+'/status',{method:'PATCH',body:{status:'COMPLETED'},auth:true})).body.status,'COMPLETED');
 assert.equal((await call('/inquiries/'+inquiry,{method:'DELETE',auth:true})).status,204);inquiry=null;
 }finally{if(inquiry)await call('/inquiries/'+inquiry,{method:'DELETE',auth:true});for(const [kind,id] of ids)assert.equal((await call('/'+kind+'/'+id,{method:'DELETE',auth:true})).status,204);}
});
