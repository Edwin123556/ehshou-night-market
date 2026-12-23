const M=require('./engine.js'),{play}=require('./sim.js');const T=[.96,.92,.87,.84,.82,.8,.77,.74,.72,.68,.65,.6],N=10,out=[];
for(let k=1;k<=12;k++){let lo=.6,hi=9,best;for(let i=0;i<8;i++){const m=Math.sqrt(lo*hi);M.HARD[k-1]=m;const r=Array.from({length:N},(_,j)=>play(k,j+1)),f=r.reduce((a,b)=>a+(b.win?b.food:0),0)/N,w=r.filter(q=>q.win).length/N;if(!best||Math.abs(f-T[k-1])<Math.abs(best.f-T[k-1]))best={m,f,w,t:r.reduce((a,b)=>a+b.t,0)/N/60};f>T[k-1]?lo=m:hi=m}
M.HARD[k-1]=best.m;out.push(+best.m.toFixed(2));console.log(k,M.MAPS[k-1].name,'x'+best.m.toFixed(2),'food '+Math.round(best.f*100)+'%','win '+Math.round(best.w*100)+'%',best.t.toFixed(1)+'min')}
console.log(JSON.stringify(out));
