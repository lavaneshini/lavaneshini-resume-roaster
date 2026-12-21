const MAX_TEXT = 26000;
const CATEGORIES = ['Structure', 'Impact', 'Relevance', 'Clarity'];
function cleanText(text) {
  if (typeof text !== 'string') throw new Error('Enter resume text or upload a PDF.');
  const trimmed = text.replace(/\u0000/g, '').trim();
  if (trimmed.length < 60) throw new Error('The resume needs at least 60 readable characters. Try a text-based PDF or paste the text.');
  if (trimmed.length > MAX_TEXT) throw new Error('Resume text is too long. Please shorten it to 26,000 characters.');
  return trimmed;
}
function redact(text) {
  return text.replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g,'[email removed]')
    .replace(/(?:\+?\d[\d().\-\s]{7,}\d)/g, match => match.includes('\n') ? match : '[possible phone removed]');
}
function clamp(number) { return Math.max(0, Math.min(100, Math.round(number))); }
function inspect(text) {
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const lines = text.split(/\n+/).map(x=>x.trim()).filter(Boolean);
  const sections = [
    ['Education', /\beducation\b|\bdegree\b|\buniversity\b/i],
    ['Experience or projects', /\bexperience\b|\bprojects?\b|\binternship\b/i],
    ['Skills', /\bskills\b|\btechnical skills\b/i],
    ['Contact', /\bcontact\b|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|\[email removed\]/i]
  ];
  const missing=sections.filter(([,pattern])=>!pattern.test(text)).map(([name])=>name);
  const actionCount=(text.match(/\b(?:built|created|developed|designed|implemented|improved|reduced|increased|managed|led|analyzed|analysed|organized|organised|tested|delivered|automated|coordinated)\b/gi)||[]).length;
  const metrics=(text.match(/\b\d+(?:\.\d+)?\s?(?:%|hours?|days?|users?|projects?|teams?|students?|kg|mm|cm|items?|tasks?)\b|\b\d+(?:\.\d+)?%/gi)||[]).length;
  const bullets=lines.filter(line=>/^[-•*–]\s/.test(line)).length;
  const longLines=lines.filter(line=>line.split(/\s+/).length>35).length;
  return {wordCount,lines,missing,actionCount,metrics,bullets,longLines};
}
function ruleReview(raw, role='') {
  const text=cleanText(raw), m=inspect(text);
  const scores=[
    clamp(96-m.missing.length*17-(m.lines.length<5?12:0)),
    clamp(42+Math.min(m.actionCount,8)*4+Math.min(m.metrics,5)*5),
    clamp(80-(m.missing.includes('Skills')?23:0)-(m.missing.includes('Experience or projects')?18:0)+(role?6:0)),
    clamp(90-(m.longLines>2?18:0)-(m.wordCount<100?20:0)-(m.wordCount>850?15:0)+(m.bullets>2?5:0))
  ];
  const strengths=[];
  if(m.missing.length<=1) strengths.push('Most common resume sections are represented.');
  if(m.actionCount>1) strengths.push('Action verbs help communicate your contributions.');
  if(m.metrics>0) strengths.push('Some quantified details give readers useful context.');
  if(m.bullets>2) strengths.push('Bullet points make key information easier to scan.');
  if(!strengths.length) strengths.push('You have a starting draft that can be refined.');
  const improvements=[];
  if(m.missing.length) improvements.push('Add or clearly label these sections: '+m.missing.join(', ')+'.');
  if(m.metrics<2) improvements.push('Include truthful, measurable outcomes where available. Do not invent figures.');
  if(m.actionCount<4) improvements.push('Begin project or experience bullets with specific action verbs, then explain the result.');
  if(m.longLines>2 || m.bullets<3) improvements.push('Break dense paragraphs into concise, readable bullets.');
  if(m.wordCount<100) improvements.push('Add relevant project detail, coursework, skills and results.');
  if(m.wordCount>850) improvements.push('Prioritize relevant evidence and remove unnecessary repetition.');
  if(role) improvements.push('Tailor your skills and project examples to the stated target role: '+role.slice(0,100)+'.');
  if(improvements.length<3) improvements.push('Proofread for consistent formatting, spelling and dates.');
  if(improvements.length<3) improvements.push('Confirm that every bullet connects to the role you want.');
  const notes=[
    m.missing.length?'Some expected headings or contact details were not detected.':'The common resume sections appear present.',
    'Detected '+m.actionCount+' action verbs and '+m.metrics+' possible measurable details.',
    'Relevant skills and experience should match the target role without inventing qualifications.',
    'Review line lengths, bullet consistency and spelling for readability.'
  ];
  return {
    mode:'rules', score:clamp(scores.reduce((a,b)=>a+b,0)/scores.length),
    headline:m.metrics<2?'Good bones. Add evidence, not adjectives.':'A solid foundation. Make every bullet count.',
    summary:'A rule-based review of '+m.wordCount+' words. This is a writing-quality illustration, not an employer screening score.',
    categories:CATEGORIES.map((label,index)=>({label,score:scores[index],note:notes[index]})),
    strengths, improvements:improvements.slice(0,6),
    rewrites:[
      'Use: “Designed [component or project] using [tool] to achieve [verified outcome].”',
      'Use: “Collaborated with [team or group] to complete [task]; improved [verified result or lesson].”'
    ],
    wordCount:m.wordCount
  };
}
function safeString(value, max) { return typeof value==='string' ? value.trim().slice(0,max) : ''; }
function list(value, limit, fallback) {
  const items=Array.isArray(value)?value.map(x=>safeString(x,450)).filter(Boolean).slice(0,limit):[];
  return items.length?items:fallback;
}
function normalizeAI(raw, fallback) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Invalid AI output');
  const incoming=Array.isArray(raw.categories)?raw.categories:[];
  const categories=CATEGORIES.map((label,index)=>{
    const item=incoming.find(c=>c?.label===label);
    return {label,score:typeof item?.score==='number'&&Number.isFinite(item.score)?clamp(item.score):fallback.categories[index].score,note:safeString(item?.note,260)||fallback.categories[index].note};
  });
  return {
    mode:'ai',
    score:clamp(categories.reduce((sum,item)=>sum+item.score,0)/categories.length),
    headline:safeString(raw.headline,150)||fallback.headline,
    summary:safeString(raw.summary,700)||fallback.summary,
    categories,
    strengths:list(raw.strengths,5,fallback.strengths),
    improvements:list(raw.improvements,6,fallback.improvements),
    rewrites:list(raw.rewrites,4,fallback.rewrites),
    wordCount:fallback.wordCount
  };
}
module.exports={cleanText,redact,inspect,ruleReview,normalizeAI,MAX_TEXT};
