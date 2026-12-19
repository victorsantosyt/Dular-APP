export const flowJS=String.raw`;(()=>{
 const $=id=>document.getElementById(id),book=$("book"),all=s=>Array.from(document.querySelectorAll(s));
 let step,offers,slots;
 if($("refresh5"))$("refresh5").onclick=()=>location.reload();
 async function version(){
  if(document.hidden)return;
  try{
   const r=await fetch("/pwa/version.json",{cache:"no-store",redirect:"error"});
   if(r.ok&&(await r.json()).version!=="05.1"&&!$("upgrade5")){
    const link=document.createElement("a");link.href="/pwa/inicio?atualizar="+Date.now();link.id="upgrade5";link.textContent="Nova versão disponível · Atualizar";
    document.body.append(link);
   }
  }catch{}
 }
 document.addEventListener("visibilitychange",version);
 window.addEventListener("pageshow",version);
 const get=k=>book.elements.namedItem(k);
 function select(id,name,items){
  const el=document.createElement("select");el.name=name;el.required=true;el.setAttribute("aria-label",name);
  items.forEach(([value,label])=>el.add(new Option(label,value)));$(id).replaceChildren(el);
 }
 function options(){
  select("options","option",offers.flatMap((o,i)=>o.key===get("tipo").value?[[String(i),o.label+" · "+o.price]]:[]));
  $("house").hidden=get("tipo").value!=="DIARISTA";
  get("observacoes").placeholder=get("tipo").value==="MONTADOR"?"Descreva o trabalho em pelo menos 20 caracteres":"Alguma orientação especial?";
 }
 function times(){
  const date=get("dataISO").value,h=get("hora"),day=new Date(date+"T12:00Z").getUTCDay();
  for(const o of h.options)o.disabled=!!date&&(Date.parse(date+"T"+o.value+":00-04:00")<=Date.now()||(slots.length&&!slots.includes(day+"-"+(o.value<"12:00"?"MANHA":"TARDE"))));
  if(!h.value||h.selectedOptions[0].disabled)h.value=Array.from(h.options).find(o=>!o.disabled)?.value||"";
  $("slotInfo").textContent=h.value?"Horário sujeito à confirmação.":"Sem horários disponíveis. Escolha outra data.";
 }
 function payload(f){
  const fd=new FormData(f),d=Object.fromEntries(fd);
  if(f===book){
   const o=offers[+d.option];
   d.tipo=o.tipo;d.categoria=o.category;d.uf=d.uf.toUpperCase();
   d.enderecoCompleto=[d.rua,d.numero,d.complemento,d.pontoReferencia].filter(Boolean).join(", ");
   if(d.tipo!=="FAXINA")delete d.temPet,delete d.quartos3Mais,delete d.banheiros2Mais;
  }
  if(f.dataset.op==="decide")d.aceitar=d.aceitar==="sim";
  if(["practice","skills","region"].includes(f.dataset.op)){d.toda=fd.has("toda");d.combinar=fd.has("combinar");d.bairros=(d.bairros||"").split(",").map(s=>s.trim()).filter(Boolean);d.especialidades=fd.getAll("especialidades")}
  if(["work","practice"].includes(f.dataset.op))d.ativo=fd.has("ativo");
  if(f.dataset.op==="availability")d.slots=fd.getAll("slots").map(x=>({diaSemana:+x.split("-")[0],turno:x.split("-")[1]}));
  if(f.dataset.op==="offer")d.servicosOferecidos=fd.getAll("servicosOferecidos");
  return d;
 }
 function show(n){
  step=n;all("#book fieldset").forEach((a,i)=>a.hidden=i!==n);
  $("progress").textContent="Etapa "+(n+1)+" de 6";
  book.querySelector(".result").textContent="";
  book.querySelector(".primary").textContent=n===5?"Confirmar solicitação":"Continuar";
  if(n===2)times();
  if(n===5){
   const d=payload(book),o=offers[+d.option];
   $("review").textContent=[o.label+" · "+o.price,d.dataISO.split("-").reverse().join("/")+" às "+d.hora,d.enderecoCompleto,d.bairro+" · "+d.cidade+"/"+d.uf,d.temPet?"Com pet":"",d.quartos3Mais?"3+ quartos":"",d.banheiros2Mais?"2+ banheiros":"",d.observacoes].filter(Boolean).join("\n");
  }
  window.scrollTo(0,0);
 }
 function route(){
  const [view,...rest]=location.hash.slice(1).split("-"),id=rest.join("-");
  let person,room;
  all("[data-person]").forEach(p=>{p.hidden=p.dataset.person!==id;if(!p.hidden)person=p});
  all("[data-room]").forEach(p=>{p.hidden=p.dataset.room!==id;if(!p.hidden)room=p});
  if($("roomMissing"))$("roomMissing").hidden=!!room;
  if(view==="sucesso"&&$("protocol"))$("protocol").textContent=history.state?.protocol||"";
  if(book&&(view==="contratar"||view==="prof")&&!person){location.hash="buscar";return}
  if(!book||view!=="contratar")return;
  book.reset();book.dataset.id=id;
  $("providerName").textContent=person.querySelector("h2").textContent;
  offers=JSON.parse(person.dataset.offers);slots=person.dataset.slots.split(",").filter(Boolean);
  select("types","tipo",[...new Set(offers.map(o=>o.key))].map(k=>[k,k[0]+k.slice(1).toLowerCase()]));
  get("tipo").onchange=options;options();
  const areas=JSON.parse(person.dataset.areas);
  if(areas.length&&offers[0]?.tipo!=="MONTADOR"){
   const label=document.createElement("label");label.textContent="Bairro";
   const list=document.createElement("select");list.name="bairro";list.required=true;
   list.add(new Option("Escolha o bairro",""));areas.forEach(v=>list.add(new Option(v,v)));
   label.append(list);$("districtBox").replaceChildren(label);
  }else $("districtBox").innerHTML='<label>Bairro<input name="bairro" required></label>';
  get("cidade").value=person.dataset.city;get("uf").value=person.dataset.uf;
  get("dataISO").onchange=times;
  if($("savedPlace"))$("savedPlace").onchange=e=>{
   const a=JSON.parse(e.target.value||"{}");
   for(const k of ["cidade","uf","bairro","rua","numero","complemento","pontoReferencia"])get(k).value=a[k]||"";
  };
  $("prev").onclick=()=>{if(step)show(step-1);else location.hash="prof-"+id};
  show(0);
 }
 all("[data-hire]").forEach(b=>b.onclick=()=>location.hash="contratar-"+b.closest(".person").dataset.person);
 window.addEventListener("hashchange",route);route();
 if($("receipt")&&history.state?.lastAction){
  const {jobId,lastAction}=history.state;
  const job=all("[data-job]").find(n=>n.dataset.job===jobId&&n.closest("[data-view]")?.hidden===false);
  const el=$("receipt");
  if(job)job.open=true;
  el.textContent=lastAction==="accept"?(job?.dataset.state==="ACEITO"?"Solicitação aceita · confira sua agenda":"Confira o status atual em Serviços."):lastAction==="message"?"Mensagem enviada":"Alterações registradas";
  el.hidden=false;
  history.replaceState({protocol:history.state.protocol},"",location.href);
  setTimeout(()=>el.hidden=true,5500);
 }
 for(const f of all(".operation"))f.onsubmit=async e=>{
  e.preventDefault();
  const action=f.dataset.op,id=f.dataset.id,btn=f.querySelector(".primary"),msg=f.querySelector(".result");
  if(btn.disabled)return;
  if(f===book&&step<5){
   for(const field of f.querySelectorAll("fieldset:not([hidden]) input,fieldset:not([hidden]) select"))if(!field.reportValidity())return;
   if(step===4&&get("tipo").value==="MONTADOR"&&get("observacoes").value.trim().length<20){msg.textContent="Descreva o serviço em pelo menos 20 caracteres.";return}
   show(step+1);return;
  }
  if(["register","accept","refuse","cancel","begin","finish","confirm","decide","rate","rateClient","incident"].includes(action)&&!f.dataset.check){
   const label=btn.textContent;
   f.dataset.check="1";btn.textContent="Sim, "+label.toLowerCase();
   msg.textContent=label+"? ";
   const back=document.createElement("button");back.type="button";back.textContent="Voltar";
   back.onclick=()=>{delete f.dataset.check;btn.textContent=label;msg.textContent=""};
   msg.append(back);btn.scrollIntoView({block:"center"});return;
  }
  btn.disabled=true;msg.textContent="Enviando…";
  try{
   const res=await fetch("/pwa/inicio",{method:"POST",credentials:"same-origin",redirect:"error",headers:{"Content-Type":"application/json","X-Dular-Action":"service"},body:JSON.stringify({action,id,expectedRole:$("dash")?.dataset.role,data:payload(f)})});
   const result=await res.json();
   if(!res.ok||!result.ok){msg.textContent=result.error||"Revise os dados.";msg.scrollIntoView({block:"center"});btn.disabled=false;return}
   const dest=action==="incident"?"#relatado":action==="accept"?"#pedidos":action==="create"?"#sucesso":action==="feedback"?"#obrigado":action==="register"?"#perfil":location.hash;
   history.replaceState({lastAction:action,jobId:id,protocol:result.servicoId?"Protocolo · "+result.servicoId:""},"","/pwa/inicio"+dest);
   location.reload();
  }catch{msg.textContent="Não foi possível confirmar. Atualize a página antes de repetir.";btn.disabled=false}
 };
})();`;
export const flowCSS=`
#receipt{background:#def7ec;color:#125842;border-radius:14px;padding:16px;margin-bottom:12px;font-weight:700}.result:not(:empty){padding:14px;border-radius:14px;background:#fff3ef;font-weight:650}.result button{background:white;color:#463477;border-radius:12px;padding:10px}.revision,.launch5,.launch5 a{display:flex;align-items:center;justify-content:space-between;gap:8px}.revision{font-size:12px;color:var(--a);font-weight:700;margin:8px 0}.revision button{background:var(--soft);color:var(--a);border-radius:20px;padding:9px 14px;font-weight:700}.launch5 a{background:var(--a);color:white;font-weight:700;padding:14px 10px;border-radius:15px;justify-content:center;flex:1;min-height:54px;text-align:center}.launch5 a+a{background:var(--soft);color:var(--a);flex:.72}.launch5 svg{width:19px;flex:none}.next5{display:block;padding:14px 16px;background:white;border-radius:16px;border:1px solid #e9e5f4;margin:12px 0;font-weight:650;line-height:1.6}#upgrade5{position:fixed;top:calc(12px + env(safe-area-inset-top));left:5%;width:90%;background:#402787;color:white;border-radius:16px;padding:18px;z-index:60;text-align:center}.person p{max-height:160px;overflow:auto}.operation{margin:14px 0;text-align:left}.operation fieldset{padding:0;border:0;min-width:0;margin:18px 0}.operation legend{font-size:20px;font-weight:750}.operation label{display:block;margin:12px 0;font-weight:600}.operation input:not([type=checkbox]),.operation select,.operation textarea{display:block;width:100%;max-width:100%;min-width:0;min-height:46px;font:inherit;font-size:16px;background:white;border:1px solid #e5e1ef;border-radius:14px;color:#272036;padding:11px;margin-top:6px}.operation .check,.line{display:flex;align-items:center;gap:8px}.line{justify-content:space-between;padding:10px 0;border-bottom:1px solid #eee}.operation .check input{width:20px;height:20px;margin:0;accent-color:var(--a)}.operation .primary,#dash .person .primary,#prev{display:block;width:100%;color:white;background:var(--a,#7b4edb);min-height:48px;border-radius:16px;padding:10px;font-weight:700}#prev{background:var(--soft);color:var(--a);margin-top:10px}.result{color:#a22b48}#review,[data-room] p{white-space:pre-line;line-height:1.7}#dash .pro{flex-wrap:wrap}#dash .pro details{flex:1;min-width:0}#dash .openPro{order:3;width:100%;color:var(--a);font-weight:700;padding:8px 0}#dash details details{padding:12px 0;border-top:1px solid #eee}#dash [hidden]{display:none!important}`;
