import {useRouter} from 'next/router';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import ScoreCircle from '../../components/ScoreCircle';
import FeedbackCard from '../../components/FeedbackCard';
export default function FeedbackPage(){
 const router=useRouter(),[report,setReport]=useState(null),[error,setError]=useState(''),[warning,setWarning]=useState('');
 useEffect(()=>{
  if(!router.isReady||typeof router.query.id!=='string')return;
  const id=router.query.id;let active=true;setReport(null);setError('');setWarning('');
  if(id.startsWith('local-')){
    try{const item=JSON.parse(sessionStorage.getItem('roast:'+id));if(!item?.report)throw Error();setReport(item.report);setWarning(item.warning||'');}catch{setError('This temporary review is not available in this tab. Start a new review.');}
  }else fetch('/api/reports/'+encodeURIComponent(id)).then(async r=>{const data=await r.json();if(!r.ok)throw Error(data.error);if(active)setReport(data.report);}).catch(e=>{if(active)setError(e.message||'Could not load report.');});
  return()=>{active=false};
 },[router.isReady,router.query.id]);
 if(error)return <div className="wrap report-page"><div className="panel"><h1>Report unavailable</h1><p className="error">{error}</p><Link className="button dark" href="/upload">New review</Link></div></div>;
 if(!report)return <div className="wrap report-page"><p role="status">Loading your feedback…</p></div>;
 const download=()=>{
  const content=['RESUME ROASTER — '+(report.mode==='ai'?'Groq AI review':'Rule-based preview'),'Writing score: '+report.score+'/100',report.headline,report.summary,'',...report.categories.map(c=>c.label+': '+c.score+'/100 — '+c.note),'','STRENGTHS',...report.strengths.map(s=>'- '+s),'','IMPROVEMENTS',...report.improvements.map(s=>'- '+s),'','SUGGESTED REWRITES',...report.rewrites.map(s=>'- '+s),'','Educational writing feedback; not a hiring score.'].join('\n');
  const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));const anchor=document.createElement('a');anchor.href=url;anchor.download='resume-feedback.txt';anchor.click();URL.revokeObjectURL(url);
 };
 return <div className="wrap report-page">
  <div className="report-heading"><div><Link href="/upload" className="back-link">← New review</Link><h1>Your feedback.</h1><p className="muted">{report.mode==='ai'?'Groq AI review':'Rule-based preview'} · {report.wordCount} words reviewed</p></div><button className="button outline" onClick={download}>Download feedback ↓</button></div>
  {warning&&<p className="warning" role="status">{warning}</p>}
  <div className="report-grid">
   <section className="panel score-card"><div><p className="eyebrow">Overall writing score</p><h2>{report.headline}</h2><p className="muted">{report.summary}</p></div><ScoreCircle score={report.score}/></section>
   <section className="panel breakdown"><h2>Score breakdown</h2>{report.categories.map(c=><div key={c.label} className="category"><div className="inline-between"><strong>{c.label}</strong><b>{c.score}/100</b></div><div className="bar-track"><i style={{width:c.score+'%'}}/></div><p>{c.note}</p></div>)}</section>
   <FeedbackCard variant="good" heading="What's working" items={report.strengths}/>
   <FeedbackCard heading="What to improve" items={report.improvements}/>
   <div className="full-span"><FeedbackCard variant="rewrite" heading="Suggested bullet rewrites" items={report.rewrites}/></div>
  </div>
  <div className="report-end"><p>Use accurate details in every revision. This score is an educational writing aid, not a prediction of employment.</p><Link className="button dark" href="/upload">Review another resume →</Link></div>
 </div>;
}
