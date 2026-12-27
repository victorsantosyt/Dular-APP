import test from 'node:test';
import assert from 'node:assert/strict';
import {BlobNotFoundError} from '@vercel/blob';
import {makeHandler} from '../api/testadores.mjs';
const base={nome:'Pessoa Teste',email:'pessoa@example.org',cidade:'Água Boa',perfil:'diarista',modelo:'Samsung A32',versao:'14',whatsapp:'',adulto:true,android:true,disponibilidade:true,consentimento:true,website:''};
const official='dular-landing.vercel.app';
const attempt=async({body=base,headers={},method='POST',env={VERCEL_ENV:'production',BLOB_READ_WRITE_TOKEN:'mock'},verdict={isBot:false,isHuman:true,isVerifiedBot:false,bypassed:false},error=false,full=false,existing=false}={})=>{
 let calls=[],status,payload;
 const storage={head:async()=>{calls.push('head');if(!existing)throw new BlobNotFoundError();},list:async()=>{calls.push('list');return{blobs:[],hasMore:full}},put:async(key,value,options)=>{calls.push('put');assert.equal(options.access,'private');assert.equal(options.allowOverwrite,false);assert.equal(options.ttlDays,90);assert.equal(JSON.parse(value).status,'pendente');}};
 let res={setHeader(){},status(n){status=n;return this},json(v){payload=v;return this}};
 await makeHandler({verify:async()=>{calls.push('verify');if(error)throw Error('mock');return verdict},storage,env})({method,headers:{host:official,origin:'https://'+official,'content-type':'application/json','sec-fetch-site':'same-origin',...headers},body},res);
 return {status,payload,calls};
};
for(const [name,options,status] of [
 ['GET não lê dados',{method:'GET'},405],
 ['origem ausente',{headers:{origin:undefined}},403],
 ['origem externa',{headers:{origin:'https://other.example'}},403],
 ['host não oficial',{headers:{host:'other.example',origin:'https://other.example'}},403],
 ['contexto cross-site',{headers:{'sec-fetch-site':'cross-site'}},403],
 ['formulário direto',{headers:{'content-type':'application/x-www-form-urlencoded'}},415],
 ['conteúdo grande',{headers:{'content-length':'4097'}},413],
 ['bytes UTF-8 grandes',{body:{...base,pad:'é'.repeat(2200)}},413],
 ['JSON malformado',{body:'{'},400],
 ['markup',{body:{...base,nome:'<script>abc</script>'}},400],
 ['fórmula',{body:{...base,nome:'+SUM(1,2)'}},400],
 ['preview sem escrita',{env:{VERCEL_ENV:'preview',VERCEL_URL:'preview.vercel.app'},headers:{host:'preview.vercel.app',origin:'https://preview.vercel.app'}},503],
 ['email reservado produção',{body:{...base,email:'teste-dular@example.invalid'}},400]
])test(name,async()=>{const r=await attempt(options);assert.equal(r.status,status);assert.deepEqual(r.calls,[])});
for(const [name,verdict] of [['bot',{isBot:true,isHuman:false}],['bot verificado',{isBot:false,isHuman:true,isVerifiedBot:true}],['bypass',{isBot:false,isHuman:true,bypassed:true}],['resposta incompleta',{isHuman:true}]])test(name,async()=>{let r=await attempt({verdict});assert.equal(r.status,403);assert.deepEqual(r.calls,['verify'])});
test('erro verificação não grava',async()=>{let r=await attempt({error:true});assert.equal(r.status,503);assert.deepEqual(r.calls,['verify'])});
test('humano validado grava privado',async()=>{let r=await attempt();assert.equal(r.status,200);assert.deepEqual(r.calls,['verify','head','list','put'])});
test('duplicata não sobrescreve',async()=>{let r=await attempt({existing:true});assert.equal(r.status,200);assert.deepEqual(r.calls,['verify','head'])});
test('limite não grava',async()=>{let r=await attempt({full:true});assert.equal(r.status,409);assert.deepEqual(r.calls,['verify','head','list'])});
test('probe preview validado sem escrita',async()=>{let r=await attempt({env:{VERCEL_ENV:'preview',VERCEL_URL:'preview.vercel.app'},headers:{host:'preview.vercel.app',origin:'https://preview.vercel.app'},body:{...base,nome:'Teste Sintético Dular',email:'teste-dular@example.invalid'}});assert.equal(r.status,200);assert.deepEqual(r.calls,['verify'])});

test('novo domínio autorizado, origem correspondente e BotID',async()=>{let r=await attempt({headers:{host:'dularapp.vercel.app',origin:'https://dularapp.vercel.app'}});assert.equal(r.status,200);assert.deepEqual(r.calls,['verify','head','list','put'])});
test('domínios cruzados bloqueados',async()=>{let r=await attempt({headers:{host:'dularapp.vercel.app',origin:'https://dular-landing.vercel.app'}});assert.equal(r.status,403);assert.deepEqual(r.calls,[])});
test('desenvolvimento não toca armazenamento',async()=>{let r=await attempt({env:{VERCEL_ENV:'development',BLOB_READ_WRITE_TOKEN:'mock'}});assert.equal(r.status,403);assert.deepEqual(r.calls,[])});
