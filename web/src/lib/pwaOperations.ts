import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth-oauth";
import { signToken } from "@/lib/auth";
import { conferirBancoDoAmbiente } from "@/lib/ambientePreview";
import { isProfileRole, ensureUserRoleProfile } from "@/lib/userProfiles";
import { pwaPreview } from "@/lib/pwaScope";
import { HORARIOS } from "../../../dular-mobile/src/screens/empregador/service-flow/agendaDisponivel";
import { POST as incident } from "@/app/api/incidentes/route";
import { POST as feedback } from "@/app/api/feedback/route";
import { PUT as bairros } from "@/app/api/diarista/bairros/route";
import { POST as create } from "@/app/api/servicos/route";
import { POST as accept } from "@/app/api/servicos/[id]/aceitar/route";
import { POST as refuse } from "@/app/api/servicos/[id]/recusar/route";
import { POST as cancel } from "@/app/api/servicos/[id]/cancelar/route";
import { POST as begin } from "@/app/api/servicos/[id]/iniciar/route";
import { POST as finish } from "@/app/api/servicos/[id]/confirmar-finalizacao/route";
import { POST as confirm } from "@/app/api/servicos/[id]/confirmar/route";
import { POST as rate } from "@/app/api/servicos/[id]/avaliar/route";
import { POST as rateClient } from "@/app/api/servicos/[id]/avaliar-empregador/route";
import { POST as propose, PATCH as decide } from "@/app/api/servicos/[id]/reagendar/route";
import { POST as message, GET as messages } from "@/app/api/chat/[roomId]/messages/route";
import { PATCH as readAll } from "@/app/api/notificacoes/ler-todas/route";
import { PATCH as readOne } from "@/app/api/notificacoes/[id]/ler/route";
import { POST as address } from "@/app/api/me/enderecos/route";
import { PATCH as profile } from "@/app/api/me/profile/route";
import { PATCH as montador } from "@/app/api/montador/me/route";
import { PATCH as diarista } from "@/app/api/diarista/me/route";
import { PUT as slots } from "@/app/api/diarista/disponibilidade/route";
import { PUT as prices } from "@/app/api/diarista/precos/route";

