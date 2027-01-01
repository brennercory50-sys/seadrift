import test from "node:test";
import assert from "node:assert/strict";
import { inquiryId, insertInquiry, deliverAlert } from "../lib/content/inquiry-delivery.ts";
import type { Message } from "../lib/content/types.ts";

const fixture: Message = { id: inquiryId("party","12345678-1234-4234-8234-123456789abc"), kind:"party",name:"TEST Guest",email:"guest@example.invalid",message:"TEST inquiry",createdAt:"2026-12-25T00:00:00Z",status:"new" };
test("stable inquiry identity deduplicates retries and preserves saved details", () => {
  const first = insertInquiry([],fixture);
  assert.equal(first.length,1);
  assert.equal(insertInquiry(first,{...fixture,createdAt:"2026-12-25T00:00:05Z"}),first);
  assert.throws(()=>insertInquiry(first,{...fixture,message:"different"}));
  assert.throws(()=>inquiryId("contact","missing"));
});
test("temporary mail failure retries once", async () => {
  let attempts=0;
  const result=await deliverAlert(async()=>{attempts++;return attempts===1?{ok:false,status:503}:{ok:true,status:200}},async()=>{});
  assert.equal(result.status,"accepted"); assert.equal(result.attempts,2);
});
test("permanent rejection does not retry, and repeated failure remains failed", async () => {
  assert.equal((await deliverAlert(async()=>({ok:false,status:400}),async()=>{})).attempts,1);
  const result=await deliverAlert(async()=>{throw Error("fixture")},async()=>{});
  assert.equal(result.attempts,2);assert.equal(result.status,"failed");
});
