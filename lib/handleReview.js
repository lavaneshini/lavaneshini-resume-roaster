import {getServerSession} from 'next-auth/next';
import {authEnabled,authOptions} from './auth';
import {dbEnabled,getDb} from './db';
const {roastResume}=require('./claude');
export function apiPost(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.setHeader('Allow','POST');res.status(405).json({error:'POST required.'});return false;}
 return true;
}
export async function finishReview(req,res,text){
 const role=typeof req.body?.role==='string'?req.body.role.trim().slice(0,100):'';
 const ai=req.body?.useAI===true;
 if(ai&&!process.env.GROQ_API_KEY)return res.status(400).json({error:'Live AI is not configured. Select rule-based preview.'});
 if(ai&&authEnabled){
    const session=await getServerSession(req,res,authOptions);
    if(!session?.user?.id)return res.status(401).json({error:'Sign in to use live AI, or select rule-based preview.'});
 }
 let report;
 try{report=await roastResume(text,role,ai);}
 catch(error){return res.status(ai?502:400).json({error:ai?'AI review unavailable. Retry or use rule-based preview.':error.message});}
 let savedId=null,warning=null;
 if(req.body?.save===true&&authEnabled&&dbEnabled){
    try{
      const session=await getServerSession(req,res,authOptions);
      if(!session?.user?.id)warning='Sign in to save reports. Your review is available for this tab.';
      else{
        const row=await getDb().resumeReport.create({data:{ownerId:session.user.id,score:report.score,report}});
        savedId=row.id;
      }
    }catch{warning='The review is ready, but saving to the database failed.';}
 }
 return res.status(200).json({report,savedId,warning});
}
