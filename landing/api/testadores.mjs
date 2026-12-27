import {put, list, head, BlobNotFoundError} from '@vercel/blob';
import {createHash} from 'node:crypto';
import {checkBotId} from 'botid/server';
import {validate} from '../lib/inscricao.mjs';

const PREFIX='inscricoes-v1/';
const MAX=60;
const OFFICIAL=new Set(['dularapp.vercel.app','dular-landing.vercel.app']);
const reply=(res,status,body)=>{res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');return res.status(status).json(body);};

export function makeHandler({verify=checkBotId,storage={put,list,head},env=process.env}={}) {
  return async (req,res)=>{
    if(req.method!=='POST'){res.setHeader('Allow','POST');return reply(res,405,{erro:'Método não permitido.'});}
    const preview=env.VERCEL_ENV==='preview';
    const host=req.headers.host;
    const allowed=preview?host===env.VERCEL_URL:env.VERCEL_ENV==='production'&&OFFICIAL.has(host);
    if(!host||!allowed||req.headers.origin!=='https://'+host||
      (req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))return reply(res,403,{erro:'Origem não autorizada.'});
    if(!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(String(req.headers['content-type']||'')))return reply(res,415,{erro:'Formato inválido.'});
    let data;
    try{if(Number(req.headers['content-length']||0)>4096)return reply(res,413,{erro:'Inscrição muito grande.'});data=typeof req.body==='string'?JSON.parse(req.body):req.body;if(Buffer.byteLength(JSON.stringify(data),'utf8')>4096)return reply(res,413,{erro:'Inscrição muito grande.'});}catch{return reply(res,400,{erro:'Não foi possível ler os dados.'});}
    const record=validate(data);
    if(!record)return reply(res,400,{erro:'Confira os campos obrigatórios, o telefone e as confirmações.'});
    const isProbe=preview&&record.email==='teste-dular@example.invalid'&&record.nome==='Teste Sintético Dular';
    if(record.email.endsWith('.invalid')&&!isProbe)return reply(res,400,{erro:'Informe um e-mail Google válido.'});
    if(env.VERCEL_ENV!=='production'&&!isProbe)return reply(res,503,{erro:'Inscrições abertas somente na página oficial.'});
    // Always verify on the server before reading/writing private application data.
    // Never trust headers claiming a human; only the platform verification result.
    try {
      const verdict=await verify({developmentOptions:{isDevelopment:false},advancedOptions:{checkLevel:'basic'}});
      if(verdict.isBot!==false||verdict.isHuman!==true||verdict.isVerifiedBot||verdict.bypassed)return reply(res,403,{erro:'Não foi possível confirmar a segurança do envio. Atualize a página e tente novamente.'});
    }catch{return reply(res,503,{erro:'Verificação temporariamente indisponível. Tente novamente mais tarde.'});}
    // The isolated preview can verify the browser flow but can never touch data.
    if(isProbe)return reply(res,200,{recebido:true});
    if(!env.BLOB_READ_WRITE_TOKEN)return reply(res,503,{erro:'Inscrições temporariamente indisponíveis. Tente mais tarde.'});
    const key=PREFIX+createHash('sha256').update(record.email).digest('hex')+'.json';
    try {
      try{await storage.head(key);return reply(res,200,{recebido:true});}catch(error){if(!(error instanceof BlobNotFoundError))throw error;}
      const {blobs,hasMore}=await storage.list({prefix:PREFIX,limit:MAX});
      if(blobs.length>=MAX||hasMore)return reply(res,409,{erro:'As vagas de inscrição foram preenchidas. Acompanhe o Dular para novas oportunidades.'});
      await storage.put(key,JSON.stringify({...record,inscritoEm:new Date().toISOString(),status:'pendente'}),{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:false,ttlDays:90});
      return reply(res,200,{recebido:true});
    }catch{
      try{await storage.head(key);return reply(res,200,{recebido:true});}catch{}
      return reply(res,503,{erro:'Não foi possível salvar sua inscrição. Tente novamente mais tarde.'});
    }
  };
}
export default makeHandler();
