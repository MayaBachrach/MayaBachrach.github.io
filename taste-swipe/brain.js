// The thinking part of the game. It runs beside the page, so a tap never waits for it.
const EYE={on:false};let log=[];
const vk=t=>{let h=2166136261;for(const k of t)h=Math.imul(h^k.charCodeAt(0),16777619)>>>0;return h&0x3fffffff};
const ei=e=>EYE.ix.get(vk(e.id));
const cos=(a,b)=>{const{X,D,Q}=EYE;let s=0;a*=D;b*=D;for(let d=0;d<Q;d++)s+=X[a+d]*X[b+d];return s};
const TL=3,TN=5;
// ---- a "way of guessing" is a set of dials. The lab below breeds and tests them on her own answers.
const G0={lr:1,kn:1,nope:.6,nw:0,ca:0,gl:1,gt:1,gc:1,l2:.004,hl:150,hn:300,un:1,own:30,tau:.12};
const FRESH=[G0,{...G0,kn:0},{...G0,lr:0},{...G0,ca:1.2,kn:.3,lr:.5},{...G0,gl:.3,gt:1.6,gc:1.2,kn:.4},{...G0,gt:.3,gc:.3,nw:.5},
  {...G0,lr:.4,kn:.3,nw:1.2,tau:.08},{...G0,hl:50,hn:80},{...G0,hl:900,hn:900,own:60},{...G0,nope:1.1,un:1.8}];
const RANGE={lr:[0,2],kn:[0,2],nope:[0,1.6],nw:[0,2],ca:[0,2],gl:[.2,1.6],gt:[.2,1.6],gc:[.2,1.6],l2:[.0005,.04],hl:[25,2000],hn:[25,2000],un:[.3,2],own:[0,150],tau:[.05,.3]};
let LAB={n:0,g:G0,top:[],hist:[]};
const saveLab=()=>postMessage({lab:LAB});
function note(i,like){const{n}=EYE,arr=like?EYE.L:EYE.N,T=like?TL:TN,g=LAB.g,so=g.nw?(like?EYE.SL:EYE.SN):null;like?EYE.cl++:EYE.cn++;
  for(let j=0;j<n;j++){const c=j===i?0:cos(i,j);if(so&&j!==i)so[j]+=Math.exp((c-1)/g.tau);if(c>EYE.T[j])EYE.T[j]=c;const o=j*T;if(c<=arr[o])continue;let q=0;while(q+1<T&&arr[o+q+1]<c){arr[o+q]=arr[o+q+1];q++}arr[o+q]=c}}
// remember what she loved and what she passed on
function recall(){const n=EYE.n;EYE.L=new Float32Array(n*TL);EYE.N=new Float32Array(n*TN);EYE.SL=new Float32Array(n);EYE.SN=new Float32Array(n);EYE.T=new Float32Array(n);EYE.cl=EYE.cn=0;EYE.loved=[];let a=0,b=0;
  for(let q=log.length-1;q>=0;q--){const s=log[q],i=ei(s);if(i===undefined||s.like===null)continue;if(s.like){if(a++<260){note(i,true);EYE.loved.push([i,(s.wt===2?2:1)*(.35+.65*Math.exp(-a/40))])}}else if(b++<350)note(i,false)}
  for(const x of EYE.extra||[]){const i=ei(x);if(i!==undefined)note(i,x.like)}EYE.loved.reverse();if(LAB.g.own)for(const i of EYE.mine)note(i,true)}
// the lessons: [pic, loved?, weight], newest answers first
function lessons(g,ans){const R=[];let ny=0,nn=0,likes=0;for(const x of ans)likes+=x.y;
  if(g.own)for(const i of EYE.mine)R.push([i,1,g.own/(g.own+likes)]);
  for(let q=ans.length-1,age=1;q>=0&&R.length<1700;q--,age++){const x=ans[q];R.push([x.i,x.y,(x.y?x.w:x.w*(x.w<.6?g.un:1))*(.4+Math.exp(-age/(x.y?g.hl:g.hn)))])}
  for(const x of EYE.extra||[]){const i=ei(x);if(i!==undefined)R.push([i,x.like?1:0,x.wt*.7])}
  for(let q=0;q<250;q++)R.push([(q*2654435761>>>0)%EYE.n,0,.12]);
  for(const x of R)x[1]?ny+=x[2]:nn+=x[2];for(const x of R)x[2]*=.5/((x[1]?ny:nn)||1);return R}
