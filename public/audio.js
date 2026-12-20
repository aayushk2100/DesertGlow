let ctx;
export function sound(kind){
 try{
 ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume();
 let t=ctx.currentTime;
 function tone(f,end,d,type='sine',v=.08,delay=0){let o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t+delay);o.frequency.exponentialRampToValueAtTime(end,t+delay+d);g.gain.setValueAtTime(v,t+delay);g.gain.exponentialRampToValueAtTime(.001,t+delay+d);o.connect(g).connect(ctx.destination);o.start(t+delay);o.stop(t+delay+d+.01)}
 if(kind==='pulse'){tone(900,140,.16,'triangle',.14);tone(180,55,.19,'sine',.13)}
 if(kind==='empty')tone(210,90,.055,'square',.035);
 if(kind==='open'||kind==='close'){tone(kind==='open'?280:500,120,.12,'triangle');tone(700,400,.09,'sine',.04,.07)}
 if(kind==='load')tone(1300,800,.09,'sine',.07);
 if(kind==='draw'){tone(620,610,.7);tone(930,920,.8,'sine',.07,.04)}
 if(kind==='hit')tone(160,65,.12,'triangle');
 if(kind==='head'){tone(1400,1200,.32);tone(2100,1800,.22)}
 }catch{}
}
