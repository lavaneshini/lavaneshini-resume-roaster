import {getServerSession} from 'next-auth/next';
import {authEnabled,authOptions} from '../../../lib/auth';
import {dbEnabled,getDb} from '../../../lib/db';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'GET required.'});}
 if(!authEnabled||!dbEnabled)return res.status(503).json({error:'Report history is not configured.'});
 const session=await getServerSession(req,res,authOptions);
 if(!session?.user?.id)return res.status(401).json({error:'Sign in to view your reports.'});
 try{
   const reports=await getDb().resumeReport.findMany({where:{ownerId:session.user.id},orderBy:{createdAt:'desc'},take:30,select:{id:true,score:true,createdAt:true,report:true}});
   return res.json({reports:reports.map(r=>({id:r.id,score:r.score,createdAt:r.createdAt,headline:r.report.headline,mode:r.report.mode}))});
 }catch{return res.status(503).json({error:'Could not load report history.'});}
}
