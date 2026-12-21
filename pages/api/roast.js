import {apiPost,finishReview} from '../../lib/handleReview';
const {cleanText}=require('../../lib/review.cjs');
export const config={api:{bodyParser:{sizeLimit:'100kb'}}};
export default async function handler(req,res){
 if(!apiPost(req,res))return;
 let text;
 try{text=cleanText(req.body?.text);}catch(error){return res.status(400).json({error:error.message});}
 return finishReview(req,res,text);
}
