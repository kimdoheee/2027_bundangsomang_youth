import {check} from './_lib.js';
export default async function handler(req,res){
  if(req.method!=='POST') return res.status(405).json({message:'POST만 가능해요.'});
  const db=check(req,res); if(!db) return;
  const {action,payload}=req.body||{}; let r;
  try{
    if(action==='saveAttendance'){
      if(!payload.status && !payload.memo) r=await db.from('attendance').delete().eq('child_id',payload.child_id).eq('date',payload.date);
      else r=await db.from('attendance').upsert({child_id:payload.child_id,date:payload.date,status:payload.status||null,memo:payload.memo||'',updated_at:new Date().toISOString()},{onConflict:'child_id,date'});
    } else if(action==='saveChild'){
      const row={name:payload.name,class_name:payload.class_name||'',birthday:payload.birthday||null,memo:payload.memo||'',school:payload.school||'',father_contact:payload.father_contact||'',mother_contact:payload.mother_contact||''};
      r=payload._new?await db.from('children').insert({...row,id:payload.id}):payload.id?await db.from('children').update(row).eq('id',payload.id):await db.from('children').insert(row);
    } else if(action==='deleteChild'){
      r=await db.from('children').delete().eq('id',payload.id);
    } else if(action==='savePlan'){
      r=await db.from('plan_items').upsert({...payload,updated_at:new Date().toISOString()},{onConflict:'date'});
    } else return res.status(400).json({message:'알 수 없는 요청이에요.'});
    if(r.error) throw r.error;
    res.json({ok:true});
  }catch(e){res.status(500).json({message:e.message});}
}
