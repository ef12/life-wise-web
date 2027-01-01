'use strict';
const paths={
 home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
 calendar:'M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M8 15H11V17H8Z',
 target:'M21 12A9 9 0 1 1 12 3M17 12A5 5 0 1 1 12 7M12 12L21 3M17 3V7H21',
 wallet:'M20 8H5A2 2 0 0 1 5 4H18V8M3 6V18Q3 21 6 21H21V8M21 12H15V17H21',
 users:'M15 21V19Q15 15 9 15T3 19V21M9 4a4 4 0 1 1 0 8a4 4 0 1 1 0 -8M16 5Q22 8 16 12M18 15Q22 16 21 21',
 spark:'M10 3Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 3ZM19 2V8M16 5H22',
 add:'M5 12H19M12 5V19',left:'M15 5 8 12 15 19',right:'M9 5 16 12 9 19',check:'M4 13 10 19 21 6',close:'M5 5 19 19M5 19 19 5',arrow:'M3 12H21M14 5L21 12L14 19',
 repeat:'M3 10Q3 6 7 6H21L17 2M21 14Q21 18 17 18H3L7 22',edit:'M4 16 16 4 20 8 8 20 3 21ZM13 7 17 11'
};
function icon(k){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
function btn(a,t,c='',label=''){return '<button type="button" class="'+c+'" data-a="'+esc(a)+'" '+(label?'aria-label="'+esc(label)+'"':'')+'>'+t+'</button>'}
const tags=['Today','Planner','Goals','Money','Family'],icons=['home','calendar','target','wallet','users'];
const shell=byId('shell'),modal=byId('modal');
const key='thuis.family.v1';
let demo=!localStorage.getItem(key),s=demo?sample(today()):JSON.parse(localStorage.getItem(key)),page=0,date=today(),period='Week',person=-1;
const personName=i=>i<0?'Everyone':esc(s.names[i]);
const routineList=g=>s.events.filter(x=>x.goal===g.id);
const goalBy=id=>s.goals.find(g=>g.id===id);
const bar=(n,color='')=>'<div class="bar"><i style="width:'+Math.min(100,n)+'%;background:'+color+'"></i></div>';
let toastTimer;
function toast(message){let el=byId('toast');el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3100)}
function persist(){
 try{if(!demo)localStorage.setItem(key,JSON.stringify(s));return true}
 catch{toast('Storage full. Changes could not be saved.');return false}
}
function save(msg){if(!persist())return;modal.close();render();if(msg)toast(msg+(demo?' · Demo':''))}
const art=`<svg class="art" viewBox="0 0 530 200" fill="none" aria-hidden="true">
<defs>
<g id="tree"><path d="M0 0Q-28 -8 -16 -49T0 -89Q15 -88 19 -32Q22 -2 0 0" fill="#709e79"/><path d="M0 9V-60M0 -21L-10 -38M0 -33L10 -49" stroke="#32675a" stroke-width="2.4"/></g>
<g id="win"><path fill="#fff1d2" d="M0 0h12v19H0z"/><path fill="#315458" d="M2 2h8v15H2z"/><path d="M1 8h10" stroke="#fff1d2"/></g>
<g id="floor"><use href="#win"/><use href="#win" x="19"/><use href="#win" x="38"/></g>
<g id="house"><path d="M0 0v-85h8v-9h8v-10h8v-10h16v10h8v10h8v9h8V0" fill="currentColor"/><path d="M0 -85h8v-9h8v-10h8v-10h16v10h8v10h8v9h8" stroke="#fff5df" stroke-width="4"/><use href="#floor" x="7" y="-77"/><use href="#floor" x="7" y="-50"/><use href="#win" x="26" y="-101"/><path fill="#203f41" d="M24 0v-24h16V0"/><use href="#win" x="7" y="-23"/><use href="#win" x="45" y="-23"/></g>
</defs>
<circle cx="341" cy="68" r="52" fill="#f4c167"/>
<path d="M120 59q9 -13 26 -10q20 -30 40 0q25 -4 30 10M361 42q19 -17 29 -12q22 -28 40 0q16 -5 27 12" fill="#fffdf3"/>
<path d="M240 36q5 -3 10 5q3 -8 10 -7M205 22q6 -4 12 4q4 -7 11 -7M472 57q7 -5 11 2q4 -8 12 -7" stroke="#3b6b64" stroke-width="2" stroke-linecap="round"/>
<path d="M0 165Q65 128 165 136T355 109T530 110V200H0" fill="#a9c5a1"/>
<path d="M134 148l10 -56h16l10 56" fill="#ffefca"/><path fill="#2f5754" d="M136 97l16 -20l16 20"/>
<g transform="translate(152 94) rotate(34)" stroke="#305453"><path d="M-50 0H50M0 -50V50" stroke-width="3"/><path d="M4 -16V-48M16 4H48M-4 16V48M-16 -4H-48" stroke-width="7"/></g>
<use href="#tree" transform="translate(206 143) scale(.8)"/>
<use href="#house" transform="translate(249 151) scale(.79)" color="#c66d4e"/>
<use href="#house" transform="translate(305 151) scale(.93 1.15)" color="#315e60"/>
<use href="#house" transform="translate(369 151) scale(.94)" color="#e59363"/>
<use href="#house" transform="translate(434 151) scale(.86 1.08)" color="#a85845"/>
<use href="#tree" transform="translate(505 145) scale(1.2)"/><use href="#tree" transform="translate(439 145) scale(.68)"/><use href="#tree" transform="translate(269 145) scale(.64)"/>
<path d="M48 167L530 149V200H0" fill="#83b9b2"/><path d="M222 151H530" stroke="#467265" stroke-width="7"/>
<path d="M100 178h90m26 10h99m32 -21h126m-91 19h85m-157 -26h46" stroke="#dbefe2" stroke-linecap="round" stroke-width="3"/>
<path d="M80 166Q206 106 329 156V176H279Q218 129 154 176H80" fill="#385e58"/>
<path d="M80 166Q206 106 329 156" stroke="#eec59a" stroke-width="6"/>
<path d="M92 159v-15q116 -49 228 -5v13m-29 -22v14m-30 -22v14m-30 -17v15m-30 -15v15m-30 -12v14m-30 -8v15m-30 -7v14" stroke="#385e58" stroke-width="2.5"/>
<path d="M0 194Q77 133 198 200H0M411 200Q490 149 530 176V200" fill="#558871"/>
<use href="#tree" transform="translate(95 174) scale(.78)"/><use href="#tree" transform="translate(66 183) scale(.5)"/>
<path d="M320 178h50l-9 9h-33z" fill="#ae5033"/><path d="M344 175v-21l-18 21" fill="#fff2ce"/>
</svg>`;
const avatar=i=>'<span class="avatar a'+i+'">'+(i===0?icon('users'):esc(s.names[i].replace(/^Child (\d+)$/,'$1').slice(0,2).toUpperCase()))+'</span>';
function section(title,link=''){return '<div class="heading"><h2>'+esc(title)+'</h2>'+link+'</div>'}
function emptyCard(msg,a,label){return '<div class="card empty"><p>'+esc(msg)+'</p>'+btn(a,label,'primary')+'</div>'}
function jump(i){page=i;date=today();person=-1;period='Week';modal.close();render();window.scrollTo(0,0)}
function render(){
 shell.innerHTML='<header><div class="brand"><b>'+icon('home')+'</b>Life Wise</div><div class="row">'+(demo?btn('start','<span>Demo · </span>Start fresh','pill demo'):'')+btn('chat',icon('spark')+' Ask','pill ask')+'</div></header>'+
 '<main>'+[dashboard,planner,goals,finances,family][page]()+'</main><nav>'+tags.map((t,i)=>btn('page:'+i,icon(icons[i])+t,i===page?'active':'')).join('')+'</nav>'
}
function strip(d){
 return '<div class="strip">'+range(weekStart(d),shift(weekStart(d),6)).map(day=>btn('day:'+day,fmt(day,{weekday:'short'}).slice(0,2)+'<b>'+Number(day.slice(-2))+'</b><i class="'+(agenda(s,day,person).length?'dot':'')+'"></i>',day===d?'selected':day===today()?'current':'' )).join('')+'</div>'
}
function eventRows(day,items){
 return '<div class="card list">'+items.map(x=>{
 const done=x.done.includes(day),conflict=agenda(s,day).some(y=>overlaps(x,y));
 return '<div class="item '+(done?'done':'')+'">'+btn('toggle:'+x.id+':'+day,done?icon('check'):'','tick',done?'Undo '+x.title:'Complete '+x.title)+
 btn('event:'+x.id,'<span><strong>'+esc(x.title)+'</strong><small>'+x.time+' · '+x.duration+' min · '+personName(x.person)+'</small>'+(x.goal?'<small class="green">'+icon('target')+esc(goalBy(x.goal)?.title)+'</small>':'')+(conflict?'<small class="warn">Time overlap</small>':'')+'</span>'+avatar(x.person),'grow')+'</div>'
 }).join('')+'</div>'
}
function dashboard(){
 const items=agenda(s,date),r=items.filter(x=>x.goal),events=items.filter(x=>!x.goal),n=r.filter(x=>x.done.includes(date)).length;
 const open=s.goals.filter(g=>progress(s,g)<g.target).sort((a,b)=>a.date.localeCompare(b.date));
 return '<div class="hero">'+art+'<div class="heroText"><div class="eyebrow">'+fmt(date,{weekday:'long',day:'numeric',month:'short'})+'</div><h1>'+(date===today()?'Your day':fmt(date,{day:'numeric',month:'long'}))+'</h1><div>'+(r.length?n+' of '+r.length+' routines done':'Plan a small step')+'</div>'+bar(percent(n,r.length))+'</div></div>'+
 strip(date)+section('Goal routines',btn('newroutine',icon('add')+' Routine','link'))+
 (r.length?eventRows(date,r):emptyCard(s.goals.length?'No routines for this day.':'What would you like to achieve together?',s.goals.length?'newroutine':'goal',s.goals.length?'Plan a routine':'Set your first goal'))+
 section('Schedule',btn('event',icon('add')+' Event','link'))+(events.length?eventRows(date,events):'<div class="card muted">No other activities planned.</div>')+
 section('Weekly review',btn('ask:Review our routines','Ask Life Wise '+icon('spark'),'link'))+review(today())+
 (open.length?section('Goal in focus',btn('page:2','All goals '+icon('right'),'link'))+goalCard(open[0]):'')
}
function review(d){
 const first=weekStart(d),last=shift(first,6),list=range(first,last).flatMap(day=>agenda(s,day,person).filter(x=>x.goal).map(x=>[day,x]));
 const done=list.filter(([day,x])=>x.done.includes(day)).length;
 return '<div class="card"><div class="between"><strong>'+shortDate(first)+' – '+shortDate(last)+'</strong><span>'+done+' / '+list.length+' routines</span></div>'+bar(percent(done,list.length))+
 '<small>'+list.filter(([day,x])=>day<today()&&!x.done.includes(day)).length+' missed · '+list.filter(([day,x])=>day>=today()&&!x.done.includes(day)).length+' remaining</small></div>'
}
function filter(){
 return '<select aria-label="Filter by member" id="filter">'+options(['Everyone',...s.names],person+1,true)+'</select>'
}
const toolbar=(title,action,label)=>'<div class="between"><h1>'+title+'</h1>'+btn(action,icon('add')+label,'primary')+'</div>';
function dateBar(label){return '<div class="between datebar">'+btn('move:-1',icon('left'),'round','Previous')+'<strong>'+esc(label)+'</strong>'+btn('move:1',icon('right'),'round','Next')+'</div>'}
function planner(){
 const a=weekStart(date),b=shift(a,6);
 const days=period==='Day'?[date]:period==='Week'?range(a,b):range(monthStart(date),lastDay(date));
 return toolbar('Planner','event','Event')+'<div class="tabs">'+['Day','Week','Month'].map(t=>btn('view:'+t,t,t===period?'on':'')).join('')+'</div><div class="between">'+filter()+btn('day:'+today(),'Today','link')+'</div>'+
 dateBar(period==='Day'?dayLabel(date):period==='Week'?shortDate(a)+' – '+shortDate(b)+' '+b.slice(0,4):monthLabel(date))+
 (period==='Month'?'<div class="month card">'+['M','T','W','T','F','S','S'].map(n=>'<b>'+n+'</b>').join('')+range(weekStart(days[0]),days[0]).slice(1).map(()=>'<i></i>').join('')+days.map(d=>btn('day:'+d,+d.slice(-2)+'<i class="'+(agenda(s,d,person).length?'dot':'')+'"></i>',date===d?'selected':'')).join('')+'</div>':period==='Week'?review(date):'')+
 (period==='Month'?[date]:days).map(day=>{const items=agenda(s,day,person);return section(dayLabel(day),btn('event::'+day,icon('add'),'link','Add activity'))+(items.length?eventRows(day,items):'<small>Nothing scheduled</small>')}).join('')
}
function goalCard(g){
 const v=progress(s,g),n=percent(v,g.target),r=routineList(g);
 return '<article class="card goal"><div class="row">'+avatar(g.person)+btn('goal:'+g.id,'<span><strong>'+esc(g.title)+'</strong><small>'+personName(g.person)+' · '+shortDate(g.date)+' '+g.date.slice(0,4)+'</small></span>'+icon('edit'),'grow')+'</div><div class="between metric"><span>'+esc(goalQty(g,v))+' of '+esc(goalQty(g,g.target))+'</span><b>'+n+'%</b></div>'+bar(n)+
 '<small>'+esc(pace(goalView(s,g),today()))+'</small>'+
 (g.step?'<p>'+esc(g.step)+'</p>':'')+
 r.map(x=>btn('event:'+x.id,icon('repeat')+'<span>'+esc(x.title)+'<small>'+x.time+' · '+recurrence(x)+'</small></span>'+icon('right'),'routine')).join('')+
 '<div class="between">'+btn('routine:'+g.id,icon('add')+' Routine','link')+btn('log:'+g.id,'Log progress','pill')+'</div></article>'
}
function goals(){
 let gs=s.goals.filter(g=>person<0||!g.person||g.person===person);
 return toolbar('Goals','goal','Goal')+'<div class="between">'+filter()+btn('ask:Review our routines','Habit review '+icon('spark'),'link')+'</div>'+
 (gs.length?gs.map(goalCard).join(''):emptyCard('Start small. Choose a goal, then give it a regular time in the planner.','goal','Create a goal'))
}
function finances(){
 const f=finance(s,date,person),house=person<0;
 return toolbar('Money','entry','Entry')+dateBar(monthLabel(date))+'<div class="between">'+filter()+btn('budget','Monthly budget','link')+'</div>'+
 '<div class="card dark"><small>'+personName(person)+' · Planned balance</small><h1>'+money(f.balance)+'</h1><div class="between"><span>Income '+money(f.income)+'</span><span>Expenses '+money(f.spent)+'</span></div>'+
 (house&&s.budget?bar(percent(f.spent,s.budget),'#f2b77f')+'<small>'+money(Math.abs(f.remaining))+(f.remaining<0?' over':' left of')+' '+money(s.budget)+' budget</small>':'')+'</div><small>Includes recurring and future entries for the full month.</small>'+
 (house?section('By member')+'<div class="card">'+f.members.map((m,i)=>btn('person:'+i,avatar(i)+'<span>'+personName(i)+'</span><b>'+money(m.income-m.spent)+'</b>','member')).join('')+'</div>':'')+
 (f.spent?section('Expenses')+'<div class="card">'+groups.map((g,i)=>!f.sums[i]?'':'<div class="between"><span>'+g+'</span><b>'+money(f.sums[i])+'</b></div>'+bar(percent(f.sums[i],f.spent),colors[i])).join('')+'</div>':'')+
 section('Entries')+(f.rows.length?'<div class="card list">'+f.rows.map(x=>btn('entry:'+x.id,'<span><strong>'+esc(x.title)+'</strong><small>'+shortDate(x.day)+' · '+personName(x.person)+' · '+x.cat+(x.repeat==='Once'?'':' · '+x.repeat)+'</small></span><b class="'+(x.cat==='Income'?'green':'')+'">'+(x.cat==='Income'?'+':'−')+money(x.amount)+'</b>','grow line')).join('')+'</div>':emptyCard('Add income, bills or daily purchases.','entry','Add entry'))
}
function family(){
 return '<h1>Family</h1><div class="card">'+s.names.map((n,i)=>'<div class="row profile">'+avatar(i)+esc(n)+'</div>').join('')+btn('names','Edit names','pill')+'</div>'+
 section('Your data')+'<div class="card"><strong>'+(demo?'Demo mode':'Saved on this device')+'</strong><p>'+(demo?'These examples reset when you close the app. Start fresh to save your own information.':'Everyone using this app can see all entries. Clearing app storage or uninstalling removes your records.')+'</p>'+
 (demo?btn('start','Start fresh','primary'):'')+'<p>Europe/Amsterdam · EUR · Monday start</p></div>'+
 section('About Life Wise')+'<div class="card">Ask Life Wise uses a small offline language classifier and local calculations. It answers short English questions about your records. Check figures against your own accounts. No bank or calendar connection.</div>'
}

