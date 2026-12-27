import assert from "node:assert/strict";
import {test} from "node:test";
import {mkdtemp,rm} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {collectStrings, extractStrings, validateBatch, generateLocale} from "./translate-toolbox.mjs";

test("extracts only marked UI copy, metadata and stable error messages",async () => {
  assert.deepEqual(extractStrings('t("新按钮"); t("已替换 {count} 处。", {count}); const privateValue = "不是文案"; new Error("出错")'),["新按钮","已替换 {count} 处。","出错"]);
  assert.deepEqual(extractStrings('name: "新工具", id: "new-tool"',true),["新工具"]);
  const source=await collectStrings();
  for (const value of ["Base64 编解码","查找替换","使用说明","转换完成。","显示 {count} 个工具","时间戳需要精确到毫秒。","已打开 {file}。"]) assert.ok(source.includes(value),value);
  assert.ok(!source.includes("嗷呜啊~"));
});
test("validates placeholders, numbers and plain-text response",() => {
  assert.deepEqual(validateBatch(["已替换 {count} 处。","2 空格"],["Replaced {count} occurrences.","2 spaces"]),["Replaced {count} occurrences.","2 spaces"]);
  assert.deepEqual(validateBatch(["最多 100 万字符"],["At most 1 million characters"]),["At most 1 million characters"]);
  assert.throws(()=>validateBatch(["最多 100 万字符"],["At most 2 million characters"]));
  for (const result of [["Missing token","2 spaces"],["Replaced {count} occurrences.","4 spaces"],["<script>{count}</script>","2 spaces"],["Replaced {count} occurrences."]]) assert.throws(()=>validateBatch(["已替换 {count} 处。","2 空格"],result));
});
test("incremental cache does not translate unchanged strings, only new labels",async () => {
  const dir=await mkdtemp(path.join(os.tmpdir(),"toolbox-i18n-"));
  try {
    let calls=0;
    const request=async (_url,opts)=>{
      calls++;
      const input=JSON.parse(JSON.parse(opts.body).messages[1].content);
      return {ok:true,json:async()=>({choices:[{finish_reason:"stop",message:{content:JSON.stringify(input.map(s=>({"名称":"Name","说明":"Description","新说明":"New description","失败":"Failure"}[s] || "Translated label")))}}]})};
    };
    const opts={locale:"en",endpoint:"https://example.test/v1/chat/completions",model:"test-model",key:"fixture",cacheDir:dir,request};
    assert.equal((await generateLocale(["名称","说明"],opts)).generated,2);
    assert.equal((await generateLocale(["名称","说明"],opts)).cacheHits,2);
    assert.equal(calls,1);
    assert.equal((await generateLocale(["名称","新说明"],opts)).generated,1);
    assert.equal(calls,2);
    assert.equal((await generateLocale(["名称","新说明","失败"],{...opts,request:async()=>({ok:false})})).failed,1);
    assert.equal((await generateLocale(["名称","新说明"],{...opts,key:null})).cacheHits,2);
  } finally {await rm(dir,{recursive:true,force:true});}
});

test("a bad item no longer discards valid translations; retry only missing text",async () => {
  const dir=await mkdtemp(path.join(os.tmpdir(),"toolbox-partial-"));
  try {
    const calls=[];
    const request=async (_url,opts)=>{
      const input=JSON.parse(JSON.parse(opts.body).messages[1].content);
      calls.push(input);
      const output=input.map(s=>s==="名称"?"Name":s==="说明" && calls.length===1?"说明":"Description");
      return {ok:true,json:async()=>({choices:[{finish_reason:"stop",message:{content:JSON.stringify(output)}}]})};
    };
    const result=await generateLocale(["名称","说明"],{locale:"en",endpoint:"https://example.test/v1/chat/completions",model:"test",key:"fixture",cacheDir:dir,request});
    assert.equal(result.generated,2);
    assert.equal(result.failed,0);
    assert.deepEqual(calls,[["名称","说明"],["说明"]]);
    assert.throws(()=>validateBatch(["复制结果"],["复制结果"],"zh-tw"));
    assert.deepEqual(validateBatch(["全部"],["全部"],"zh-tw"),["全部"]);
  } finally {await rm(dir,{recursive:true,force:true});}
});

test("single UI label can be returned as a JSON string without losing prior results",async()=>{
  const {translateBatch}=await import("./translate-toolbox.mjs");
  const result=await translateBatch(["复制结果"],{locale:"ja",endpoint:"https://example.test/v1/chat/completions",model:"test",key:"fixture",request:async()=>new Response(JSON.stringify({choices:[{finish_reason:"stop",message:{content:JSON.stringify("結果をコピー")}}]}))});
  assert.deepEqual(result,["結果をコピー"]);
});
