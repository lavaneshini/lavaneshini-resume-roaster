const { PDFParse } = require('pdf-parse');
const { cleanText } = require('./review.cjs');
const MAX_FILE_SIZE=2.5*1024*1024;
async function parsePDF(base64) {
  if(typeof base64!=='string'||base64.length>Math.ceil(MAX_FILE_SIZE*4/3)+4) throw new Error('PDF must be no larger than 2.5 MB.');
  if(!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) throw new Error('Invalid PDF upload.');
  const buffer=Buffer.from(base64,'base64');
  if(buffer.length>MAX_FILE_SIZE || !buffer.subarray(0,5).equals(Buffer.from('%PDF-'))) throw new Error('Please upload a valid PDF file under 2.5 MB.');
  let parser;
  try{
    parser=new PDFParse({data:new Uint8Array(buffer)});
    const result=await parser.getText({first:1,last:5});
    return cleanText(result.text);
  }catch(e){
    throw new Error('Unable to read a text-based resume from this PDF. Try another PDF or paste its text.');
  }finally{ if(parser) await parser.destroy().catch(()=>{}); }
}
module.exports={parsePDF,MAX_FILE_SIZE};
