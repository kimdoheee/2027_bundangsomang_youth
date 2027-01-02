import React,{useEffect,useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';

const STATUSES=[['present','○ 출석'],['absent','X 결석']];
const fmt=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function sundayOf(date){const d=new Date(date+'T00:00:00');d.setDate(d.getDate()-d.getDay());return fmt(d);}
function addDays(date,n){const d=new Date(date+'T00:00:00');d.setDate(d.getDate()+n);return fmt(d);}
function label(date){const d=new Date(date+'T00:00:00');return `${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 주일`;}

function App(){
  const [pw,setPw]=useState(localStorage.getItem('sitePassword')||'');
  const [needPw,setNeedPw]=useState(false);
  const [data,setData]=useState(null);
  const [msg,setMsg]=useState('불러오는 중…');
  const savedUi=JSON.parse(sessionStorage.getItem('uiState')||'{}');
  const [tab,setTab]=useState(savedUi.tab||'attendance');
  const [date,setDate]=useState(savedUi.date||(()=>sundayOf(fmt(new Date())))());
  const [month,setMonth]=useState(savedUi.month||new Date().getMonth()+1);
  const [childForm,setChildForm]=useState({name:'',class_name:'1학년',birthday:'',school:'',father_contact:'',mother_contact:'',memo:''});
  const [grade,setGrade]=useState(savedUi.grade||'1학년');
  const [showAdd,setShowAdd]=useState(false);

  async function load(password=pw){
    setMsg('불러오는 중…');
    try{
      const r=await fetch('/api/data',{headers:{'x-site-password':password}});
      const j=await r.json();
      if(r.status===401){setNeedPw(true);setMsg('비밀번호를 입력해 주세요.');return;}
      if(!r.ok){setMsg(j.message||'설정이 필요해요. README를 확인해 주세요.');return;}
      setData(j);setNeedPw(false);setMsg('');
      localStorage.setItem('sitePassword',password);
    }catch{setMsg('서버에 연결할 수 없어요. Vercel에 배포한 뒤 열어 주세요.');}
  }
  useEffect(()=>{load();const y=+sessionStorage.getItem('scrollY');if(y)setTimeout(()=>window.scrollTo(0,y),300);},[]);
  async function mutate(action,payload){
    if(action==='saveAttendance'){
      setData(d=>{if(!d)return d;const rest=d.attendance.filter(a=>!(a.child_id===payload.child_id&&a.date===payload.date));
        return {...d,attendance:payload.status||payload.memo?[...rest,{child_id:payload.child_id,date:payload.date,status:payload.status,memo:payload.memo}]:rest};});
    }else if(action==='savePlan'){
      setData(d=>d?{...d,plans:d.plans.map(p=>p.date===payload.date?{...p,...payload}:p)}:d);
    }else if(action==='saveChild'&&payload.id){
      setData(d=>d?{...d,children:d.children.map(c=>c.id===payload.id?{...c,...payload}:c)}:d);
    }else if(action==='saveChild'){
      payload={...payload,id:crypto.randomUUID(),_new:true};setData(d=>d?{...d,children:[...d.children,payload]}:d);
    }else if(action==='deleteChild'){
      setData(d=>d?{...d,children:d.children.filter(c=>c.id!==payload.id)}:d);
    }
    if(String(payload.id||'').startsWith('temp-'))return true;
    fetch('/api/mutate',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','x-site-password':pw},body:JSON.stringify({action,payload})})
      .then(async r=>{if(!r.ok){const j=await r.json().catch(()=>({}));alert(j.message||'저장하지 못했어요.');load();}})
      .catch(()=>{alert('저장하지 못했어요.');load();});
    return true;
  }
  const attMap=useMemo(()=>{const m={};(data?.attendance||[]).forEach(a=>m[a.child_id+'_'+a.date]=a);return m;},[data]);
  const summary=useMemo(()=>{const s={present:0,late:0,absent:0,early_leave:0};(data?.children||[]).forEach(c=>{const a=attMap[c.id+'_'+date];if(a?.status)s[a.status]++;});return s;},[data,attMap,date]);

  if(needPw) return <main className="gate"><h1>2027년 유년부<br/>출석 및 연간계획</h1><p>{msg}</p>
    <input type="password" value={pw} onChange={e=>setPw(e.target.value)} placeholder="비밀번호" onKeyDown={e=>e.key==='Enter'&&load()}/>
    <button onClick={()=>load()}>들어가기</button></main>;
  if(!data) return <main className="gate"><h1>2027년 유년부<br/>출석 및 연간계획</h1><p>{msg}</p></main>;

  const plans=data.plans.filter(p=>new Date(p.date+'T00:00:00').getMonth()+1===month);
  const gradeChildren=data.children.filter(c=>c.class_name===grade);
  const gradeSummary={present:gradeChildren.filter(c=>attMap[c.id+'_'+date]?.status==='present').length,absent:gradeChildren.filter(c=>attMap[c.id+'_'+date]?.status==='absent').length};
  const birthdays=data.children.filter(c=>c.birthday && new Date(c.birthday+'T00:00:00').getMonth()+1===month);

  return <main>
    <header><h1>2027년 유년부 출석 및 연간계획</h1><p>예배하는 유년 공동체! 영생과 사랑!</p></header>
    <nav>{[['attendance','주일 출석'],['plan','연간 계획'],['children','아이 명단']].map(([k,v])=><button key={k} className={tab===k?'on':''} onClick={()=>setTab(k)}>{v}</button>)}</nav>

    {tab==='attendance'&&<section>
      <div className="row"><button onClick={()=>setDate(addDays(date,-7))}>‹ 지난 주일</button>
      <input type="date" value={date} onChange={e=>setDate(sundayOf(e.target.value))}/>
      <button onClick={()=>setDate(addDays(date,7))}>다음 주일 ›</button></div>
      <nav>{['1학년','2학년','3학년'].map(g=><button key={g} className={grade===g?'on':''} onClick={()=>setGrade(g)}>{g}</button>)}</nav>
      <h2>{label(date)} · {grade}</h2>
      <p className="summary">{grade} 총 {gradeChildren.length}명 중 출석 {gradeSummary.present}명 · 결석 {gradeSummary.absent}명 · 미체크 {gradeChildren.length-gradeSummary.present-gradeSummary.absent}명 (전체 출석 {summary.present}명 · 결석 {summary.absent}명)</p>
      {gradeChildren.map(c=>{const a=attMap[c.id+'_'+date]||{};return <article className="card" key={c.id}>
        <div><strong>{c.name}</strong> <span>{c.class_name}</span>{c.birthday&&<span> · 생일 {c.birthday.slice(5).replace('-','월 ')}일</span>}</div>
        <div className="statuses">{STATUSES.map(([k,v])=><button key={k} className={a.status===k?'on '+k:k} onClick={()=>mutate('saveAttendance',{child_id:c.id,date,status:a.status===k?null:k,memo:a.memo||''})}>{v}</button>)}</div>
        <input key={c.id+date} placeholder="메모" defaultValue={a.memo||''} onBlur={e=>e.target.value!==(a.memo||'')&&mutate('saveAttendance',{child_id:c.id,date,status:a.status||null,memo:e.target.value})}/>
      </article>;})}
    </section>}

    {tab==='plan'&&<section>
      <div className="row"><select value={month} onChange={e=>setMonth(+e.target.value)}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{i+1}월</option>)}</select></div>
      {birthdays.length>0&&<p className="summary">🎂 {month}월 생일: {birthdays.map(c=>c.name).join(', ')}</p>}
      {plans.map(p=><PlanCard key={p.date} p={p} save={v=>mutate('savePlan',v)}/>)}
      {plans.length===0&&<p>이 달 계획이 없어요. supabase/seed.sql을 실행했는지 확인해 주세요.</p>}
    </section>}

    {tab==='children'&&<section>
      <nav>{['1학년','2학년','3학년'].map(g=><button key={g} className={grade===g?'on':''} onClick={()=>setGrade(g)}>{g}</button>)}</nav>
      <button onClick={()=>setShowAdd(!showAdd)}>{showAdd?'닫기':'+ 아이 추가'}</button>
      {showAdd&&<><h2>아이 추가</h2>
      <div className="form">
        <input placeholder="이름" value={childForm.name} onChange={e=>setChildForm({...childForm,name:e.target.value})}/>
        <label>학년 <select value={childForm.class_name} onChange={e=>setChildForm({...childForm,class_name:e.target.value})}><option value="">학년 선택</option><option>1학년</option><option>2학년</option><option>3학년</option></select></label>
        <label>생일 <BirthdayInput value={childForm.birthday} onChange={v=>setChildForm({...childForm,birthday:v})}/></label>
        <label>학교 <input placeholder="학교" value={childForm.school} onChange={e=>setChildForm({...childForm,school:e.target.value})}/></label>
        <label>부 연락처 <input placeholder="부 연락처" value={childForm.father_contact} onChange={e=>setChildForm({...childForm,father_contact:e.target.value})}/></label>
        <label>모 연락처 <input placeholder="모 연락처" value={childForm.mother_contact} onChange={e=>setChildForm({...childForm,mother_contact:e.target.value})}/></label>
        <input placeholder="메모" value={childForm.memo} onChange={e=>setChildForm({...childForm,memo:e.target.value})}/>
        <button onClick={async()=>{if(!childForm.name)return alert('이름을 입력해 주세요.');if(await mutate('saveChild',childForm)){setGrade(childForm.class_name||grade);setChildForm({name:'',class_name:grade,birthday:'',school:'',father_contact:'',mother_contact:'',memo:''});setShowAdd(false);alert('저장되었습니다');}}}>추가</button>
      </div></>}
      {gradeChildren.map(c=><ChildCard key={c.id} c={c} save={v=>mutate('saveChild',v)} del={()=>confirm(c.name+' 명단에서 삭제할까요? 출석 기록도 함께 삭제돼요.')&&mutate('deleteChild',{id:c.id})}/>)}
    </section>}
  </main>;
}

