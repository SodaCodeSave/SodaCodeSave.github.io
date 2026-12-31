import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { eligible, readPost, renderTranslation, run, translate, validateBody, segmentMarkdown, translateSegmented } from "./translate-posts.mjs";

const raw = [
  "---", "title: 测试标题", "published: 2026-12-25", "description: 测试说明",
  "tags: [AI, Test]", "image: ./cover.png", "coverAdaptive: true", "category: 技巧",
  "draft: false", "lang: zh_CN", "freshness: current",
  "lastVerified: 2026-12-26", "applicableVersion: 版本 1",
  "updateHistory: |", "  2026-12-26 更新", "---", "",
  "# 测试标题", "", "测试说明 **重点** 和 `npm test`。",
  "", "![图片](./cover.png)", "", "[链接](https://example.org/a(b)?x=1)",
  "", "::github{repo=\"owner/repo\"}", "", "- :lobe{icon=\"DeepSeek-color\"} 列表",
  "", "````js", "console.log('中文代码')", "```", "````", "",
  "| 字段 | 数值 |", "| --- | --- |", "| 数量 | 123 |", "",
  "> [!NOTE]", "> 测试说明", "", "$x^2$",
].join("\n") + "\n";
const post = readPost(raw);
const words = { 测试标题: "Test title", 测试说明: "Test description", 技巧: "Tips", 版本: "Version", 更新: "Updated", 重点: "Important", 和: "and", 图片: "Image", 链接: "Link", 列表: "List", 字段: "Field", 数值: "Value", 数量: "Count", "。": "." };
function english(text) { for (const [word, translation] of Object.entries(words)) text = text.replaceAll(word, translation); return text; }
const env = { TRANSLATION_API_KEY: "private-test-secret-not-a-real-key" };
function mock(fn) {
  return async (url, options) => {
    assert.equal(url, "https://ai.anmc.cn/v1/chat/completions");
    assert.equal(options.headers.Authorization, "Bearer " + env.TRANSLATION_API_KEY);
    assert.equal(options.redirect, "error");
    const payload = JSON.parse(options.body);
    assert.equal(payload.model, "gpt-6-luna");
    const input = JSON.parse(payload.messages[1].content);
    assert.equal(JSON.stringify(input).includes(env.TRANSLATION_API_KEY), false);
    const output = { metadata: Object.fromEntries(Object.entries(input.metadata).map(([key, value])=>[key,english(value)])), body: english(input.body) };
    return new Response(JSON.stringify({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify(fn ? fn(output) : output) } }] }), { status: 200 });
  };
}
const args = {endpoint:"https://ai.anmc.cn/v1/chat/completions", model:"gpt-6-luna", key:env.TRANSLATION_API_KEY};

