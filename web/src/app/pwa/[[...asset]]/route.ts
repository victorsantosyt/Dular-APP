import cat0 from "../../../../../dular-mobile/assets/images/empregador_buscar/buscar_card_diarista_logo.png";
import cat1 from "../../../../../dular-mobile/assets/images/empregador_buscar/buscar_card_baba_logo.png";
import cat2 from "../../../../../dular-mobile/assets/images/empregador_buscar/buscar_card_cozinheira_logo.png";
import cat3 from "../../../../../dular-mobile/assets/images/empregador_buscar/buscar_card_montador_logo.png";
import cat4 from "../../../../../dular-mobile/assets/images/empregador_buscar/buscar_card_cuidadora_logo.png";
import cat5 from "../../../../../dular-mobile/assets/images/empregador_buscar/buscar_card_passadeira_logo.png";
import cat6 from "../../../../../dular-mobile/assets/images/empregador_buscar/buscar_card_lavadeira_logo.png";
import { SAFE_SCORE_GUIDE, faixaDoScore } from "../../../../../shared/safescore/guia";
import {legalTermos,legalPrivacidade,opinion,practice,task,person,booking,controls,settings} from "@/lib/pwaViews";
import {flowJS,flowCSS} from "@/lib/pwaClient";
import appIcon from "../../../../../dular-mobile/assets/icon.png";
import heroArt from "../../../../../dular-mobile/assets/images/home_empregador/home_empregador_logo_card.png";
import img0 from "../../../../../dular-mobile/assets/adaptive-icon.png";
import img1 from "../../../../../dular-mobile/assets/onboarding/onboardinh_welcome_logo.png";
import img2 from "../../../../../dular-mobile/assets/onboarding/onboarding-welcome-hero.png";
import img3 from "../../../../../dular-mobile/assets/onboarding/onboarding-benefits-phone.png";
import img4 from "../../../../../dular-mobile/assets/onboarding/onboarding-security-shield.png";
import img5 from "../../../../../dular-mobile/assets/onboarding/onboarding-start-hero.png";
import img6 from "../../../../../dular-mobile/assets/images/roles/role_cliente_card.png";
import img7 from "../../../../../dular-mobile/assets/images/roles/role_diarista_card.png";
import img8 from "../../../../../dular-mobile/assets/images/roles/role_montador_card.png";
import img9 from "../../../../../dular-mobile/assets/images/auth/login_logo_central.png";
import { conferirBancoDoAmbiente } from "@/lib/ambientePreview";

export const dynamic = "force-dynamic";
const host = "dular-git-feat-google-play-backend-359-victorsantosyts-projects.vercel.app";
const origin = "https://" + host;
const icon = appIcon.src;
const start = "/pwa/inicio";
const manifest = {
  id: "/pwa/inicio", name: "Dular", short_name: "Dular",
  start_url: start+"?v=060", scope: "/pwa/", display: "standalone", lang: "pt-BR",
  background_color: "#f5f5ff", theme_color: "#f5f5ff",
  icons: [{ src: icon, type: "image/png", sizes: appIcon.width+"x"+appIcon.height }],
};

// A tela offline é estática. Nunca armazenar cookies, HTML autenticado ou respostas de API.
const worker = `
self.addEventListener("install",e=>e.waitUntil(self.skipWaiting()));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",event=>{
 const r=event.request,u=new URL(r.url);
 if(r.mode!=="navigate"||u.origin!==self.location.origin||u.pathname!=="/pwa/inicio")return;
 event.respondWith(fetch(r,{cache:"no-store"}).catch(()=>new Response(
 '<!doctype html><html lang="pt-BR"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dular</title><body style="font:18px system-ui;margin:15vh 9%;color:#272256;background:#f5f5ff"><h1>Sem conexão</h1><p>Conecte-se à internet para consultar seus serviços.</p><a href="/pwa/inicio">Tentar novamente</a></body></html>',
 {headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}})));
});`;

const client = `
const dash=document.querySelector("#dash");
if(dash){
 const find=dash.querySelector("#find"),category=dash.querySelector("#category");
 const normalize=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 function filterPros(){
  if(!find)return;
  let count=0,saved=0;
  dash.querySelectorAll('[data-view="buscar"] .pro').forEach(card=>{
   card.hidden=(!!category.value&&!card.dataset.tags.split(' ').includes(category.value))||!normalize(card.dataset.city).includes(normalize(find.value.trim()))||!normalize(card.dataset.state).includes(normalize(document.getElementById("searchUF").value.trim()))||(!!card.dataset.areas&&!normalize(card.dataset.areas).includes(normalize(document.getElementById("district6").value.trim())));
   if(!card.hidden)count++;
  });
  dash.querySelectorAll('#saved .pro').forEach(card=>{
   card.hidden=card.querySelector('button').getAttribute('aria-pressed')!=="true";
   if(!card.hidden)saved++;
  });
  dash.querySelector('#none').hidden=count>0;
  dash.querySelector('#nofav').hidden=saved>0;
 }
 function go(){
  const [route,tag]=location.hash.slice(1).split("-");
  const panels=[...dash.querySelectorAll('[data-view]')];
  const name=panels.some(p=>p.dataset.view===route)?route:"home";
  panels.forEach(p=>p.hidden=p.dataset.view!==name);
  dash.querySelector(".dock").hidden=![...dash.querySelectorAll(".dock a")].some(a=>a.hash==="#"+name);
  dash.querySelectorAll(".dock a").forEach(a=>a.classList.toggle("current",a.hash==="#"+name));
  if(find&&name==="buscar"){category.value=tag||""}
  filterPros();window.scrollTo(0,0);
 }
 window.addEventListener("hashchange",go);go();
 if(find){document.getElementById("apply6").onclick=filterPros;find.oninput=filterPros;category.onchange=filterPros}
 dash.querySelectorAll('[data-fav]').forEach(btn=>btn.onclick=async()=>{
  const save=btn.getAttribute("aria-pressed")!=="true",target=btn.dataset.fav;
  const set=[...dash.querySelectorAll("[data-fav]")].filter(x=>x.dataset.fav===target);
  set.forEach(x=>x.disabled=true);
  try{
   const r=await fetch("/pwa/inicio",{method:"POST",credentials:"same-origin",redirect:"error",headers:{"Content-Type":"application/json","X-Dular-Action":"favorite"},body:JSON.stringify({target,save})});
   if(r.status!==204)throw Error();
   set.forEach(x=>x.setAttribute("aria-pressed",String(save)));filterPros();
  }catch{const notice=dash.querySelector("#dashStatus");notice.textContent="Não foi possível atualizar o favorito.";setTimeout(()=>notice.textContent="",3500)}
  finally{set.forEach(x=>x.disabled=false)}
 });
}

const splash=document.querySelector('#splash');
if(splash){
 const close=()=>{splash.style.opacity='0';setTimeout(()=>splash.remove(),250)};
 setTimeout(close,matchMedia('(prefers-reduced-motion:reduce)').matches?100:1450);
}
let selected='';
const stages=[...document.querySelectorAll('.stage')];
if(stages.length){
 const key='dular.preview.pwa02.seen';
 let seen=false;
 try{seen=localStorage.getItem(key)==='1'}catch{}
 const show=n=>{
  if(n===5&&!selected)n=4;
  stages.forEach((el,i)=>el.hidden=i!==n);
  if(n===4){try{localStorage.setItem(key,'1')}catch{}}
  document.querySelector('#notice').textContent='';
  window.scrollTo(0,0);
 };
 document.querySelectorAll('[data-to]').forEach(btn=>btn.onclick=()=>show(Number(btn.dataset.to)));
 document.querySelectorAll('[data-profile]').forEach(btn=>btn.onclick=()=>{
  selected=btn.dataset.profile;
  document.querySelector('#chosen').textContent={EMPREGADOR:'Empregador',DIARISTA:'Profissional',MONTADOR:'Montador'}[selected];
  show(5);
 });
 show(seen?4:0);
}

if("serviceWorker" in navigator)navigator.serviceWorker.register("/pwa/sw.js",{scope:"/pwa/",updateViaCache:"none"}).catch(()=>{});
if(navigator.standalone||matchMedia("(display-mode: standalone)").matches)document.querySelector("#installGuide")?.setAttribute("hidden","");
addEventListener("pageshow",e=>{if(e.persisted)location.reload()});
const msg=document.querySelector("#notice");
document.querySelectorAll("[data-action]").forEach(btn=>btn.onclick=async()=>{
 btn.disabled=true;
 const login=btn.dataset.action==="login";
 msg.textContent=login?"Abrindo o Google…":"Encerrando sessão…";
 try{
  const get=async path=>{
   const res=await fetch(path,{credentials:"same-origin",cache:"no-store",redirect:"error"});
   if(!res.ok)throw Error();
   return res.json();
  };
  if(login){
   const p=(await get("/api/auth/providers")).google;
   if(!p||new URL(p.callbackUrl).origin!==location.origin||new URL(p.signinUrl).origin!==location.origin)throw Error();
  }
  const {csrfToken}=await get("/api/auth/csrf");
  if(!csrfToken)throw Error();
  const res=await fetch(login?"/api/auth/signin/google?prompt=select_account":"/api/auth/signout",{
    method:"POST",redirect:"error",credentials:"same-origin",headers:{"X-Auth-Return-Redirect":"1"},
    body:new URLSearchParams({csrfToken,callbackUrl:location.origin+"/pwa/inicio"+(login?"?perfil="+selected:"")})
  });
  if(!res.ok)throw Error();
  if(!login){location.replace("/pwa/inicio");return}
  const u=new URL((await res.json()).url);
  if(u.origin!=="https://accounts.google.com"||u.searchParams.get("redirect_uri")!==location.origin+"/api/auth/callback/google")throw Error();
  location.assign(u.href);
 }catch{btn.disabled=false;msg.textContent="Não foi possível concluir a autenticação na homologação. Tente novamente."}
});
`;


