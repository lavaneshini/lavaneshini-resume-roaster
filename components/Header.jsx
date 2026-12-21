import Link from 'next/link';
import {signIn,signOut} from 'next-auth/react';
export default function Header({config,session}){
 return <header className="site-header"><a className="skip-link" href="#main">Skip to content</a><nav className="wrap nav" aria-label="Main navigation">
  <Link href="/" className="brand"><span className="mark" aria-hidden="true"><i/><i/><i/></span><span>resume<span className="brand-bold">roaster.</span></span></Link>
  <div className="nav-actions">
    {config?.db&&session&&<Link className="nav-link" href="/history">My reports</Link>}
    {config?.auth&&(session?<button className="nav-link" onClick={()=>signOut({callbackUrl:'/'})}>Sign out</button>:<button className="nav-link" onClick={()=>signIn('github',{callbackUrl:location.href})}>Sign in</button>)}
    <Link className="button dark compact" href="/upload">Review my resume <span aria-hidden="true">→</span></Link>
  </div>
 </nav></header>;
}