test("public Chinese eligibility, excluding drafts and English siblings", () => {
  assert.equal(eligible(post,"nested/a.md"),true);
  assert.equal(eligible({...post,metadata:{...post.metadata,draft:true}},"a.md"),false);
  assert.equal(eligible({...post,metadata:{...post.metadata,lang:"en"}},"a.md"),false);
  assert.equal(eligible(post,"a.en.md"),false);
});
test("mock API preserves metadata, nested fence, directives, links, image paths, math, tables", async () => {
  const translated = readPost(await translate(raw,"nested/a.md",{...args, request:mock()}));
  assert.equal(translated.metadata.title,"Test title");
  assert.equal(translated.metadata.lang,"en");
  assert.equal(translated.metadata.translationOf,"nested/a.md");
  assert.equal(translated.metadata.translationModel,"gpt-6-luna");
  assert.equal(translated.metadata.translationRequestedModel,"gpt-6-luna");
  assert.equal(translated.metadata.translationModelReported,false);
  assert.equal(translated.metadata.translationSourceSha,createHash("sha256").update(raw).digest("hex"));
  for(const name of ["tags","published","image","coverAdaptive","freshness","lastVerified","draft"]) assert.deepEqual(translated.metadata[name], post.metadata[name]);
  assert.match(translated.body,/console\.log\('中文代码'\)/);
  assert.match(translated.body,/!\[Image\]\(\.\/cover\.png\)/);
  assert.match(translated.body,/::github\{repo="owner\/repo"\}/);
  validateBody(post.body,translated.body);
});
test("provider model provenance uses reported API ID, never model-generated metadata", async () => {
  const request = async (...args) => {
    const response = await mock()(...args);
    const payload = await response.json();
    return new Response(JSON.stringify({...payload,model:"gpt-6-luna-2026-12"}));
  };
  const translated = readPost(await translate(raw,"nested/a.md",{...args,request}));
  assert.equal(translated.metadata.translationModel,"gpt-6-luna-2026-12");
  assert.equal(translated.metadata.translationRequestedModel,"gpt-6-luna");
  assert.equal(translated.metadata.translationModelReported,true);
  const input = { metadata: Object.fromEntries(["title","description","category","updateHistory","applicableVersion"].map(key=>[key,english(post.metadata[key])])),body: translated.body };
  const sample = readPost(renderTranslation(raw,"nested/a.md",input,{model:"Dot sample"}));
  assert.equal(sample.metadata.translationModel,"Dot sample");
  assert.equal(sample.metadata.translationRequestedModel,undefined);
  assert.equal(sample.metadata.translationModelReported,undefined);
});
test("reject altered protected marker or additional HTML", async () => {
  await assert.rejects(translate(raw,"a.md",{...args,request:mock(out=>({...out,body:out.body.replace(/SODA_TRANSLATION_\w+_END/,"lost")}))}));
  await assert.rejects(translate(raw,"a.md",{...args,request:mock(out=>({...out,body:out.body+"\n<script>alert(1)</script>\n"}))}));
});
test("reject missing table row, changed link/code and unsolicited frontmatter", async () => {
  assert.throws(()=>validateBody(post.body,post.body.replace("123","123").replace("| 数量 | 123 |\n","")));
  assert.throws(()=>validateBody(post.body,post.body.replace("https://example.org","https://example.com")));
  assert.throws(()=>validateBody(post.body,post.body.replace("npm test","npm install")));
  await assert.rejects(translate(raw,"a.md",{...args,request:mock(out=>({...out,metadata:{...out.metadata,draft:true}}))}));
});
test("reject a copied Chinese source as untranslated", () => {
  assert.throws(() => renderTranslation(raw, "a.md", { metadata: Object.fromEntries(["title","description","category","updateHistory","applicableVersion"].map(key=>[key,post.metadata[key]])), body: post.body }));
});
test("reject key echo or truncation",async()=>{
  await assert.rejects(translate(raw,"a.md",{...args,request:mock(out=>({...out,body:out.body+env.TRANSLATION_API_KEY}))}));
  await assert.rejects(translate(raw,"a.md",{...args,request:async()=>new Response(JSON.stringify({choices:[{finish_reason:"length",message:{content:"{}"}}]}))}));
});
test("incremental generation, cache restored across builds, no key, changed source and failed refresh",async(t)=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),"soda-translate-test-"));t.after(()=>rm(dir,{recursive:true,force:true}));
  const postsDir=path.join(dir,"posts"),cacheDir=path.join(dir,"cache");await mkdir(path.join(postsDir,"nested"),{recursive:true});
  const source=path.join(postsDir,"nested/a.md"),output=path.join(postsDir,"nested/a.en.md");
  await writeFile(source,raw);await writeFile(path.join(postsDir,"draft.md"),raw.replace("draft: false","draft: true"));
  await writeFile(path.join(postsDir,"english.md"),raw.replace("lang: zh_CN","lang: en"));
  let calls=0;const request=(...args)=>{calls++;return mock()(...args)};const logs=[];
  const options={postsDir,cacheDir,env,request,log:s=>logs.push(s)};
  assert.deepEqual(await run(options),{generated:1,cached:0,skipped:2,failed:0});
  const generated=await readFile(output,"utf8");assert.equal(await readFile(source,"utf8"),raw);
  await rm(output); assert.equal((await run({...options,env:{}})).cached,1);assert.equal(await readFile(output,"utf8"),generated);assert.equal(calls,1);
  await rm(output);await writeFile(source,raw.replace("数量","字段"));
  assert.equal((await run({...options,env:{}})).skipped,3);
  await assert.rejects(readFile(output));
  assert.equal((await run({...options,retryOptions:{sleep:async()=>{}},request:async()=>new Response("error "+env.TRANSLATION_API_KEY,{status:502})})).failed,1);
  await assert.rejects(readFile(output));assert.equal(logs.join("").includes(env.TRANSLATION_API_KEY),false);
  const state=await run({...options,only:"nested/a.md"});assert.equal(state.generated,1);assert.equal(calls,2);assert.equal((await readdir(cacheDir)).length,2);
  assert.equal((await run({...options,only:"nested/a.md"})).cached,1);
  await assert.rejects(run({...options,only:"../a.md"}));
});