const icons:Record<string,string>={
 Home:"m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 21v-8h6v8",
 Bell:"M10 20a2 2 0 0 0 4 0M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9",
 Warning:"M12 3L2 21h20zM12 9v5m0 3v.2",
 Clock:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
 Chef:"M6 15a5 5 0 0 1 1-10 6 6 0 0 1 10 0 5 5 0 0 1 1 10v6H6zM6 17h12",
 Baby:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 3q-3 4 1 4M9 11v1m6-1v1m-5 4h4",
 Broom:"M20 2l-9 10M9 9l6 6-4 6H2zM7 12l5 5",
 Shirt:"M8 3l-6 4 3 5 2-1v10h10V11l2 1 3-5-6-4q-4 5-8 0",
 Wash:"M4 2h16v20H4zM4 7h16M17 14a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
 Help:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3l-1 2m0 3v.2",
 Search:"M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
 Calendar:"M3 5h18v16H3zM7 3v4m10-4v4M3 10h18",
 ShieldCheck:"M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6",
 Heart:"M12 21L3 12C-2 4 8 1 12 7c4-6 14-3 9 5z",
 FileText:"M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6",
 Star:"M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z",
 CheckCircle:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l4 4 6-7",
 MessageCircle:"M4 17a10 10 0 1 1 4 4l-6 1z",
 Lock:"M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
 Wallet:"M21 8H4a2 2 0 0 1 0-4h14v4M2 6v14h19V8M21 12h-6v4h6",
 BarChart3:"M3 3v18h18M8 17v-5m5 5V5m5 12V9",
 Wrench:"M21 6a6 6 0 0 1-8 8l-8 8-3-3 8-8a6 6 0 0 1 8-8l-4 4 3 3z",
 User:"M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0",
 Case:"M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20M10 13v2h4v-2",
 Back:"M19 12H5m7 7-7-7 7-7",
 MapPin:"M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
 Phone:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72l.7 3.03a2 2 0 0 1-.45 2.11L8.09 10.13a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45l3.03.7A2 2 0 0 1 22 16.92z",
 Mail:"M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm18 2-10 7L2 6",
 Grid:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
 Chevron:"m9 18 6-6-6-6",
 Check:"m20 6-11 11-5-5"
};
function glyph(key:string){return '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>'}
const intros=[
 ["Boas-vindas ao <em>Dular!</em>","Uma forma mais simples, segura e acolhedora de cuidar da rotina da sua casa."],
 ["Mais <em>praticidade</em> para você","O Dular organiza seus serviços e mantém tudo acessível em poucos toques."],
 ["<em>Segurança</em> em um só lugar","Recursos de confiança para proteger sua rotina, sua casa e seus dados."],
 ["Hora de ter mais <em>liberdade</em>","Comece escolhendo o perfil que combina com a sua jornada no Dular."]
];
const benefits:string[][][]=[[["Search","Encontre com facilidade profissionais confiáveis"],["Calendar","Agende em poucos cliques e economize tempo"],["ShieldCheck","Tudo com mais segurança e praticidade"]],[["Calendar","Agendamentos rápidos e flexíveis"],["Heart","Recontrate seus favoritos com 1 clique"],["FileText","Histórico completo de serviços"],["Star","Avaliações e recomendações personalizadas"]],[["CheckCircle","Profissionais verificados com documentos"],["ShieldCheck","SafeScore: mais confiança na sua escolha"],["MessageCircle","Suporte rápido sempre que precisar"],["Lock","Seus dados protegidos com sigilo total"]],[]];
const feats=[["Search","Profissionais de confiança"],["Calendar","Agende rápido"],["ShieldCheck","Pagamento seguro"],["Star","Avaliações reais"],["Star","Apareça na busca"],["Calendar","Agenda na sua região"],["Wallet","Ganhos transparentes"],["BarChart3","Seu desempenho"],["Wrench","Monte com precisão"],["Calendar","Perto de você"],["Wallet","Ganhos transparentes"],["Star","Construa reputação"]];
const profiles=[
 ["EMPREGADOR","Empregador","Encontre profissionais<br>confiáveis e facilite<br>sua rotina.","#7B5CFA","User"],
 ["DIARISTA","Profissional","Conquiste mais<br>oportunidades e<br>aumente sua renda.","#F7658B","Case"],
 ["MONTADOR","Montador","Instale e monte<br>com qualidade e<br>precisão.","#4FA38F","Wrench"]
];
const pictures=[img0,img1,img2,img3,img4,img5,img6,img7,img8,img9];
function art(i:number,cls:string){
 const a=pictures[i];
 return `<img class="${cls}" src="${a.src}" width="${a.width}" height="${a.height}" alt="" decoding="async" ${i>2?'loading="lazy"':''}>`;
}
function progress(i:number){
 const count=i<4?4:2;
 return `<div class="steps" aria-label="Etapa ${i%4+1} de ${count}">${i?'<button aria-label="Voltar" data-to="'+(i-1)+'">'+glyph("Back")+'</button>':''}${Array.from({length:count},(_,j)=>'<i class="'+(i%4===j?'on':'')+'"></i>').join('')}</div>`;
}
function entry(){
 const intro=intros.map(([title,desc],i)=>`<div class="stage intro" hidden>${progress(i)}
 <div class="copy">${i===0?art(1,'welcome'):''}<h1>${title}</h1><p>${desc}</p></div>
 ${art(i+2,'hero')}
 <div class="points">${benefits[i].map(([k,v])=>'<div><i>'+glyph(k)+'</i>'+v+'</div>').join('')||'<div class="callout">✦ Comece agora e tenha uma experiência incrível!</div>'}</div>
 <button class="primary ${i===3?'last':''}" data-to="${i+1}">${i===3?'Vamos lá!  ›':'Próximo'}</button></div>`).join('');
 const cards=profiles.map(([key,name,desc,,symbol],i)=>`<div class="role r${i}"><div class="photo">${art(6+i,'roleArt')}<div class="caption"><small>SOU</small><b>${name}</b>${desc}</div><i>${glyph(symbol)}</i></div>
 <div class="features">${feats.slice(i*4,i*4+4).map(([k,v])=>'<div>'+glyph(k)+v+'</div>').join('')}</div>
 <button data-profile="${key}" class="primary">Sou ${name} →</button></div>`).join('');
 return `<div id="flow">
 ${intro}
 <div class="stage" hidden>${progress(4)}<h1>Escolha seu <em>perfil</em></h1>
 <p>Selecione o perfil que melhor descreve você.<br>Você pode alterar isso depois.</p>${cards}
 <div class="info">${glyph("Lock")}<div><b>Seguro e confiável</b><br>Use apenas uma conta de teste na homologação.</div></div></div>
 <div class="stage" hidden>${progress(5)}<h1>Faça seu <em>login</em></h1>
 <p>Entre com uma conta segura para acessar seu perfil no Dular.</p>
 ${art(9,'loginLogo')}
 <button data-action="login" class="provider"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>Continuar com Google</button>
 <button class="provider" disabled aria-describedby="apple"><svg width="16" height="20" viewBox="0 0 814 1000"><path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105.6-57-155.5-127C46.7 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/></svg>Continuar com Apple</button>
 <small id="apple">Apple indisponível na homologação</small>
 <div class="info">${glyph("ShieldCheck")}<div><b>Segurança em primeiro lugar</b><br>Use uma conta de teste vinculada ao perfil <strong id="chosen"></strong>.</div></div>
 <p id="notice" role="status"></p><p class="fine">${glyph("Lock")} Não compartilhamos seus dados sem autorização. Sua conta fica protegida com autenticação segura.</p></div>
 </div>`;
}

