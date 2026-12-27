import {check} from './_lib.js';
export default async function handler(req,res){
  const db=check(req,res); if(!db) return;
  const [c,a,p]=await Promise.all([
    db.from('children').select('*').order('class_name').order('name'),
    db.from('attendance').select('*').order('date'),
    db.from('plan_items').select('*').order('date')
  ]);
  const err=c.error||a.error||p.error;
  if(err) return res.status(500).json({message:err.message});
  res.json({children:c.data,attendance:a.data,plans:p.data,passwordRequired:!!process.env.SITE_PASSWORD});
}
