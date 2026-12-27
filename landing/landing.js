// Analytics is not installed. Preserve the existing visitor choice without
// loading remote scripts or sending form data.
(() => {
  const key='dular_cookie_consent',banner=document.getElementById('cookie-banner');
  let consent=null;
  try { consent=localStorage.getItem(key); } catch {}
  if(consent!=='accepted'&&consent!=='declined') banner.hidden=false;
  for(const [id,value] of [['cookie-accept','accepted'],['cookie-decline','declined']]){
    document.getElementById(id).addEventListener('click',()=>{try{localStorage.setItem(key,value);}catch{}banner.hidden=true;});
  }
})();
