import {initBotId} from 'botid/client/core';
initBotId({protect:[{path:'/api/testadores',method:'POST',advancedOptions:{checkLevel:'basic'}}]});
const form=document.getElementById('form'),submit=document.getElementById('submit'),message=document.getElementById('message');
form.addEventListener('submit',async(event)=>{
  event.preventDefault();message.textContent='';
  if(!form.reportValidity()) {message.textContent='Confira os campos obrigatórios antes de continuar.';return;}
  const data=Object.fromEntries(new FormData(form));
  for(const field of ['adulto','android','disponibilidade','consentimento']) data[field]=data[field]==='on';
  submit.disabled=true; submit.textContent='Enviando…';
  try{
    const response=await fetch('/api/testadores',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)});
    const result=await response.json().catch(()=>({erro:'Não foi possível verificar o envio. Atualize a página e tente novamente.'}));
    if(!response.ok||result.recebido!==true)throw new Error(result.erro||'Não foi possível enviar. Tente novamente.');
    form.reset();document.getElementById('form-start').hidden=true;const success=document.getElementById('success');success.hidden=false;success.focus();success.scrollIntoView({block:'start'});
  }catch(error){message.textContent=error.name==='TimeoutError'||error.message==='Failed to fetch'?'Não foi possível conectar. Confira sua internet e tente novamente.':error.message;}
  finally{submit.disabled=false;submit.textContent='Enviar inscrição →';}
});