const css = `
*{box-sizing:border-box}body{margin:0;background:linear-gradient(160deg,#eeebff,#f8f9ff 53%,#edf6ff);color:#191b40;font:16px/1.5 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;min-height:100dvh}
main{max-width:520px;margin:auto;padding:calc(22px + env(safe-area-inset-top)) max(22px,env(safe-area-inset-right)) calc(35px + env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left))}
header,nav,article{display:flex;align-items:center;gap:10px}header{margin-bottom:38px}header strong{font-size:25px;letter-spacing:-1px}header span{margin-left:auto}
span,small{font-size:13px;font-weight:600;color:#51419a}header span{background:#e3deff;border-radius:22px;padding:6px 12px}
h1{font-size:clamp(30px,8vw,40px);letter-spacing:-1.4px;line-height:1.1;margin:10px 0 14px}p,li{color:#505675}section{background:white;border-radius:26px;padding:24px;box-shadow:0 12px 36px #3123930d;margin-top:24px}
button,summary{cursor:pointer;touch-action:manipulation}button{border:0;border-radius:15px;min-height:48px;background:#5040cc;color:white;font:inherit;font-weight:600;padding:12px 16px;width:100%}button:disabled{opacity:.6}
details{margin:24px 0;padding:16px 4px;border-top:1px solid #dcdff0}summary{font-weight:600;color:#453ab5}li{margin:10px 0}ol{padding-left:22px}
nav{gap:6px;margin:20px 0}nav button{font-size:14px;padding:8px}button[aria-pressed=false],button[data-action=logout]{background:#e9e9fa;color:#463da1}
article{justify-content:space-between;background:white;border-radius:18px;padding:17px;margin-bottom:10px}article span{text-align:right}
[hidden],#notice:empty{display:none}#notice{font-size:14px}section p{margin:8px 0 22px}section b{font-size:19px}h2{font-size:21px}a{color:#4336b8}

body{background:#fbfaff;color:#111827;font-family:"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,system-ui,sans-serif}
main{max-width:470px;padding:calc(14px + env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left))}
#splash{position:fixed;inset:0;background:radial-gradient(ellipse at 25% 18%,#fff9ff,transparent 40%),linear-gradient(160deg,#f7f5ff,#ede8ff,#ddd5ff);display:grid;place-items:center;overflow:hidden;z-index:20;transition:opacity .24s}
#splash img{position:absolute;width:min(550px,140vw);height:auto;animation:pulse 2.6s ease-in-out infinite alternate}
@keyframes pulse{to{transform:translateY(-9px) scale(1.04)}}@keyframes arrive{from{opacity:.25;transform:translateX(8px)}}
.stage{animation:arrive .2s ease-out;text-align:center}
.stage h1{font-size:clamp(21px,6.1vw,27px);letter-spacing:-.85px;line-height:1.25;margin:14px 0 8px;font-weight:800}
.stage p{font-size:14px;line-height:1.5;color:#6b6475;margin:0 auto;max-width:340px}
em{color:#7b4edb;font-style:normal}
.steps{display:flex;position:relative;justify-content:center;align-items:center;gap:6px;height:44px;flex:none}
.steps i{width:7px;height:7px;background:#ede7f5;border-radius:8px}
.steps .on{width:20px;background:#7b4edb}
.steps button{position:absolute;left:0;display:grid;place-items:center;background:white;color:#7b4edb;border-radius:50%;width:42px;min-height:42px;padding:0;box-shadow:0 3px 12px #522b960d;border:1px solid #efe7fa}
.stage[hidden]{display:none}
.intro:not([hidden]){display:flex;flex-direction:column;min-height:calc(100svh - 36px - env(safe-area-inset-top) - env(safe-area-inset-bottom));gap:12px;justify-content:space-between}
.welcome{width:150px;height:78px;object-fit:contain;display:block;margin:auto}
.copy h1{margin-top:6px}
.hero,.roleArt,.loginLogo{display:block;width:100%;height:auto}
.hero{aspect-ratio:5/3;object-fit:cover;border-radius:22px}
.points>div,.info{display:flex;align-items:center;gap:12px;min-height:42px;color:#6b6475;text-align:left;font-size:13.5px}
.points i,.photo i{display:grid;place-items:center;color:#7b4edb;background:#f3ecff;width:28px;height:28px;border-radius:9px;flex:none}
.points svg{width:18px}
.points .callout,.info{background:#f3ecff;border-radius:18px;padding:16px;color:#61419c}
.primary{min-height:52px;background:#7b4edb;border-radius:16px;box-shadow:0 6px 14px #7b4edb28;font-weight:700}
.last{background:linear-gradient(120deg,#7b4edb,#ff6b8a)}
.r0{--tone:#7B5CFA;border:1px solid #7B5CFA4d}.r1{--tone:#F7658B;border:1px solid #F7658B4d}.r2{--tone:#4FA38F;border:1px solid #4FA38F4d}
.role{margin:22px 0;border-radius:20px;overflow:hidden;background:white;box-shadow:0 6px 18px #5129810d;padding-bottom:16px}
.photo{position:relative;background:#f3ecff}
.caption{position:absolute;left:16px;top:20px;text-align:left;font-size:clamp(12px,3.4vw,15px);color:#544e67;line-height:1.4}
.caption small{font-size:11px;letter-spacing:1.2px;color:inherit}
.caption b{display:block;font-size:clamp(21px,6.4vw,26px);letter-spacing:-.5px;margin-bottom:6px;color:var(--tone)}
.photo i{position:absolute;top:12px;right:12px;border-radius:50%;background:var(--tone);color:white;width:44px;height:44px}
.features{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:16px 10px}
.features div{font-size:clamp(10px,2.7vw,12px);line-height:1.35;color:#514d62;font-weight:600}
.features svg{display:block;margin:0 auto 7px;color:var(--tone)}
.role button{width:calc(100% - 32px);background:var(--tone)}
.loginLogo{aspect-ratio:3/2;object-fit:cover;margin:20px auto;border-radius:22px}
.provider{height:60px;background:white;color:#111827;box-shadow:0 5px 16px #4223780b;display:flex;align-items:center;justify-content:center;gap:12px;margin:13px 0;border:1px solid #ede7f5}
#apple{font-size:12px;color:#6b6475}
.info{margin:20px 0;color:#6b6475}.info svg{flex:none;color:#7b4edb}.info b{color:#211937;font-size:14px}
.stage .fine{font-size:12px}.fine svg{width:14px;height:14px;vertical-align:middle}
.stage #notice{color:#922d47;margin:10px 0}details{font-size:14px;text-align:center}details ol{text-align:left}
button:active{transform:scale(.985)}
@media(prefers-reduced-motion:reduce){#splash img,.stage{animation:none}}

main:has(#dash){padding-inline:16px}
main:has(#dash)>details{display:none}
#dash{--a:#7b5cfa;--b:#9b87ff;--soft:#f4f0ff;padding-bottom:calc(94px + env(safe-area-inset-bottom));overflow-wrap:anywhere;font-size:14px}
#dash.pink{--a:#f7658b;--b:#ff8fb0;--soft:#fff1f5}#dash.green{--a:#4fa38f;--b:#7dcbb5;--soft:#e3f4ef}#dash.neutral{--a:#6b7280;--b:#9ca3af;--soft:#f3f4f6}
#dash a{color:inherit;text-decoration:none}
#dash h2{font-size:17px;letter-spacing:-.45px;margin:0}
#dash i,.bell,.avatar,.topline a{display:grid;place-items:center;border-radius:50%;color:var(--a);background:var(--soft);width:42px;height:42px;flex:none}
.hello,.heading,.topline,.sos,.pro{display:flex;align-items:center;gap:10px}
.hello{margin:4px 0 18px;font-size:13px;color:#6b6475}.hello strong{color:#19152a;font-size:19px;letter-spacing:-.45px}
#dash .avatar{border:2px solid var(--a);color:var(--a);font-size:15px;font-weight:750;position:relative;width:48px;height:48px}
.avatar:after{content:"";position:absolute;bottom:0;right:0;width:10px;height:10px;border-radius:50%;background:#26c783;border:2px solid white}
#dash .bell{margin-left:auto;background:white;color:var(--a);box-shadow:0 3px 12px #4825820e;position:relative}
.bell sup{position:absolute;right:-1px;top:-2px;background:#ff567a;color:white;border-radius:14px;min-width:17px;text-align:center}
#dash .banner{display:flex;flex-direction:column;justify-content:center;color:white;background:linear-gradient(130deg,var(--a),var(--b));min-height:126px;border-radius:18px;padding:16px;position:relative;overflow:hidden}
.banner strong{font-size:26px;line-height:1.22;letter-spacing:-.6px;z-index:1}
.purple .banner strong{font-size:clamp(17px,4.9vw,21px)}.banner em{color:#ffe0eb;font-style:normal}.banner div{font-size:13px;margin-top:7px;color:#ffffffe6;z-index:1}
.banner img{position:absolute;bottom:3px;right:7px;width:min(35%,128px);height:100px;object-fit:contain}
.heading{justify-content:space-between;margin:22px 0 11px}#dash .heading a{font-size:12px;font-weight:650;color:var(--a)}
.sos{border:1px solid #ffd7dd;border-radius:16px;padding:12px;background:#fff4f6;color:#d6415e;margin:12px 0;font-size:12px}
.sos b{font-size:15px}.sos svg:last-child{margin-left:auto;width:16px}
.actions,.metrics{display:flex;gap:7px}.actions a,.metrics a{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;text-align:center;gap:7px;font-size:clamp(10px,2.75vw,12px);font-weight:650}
.actions a,.categories a,.tile,.pro,.metrics a,.blank{border:1px solid #ede7f5;padding:13px 3px;border-radius:16px;background:white;box-shadow:0 4px 12px #46257c06}
#dash .actions i{width:36px;height:36px;border-radius:12px}
.categories{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.categories a{display:flex;gap:8px;align-items:center;min-height:78px;padding:10px;font-size:clamp(12px,3.35vw,15px);font-weight:700}
.categories b{margin-left:auto;color:#a79db5}
#dash .categories i{border-radius:13px;width:36px;height:36px}
#dash .categories a:first-child i{background:#fff1f5;color:#f7658b}
#dash .categories a:nth-child(3) i{background:#fff0e2;color:#f47a1f}
#dash .categories a:nth-child(4) i{background:#e3f4ef;color:#2e6e61}
.blank,.tile,.pro{padding:16px;margin:10px 0}.blank{text-align:center;color:#6b6475;font-size:13px}
#dash .tip{display:block;background:var(--soft);color:#504669;padding:16px;border-radius:16px;margin:16px 0}
#dash summary{color:#514960;font-size:13px;list-style:none}#dash summary strong,.tile strong{font-size:16px;color:#19152a}#dash summary small{float:right;color:var(--a)}
.pro details{margin:0;padding:0;border:0;flex:1}
.pro button{width:42px;color:#e84974;background:#fff1f5;padding:6px;min-height:42px}.pro button[aria-pressed=true] svg{fill:currentColor}
.metrics{margin:14px 0}.metrics b,.metrics svg{color:var(--a);font-size:15px}
.topline{margin-bottom:18px}#dash .topline a{color:var(--a)}
#dash input,#dash select{font-size:16px;padding:14px;border:1px solid #ede7f5;border-radius:14px;width:100%;margin:5px 0;background:white;color:#201c34}
.dock{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:min(100%,470px);z-index:4;background:white;box-shadow:0 -6px 24px #4a24800c;border-radius:23px 23px 0 0;padding:9px 5px calc(9px + env(safe-area-inset-bottom))}
#dash .dock a{border:0;box-shadow:none;background:none;padding:0;gap:4px;color:#857d93;font-size:10px}
#dash .dock i{background:transparent;color:inherit;height:31px}
#dash .dock .current{color:var(--a)}
#dash .dock a:nth-child(3) i{width:48px;height:48px;border-radius:50%;background:var(--a);color:white;margin-top:-17px;box-shadow:0 4px 12px #40207023}
#dashStatus:not(:empty){position:fixed;bottom:115px;left:5%;width:90%;background:#342f48;color:white;padding:14px;border-radius:14px;z-index:6}
`;