const fail=(error:string,status=400)=>Response.json({ok:false,error},{status});
const actions={accept,refuse,cancel,begin,finish,confirm,rate,rateClient,propose,decide};
const empOnly=["create","confirm","rate","decide"];
const proOnly=["accept","refuse","begin","rateClient","propose","availability","offer","rates"];
export async function operate(req:Request){
 if(process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feat/google-play-backend-359")return fail("Ambiente inválido",403);
 conferirBancoDoAmbiente();
 const actor=(await auth())?.user?.id;
 if(!actor)return fail("Entre novamente.",401);
 const user=await prisma.user.findUnique({where:{id:actor},select:{status:true,role:true}});
 if(!user||user.status!=="ATIVO")return fail("Conta indisponível.",403);
 const raw=await req.text();
 if(raw.length>12000)return fail("Pedido muito grande.");
 const {action,id="",data:d={},expectedRole}=JSON.parse(raw);
 if(typeof action!=="string"||typeof id!=="string"||id.length>128||!d||typeof d!=="object"||Array.isArray(d))return fail("Dados inválidos.");
 if(action==="register"&&!user.role&&isProfileRole(d.role)){
  const role=d.role;
  await prisma.$transaction(async tx=>{
   const n=await tx.user.updateMany({where:{id:actor,status:"ATIVO",role:null},data:{role}});
   if(!n.count)throw Error();
   await ensureUserRoleProfile(tx,actor,role);
  });
  return Response.json({ok:true});
 }
 const role=user.role;
 if(expectedRole&&expectedRole!==role)return fail("A conta mudou. Atualize a página.",409);
 if(!isProfileRole(role)||(empOnly.includes(action)&&role!=="EMPREGADOR")||(proOnly.includes(action)&&role==="EMPREGADOR"))return fail("Perfil incompatível.",403);
 return pwaPreview.run(true,async()=>{
  const params={params:Promise.resolve({id})};
  // Chamada interna ao mesmo handler do mobile. Nenhum token sai do servidor.
  const input=(body:unknown,method="POST")=>{
   const headers={Authorization:"Bearer "+signToken({userId:actor,role}),"Content-Type":"application/json"};
   return new Request(req.url,{method,headers,body:method==="GET"?undefined:JSON.stringify(body)});
  }
  let res:Response;
  const slot=()=>{
   if(typeof d.dataISO!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(d.dataISO)||!HORARIOS.includes(d.hora))return false;
   const when=new Date(d.dataISO+"T"+d.hora+":00-04:00");
   return Number.isFinite(+when)&&+when>Date.now()&&when.toISOString().slice(0,10)===d.dataISO;
  };
  const turno=String(d.hora)<"12:00"?"MANHA":"TARDE";
  if(action==="create"){
   if(!slot()||!id||!d.enderecoCompleto?.trim()||!d.cidade?.trim()||!d.bairro?.trim()||!(/^[A-Z]{2}$/.test(d.uf)))return fail("Confira a data, o horário e o endereço.");
   const assembly=d.tipo==="MONTADOR";
   if(assembly&&String(d.observacoes||"").trim().length<20)return fail("Descreva o trabalho em pelo menos 20 caracteres.");
   const available=await prisma.user.findFirst({where:{id,status:"ATIVO",...(assembly?{role:"MONTADOR",montadorPerfil:{is:{ativo:true,verificado:true}}}:{role:"DIARISTA",diaristaProfile:{is:{ativo:true,verificacao:"VERIFICADO"}}})},select:{id:true}});
   if(!available)return fail("Profissional indisponível.",409);
   res=await create(input({tipo:d.tipo,categoria:d.categoria||undefined,dataISO:d.dataISO,turno,hora:d.hora,cidade:d.cidade.trim(),bairro:d.bairro.trim(),uf:d.uf,enderecoCompleto:d.enderecoCompleto.trim(),observacoes:d.observacoes,temPet:!!d.temPet,quartos3Mais:!!d.quartos3Mais,banheiros2Mais:!!d.banheiros2Mais,[assembly?"montadorUserId":"diaristaUserId"]:id}));
  }else if(Object.hasOwn(actions,action)){
   if(!id)return fail("Serviço inválido.");
   if(action==="propose"&&!slot())return fail("Escolha um horário futuro.");
   const payload=action==="propose"?{data:d.dataISO+"T00:00:00.000Z",hora:d.hora,turno}:action==="decide"?{aceitar:d.aceitar}:["refuse","cancel"].includes(action)?{motivo:d.motivo,observacao:d.observacao}:action.startsWith("rate")?{notaGeral:+d.notaGeral,pontualidade:+d.pontualidade,qualidade:+d.qualidade,comunicacao:+d.comunicacao,comentario:d.comentario}:{};
   res=await actions[action as keyof typeof actions](input(payload,action==="decide"?"PATCH":"POST"),params);
  }else if(action==="message"||action==="readChat"){
   const ctx={params:Promise.resolve({roomId:id})};
   res=action==="message"?await message(input({type:"TEXT",content:String(d.content||"").trim()}),ctx):await messages(input({},"GET"),ctx);
  }else if(action==="readAll")res=await readAll(input({},"PATCH"));
  else if(action==="read")res=await readOne(input({},"PATCH"),params);
  else if(action==="incident"&&id&&typeof d.descricao==="string"&&d.descricao.trim().length>=5)res=await incident(input({serviceId:id,categoria:d.categoria,subtipo:d.subtipo,gravidade:d.gravidade,descricao:d.descricao}));
  else if(action==="feedback")res=await feedback(input({tipo:d.tipo,mensagem:d.mensagem,nota:d.nota||undefined,origem:"Perfil",plataforma:"PWA",appVersao:"05"}));
  else if(action==="region"&&role==="DIARISTA")res=await bairros(input({cidade:d.cidade,uf:d.uf,bairros:d.bairros},"PUT"));
  else if(action==="practice"&&role==="DIARISTA")res=await diarista(input({ativo:!!d.ativo,cidade:d.cidade,estado:d.estado,atendeTodaCidade:!!d.toda,valorACombinar:!!d.combinar,anosExperiencia:+d.anos},"PATCH"));
  else if(action==="extras"&&role==="DIARISTA"){
   const fields=["precoBabaHora","precoCozinheiraBase","precoPassadeira","precoLavadeira","precoCuidadora"];
   res=await diarista(input(Object.fromEntries(fields.filter(k=>d[k]!==""&&d[k]!=null).map(k=>[k,+d[k]])),"PATCH"));
  }
  else if(action==="skills"&&role==="MONTADOR")res=await montador(input({especialidades:d.especialidades,bairros:d.bairros,atendeTodaCidade:!!d.toda,valorACombinar:!!d.combinar,precoBase:d.preco===""?null:Math.round(+d.preco*100),raioAtendimentoKm:d.raio?+d.raio:null},"PATCH"));
  else if(action==="address")res=await address(input(d));
  else if(action==="profile")res=await profile(input({nome:d.nome,telefone:d.telefone||undefined,genero:d.genero||undefined,cpf:d.cpf||undefined,dataNascimento:d.dataNascimento||undefined},"PATCH"));
  else if(action==="availability"&&role==="DIARISTA"&&Array.isArray(d.slots))res=await slots(input({slots:d.slots.length?d.slots:[{diaSemana:0,turno:"MANHA",ativo:false}]},"PUT"));
  else if(action==="offer"&&role==="DIARISTA")res=await diarista(input({servicosOferecidos:d.servicosOferecidos},"PATCH"));
  else if(action==="rates"&&role==="DIARISTA")res=await prices(input({bio:d.bio,precoLeve:Math.round(+d.leve*100),precoMedio:Math.round(+d.medio*100),precoPesada:Math.round(+d.pesada*100)},"PUT"));
  else if(action==="work"&&role==="MONTADOR")res=await montador(input({bio:d.bio,cidade:d.cidade,estado:d.estado,anosExperiencia:+d.anos,ativo:d.ativo===true},"PATCH"));
  else return fail("Ação indisponível.");
  const result=await res.json().catch(()=>null);
  if(!res.ok||!result||result.ok===false){
   const reason=Array.isArray(result?.motivos)&&result.motivos.length?"Confira o perfil · "+result.motivos.map((k:string)=>String(k).replaceAll("_"," ")).join(", "):result?.message||result?.error?.message||result?.error;
   return fail(res.status<500&&typeof reason==="string"&&reason.length<=250&&!/prisma|postgres|token|secret|stack/i.test(reason)?reason:"Não foi possível concluir. Atualize a página e confira o status.",res.status>=400?res.status:409);
  }
  if(action==="accept"){
   const saved=await prisma.servico.findFirst({where:{id,OR:[{diaristaId:actor},{montadorId:actor}]},select:{status:true}});
   if(saved?.status!=="ACEITO")return fail("Aceite não confirmado. Confira a agenda.",409);
  }
  return Response.json({ok:true,servicoId:action==="create"?result.servicoId:undefined});
 });
}
