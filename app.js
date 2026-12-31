'use strict';
const $=id=>document.getElementById(id);
const paths={
 wallet:'M20 8V5H5a2 2 0 0 0 0 4h16v12H5a2 2 0 0 1-2-2V7M21 13h-5v4h5',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
 plus:'M12 4v16M4 12h16',x:'M5 5l14 14M19 5L5 19',right:'M4 12h16m-6-6 6 6-6 6',
 in:'M19 5L5 19M5 7v12h12',out:'M5 19L19 5M7 5h12v12',
 edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',delete:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
 target:'M20 10a9 9 0 1 1-6-6M16 12a4 4 0 1 1-4-4m0 4 9-9m-4 4V3m0 4h4',
 food:'M4 3v7q3 3 6 0V3M7 3v18M18 3q-5 3-4 11h4m0-11v18',
 travel:'M5 18V5q0-3 14-1v14zM5 12h14M8 15h1m6 0h1M7 18v3m10-3v3',
 books:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 play:'M3 4h18v16H3zM10 9l5 3-5 3z',other:'M3 7h18l-1 14H4zM8 9V6a4 4 0 0 1 8 0v3'
};
const icon=k=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const income=['Pocket money','Gift','Earnings','Other income'];
const expenses=['Snacks','Travel','Books','Entertainment','Shopping','Food','Other'];
const symbols=['food','travel','books','play','other','food','wallet'];
const colors=['#7045df','#27b7a0','#ffaf42','#f27892','#619afa','#b06dd5','#838599'];
const options=arr=>arr.map(x=>'<option>'+x+'</option>').join('');
$('filter').innerHTML=options(['All categories',...income,...expenses]);
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const money=n=>(n<0?'−':'')+'₹'+(Math.abs(n)/100).toLocaleString('en-IN',{minimumFractionDigits:n%100?2:0});
function day(offset=0){
 const d=new Date();
 return new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()+offset)).toISOString().slice(0,10);
}
const pretty=s=>new Date(s+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const key='moneywise.v1';
function samples(){
 const rows=[['Snacks',90,'Café with friends',0],['Travel',120,'Metro recharge',1],['Pocket money',1500,'Weekly allowance',2],['Books',300,'Textbooks',3],['Entertainment',200,'Movie tickets',4],['Snacks',450,'Campus café',5],['Travel',380,'Bus pass',7],['Snacks',360,'Snacks with friends',8],['Books',100,'Notebook',9],['Pocket money',1400,'Allowance',10]];
 return {entries:rows.map(([cat,n,note,d],id)=>({id,cat,n:n*100,note,date:day(-d),sample:true})),goal:{name:'Headphones',n:200000,date:day(20),sample:true}};
}
let state,historyPage=false,locked=false;
function load(){
 try{state=JSON.parse(localStorage.getItem(key))??samples();localStorage.setItem(key,JSON.stringify(state))}
 catch{state??=samples();locked=true;warn()}
}
function warn(){
 $('warning').hidden=false;
 $('warning').textContent='Browser storage unavailable. Changes are temporary. Enable storage before using MoneyWise.';
}
load();
function save(){
 if(!locked)try{localStorage.setItem(key,JSON.stringify(state))}catch{locked=true;warn()}
 $('modal').close();render();
}
function total(entries){return entries.reduce((s,e)=>s+e.n,0)}
const incoming=e=>income.includes(e.cat);
function spark(arr,cls){
 let points=[0];for(const e of arr.slice().reverse()) points.push(points.at(-1)+e.n);
 if(!arr.length)return '';
 let line=points.map((v,i)=>i*120/arr.length+','+(47-42*v/points.at(-1))).join(' ');
 return '<svg aria-hidden="true" class="spark '+cls+'" viewBox="0 0 120 55"><defs><linearGradient id="'+cls+'" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".19"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><polygon fill="url(#'+cls+')" points="0,55 '+line+' 120,55"/><polyline points="'+line+'" stroke="currentColor" stroke-opacity=".65" stroke-width="2.6" fill="none"/></svg>';
}
function render(){
 const {entries,goal:g}=state;
 entries.sort((a,b)=>b.date.localeCompare(a.date));
 const ins=entries.filter(incoming),outs=entries.filter(e=>!incoming(e));
 const balance=total(ins)-total(outs);
 $('clear').hidden=!(g?.sample||entries.some(e=>e.sample));
 $('stats').innerHTML=[['Current balance',balance,'wallet',''],['Money received',total(ins),'in',spark(ins,'in')],['Money spent',total(outs),'out',spark(outs,'out')]].map(([label,n,k,chart])=>'<div class="stat"><div class="statlabel"><i class="badge '+k+'">'+icon(k)+'</i>'+label+'</div><div class="value" style="'+(money(n).length>9?'font-size:21px;background:inherit':'')+'">'+money(n)+'</div>'+chart+'</div>').join('');
 const period=$('period').selectedIndex;
 const list=outs.filter(e=>!period||(e.date<=day()&&e.date>=(period===1?day(-6):day().slice(0,8)+'01')));
 const spent=total(list);
 let stop=0;
 const parts=expenses.map((cat,i)=>({cat,c:colors[i],n:total(list.filter(e=>e.cat===cat))})).filter(x=>x.n).sort((a,b)=>b.n-a.n);
 const segments=parts.map(x=>{
 const start=stop;stop+=100*x.n/spent;
 return x.c+' '+start+'% '+(stop-Math.min(.48,(stop-start)/5))+'%, white 0 '+stop+'%';
 });
 $('breakdown').innerHTML=spent?'<div class="ring" style="background:conic-gradient('+segments.join(',')+')"><div class="hole">Total spent<b style="'+(money(spent).length>7?'font-size:13px;overflow-wrap:anywhere':'')+'">'+money(spent)+'</b></div></div><div class="legend">'+parts.map(x=>'<div><span class="category"><i class="dot" style="background:'+x.c+'"></i>'+x.cat+'</span><b>'+money(x.n)+'</b></div>').join('')+'</div>':'<p class="empty">No expenses for this period.</p>';
 const top=parts[0];
 $('share').innerHTML=icon('bulb')+'<span>'+(top?'<b>'+top.cat+'</b> '+(['Snacks','Books'].includes(top.cat)?'are':'is')+' <b>'+Math.round(top.n*100/spent)+'%</b> of your spending.':'Record an expense to see your top category.')+'</span>';
 $('editGoal').innerHTML=g?icon('edit')+' Edit goal':icon('plus')+' Set goal';
 let advice='Set a target date to see how much to save daily.';
 if(g){
 const days=(Date.parse(g.date)-Date.parse(day()))/86400000;
 const left=g.n-balance,pct=Math.min(100,Math.max(0,Math.floor(100*balance/g.n)));
 $('goal').innerHTML='<div class="goalinfo">'+(/headphone/i.test(g.name)?'<img src="headphones.svg" alt="">':'<i class="badge">'+icon('target')+'</i>')+'<div><b>'+esc(g.name)+'</b><small>Target date · '+pretty(g.date)+'</small></div></div><div><div class="line"><span><b>'+money(Math.max(0,balance))+'</b> of '+money(g.n)+'</span><b class="percent">'+pct+'%</b></div><div class="track" role="progressbar" aria-label="Savings progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><div style="width:'+pct+'%"></div></div></div>';
 advice=left<=0?'Goal reached! You have enough for '+esc(g.name)+'.':days<0?'Target date passed. '+money(left)+' still needed. Update your goal.':days===0?'Save '+money(left)+' today to reach your goal.':'Save <b>'+money(100*Math.ceil(left/(days*100)))+' a day</b> to reach your goal in <b>'+days+' day'+(days===1?'':'s')+'</b>.';
 }else $('goal').innerHTML='<p class="empty">What are you saving for?</p><div class="track"></div>';
 $('pace').innerHTML=icon('target')+'<span>'+advice+'</span>';
 renderRows();
}
function renderRows(){
 const q=$('query').value.trim().toLowerCase(),from=$('from').value,to=$('to').value;
 const rows=historyPage?state.entries.filter(e=>(!from||e.date>=from)&&(!to||e.date<=to)&&(!$('filter').selectedIndex||e.cat===$('filter').value)&&(e.cat+' '+e.note).toLowerCase().includes(q)):state.entries.slice(0,5);
 $('rows').innerHTML=rows.length?'<div class="row head"><span>Category</span><span>Note</span><span>Date</span><span class="amount">Amount</span><span></span></div>'+rows.map(e=>{
 const i=expenses.indexOf(e.cat),c=colors[i]||'#098562';
 return '<div class="row"><div><i class="badge" style="background:'+c+'19;color:'+c+'">'+icon(symbols[i]||'wallet')+'</i><b>'+e.cat+'</b></div><div class="note">'+esc(e.note)+'</div><div class="date">'+pretty(e.date)+'</div><b class="amount '+(incoming(e)?'in">+':'out">−')+money(e.n)+'</b><div><button aria-label="Edit '+e.cat+'" data-edit="'+e.id+'">'+icon('edit')+'</button><button aria-label="Delete '+e.cat+'" data-delete="'+e.id+'">'+icon('delete')+'</button></div></div>';
 }).join(''):'<p class="empty">'+(historyPage&&from&&to&&from>to?'From date must be before or equal to To date.':state.entries.length?'No matching transactions.':'No transactions yet. Choose Add entry to get started.')+'</p>';
}
function page(history){
 historyPage=history;$('overview').hidden=history;$('filters').hidden=!history;$('all').hidden=history;
 $('title').textContent=history?'Transactions':'Dashboard';$('heading').textContent=history?'All transactions':'Recent transactions';
 document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('active',i===Number(history)));
 render();window.scrollTo(0,0);
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>page(b.dataset.page==='history'));
$('all').onclick=()=>page(true);
$('period').onchange=render;
$('filters').oninput=renderRows;
$('reset').onclick=()=>{for(const id of ['query','from','to'])$(id).value='';$('filter').selectedIndex=0;renderRows()};
function modal(title,content,label,action){
 $('dialogTitle').textContent=title;$('fields').innerHTML=content;$('submit').textContent=label;
 $('form').onsubmit=ev=>{ev.preventDefault();action()};$('modal').showModal();
}
$('cancel').onclick=$('close').onclick=()=>$('modal').close();
const amount=e=>'<label>Amount (₹)<input required id="amount" type="number" inputmode="decimal" min="0.01" max="999999999" step="0.01" placeholder="0.00" value="'+(e?e.n/100:'')+'"></label>';
const paise=()=>Math.round($('amount').valueAsNumber*100);
function entry(e){
 modal(e?'Edit entry':'Add entry','<label>Money in / out<select id="type"><option>Money out</option><option>Money in</option></select></label>'+amount(e)+'<label>Category<select required id="category"></select></label><label>Date<input type="date" id="date" required min="0001-01-01" max="'+day()+'" value="'+(e?.date||day())+'"></label><label>Note (optional)<input id="note" maxlength="90" value="'+esc(e?.note||'')+'"></label>',e?'Save changes':'Save entry',()=>{
 const row={id:e?.id??(crypto.randomUUID?.()??String(Date.now())),n:paise(),cat:$('category').value,date:$('date').value,note:$('note').value.trim()};
 if(e)Object.assign(e,row,{sample:false});else state.entries.unshift(row);
 save();
 });
 $('type').selectedIndex=e&&incoming(e)?1:0;
 $('type').onchange=()=>{$('category').innerHTML='<option value="">Choose category</option>'+options($('type').selectedIndex?income:expenses)};
 $('type').onchange();if(e)$('category').value=e.cat;
}
$('add').onclick=()=>entry();
$('rows').onclick=ev=>{
 const b=ev.target.closest('button');if(!b)return;
 const e=state.entries.find(x=>String(x.id)===(b.dataset.edit??b.dataset.delete));
 if(b.dataset.edit)entry(e);
 else modal('Delete entry?','Remove '+money(e.n)+' from '+e.cat+' on '+pretty(e.date)+'?','Delete',()=>{state.entries=state.entries.filter(x=>x!==e);save()});
};
$('editGoal').onclick=()=>{
 const g=state.goal;
 modal(g?'Edit savings goal':'Set savings goal','<label>Goal name<input id="name" required pattern=".*\\S.*" maxlength="48" value="'+esc(g?.name||'')+'" placeholder="Headphones"></label>'+amount(g)+'<label>Target date<input type="date" id="date" required min="'+day()+'" max="9999-12-31" value="'+(g?.date||'')+'"></label><small>Your current balance counts toward this goal.</small>','Save goal',()=>{
 state.goal={name:$('name').value.trim(),date:$('date').value,n:paise()};save();
 });
};
$('clear').onclick=()=>modal('Clear sample data?','Your own entries and any samples you edited will stay.','Clear samples',()=>{
 state.entries=state.entries.filter(e=>!e.sample);if(state.goal?.sample)state.goal=null;save();
});
let today=day();
setInterval(()=>{if(day()!==today){today=day();render()}},30000);
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){state=JSON.parse(e.newValue);$('modal').close();render()}});
render();


