export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'POST only'});
 const key=process.env.GEMINI_API_KEY;if(!key)return res.status(503).json({error:'Missing GEMINI_API_KEY'});
 const {error,lang}=req.body||{};if(!error||typeof error!=='object'||JSON.stringify(error).length>12000)return res.status(400).json({error:'Invalid data'});
 const prompt=`你是 APA 7 初學者助理。根據錯誤資料 ${JSON.stringify(error)}，論文語言 ${lang==='en'?'英文':'中文'}，以繁體中文提供提示。hint 限100字，不透露原句、頁碼或作者姓名。wrong、correct 各為對應規則的全新虛構例子，英文關卡使用英文例句。不要 Markdown。`;
 try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',responseSchema:{type:'OBJECT',properties:{hint:{type:'STRING'},wrong:{type:'STRING'},correct:{type:'STRING'}},required:['hint','wrong','correct']}}})});if(!r.ok)return res.status(r.status).json({error:'Gemini request failed'});const d=await r.json();const out=JSON.parse(d.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text||'').join(''));return res.status(200).json(out)}catch{return res.status(502).json({error:'Gemini response unavailable'})}
}
