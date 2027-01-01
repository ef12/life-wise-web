// Small on-device multinomial Naive Bayes model for household questions.
const examples={
 schedule:['what is on my schedule today','what is planned for tomorrow','show the agenda next week','what are we doing this weekend','events this week','calendar appointments activities chores plans tasks','when do we have training','what is happening on monday'],
 budget:['how much can we spend this month','how much money is left in the budget','what is our monthly budget','can we afford euros','how much do we have remaining','how much is available'],
 spending:['where did our money go','what have we spent on groceries','show spending by family member','who spent the most','break down expenses by category','what are the biggest costs bills purchases','how much did we spend on transport'],
 balance:['show income and expenses','what is our balance','how much did we earn','what is my income','cash flow salary earnings','how much do we save after expenses'],
 goals:['are we on track with our goals','what should we save for holiday','goal progress targets','how much to save monthly for goals','what steps should we take','how are the savings goals going'],
 conflicts:['check for schedule conflicts','are there any overlaps','double booked calendar clashes','are we busy at the same time'],
 brief:['give me a briefing','summarise the day','family overview','what needs attention','help me plan my day','daily summary priorities review']
};
function tokens(q){return (q.toLowerCase().match(/[\p{L}]+/gu)||[]).filter(w=>!('a an we what is are have was do the did on this in to my for our much how of by me show and i'.split(' ').includes(w)))}
const vocab=new Set(), model=Object.entries(examples).map(([intent,questions])=>{
 const words=tokens(questions.join(' ')),freq=new Map();
 for(const w of words){vocab.add(w);freq.set(w,(freq.get(w)||0)+1)}
 return {intent,freq,total:words.length}
});
function classify(q){
 let words=tokens(q).filter(w=>vocab.has(w));
 if(!words.length)return '';
 return model.map(m=>[m.intent,words.reduce((v,w)=>v+Math.log(((m.freq.get(w)||0)+1)/(m.total+vocab.size)),0)]).sort((a,b)=>b[1]-a[1])[0][0]
}
function answer(s,query,d){
 const q=query.toLowerCase(),has=w=>q.includes(w.toLowerCase());
 let person=s.names.findIndex((n,i)=>i>0&&(' '+q.replace(/[?!.,’']/g,' ')+' ').includes(' '+n.toLowerCase()+' ')&&n.toLowerCase()!=='me');
 if(person<0&&/\b(my|i)\b/.test(q))person=1;
 const cat=groups.findIndex(has),goal=s.goals.find(g=>has(g.title));
 if(/routine|habit|consisten|streak/.test(q)){
 const from=weekStart(d);
 const routines=s.events.filter(x=>x.goal&&(person<0||!x.person||x.person===person)&&(!goal||x.goal===goal.id));
 return routines.map(x=>{
 const due=range(from,d).filter(day=>occurs(x,day));
 const done=due.filter(day=>x.done.includes(day)).length;
 const next=range(d,shift(d,31)).find(day=>occurs(x,day)&&!x.done.includes(day));
 return x.title+' · '+done+'/'+due.length+' done this week through today.'+(next?' Next · '+shortDate(next)+' at '+x.time+'.':'')+(due.length-done>1?' Try a shorter session or a different time.':'');
 }).join('\n\n')||'Open Goals to add a routine to your first goal.';
 }
 const intent=goal?'goals':cat>=0?'spending':classify(q);
 const month=addMonth(d,has('next month')?1:has('last month')?-1:0);
 const who=person<0?'All members':s.names[person];
 const f=finance(s,month,person),all=person<0?f:finance(s,month);
 let start=has('tomorrow')?shift(d,1):d,end=start;
 if(has('next week')){start=shift(weekStart(d),7);end=shift(start,6)}
 else if(has('weekend')){start=shift(weekStart(d),5);end=shift(start,1)}
 else if(has('week'))end=shift(weekStart(d),6);
 else if(has('month')){start=month;end=lastDay(month)}
 else if(intent==='conflicts'&&!has('today')&&!has('tomorrow'))end=shift(d,6);
 for(let i=0;i<7;i++){const day=shift(d,i);if(has(fmt(day,{weekday:'long'})))start=end=day}
 const lines=[],clashes=[];
 for(const day of range(start,end)){
 const items=agenda(s,day,person);
 for(const [i,x] of items.entries()){
 if(!x.done.includes(day))lines.push(shortDate(day)+' · '+x.time+' '+x.title+' ('+s.names[x.person]+')');
 for(const y of items.slice(i+1))if(overlaps(x,y))clashes.push(shortDate(day)+' · '+x.time+' '+x.title+' and '+y.time+' '+y.title);
 }}
 const budget=s.budget?(money(Math.abs(all.remaining))+(all.remaining<0?' over':' left in')+' the household budget for '+monthLabel(month)+'.'):'Set a monthly budget in Finances to see what’s left.';
 const head=who+' · '+monthLabel(month)+' (full month)\n';
 const goals=s.goals.map(g=>goalView(s,g)).filter(g=>goal?g.id===goal.id:person<0||!g.person||g.person===person).sort((a,b)=>a.date.localeCompare(b.date));
 const period=shortDate(start)+(end===start?'':' – '+shortDate(end));
 const limit=list=>list.slice(0,12).join('\n')+(list.length>12?'\n+'+(list.length-12)+' more in the planner':'');
 if(/^(add|schedule a |create|record|remove|delete|change|set |update|log |book )/.test(q))return 'I can answer questions here. Use the + Add button or open an item to make changes.';
 switch(intent){
 case 'schedule':return who+' · '+period+'\n'+(limit(lines)||'No open activities for these dates.');
 case 'conflicts':return period+' · '+(clashes.length?'Overlapping activities for the same person or family\n'+limit(clashes):'No schedule overlaps for the same person or family.');
 case 'budget':return budget+'\nIncluding planned expenses of '+money(all.spent)+' for the whole month. Income less expenses is '+money(all.balance)+'.';
 case 'balance':return head+'Income '+money(f.income)+' less expenses '+money(f.spent)+' = '+money(f.balance)+'.';
 case 'spending':return head+(cat>=0?groups[cat]+' · '+money(f.sums[cat]):'Expenses · '+money(f.spent)+'\n'+(has('member')||has('who')?all.members.map((m,i)=>[s.names[i],m.spent]):groups.map((n,i)=>[n,f.sums[i]])).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(([n,v])=>n+' · '+money(v)).join('\n'));
 case 'goals':return goals.map(g=>g.title+' · '+percent(g.value,g.target)+'%\n'+pace(g,d)+' · due '+shortDate(g.date)+' '+g.date.slice(0,4)+(g.step&&g.value<g.target?'\nNext step · '+g.step:'')).join('\n\n')||'Add a goal and target date to calculate a monthly pace.';
 case 'brief':return (lines.length?lines.length+' open activities for '+period+'. First up, '+lines[0]+'.':'Your schedule is clear for '+period+'.')+'\n'+(clashes.length?clashes.length+' schedule overlaps.\n':'')+budget+'\n'+(goals.find(g=>g.value<g.target)?'Closest open goal · '+goals.find(g=>g.value<g.target).title:'No pending goals.');
 default:return 'Try “What’s on tomorrow?”, “Show spending by member”, “Check for conflicts” or “Are our goals on track?”';
 }
}

// Fit a repeating time to the household calendar. Scan four weeks ahead.
function fitRoutine(s,g,start,duration,person,repeat,days,until,id){
 const deadline=until&&until<shift(start,27)?until:shift(start,27);
 if(deadline<start||!duration||duration>720)return null;
 const plan={id:id||'draft',date:start,person,duration,repeat,days,until};
 const dates=range(start,deadline).filter(d=>occurs(plan,d));
 if(!dates.length)return null;
 const candidates=['18:00','18:30','19:00','17:30','17:00','19:30','16:30','16:00','15:30','15:00','08:00','07:30','07:00','12:00','12:30','13:00'];
 const visits=dates.map(day=>agenda(s,day,person));
 return candidates.filter(t=>minutes(t)+duration<=21*60).map(time=>({
 time,total:dates.length,clashes:visits.filter(items=>items.some(y=>overlaps({...plan,time},y))).length
 })).sort((a,b)=>a.clashes-b.clashes)[0]
}
function suggestedDays(s,g,day){
 if(g.unit!=='sessions')return [6];
 const left=Math.ceil(g.target-progress(s,g));
 const days=Math.max(1,Math.round((asDate(g.date)-asDate(day))/86400000)+1);
 const count=Math.max(1,Math.min(7,Math.ceil(left*7/days)));
 const first=(asDate(day).getUTCDay()+6)%7;
 return Array.from({length:count},(_,i)=>(first+Math.floor(i*7/count))%7).sort((a,b)=>a-b)
}
