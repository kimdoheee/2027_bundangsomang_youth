import {createClient} from '@supabase/supabase-js';
export function check(req,res){
  if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY){res.status(503).json({error:'setup',message:'Supabase 환경변수가 아직 설정되지 않았어요. README를 따라 설정해 주세요.'});return null;}
  if(process.env.SITE_PASSWORD && req.headers['x-site-password']!==process.env.SITE_PASSWORD){res.status(401).json({error:'password',message:'비밀번호가 맞지 않아요.'});return null;}
  return createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
}
