import {apiPost,finishReview} from '../../lib/handleReview';
const {parsePDF}=require('../../lib/pdfParser');
export const config={api:{bodyParser:{sizeLimit:'4mb'}}};
export default async function handler(req,res){
 if(!apiPost(req,res))return;
 let text;
 try{text=await parsePDF(req.body?.pdf);}catch(error){return res.status(400).json({error:error.message});}
 return finishReview(req,res,text);
}