const dials=g=>{const{D,Q}=EYE,c=new Float32Array(D);for(let d=0;d<D;d++)c[d]=d<Q?g.gl:d<D-15?g.gt:g.gc;return c};
function fit(R,g,W,b,rounds){const{D,X}=EYE,sc=dials(g),F=new Float32Array(D);let u=new Float32Array(D).fill(1),lam=1;
  for(let it=0;it<8;it++){F.fill(0);for(const[i,,w]of R){const o=i*D;let z=0;for(let d=0;d<D;d++)z+=X[o+d]*sc[d]*u[d];z*=w;for(let d=0;d<D;d++)F[d]+=z*X[o+d]*sc[d]}lam=Math.sqrt(F.reduce((s,x)=>s+x*x,0))||1;for(let d=0;d<D;d++)u[d]=F[d]/lam}
  const L=.3*lam+g.l2,V=W.slice(),VS=new Float32Array(D);let t=1;
  for(let it=0;it<rounds;it++){F.fill(0);let gb=0;for(let d=0;d<D;d++)VS[d]=V[d]*sc[d];
    for(const[i,y,w]of R){const o=i*D;let z=b;for(let d=0;d<D;d++)z+=X[o+d]*VS[d];const e=w*(1/(1+Math.exp(-z))-y);gb+=e;for(let d=0;d<D;d++)F[d]+=e*X[o+d]}
    b-=gb;const t2=(1+Math.sqrt(1+4*t*t))/2;for(let d=0;d<D;d++){const w=V[d]-(F[d]*sc[d]+g.l2*V[d])/L;V[d]=w+(t-1)/t2*(w-W[d]);W[d]=w}t=t2}
  for(let d=0;d<D;d++)VS[d]=W[d]*sc[d];return[VS,b]}
// her separate tastes: the centres of groups of loved pics
function tastes(ids){const{X,D,Q}=EYE,k=Math.min(14,Math.ceil(ids.length/8));if(!k)return[];let C=Array.from({length:k},(_,q)=>X.slice(ids[q*ids.length/k|0]*D,(ids[q*ids.length/k|0])*D+Q));
  for(let it=0;it<5;it++){const S=C.map(()=>new Float32Array(Q));for(const i of ids){let m=-9,h=0;C.forEach((c,q)=>{let z=0;for(let d=0;d<Q;d++)z+=c[d]*X[i*D+d];if(z>m){m=z;h=q}});for(let d=0;d<Q;d++)S[h][d]+=X[i*D+d]}
    C=S.map((v,q)=>{const l=Math.sqrt(v.reduce((s,x)=>s+x*x,0));return l?v.map(x=>x/l):C[q]})}return C}
const closest=(C,i)=>{const{X,D,Q}=EYE;let m=-1;for(const c of C){let z=0;for(let d=0;d<Q;d++)z+=c[d]*X[i*D+d];if(z>m)m=z}return m};
const linear=(V,i)=>{const{X,D}=EYE;let z=0;for(let d=0;d<D;d++)z+=X[i*D+d]*V[d];return z};
// add up the parts a way of guessing uses, each brought to the same scale
function blend(parts,m,ref){const out=new Float32Array(m);for(const[w,a]of parts){if(!w)continue;let mu=0,v=0,c=0;for(let q=ref;q<m;q++){mu+=a[q];c++}mu/=c;for(let q=ref;q<m;q++)v+=(a[q]-mu)**2;const sd=Math.sqrt(v/c)||1;for(let q=0;q<m;q++)out[q]+=w*(a[q]-mu)/sd}return out}
const fam=i=>EYE.L[i*TL+TL-1];
const loveRate=a=>a.length?a.filter(s=>s.like).length/a.length:0;
const fresh250=()=>log.filter(s=>s.nu!==undefined&&s.like!==null).slice(-600);
function newStats(){const a=fresh250(),n=a.filter(s=>s.nu),o=a.filter(s=>!s.nu);return{n:n.length,nr:loveRate(n),o:o.length,or:loveRate(o)}}
const answers=()=>log.filter(s=>s.like!==null).map(s=>({i:ei(s),y:s.like?1:0,w:s.wt||1,t:s.t||0,grid:!!s.wt})).filter(x=>x.i!==undefined);
const lean=(l,k,c,g,t)=>g.nw?Math.log((l/k+1e-6)/(c/t+1e-6)):0;
function study(){const{n}=EYE,g=LAB.g;EYE.W??=new Float32Array(EYE.D);const[V,b]=fit(lessons(g,answers()),g,EYE.W,EYE.b||0,60);EYE.b=b;
  const C=g.ca?tastes([...EYE.loved.map(x=>x[0]),...(g.own?EYE.mine:[])]):[],A=new Float32Array(n),B=new Float32Array(n),K=new Float32Array(n),S=new Float32Array(n);
  for(let i=0;i<n;i++){A[i]=linear(V,i);let l=0,m=0;for(let q=0;q<TL;q++)l+=EYE.L[i*TL+q];for(let q=0;q<TN;q++)m+=EYE.N[i*TN+q];B[i]=l/TL-g.nope*m/TN;if(g.ca)K[i]=closest(C,i);S[i]=lean(EYE.SL[i],EYE.cl||1,EYE.SN[i],g,EYE.cn||1)}
  EYE.fin=blend([[g.lr,A],[g.kn,B],[g.ca,K],[g.nw,S]],n,0);EYE.sorted=[...EYE.fin].sort((x,y)=>x-y);const f=Array.from({length:n},(_,i)=>EYE.src[i]===254?2:fam(i)).sort((x,y)=>x-y);EYE.newLine=f[n*.33|0]}