const localized = {
  "zh-tw": { words:{ 測試:"測試",测试:"測試",标题:"標題",说明:"說明",技巧:"技巧",版本:"版本",更新:"更新",重点:"重點",图片:"圖片",链接:"連結",列表:"清單",字段:"欄位",数值:"數值",数量:"數量" }, lang:"zh-TW", prompt:"Taiwan" },
  ja: { words:{ 测试标题:"テストのタイトル",测试说明:"テストの説明",技巧:"ヒント",版本:"バージョン",更新:"更新しました",重点:"重要な点",和:"と",图片:"画像",链接:"リンク",列表:"リスト",字段:"項目",数值:"値",数量:"数量", "。":"。" }, lang:"ja", prompt:"Japanese" },
};
function localeMock(locale, fail=false) {
  const fixture=localized[locale];
  const convert = text => {
    for(const [from,to] of Object.entries(fixture.words)) text=text.replaceAll(from,to);
    return text;
  };
  return async (url,options)=>{
    assert.equal(url,"https://ai.anmc.cn/v1/chat/completions");
    if(fail) return new Response("Provider unavailable",{status:503});
    const payload=JSON.parse(options.body);
    assert.match(payload.messages[0].content,new RegExp(fixture.prompt));
    assert.equal(payload.model,"gpt-6-luna");
    const input=JSON.parse(payload.messages[1].content);
    const metadata=Object.fromEntries(Object.entries(input.metadata).map(([key,v])=>[key,convert(v)]));
    const body=convert(input.body);
    return new Response(JSON.stringify({model:"gpt-6-luna",choices:[{finish_reason:"stop",message:{content:JSON.stringify({metadata,body})}}]}));
  };
}

test("Taiwan Traditional Chinese and Japanese preserve all source attributes, counts and protected syntax",async()=>{
  for(const locale of ["zh-tw","ja"]){
    const output=readPost(await translate(raw,"nested/a.md",{...args,locale,request:localeMock(locale)}));
    assert.equal(output.metadata.lang,localized[locale].lang);
    assert.equal(output.metadata.translationLocale,locale);
    assert.equal(output.metadata.translationOf,"nested/a.md");
    assert.equal(output.metadata.translationSourceSha,createHash("sha256").update(raw).digest("hex"));
    assert.equal(output.metadata.translationModel,"gpt-6-luna");
    assert.equal(output.metadata.translationRequestedModel,"gpt-6-luna");
    assert.equal(output.metadata.translationModelReported,true);
    assert.equal(output.metadata.image,post.metadata.image);
    assert.equal(output.metadata.published,post.metadata.published);
    assert.match(output.body,/123/);
    assert.match(output.body,/console\.log\('中文代码'\)/);
    validateBody(post.body,output.body);
    assert.throws(()=>renderTranslation(raw,"nested/a.md",{
      metadata:Object.fromEntries(["title","description","category","updateHistory","applicableVersion"].map(key=>[key,output.metadata[key]])),
      body:output.body.replace("123","456")
    },{locale}));
  }
  assert.equal(eligible(post,"a.zh-tw.md"),false);
  assert.equal(eligible(post,"a.ja.md"),false);
  assert.equal(eligible({...post,metadata:{...post.metadata,lang:"zh-TW"}},"a.md"),false);
});

test("three locales have isolated caches and failures; legacy v2 English migrates without API",async(t)=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),"soda-translate-locales-")); t.after(()=>rm(dir,{recursive:true,force:true}));
  const postsDir=path.join(dir,"posts"),cacheDir=path.join(dir,"cache");await mkdir(postsDir);
  await writeFile(path.join(postsDir,"a.md"),raw);
  const options={postsDir,cacheDir,env,log:()=>{}};
  let calls=0;
  const request=(...args)=>{calls++;return mock()(...args)};
  assert.equal((await run({...options,locale:"en",request})).generated,1);
  // Reproduce exact old v2 English output and key from the user's earlier preview.
  const legacy=(await readFile(path.join(postsDir,"a.en.md"),"utf8")).replace(/^translationLocale: en\n/m,"");
  const [legacyKey]=await readdir(cacheDir);
  await writeFile(path.join(cacheDir,legacyKey),legacy);
  await rm(path.join(postsDir,"a.en.md"));
  assert.equal((await run({...options,locale:"en",request,env:{}})).cached,1);
  assert.equal(calls,1);
  assert.equal(readPost(await readFile(path.join(postsDir,"a.en.md"),"utf8")).metadata.translationLocale,"en");
  assert.equal((await run({...options,locale:"zh-tw",request:localeMock("zh-tw")})).generated,1);
  const tw=await readFile(path.join(postsDir,"a.zh-tw.md"),"utf8");
  assert.equal((await run({...options,locale:"ja",request:localeMock("ja",true)})).failed,1);
  await assert.rejects(readFile(path.join(postsDir,"a.ja.md")));
  assert.equal(await readFile(path.join(postsDir,"a.zh-tw.md"),"utf8"),tw);
  assert.equal((await run({...options,locale:"ja",request:localeMock("ja")})).generated,1);
  assert.equal((await readdir(cacheDir)).length,3);
  for(const locale of ["en","zh-tw","ja"]){
    await rm(path.join(postsDir,`a.${locale}.md`));
    assert.equal((await run({...options,locale,env:{}})).cached,1);
    assert.equal(readPost(await readFile(path.join(postsDir,`a.${locale}.md`),"utf8")).metadata.translationLocale,locale);
  }
  await assert.rejects(run({...options,locale:"../../etc/passwd"}));
  assert.equal(await readFile(path.join(postsDir,"a.md"),"utf8"),raw);
});

