import {useRef,useState} from 'react';
export default function UploadDropzone({file,onFile,error,disabled}){
 const ref=useRef(null),[dragging,setDragging]=useState(false);
 return <div>
  <div className={'dropzone '+(dragging?'dragging':'')} onDragOver={e=>{e.preventDefault();if(!disabled)setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);if(!disabled)onFile(e.dataTransfer.files[0]);}}>
   <input ref={ref} id="resume-file" className="sr-only" type="file" accept="application/pdf,.pdf" disabled={disabled} onChange={e=>{onFile(e.target.files[0]);e.target.value='';}}/>
   <div className="file-icon" aria-hidden="true"><span>PDF</span></div>
   {file?<><strong>{file.name}</strong><span className="muted">{(file.size/1024).toFixed(0)} KB</span><button type="button" className="text-button" onClick={()=>onFile(null)} disabled={disabled}>Remove file</button></>:<><strong>Drop your PDF resume here</strong><span className="muted">Text-based PDF · Maximum 2.5 MB · First 5 pages</span><button className="button outline" type="button" disabled={disabled} onClick={()=>ref.current?.click()}>Choose PDF</button></>}
  </div>
  {error&&<p className="error" role="alert">{error}</p>}
 </div>;
}