// ---- the lab: every 1000 answers, ten ways of guessing sit an exam made of her own answers. Silent by design.
// Exam: learn only from older answers, then say which pic she picked out of the same screen. 50% is blind luck.
const BG=Array.from({length:240},(_,q)=>(q*40503+17)%6000);
const pause=()=>new Promise(r=>setTimeout(r,8));
async function exam(g,ans,cuts){const marks=[],news=[];for(const[from,to,F]of cuts){await pause();const past=ans.slice(0,from),test=ans.slice(from,to),ids=[...test.map(x=>x.i),...BG],m=ids.length;
    const A=new Float32Array(m),B=new Float32Array(m),K=new Float32Array(m),S=new Float32Array(m);
    if(g.lr){const[V]=fit(lessons(g,past),g,new Float32Array(EYE.D),0,45);for(let q=0;q<m;q++)A[q]=linear(V,ids[q])}
    await pause();const lv=past.filter(x=>x.y).slice(-260).map(x=>x.i).concat(g.own?EYE.mine:[]),no=past.filter(x=>!x.y).slice(-350).map(x=>x.i),C=g.ca?tastes(lv):[];
    if(g.kn||g.nw||g.ca)for(let q=0;q<m;q++){const i=ids[q],best=(a,T)=>{const t=new Float32Array(T);let s=0;for(const j of a){const c=j===i?0:cos(i,j);if(g.nw)s+=Math.exp((c-1)/g.tau);if(c>t[0]){t[0]=c;t.sort()}}return[t.reduce((x,y)=>x+y,0)/T,s]};
      const[l,sl]=best(lv,TL),[d,sn]=best(no,TN);B[q]=l-g.nope*d;S[q]=lean(sl,lv.length||1,sn,g,no.length||1);if(g.ca)K[q]=closest(C,i);if(q%60===59)await pause()}
    const f=blend([[g.lr,A],[g.kn,B],[g.ca,K],[g.nw,S]],m,test.length);let ok=0,all=0,ok2=0,all2=0;
    const sets=new Map();test.forEach((x,q)=>{const k=x.grid?'g'+x.t:'s'+(q/10|0);sets.has(k)?sets.get(k).push(q):sets.set(k,[q])});
    for(const v of sets.values())for(const a of v)if(test[a].y)for(const c of v)if(!test[c].y){const h=f[a]>f[c]?1:f[a]===f[c]?.5:0;if(F&&F[a]){all2++;ok2+=h}else{all++;ok+=h}}
    if(all)marks.push(ok/all);if(all2>40)news.push(ok2/all2)}
  const avg=a=>a.reduce((x,y)=>x+y,0)/(a.length||1),o=avg(marks),w=news.length?avg(news):o;return{m:(o+w)/2,o,w}}
// which exam pics were unlike everything she had loved by then
async function newness(ans,from,to){const lv=ans.slice(0,from).filter(x=>x.y).slice(-700).map(x=>x.i).concat(EYE.mine),v=[];
  for(let q=from;q<to;q++){let m=-1;for(const j of lv)if(j!==ans[q].i)m=Math.max(m,cos(ans[q].i,j));v.push(m);if(q%40===39)await pause()}
  const line=[...v].sort((a,b)=>a-b)[v.length*.35|0];return v.map(x=>x<=line)}
const tweak=(g,big)=>{const o={...g},ks=Object.keys(RANGE).sort(()=>Math.random()-.5).slice(0,big?7:4);
  for(const k of ks){const[a,b]=RANGE[k],wide=a>0&&b/a>20;let v=wide?o[k]*Math.exp((Math.random()*2-1)*(big?1.6:.8)):o[k]+(Math.random()*2-1)*(b-a)*(big?.5:.22);o[k]=+Math.min(b,Math.max(a,v)).toFixed(4)}
  if(!o.lr&&!o.kn&&!o.ca&&!o.nw)o.lr=1;return o};
