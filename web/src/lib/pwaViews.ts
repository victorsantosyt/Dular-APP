import { HORARIOS } from "../../../dular-mobile/src/screens/empregador/service-flow/agendaDisponivel";
const safe=(v:unknown)=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const tag=(s:string)=>safe(s.toLowerCase().replaceAll("_"," ").replace(/^./,c=>c.toUpperCase()));
const money=(v:number)=>v>0?(v/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"}):"A combinar";
const field=(name:string,label:string,value:unknown="",attrs="required")=>`<label>${label}<input name="${name}" value="${safe(value)}" ${attrs}></label>`;
const check=(name:string,label:string,value="1",checked=false)=>`<label class="check"><input type="checkbox" name="${name}" value="${safe(value)}" ${checked?"checked":""}>${safe(label)}</label>`;
const area=(name:string,label:string,max=500,value="")=>`<label>${label}<textarea name="${name}" maxlength="${max}" rows="3">${safe(value)}</textarea></label>`;
const button=(s:string)=>'<button class="primary">'+s+'</button>';
const choose=(name:string,label:string,items:string[][],initial="")=>`<label>${label}<select name="${name}" ${name==="genero"?"":"required"}>${items.map(([k,v])=>`<option value="${safe(k)}" ${initial===k?"selected":""}>${safe(v)}</option>`).join("")}</select></label>`;
export const task=(a:string,id:string,label:string,fields="")=>`<form class="operation" data-op="${a}" data-id="${safe(id)}">${fields}<p role="status" class="result"></p>${button(label)}</form>`;
const when=(today:string)=>field("dataISO","Data do serviço","","type=date required min="+today)+choose("hora","Horários disponíveis · Mato Grosso",HORARIOS.map(h=>[h,h]));
const days=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
type Slot={diaSemana:number;turno:string;ativo:boolean};
type Address={tipo:string;rua:string;numero:string;complemento:string|null;bairro:string;cidade:string;uf:string;cep:string;pontoReferencia:string|null};
type Person={userId:string;user:{nome:string};tags:string[];score:number;totalServicos:number;bio:string|null;cidade:string|null;estado:string|null;anosExperiencia:number|null;valorACombinar:boolean;agenda?:Slot[];especialidades?:string[];precoBase?:unknown;precoLeve?:number;precoMedio?:number;precoPesada?:number;precoBabaHora?:unknown;precoCozinheiraBase?:unknown;precoCuidadora?:unknown;precoCuidadoraHora?:unknown;precoLavadeira?:unknown;precoPassadeira?:unknown;areas:string[]};
const catalog:Record<string,string[][]>={
 DIARISTA:[["FAXINA_LEVE","Faxina leve"],["FAXINA_PESADA","Faxina pesada"],["FAXINA_COMPLETA","Faxina completa"]],
 BABA:[["BABA_DIURNA","Babá diurna"],["BABA_NOTURNA","Babá noturna"],["BABA_INTEGRAL","Babá integral"]],
 COZINHEIRA:[["COZINHEIRA_DIARIA","Cozinheira • diária"],["COZINHEIRA_EVENTO","Cozinheira • evento"]],
 PASSADEIRA:[["PASSA_ROUPA_BASICO","Passadoria básica"],["PASSA_ROUPA_COMPLETO","Passadoria completa"]],
 MONTADOR:[["MONTADOR_MONTAGEM","Montagem"],["MONTADOR_REPAROS","Reparos"],["MONTADOR_ELETRICA","Elétrica"],["MONTADOR_HIDRAULICA","Hidráulica"],["MONTADOR_PINTURA","Pintura"],["MONTADOR_CARPINTARIA","Carpintaria"]],
 CUIDADORA:[["","Cuidadora"]],LAVADEIRA:[["","Lavadeira"]]
};
export function person(d:Person){
 const slots=(d.agenda||[]).filter(s=>s.ativo).map(s=>s.diaSemana+"-"+s.turno);
 const fees:Record<string,number>={DIARISTA:d.precoLeve||0,FAXINA_PESADA:d.precoPesada||d.precoLeve||0,FAXINA_COMPLETA:d.precoMedio||d.precoPesada||d.precoLeve||0,MONTADOR:Number(d.precoBase),BABA:Number(d.precoBabaHora)*100,COZINHEIRA:Number(d.precoCozinheiraBase)*100,CUIDADORA:Number(d.precoCuidadora??d.precoCuidadoraHora)*100,PASSADEIRA:Number(d.precoPassadeira)*100,LAVADEIRA:Number(d.precoLavadeira)*100};
 const offers=d.tags.filter(k=>Object.hasOwn(catalog,k)).flatMap(k=>catalog[k].map(([category,label])=>({key:k,tipo:k==="DIARISTA"?"FAXINA":k==="PASSADEIRA"?"PASSA_ROUPA":k,category,label,price:money(d.valorACombinar?0:fees[category]||fees[k])})));
 return `<div class="tile person" data-person="${safe(d.userId)}" data-areas="${safe(JSON.stringify(d.areas))}" data-slots="${safe(slots.join(","))}" data-offers="${safe(JSON.stringify(offers))}" data-city="${safe(d.cidade)}" data-uf="${safe(d.estado)}">
 <div class="avatar">${safe(d.user.nome.slice(0,2).toUpperCase())}</div><h2>${safe(d.user.nome)}</h2>✓ Perfil verificado · ★ ${d.score.toFixed(1)}
 <p>${safe(d.cidade)} ${safe(d.estado)} · ${d.totalServicos} serviços${d.anosExperiencia?" · "+d.anosExperiencia+" anos de experiência":""}</p>
 <p>${safe(d.bio)}</p><b>Serviços e valores</b>${offers.map(o=>'<div class="line">'+safe(o.label)+'<b>'+o.price+'</b></div>').join("")}
 ${d.especialidades?.length?'<p>'+d.especialidades.map(tag).join(" · ")+'</p>':""}
 ${d.areas.length?'<p>Atendimento em '+safe(d.areas.join(", "))+'</p>':""}
 <p>${slots.length?slots.map(s=>days[+s[0]]+(s.endsWith("MANHA")?" manhã":" tarde")).join(" · "):"Horário sujeito a aceite"}</p>
 <button type="button" class="primary" data-hire>Contratar</button></div>`;
}
export function booking(today:string,addresses:Address[]){
 const titles=["Escolha o serviço","Escolha a intensidade","Escolher data","Endereço do serviço","Observações","Confirmar solicitação"];
 const steps=[
  '<div id="types"></div>','<div id="options"></div>',
  when(today)+'<p id="slotInfo"></p>',
  (addresses.length?'<label>Usar endereço salvo<select id="savedPlace"><option value="">Preencher manualmente</option>'+addresses.map(a=>'<option value="'+safe(JSON.stringify(a))+'">'+tag(a.tipo)+' · '+safe(a.rua)+'</option>').join("")+'</select></label>':"")+
  field("cidade","Cidade")+field("uf","UF","","required maxlength=2 pattern=[A-Za-z]{2}")+'<div id="districtBox">'+field("bairro","Bairro")+'</div>'+field("rua","Rua")+field("numero","Número")+field("complemento","Complemento","","maxlength=120")+field("pontoReferencia","Ponto de referência","","maxlength=180"),
  '<div id="house">'+check("temPet","Há animais de estimação")+check("quartos3Mais","3 ou mais quartos")+check("banheiros2Mais","2 ou mais banheiros")+'</div>'+area("observacoes","Detalhes para o profissional",1000),
  '<div id="review" class="tile"></div><p>Solicitação de homologação. Nenhuma cobrança será realizada.</p>'
 ];
 return `<form class="operation" data-op="create" id="book" novalidate><small id="progress"></small><h2 id="providerName"></h2>${steps.map((body,i)=>'<fieldset hidden><legend>'+titles[i]+'</legend>'+body+'</fieldset>').join("")}
 <p role="status" class="result"></p>${button("Continuar")}<button type="button" id="prev">Voltar</button></form>`;
}
type Job={id:string;status:string;reagendamentoData:Date|null;reagendamentoTurno:string|null;reagendamentoHora:string|null;observacoes:string|null;enderecoCompleto:string|null;avaliacao:{id:string}|null;avaliacaoEmpregador:{id:string}|null;eventos:{actorId:string}[]};
export function controls(r:Job,emp:boolean,uid:string,today:string){
 const s=r.status,id=r.id,act=(k:string,l:string,f="")=>task(k,id,l,f);
 const reason=choose("motivo","Motivo",[["indisponibilidade","Indisponibilidade"],["endereco_incompativel","Endereço incompatível"],["outro","Outro"]])+area("observacao","Observação");
 let out='<p>Protocolo · '+safe(id)+'</p>';
 if(emp||!["SOLICITADO","RECUSADO","CANCELADO"].includes(s))out+='<p>'+safe(r.enderecoCompleto)+'</p>';
 if(r.observacoes)out+='<p>'+safe(r.observacoes)+'</p>';
 if(["SOLICITADO","ACEITO"].includes(s)){
  if(r.reagendamentoData){
   out+='<div class="tip">Nova data proposta · '+r.reagendamentoData.toLocaleDateString("pt-BR",{timeZone:"UTC"})+' '+safe(r.reagendamentoHora||r.reagendamentoTurno)+'</div>';
   if(emp)out+=act("decide","Aceitar nova data",'<input type=hidden name=aceitar value=sim>')+act("decide","Manter data anterior",'<input type=hidden name=aceitar value=nao>');
  }else if(!emp)out+='<details><summary>Propor nova data</summary>'+act("propose","Enviar proposta",when(today))+'</details>';
  if(!emp&&s==="SOLICITADO")out+=act("accept","Aceitar solicitação")+'<details><summary>Recusar</summary>'+act("refuse","Confirmar recusa",reason)+'</details>';
  if(!emp&&s==="ACEITO")out+=act("begin","Iniciar serviço");
 }
 if(["EM_ANDAMENTO","AGUARDANDO_FINALIZACAO"].includes(s))out+=r.eventos.some(e=>e.actorId===uid)?'<p>Aguardando confirmação da outra parte.</p>':act("finish","Confirmar finalização");
 if(emp&&s==="CONCLUIDO")out+=act("confirm","Confirmar serviço concluído");
 if((emp&&s==="CONFIRMADO"&&!r.avaliacao)||(!emp&&["CONFIRMADO","FINALIZADO"].includes(s)&&!r.avaliacaoEmpregador)){
  out+='<details><summary>Avaliar '+(emp?"profissional":"empregador")+'</summary>'+act(emp?"rate":"rateClient","Enviar avaliação",["notaGeral","pontualidade","qualidade","comunicacao"].map((k,i)=>choose(k,["Nota geral","Pontualidade","Qualidade","Comunicação"][i],[["","Escolha uma nota"],...[5,4,3,2,1].map(n=>[String(n),"★".repeat(n)])])).join("")+area("comentario","Comentário"))+'</details>';
 }
 if(["SOLICITADO","ACEITO","EM_ANDAMENTO","AGUARDANDO_FINALIZACAO"].includes(s))out+='<details><summary>Cancelar serviço</summary>'+act("cancel","Confirmar cancelamento",reason)+'</details>';
 if(!["SOLICITADO","RECUSADO","CANCELADO"].includes(s))out+='<a class="tip" href="#chat-'+safe(id)+'">Abrir conversa ›</a>';
 return out;
}
export function settings(addresses:Address[],me:{nome:string;genero:string|null;diaristaProfile:{bio:string|null;agenda:Slot[];precoLeve:number;precoMedio:number;precoPesada:number;servicosOferecidos:string[]}|null;montadorPerfil:{bio:string|null;ativo:boolean;cidade:string|null;estado:string|null;anosExperiencia:number|null}|null},role:string){
 const fold=(name:string,body:string)=>'<details class="tile"><summary>'+name+'</summary>'+body+'</details>';
 let out=fold("Editar perfil",task("profile","","Salvar perfil",field("nome","Nome",me.nome)+choose("genero","Tema do perfil",[["","Manter atual"],["FEMININO","Feminino"],["MASCULINO","Masculino"]],me.genero||"")+field("telefone","Novo telefone","","inputmode=tel maxlength=15")+field("cpf","CPF de teste","","inputmode=numeric maxlength=14")+field("dataNascimento","Data de nascimento","","type=date")));
 for(const tipo of ["RESIDENCIAL","EMPRESARIAL"]){
 const a=addresses.find(x=>x.tipo===tipo);
 out+=fold("Endereço "+tipo.toLowerCase(),task("address","","Salvar endereço",'<input type=hidden name=tipo value="'+tipo+'">'+field("cep","CEP",a?.cep)+field("cidade","Cidade",a?.cidade)+field("uf","UF",a?.uf)+field("bairro","Bairro",a?.bairro)+field("rua","Rua",a?.rua)+field("numero","Número",a?.numero)+field("complemento","Complemento",a?.complemento,"")+field("pontoReferencia","Referência",a?.pontoReferencia,"")));
 }
 const d=me.diaristaProfile,m=me.montadorPerfil;
 if(role==="DIARISTA"&&d){
 out+=fold("Minha disponibilidade",task("availability","","Salvar agenda","<p>Sem turnos selecionados, todos os horários ficam sujeitos a aceite. Para pausar pedidos, desative a disponibilidade em Atendimento.</p>"+days.map((day,i)=>'<div class="line"><b>'+day+'</b>'+["MANHA","TARDE"].map(t=>check("slots",t==="MANHA"?"Manhã":"Tarde",i+"-"+t,d.agenda.some(s=>s.ativo&&s.diaSemana===i&&s.turno===t))).join("")+'</div>').join("")));
 out+=fold("Serviços oferecidos",task("offer","","Salvar serviços",Object.keys(catalog).filter(k=>k!=="MONTADOR").map(k=>check("servicosOferecidos",tag(k),k,d.servicosOferecidos.includes(k))).join("")));
 const price=(k:string,title:string,cents:number)=>field(k,title,cents/100,"type=number min=10 step=0.01 required");
 out+=fold("Valores de faxina",task("rates","","Salvar valores",price("leve","Leve · R$",d.precoLeve)+price("medio","Completa · R$",d.precoMedio)+price("pesada","Pesada · R$",d.precoPesada)+area("bio","Apresentação",300,d.bio||"")));
 }
 if(role==="MONTADOR"&&m)out+=fold("Atendimento",task("work","","Salvar alterações",check("ativo","Disponível para serviços","1",m.ativo)+area("bio","Apresentação",800,m.bio||"")+field("cidade","Cidade",m.cidade)+field("estado","UF",m.estado)+field("anos","Anos de experiência",m.anosExperiencia||0,"type=number min=0 max=80 required")));
 return out;
}

type Practice={cidade:string|null;estado:string|null;anosExperiencia:number|null;ativo:boolean;atendeTodaCidade:boolean;valorACombinar:boolean};
type Domestic=Practice&{bairros:{bairro:{nome:string}}[];precoBabaHora:unknown;precoCozinheiraBase:unknown;precoPassadeira:unknown;precoLavadeira:unknown;precoCuidadora:unknown};
type Assembly=Practice&{bairros:string[];especialidades:string[];raioAtendimentoKm:number|null;precoBase:unknown};
export function practice(d:Domestic|null,m:Assembly|null){
 const fold=(name:string,body:string)=>'<details class="tile"><summary>'+name+'</summary>'+body+'</details>';
 const common=(p:Practice)=>check("toda","Atendo toda a cidade","1",p.atendeTodaCidade)+check("combinar","Valor a combinar","1",p.valorACombinar);
 const list=(a:string[])=>field("bairros","Bairros separados por vírgula",a.join(", "),"maxlength=1200");
 if(m)return fold("Especialidades e preços",task("skills","","Salvar especialidades",catalog.MONTADOR.map(([k,l])=>{const v=k.slice(9).toLowerCase();return check("especialidades",l,v,m.especialidades.includes(v))}).join("")+common(m)+list(m.bairros)+field("raio","Raio de atendimento em km",m.raioAtendimentoKm,"type=number min=1 max=200")+field("preco","Valor base em R$",m.precoBase==null?"":Number(m.precoBase)/100,"type=number min=0 step=0.01")));
 if(!d)return "";
 const city=field("cidade","Cidade",d.cidade);
 const amt=(k:string,l:string,v:unknown)=>field(k,l+" · R$",v,"type=number min=0 step=0.01");
 return fold("Atendimento",task("practice","","Salvar atendimento",check("ativo","Disponível para serviços","1",d.ativo)+city+field("estado","UF",d.estado)+field("anos","Anos de experiência",d.anosExperiencia||0,"type=number min=0 max=80 required")+common(d)))+
 fold("Bairros atendidos",task("region","","Salvar bairros",city+field("uf","UF",d.estado)+list(d.bairros.map(x=>x.bairro.nome))))+
 fold("Valores por serviço",task("extras","","Salvar preços",amt("precoBabaHora","Babá por hora",d.precoBabaHora)+amt("precoCozinheiraBase","Cozinheira",d.precoCozinheiraBase)+amt("precoPassadeira","Passadeira",d.precoPassadeira)+amt("precoLavadeira","Lavadeira",d.precoLavadeira)+amt("precoCuidadora","Cuidadora",d.precoCuidadora)));
}
export const opinion=()=>task("feedback","","Enviar feedback",choose("tipo","Assunto",[["SUGESTAO","Sugestão"],["PROBLEMA","Problema"],["ELOGIO","Elogio"],["OUTRO","Outro"]])+field("nota","Nota de 1 a 5 (opcional)","","type=number min=1 max=5")+area("mensagem","Como podemos melhorar?",1000));
