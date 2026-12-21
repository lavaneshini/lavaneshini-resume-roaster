import NextAuth from 'next-auth';
import {authEnabled,authOptions} from '../../../lib/auth';
export default async function handler(req,res){
 if(!authEnabled)return res.status(503).json({error:'GitHub sign-in is not configured on this deployment.'});
 return NextAuth(req,res,authOptions);
}
