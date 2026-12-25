import assert from "node:assert/strict";
import { test } from "node:test";
import {
	base64Decode,
	base64Encode,
	beastDecode,
	beastEncode,
	formatJson,
	runLocalTool,
	timestampConvert,
} from "../src/utils/local-tools.ts";

const texts = ["", "你好", "🐉🌹", "a\u0000é\uFEFF中文", "\uFEFF你好", "多行\n内容", '\\quote"'];

test("Base64 UTF-8 / URL-safe round trips and Node Buffer parity", () => {
	for (const text of texts) {
		assert.equal(base64Encode(text), Buffer.from(text).toString("base64"));
		assert.equal(base64Decode(base64Encode(text)), text);
		assert.equal(base64Decode(base64Encode(text, true), true), text);
		assert.equal(base64Encode(text, true), Buffer.from(text).toString("base64url"));
	}
	assert.equal(base64Decode("YQ=="), "a");
	assert.equal(base64Decode("YQ"), "a");
	for (const input of ["A", "YQ=", "YQ====", "YQ$", "AB==", "/w=="])
		assert.throws(() => base64Decode(input));
});

test("Beast SDK public vector + Unicode/custom dictionaries and malformed inputs", () => {
	assert.equal(beastEncode("你好"), "呜嗷嗷嗷啊嗷嗷~啊呜~啊~呜呜嗷");
	for (const text of texts) {
		assert.equal(beastDecode(beastEncode(text)), text);
		assert.equal(beastDecode(beastEncode(text, "🐉🐈🌹✨"), "🐉🐈🌹✨"), text);
	}
	for (const invalid of ["aaa", "嗷呜啊", "嗷呜啊~嗷", "嗷呜啊嗷嗷呜啊X"])
		assert.throws(() => beastDecode(invalid));
	for (const alphabet of ["嗷嗷啊~", "嗷呜", "a b!", "abcde"])
		assert.throws(() => beastEncode("hi", alphabet));
});

test("JSON keeps duplicate keys, precision and escaped strings", () => {
	const input = '{"a":1, "a":9007199254740993,"x":[ {},[], "quoted \\"text\\" " ]}';
	assert.equal(formatJson(input, ""), '{"a":1,"a":9007199254740993,"x":[{},[],"quoted \\"text\\" "]}');
	assert.deepEqual(JSON.parse(formatJson('{"a": [1,{"b":true},{}],"str":"escaped \\u0041"}', "  ")), { a: [1, { b: true }, {}], str: "escaped A" });
	assert.throws(() => formatJson('{"bad":}', "  "));
});

test("timestamp precise seconds/milliseconds, timezone and invalid dates", () => {
	assert.match(timestampConvert("1970-01-01 08:00:00", "encode", "seconds", "beijing"), /Unix 秒：0\nUnix 毫秒：0/);
	assert.match(timestampConvert("1970-01-01 00:00:00", "encode", "seconds", "utc"), /Unix 毫秒：0/);
	assert.match(timestampConvert("1.001", "decode", "seconds", "utc"), /Unix 毫秒：1001/);
	assert.match(timestampConvert("-0.001", "decode", "seconds", "utc"), /Unix 毫秒：-1/);
	assert.match(timestampConvert("1001", "decode", "milliseconds", "utc"), /Unix 秒：1.001/);
	assert.throws(() => timestampConvert("2026-02-30 00:00", "encode", "seconds", "beijing"));
	assert.throws(() => timestampConvert("1.0001", "decode", "seconds", "utc"));
});

test("URL component encoding and invalid escape", () => {
	const text = "a b/中文?x=🐉+";
	const encoded = runLocalTool("url", text, "encode", "", "");
	assert.equal(encoded, encodeURIComponent(text));
	assert.equal(runLocalTool("url", encoded, "decode", "", ""), text);
	assert.throws(() => runLocalTool("url", "%GG", "decode", "", ""));
});

test("UUID v4 uses random unique valid strings and validates count", () => {
	const ids = runLocalTool("uuid", "100", "encode", "", "").split("\n");
	assert.equal(new Set(ids).size, 100);
	assert(ids.every(x => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(x)));
	for (const n of ["0", "101", "1.5", ""]) assert.throws(() => runLocalTool("uuid", n, "encode", "", ""));
});
