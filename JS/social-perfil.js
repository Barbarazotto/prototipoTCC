(async function(){
 const status=document.getElementById('statusVinculos'), b=document.getElementById('vincularGoogle'), f=document.getElementById('vincularFacebook');
 if(f){f.hidden=true;f.style.display='none';} if(!b||!status)return;
 TripSocialAuth.verificarRetornoSocial();
 async function carregar(){
 b.disabled=true;status.textContent='';
 try{
 const [r,c]=await Promise.all([TripAuth.apiFetch('/auth/identidades'),TripAuth.apiFetch('/auth/sociais/status')]);if(!r.ok||!c.ok)throw Error();
 const dados=await r.json(),config=await c.json(),google=dados.provedores.find(p=>p.provedor==='google');
 b.textContent=google?'Desvincular Google':'Vincular Google';
 status.textContent=google?'Google conectado: '+google.email_provedor:(!config.google?.disponivel?'Google temporariamente indisponível.':'Nenhuma conta Google vinculada.');
 const pode=dados.tem_senha_local||dados.provedores.length>1;
 b.disabled=google?!pode:!config.google?.disponivel;
 if(google&&!pode)status.textContent+=' Defina uma senha local antes de desvincular.';
 b.onclick=async()=>{if(b.disabled)return;if(!google){location.assign(TripAuth.API_URL+'/auth/google/vincular');return;}
 if(!await TripAvisos.confirmar({titulo:'Desvincular Google?',mensagem:'Você continuará acessando sua conta por outro método.'}))return;
 b.disabled=true;try{const res=await TripAuth.apiFetch('/auth/identidades/google',{method:'DELETE'});if(!res.ok)throw Error();await carregar();}catch{status.textContent='Não foi possível desvincular Google.';b.disabled=false;}};
 }catch{status.textContent='Não foi possível consultar as contas conectadas.';}
 } await carregar();
})();
