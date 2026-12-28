const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const modal=$('dialog'),form=$('form'),msg=$('#aviso'),submit=$('form button'),bag=$('#mrv2-bag')
const cards=all('.r1p__card'),dots=all('.r1p__dot')
dots.forEach((d,i)=>d.onclick=()=>cards[i].scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'}))
$('.r1p__grid').onscroll=()=>dots.forEach((d,i)=>d.setAttribute('aria-selected',Math.abs(cards[i].getBoundingClientRect().left+cards[i].offsetWidth/2-innerWidth/2)<cards[i].offsetWidth/2))
all('.mrv2__bagbtn').forEach(b=>b.onclick=()=>{bag.hidden=false;$('.mrv2__x').focus()})
bag.onclick=e=>{if(e.target===bag||e.target.closest('.mrv2__x'))bag.hidden=true}
document.onkeydown=e=>{if(e.key==='Escape')bag.hidden=true}
let plan,key
all('.r1p__cta').forEach((a,i)=>a.onclick=e=>{
 e.preventDefault()
 plan=['vitalicio','lux','digital'][i]
 key=crypto.randomUUID()
 $('#titulo').textContent=cards[i].querySelector('.r1p__logo').alt
 $('#total').textContent=cards[i].querySelector('.mrv2__valor').textContent+' Pagamento único à vista via Pix'
 $('#termos').hidden=i!==0
 $('form input[type=checkbox]').required=i===0
 form.reset();form.hidden=false;$('#pix').hidden=true;msg.textContent=''
 modal.showModal()
})
$('#fechar').onclick=()=>modal.close()
modal.oncancel=e=>{if(submit.disabled)e.preventDefault()}
form.oninput=()=>{key=crypto.randomUUID()}
form.onsubmit=async e=>{
 e.preventDefault()
 const phone=$('input[type=tel]').value.replace(/\D/g,'')
 if(!/^[1-9]\d{9,10}$/.test(phone)){msg.textContent='Confira o telefone com DDD.';return}
 submit.disabled=$('#fechar').disabled=true
 msg.textContent='Gerando Pix…'
 try{
 const body=JSON.stringify({...Object.fromEntries(new FormData(form)),plan,key,aceite:$('form input[type=checkbox]').checked})
 form.inert=true
 const r=await fetch('/api/pix',{method:'POST',headers:{'Content-Type':'application/json'},body})
 if(r.status===400){msg.textContent='Confira o nome completo, e-mail e CPF.';return}
 if(!r.ok)throw Error()
 const data=await r.json()
 $('#qr').src='data:image/png;base64,'+data.image
 $('textarea').value=data.code
 form.hidden=true;$('#pix').hidden=false;msg.textContent='Pix gerado. A cobrança ainda precisa ser paga no banco.'
 }catch{msg.textContent='Não foi possível gerar o Pix. Tente novamente em instantes.'}
 finally{form.inert=false;submit.disabled=$('#fechar').disabled=false}
}
$('#copiar').onclick=async()=>{
 try{await navigator.clipboard.writeText($('textarea').value);msg.textContent='Código copiado!'}
 catch{$('textarea').select();msg.textContent='Copie o código selecionado.'}
}
