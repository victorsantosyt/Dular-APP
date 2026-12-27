import { gateAdmin } from '@/lib/adminGate';
import { makeTestadoresStore, csvAprovados, STATUS, TestadorErro, type StatusTestador } from '@/lib/adminTestadores';
const headers={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const json=(body:unknown,status=200)=>Response.json(body,{status,headers});
const fail=(e:unknown)=> e instanceof TestadorErro ? json({ok:false,error:e.message},e.status) : json({ok:false,error:'Não foi possível consultar ou salvar as inscrições.'},503);
type Gate = (req: Request) => Promise<{error?: Response; auth?: {role: "ADMIN"; userId: string}}> ;
export function makeTestadoresHandlers(gate: Gate=gateAdmin,store=makeTestadoresStore()) {
  async function GET(req:Request) {
    try {
      const g=await gate(req); if (g.error || g.auth?.role !== "ADMIN") return json({ok:false,error:'Acesso restrito ao administrador.'},g.error?.status ?? 403);
      const data=await store.listar();
      if (new URL(req.url).searchParams.get('formato')==='csv') {
        return new Response(csvAprovados(data.registros),{headers:{...headers,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="dular-testadores-aprovados.csv"'}});
      }
      return json({ok:true,...data});
    }catch(e){return fail(e);}
  }
  async function PATCH(req:Request) {
    try {
      const g=await gate(req); if (g.error || g.auth?.role !== "ADMIN") return json({ok:false,error:'Acesso restrito ao administrador.'},g.error?.status ?? 403);
      const origin=new URL(req.url).origin;
      if (req.headers.get('origin')!==origin || (req.headers.get('sec-fetch-site') && req.headers.get('sec-fetch-site')!=='same-origin')) return json({ok:false,error:'Origem não autorizada.'},403);
      if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers.get('content-type')??'')) return json({ok:false,error:'Formato inválido.'},415);
      if (Number(req.headers.get('content-length')??'0')>1024) return json({ok:false,error:'Solicitação inválida.'},413);
      const body=await req.text(); if(Buffer.byteLength(body,'utf8')>1024) return json({ok:false,error:'Solicitação inválida.'},413);
      let data: unknown; try{data=JSON.parse(body);}catch{return json({ok:false,error:'Dados inválidos.'},400);}
      if(!data||typeof data!=='object'||Array.isArray(data))return json({ok:false,error:'Dados inválidos.'},400);
      const {id,status,revisao}=data as Record<string,unknown>;
      if(typeof id!=='string'||typeof revisao!=='string'||!STATUS.includes(status as StatusTestador))return json({ok:false,error:'Dados inválidos.'},400);
      await store.decidir(id,status as StatusTestador,revisao);return json({ok:true});
    }catch(e){return fail(e);}
  }
  return {GET,PATCH};
}
