const test=require('node:test'),assert=require('node:assert/strict');
const {cleanText,redact,ruleReview,normalizeAI}=require('../lib/review.cjs');
const {roastResume}=require('../lib/claude.js');
const sample='Sample Candidate\nContact: sample@example.com\nEDUCATION\nEngineering degree\nPROJECTS\n- Designed and tested a model.\n- Improved output by 15%.\nSKILLS\nTechnical drawing and teamwork';
test('rejects empty and oversized resume',()=>{assert.throws(()=>cleanText(''));assert.throws(()=>cleanText('a'.repeat(26001)));});
test('redacts contact details',()=>assert(!redact(sample).includes('sample@example.com')));
test('scores resume and returns meaningful categories',()=>{const report=ruleReview(sample,'Engineer');assert.equal(report.mode,'rules');assert.equal(report.categories.length,4);assert(report.score>=0&&report.score<=100);assert(report.improvements.some(s=>s.includes('Engineer')));});
test('AI normalization clamps and supplies valid fallback fields',()=>{const base=ruleReview(sample);const report=normalizeAI({categories:[{label:'Impact',score:150,note:'Test'}]},base);assert.equal(report.mode,'ai');assert.equal(report.categories[1].score,100);assert(report.rewrites.length);});
test('rule-based review works without AI key',async()=>{const r=await roastResume(sample,'',false);assert.equal(r.mode,'rules');});
test('Groq response is normalized and provider errors are handled',async()=>{const original=global.fetch,previous=process.env.GROQ_API_KEY;process.env.GROQ_API_KEY='test-only';
 try{global.fetch=async(url,options)=>{assert(url.includes('groq.com'));assert.equal(options.headers.Authorization,'Bearer test-only');const body=JSON.parse(options.body);assert.equal(body.response_format.type,'json_object');assert(!body.messages[1].content.includes('sample@example.com'));return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({headline:'Specific feedback',summary:'Improve impact.',categories:[{label:'Impact',score:85,note:'Show results.'}],strengths:['Good structure'],improvements:['Add evidence'],rewrites:['Designed [part].']})}}]})};};
 const r=await roastResume(sample,'Engineer',true);assert.equal(r.mode,'ai');assert.equal(r.headline,'Specific feedback');global.fetch=async()=>({ok:false});await assert.rejects(roastResume(sample,'',true),/AI service unavailable/);
 }finally{global.fetch=original;if(previous===undefined)delete process.env.GROQ_API_KEY;else process.env.GROQ_API_KEY=previous;}
});
