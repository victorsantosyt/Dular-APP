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
const icon = "/brand/dular-mark.png";
const start = "/pwa/inicio";
const manifest = {
  id: "/pwa/inicio", name: "Dular Homologação", short_name: "Dular HML",
  start_url: start, scope: "/pwa/", display: "standalone", lang: "pt-BR",
  background_color: "#f5f5ff", theme_color: "#f5f5ff",
  icons: [{ src: icon, type: "image/png", sizes: "256x256" }],
};

// A tela offline é estática. Nunca armazenar cookies, HTML autenticado ou respostas de API.
const worker = `
self.addEventListener("install",e=>e.waitUntil(self.skipWaiting()));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",event=>{
 const r=event.request,u=new URL(r.url);
 if(r.mode!=="navigate"||u.origin!==self.location.origin||u.pathname!=="/pwa/inicio")return;
 event.respondWith(fetch(r).catch(()=>new Response(
 '<!doctype html><html lang="pt-BR"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dular</title><body style="font:18px system-ui;margin:15vh 9%;color:#272256;background:#f5f5ff"><h1>Sem conexão</h1><p>Conecte-se à internet para consultar seus serviços.</p><a href="/pwa/inicio">Tentar novamente</a></body></html>',
 {headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}})));
});`;

const client = `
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

if("serviceWorker" in navigator)navigator.serviceWorker.register("/pwa/sw.js",{scope:"/pwa/"}).catch(()=>{});
if(navigator.standalone||matchMedia("(display-mode: standalone)").matches)document.querySelector("details").hidden=true;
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
document.querySelectorAll("[data-filter]").forEach(btn=>btn.onclick=()=>{
 document.querySelectorAll("[data-filter]").forEach(x=>x.setAttribute("aria-pressed",String(x===btn)));
 let count=0;
 document.querySelectorAll("article").forEach(x=>{x.hidden=btn.dataset.filter!=="todos"&&x.dataset.group!==btn.dataset.filter;if(!x.hidden)count++});
 document.querySelector("#empty").hidden=count>0;
});`;


const icons:Record<string,string>={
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
 Case:"M2 7h20v14H2zM8 7V3h8v4M7 7v14m10-14v14",
 Back:"M20 12H4m7-7-7 7 7 7"
};
function glyph(key:string){return '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>'}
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
`;

function page(body:string){
 return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
 <title>Dular Homologação</title><meta name="theme-color" content="#f5f5ff">
 <meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Dular HML">
 <link rel="apple-touch-icon" href="${icon}"><link rel="manifest" href="/pwa/manifest.webmanifest">
 <link rel="stylesheet" href="/pwa/style.css"><script defer src="/pwa/app.js"></script></head>
 <body><div id="splash" aria-label="Dular">${art(0,"splashArt")}</div><main>${body.includes('id="flow"')?"":`<header><img src="${icon}" width="48" height="48" alt=""><strong>Dular</strong><span>Homologação</span></header>`}
 ${body}${body.includes('id="flow"')?"":'<p role="status" id="notice"></p>'}
 <details><summary>Instalar no iPhone</summary><ol><li>Abra esta página no Safari e toque em <b>Compartilhar</b>.</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Se aparecer, ative <b>Abrir como App</b>. Toque em <b>Adicionar</b> e entre pelo novo ícone.</li></ol></details>
 </main></body></html>`;
}
const logout='<button data-action="logout">Sair da conta</button>';
const labels:Record<string,string>={EMPREGADOR:"Empregador",DIARISTA:"Diarista",MONTADOR:"Montador"};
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
 if(!role||user?.status!=="ATIVO"||!Object.hasOwn(labels,role))return page('<h1>Perfil indisponível</h1><p>Entre com uma conta de teste ativa e com perfil definido.</p>'+logout);
 if(requested && requested!==role)return page(`<h1>Perfil já vinculado</h1><p>Esta conta pertence ao perfil ${labels[role]}. Saia para escolher outra conta ou abra seu perfil atual.</p><p><a href="/pwa/inicio">Abrir meu perfil</a></p>${logout}`);
 const where=role==="EMPREGADOR"?{clientId:id}:role==="DIARISTA"?{diaristaId:id}:{montadorId:id};
 const rows=await prisma.servico.findMany({where:{...where,status:{not:"RASCUNHO"}},select:{tipo:true,data:true,status:true},orderBy:{data:"desc"},take:50});
 const cards=rows.map(r=>{
  const done=["RECUSADO","CANCELADO","FINALIZADO","CONCLUIDO"].includes(r.status);
  const fmt=(value:string)=>value.toLowerCase().replaceAll("_"," ").replace(/^./,c=>c.toUpperCase());
  return `<article data-group="${done?"fim":"aberto"}"><div><b>${fmt(r.tipo)}</b><br><small>${r.data.toLocaleDateString("pt-BR",{timeZone:"UTC"})}</small></div><span>${fmt(r.status)}</span></article>`;
 }).join("");
 return page(`<small>${labels[role]}</small><h1>Meus serviços</h1><p>Até 50 serviços mais recentes por data.</p>
 <nav><button data-filter="todos" aria-pressed="true">Todos</button><button data-filter="aberto" aria-pressed="false">Abertos</button><button data-filter="fim" aria-pressed="false">Encerrados</button></nav>
 ${cards}<p id="empty" ${cards?"hidden":""}>Nenhum serviço nesta lista.</p>${logout}`);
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
  case "/pwa/sw.js":return send(worker,"application/javascript");
  case "/pwa/app.js":return send(client,"application/javascript");
  case "/pwa/style.css":return send(css,"text/css");
  case start:
   try{conferirBancoDoAmbiente();return send(await home(url.searchParams.get("perfil")),"text/html")}
   catch{return send(page('<h1>Serviço indisponível</h1><p>Não foi possível carregar a homologação.</p><a href="/pwa/inicio">Tentar novamente</a>'),"text/html",503)}
  default:return new Response(null,{status:404});
 }
}
