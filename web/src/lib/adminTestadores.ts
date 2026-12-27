import { createHash } from 'node:crypto';
import { list, head, get, put, BlobNotFoundError, BlobPreconditionFailedError } from '@vercel/blob';

const PREFIX = 'inscricoes-v1/';
const ID = /^[a-f0-9]{64}$/;
const EMAIL = /^[A-Za-z0-9][A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]*@[A-Za-z0-9.-]+\.[A-Za-z0-9-]+$/;
const TEST_EMAIL = 'teste-dular-recrutamento@example.org';
const DAY = 86_400_000;
export const META_TESTADORES = 15;
export const STATUS = ['pendente', 'aprovado', 'recusado'] as const;
export type StatusTestador = typeof STATUS[number];
export type Inscricao = {
  nome: string; email: string; cidade: string; perfil: 'empregador' | 'diarista' | 'montador';
  modelo: string; versao: string; whatsapp: string | null; inscritoEm: string;
  status: StatusTestador; adulto: true; android: true; disponibilidade: true;
  consentimento: true; versaoConsentimento: string; decisaoEm?: string;
};
export type Testador = Inscricao & { id: string; revisao: string };
export type ListaTestadores = { registros: Testador[]; ignorados: number };
export class TestadorErro extends Error { constructor(public status: number, message: string) { super(message); } }
const validText = (v: unknown, n: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= n && !/[\u0000-\u001f\u007f-\u009f<>\u202a-\u202e\u2066-\u2069]/.test(v);
const validDate = (v: unknown): v is string => typeof v === 'string' && Number.isFinite(Date.parse(v));
export function parseInscricao(raw: unknown, id: string): Inscricao | null {
  if (!ID.test(id) || !raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (!validText(r.nome,100) || !validText(r.email,254) || !EMAIL.test(r.email) || r.email !== r.email.toLowerCase() ||
    createHash('sha256').update(r.email).digest('hex') !== id || r.email === TEST_EMAIL || r.email.endsWith('.invalid') ||
    /^teste interno\s*[—-]/i.test(r.nome) || !validText(r.cidade,80) || !validText(r.modelo,80) || !validText(r.versao,30) ||
    !['empregador','diarista','montador'].includes(String(r.perfil)) || !STATUS.includes(r.status as StatusTestador) ||
    !(r.whatsapp === null || validText(r.whatsapp,24) && /^[+\d\s()-]+$/.test(r.whatsapp)) ||
    !validDate(r.inscritoEm) || !validText(r.versaoConsentimento,40) || r.adulto !== true || r.android !== true || r.disponibilidade !== true || r.consentimento !== true) return null;
  return {nome:r.nome,email:r.email,cidade:r.cidade,perfil:r.perfil as Inscricao['perfil'],modelo:r.modelo,versao:r.versao,whatsapp:r.whatsapp,inscritoEm:r.inscritoEm,status:r.status as StatusTestador,adulto:true,android:true,disponibilidade:true,consentimento:true,versaoConsentimento:r.versaoConsentimento,...(validDate(r.decisaoEm)?{decisaoEm:r.decisaoEm}:{})};
}
export function ttlRestante(expira: Date | undefined, inscritoEm: string, agora: number): number {
  // Reescrever reinicia o TTL. Nunca prorrogar a expiração existente ou o prazo original.
  const original = Date.parse(inscritoEm) + 90 * DAY;
  const limite = Math.min(expira?.getTime() ?? original, original);
  const ttl = Math.floor((limite - agora) / DAY) - 1;
  if (!Number.isFinite(ttl) || ttl < 1 || ttl > 89) throw new TestadorErro(409,'Inscrição próxima da expiração ou com data inválida.');
  return ttl;
}
export function csvAprovados(rows: Testador[]): string {
  const emails = [...new Set(rows.filter(r=>r.status === 'aprovado' && EMAIL.test(r.email) && r.email!==TEST_EMAIL && !r.email.endsWith('.invalid')).map(r=>r.email))].sort();
  return emails.length ? emails.join('\r\n') + '\r\n' : '';
}
const sdk = {list,head,get,put};
export function makeTestadoresStore(storage: typeof sdk = sdk, env: Record<string,string|undefined> = process.env, now = Date.now) {
  function config() {
    // Nunca usar o token padrão de outro projeto/store. Preview e dev não acessam os cadastros reais.
    if (env.VERCEL_ENV !== 'production' || env.VERCEL_PROJECT_ID !== 'prj_jVWt8VChWLAl6WOSvu1oSYBLV8lv' || env.DULAR_TESTADORES_ENABLED !== '1' || !env.TESTADORES_BLOB_READ_WRITE_TOKEN) throw new TestadorErro(503,'Armazenamento de testadores ainda não habilitado.');
    return {token:env.TESTADORES_BLOB_READ_WRITE_TOKEN};
  }
  async function read(id: string, token: string) {
    if (!ID.test(id)) throw new TestadorErro(400,'Inscrição inválida.');
    const pathname = PREFIX + id + '.json';
    try {
      const meta = await storage.head(pathname,{token});
      if (meta.size > 8192 || meta.pathname !== pathname || (meta.expiresAt && meta.expiresAt.getTime() <= now())) return null;
      const result = await storage.get(pathname,{token,access:'private',useCache:false});
      if (!result || result.statusCode!==200 || !result.stream || result.blob.etag !== meta.etag) throw new TestadorErro(409,'Inscrição alterada; atualize a lista.');
      const raw = await new Response(result.stream).text();
      if (Buffer.byteLength(raw,'utf8') > 8192) return null;
      let parsed: unknown; try { parsed=JSON.parse(raw); } catch { return null; }
      const record = parseInscricao(parsed,id);
      if (!record || now() >= Date.parse(record.inscritoEm)+90*DAY) return null;
      return {record,meta,pathname};
    } catch (e) { if (e instanceof BlobNotFoundError) return null; throw e; }
  }
  async function listar(): Promise<ListaTestadores> {
    const {token}=config();
    const {blobs,hasMore} = await storage.list({token,prefix:PREFIX,limit:100});
    if (hasMore || blobs.length>100) throw new TestadorErro(503,'Volume de inscrições acima do limite de revisão.');
    const registros: Testador[]=[]; let ignorados=0;
    // Lotes limitados evitam dezenas de consultas sequenciais ou rajada sem controle.
    for (let offset=0; offset<blobs.length; offset+=6) {
      const batch=await Promise.all(blobs.slice(offset,offset+6).map(async blob=>{
        const match=blob.pathname.match(/^inscricoes-v1\/([a-f0-9]{64})\.json$/);
        if (!match?.[1]) return null;
        const row=await read(match[1],token);
        return row?{...row.record,id:match[1],revisao:row.meta.etag}:null;
      }));
      for(const row of batch) {if(row) registros.push(row);else ignorados++;}
    }
    registros.sort((a,b)=>Date.parse(b.inscritoEm)-Date.parse(a.inscritoEm));
    return {registros,ignorados};
  }
  async function decidir(id:string,status:StatusTestador,revisao:string) {
    if (!ID.test(id) || !STATUS.includes(status) || !validText(revisao,200)) throw new TestadorErro(400,'Dados da decisão inválidos.');
    const {token}=config(); const row=await read(id,token);
    if (!row) throw new TestadorErro(404,'Inscrição indisponível.');
    if (row.meta.etag!==revisao) throw new TestadorErro(409,'Inscrição alterada; atualize a lista.');
    if (row.record.status===status) return;
    try {
      await storage.put(row.pathname,JSON.stringify({...row.record,status,decisaoEm:new Date(now()).toISOString()}),{token,access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:true,ifMatch:revisao,ttlDays:ttlRestante(row.meta.expiresAt,row.record.inscritoEm,now()),cacheControlMaxAge:60});
    } catch(e) { if (e instanceof BlobPreconditionFailedError) throw new TestadorErro(409,'Inscrição alterada; atualize a lista.'); throw e; }
  }
  return {listar,decidir};
}
