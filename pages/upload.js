import {useEffect,useState} from 'react';
import {useRouter} from 'next/router';
import Link from 'next/link';
import {useApp} from '../lib/appContext';
import UploadDropzone from '../components/UploadDropzone';
import {SAMPLE_RESUME} from '../lib/sample';
const MAX_FILE=2.5*1024*1024;
async function fileBase64(file){
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(new Error('Could not read the selected file.'));reader.readAsDataURL(file);});
}
export default function UploadPage(){
 const router=useRouter(),{config,session}=useApp();
 const [method,setMethod]=useState('pdf'),[file,setFile]=useState(null),[text,setText]=useState(''),[role,setRole]=useState(''),[mode,setMode]=useState('rules'),[consent,setConsent]=useState(false),[save,setSave]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{if(router.isReady&&router.query.sample==='1'){setMethod('text');setText(SAMPLE_RESUME);}},[router.isReady,router.query.sample]);
 function chooseFile(candidate){setError('');if(!candidate){setFile(null);return;}if(!candidate.name.toLowerCase().endsWith('.pdf')||candidate.size===0||candidate.size>MAX_FILE){setFile(null);setError('Choose a non-empty PDF under 2.5 MB.');return;}setFile(candidate);}
 async function submit(event){
  event.preventDefault();setError('');
  if(method==='pdf'&&!file){setError('Please select a PDF.');return;}
  if(method==='text'&&text.trim().length<60){setError('Please enter at least 60 characters.');return;}
  if(mode==='ai'&&!consent){setError('Please confirm that you consent to sending resume text to Groq.');return;}
  if(mode==='ai'&&config?.auth&&!session){setError('Sign in to use live AI or choose the rule-based preview.');return;}
  setBusy(true);
  try{
   const payload={role,useAI:mode==='ai',save:save&&Boolean(session&&config?.db)};
   if(method==='pdf')payload.pdf=await fileBase64(file);else payload.text=text;
   const response=await fetch(method==='pdf'?'/api/upload':'/api/roast',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   const data=await response.json().catch(()=>({error:'The server returned an unexpected response.'}));
   if(!response.ok)throw new Error(data.error||'Review failed. Please try again.');
   const id=data.savedId||'local-'+crypto.randomUUID();
   if(!data.savedId)sessionStorage.setItem('roast:'+id,JSON.stringify({report:data.report,warning:data.warning}));
   await router.push('/feedback/'+id);
  }catch(e){setError(e.message||'Unable to analyze resume.');setBusy(false);}
 }
 return <div className="wrap upload-page">
  <Link className="back-link" href="/">← Home</Link>
  <header className="page-heading"><p className="eyebrow">Start a review</p><h1>Let's work on your resume.</h1><p>Upload your PDF or paste its text to get a focused, constructive review.</p></header>
  <div className="upload-layout">
   <form className="panel upload-panel" onSubmit={submit}>
    <h2>Your resume</h2>
    <div className="tabs" role="group" aria-label="Resume input method"><button type="button" aria-pressed={method==='pdf'} className={method==='pdf'?'active':''} disabled={busy} onClick={()=>{setMethod('pdf');setError('');}}>Upload PDF</button><button type="button" aria-pressed={method==='text'} className={method==='text'?'active':''} disabled={busy} onClick={()=>{setMethod('text');setError('');}}>Paste text</button></div>
    {method==='pdf'?<UploadDropzone file={file} onFile={chooseFile} disabled={busy}/>:<div><label htmlFor="resume-text" className="field-label">Resume content</label><textarea id="resume-text" value={text} onChange={e=>setText(e.target.value)} disabled={busy} maxLength={26000} rows={10} placeholder="Paste your resume here…"/><div className="inline-between"><span className="muted text-sm">{text.length.toLocaleString()} / 26,000 characters</span><button className="text-button" type="button" disabled={busy} onClick={()=>setText(SAMPLE_RESUME)}>Use sample resume</button></div></div>}
    {method==='pdf'&&<button className="text-button sample-link" type="button" disabled={busy} onClick={()=>{setMethod('text');setText(SAMPLE_RESUME);setError('');}}>Don't have a file? Use a sample resume.</button>}
    <label className="field-label" htmlFor="role">Target role <span>(optional)</span></label>
    <input id="role" value={role} maxLength={100} disabled={busy} onChange={e=>setRole(e.target.value)} placeholder="e.g. Mechanical Engineering Intern"/>
    <fieldset className="review-modes"><legend>Review method</legend>
      <label className={'mode-choice '+(mode==='rules'?'selected':'')}><input type="radio" name="mode" value="rules" disabled={busy} checked={mode==='rules'} onChange={()=>setMode('rules')}/><span><strong>Rule-based preview</strong><small>Instant writing checks without an AI provider.</small></span></label>
      <label className={'mode-choice '+(mode==='ai'?'selected':'')+(!config?.ai?' unavailable':'')}><input type="radio" name="mode" value="ai" disabled={busy||!config?.ai} checked={mode==='ai'} onChange={()=>setMode('ai')}/><span><strong>Live AI (Groq)</strong><small>{config?.ai?'AI-generated analysis and suggestions.':'Add GROQ_API_KEY to enable live AI.'}</small></span></label>
    </fieldset>
    {mode==='ai'&&<label className="check"><input type="checkbox" checked={consent} disabled={busy} onChange={e=>setConsent(e.target.checked)}/>I consent to sending the extracted resume text to Groq for analysis. Remove sensitive information first.</label>}
    {session&&config?.db&&<label className="check"><input type="checkbox" checked={save} disabled={busy} onChange={e=>setSave(e.target.checked)}/>Save this feedback to my private report history (not the original resume).</label>}
    {error&&<p role="alert" className="error">{error}</p>}
    <button type="submit" className="button dark submit-button" disabled={busy}>{busy?'Reviewing your resume…':'Get my feedback'}<span aria-hidden="true">{busy?'⋯':'→'}</span></button>
    <p className="small-note">Feedback is intended to support your own writing decisions, not predict hiring outcomes.</p>
   </form>
   <aside className="upload-aside">
    <div className="aside-card"><span className="step-icon">◎</span><h2>What we review</h2><ul><li><strong>Structure</strong><span>Sections, organization and readability</span></li><li><strong>Impact</strong><span>Clear contributions and outcomes</span></li><li><strong>Relevance</strong><span>Fit with your target role</span></li><li><strong>Clarity</strong><span>Concise, effective language</span></li></ul></div>
    <div className="privacy-note"><h3>Your privacy matters.</h3><p>Do not upload confidential documents or sensitive personal data. Resumes are processed only for the review. Report history is optional and requires sign-in and database configuration.</p></div>
   </aside>
  </div>
 </div>;
}
