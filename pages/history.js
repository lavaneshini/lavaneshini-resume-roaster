import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useApp} from '../lib/appContext';
import {signIn} from 'next-auth/react';
export default function History(){
 const {config,session}=useApp(),[reports,setReports]=useState(null),[error,setError]=useState('');
 useEffect(()=>{if(config?.db&&session){fetch('/api/reports').then(async r=>{const data=await r.json();if(!r.ok)throw Error(data.error);setReports(data.reports);}).catch(e=>setError(e.message));}},[config?.db,session]);
 async function remove(id){if(!confirm('Delete this saved report?'))return;try{const r=await fetch('/api/reports/'+id,{method:'DELETE'});if(!r.ok)throw Error('Could not delete the report.');setReports(list=>list.filter(item=>item.id!==id));}catch(e){setError(e.message);}}
 return <div className="wrap report-page"><Link href="/upload" className="back-link">← New review</Link><h1>My reports</h1><p className="muted">Your saved feedback, visible only to your account.</p><div className="panel history-panel">
 {error&&<p className="error" role="alert">{error}</p>}
 {!config?<p>Loading…</p>:!config.db?<p>Private report storage isn't configured on this deployment.</p>:!session?<button className="button dark" onClick={()=>signIn('github')}>Sign in with GitHub</button>:!reports?<p>Loading reports…</p>:reports.length===0?<p>No saved reports yet. <Link className="text-button" href="/upload">Review a resume</Link> and choose to save it.</p>:reports.map(r=><div className="history-row" key={r.id}><div><Link href={'/feedback/'+r.id}><strong>{r.headline}</strong></Link><p className="muted text-sm">{new Date(r.createdAt).toLocaleDateString()} · {r.mode==='ai'?'AI':'Preview'} · {r.score}/100</p></div><button className="text-button" onClick={()=>remove(r.id)}>Delete</button></div>)}
 </div></div>;
}
