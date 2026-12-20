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

/* PWA-07: official Plus Jakarta Sans, served locally under web/public/pwa-fonts (OFL 1.1). */
@font-face{font-family:"Plus Jakarta Sans";src:url("/pwa-fonts/plus-jakarta-sans.ttf") format("truetype");font-style:normal;font-weight:200 800;font-display:swap}
body{font-family:"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,system-ui,sans-serif}
button,input,textarea,select{font-family:inherit}
/* Shared native presentation tokens, applied to the three profiles only. */
#dash{--a:#7B5CFA;--b:#9B87FF;--soft:#F4F0FF;--accent:#6B46F2;--border:#DED4FF;--bg:#FBFAFF;--muted:#9B94A8;--surface:#fff;--ink:#211D35;--sub:#726E83;line-height:1.45;min-width:0}
#dash.pink{--a:#F7658B;--b:#FF8FB0;--soft:#FFF1F5;--border:#FFD3E0;--bg:#FFFBFD;--accent:#D93D68}
#dash.green{--a:#4FA38F;--b:#7DCBB5;--soft:#EAF7F3;--border:#CBE7DF;--bg:#FBFFFD;--accent:#24594E;--muted:#8EA09B}
#dash.neutral{--a:#6B7280;--b:#9CA3AF;--soft:#F3F4F6;--border:#E3E6EB;--bg:#FBFBFC;--accent:#4B5563}
body:has(#dash.pink){background:#FFFBFD}body:has(#dash.green){background:#FBFFFD}body:has(#dash.neutral){background:#FBFBFC}
main:has(#dash){padding-top:calc(8px + env(safe-area-inset-top));padding-inline:max(clamp(14px,5.8vw,24px),env(safe-area-inset-left)) max(clamp(14px,5.8vw,24px),env(safe-area-inset-right))}
/* main already includes the bottom safe-area; reserve the dock only once. */
#dash{padding-bottom:80px;color:var(--ink);-webkit-text-size-adjust:100%;text-size-adjust:100%}
#dash:has(.dock[hidden]){padding-bottom:0}
#dash h2{font-size:clamp(16px,calc(9px + 2.05vw),19px);font-weight:700;letter-spacing:-.25px}
#dash .mainHead,#dash .topline{min-height:44px;margin:0 0 16px;justify-content:center;position:relative;text-align:center}
#dash .topline{display:grid;grid-template-columns:42px minmax(0,1fr) 42px;gap:8px}
#dash .topline a{height:42px;width:42px;background:white;border:1px solid var(--border);box-shadow:0 3px 12px #4825820c}
#dash .mainHead h1,#dash .topline h2{font-size:clamp(22px,calc(13px + 3.1vw),28px);line-height:1.22;font-weight:700;letter-spacing:-.4px;color:var(--accent);text-align:center;margin:0}
#dash .mainHead>div{width:100%;min-width:0}#dash .mainHead p,#dash .viewIntro,#dash [data-view=avisos]>p{font-size:14px;color:var(--sub);line-height:1.45;text-align:center;margin:6px 0 18px;font-weight:400}
#dash .hello{margin:6px 0 36px;gap:12px;font-size:14px}
#dash .hello>div{min-width:0;flex:1}
#dash .hello strong{font-size:18px;letter-spacing:-.25px;line-height:1.28}
#dash[data-role=MONTADOR] .hello strong{font-size:22px}
#dash .hello .avatar{width:53px;height:53px;border:2px solid var(--a);box-shadow:inset 0 0 0 3px white}
#dash .bell{width:42px;height:42px;background:white;border:1px solid var(--border)}
#dash .banner{border-radius:18px;padding:17px;min-height:126px;box-shadow:0 7px 16px #3424610b}
#dash .banner strong{font-weight:700}
#dash.purple .banner strong{font-size:clamp(17px,calc(11px + 2.3vw),22px)}
#dash.purple [data-view=home] .banner{padding-right:32%}
#dash .banner img{width:min(36%,128px);height:100px;right:8px;bottom:2px}
#dash .banner em{color:#ffadc5}
#dash .heading{margin:24px 0 12px}#dash .heading a{color:var(--accent);font-size:13px;min-width:max-content}
#dash .sos{border-color:#ed5471;background:#fff1f5;border-radius:18px;padding:11px 13px;gap:12px;margin:0 0 12px;color:#ad203f}
#dash .sos i{width:44px;height:44px;border-radius:14px;background:white;color:#e54d64}
#dash .sos i svg{margin:0;width:24px;height:24px}#dash .sos>div{flex:1;color:#726e83}#dash .sos b{color:#ad203f}
#dash [data-view=home] .actions a{min-height:100px;border-radius:18px;padding:12px 2px;gap:8px;color:var(--ink);font-weight:700}
#dash [data-view=home] .actions i{width:clamp(38px,12vw,54px);height:50px;border-radius:17px}
#dash [data-view=home] .actions i svg{width:24px;height:24px}

#dash[data-role=DIARISTA] [data-view=home] .actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#dash[data-role=DIARISTA] [data-view=home] .actions a{min-height:66px;flex-direction:row;justify-content:flex-start;padding:12px;text-align:left;font-size:12px}
#dash[data-role=DIARISTA] [data-view=home] .actions i{height:42px;width:42px;border-radius:14px}
#dash .categories a{padding:12px 13px;gap:12px;min-height:78px;font-size:14px}
#dash .categories span{color:var(--ink);font-size:inherit;line-height:1.3}
#dash .categories i{width:44px;height:44px;border-radius:14px;background:#f4f0ff;color:#7b5cfa}
#dash .categories .category-DIARISTA i{background:#fff1f5;color:#f7658b}
#dash .categories .category-BABA i{background:#f4f0ff;color:#7b5cfa}
#dash .categories .category-COZINHEIRA i{background:#fff0e2;color:#f47a1f}
#dash .categories .category-MONTADOR i{background:#eaf7f3;color:#3d8a78}
#dash .categories .category-CUIDADORA i{background:#eef8ef;color:#499568}
#dash .categories .category-PASSADEIRA i{background:#eaf0ff;color:#5579cb}
#dash .categories .category-LAVADEIRA i{background:#e6f7f8;color:#388a97}
#dash .allCategories a{flex-direction:column;justify-content:center;gap:10px;min-height:144px;text-align:center}
#dash .allCategories i{width:58px;height:58px;border-radius:50%}
#dash .allCategories i svg{width:27px;height:27px}
#dash .allCategories span{font-size:16px;font-weight:700}
#dash .allCategories small{font-size:12px;font-weight:400}
#dash .quickList .menuRow{background:white;border:1px solid #efecf6;border-radius:18px;box-shadow:0 4px 14px #34246108;margin:10px 0;padding:14px}
#dash .quickList .menuRow i{width:46px;height:46px;border-radius:14px}
#dash .quickList+.sos{margin-top:16px}
#dash .pro{padding:15px 13px;grid-template-columns:minmax(0,1fr) auto;gap:10px;min-height:132px}
#dash .providerInfo{align-items:flex-start;gap:9px}
#dash .providerInfo .face{width:50px;height:50px;font-size:16px;margin-top:2px}
#dash .providerInfo b{font-size:15px;color:var(--ink);white-space:normal;overflow-wrap:anywhere}
#dash .providerInfo .badge6{background:#fff1f5;color:#d93d68;padding:3px 8px;border-radius:14px;font-size:11px}
#dash .providerInfo .providerLocation,#dash .providerInfo .providerRating{display:flex;align-items:center;gap:4px;font-size:11px}
#dash .providerInfo .providerLocation svg,#dash .providerInfo .providerRating svg{height:13px;width:13px;flex:none}
#dash .providerInfo .providerRating svg{color:#e5a12b;fill:#e5a12b}
#dash .proSide button{background:transparent;min-height:38px;width:38px}
#dash .proSide b{font-size:14px;color:var(--ink);text-align:right}
#dash .proSide b small{font-size:10px;color:var(--sub);margin:0}
#dash .proSide a{background:linear-gradient(110deg,var(--a),var(--b));border-radius:20px;padding:9px 12px;font-size:12px}
#dash .jobHead{align-items:flex-start;gap:9px}
#dash .jobHead i{width:39px;height:39px;background:var(--soft)}
#dash .jobIdentity{flex:1;min-width:0}#dash .jobIdentity strong{display:block;overflow-wrap:anywhere}
#dash .jobName{display:table;padding:3px 8px;border-radius:10px;background:var(--soft);color:var(--accent);font-size:11px}
#dash .state5{white-space:normal;max-width:40%;text-align:center;line-height:1.2}
#dash .jobTime{color:var(--sub);font-size:12px;flex-wrap:wrap;margin:14px 0 6px}
#dash .jobPlace{display:flex;align-items:center;gap:6px;min-height:18px;font-size:12px}
#dash .jobPlace svg{width:17px;height:17px;color:var(--a);flex:none}
#dash .jobFooter b{color:var(--accent);background:var(--soft);padding:7px 11px;border-radius:14px;font-size:14px}
#dash .jobFooter span{background:linear-gradient(110deg,var(--a),var(--b));color:white;min-height:34px;padding:8px 13px;border-radius:18px;font-size:12px}
#dash .chips5{gap:7px;padding:2px 1px 10px}
#dash .chips5 button{background:var(--soft);border-color:transparent;color:var(--ink);min-height:38px;padding:9px 14px}
#dash .chips5 button[aria-pressed=true]{background:linear-gradient(110deg,var(--a),var(--b));color:white}
#dash [data-filter=state] button::before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:6px;background:#9b94a8}
#dash [data-filter=state] button[data-value=SOLICITADO]::before{background:#e4a23a}
#dash [data-filter=state] button[data-value=ACEITO]::before{background:#37ac82}
#dash [data-filter=state] button[data-value=EM_ANDAMENTO]::before{background:#6995dc}
#dash [data-filter=state] button[data-value=CONCLUIDO]::before{background:#4fa38f}
#dash [data-filter=state] button[data-value=CANCELADO]::before{background:#e54d64}
#dash [data-filter=state] button[aria-pressed=true]::before{background:white}
#dash .who5{background:linear-gradient(120deg,var(--a),var(--b));color:white;padding:18px 16px;min-height:132px;border:0}
#dash .who5>div{min-width:0;flex:1}
#dash .who5 strong{font-size:19px;color:white;overflow-wrap:anywhere}
#dash .who5>div>small{color:white;font-weight:500;text-shadow:0 1px 2px #211d3580}
#dash .who5 .face{border:3px solid white;width:68px;height:68px;background:var(--soft)}
#dash .who5 a.profileVerification{display:inline-flex;align-items:center;gap:5px;margin:6px 0 0;padding:5px 9px;border:1px solid #ffffff88;border-radius:12px;background:#211d354d;color:white;font-size:12px;font-weight:650;min-height:30px;max-width:100%}
#dash .profileVerification svg{width:14px;height:14px;flex:none}
#dash [data-view=perfil] .sect{margin:18px 0 10px}
#dash [data-view=perfil] .menuRow{min-height:66px;padding:10px 0}
#dash [data-view=perfil] .menuRow>span{flex:1;min-width:0;color:var(--ink);font-size:14px}
#dash [data-view=perfil] .menuRow>span>small{font-size:12px;color:var(--sub)}
#dash [data-view=perfil] .menuRow>em{flex:none}
#dash .profileLocation{display:flex!important;align-items:center;gap:4px}
#dash .profileLocation svg{width:14px;height:14px}
#dash .accountHead{display:grid;justify-items:center;gap:6px;margin:8px auto 20px}
#dash .accountHead .face{width:82px;height:82px;font-size:25px;margin-bottom:4px}
#dash .accountHead strong{font-size:18px}
#dash .accountFields .line{justify-content:flex-start;gap:12px;min-height:68px;border-color:#efecf6}
#dash .accountFields .line:last-child{border:0}
#dash .accountFields .line b{font-size:14px;overflow-wrap:anywhere}
#dash .accountFields .line small{font-size:12px}
#dash .accountFields .line>div{min-width:0}
#dash .addressPair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
#dash .addressPair.cityPair{grid-template-columns:minmax(0,3fr) minmax(0,1fr)}
#dash [data-view=avisos] [data-tabs=news]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:white;border:1px solid #efecf6;border-radius:16px;padding:5px;gap:4px}
#dash [data-view=avisos] [data-tabs=news] button{min-width:0;background:white;font-size:12px;border-radius:12px;color:var(--sub);padding:8px 3px}
#dash [data-view=avisos] [data-tabs=news] button[aria-pressed=true]{background:var(--soft);color:var(--accent)}
#dash [data-view=avisos] .operation[data-op=readAll] .primary,#dash .newsReadAll{display:flex;align-items:center;justify-content:flex-end;gap:6px;background:transparent;box-shadow:none;color:var(--accent);font-size:13px;margin:8px 0;padding:8px 0;min-height:38px}
#dash .newsReadAll{color:var(--sub)}
#dash .newsEmpty{display:grid;justify-items:center;gap:8px;padding:32px 20px;background:var(--soft);color:var(--ink);border:0;border-radius:20px}
#dash .newsEmpty i{width:68px;height:68px;background:white;margin-bottom:4px}
#dash .newsEmpty i svg{width:30px;height:30px}#dash .newsEmpty strong{font-size:18px}
#dash .newsEmpty small{font-size:14px;text-align:center}
#dash .notificationCard summary{display:flex;align-items:center;gap:10px}
#dash .notificationCard summary i{width:42px;height:42px;flex:none}
#dash .notificationCard summary>div{flex:1;min-width:0}
#dash .notificationCard summary b{font-size:15px;color:var(--ink)}
#dash .notificationCard p{margin:10px 0 0 52px;font-size:13px;color:var(--sub);white-space:pre-line}
#dash .newsDot{width:8px;height:8px;background:var(--a);border-radius:50%;flex:none}
#dash .earningsHero{position:relative;min-height:144px;padding:18px 100px 18px 18px;text-align:left}
#dash .earningsHero>span{font-size:12px;color:#ffffffdd;font-weight:700}
#dash .earningsHero strong{color:white;font-size:30px;font-weight:700;line-height:1.2;margin-top:6px}
#dash .earningsHero i{position:absolute;right:18px;top:38px;width:68px;height:68px;border-radius:24px;background:#ffffff33;border:1px solid #ffffff66;color:white}
#dash .earningsHero i svg{width:32px;height:32px}
#dash .safe6{display:grid;gap:10px}
#dash .safe6>a,#dash .safe6>span{min-height:96px;justify-content:center;align-items:center;font-size:12px;border:1px solid var(--border);padding:10px 4px}
#dash .safe6>a b{font-size:11px;color:var(--sub)}
#dash .safe6>span{background:#ffe6ec;color:#ad203f;border:1px solid #f8bbc9}
#dash .safe6>span b{color:#ad203f}
#dash .msgTabs{display:grid;grid-template-columns:1fr 1fr;background:white;border:1px solid #efecf6;padding:5px;border-radius:16px;gap:4px}
#dash .msgTabs button{background:white;border:0;border-radius:12px}
#dash .msgTabs button[aria-pressed=true]{background:var(--soft);color:var(--accent)}
#dash .msgEmpty{border:1px solid #efecf6;border-radius:20px;background:var(--soft);padding:38px 14px}
#dash .msgEmpty svg{padding:12px;background:white;border-radius:50%;width:68px;height:68px}
#dash .dock{display:flex;align-items:flex-start;bottom:calc(8px + env(safe-area-inset-bottom));left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));transform:none;width:auto;max-width:446px;margin:0 auto;padding:7px 5px 9px;border-radius:25px;background:white;border:1px solid #eeeaf4;box-shadow:0 6px 22px #34246114}
/* The nested actions row must fill the dock, not shrink to its text. */
#dash .dock>.actions{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));width:100%;min-width:0;flex:1;gap:0;align-items:start}
#dash .dock a{display:flex;flex-direction:column;align-items:center;width:100%;min-width:0;padding:0;font-size:clamp(9px,2.55vw,11px);min-height:57px;justify-content:flex-start;gap:4px;color:var(--muted);line-height:1.25;white-space:nowrap;overflow-wrap:normal}
#dash .dock i{width:44px;height:36px;border-radius:14px}
#dash .dock .current{color:var(--a);font-weight:700}
#dash .dock .current i{background:var(--soft);color:var(--a)}
#dash .dock a:nth-child(3){color:var(--a)}
#dash .dock a:nth-child(3) i{width:48px;height:48px;margin-top:0;background:linear-gradient(120deg,var(--a),var(--b));color:var(--a);border-radius:50%;position:relative;box-shadow:0 4px 10px #34246118}
#dash .dock a:nth-child(3) i::before{content:"";position:absolute;inset:5px;border-radius:50%;background:white}
#dash .dock a:nth-child(3) i svg{position:relative;width:24px;height:24px;stroke-width:2.4}
#dash .operation .primary,#dash .person .primary{background:linear-gradient(110deg,var(--a),var(--b));min-height:50px;font-size:16px}
#dash .operation label{font-size:14px;color:var(--ink)}
#dash .operation input:not([type=checkbox]),#dash .operation select,#dash .operation textarea{font-size:16px;min-height:49px;border-radius:13px}
#dash button:focus-visible,#dash a:focus-visible,#dash summary:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
@supports (-webkit-touch-callout:none){#dash .dock{background:rgba(255,255,255,.91);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}}
@media(max-width:360px){main:has(#dash){padding-inline:max(14px,env(safe-area-inset-left)) max(14px,env(safe-area-inset-right))}#dash .categories a{padding:9px;gap:7px}#dash .categories i{width:38px;height:38px}#dash .pro{gap:8px;padding:12px 9px}#dash .providerInfo .face{width:42px;height:42px}#dash .proSide a{padding:8px}#dash .dock{left:max(8px,env(safe-area-inset-left));right:max(8px,env(safe-area-inset-right));padding:6px 2px 8px}#dash .heading a{font-size:12px}#dash .jobHead{gap:6px}#dash .jobFooter span{padding:8px}}

#dash .receiptTop{display:flex;align-items:center;gap:10px;justify-content:space-between;margin:8px 0 13px}
#dash .receiptTop small,#dash .receiptCard h3{text-transform:uppercase;font-weight:700;font-size:11px;color:var(--sub);letter-spacing:.2px}
#dash .receiptTop strong{font-size:16px;color:var(--ink)}
#dash .receiptCard{padding:14px;border-radius:17px;margin:10px 0}
#dash .receiptCard h3{margin:0 0 7px}
#dash .receiptRow{display:flex;gap:10px;justify-content:space-between;padding:8px 0;align-items:baseline;border-bottom:1px solid #efecf6}
#dash .receiptRow:last-child{border:0;padding-bottom:0}
#dash .receiptRow span{color:var(--sub);font-size:13px;font-weight:500}
#dash .receiptRow b{color:var(--ink);font-size:13px;text-align:right;min-width:0}
#dash .receiptPlace{display:flex;align-items:center;font-weight:600;gap:7px}
#dash .receiptPlace svg{width:16px;height:16px;color:var(--a);flex:none}
#dash .receiptAmount{font-size:21px;color:var(--accent)}
#dash .receiptHint{font-size:11px;text-align:center;color:var(--sub)}
#dash .verifyHero{text-align:center;padding:22px 8px 12px;display:grid;justify-items:center;gap:10px}
#dash .verifyHero i{width:100px;height:100px;background:var(--soft)}
#dash .verifyHero svg{width:48px;height:48px}
#dash .verifyHero h3{margin:4px 0 0;font-size:21px}
#dash .verifyHero p{margin:0;font-size:14px;color:var(--sub)}
#dash .verifyDoc .state5{float:right;max-width:60%;margin:0}
#dash .verifyDoc p{clear:both;margin:8px 0 0}
#dash .regionHeadline{display:flex;gap:10px;align-items:flex-start;margin-bottom:12px}
#dash .regionHeadline i{width:40px;height:40px}
#dash .regionHeadline>div{flex:1;min-width:0}
#dash .regionCard .primary{background:linear-gradient(110deg,var(--a),var(--b));border-radius:21px;min-height:44px}
#dash .feedbackIntro{text-align:left}
#dash .feedbackForm{border:0;background:transparent;box-shadow:none;padding:0}
#dash .feedbackForm textarea{min-height:142px}
#dash .feedbackForm .primary{margin-top:12px}
`;