test("Japanese equivalent CJK counter conversion preserves Arabic versions, dates and prices",()=>{
  const source=raw.replace("测试说明 **重点**","三个字段，3 个项目，2026-12-26，版本 2.6.0，价格 123 元。测试说明 **重点**");
  const parsed=readPost(source);
  const input=Object.fromEntries(["title","description","category","updateHistory","applicableVersion"].map(key=>[key,parsed.metadata[key]]));
  const body=parsed.body.replace("三个字段，3 个项目，2026-12-26，版本 2.6.0，价格 123 元。测试说明 **重点**","次の3つの項目、3 個のプロジェクト、2026-12-26、バージョン 2.6.0、価格 123 元。テストの説明 **重要な点**");
  const result={metadata:{...input,title:"テストのタイトル"},body};
  assert.doesNotThrow(()=>renderTranslation(source,"a.md",result,{locale:"ja"}));
  for(const [from,to] of [["3つ","4つ"],["3 個","4 個"],["2026-12-26","2026-12-27"],["2.6.0","2.7.0"],["価格 123","価格 124"],["3つ","3 ドル"]]){
    assert.throws(()=>renderTranslation(source,"a.md",{...result,body:body.replace(from,to)},{locale:"ja"}),/Numeric values changed/);
  }
});

test("segmented fallback reconstructs every immutable Markdown element and metadata", async () => {
  const source=readPost(raw);
  const segment=segmentMarkdown(source.body);
  assert.equal(segment.restore(segment.fragments),source.body);
  const request=async (_url,options)=>{
     const input=JSON.parse(JSON.parse(options.body).messages[1].content);
     assert.ok(Array.isArray(input));
     assert.ok(!input.some(s=>s.includes("npm test") || s.includes("SODA_TRANSLATION_")));
     return new Response(JSON.stringify({model:"gpt-6-luna",choices:[{finish_reason:"stop",message:{content:JSON.stringify(input.map(english))}}]}));
  };
  const translated=readPost(await translateSegmented(raw,"a.md",{...args,request}));
  assert.equal(translated.metadata.title,"Test title");
  assert.match(translated.body,/\| Count \| 123 \|/);
  validateBody(source.body,translated.body);
});
test("both actual dense Chinese posts round-trip with preserved syntax",async()=>{
  for(const file of ["AI/WorkBuddy-T3Code.md","AI/Various-Free-AIs.md"]){
    const raw=await readFile(new URL("../src/content/posts/"+file,import.meta.url),"utf8");
    const source=readPost(raw).body;
    const segments=segmentMarkdown(source);
    assert.ok(segments.fragments.length>30);
    assert.equal(segments.restore(segments.fragments),source);
  }
});

