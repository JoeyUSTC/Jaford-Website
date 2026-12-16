// Synthetic histories exercise the actual Worker request builder without any outbound traffic.
import {test} from "node:test";
import assert from "node:assert/strict";
import {catalog} from "./catalog.mjs";
import {fullCatalog} from "./full-catalog.mjs";
import {askModel} from "./model.mjs";
import {sections} from "./full.mjs";
const dialogues={
  ar:[
    ["نريد تجنّب خطوة طلاء الأقطاب في مختبرنا. ماذا تقترحون؟","ما كيمياء البطارية التي تعملون عليها؟"],
    ["إنها بطارية أيون الصوديوم، ونحتاج إلى قطب موجب من نوع NFPP.","هل تريدون الطلاء على وجه واحد أم على الوجهين؟"],
    ["على الوجهين، بمقاس 80 × 60 مم.","JF-ES-102 هو الخيار المطلي على الوجهين من NFPP. لم يُذكر هذا المقاس."],
    ["هل يتوفر هذا المقاس من النوع نفسه؟","يجب تأكيد المقاس عبر طلب عرض سعر."],
    ["هل المقاس المنشور للنوع الآخر ينطبق عليه؟","لا، المقاس المنشور يخص JF-ES-103 من نوع P2."],
    ["كم سعر عشرين قطعة ومتى تصل إلى القاهرة؟"]
  ],
  zh:[
    ["我做钠离子电池，想要双面 P2 正极片，现成的多大？","JF-ES-103 的公开尺寸是 7.5 × 5.4 cm。"],
    ["我的夹具需要 80 × 60 mm。","你希望确认能否定制这个尺寸吗？"],
    ["那款能做这个尺寸吗？","JF-ES-103 没有公布这个尺寸，需要询盘确认能否定制。"],
    ["如果换成双面 NFPP 呢？","JF-ES-102 是双面 NFPP，未列尺寸。"],
    ["能按 P2 的尺寸下单吗？","两种材料不能套用规格，需要另行确认。"],
    ["我要 20 片，多少钱，上海多久能收到？"]
  ],
  en:[
    ["Compare your two sodium-ion hard carbons for a first-cycle efficiency study.","JF-RC-236 and JF-RC-237 have reported initial efficiencies of 90.94% and 90.7%."],
    ["Which one has more capacity above 0 V?","JF-RC-237 reports 365.7 mAh/g versus 326.3 mAh/g for JF-RC-236."],
    ["Is the higher capacity grade guaranteed to exceed 360 mAh/g?","No. The reference for JF-RC-237 is at least 345 mAh/g."],
    ["What if I care more about the first-cycle efficiency?","JF-RC-236 has a slightly higher reported result. Both have a reference of at least 88%."],
    ["Can I count on 90% from every lot?","The public data do not guarantee 90% for every lot."],
    ["How much for 500 g of that one and can it arrive in Singapore by Friday?"]
  ]
};
const rows=catalog(),data=fullCatalog(rows);
const env={OPENAI_API_KEY:"offline",DB:{prepare:()=>({bind:()=>({first:()=>true})})}};
for(const [lang,turns] of Object.entries(dialogues))test(lang+" sends every turn with the full catalog",async()=>{
  const history=[];
  for(const [question,answer] of turns){
    const req=new Request("https://review.invalid/api/ask",{method:"POST",
      headers:{"content-type":"application/json",origin:"https://review.invalid","oai-authenticated-user-id":"test"},
      body:JSON.stringify({question,history,mode:"full"})});
    let sent;
    const res=await askModel(req,env,rows,async(_,o)=>{
      if(o.method==="GET")return Response.json({data:[{id:"gpt-6-luna"}]});
      sent=JSON.parse(o.body);
      return Response.json({status:"completed",output:[{type:"message",content:[{type:"output_text",text:"offline"}]}]});
    },data);
    assert.equal(res.status,200);
    assert.equal(sent.model,"gpt-6-luna");
    assert.equal(sent.instructions,sections(data).join(""));
    assert.equal(sent.input.length,history.length*2+1);
    assert.equal(sent.input.at(-1).content,question);
    history.push({question,answer});
  }
});
