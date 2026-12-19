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
    body:new URLSearchParams({csrfToken,callbackUrl:location.origin+"/pwa/inicio"})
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
`;

function page(body:string){
 return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
 <title>Dular Homologação</title><meta name="theme-color" content="#f5f5ff">
 <meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Dular HML">
 <link rel="apple-touch-icon" href="${icon}"><link rel="manifest" href="/pwa/manifest.webmanifest">
 <link rel="stylesheet" href="/pwa/style.css"><script defer src="/pwa/app.js"></script></head>
 <body><main><header><img src="${icon}" width="48" height="48" alt=""><strong>Dular</strong><span>Homologação</span></header>
 ${body}<p role="status" id="notice"></p>
 <details><summary>Instalar no iPhone</summary><ol><li>Abra esta página no Safari e toque em <b>Compartilhar</b>.</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Se aparecer, ative <b>Abrir como App</b>. Toque em <b>Adicionar</b> e entre pelo novo ícone.</li></ol></details>
 </main></body></html>`;
}
const logout='<button data-action="logout">Sair da conta</button>';
const labels:Record<string,string>={EMPREGADOR:"Empregador",DIARISTA:"Diarista",MONTADOR:"Montador"};
async function home(){
 const e=process.env;
 const urls=[e.AUTH_URL,e.NEXTAUTH_URL].filter(Boolean);
 if(!urls.length||urls.some(v=>v!==origin&&v!==origin+"/")||!e.GOOGLE_CLIENT_ID||!e.GOOGLE_CLIENT_SECRET||!(e.AUTH_SECRET||e.NEXTAUTH_SECRET))
  return page('<h1>Login indisponível</h1><p>A configuração de autenticação da homologação precisa ser conferida.</p>');
 const {auth}=await import("@/lib/auth-oauth");
 const session=await auth();
 if(!session)return page('<h1>Seus serviços,<br>em um só lugar.</h1><p>Consulte seus agendamentos e acompanhe o andamento de cada serviço.</p><section><b>Entrar no Dular</b><p>Use uma conta de teste já vinculada ao perfil de Empregador, Diarista ou Montador.</p><button data-action="login">Continuar com Google</button></section>');
 const id=session.user?.id;
 const {prisma}=await import("@/lib/prisma");
 const user=id?await prisma.user.findUnique({where:{id},select:{role:true,status:true}}):null;
 const role=user?.role;
 if(!role||user?.status!=="ATIVO"||!Object.hasOwn(labels,role))return page('<h1>Perfil indisponível</h1><p>Entre com uma conta de teste ativa e com perfil definido.</p>'+logout);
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
   try{conferirBancoDoAmbiente();return send(await home(),"text/html")}
   catch{return send(page('<h1>Serviço indisponível</h1><p>Não foi possível carregar a homologação.</p><a href="/pwa/inicio">Tentar novamente</a>'),"text/html",503)}
  default:return new Response(null,{status:404});
 }
}
