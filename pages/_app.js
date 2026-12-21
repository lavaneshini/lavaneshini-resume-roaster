import Head from 'next/head';
import {useEffect,useState} from 'react';
import {getSession} from 'next-auth/react';
import Header from '../components/Header';
import '../styles/globals.css';
import {AppContext} from '../lib/appContext';
export default function App({Component,pageProps}){
 const [config,setConfig]=useState(null),[session,setSession]=useState(null);
 useEffect(()=>{let active=true;fetch('/api/config').then(r=>r.json()).then(async data=>{if(!active)return;setConfig(data);if(data.auth){const s=await getSession();if(active)setSession(s);}}).catch(()=>{if(active)setConfig({ai:false,auth:false,db:false});});return()=>{active=false};},[]);
 return <AppContext.Provider value={{config,session}}>
  <Head><title>Resume Roaster | Honest feedback, stronger resumes</title><meta name="description" content="Get practical feedback on your resume — structure, impact, relevance and clarity."/><meta name="viewport" content="width=device-width, initial-scale=1"/></Head>
  <Header config={config} session={session}/>
  <main id="main"><Component {...pageProps}/></main>
  <footer className="footer wrap"><span>Resume Roaster · Finlatics Project 2</span><span>Made by Lavaneshini Vijaya Kumar</span><span>Resume coaching, not a hiring decision.</span></footer>
 </AppContext.Provider>;
}