function options(values,current,index=false){
 return values.map((n,i)=>'<option value="'+esc(index?i:n)+'" '+(String(index?i:n)===String(current)?'selected':'')+'>'+esc(n)+'</option>').join('')
}
function input(label,name,value='',type='text',extra='required'){
 return '<label>'+label+'<input type="'+type+'" name="'+name+'" value="'+esc(value)+'" '+(type==='text'?'maxlength="80" ':'')+extra+'></label>'
}
const number=(label,name,value,min=0)=>input(label,name,value,'number','required step="0.01" min="'+min+'" max="999999999" inputmode="decimal"');
const select=(label,name,opts)=>'<label>'+label+'<select name="'+name+'">'+opts+'</select></label>';
const owner=i=>select('For','person',options(s.names,i??Math.max(person,0),true));
const row=(...fields)=>'<div class="grid">'+fields.join('')+'</div>';
const weekdays=['Mo','Tu','We','Th','Fr','Sa','Su'];
const recurrence=x=>(x.repeat==='Custom'?x.days.map(i=>weekdays[i]).join(' '):x.repeat)+(x.until?' until '+shortDate(x.until):'');
function show(title,html,submit=null,action='Save',remove=''){
 modal.innerHTML='<div class="between"><h2>'+esc(title)+'</h2>'+btn('close',icon('close'),'round','Close')+'</div><form>'+html+'<div class="error" role="alert"></div>'+(submit?'<button class="primary wide">'+esc(action)+'</button>':'')+(remove?btn(remove,'Delete','danger wide'):'')+'</form>';
 const form=modal.querySelector('form');
 form.onsubmit=e=>{e.preventDefault();const data=new FormData(form);const error=submit?.(Object.fromEntries(data),data);if(typeof error==='string')modal.querySelector('.error').textContent=error};
 if(!modal.open)modal.showModal();modal.scrollTop=0;return form;
}
function put(list,x){const i=list.findIndex(y=>y.id===x.id);if(i<0)list.push(x);else list[i]=x}
function editGoal(id){
 const g=goalBy(id)||{};
 show(id?'Edit goal':'New goal',
 (id?'':'<div class="chips">'+['Family reading','Weekly walk','Save for a trip'].map((t,i)=>btn('template:'+i,t,'pill')).join('')+'</div>')+
 input('What do you want to achieve?','title',g.title,'text','required placeholder="e.g. Read together"')+owner(g.person)+
 row(number('Target','target',g.target??20,.01),select('Measure','unit',options(['sessions','EUR','books','km','hours','times','points'],g.unit||'sessions')))+
 '<small>Sessions count each routine check-off automatically. Other measures use Log progress.</small>'+
 number('Starting value + manual progress','value',g.value??0)+input('Target date','date',g.date||shift(today(),90),'date')+
 input('Next small step (optional)','step',g.step,'text','placeholder="e.g. Read for 15 minutes"'),
 v=>{
 if(!v.title.trim())return 'Enter a goal.';
 const goal={...v,id:id||uid(),target:+v.target,value:+v.value,person:+v.person};
 put(s.goals,goal);save('Goal saved');if(!id)editEvent(null,today(),goal.id);
 },id?'Save goal':'Save & plan routine',id?'remove:goals:'+id:'')
}
function editEvent(id,day,goalId){
 const x=s.events.find(e=>e.id===id)||{},g=goalBy(goalId||x.goal);
 if(goalId==='choose'&&!s.goals.length)return editGoal();
 let chosen=g||(goalId==='choose'?s.goals[0]:null);
 const start=x.date||day||date;
 const plannedDays=x.days||(chosen?suggestedDays(s,chosen,start):[0,2,4]);
 const form=show(id?'Edit '+(x.repeat==='Once'?'activity':'series'):chosen?'Plan a routine':'New event',
 (id&&x.repeat!=='Once'?'<p>Changes apply to the entire series. Set an end date to stop future repeats.</p>':'')+
 select('Linked goal','goal','<option value="">None · schedule only</option>'+s.goals.map(j=>'<option value="'+j.id+'" '+(chosen===j?'selected':'')+'>'+esc(j.title)+'</option>').join(''))+
 input('Activity','title',x.title??(chosen?.step||chosen?.title||''))+
 owner(x.person??chosen?.person)+input('Start date','date',x.date||day||date,'date')+
 row(input('Time','time',x.time||'18:00','time'),input('Minutes','duration',x.duration||20,'number','required min="1" max="1440"'))+
 select('Repeat','repeat',options([...repeats,'Custom'],x.repeat||(chosen?(plannedDays.length===7?'Daily':'Custom'):'Once')))+
 '<div id="custom"><small>Choose weekdays</small><div class="days">'+weekdays.map((n,i)=>'<label><input type="checkbox" name="days" value="'+i+'" '+(plannedDays.includes(i)?'checked':'')+'><span>'+n+'</span></label>').join('')+'</div></div>'+
 input('End date (optional)','until',x.until??(chosen?.date>=start?chosen.date:''),'date','')+
 '<div id="suggestion"></div>'+
 (id?'<small>'+x.done.length+' completed. Changing the linked goal moves these check-offs with the routine.</small>':''),
 (v,data)=>{
 if(!v.title.trim())return 'Enter an activity.';
 if(minutes(v.time)+ +v.duration>1440)return 'Choose a duration that ends by midnight.';
 if(v.repeat==='Once')v.until='';
 if(v.until&&v.until<v.date)return 'End date must be on or after the start.';
 const days=data.getAll('days').map(Number);
 if(v.repeat==='Custom'&&!days.length)return 'Choose at least one weekday.';
 const next={...v,id:id||uid(),duration:+v.duration,person:+v.person,days,done:x.done||[]};
 if(next.done.some(d=>!occurs(next,d)))return 'This would remove completed dates. End the series after the last check-off and add a new routine.';
 put(s.events,next);save('Activity saved')
 },'Save activity',id?'remove:events:'+id:'');
 const el=form.elements;
 const repeatChange=()=>{byId('custom').hidden=el.repeat.value!=='Custom';el.until.parentElement.hidden=el.repeat.value==='Once'};
 function recommend(){
 const box=byId('suggestion');
 box.innerHTML='';
 const days=new FormData(form).getAll('days').map(Number);
 if(!el.date.value||!el.goal.value)return;
 const fit=fitRoutine(s,goalBy(el.goal.value),el.date.value,+el.duration.value,+el.person.value,el.repeat.value,days,el.until.value,id);
 if(!fit)return;
 box.innerHTML='<div class="suggest">'+icon('spark')+(fit.clashes?fit.clashes+' time overlaps even at the best suggested time.':'No overlaps at '+fit.time+' across '+fit.total+' planned '+(fit.total===1?'date':'dates')+'.')+'<small>Checked up to four weeks ahead.</small>'+btn('slot:'+fit.time.replace(':',''),'Use '+fit.time,'link')+'</div>';
 }
 form.addEventListener('change',recommend);
 el.repeat.onchange=repeatChange;repeatChange();recommend();
 el.goal.onchange=()=>{let goal=goalBy(el.goal.value);if(goal){el.person.value=goal.person;if(!id){el.title.value=goal.step||goal.title;el.until.value=goal.date;el.repeat.value='Daily';repeatChange()}}}
}
function editEntry(id){
 const x=s.entries.find(e=>e.id===id)||{};
 show(id?'Edit entry':'New entry',
 (id&&x.repeat!=='Once'?'<small>Editing changes all occurrences.</small>':'')+
 select('Category','cat',options([...groups,'Income'],x.cat||'Groceries'))+
 input('Description','title',x.title)+number('Amount (€)','amount',id?x.amount/100:'',.01)+owner(x.person)+
 input('Date','date',x.date||date,'date')+select('Repeat','repeat',options(repeats,x.repeat||'Once'))+
 input('End date (optional)','until',x.until,'date',''),v=>{
 if(!v.title.trim())return 'Enter a description.';
 if(v.repeat==='Once')v.until='';
 if(v.until&&v.until<v.date)return 'End date must be on or after the start.';
 put(s.entries,{...v,person:+v.person,amount:cents(v.amount),id:id||uid()});date=v.date;person=-1;save('Entry saved')
 },'Save entry',id?'remove:entries:'+id:'')
}
function names(start){
 show(start?'Set up your family':'Edit names','<p>Use first names or nicknames. You can change them later.</p>'+s.names.slice(1).map((n,i)=>input(['You','Your partner','Child 1','Child 2','Child 3'][i],'p'+i,n,'text','required maxlength="28"')).join(''),v=>{
 const names=['Family',...Object.values(v).map(n=>n.trim())];
 if(names.some(n=>!n)||new Set(names.map(n=>n.toLowerCase())).size!==6)return 'Use five different names.';
 if(start){s=empty();demo=false}
 s.names=names;save('Family saved');if(start){jump(2);editGoal()}
 },start?'Start & create a goal':'Save names')
}
function chat(q){
 const form=show('Ask Life Wise','<small>Offline assistant · Questions about your plans, goals and money</small><div id="reply"></div>'+
 '<div class="chips">'+['Review our routines','What’s on tomorrow?','Check for conflicts','Goal progress','Spending by member','Budget left'].map(t=>btn('ask:'+t,esc(t),'pill')).join('')+'</div>'+
 input('Your question','query','','text','placeholder="What’s on this week?" required'),v=>{chat(v.query)},'Ask');
 if(q)byId('reply').textContent=q+'\n\n'+answer(s,q,today());
 form.elements.query.autocomplete='off'
}
function act(a){
 const [k,id,arg]=a.split(':');
 switch(k){
 case 'close':modal.close();break;
 case 'page':jump(+id);return;
 case 'start':return names(true);
 case 'names':return names(false);
 case 'day':date=id;break;
 case 'view':period=id;break;
 case 'person':person=+id;break;
 case 'move':date=page===3||period==='Month'?addMonth(date,+id):shift(date,+id*(period==='Day'?1:7));break;
 case 'chat':return chat();
 case 'ask':return chat(id);
 case 'slot':modal.querySelector('[name=time]').value=id.slice(0,2)+':'+id.slice(2);return;
 case 'template':{
 const el=modal.querySelector('form').elements;
 const [title,step,target,unit]=[['Family reading','Read together for 15 minutes',36,'sessions'],['Weekly walk','Walk together after dinner',12,'sessions'],['Save for a trip','Check the trip fund and log progress',600,'EUR']][+id];
 el.title.value=title;el.target.value=target;el.step.value=step;el.unit.value=unit;return
 }
 case 'goal':return editGoal(id);
 case 'newroutine':return editEvent(null,date,'choose');
 case 'routine':return editEvent(null,today(),id);
 case 'event':return editEvent(id,arg);
 case 'entry':return editEntry(id);
 case 'toggle':{
 const x=s.events.find(x=>x.id===id);
 if(arg>today())return toast('Check this off on the day.');
 if(x.done.includes(arg))x.done=x.done.filter(d=>d!==arg);
 else x.done.push(arg);
 return save(x.done.includes(arg)?'Completed':'Check-off undone')
 }
 case 'budget':return show('Monthly budget',number('Household spending limit (€)','budget',s.budget/100)+'<p>This limit applies to every month. Set to 0 to clear.</p>',v=>{s.budget=cents(v.budget);save('Budget saved')});
 case 'log':{
 const g=goalBy(id);
 return show('Log progress','<p>'+esc(g.title)+' · '+esc(goalQty(g,progress(s,g)))+'</p>'+number('Add progress ('+esc(g.unit)+')','amount','',.01)+'<small>Manual progress is separate from income, expenses and automatic session check-offs.</small>',v=>{g.value=Math.round((g.value+ +v.amount)*100)/100;save('Progress updated')})
 }
 case 'remove':return show('Delete item?','<p>This deletes the entire record, including repeats and check-offs. '+(id==='goals'?'Linked routines will become ordinary activities.':'')+' This cannot be undone.</p>',()=>{
 s[id]=s[id].filter(x=>x.id!==arg);if(id==='goals')s.events.forEach(x=>{if(x.goal===arg)x.goal=''});save('Deleted')
 },'Confirm deletion');
 }
 render()
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el)act(el.dataset.a)});
document.addEventListener('change',e=>{if(e.target.id==='filter'){person=+e.target.value-1;render()}});
let lastToday=today();
function refresh(){if(today()!==lastToday){if(date===lastToday)date=today();lastToday=today();render()}}
document.addEventListener('visibilitychange',refresh);setInterval(refresh,60000);
window.goBack=()=>{if(modal.open)modal.close();else if(page)jump(0);else if(window.Phone)Phone.minimize()};
render();