test("HTTP/network retries respect bounded backoff without leaking response data",async()=>{
 const {requestTranslationJson,TranslationRequestError}=await import("./translation-request.mjs");
 const delays=[],signals=[];
 let calls=0;
 const request=async (_url,options)=>{
   signals.push(options.signal);calls++;
   if(calls===1)return new Response("secret",{status:429,headers:{"Retry-After":"3"}});
   if(calls===2)return new Response("secret",{status:503});
   if(calls===3)throw new TypeError("should-not-leak");
   return new Response(JSON.stringify({ok:true}));
 };
 assert.deepEqual(await requestTranslationJson(request,"https://example.com",{method:"POST"},{sleep:async ms=>delays.push(ms),random:()=>0}),{ok:true});
 assert.deepEqual(delays,[3000,2000,4000]);assert.equal(new Set(signals).size,4);
 for(const status of [400,401,403]){
   calls=0;
   await assert.rejects(requestTranslationJson(async()=>{calls++;return new Response("private-secret",{status})},"https://example.com",{},{sleep:async()=>{}}),e=>e instanceof TranslationRequestError&&e.status===status&&!e.message.includes("private-secret"));
   assert.equal(calls,1);
 }
 calls=0;
 await assert.rejects(requestTranslationJson(async()=>{calls++;return new Response("private-secret",{status:503})},"https://example.com",{},{sleep:async()=>{}}),e=>e.status===503);
 assert.equal(calls,4);
});

test("valid segmented fragments survive a failed request and resume only missing text",async(t)=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),"soda-fragments-"));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const partialCacheFile=path.join(dir,"partial.json");
  let calls=0, firstMissing;
  const first=async(_url,options)=>{
    const input=JSON.parse(JSON.parse(options.body).messages[1].content);calls++;
    if(calls>1)return new Response("private",{status:401});
    firstMissing=input[0];
    const output=input.map((value,i)=>i===0?null:english(value));
    return new Response(JSON.stringify({model:"gpt-6-luna",choices:[{finish_reason:"stop",message:{content:JSON.stringify(output)}}]}));
  };
  await assert.rejects(translateSegmented(raw,"a.md",{...args,request:first,partialCacheFile,retryOptions:{sleep:async()=>{}}}));
  const requested=[];
  const second=async(_url,options)=>{
    const input=JSON.parse(JSON.parse(options.body).messages[1].content);requested.push(...input);
    return new Response(JSON.stringify({model:"gpt-6-luna",choices:[{finish_reason:"stop",message:{content:JSON.stringify(input.map(english))}}]}));
  };
  const translated=readPost(await translateSegmented(raw,"a.md",{...args,request:second,partialCacheFile}));
  assert.deepEqual(requested,[firstMissing]);assert.equal(translated.metadata.title,"Test title");validateBody(post.body,translated.body);
});


test("relaxed publishing accepts localized numeric and formatting expressions",async()=>{
  const original="---\ntitle: 测试标题\npublished: 2026-12-25\ndraft: false\nlang: zh_CN\n---\n\n每天 100 万 Token。\n";
  const calls=[];
  const request=async(_url,opts)=>{
    const input=JSON.parse(JSON.parse(opts.body).messages[1].content);
    calls.push(input);
    const output=input.map(s=>s.includes("100 万")?"One million tokens per day.":"Test title");
    return new Response(JSON.stringify({model:"gpt-6-luna",choices:[{finish_reason:"stop",message:{content:JSON.stringify(output)}}]}));
  };
  const result=readPost(await translateSegmented(original,"a.md",{...args,request}));
  assert.match(result.body,/One million tokens per day/);
  assert.equal(calls.length,1);
});


test("quiet writings never reach the model, even with explicit target or a pre-existing translation", async(t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "soda-quiet-test-"));
  t.after(() => rm(dir, { recursive:true, force:true }));
  const postsDir = path.join(dir,"posts"), cacheDir = path.join(dir,"cache");
  await mkdir(postsDir,{recursive:true});
  const quiet = raw.replace("category: 技巧", "category: ' 负能量 '");
  const old = await translate(raw, "quiet.md", {...args, request:mock()});
  await writeFile(path.join(postsDir,"quiet.md"),quiet);
  await writeFile(path.join(postsDir,"quiet.en.md"),old);
  let requests=0;
  const request=async()=>{requests++;throw new Error("unexpected request")};
  for(const locale of ["en","zh-tw","ja"]) {
    assert.deepEqual(await run({postsDir, cacheDir, only:"quiet.md", locale, env, request, log:()=>{}}), {generated:0,cached:0,skipped:1,failed:0});
  }
  assert.equal(await readFile(path.join(postsDir,"quiet.en.md"),"utf8"),old);
  await assert.rejects(readFile(path.join(postsDir,"quiet.ja.md")));
  assert.equal(eligible(readPost(quiet),"quiet.md"),false);
  await assert.rejects(translate(quiet,"quiet.md",{...args,request}),/Quiet writings/);
  await assert.rejects(translateSegmented(quiet,"quiet.md",{...args,request}),/Quiet writings/);
  assert.equal(requests,0);
  assert.deepEqual(await readdir(cacheDir),[]);
});