function BirthdayInput({value,onChange}){
  const [m,setM]=useState(value?+value.slice(5,7):'');
  const [d,setD]=useState(value?+value.slice(8,10):'');
  useEffect(()=>{setM(value?+value.slice(5,7):'');setD(value?+value.slice(8,10):'');},[value]);
  const set=(mm,dd)=>{setM(mm);setD(dd);onChange(mm&&dd?`2000-${String(mm).padStart(2,'0')}-${String(dd).padStart(2,'0')}`:'');};
  return <span style={{display:'flex',gap:6}}><select value={m} onChange={e=>set(e.target.value,d)}><option value="">월</option>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{i+1}월</option>)}</select><select value={d} onChange={e=>set(m,e.target.value)}><option value="">일</option>{Array.from({length:31},(_,i)=><option key={i+1} value={i+1}>{i+1}일</option>)}</select></span>;
}
function PlanCard({p,save}){
  const [v,setV]=useState(p); useEffect(()=>setV(p),[p]);
  const [state,setState]=useState('');const [open,setOpen]=useState(false);
  const f=(k,label)=><label>{label}<input value={v[k]||''} onChange={e=>setV({...v,[k]:e.target.value})}/></label>;
  return <article className="card"><button onClick={()=>setOpen(!open)} style={{width:'100%',textAlign:'left',fontWeight:700}}>{open?'▾':'▸'} <span style={{color:'#0f766e'}}>{label(p.date)}</span> <span style={{color:'#b45309'}}>{v.topic||''}</span></button>{open&&<div className="form">
    {f('topic','교육주제와 말씀')}{f('activity','사역')}{f('memo','특이사항')}
    <button className={state} onClick={async()=>{setState('saving');const ok=await save(v);setState(ok?'saved':'');if(ok)setTimeout(()=>setState(''),2000);}}>{state==='saving'?'저장 중…':state==='saved'?'저장됐어요 ✓':'저장'}</button></div>}</article>;
}
function ChildCard({c,save,del}){
  const [v,setV]=useState({...c,birthday:c.birthday||''}); useEffect(()=>setV({...c,birthday:c.birthday||''}),[c]);
  const [state,setState]=useState('');const [open,setOpen]=useState(false);
  return <article className="card"><button onClick={()=>setOpen(!open)} style={{width:'100%',textAlign:'left',fontWeight:700}}>{open?'▾':'▸'} {v.name} {v.class_name}</button>{open&&<div className="form">
    <input value={v.name} onChange={e=>setV({...v,name:e.target.value})}/>
    <label>학년 <select value={v.class_name||''} onChange={e=>setV({...v,class_name:e.target.value})}><option value="">학년 선택</option><option>1학년</option><option>2학년</option><option>3학년</option>{v.class_name&&!['1학년','2학년','3학년'].includes(v.class_name)&&<option>{v.class_name}</option>}</select></label>
    <label>생일 <BirthdayInput value={v.birthday||''} onChange={val=>setV({...v,birthday:val})}/></label>
    <label>학교 <input value={v.school||''} placeholder="학교" onChange={e=>setV({...v,school:e.target.value})}/></label>
    <label>부 연락처 <input value={v.father_contact||''} placeholder="부 연락처" onChange={e=>setV({...v,father_contact:e.target.value})}/></label>
    <label>모 연락처 <input value={v.mother_contact||''} placeholder="모 연락처" onChange={e=>setV({...v,mother_contact:e.target.value})}/></label>
    <input value={v.memo||''} placeholder="메모" onChange={e=>setV({...v,memo:e.target.value})}/>
    <button className={state} onClick={async()=>{setState('saving');const ok=await save(v);setState(ok?'saved':'');if(ok)setTimeout(()=>setState(''),2000);}}>{state==='saving'?'저장 중…':state==='saved'?'저장됐어요 ✓':'저장'}</button><button className="danger" onClick={del}>삭제</button></div>}</article>;
}
createRoot(document.getElementById('root')).render(<App/>);
