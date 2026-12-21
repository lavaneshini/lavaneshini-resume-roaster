import {getServerSession} from 'next-auth/next';
import {authEnabled,authOptions} from '../../../lib/auth';
import {dbEnabled,getDb} from '../../../lib/db';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!['GET','DELETE'].includes(req.method)){res.setHeader('Allow','GET, DELETE');return res.status(405).json({error:'GET or DELETE required.'});}
 if(!authEnabled||!dbEnabled)return res.status(503).json({error:'Report storage is not configured.'});
 const session=await getServerSession(req,res,authOptions);
 if(!session?.user?.id)return res.status(401).json({error:'Sign in to view this report.'});
 if(typeof req.query.id!=='string')return res.status(400).json({error:'Invalid report ID.'});
 try{
   const where={id:req.query.id,ownerId:session.user.id};
   if(req.method==='DELETE'){
     const deleted=await getDb().resumeReport.deleteMany({where});
     return deleted.count?res.status(200).json({deleted:true}):res.status(404).json({error:'Report not found.'});
   }
   const row=await getDb().resumeReport.findFirst({where});
   if(!row)return res.status(404).json({error:'Report not found.'});
   return res.status(200).json({report:row.report});
 }catch{return res.status(503).json({error:'Could not access this report.'});}
}
