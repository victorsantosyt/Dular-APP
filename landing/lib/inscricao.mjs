const roles=new Set(['empregador','diarista','montador']);
const versions=new Set(['8-ou-anterior','9','10','11','12','13','14','15','16-ou-superior','nao-sei']);
const clean=(v,max)=>typeof v==='string'&&v.trim().length<=max&&!/[\u0000-\u001f\u007f-\u009f<>\u202a-\u202e\u2066-\u2069]/.test(v)?v.trim():null;
export function validate(data) {
  if(!data||typeof data!=='object'||Array.isArray(data))return null;
  if(data.website!==''&&data.website!==undefined)return null;
  const nome=clean(data.nome,100),email=clean(data.email,254)?.toLowerCase(),cidade=clean(data.cidade,80),modelo=clean(data.modelo,80),telefone=clean(data.whatsapp??'',24);
  if([nome,cidade,modelo].some(x=>x&&/^[=+@-]/.test(x)))return null;
  if(!nome||nome.length<3||!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!cidade||cidade.length<2||!modelo||modelo.length<2||telefone===null)return null;
  if(telefone&&(!/^[+\d\s()-]+$/.test(telefone)||telefone.replace(/\D/g,'').length<10||telefone.replace(/\D/g,'').length>13))return null;
  if(!roles.has(data.perfil)||!versions.has(data.versao)||['adulto','android','disponibilidade','consentimento'].some(x=>data[x]!==true))return null;
  return {nome,email,cidade,perfil:data.perfil,modelo,versao:data.versao,whatsapp:telefone||null,adulto:true,android:true,disponibilidade:true,consentimento:true,versaoConsentimento:'2026-12-27-v1'};
}
