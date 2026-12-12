const $ = id => document.getElementById(id);
let state = {serial:0, tokens:[]};
try { const saved=JSON.parse(localStorage.getItem('queueless-v1')); if(saved && Array.isArray(saved.tokens)) state=saved; } catch(e) {}
const waiting=()=>state.tokens.filter(t=>t.status==='waiting');
const current=()=>state.tokens.find(t=>t.status==='serving');
function render(){
 try{localStorage.setItem('queueless-v1',JSON.stringify(state));}catch(e){$('notice').textContent='Browser storage unavailable; changes may not persist.';}
 $('waiting').textContent=waiting().length; $('serving').textContent=current()?.id || '—'; $('completed').textContent=state.tokens.filter(t=>t.status==='completed').length;
 $('next').disabled=!!current() || !waiting().length; $('finish').disabled=!current();
 const queue=$('queue');queue.replaceChildren();
 const active=state.tokens.filter(t=>['waiting','serving'].includes(t.status));
 if(!active.length) queue.textContent='No active tokens. Generate one to get started.';
 active.forEach(t=>{const row=document.createElement('div');row.className='entry';const info=document.createElement('div');const title=document.createElement('strong');title.textContent=t.id+' · '+t.name;const detail=document.createElement('span');detail.textContent=t.service+' | '+(t.status==='serving'?'Now serving':'Position '+(waiting().indexOf(t)+1)+' · ~'+((waiting().indexOf(t)+(current()?1:0))*5)+' min');info.append(title,detail);row.append(info);if(t.status==='waiting'){const cancel=document.createElement('button');cancel.textContent='Cancel';cancel.onclick=()=>{t.status='cancelled';render();};row.append(cancel);}queue.append(row);});
}
$('form').addEventListener('submit',e=>{e.preventDefault();const name=$('name').value.trim();if(!name)return;const id='Q'+String(++state.serial).padStart(3,'0');state.tokens.push({id,name,service:$('service').value,status:'waiting'});$('form').reset();$('notice').textContent='Token '+id+' generated successfully.';render();});
$('next').onclick=()=>{if(!current()&&waiting().length){waiting()[0].status='serving';render();}};
$('finish').onclick=()=>{if(current()){current().status='completed';render();}};
render();