let testing=false;
async function lab(){if(testing||!EYE.on)return;const done=log.filter(s=>s.like!==null),n=done.length,last=LAB.hist.at(-1);
  // normally each 1000 answers; sooner if she suddenly loves far fewer pics than before
  const since=n-LAB.n,home=a=>{const h=a.filter(s=>!s.nu);return h.length>60?h:a},now=loveRate(home(done.slice(-250))),drop=last&&since>=300&&since<1000&&last.rate>0&&now<last.rate*.65;
  if(since<1000&&!drop)return;testing=true;
  try{const ans=answers(),N=ans.length;if(N<400){LAB.n=n;saveLab();return}
    const cuts=[[.55,.7],[.7,.85],[.85,1]].map(c=>c.map(x=>Math.round(x*N))),rate=loveRate(home(done.slice(-Math.min(1000,Math.max(300,since))))),worse=drop||last&&rate<last.rate*.92;
    for(const c of cuts)c.push(await newness(ans,c[0],c[1]));const st=newStats();
    let ten;if(!LAB.top.length)ten=FRESH;
    // things got worse: half from bold changes, half from other families, instead of polishing the same two
    else if(worse)ten=[...[0,1,2,3,4].map(q=>tweak((LAB.old||LAB.top)[q%2]||LAB.top[0],true)),...[...FRESH].sort(()=>Math.random()-.5).slice(0,5).map(g=>tweak(g,true))];
    else ten=[0,1].flatMap(q=>[1,2,3,4,5].map(()=>tweak(LAB.top[q]||LAB.top[0],false)));
    const res=[];for(const g of ten){const x=await exam(g,ans,cuts);res.push([x.m,g,x])}
    const was=await exam(LAB.g,ans,cuts),now0=was.m;res.sort((a,b)=>b[0]-a[0]);
    LAB.old=LAB.top;LAB.top=res.slice(0,2).map(x=>x[1]);
    // the one in charge keeps the job unless somebody beats it
    const win=res[0][0]>now0+.002;if(win)LAB.g=res[0][1];else LAB.top=[LAB.g,res[0][1]];
    LAB.n=n;LAB.hist=[...LAB.hist,{n,rate:+rate.toFixed(3),was:+now0.toFixed(3),best:+res[0][0].toFixed(3),worst:+res.at(-1)[0].toFixed(3),old:+(win?res[0][2]:was).o.toFixed(3),fresh:+(win?res[0][2]:was).w.toFixed(3),newLoved:+st.nr.toFixed(3),newShown:st.n,oldLoved:+st.or.toFixed(3),win,early:!!drop,shake:!!worse}].slice(-40);
    saveLab();if(win){EYE.W=new Float32Array(EYE.D);EYE.b=0;recall();study();tell()}
  }catch(e){console.warn('lab',e)}finally{testing=false}}

const tell=()=>{const F=new Float32Array(EYE.n);for(let i=0;i<EYE.n;i++)F[i]=fam(i);postMessage({fin:EYE.fin,fam:F,twin:EYE.T,newLine:EYE.newLine})};
let work=Promise.resolve(),t=0;
onmessage=e=>{const m=e.data;work=work.then(async()=>{
  if(m.eyes){const b=m.eyes,D=m.D,sz=D+5,n=b.byteLength/sz|0,dv=new DataView(b),i8=new Int8Array(b),X=new Float32Array(n*D),src=new Uint8Array(n),ix=new Map(),mine=[];
    for(let i=0;i<n;i++){ix.set(dv.getUint32(i*sz,true),i);src[i]=i8[i*sz+4]&255;if(src[i]===254)mine.push(i);for(let d=0;d<D;d++)X[i*D+d]=i8[i*sz+5+d]/200}
    Object.assign(EYE,{D,Q:m.Q,n,X,src,ix,mine,on:true});if(m.lab?.g)LAB=m.lab}
  if(m.log){log=m.log;EYE.extra=m.extra;recall();study();tell();
    // then compare with everything older, to catch the same picture posted twice
    const old=log.filter(s=>s.like!==null).map(ei).filter(i=>i!==undefined).slice(0,-400);for(let q=0;q<old.length;q++){for(let j=0;j<EYE.n;j++)if(j!==old[q]&&EYE.T[j]<.9){const c=cos(old[q],j);if(c>EYE.T[j])EYE.T[j]=c}if(q%40===39)await pause()}
    if(old.length)tell()}
  if(m.add){log.push(...m.add);for(const s of m.add){const i=ei(s);if(i===undefined||s.like===null)continue;note(i,!!s.like);if(s.like)EYE.loved.push([i,1.3])}study();tell()}
  clearTimeout(t);t=setTimeout(()=>{work=work.then(()=>lab())},4000)}).catch(x=>console.warn('brain',x))};
