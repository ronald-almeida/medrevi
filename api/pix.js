function validCPF(c){
  if(!/^\d{11}$/.test(c)||/^(\d)\1+$/.test(c))return false
  return [9,10].every(n=>c.slice(0,n).split('').reduce((s,d,i)=>s+d*(n+1-i),0)*10%11%10===Number(c[n]))
}

module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  const fail=(n,reason)=>res.status(n).json({ok:false,...(reason?{reason}:{})})

  if(req.method!=='POST')return fail(405)
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return fail(415)

  const {plan,key,nome,email,cpf}=req.body||{}
  const prices={vitalicio:779.90,lux:597,digital:497}

  if(![plan,key,nome,email,cpf].every(x=>typeof x==='string'&&x.length<=150)
    ||!Object.hasOwn(prices,plan)||!/^([a-f0-9]{8}-[a-f0-9-]{27})$/.test(key)
  )return fail(400)

  const generatedName=nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-'’]/g,' ').trim().replace(/\s+/g,' ')
  const generatedDocument=cpf.replace(/[. -]/g,'')
  if(!validCPF(generatedDocument)||!/^\S+@[^@\s]+\.\S+$/.test(email)||!/^[a-z]+( [a-z]+)+$/i.test(generatedName))return fail(400)

  const {NEXUM_ORIGIN:origin,NEXUM_CHAT_ID:id,NEXUM_CREDENTIAL:token}=process.env
  if(!origin||!id||!token)return fail(503)

  const amount=prices[plan],externalReference=plan+'-'+key

  try{
    const r=await fetch('https://api.botnexumpay.com/api/public/pix/create',{
      method:'POST',
      redirect:'error',
      signal:AbortSignal.timeout(15000),
      headers:{
        Origin:origin,
        'Content-Type':'application/json',
        'X-API-Chat-Id':id,
        'X-API-Credential':token,
        'Idempotency-Key':externalReference
      },
      body:JSON.stringify({amount,generatedName,generatedEmail:email,generatedDocument,externalReference})
    })

    const data=await r.json()
    console.log('NEXUM_RAW_RESPONSE:', r.status, JSON.stringify(data))

    const payload=data?.data||data?.pix||data
    const code=payload?.qr_code_text||payload?.qr_code||payload?.qrcode||payload?.emv||payload?.copy_paste||payload?.payload||data?.qr_code_text||''
    const rawImage=payload?.qr_code_base64||payload?.qrcode_base64||payload?.qr_code_image||payload?.base64||data?.qr_code_base64||''

    if(!r.ok||data?.ok===false||!code){
      console.error('NEXUM_VALIDATION_FAILED:',{status:r.status,ok:data?.ok,hasCode:Boolean(code),hasImage:Boolean(rawImage)})
      return fail(502)
    }

    let image=rawImage.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/,'')

    // Se a NexumPay não mandou a imagem, gera o QR Code em Base64 automaticamente a partir do code
    if(!image && code){
      try{
        const qrRes=await fetch(`https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=10&data=${encodeURIComponent(code)}`,{
          signal:AbortSignal.timeout(8000)
        })
        if(qrRes.ok){
          const buf=Buffer.from(await qrRes.arrayBuffer())
          image=buf.toString('base64')
        }
      }catch(qrErr){
        console.error('QR_FALLBACK_ERROR:',qrErr?.message||qrErr)
      }
    }

    return res.status(200).json({
      ok:true,
      image,
      code
    })
  }catch(err){
    console.error('NEXUM_FETCH_ERROR:',err?.message||err)
    return fail(502)
  }
}
