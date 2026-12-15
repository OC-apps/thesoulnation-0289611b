import { describe, expect, test } from "bun:test";
import { handleCommunity } from "../src/lib/lfg-community.server";
const endpoint="https://example.test/api/lfg-community";
const invite="https://chat.whatsapp.com/FakeTestInviteNotARealGroup";
const env={SUPABASE_URL:"https://test.invalid",LFG_AUTH_PUBLISHABLE_KEY:"sb_publishable_fake_test",LFG_COMMUNITY_WHATSAPP_URL:invite};
const no=async()=>false;
const yes=async()=>true;
const token="fake.jwt.for.testing.not.real";
const get=()=>new Request(endpoint);
const post=(authorization?:string,origin="https://example.test")=>new Request(endpoint,{method:"POST",headers:{origin,...(authorization?{authorization}:{})}});
describe("optional community access",()=>{
 test("public bootstrap never leaks invitation and is not cached",async()=>{
  const result=await handleCommunity(get(),env,no);
  const body=await result.json();
  expect(body.enabled).toBe(true);
  expect(JSON.stringify(body)).not.toContain(invite);
  expect(result.headers.get("cache-control")).toContain("no-store");
 });
 test("missing config leaves matchmaking independent",async()=>{
  const result=await handleCommunity(get(),{...env,LFG_COMMUNITY_WHATSAPP_URL:""},no);
  expect(await result.json()).toEqual({enabled:false});
 });
 test("rejects public request and forged/unverified bearer",async()=>{
  expect((await handleCommunity(post(),env,yes)).status).toBe(401);
  expect((await handleCommunity(post("Bearer "+token),env,no)).status).toBe(401);
 });
 test("blocks cross-origin access",async()=>{
  expect((await handleCommunity(post("Bearer "+token,"https://evil.test"),env,yes)).status).toBe(403);
 });
 test("verified session unlocks invite",async()=>{
  const result=await handleCommunity(post("Bearer "+token),env,yes);
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual({url:invite});
 });
 test("rejects any non-WhatsApp link or accidental secret key",async()=>{
  const result=await handleCommunity(get(),{...env,LFG_COMMUNITY_WHATSAPP_URL:"https://chat.whatsapp.com.evil.test/abc123456"},yes);
  expect(await result.json()).toEqual({enabled:false});
  const secret=await handleCommunity(get(),{...env,LFG_AUTH_PUBLISHABLE_KEY:"sb_secret_fake"},yes);
  expect(await secret.json()).toEqual({enabled:false});
 });
});
