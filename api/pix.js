function validCPF(c){
 if(!/^\d{11}$/.test(c)||/^(\d)\1+$/.test(c))return false
 return [9,10].every(n=>c.slice(0,n).split('').reduce((s,d,i)=>s+d*(n+1-i),0)*10%11%10===Number(c[n]))
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const fail=n=>res.status(n).json({ok:false})
 if(req.method!=='POST')return fail(405)
 if(req.headers['content-type']?.split(';')[0]!=='application/json')return fail(415)
 const {plan,key,nome,email,cpf,aceite}=req.body||{}
 const prices={vitalicio:779.90,lux:597,digital:497}
 if(![plan,key,nome,email,cpf].every(x=>typeof x==='string'&&x.length<=150)
 ||!Object.hasOwn(prices,plan)||!/^([a-f0-9]{8}-[a-f0-9-]{27})$/.test(key)
 ||(plan==='vitalicio'&&aceite!==true))return fail(400)
 const generatedName=nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-'’]/g,' ').trim().replace(/\s+/g,' ')
 const generatedDocument=cpf.replace(/[. -]/g,'')
 if(!validCPF(generatedDocument)||!/^\S+@[^@\s]+\.\S+$/.test(email)||!/^[a-z]+( [a-z]+)+$/i.test(generatedName))return fail(400)
 const {NEXUM_ORIGIN:origin,NEXUM_CHAT_ID:id,NEXUM_CREDENTIAL:token}=process.env
 if(!origin||!id||!token)return fail(503)
 const amount=prices[plan],externalReference=plan+'-'+key
 try{
 const r=await fetch('https://api.botnexumpay.com/api/public/pix/create',{
 method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),
 headers:{Origin:origin,'Content-Type':'application/json','X-API-Chat-Id':id,'X-API-Credential':token,'Idempotency-Key':externalReference},
 body:JSON.stringify({amount,generatedName,generatedEmail:email,generatedDocument,externalReference})
 })
 const data=await r.json()
 if(!r.ok||!data.ok||Number(data.amount)!==amount||!data.qr_code_text||!data.qr_code_base64)return fail(502)
 return res.status(200).json({image:data.qr_code_base64.replace(/^data:image\/png;base64,/,''),code:data.qr_code_text})
 }catch{return fail(502)}
}
