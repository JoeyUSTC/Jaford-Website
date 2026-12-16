import {test} from "node:test";
import assert from "node:assert/strict";
import {mountAsk} from "./ui.js";

// Only the DOM operations used by the conversation. No browser or network.
function element() {
  const children=[];
  return {
    value:"", textContent:"", children, style:{}, scrollHeight:36,
    get childElementCount(){return children.length;},
    setAttribute(){}, removeAttribute(){}, focus(){}, scrollIntoView(){},
    addEventListener(name,fn){this["on"+name]=fn;},
    append(...nodes){children.push(...nodes);},
    replaceChildren(...nodes){children.splice(0,children.length,...nodes);},
    classList:{add(){},remove(){}}
  };
}

function fixture(t) {
  const input=element(),form=element(),clear=element(),log=element(),submit=element();
  const controls={"textarea":input,"form":form,".ask-clear":clear,".ask-response":log};
  const panel=element();
  panel.querySelector=selector=>controls[selector];
  form.querySelector=()=>submit;
  form.requestSubmit=()=>{form.pending=form.onsubmit({preventDefault(){}});};
  const anchor={before(node){assert.equal(node,panel);}};
  globalThis.document={createElement:tag=>tag==="section"?panel:element()};
  t.after(()=>{delete globalThis.document;});
  const calls=[];
  t.mock.method(globalThis,"fetch",(url,options)=>{
    const pending=Promise.withResolvers();
    calls.push({url,body:JSON.parse(options.body),signal:options.signal,fail:()=>pending.resolve(Response.json({error:"upstream"},{status:503})),finish:answer=>{
      pending.resolve(Response.json({answer,refs:[],model:"gpt-6-luna",
        usage:{input_tokens:14235,output_tokens:324,output_tokens_details:{reasoning_tokens:100}}}));
    }});
    return pending.promise;
  });
  const dispose=mountAsk({querySelectorAll:()=>[],querySelector:()=>anchor},{type:"home"},()=>{});
  t.after(dispose);
  const type=value=>{input.value=value;input.oninput?.();};
  const enter=(options={})=>{
    let prevented=false;
    input.onkeydown({key:"Enter",preventDefault(){prevented=true;},...options});
    return prevented;
  };
  return {panel,log,clear,form,enter,type,calls,input};
}

function text(node){
  return [node.textContent,...node.children.map(text)].join(" ");
}

test("minimal chat hides metadata and respects newlines and composition",async t=>{
  const {panel,log,form,enter,type,calls}=fixture(t);
  assert.match(panel.innerHTML,/Ask Jaford/);
  assert.doesNotMatch(panel.innerHTML,/full catalog|gpt-6|luna|ask-usage|ask-model|ask-examples/i);
  assert.equal(calls.length,0);
  type("钠离子电池\n双面极片");
  assert.equal(enter({shiftKey:true}),false);
  assert.equal(enter({isComposing:true}),false);
  assert.equal(enter({keyCode:229}),false);
  assert.equal(calls.length,0);
  assert.equal(enter(),true);
  assert.equal(calls.length,1);
  assert.equal(calls[0].url,"/api/ask");
  assert.equal(calls[0].body.question,"钠离子电池\n双面极片");
  calls[0].finish("请确认所需尺寸。");
  await form.pending;
  assert.match(text(log),/请确认所需尺寸/);
  assert.doesNotMatch(text(log),/gpt-6|luna|tokens|14,?235|324|reasoning/i);
});

test("clear aborts pending work and keeps late replies out of the next chat",async t=>{
  const {log,clear,form,enter,type,calls}=fixture(t);
  type("First");enter();calls[0].finish("One");await form.pending;
  type("Second");enter();
  const pending=form.pending;
  assert.deepEqual(calls[1].body.history,[{question:"First",answer:"One"}]);
  clear.onclick();
  assert.equal(calls[1].signal.aborted,true);
  assert.equal(log.childElementCount,0);
  type("New");enter();
  assert.deepEqual(calls[2].body.history,[]);
  calls[1].finish("Late");await pending;
  calls[2].finish("Fresh");await form.pending;
  assert.match(text(log),/Fresh/);
  assert.doesNotMatch(text(log),/First|Second|Late/);
});

test("errors keep the question editable without exposing diagnostic codes",async t=>{
  const {form,enter,type,calls,input,log}=fixture(t);
  type("هل تقدمون خدمات الطلاء؟");enter();calls[0].fail();await form.pending;
  assert.equal(input.value,calls[0].body.question);
  assert.doesNotMatch(text(log),/upstream|503/);
  type("Another request");enter();type("Existing draft");
  calls[1].fail();await form.pending;
  assert.equal(input.value,"Existing draft");
});
