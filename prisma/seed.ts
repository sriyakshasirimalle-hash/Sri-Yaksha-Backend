import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
const db=new PrismaClient();
const services=[
 {title:'Website Development',slug:'website-development',description:'Build responsive, accessible websites that present your business clearly and help customers find the information they need.',features:['Responsive layouts','Search-friendly structure','Content management','Performance optimization'],technologies:['React','TypeScript','HTML & CSS'],benefits:['Consistent experience across devices','Easier updates','Clearer customer journeys']},
 {title:'Mobile Application Development',slug:'mobile-application-development',description:'Create mobile experiences for business workflows and customer-facing applications, from initial design to release readiness.',features:['Android and iOS planning','API integration','Accessible interfaces','Release preparation'],technologies:['Flutter','React Native','REST APIs'],benefits:['Access on the go','Streamlined workflows','Consistent mobile experience']},
 {title:'E-commerce Development',slug:'e-commerce-development',description:'Design online stores around your catalogue, ordering workflow and customer experience, with practical integrations for day-to-day operations.',features:['Product catalogues','Cart and checkout','Order management','Payment integration planning'],technologies:['React','Node.js','MySQL'],benefits:['Simpler online purchasing','Centralized catalogue','Better order visibility']},
 {title:'Custom Software Development',slug:'custom-software-development',description:'Develop software tailored to your business processes, with carefully planned architecture and maintainable implementation.',features:['Requirements analysis','Role-based workflows','Integrations','Reporting interfaces'],technologies:['TypeScript','Node.js','MySQL','REST APIs'],benefits:['Software aligned with operations','Reduced manual work','Maintainable systems']},
 {title:'AI and Business Automation',slug:'ai-and-business-automation',description:'Identify repeatable business tasks and build practical automation and AI-assisted workflows with appropriate human oversight.',features:['Workflow mapping','Automation integrations','AI-assisted processing','Human review controls'],technologies:['Node.js','Python','API integrations'],benefits:['Less repetitive work','More consistent processes','Improved information flow']},
 {title:'Cloud Solutions and Hosting',slug:'cloud-solutions-and-hosting',description:'Plan and configure hosting environments for applications, with attention to reliability, secure configuration and ongoing operations.',features:['Deployment planning','Cloud configuration','Database hosting','Monitoring and backup planning'],technologies:['Docker','Linux','MySQL','Cloud platforms'],benefits:['Repeatable deployments','Clear infrastructure setup','Operational visibility']},
 {title:'Website Maintenance and Support',slug:'website-maintenance-and-support',description:'Keep your website usable and current through planned maintenance, updates and issue resolution tailored to your requirements.',features:['Content updates','Dependency maintenance','Issue investigation','Performance review'],technologies:['React','Web hosting','Monitoring tools'],benefits:['Current content','Reduced disruption risk','Ongoing technical support']}
];
async function main(){
 const email=process.env.ADMIN_EMAIL?.trim().toLowerCase(), password=process.env.ADMIN_PASSWORD;
 if(!email||!/^\S+@\S+\.\S+$/.test(email)||email.length>254||!password||password.length<16||Buffer.byteLength(password)>72)throw Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (16–72 bytes, strong unique password).');
 const existing=await db.adminUser.findUnique({where:{email}});
 if(!existing){await db.adminUser.create({data:{email,passwordHash:await bcrypt.hash(password,12)}});console.log('Admin created.');}else console.log('Admin already exists; password unchanged.');
 for(const [sortOrder,service] of services.entries())await db.service.upsert({where:{slug:service.slug},update:{},create:{...service,sortOrder,published:true}});
 console.log('Seven supplied services seeded; no sample projects, products or inquiries created.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>db.$disconnect());
