export default function ScoreCircle({score}){
 const safe=Math.max(0,Math.min(100,Number(score)||0));
 return <div className="score-circle" role="img" aria-label={'Resume writing score: '+safe+' out of 100'} style={{'--progress':safe+'%'}}><div><strong>{safe}</strong><span>out of 100</span></div></div>;
}
