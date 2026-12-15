import {test} from "node:test";
import assert from "node:assert/strict";
import {guide} from "./guide.js";
test("offline guide covers the mobile question and leaves product details to the catalog",()=>{
  assert.match(guide("你们公司能做什么"),/软包电池原型/);
  assert.match(guide("What can you do?"),/materials/);
  assert.match(guide("从扣式到软包"),/电极/);
  assert.equal(guide("JF-EL-103"),"");
});
