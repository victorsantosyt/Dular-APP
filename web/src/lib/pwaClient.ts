export const flowJS=String.raw`;(()=>{
 const $=id=>document.getElementById(id),book=$("book"),all=s=>Array.from(document.querySelectorAll(s));
 let step,offers,slots;
 if($("dash")){
 const emp=$("dash").dataset.role==="EMPREGADOR";
 const tabTitle=document.querySelector('[data-view="mensagens"] .mainHead p');
 if(!emp&&tabTitle)tabTitle.textContent="Converse com seus clientes";
 function syncCats(){all("[data-cat]").forEach(b=>b.setAttribute("aria-pressed",String($("category").value===b.dataset.cat)))}
 all("[data-cat]").forEach(b=>b.onclick=()=>{location.hash=$("category").value===b.dataset.cat?"buscar":"buscar-"+b.dataset.cat});
 window.addEventListener("hashchange",syncCats);syncCats();
 const filters={kind:"",state:""};
 function jobs(){
  let hits=0;
  all('[data-view="pedidos"] [data-job]').forEach(el=>{
   const state=el.dataset.state,group=["FINALIZADO","CONFIRMADO"].includes(state)?"CONCLUIDO":state==="RECUSADO"?"CANCELADO":state;
   el.hidden=!!((filters.kind&&el.dataset.kind!==filters.kind)||(filters.state&&filters.state!==group));if(!el.hidden)hits++;
  });
  $("jobsEmpty").hidden=hits>0;
 }
 all("[data-filter]").forEach(bar=>bar.querySelectorAll("button").forEach(b=>b.onclick=()=>{
  filters[bar.dataset.filter]=b.dataset.value;bar.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));jobs()
 }));if(emp)jobs();
 const mont=$("dash").dataset.role==="MONTADOR";
 function filterList(key,i){
  const news=key==="news",calendar=key==="period";
  const items=all(news?"[data-read]":calendar?"#calendar6 [data-job]":'[data-view="pedidos"] [data-job]');
  let count=0;
  for(const el of items){
   const state=el.dataset.state;
   const ended=["CONCLUIDO","FINALIZADO"].includes(state);
   const cancelled=["CANCELADO","RECUSADO"].includes(state);
   const accepted=["ACEITO","CONFIRMADO","EM_ANDAMENTO","AGUARDANDO_FINALIZACAO"].includes(state);
   let visible;
   if(news)visible=i===0||el.dataset.read===String(i-1);
   else if(calendar){
    const diff=(Date.parse(el.dataset.day)-Date.parse($("calendar6").dataset.today))/86400000;
    visible=i<2?diff===i:i===2?diff>=0&&diff<=7:mont?(i===3?diff>=0&&diff<=31:ended):i===3?state==="SOLICITADO":i===4?["ACEITO","CONFIRMADO"].includes(state):ended;
   }else visible=mont?[state==="SOLICITADO",accepted,ended,cancelled,state==="EXPIRADO"][i]:(ended||cancelled)===(i===1);
   el.hidden=!visible;if(visible)count++;
  }
  const empty=$(news?"emptyNews":calendar?"calendarEmpty":"ordersEmpty");
  empty.hidden=count>0;
  if(calendar)empty.textContent=mont?"Nenhum serviço neste período":["Nenhum agendamento para hoje","Nenhum agendamento para amanhã","Nenhum agendamento nos próximos 7 dias","Nenhum agendamento pendente","Nenhum agendamento confirmado","Nenhum agendamento concluído"][i];
  else if(!news){
   empty.textContent=mont?"Nenhuma solicitação nesta aba":i?"Sem histórico ainda":"Nenhum serviço solicitado";
   all(".jobGroup").forEach(g=>g.hidden=!g.querySelector("[data-job]:not([hidden])"));
  }
 }
 all("[data-tabs]").forEach(bar=>{
  const buttons=Array.from(bar.querySelectorAll("button"));
  buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(x=>x.setAttribute("aria-pressed",String(x===b)));filterList(bar.dataset.tabs,i)});
  filterList(bar.dataset.tabs,0);
 });
 function chatTab(key){
  all("[data-archive]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.archive===key)));
  all("[data-closed]").forEach(a=>a.hidden=a.dataset.closed!==key);
  document.querySelector(".msgEmpty").hidden=!!document.querySelector("[data-closed]:not([hidden])");
  $("chatHeading").textContent=key==="1"?"Conversas de serviços encerrados":emp?"Profissionais que confirmaram":"Conversas dos seus serviços";
  $("chatHint").textContent=key==="1"?"Ficam disponíveis apenas para consulta." :emp?"Inicie uma conversa para combinar os detalhes do serviço.":"Converse com os clientes para combinar os detalhes do serviço.";
 }
 all("[data-archive]").forEach(b=>b.onclick=()=>chatTab(b.dataset.archive));chatTab("0");
 }

 async function version(){
  if(document.hidden)return;
  try{
   const r=await fetch("/pwa/version.json",{cache:"no-store",redirect:"error"});
   if(r.ok&&(await r.json()).version!=="06"&&!$("upgrade5")){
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
 const skipIntensity=()=>get("tipo").value==="MONTADOR"||get("option").options.length===1;
 function options(){
  const assembly=get("tipo").value==="MONTADOR",steps=book.querySelectorAll("fieldset");
  $("types").hidden=assembly&&get("tipo").options.length===1;
  steps[0].querySelector("legend").textContent=assembly?"Escolha a especialidade":"Escolha o serviço";
  steps[assembly?0:1].append($("options"));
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
  $("progress").textContent="Etapa "+(n+1-(n>1&&skipIntensity()?1:0))+" de "+(skipIntensity()?5:6);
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
  all("[data-detail]").forEach(el=>el.hidden=el.dataset.detail!==id);
  if(view==="detalhe"&&!all("[data-detail]").some(el=>!el.hidden)){location.hash="pedidos";return}
  if(view==="conta"&&$("dash")?.dataset.role!=="EMPREGADOR"){
   const forms=all('[data-view="conta"] form');
   const target=forms.find(f=>f.dataset.op===(id||"profile"));
   forms.forEach(f=>{const fold=f.closest("details");if(fold)fold.open=f===target});
   if(target&&id)target.closest("details")?.scrollIntoView({block:"start"});
  }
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
  $("prev").onclick=()=>{if(step)show(step===2&&skipIntensity()?0:step-1);else location.hash="prof-"+id};
  show(0);
 }
 all("[data-hire]").forEach(b=>b.onclick=()=>location.hash="contratar-"+b.closest(".person").dataset.person);
 window.addEventListener("hashchange",route);route();
 if($("receipt")&&history.state?.lastAction){
  const {jobId,lastAction}=history.state;
  const job=all("[data-job]").find(n=>n.dataset.job===jobId&&n.closest("[data-view]")?.hidden===false);
  const el=$("receipt");
  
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
   show(step===0&&skipIntensity()?2:step+1);return;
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
   history.replaceState({lastAction:action,jobId:id,protocol:result.servicoId?"Protocolo · #DL-"+result.servicoId.replace(/-/g,"").slice(0,8).toUpperCase():""},"","/pwa/inicio"+dest);
   location.reload();
  }catch{msg.textContent="Não foi possível confirmar. Atualize a página antes de repetir.";btn.disabled=false}
 };
})();`;
export const flowCSS=`
#receipt{background:#def7ec;color:#125842;border-radius:14px;padding:16px;margin-bottom:12px;font-weight:700}.result:not(:empty){padding:14px;border-radius:14px;background:#fff3ef;font-weight:650}.result button{background:white;color:#463477;border-radius:12px;padding:10px}.revision,.launch5,.launch5 a{display:flex;align-items:center;justify-content:space-between;gap:8px}.revision{font-size:12px;color:var(--a);font-weight:700;margin:8px 0}.revision button{background:var(--soft);color:var(--a);border-radius:20px;padding:9px 14px;font-weight:700}.launch5 a{background:var(--a);color:white;font-weight:700;padding:14px 10px;border-radius:15px;justify-content:center;flex:1;min-height:54px;text-align:center}.launch5 a+a{background:var(--soft);color:var(--a);flex:.72}.launch5 svg{width:19px;flex:none}.next5{display:block;padding:14px 16px;background:white;border-radius:16px;border:1px solid #e9e5f4;margin:12px 0;font-weight:650;line-height:1.6}#upgrade5{position:fixed;top:calc(12px + env(safe-area-inset-top));left:5%;width:90%;background:#402787;color:white;border-radius:16px;padding:18px;z-index:60;text-align:center}.person p{max-height:160px;overflow:auto}.operation{margin:14px 0;text-align:left}.operation fieldset{padding:0;border:0;min-width:0;margin:18px 0}.operation legend{font-size:20px;font-weight:750}.operation label{display:block;margin:12px 0;font-weight:600}.operation input:not([type=checkbox]),.operation select,.operation textarea{display:block;width:100%;max-width:100%;min-width:0;min-height:46px;font:inherit;font-size:16px;background:white;border:1px solid #e5e1ef;border-radius:14px;color:#272036;padding:11px;margin-top:6px}.operation .check,.line{display:flex;align-items:center;gap:8px}.line{justify-content:space-between;padding:10px 0;border-bottom:1px solid #eee}.operation .check input{width:20px;height:20px;margin:0;accent-color:var(--a)}.operation .primary,#dash .person .primary,#prev{display:block;width:100%;color:white;background:var(--a,#7b4edb);min-height:48px;border-radius:16px;padding:10px;font-weight:700}#prev{background:var(--soft);color:var(--a);margin-top:10px}.result{color:#a22b48}#review,[data-room] p{white-space:pre-line;line-height:1.7}#dash .pro{flex-wrap:wrap}#dash .pro details{flex:1;min-width:0}#dash .openPro{order:3;width:100%;color:var(--a);font-weight:700;padding:8px 0}#dash details details{padding:12px 0;border-top:1px solid #eee}#dash [hidden]{display:none!important}
#dash,#dash details,#dash summary{text-align:left}#dash .mainHead,.providerInfo,.who5,.menuRow,.jobHead,.jobTime,.jobFooter,.proBottom,.region5,.msgInfo,.subnav5{display:flex;align-items:center;gap:12px}
#dash .mainHead{min-height:52px;justify-content:space-between;margin:8px 0 20px}
#dash .mainHead h1{font-size:24px;letter-spacing:-.7px;color:var(--a);margin:0;font-weight:800;text-align:left;line-height:1.2}
#dash .mainHead p,#dash .msgInfo p,.msgEmpty p{margin:4px 0 0;line-height:1.45;font-size:13px;color:#726e83}
#dash .sect{font-size:17px;letter-spacing:-.4px;margin:24px 0 12px}
.group5,.who5,.region5,.msgInfo,#dash [data-closed]{background:white;border:1px solid #efecf6;box-shadow:0 5px 18px #34246108;border-radius:20px;padding:0 14px}
#dash .who5{padding:18px 14px;background:linear-gradient(120deg,var(--soft),white);color:#211d35}
.face{display:grid;place-items:center;border-radius:50%;background:var(--soft);color:var(--a);font-size:17px;font-weight:750;flex:none;width:54px;height:54px;border:2px solid white;box-shadow:0 0 0 1px var(--a)}
.who5 .face{width:62px;height:62px}.who5 strong{font-size:19px}.who5 a,.proBottom a,.subnav5 a{margin-left:auto;color:var(--a);font-size:13px;font-weight:700}
#dash small:not(.job5 small){display:block;font-weight:400;color:#797389;font-size:12px;line-height:1.45;margin-top:3px}
#dash .menuRow{min-height:74px;padding:12px 0;font-size:14px;color:#201c35}
.menuRow+.menuRow{border-top:1px solid #f2eff7}.menuRow em{margin-left:auto;font-style:normal;font-size:23px;color:#a9a1bb}
#dash .menuRow i,#dash .jobHead i,#dash .catRail i{border-radius:13px;width:38px;height:38px}
#dash [data-action="logout"]{margin:22px 0;color:#cc3d61;background:#fff0f4}
#dash .pro{display:grid;grid-template-columns:minmax(0,1fr) 42px;gap:14px;padding:16px;border-radius:20px}
.providerInfo{min-width:0;font-size:15px}.providerInfo em{color:#e79b19;font-style:normal}.proBottom{grid-column:1/-1;border-top:1px solid #efedf5;padding-top:12px;font-size:12px;color:#6f6685}.proBottom a{flex:none}
.region5{color:var(--a);gap:6px}#dash .region5 input{border:0;box-shadow:none;padding:0 6px;margin:0;min-width:0}
.catRail,.chips5,.msgTabs{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:2px 1px 8px}
#dash .catRail button{position:relative;flex:0 0 126px;height:154px;overflow:hidden;border-radius:18px;padding:14px;display:flex;flex-direction:column;align-items:flex-start;text-align:left;border:1px solid #ffffffbf;background:#fff1f5;color:#221c36;font-size:14px}
#dash .catRail i{background:white;width:32px;height:32px;margin-bottom:8px}
#dash .catRail button:nth-child(2){background:#f2ecff}#dash .catRail button:nth-child(3){background:#fff0e2}#dash .catRail button:nth-child(4){background:#e3f4ef}#dash .catRail button:nth-child(5){background:#eaf7ef}#dash .catRail button:nth-child(6){background:#eaf0ff}#dash .catRail button:nth-child(7){background:#e6f7f8}
#dash .catRail button[aria-pressed=true]{border-color:var(--a)}.catRail img{position:absolute;bottom:-3px;right:-7px;width:86px;height:78px;object-fit:contain}
.chips5 button,.msgTabs button{flex:none;width:auto;font-size:13px;border-radius:22px;padding:10px 16px;min-height:38px;background:white;color:#69627a;border:1px solid #eae6f3;font-weight:600}
.chips5 button[aria-pressed=true],.msgTabs button[aria-pressed=true]{background:var(--a);color:white;border-color:var(--a)}
.subnav5,.jobFooter{justify-content:space-between}.subnav5 a{margin:9px 0}
#dash .job5{border-radius:20px;padding:16px;margin:10px 0;box-shadow:0 6px 18px #30255008}
.jobName,.jobPlace{display:block;margin-top:3px;font-size:13px;color:#736d84;font-weight:500}.state5{margin-left:auto;background:var(--soft);color:var(--a);border-radius:20px;padding:6px 10px;font-size:11px}
[data-state=SOLICITADO] .state5{background:#fff3df;color:#9a570c}[data-state=ACEITO] .state5{background:#e0f8ef;color:#167956}
.jobTime{gap:7px;margin:18px 0 9px}.jobTime svg{width:17px;color:var(--a)}.jobTime svg+svg{margin-left:12px}.jobFooter{border-top:1px solid #f0edf5;margin-top:15px;padding-top:14px;color:var(--a)}.jobFooter b{font-size:16px;color:#231e36}
.msgTabs button{flex:1}.msgInfo{margin:12px 0;background:var(--soft);padding:16px}.msgEmpty{text-align:center;padding:54px 12px}.msgEmpty svg{width:52px;height:52px;color:var(--a)}.msgEmpty h3{margin:14px 0 6px}#dash [data-closed]{padding:14px;margin:10px 0}
#dash .launch5 a{color:white}#dash .launch5 a+a,#dash .subnav5 a,#dash .proBottom a,#dash .who5 a{color:var(--a)}#dash .revision button{width:auto;min-height:34px}#dash .job5 summary::-webkit-details-marker{display:none}#dash [hidden]{display:none!important}

#dash .job5{display:block;font-size:13px;font-weight:600}#dash .job5 strong{font-size:16px}#dash [data-view=perfil] .mainHead{justify-content:center}#dash .pro{grid-template-columns:minmax(0,1fr) auto;padding:14px;gap:8px}#dash .providerInfo>span+span{display:grid;justify-items:start;min-width:0;gap:2px}#dash .providerInfo b{max-width:100%;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.badge6{font-size:11px;display:flex;align-items:center;background:var(--soft);color:var(--a);gap:4px;border-radius:8px;padding:3px 6px}.badge6 svg{width:12px;height:12px}.proSide{display:grid;justify-items:end;font-size:13px;gap:6px}#dash .proSide button{min-height:32px;width:34px;padding:4px}#dash .proSide a{font-size:12px;font-weight:700;color:white;background:var(--a);padding:8px 12px;border-radius:11px}
.region6{display:grid;grid-template-columns:minmax(0,1fr) 74px;gap:8px;margin-top:10px}.nativeTip{display:flex;align-items:center;gap:10px;font-size:12px}.nativeTip svg,.nativeTip strong{flex:none;color:var(--a)}.safe6{grid-template-columns:repeat(3,1fr)}.safe6>span{display:grid;place-items:center;color:#c94360;background:#ffeff3;border-radius:16px;font-size:12px;padding:12px 1px}#dash .safe6 b{font-size:11px}#dash .menuRow small:empty{display:none}

#dash .jobGroup{padding:0;background:none;border:0;box-shadow:none;margin:18px 0}
#dash .jobGroup h3{font-size:16px;margin-bottom:10px}.wallet6{display:grid;grid-template-columns:1fr 1fr;gap:10px}.wallet6 b{display:block;color:var(--a);font-size:18px;margin-top:6px}#dash a.follow6{display:grid;place-items:center;color:white}.line span{min-width:0;overflow-wrap:anywhere}
`;