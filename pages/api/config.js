import {authEnabled} from '../../lib/auth';
import {dbEnabled} from '../../lib/db';
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 res.status(200).json({ai:Boolean(process.env.GROQ_API_KEY),auth:authEnabled,db:authEnabled&&dbEnabled});
}
