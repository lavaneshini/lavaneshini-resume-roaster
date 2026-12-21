export default function FeedbackCard({heading,items,variant='normal'}){
 return <section className={'feedback-card '+variant}><h2>{heading}</h2><ul>{items.map((item,index)=><li key={index}><span aria-hidden="true">{variant==='good'?'✓':variant==='rewrite'?'→':index+1}</span><p>{item}</p></li>)}</ul></section>;
}