function page(body:string){
 return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
 <title>Dular</title><meta name="theme-color" content="#f5f5ff">
 <meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Dular">
 <link rel="apple-touch-icon" href="${icon}"><link rel="manifest" href="/pwa/manifest.webmanifest">
 <link rel="stylesheet" href="/pwa/style.css?v=060"><script defer src="/pwa/app.js?v=060"></script></head>
 <body><div id="splash" aria-label="Dular">${art(0,"splashArt")}</div><main>${body.includes('id="flow"')||body.includes('id="dash"')?"":`<header><img src="${icon}" width="48" height="48" alt=""><strong>Dular</strong><span>Homologação</span></header>`}
 ${body}${body.includes('id="flow"')?"":'<p role="status" id="notice"></p>'}
 <details id="installGuide"><summary>Instalar no iPhone</summary><ol><li>Abra esta página no Safari e toque em <b>Compartilhar</b>.</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Se aparecer, ative <b>Abrir como App</b>. Toque em <b>Adicionar</b> e entre pelo novo ícone.</li></ol></details>
 </main></body></html>`;
}
const logout='<button data-action="logout">Sair da conta</button>';
const labels:Record<string,string>={EMPREGADOR:"Empregador",DIARISTA:"Diarista",MONTADOR:"Montador"};
const esc=(v:unknown)=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const pretty=(v:string)=>esc(v.toLowerCase().replaceAll("_"," ").replace(/^./,x=>x.toUpperCase()));
const cash=(v:number)=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const dateLabel=(d:Date)=>d.toLocaleDateString("pt-BR",{timeZone:"UTC"});
const heading=(name:string,link="",label="Ver todos")=>`<div class="heading"><h2>${name}</h2>${link?'<a href="#'+link+'">'+label+' ›</a>':''}</div>`;
const empty=(s:string)=>'<div class="blank">'+s+'</div>';
const actions=(items:string[][])=>'<div class="actions">'+items.map(([href,k,v])=>`<a href="#${href}"><i>${glyph(k)}</i>${v}</a>`).join("")+'</div>';
const pane=(id:string,title:string,html:string,subtitle?:string)=>{
 const sub:Record<string,string>={buscar:"Profissionais ideais para o que você precisa",pedidos:"Acompanhe todas as suas solicitações",mensagens:"Converse com seus profissionais",perfil:"",agenda:"Seus próximos serviços"};
 if(subtitle!==undefined)sub[id]=subtitle;
 const header=Object.hasOwn(sub,id)?`<div class="mainHead"><div><h1>${title}</h1>${sub[id]?'<p>'+sub[id]+'</p>':""}</div></div>`:`<div class="topline"><a aria-label="Voltar" href="#${id==="detalhe"?"pedidos":["enderecos","conta","nome","documentos","score","privacidade","termos","feedback","ajuda","carteira"].includes(id)?"perfil":"home"}">${glyph("Back")}</a><h2>${title}</h2></div>`;
 return `<div data-view="${id}" hidden>${header}${html}</div>`;
};
const categoryRail=()=>'<div class="catRail">'+categories.map(([key,label,ic],i)=>`<button type="button" data-cat="${key}" aria-pressed="false"><i>${glyph(ic)}</i><b>${label}</b><small>${["Limpeza","Crianças","Refeições","Montagem","Idosos","Passar","Lavar"][i]}</small><img alt="" src="${[cat0,cat1,cat2,cat3,cat4,cat5,cat6][i].src}"></button>`).join("")+'</div>';
const initials=(v:string)=>esc(v.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase());
const menu=(k:string,ic:string,label:string,desc:string)=>`<a class="menuRow" href="#${["skills","work","region","offer","rates","availability"].includes(k)?"conta-"+k:k}"><i>${glyph(ic)}</i><span><b>${label}</b><small>${esc(desc)}</small></span><em>›</em></a>`;
const section=(label:string,html:string)=>'<h3 class="sect">'+label+'</h3><div class="group5">'+html+'</div>';
const categories=[["DIARISTA","Diarista","Broom"],["BABA","Babá","Baby"],["COZINHEIRA","Cozinheira","Chef"],["MONTADOR","Montador","Wrench"],["CUIDADORA","Cuidadora","Heart"],["PASSADEIRA","Passadeira","Shirt"],["LAVADEIRA","Lavadeira","Wash"]];
const grid=(n:number)=>{
 const desc:Record<string,string>={DIARISTA:"Limpeza residencial",BABA:"Cuidados infantis",CUIDADORA:"Atenção e cuidado",COZINHEIRA:"Preparo de refeições",PASSADEIRA:"Passar roupas",LAVADEIRA:"Lavar roupas",MONTADOR:"Montagem de móveis"};
 const ordered=n===7?["DIARISTA","BABA","CUIDADORA","COZINHEIRA","PASSADEIRA","LAVADEIRA","MONTADOR"].map(key=>categories.find(c=>c[0]===key)!):categories.slice(0,n);
 return '<div class="categories'+(n===7?' allCategories':'')+'">'+ordered.map(([key,label,k])=>`<a class="category-${key}" href="#buscar-${key}"><i>${glyph(k)}</i><span>${label}${n===7?'<small>'+desc[key]+'</small>':""}</span></a>`).join("")+'</div>';
};
const sos='<div class="sos" aria-disabled="true"><i>'+glyph("Warning")+'</i><div><b>SOS / Emergência</b><br>Desativado na homologação</div>'+glyph("Lock")+'</div>';

async function dashboard(id:string,role:string){
 const {prisma}=await import("@/lib/prisma");
 const emp=role==="EMPREGADOR",mont=role==="MONTADOR";
 const where=emp?{clientId:id}:mont?{montadorId:id}:{diaristaId:id};
 const [me,rows,news,unread,chats,restrictions,earnings]=await Promise.all([
  prisma.user.findUniqueOrThrow({where:{id},select:{nome:true,nomeCompleto:true,email:true,telefone:true,genero:true,safeScore:{select:{score:true,eventos:{select:{tipo:true,peso:true,createdAt:true},orderBy:{createdAt:"desc"},take:20}}},empregadorPerfil:{select:{cidade:true,cidadeAtual:true}},diaristaProfile:{select:{verificacao:true,ativo:true,cidade:true,estado:true,anosExperiencia:true,valorACombinar:true,atendeTodaCidade:true,bairros:{select:{bairro:{select:{nome:true}}}},precoBabaHora:true,precoCozinheiraBase:true,precoPassadeira:true,precoLavadeira:true,precoCuidadora:true,bio:true,precoLeve:true,precoMedio:true,precoPesada:true,servicosOferecidos:true,agenda:{select:{diaSemana:true,turno:true,ativo:true}},}},montadorPerfil:{select:{verificado:true,ativo:true,atendeTodaCidade:true,valorACombinar:true,especialidades:true,bairros:true,raioAtendimentoKm:true,precoBase:true,bio:true,cidade:true,estado:true,anosExperiencia:true}}}}),
  prisma.servico.findMany({where:{...where,status:{not:"RASCUNHO"}},select:{id:true,diaristaId:true,montadorId:true,observacoes:true,enderecoCompleto:true,reagendamentoData:true,reagendamentoHora:true,reagendamentoTurno:true,avaliacao:{select:{id:true}},avaliacaoEmpregador:{select:{id:true}},eventos:{where:{toStatus:"AGUARDANDO_FINALIZACAO"},select:{actorId:true}},tipo:true,status:true,data:true,hora:true,turno:true,cidade:true,bairro:true,precoFinal:true,cliente:{select:{nome:true}},montador:{select:{nome:true}},diarista:{select:{nome:true}}},orderBy:{data:"desc"},take:100}),
  prisma.notification.findMany({where:{userId:id},orderBy:{createdAt:"desc"},take:40,select:{id:true,title:true,body:true,readAt:true,createdAt:true}}),
  prisma.notification.count({where:{userId:id,readAt:null}}),
  prisma.chatRoom.findMany({where:{servico:{is:{...where,status:{in:["ACEITO","EM_ANDAMENTO","AGUARDANDO_FINALIZACAO","CONCLUIDO","CONFIRMADO","FINALIZADO"]}}},exclusoes:{none:{userId:id}}},take:40,orderBy:{createdAt:"desc"},select:{servicoId:true,servico:{select:{tipo:true,status:true,cliente:{select:{nome:true}},montador:{select:{nome:true}},diarista:{select:{nome:true}},data:true}},messages:{select:{content:true,senderId:true,type:true,readAt:true},orderBy:{createdAt:"desc"},take:40}}}),
  prisma.userRestriction.count({where:{userId:id,revokedAt:null,OR:[{expiresAt:null},{expiresAt:{gt:new Date()}}]}}),
  emp?null:prisma.servico.aggregate({where:{...where,status:{in:["FINALIZADO","CONCLUIDO"]}},_sum:{precoFinal:true}})
 ]);
 const [addresses,wallet,plan,docs]=await Promise.all([
 prisma.enderecoUsuario.findMany({where:{userId:id}}),
 emp?null:prisma.creditWallet.findUnique({where:{userId:id},select:{balance:true}}),
 emp?null:prisma.subscription.findUnique({where:{userId:id},select:{plan:true,status:true,expiresAt:true}}),
 prisma.documentVerification.findMany({where:{userId:id},select:{docType:true,status:true,motivoUsuario:true,decisao:true},orderBy:{createdAt:"desc"},take:8})
 ]);
 const name=me.nome.trim().split(/\s+/)[0]||"Dular";
 const theme=emp?"purple":me.genero==="FEMININO"?"pink":me.genero==="MASCULINO"?"green":"neutral";
 const timeZone="America/Cuiaba";
 const today=new Intl.DateTimeFormat("sv-SE",{timeZone}).format(new Date());
 const day=(r:typeof rows[number])=>r.data.toISOString().slice(0,10);
 const done=(r:typeof rows[number])=>["RECUSADO","CANCELADO","FINALIZADO"].includes(r.status);
 const pending=rows.filter(r=>!done(r)).sort((a,b)=>(day(a)+(a.hora||"")).localeCompare(day(b)+(b.hora||"")));
 const finished=rows.filter(done);
 const agenda=pending.filter(r=>day(r)>=today&&(!mont||["ACEITO","CONFIRMADO","EM_ANDAMENTO","AGUARDANDO_FINALIZACAO"].includes(r.status)));
 const historyRows=rows.filter(r=>done(r)||["CONCLUIDO","CONFIRMADO"].includes(r.status));
 const ended=(r:typeof rows[number])=>["CONCLUIDO","FINALIZADO"].includes(r.status);
 const receivable=(r:typeof rows[number])=>["ACEITO","CONFIRMADO","EM_ANDAMENTO","AGUARDANDO_FINALIZACAO"].includes(r.status);
 const tabs=(key:string,options:string[])=>'<div class="chips5" data-tabs="'+key+'">'+options.map((t,i)=>'<button aria-pressed="'+(i===0)+'">'+t+'</button>').join("")+'</div>';
 const scheduled=agenda.filter(r=>day(r)===today);
 const service=(r:typeof rows[number])=>{
  const other=(emp?(r.montador||r.diarista):r.cliente)?.nome||"";
  const tag=r.tipo==="FAXINA"?"DIARISTA":r.tipo==="PASSA_ROUPA"?"PASSADEIRA":r.tipo;
  const meta=categories.find(([key])=>key===tag);
  return `<a href="#detalhe-${esc(r.id)}" class="tile job5" data-day="${day(r)}" data-kind="${tag}" data-job="${esc(r.id)}" data-state="${esc(r.status)}"><span><span class="jobHead"><i>${glyph(meta?.[2]||"Case")}</i><span class="jobIdentity"><strong>${esc(other)||meta?.[1]||pretty(r.tipo)}</strong><span class="jobName">${meta?.[1]||pretty(r.tipo)}</span></span><span class="state5">${r.status==="SOLICITADO"?"Pendente":pretty(r.status)}</span></span><span class="jobTime">${glyph("Calendar")}${dateLabel(r.data)} ${glyph("Clock")}${r.hora?esc(r.hora):pretty(r.turno)}</span><span class="jobPlace">${glyph("MapPin")} ${[r.bairro,r.cidade].filter(Boolean).map(esc).join(" · ")}</span><span class="jobFooter"><b>${r.precoFinal?cash(r.precoFinal/100):"A combinar"}</b><span>Ver detalhes ›</span></span></span></a>`;
 };
 const list=(a:typeof rows,none="Nenhum serviço nesta lista.")=>a.map(service).join("")||empty(none);
 const calendarRows=rows.filter(r=>!mont||ended(r)||receivable(r)).sort((a,b)=>+a.data-+b.data);
 const calendar=tabs("period",mont?["Hoje","Amanhã","Semana","Mês","Concluídos"]:["Hoje","Amanhã","Semana","Pendentes","Confirmados","Concluídos"])+
 '<div id="calendar6" data-today="'+today+'">'+calendarRows.map(service).join("")+'</div><p class="blank" id="calendarEmpty"></p>';
 const professionalOrders=mont?tabs("orders",["Novas","Aceitas","Histórico","Recusadas","Expiradas"])+rows.map(service).join(""):
 tabs("orders",["Ativos","Histórico"])+categories.map(([key,label])=>{
 const items=rows.filter(r=>r.tipo===(key==="DIARISTA"?"FAXINA":key==="PASSADEIRA"?"PASSA_ROUPA":key));
 return items.length?'<section class="jobGroup"><h3>'+label+'</h3>'+items.map(service).join("")+'</section>':"";
 }).join("");
 const top=`<div class="hello"><a class="avatar" href="#perfil">${esc(name.slice(0,2).toUpperCase())}</a><div><strong>Olá, ${esc(name)}${emp?"! 👋":mont?"":"!"}</strong><br>${emp?"O que vamos cuidar hoje?":mont?"Sua rotina profissional no Dular":"Que bom te ver por aqui!"}</div><a class="bell" aria-label="Notificações" href="#avisos">${glyph("Bell")}${unread?'<sup>'+Math.min(unread,9)+(unread>9?"+":"")+'</sup>':""}</a></div>`;
 const nav=actions([["home","Home","Início"],emp?["buscar","Search","Buscar"]:["agenda","Calendar","Agenda"],["pedidos","Case",role==="DIARISTA"?"Serviços":"Solicitações"],["mensagens","MessageCircle","Mensagens"],["perfil","User","Perfil"]]);
 const money=cash((earnings?._sum.precoFinal||0)/100);
 const balance=me.safeScore?.score??"Sem histórico";
 const verify=(mont?me.montadorPerfil?.verificado:me.diaristaProfile?.verificacao==="VERIFICADO")?"Em dia":"Pendente";
 const stats=`<div class="metrics safe6"><a href="#documentos">${glyph("ShieldCheck")}Verificação<b>${verify}</b></a><a href="#score">${glyph("Star")}SafeScore<b>${mont&&me.safeScore?esc(faixaDoScore(me.safeScore.score).label):restrictions?"Atenção":"Proteção ativa"}</b></a><span aria-disabled="true">${glyph("Warning")}SOS<b>Desativado</b></span></div>`;
 const unreadChat=chats.reduce((n,c)=>n+c.messages.filter(m=>!m.readAt&&m.senderId!==id).length,0);
 let more="",body="";
 if(emp){
  const [ds,ms,favs]=await Promise.all([
   prisma.diaristaProfile.findMany({where:{ativo:true,verificacao:"VERIFICADO",user:{is:{status:"ATIVO",role:"DIARISTA"}}},select:{userId:true,user:{select:{nome:true}},cidade:true,estado:true,servicosOferecidos:true,notaMedia:true,totalServicos:true,bio:true,atendeTodaCidade:true,anosExperiencia:true,valorACombinar:true,precoLeve:true,precoMedio:true,precoPesada:true,precoBabaHora:true,precoCozinheiraBase:true,precoPassadeira:true,precoLavadeira:true,precoCuidadora:true,precoCuidadoraHora:true,agenda:{select:{diaSemana:true,turno:true,ativo:true}},bairros:{select:{bairro:{select:{nome:true}}}}},orderBy:{notaMedia:"desc"},take:100}),
   prisma.montadorPerfil.findMany({where:{ativo:true,verificado:true,user:{is:{status:"ATIVO",role:"MONTADOR"}}},select:{userId:true,user:{select:{nome:true}},cidade:true,estado:true,rating:true,totalServicos:true,bio:true,anosExperiencia:true,valorACombinar:true,precoBase:true,especialidades:true,bairros:true},orderBy:{rating:"desc"},take:100}),
   prisma.empregadorFavorito.findMany({where:{empregadorUserId:id},select:{profissionalUserId:true}})
  ]);
  const city=me.empregadorPerfil?.cidadeAtual||me.empregadorPerfil?.cidade;
  const towns=ds.filter(d=>d.atendeTodaCidade&&d.cidade&&d.estado).map(d=>({cidade:d.cidade!,uf:d.estado!}));
  const districts=towns.length?await prisma.bairro.findMany({where:{OR:towns},select:{nome:true,cidade:true,uf:true},orderBy:{nome:"asc"}}):[];
  const pros=[...ds.map(d=>({...d,areas:d.atendeTodaCidade?districts.filter(b=>b.cidade===d.cidade&&b.uf===d.estado).map(b=>b.nome):d.bairros.map(b=>b.bairro.nome),tags:d.servicosOferecidos.length?d.servicosOferecidos:["DIARISTA"],score:d.notaMedia})),...ms.map(d=>({...d,areas:d.bairros,tags:["MONTADOR"],score:d.rating}))];
  const pro=(d:typeof pros[number])=>{
   const liked=favs.some(f=>f.profissionalUserId===d.userId);
   const cat=categories.find(([k])=>k===d.tags[0])||categories[0];
   const amount="precoBase" in d?Number(d.precoBase):({DIARISTA:d.precoLeve,BABA:Number(d.precoBabaHora)*100,COZINHEIRA:Number(d.precoCozinheiraBase)*100,CUIDADORA:Number(d.precoCuidadora??d.precoCuidadoraHora)*100,PASSADEIRA:Number(d.precoPassadeira)*100,LAVADEIRA:Number(d.precoLavadeira)*100} as Record<string,number>)[cat[0]];
   return `<div class="pro" data-tags="${esc(d.tags.join(" "))}" data-city="${esc(d.cidade)}" data-state="${esc(d.estado)}" data-areas="${esc(d.areas.join("|"))}"><a class="providerInfo" href="#prof-${esc(d.userId)}"><span class="face">${initials(d.user.nome)}</span><span><b>${esc(d.user.nome)}</b><span class="badge6">${glyph(cat[2])}${cat[1]}</span><small class="providerLocation">${glyph("MapPin")}${esc(d.cidade)}${d.areas.length===1?" · "+esc(d.areas[0]):""}</small><small class="providerRating">${d.score===0&&d.totalServicos===0?"Novo":glyph("Star")+" "+d.score.toFixed(1)}</small></span></a><div class="proSide"><button data-fav="${esc(d.userId)}" aria-label="Favorito" aria-pressed="${liked}">${glyph("Heart")}</button><b>${!d.valorACombinar&&amount>0?'<small>A partir de</small>'+cash(amount/100):"A combinar"}</b><a href="#prof-${esc(d.userId)}">Ver perfil</a></div></div>`;
  };
  const localPros=pros.filter(d=>!city||d.cidade===city);
  const allActions=menu("buscar","Search","Buscar profissional","Encontre profissionais")+menu("pedidos","Calendar","Meus agendamentos","Acompanhe suas solicitações")+menu("favoritos","Heart","Favoritos","Profissionais salvos")+menu("historico","Clock","Histórico","Consulte os serviços anteriores")+menu("avisos","Bell","Notificações","Veja as atualizações")+menu("perfil","User","Perfil","Gerencie sua conta");
  const quick=actions([["pedidos","FileText","Solicitações"],["favoritos","Heart","Favoritos"],["historico","Clock","Histórico"],["mensagens","MessageCircle","Mensagens"]]);
  body=`<div class="banner"><strong>Encontre a diarista<br><em>ideal</em> para você</strong><div>Profissionais de confiança<br>perto de você. ❤️</div><img src="${heroArt.src}" alt=""></div>
   ${heading("Ações rápidas","acoes","Ver todas")}${sos}${quick}
   ${heading("Quem você precisa hoje?","categorias")}${grid(4)}
   ${heading("Profissionais sugeridas","sugeridos","Ver todas")}
   ${pros.filter(d=>d.tags.includes("DIARISTA")&&(!city||d.cidade===city)).slice(0,4).map(pro).join("")||empty("Nenhum profissional sugerido ainda. Toque em uma categoria acima para começar.")}
   <a class="tip nativeTip" href="#buscar">${glyph("Home")}<span><b>Mais tempo para o que importa!</b><br>Conte com a Dular e tenha mais leveza no seu dia a dia.</span><strong>Saiba mais</strong></a>`;
  more=pane("prof","Perfil do profissional",pros.map(d=>person(d,pending.find(r=>(r.diaristaId===d.userId||r.montadorId===d.userId)&&["SOLICITADO","ACEITO","EM_ANDAMENTO","AGUARDANDO_FINALIZACAO"].includes(r.status))?.id)).join(""))+pane("contratar","Solicitar serviço",booking(today,addresses))+pane("sucesso","Solicitação enviada com sucesso",'<div class="tile"><p>Avisaremos assim que o profissional responder sua solicitação.</p><p id="protocol"></p><a class="tip" href="#pedidos">Acompanhar solicitações</a><a class="tip" href="#home">Voltar ao início</a></div>')+pane("acoes","Ações rápidas",'<p class="viewIntro">Acesse rapidamente as principais funções do aplicativo.</p><div class="quickList">'+allActions+'</div>'+sos)+pane("sugeridos","Profissionais sugeridos",localPros.map(pro).join("")||empty("Nenhum profissional sugerido"))+pane("destaques","Destaques",localPros.slice().sort((a,b)=>b.score-a.score).map(pro).join("")||empty("Nenhum profissional em destaque"))+pane("categorias","Categorias",'<p class="viewIntro">Escolha o serviço que você precisa.</p>'+grid(7))+
   pane("buscar","Buscar profissionais",'<div class="tile regionCard"><div class="regionHeadline"><i>'+glyph("MapPin")+'</i><div><strong>Região da busca</strong><small>Informe uma região para encontrar profissionais disponíveis.</small></div></div><div class="region6"><input id="find" placeholder="Cidade" aria-label="Cidade"><input id="searchUF" placeholder="UF" aria-label="UF" maxlength="2"></div><input id="district6" placeholder="Bairro" aria-label="Bairro"><button class="primary" id="apply6">Usar esta região</button></div><select hidden id="category"><option value="">Todas</option>'+categories.map(([k,l])=>'<option value="'+k+'">'+l+'</option>').join("")+'</select><h3 class="sect">Escolha uma categoria</h3>'+categoryRail()+heading("Profissionais em destaque","destaques","Ver todas")+pros.map(pro).join("")+'<p id="none">Nenhum profissional verificado encontrado.</p>')+
   pane("favoritos","Favoritos",'<div id="saved">'+pros.map(pro).join("")+'</div><p id="nofav">Nenhum favorito disponível.</p>');
 }else{
  const quick=actions([["agenda","Calendar","Agendamentos"],["ganhos","Wallet","Meus ganhos"],["mensagens","MessageCircle","Mensagens"],["ajuda","Help","Suporte"]]);
  body=`<a class="banner earningsHero" href="#ganhos"><span>Ganhos totais</span><strong>${money}</strong><div>Ver meus ganhos ›</div><i>${glyph("Wallet")}</i></a>
   ${mont?heading("Próximo serviço","agenda")+list(agenda.filter(r=>r.status!=="SOLICITADO").slice(0,1),"Sem serviço agendado"):""}
   ${stats}
   ${mont?"":` ${heading("Agendamentos de hoje","agenda")+list(scheduled,"Nenhum agendamento para hoje.")}
   ${heading("Ações rápidas")}${quick}${heading("Meu desempenho")}
   <div class="metrics"><a href="#agenda"><b>${agenda.length}</b>Agendamentos</a><a href="#mensagens"><b>${unreadChat}</b>Mensagens</a><a href="#perfil"><b>${restrictions}</b>Restrições</a></div>
   <div class="tip"><b>Dica de hoje</b><br>Mantenha seu perfil sempre atualizado para receber mais agendamentos!</div>`}`;
  const total=(items:typeof rows)=>cash(items.reduce((sum,r)=>sum+r.precoFinal,0)/100);
  const history=rows.filter(r=>ended(r)||receivable(r));
  more=pane("ganhos","Carteira",'<div class="banner">Ganhos totais<strong>'+money+'</strong></div><div class="wallet6"><div class="tile">Este mês<b>'+total(rows.filter(r=>ended(r)&&day(r).slice(0,7)===today.slice(0,7)))+'</b></div><div class="tile">A receber<b>'+total(rows.filter(receivable))+'</b></div></div>'+heading("Histórico de serviços")+list(history,"Sem movimentações ainda"));
 }
 more+=pane("detalhe",emp?"Comprovante":"Detalhes do serviço",rows.map(r=>{
 const peer=(emp?(r.montador||r.diarista):r.cliente)?.nome||"Não informado";
 const receiptRow=(label:string,value:unknown)=>'<div class="receiptRow"><span>'+label+'</span><b>'+esc(value)+'</b></div>';
 const receiptCard=(label:string,html:string)=>'<div class="tile receiptCard"><h3>'+label+'</h3>'+html+'</div>';
 const summary='<div class="receiptTop"><div><small>Protocolo</small><strong>#DL-'+esc(r.id.replace(/-/g,"").slice(0,8).toUpperCase())+'</strong></div><span class="state5">'+pretty(r.status)+'</span></div>'+
 receiptCard("Serviço",receiptRow("Tipo",r.tipo==="FAXINA"?"Diarista":r.tipo==="PASSA_ROUPA"?"Passadeira":r.tipo.toLowerCase().replace(/^./,c=>c.toUpperCase()))+receiptRow("Horário",r.hora||r.turno.toLowerCase().replace(/^./,c=>c.toUpperCase())))+
 receiptCard("Partes",receiptRow(emp?"Profissional":"Contratante",peer)+receiptRow(emp?"Contratante":"Profissional",me.nome))+
 receiptCard("Local",'<div class="receiptPlace">'+glyph("MapPin")+' '+[r.bairro,r.cidade].filter(Boolean).map(esc).join(" · ")+'</div>')+
 receiptCard("Datas",receiptRow("Agendada",dateLabel(r.data)))+
 receiptCard("Pagamento",'<strong class="receiptAmount">'+(r.precoFinal?cash(r.precoFinal/100):"A combinar")+'</strong>')+
 '<p class="receiptHint">Guarde este protocolo para suporte: #DL-'+esc(r.id.replace(/-/g,"").slice(0,8).toUpperCase())+'</p>';
 return '<div data-detail="'+esc(r.id)+'" data-job="'+esc(r.id)+'" data-state="'+esc(r.status)+'" hidden>'+summary+'<div class="tile">'+controls(r,emp,id,today)+'</div></div>';
 }).join(""));
 const archived=(status:string)=>["CONCLUIDO","CONFIRMADO","FINALIZADO"].includes(status);
 const messages='<div class="msgTabs"><button data-archive="0" aria-pressed="true">Conversas</button><button data-archive="1" aria-pressed="false">Arquivadas</button></div><div class="msgInfo"><i>'+glyph("MessageCircle")+'</i><div><b id="chatHeading">'+(emp?"Profissionais que confirmaram":"Serviços confirmados")+'</b><p id="chatHint">Inicie uma conversa para combinar os detalhes do serviço.</p></div></div>'+chats.map(c=>`<a class="menuRow" data-closed="${Number(archived(c.servico.status))}" href="#chat-${esc(c.servicoId)}"><i>${glyph("MessageCircle")}</i><span><b>${esc((emp?(c.servico.montador||c.servico.diarista):c.servico.cliente)?.nome)} · ${pretty(c.servico.tipo)}</b><small>${esc(c.messages[0]?.type==="TEXT"?c.messages[0].content.slice(0,60):dateLabel(c.servico.data))}</small></span><em>›</em></a>`).join("")+'<div class="msgEmpty">'+glyph("MessageCircle")+'<h3>Nenhuma conversa ainda</h3><p>Converse pelo app: fica tudo registrado.</p></div>';
 more+=pane("chat","Conversa",'<a class="tip" href="#mensagens">Todas as conversas ›</a><p id="roomMissing">Conversa indisponível.</p>'+chats.map(c=>`<div class="tile" data-room="${esc(c.servicoId)}"><b>${pretty(c.servico.tipo)} · ${dateLabel(c.servico.data)}</b>${c.messages.slice().reverse().map(m=>'<p><b>'+(m.senderId===id?"Você":"Contato")+'</b> · '+(m.type==="TEXT"?esc(m.content):"Anexo indisponível")+'</p>').join("")}${archived(c.servico.status)?"<p>Conversa arquivada</p>":task("message",c.servicoId,"Enviar mensagem",'<label>Mensagem<textarea required name="content" maxlength="1500"></textarea></label>')}${task("readChat",c.servicoId,"Atualizar e marcar como lida")}</div>`).join(""));
 const jump=(key:string,title:string)=>'<a class="tip" href="#'+key+'">'+title+' ›</a>';
 const FAQ = [
  {
    q: "Como solicito ou aceito um serviço?",
    a: "O empregador solicita pela busca; o profissional recebe em 'Solicitações' e pode aceitar ou recusar. Após o aceite, o chat é liberado.",
  },
  {
    q: "Como funciona o pagamento?",
    a: "O pagamento é feito por PIX, pelo próprio app: no chat do serviço, o empregador toca em 'Pagar com PIX' e recebe o QR Code e o copia-e-cola com o valor combinado. Depois de pagar, ele marca 'Já realizei o pagamento' e o profissional confirma o recebimento. O valor vai direto para a chave PIX do profissional — a Dular registra o combinado, mas não recebe nem repassa o dinheiro.",
  },
  {
    q: "Como reagendar um serviço?",
    a: "O profissional propõe uma nova data e turno na Agenda; o empregador confirma ou recusa a proposta.",
  },
  {
    q: "Como funciona a verificação do perfil?",
    a: "Envie frente e verso de um documento (RG/CNH) em 'Documentos'. Após a aprovação, seu perfil fica verificado e visível na busca.",
  },
  {
    q: "O que é o SafeScore e por que ele importa?",
    a: "O SafeScore é o índice de confiança e segurança da sua conta no Dular — é a principal camada de proteção para empregadores e profissionais. Ele combina a verificação de documentos, o histórico de serviços, as avaliações e os registros de segurança (SOS, check-in e denúncias) para indicar o quanto cada pessoa é confiável. O SafeScore não muda a ordem em que você aparece na busca — a ordenação segue sua nota média e o número de serviços. O que ele faz é o contrário: score muito baixo, condutas graves ou denúncias confirmadas podem tirar você da busca e até restringir o uso do app. Por isso, manter seu perfil verificado e um bom histórico é o que mantém todas as interações mais seguras.",
  },
  {
    q: "Como avalio após o serviço?",
    a: "Ao confirmar a finalização do serviço, a opção de avaliação aparece automaticamente.",
  },
];
 const score=me.safeScore;
 more+=pane("score","SafeScore",'<div class="banner">Minha reputação<strong>'+balance+'</strong>'+(score?esc(faixaDoScore(score.score).label):"")+'</div>'+jump("guia","Como funciona o SafeScore")+'<h3>Histórico de pontos</h3>'+(score?.eventos.map(ev=>'<div class="tile">'+pretty(ev.tipo)+'<br>'+dateLabel(ev.createdAt)+' · '+(ev.peso>0?"+":"")+ev.peso+'</div>').join("")||empty("Sem eventos registrados.")))+
 pane("guia","Guia do SafeScore",SAFE_SCORE_GUIDE.map(x=>'<div class="tile"><strong>'+esc(x.title)+'</strong><p>'+esc(x.text)+'</p></div>').join(""))+
 pane("documentos","Verificação",'<div class="verifyHero"><i>'+glyph("ShieldCheck")+'</i><h3>Documentos e verificação</h3><p>Acompanhe a situação dos seus documentos.</p></div>'+(docs.map(x=>'<div class="tile verifyDoc">'+esc(x.docType)+' <span class="state5">'+pretty(x.decisao||x.status)+'</span><p>'+esc(x.motivoUsuario)+'</p></div>').join("")||empty("Nenhum documento enviado."))+'<p class="viewIntro">Envio de documentos desativado na homologação.</p>')+
 pane("feedback","Enviar feedback",'<p class="viewIntro feedbackIntro">Conte o que você achou do aplicativo. Para falar de um serviço ou de alguém, use a avaliação do próprio serviço.</p><div class="tile feedbackForm">'+opinion()+'</div>')+
 pane("obrigado","Feedback recebido",jump("perfil","Voltar ao perfil"))+
 pane("conta",emp?"Dados da conta":"Dados profissionais",emp?'<div class="accountHead"><span class="face">'+initials(me.nome)+'</span><strong>'+esc(me.nome)+'</strong><small>'+labels[role]+'</small></div><div class="tile accountFields">'+[["Nome completo",me.nomeCompleto||me.nome,"User"],["Telefone",me.telefone,"Phone"],["E-mail",me.email,"Mail"],["Gênero",me.genero?pretty(me.genero):"","User"]].map(([key,value,ic])=>'<div class="line"><i>'+glyph(ic??"User")+'</i><div><small>'+key+'</small><b>'+esc(value||"Não informado")+'</b></div></div>').join("")+'</div>'+jump("nome","Nome e telefone"):settings(addresses,me,role,"personal")+practice(role==="DIARISTA"?me.diaristaProfile:null,mont?me.montadorPerfil:null))+
 pane("ajuda","Suporte",heading("Fale com a gente")+jump("feedback","Enviar feedback")+heading("Perguntas frequentes")+FAQ.map(f=>'<details class="tile"><summary>'+esc(f.q)+'</summary><p>'+esc(f.a)+'</p></details>').join(""));
 if(!emp)more+=pane("carteira","Carteira",'<div class="banner">Créditos disponíveis<strong>'+(wallet?.balance??0)+'</strong></div>'+jump("ganhos","Meus ganhos")+'<div class="tile"><strong>Meu plano</strong><p>'+(plan?pretty(plan.plan)+' · '+pretty(plan.status):"Sem assinatura registrada")+'</p>'+(plan?.expiresAt?'Vencimento · '+dateLabel(plan.expiresAt):'')+'</div><p>Compras e PIX desativados na homologação.</p>');
 more+=pane("termos","Termos de uso",legalTermos())+pane("privacidade","Privacidade",legalPrivacidade())+pane("relatado","Relato registrado",jump("pedidos","Ver serviços"));
 const location=emp?(me.empregadorPerfil?.cidadeAtual||me.empregadorPerfil?.cidade):mont?me.montadorPerfil?.cidade:me.diaristaProfile?.cidade;
 const addressRow=menu("enderecos","Home","Endereço",emp?"Gerencie seus endereços cadastrados":"Seu endereço residencial");
 const safety=menu("score","ShieldCheck","SafeScore","Reputação e acompanhamento de segurança")+menu("pedidos","Warning","Reportar incidente","Botão SOS");
 const support=menu("ajuda","Help","Suporte","Fale com o Dular")+menu("feedback","MessageCircle","Enviar feedback","O que você achou do app");
 const legal=menu("termos","FileText","Termos de uso","Leia as regras da plataforma")+menu("privacidade","Lock","Privacidade","Controle seus dados");
 const state=docs[0]?.decisao||docs[0]?.status||"";
 const verification=["APROVADO","VERIFICADO","APPROVED"].includes(state)?"Verificado":["PENDING","PENDENTE"].includes(state)?"Em análise":state?pretty(state):"Verificação necessária";
 const identity=menu("documentos","FileText","Documentos e verificação",verification);
 const hero=`<div class="who5"><span class="face">${initials(me.nome)}</span><div><strong>${esc(me.nome)}</strong><small>${labels[role]}</small>${location?'<small class="profileLocation">'+glyph("MapPin")+esc(location)+'</small>':""}${emp?'<a class="profileVerification" href="#documentos">'+glyph("ShieldCheck")+esc(verification)+'</a>':""}</div></div>`;
 const statusPanel=section("Status do perfil",menu("documentos","ShieldCheck",emp?verification:verify,""));
 const profile=hero+(emp?
 section("Conta",menu("conta","User","Dados da conta","Nome completo e telefone")+identity+menu("nome","User","Nome e telefone","Edite suas informações pessoais")+addressRow)+
 section("Segurança",safety+support)+section("Privacidade",legal):
 (mont?"":statusPanel)+section("Dados profissionais",menu("conta","User","Nome, telefone e apresentação","")+
 (mont?menu("skills","Wrench","Especialidades","")+menu("work","Home","Área de atendimento","")+menu("skills","Wallet","Preços",""):menu("offer","Case","O que você oferece","")+menu("region","Home","Cidades, UF e bairros","")+menu("rates","Wallet","Valores por intensidade de serviço","")+menu("availability","Calendar","Dias e turnos",""))+
 menu("ganhos","Wallet","Carteira / Ganhos","Histórico e ganhos dos serviços")+menu("carteira","Case","Meu plano",plan?pretty(plan.plan):""))+
 section("Endereço",addressRow)+section("Documentos e segurança",identity+safety)+section(mont?"Conta, suporte e termos":"Suporte, termos e utilidades",support+legal))+logout;
 more+=pane("nome","Nome e telefone",task("profile","","Salvar",'<label>Nome<input required name="nome" value="'+esc(me.nome)+'"></label><label>Telefone<input name="telefone" type="tel"></label>'));
 more+=pane("enderecos","Meus endereços",settings(addresses,me,role,"addresses"));
 return page(`<div id="dash" data-role="${role}" class="${theme}"><div id="receipt" role="status" hidden></div><div data-view="home">${top}${body}</div>${more}
 ${emp?"":pane("agenda","Agenda",calendar,mont?"Serviços aceitos e agendados":"Seus agendamentos")}${pane("historico","Histórico",list(historyRows,"Nenhum histórico ainda"))}
 ${pane("pedidos",role==="DIARISTA"?"Serviços":"Solicitações",emp?('<div class="chips5" data-filter="kind">'+[["","Todas"],...categories].map(([v,t])=>'<button data-value="'+v+'" aria-pressed="'+(!v)+'">'+t+'</button>').join("")+'</div><div class="chips5" data-filter="state">'+[["","Todos"],["SOLICITADO","Pendentes"],["ACEITO","Aceitos"],["EM_ANDAMENTO","Em andamento"],["CONCLUIDO","Concluídos"],["CANCELADO","Cancelados"]].map(([v,t])=>'<button data-value="'+v+'" aria-pressed="'+(!v)+'">'+t+'</button>').join("")+'</div>'+[...pending,...finished].map(service).join("")+'<p id="jobsEmpty" hidden>Nenhum agendamento neste filtro.</p>'+(emp&&finished.length?jump("historico","Histórico"):"")):professionalOrders+'<p id="ordersEmpty" class="blank"></p>',emp?undefined:mont?"Pedidos recebidos para aceitar ou recusar":"Suas solicitações por categoria")}
 ${pane("perfil","Perfil",profile)}${pane("mensagens","Mensagens",messages||empty("Nenhuma conversa disponível."))}
 ${pane("avisos","Notificações",'<p>Acompanhe alertas, novidades e atualizações importantes.</p>'+tabs("news",["Todas","Não lidas","Lidas"])+(unread?task("readAll","","Marcar todas como lidas"):'<button class="newsReadAll" disabled>'+glyph("Check")+" Marcar todas como lidas</button>")+news.map(n=>'<details class="tile notificationCard" data-read="'+Number(!!n.readAt)+'" open><summary><i>'+glyph("Bell")+'</i><div><b>'+esc(n.title)+'</b><small>'+dateLabel(n.createdAt)+'</small></div>'+(n.readAt?"":'<span class="newsDot" aria-label="Não lida"></span>')+'</summary><p>'+esc(n.body)+'</p>'+(n.readAt?'':task('read',n.id,'Marcar como lida'))+'</details>').join("")+'<div class="blank newsEmpty" id="emptyNews"><i>'+glyph("Bell")+'</i><strong>Nenhuma notificação</strong><small>Quando houver novidades, elas aparecerão aqui.</small></div>')}
 <div class="dock">${nav}</div><p role="status" id="dashStatus"></p></div>`);
}

async function home(requested:string|null){
 const e=process.env;
 const urls=[e.AUTH_URL,e.NEXTAUTH_URL].filter(Boolean);
 if(!urls.length||urls.some(v=>v!==origin&&v!==origin+"/")||!e.GOOGLE_CLIENT_ID||!e.GOOGLE_CLIENT_SECRET||!(e.AUTH_SECRET||e.NEXTAUTH_SECRET))
  return page('<h1>Login indisponível</h1><p>A configuração de autenticação da homologação precisa ser conferida.</p>');
 const {auth}=await import("@/lib/auth-oauth");
 const session=await auth();
 if(!session)return page(entry());
 const id=session.user?.id;
 const {prisma}=await import("@/lib/prisma");
 const user=id?await prisma.user.findUnique({where:{id},select:{role:true,status:true}}):null;
 const role=user?.role;
 if(!role&&user?.status==="ATIVO"&&requested&&Object.hasOwn(labels,requested))return page('<h1>Confirmar perfil</h1>'+task("register","","Vincular como "+labels[requested],'<input type=hidden name=role value="'+esc(requested)+'">')+logout);
 if(!role||user?.status!=="ATIVO"||!Object.hasOwn(labels,role))return page('<h1>Perfil indisponível</h1><p>Entre com uma conta de teste ativa e com perfil definido.</p>'+logout);
 if(requested && requested!==role)return page(`<h1>Perfil já vinculado</h1><p>Esta conta pertence ao perfil ${labels[role]}. Saia para escolher outra conta ou abra seu perfil atual.</p><p><a href="/pwa/inicio">Abrir meu perfil</a></p>${logout}`);
 return dashboard(id,role);
}

export async function GET(req:Request){
 const url=new URL(req.url);
 if(process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feat/google-play-backend-359"||req.headers.get("host")!==host||url.protocol!=="https:")
  return new Response(null,{status:404});
 const send=(body:string,type:string,status=200)=>new Response(body,{status,headers:{
  "Content-Type":type+"; charset=utf-8","Cache-Control":"private, no-store",
  "Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff",
  "Content-Security-Policy":"default-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
 }});
 switch(url.pathname){
  case "/pwa":case "/pwa/":return Response.redirect(origin+start,307);
  case "/pwa/manifest.webmanifest":return send(JSON.stringify(manifest),"application/manifest+json");
  case "/pwa/version.json":return send(JSON.stringify({version:"06"}),"application/json");
  case "/pwa/sw.js":return send(worker,"application/javascript");
  case "/pwa/app.js":return send(client+flowJS,"application/javascript");
  case "/pwa/style.css":return send(css+flowCSS,"text/css");
  case start:
   try{conferirBancoDoAmbiente();return send(await home(url.searchParams.get("perfil")),"text/html")}
   catch{return send(page('<h1>Serviço indisponível</h1><p>Não foi possível carregar a homologação.</p><a href="/pwa/inicio">Tentar novamente</a>'),"text/html",503)}
  default:return new Response(null,{status:404});
 }
}

export async function POST(req:Request){
 const url=new URL(req.url);
 if(url.pathname!==start||url.protocol!=="https:"||req.headers.get("host")!==host||req.headers.get("origin")!==origin||process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feat/google-play-backend-359")return new Response(null,{status:404});
 if(req.headers.get("x-dular-action")==="service"&&req.headers.get("content-type")==="application/json"){try{const {operate}=await import("@/lib/pwaOperations");return await operate(req)}catch{return Response.json({ok:false,error:"Confira o status antes de tentar novamente."},{status:500})}}
 if(req.headers.get("content-type")!=="application/json"||req.headers.get("x-dular-action")!=="favorite")return new Response(null,{status:400});
 try{
  conferirBancoDoAmbiente();
  const {auth}=await import("@/lib/auth-oauth");
  const id=(await auth())?.user?.id;
  if(!id)return new Response(null,{status:401});
  const {target,save}=await req.json();
  if(typeof target!=="string"||!target||target.length>128||target===id||typeof save!=="boolean")return new Response(null,{status:400});
  const {prisma}=await import("@/lib/prisma");
  const ok=await prisma.$transaction(async tx=>{
   const account=await tx.user.findFirst({where:{id,role:"EMPREGADOR",status:"ATIVO"},select:{id:true}});
   if(!account)return false;
   const pro=await tx.user.findFirst({where:{id:target,status:"ATIVO",OR:[{role:"DIARISTA",diaristaProfile:{is:{ativo:true,verificacao:"VERIFICADO"}}},{role:"MONTADOR",montadorPerfil:{is:{ativo:true,verificado:true}}}]},select:{role:true}});
   if(!pro||(pro.role!=="DIARISTA"&&pro.role!=="MONTADOR"))return false;
   const key={empregadorUserId:id,profissionalUserId:target,tipo:pro.role};
   if(save)await tx.empregadorFavorito.upsert({where:{empregadorUserId_profissionalUserId_tipo:key},create:key,update:{}});
   else await tx.empregadorFavorito.deleteMany({where:key});
   return true;
  });
  return new Response(null,{status:ok?204:403});
 }catch{return new Response(null,{status:400})}
}

