import Link from 'next/link';
import {useApp} from '../lib/appContext';
import ScoreCircle from '../components/ScoreCircle';
export default function Home(){
 const {config}=useApp();
 return <>
  <section className="hero wrap">
   <div className="hero-copy">
    <p className="eyebrow"><span className="status-dot"/> Resume feedback tool</p>
    <h1>Your resume.<br/>A little more <em>oomph.</em></h1>
    <p className="lead">Get honest, constructive feedback on what works, what needs work, and how to make your experience stand out.</p>
    <div className="button-row"><Link href="/upload" className="button lime">Review my resume <span>→</span></Link><Link href="/upload?sample=1" className="button outline">Try a sample</Link></div>
    <p className="small-note">PDF or pasted text · No resume storage by default</p>
   </div>
   <div className="hero-preview" aria-label="Illustrative sample feedback report">
    <div className="preview-top"><span>Example review</span><span className="preview-pill">Writing quality</span></div>
    <div className="preview-score"><ScoreCircle score={74}/><div><p className="small-label">OVERALL SCORE</p><h2>Good bones.<br/>More evidence.</h2><p className="muted">Make your strongest work easy to find.</p></div></div>
    <div className="preview-bars">{[['Structure',88],['Impact',61],['Relevance',76],['Clarity',71]].map(([label,score])=><div className="preview-bar" key={label}><span>{label}</span><div className="bar-track"><i style={{width:score+'%'}}/></div><b>{score}</b></div>)}</div>
    <div className="preview-tip"><span aria-hidden="true">→</span><div><strong>Top suggestion</strong><p>Replace vague claims with concrete, truthful results.</p></div></div>
   </div>
  </section>
  <section className="section-alt"><div className="wrap how-section"><h2>From draft to direction.</h2><div className="how-grid">
   <div><span className="step-icon">↑</span><h3>Upload or paste</h3><p>Add a text-based PDF or paste your resume. A sample is included if you want to explore first.</p></div>
   <div><span className="step-icon">◎</span><h3>Get your review</h3><p>See a score and specific feedback on structure, impact, relevance and clarity.</p></div>
   <div><span className="step-icon">→</span><h3>Improve confidently</h3><p>Use practical suggested rewrites and prioritize your next edits.</p></div>
  </div><div className="mode-note"><strong>{config?.ai?'Live AI available':'Try the rule-based preview'}</strong><span>{config?.ai?'Choose live AI for Groq-generated feedback, or run the rule-based review.':'The app works without an API key. Add a Groq API key on the server to enable live AI feedback.'}</span><Link href="/upload">Start your review →</Link></div></div></section>
 </>;
}
