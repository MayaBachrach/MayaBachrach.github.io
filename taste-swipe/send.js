// "Send to Claudia": puts the answers of both games in one text file and opens the phone's own share menu. Nothing leaves the phone before that tap.
function tasteFile(){const g=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},log=g('taste-swipe-v1')||[],lv=g('taste-levels-v1')||{},lab=g('taste-swipe-lab');
  const cats=[...new Set(log.map(s=>s.c||''))],boards=[...new Set(log.map(s=>s.b||''))];
  const row=s=>[s.id,s.like===null?'-':s.like?(s.wt===2?2:1):0,cats.indexOf(s.c||''),boards.indexOf(s.b||''),s.nu===undefined?'':+s.nu,s.way||'',s.t?Math.round(s.t/1000):''].join(',');
  return'Maya\'s taste answers\nswipes: pin,answer(2 love 1 like 0 no - skip),category,board,new,way,time\n'+JSON.stringify({made:new Date().toISOString(),cats,boards,lab,levels:lv.lv||{},guesses:lv.g||[]})+'\nSWIPES '+log.length+'\n'+log.map(row).join('\n')+'\n'}
async function sendTaste(b){const f=new File([tasteFile()],'maya-taste.txt',{type:'text/plain'});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});b.textContent='Sent';return}catch(e){if(e.name==='AbortError')return}}
  const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),9000);b.textContent='Saved to your downloads'}
