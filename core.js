'use strict';
const byId=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const dateKey=d=>d.toISOString().slice(0,10);
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam'}).format(new Date());
const asDate=d=>new Date(d+'T12:00:00Z');
const shift=(d,n)=>dateKey(new Date(+asDate(d)+n*86400000));
const weekStart=d=>shift(d,-((asDate(d).getUTCDay()+6)%7));
const monthStart=d=>d.slice(0,7)+'-01';
const addMonth=(d,n)=>{let v=asDate(monthStart(d));v.setUTCMonth(v.getUTCMonth()+n);return dateKey(v)};
const lastDay=d=>shift(addMonth(d,1),-1);
const fmt=(d,options)=>asDate(d).toLocaleDateString('en-GB',{timeZone:'UTC',...options});
const dayLabel=d=>fmt(d,{weekday:'long',day:'numeric',month:'long'});
const monthLabel=d=>fmt(d,{month:'long',year:'numeric'});
const shortDate=d=>fmt(d,{day:'numeric',month:'short'});
const range=(a,b)=>{let days=[];for(let i=a;i<=b;i=shift(i,1))days.push(i);return days};
const cents=s=>Math.round(Number(String(s).replace(',','.'))*100);
const money=n=>(n<0?'−':'')+'€'+(Math.abs(n)/100).toLocaleString('nl-NL',{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2});
const percent=(n,d)=>d?Math.round(n/d*100):0;
const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16).padStart(8,'0')).join('');
const groups=['Housing','Groceries','Transport','Children','Leisure','Utilities','Health','Other'];
const colors=['#246856','#ed885c','#e7ba59','#8f9bd1','#77b6ab','#cd8fa7','#9bab76','#a1b0bb'];
const repeats=['Once','Daily','Weekly','Monthly'];
const people=['Family','Me','Partner','Child 1','Child 2','Child 3'];
function empty(){return {version:1,names:people.slice(),budget:0,events:[],entries:[],goals:[]}}
function sample(d){
 const s=empty();
 s.budget=420000;
 function event(title,person,time,day,repeat,duration=60){
 s.events.push({id:uid(),title,person,time,date:shift(d,day),repeat,duration,done:[],until:''})}
 event('Football training',3,'16:30',0,'Weekly',90);
 event('Piano lesson',4,'17:15',0,'Weekly',45);
 event('Family dinner',0,'18:30',0,'Daily',45);
 event('Reading together',5,'19:30',0,'Daily',20);
 event('Swimming lesson',5,'10:00',1,'Weekly');
 event('Weekly family check-in',0,'11:30',2,'Weekly',30);
 event('Grocery shopping',1,'15:15',3,'Weekly');
 event('Plan next month’s budget',2,'20:00',4,'Monthly',30);
 event('Bike ride',0,'10:00',5,'Weekly',90);
 for(const [title,person,amount,cat,repeat] of [
 ['Household income',0,5200,'Income','Monthly'],['Rent',0,1550,'Housing','Monthly'],['Weekly shop',0,182.73,'Groceries','Once'],['Public transport',2,96,'Transport','Monthly'],['Sports club',3,65,'Children','Monthly'],['Piano lessons',4,80,'Children','Monthly'],['Swimming lessons',5,46,'Children','Monthly'],['Museum visit',1,32,'Leisure','Once'],['Energy & water',0,203,'Utilities','Monthly']]){
 s.entries.push({id:uid(),title,person,amount:cents(amount),cat,date:monthStart(d),repeat,until:''})}
 for(const [title,person,value,target,unit,months,step] of [
 ['Summer holiday',0,1950,3000,'EUR',6,'Review the holiday fund together'],['Read 20 books',4,7,20,'books',8,'Choose a library book'],['Weekend bike rides',0,4,12,'rides',4,'Pick a route for Saturday']]){
 s.goals.push({id:uid(),title,person,value,target,unit,date:lastDay(addMonth(d,months)),step})}
 s.goals[1].title='Read together';s.goals[1].unit='sessions';s.goals[1].person=5;s.goals[1].step='Read for 20 minutes';
 s.goals[2].unit='sessions';
 for(const [i,j] of [[3,1],[5,0],[8,2]])s.events[i].goal=s.goals[j].id;
 event('Walk after lunch',1,'13:00',0,'Daily',20);
 s.goals.push({id:uid(),title:'Make time for walks',person:1,value:8,target:30,unit:'sessions',date:lastDay(addMonth(d,1)),step:'Walk after lunch'});
 s.events.at(-1).goal=s.goals.at(-1).id;
 return s;
}
function occurs(x,d){
 if(d<x.date || (x.until&&d>x.until))return false;
 switch(x.repeat){
 case 'Custom':return x.days.includes((asDate(d).getUTCDay()+6)%7);
 case 'Daily':return true;
 case 'Weekly':return asDate(x.date).getUTCDay()===asDate(d).getUTCDay();
 case 'Monthly':return +d.slice(-2)===Math.min(+x.date.slice(-2),+lastDay(d).slice(-2));
 default:return d===x.date;
 }
}
function agenda(s,d,p=-1){
 return s.events.filter(x=>(p<0||x.person===p||x.person===0)&&occurs(x,d)).sort((a,b)=>a.time.localeCompare(b.time))
}
function minutes(t){return Number(t.slice(0,2))*60+Number(t.slice(-2))}
function overlaps(a,b){return a.id!==b.id&&(!a.person||!b.person||a.person===b.person)&&minutes(a.time)<minutes(b.time)+b.duration&&minutes(b.time)<minutes(a.time)+a.duration}
function finance(s,d,p=-1){
 const rows=[],sums=groups.map(()=>0),members=s.names.map(()=>({income:0,spent:0}));
 let spent=0,income=0;
 for(const day of range(monthStart(d),lastDay(d)).reverse()){
 for(const x of s.entries){
 if(!occurs(x,day))continue;
 const inc=x.cat==='Income';
 members[x.person][inc?'income':'spent']+=x.amount;
 if(p>=0&&p!==x.person)continue;
 rows.push({...x,day});
 if(inc)income+=x.amount;else{spent+=x.amount;sums[groups.indexOf(x.cat)]+=x.amount}
 }}
 return {rows,spent,income,sums,members,balance:income-spent,remaining:s.budget-spent};
}
const goalQty=(g,n)=>g.unit==='EUR'?money(cents(n)):n.toLocaleString('nl-NL',{maximumFractionDigits:2})+' '+(n===1?g.unit.replace(/s$/,''):g.unit);
function progress(s,g){
 return g.value+(g.unit==='sessions'?s.events.filter(x=>x.goal===g.id).reduce((a,x)=>a+x.done.length,0):0)
}
function goalView(s,g){return {...g,value:progress(s,g)}}
function pace(g,d){
 if(g.value>=g.target)return 'Goal reached';
 if(g.date<d)return 'Past due · review target';
 const months=(+g.date.slice(0,4)- +d.slice(0,4))*12+ +g.date.slice(5,7)- +d.slice(5,7)+1;
 const factor=g.unit==='EUR'?100:1;
 return goalQty(g,Math.ceil((g.target-g.value)*factor/months-1e-8)/factor)+' per month including this month';
}
