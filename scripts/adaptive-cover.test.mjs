import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { splitAdaptiveCover } from "../src/utils/adaptive-cover.ts";

const pixel = (array, w, x, y) => Array.from(array.subarray((y * w + x) * 4, (y * w + x) * 4 + 4));

test("neutral ink becomes a transparent mask and colored logo details stay intact", () => {
	const w = 80;
	const h = 80;
	const data = new Uint8ClampedArray(w * h * 4).fill(255);
	const fill = (x0, y0, sizeX, sizeY, color) => {
		for (let y = y0; y < y0 + sizeY; y++)
			for (let x = x0; x < x0 + sizeX; x++)
				data.set(color, (y * w + x) * 4);
	};
	fill(5, 5, 8, 25, [0, 0, 0, 255]);
	fill(30, 20, 28, 28, [0, 160, 90, 255]);
	fill(40, 30, 8, 8, [255, 255, 255, 255]);
	fill(16, 10, 3, 8, [128, 128, 128, 255]);
	const layers = splitAdaptiveCover(data, w, h);
	assert.ok(layers);
	assert.deepEqual(pixel(layers.ink,w,0,0), [0,0,0,0]);
	assert.deepEqual(pixel(layers.ink,w,6,8), [0,0,0,255]);
	assert.equal(pixel(layers.ink,w,17,12)[3], 127);
	assert.deepEqual(pixel(layers.color,w,34,24), [0,160,90,255]);
	assert.deepEqual(pixel(layers.color,w,43,33), [255,255,255,255]);
	assert.equal(pixel(layers.color,w,6,8)[3], 0);
});

test("non-white-backed photography is not altered, transparent artwork works", () => {
	assert.equal(splitAdaptiveCover(new Uint8ClampedArray([10,20,30,255]),1,1), null);
	const data = new Uint8ClampedArray(400);
	data.set([0,0,0,180], (5*10+5)*4);
	const layers = splitAdaptiveCover(data,10,10);
	assert.equal(pixel(layers.ink,10,5,5)[3],180);
	assert.equal(pixel(layers.ink,10,0,0)[3],0);
});

test("original covers retain the exact interior brand colors and adapt neutral black", async () => {
	const samples = [
		["src/content/posts/AI/WorkBuddy-T3Code/cover.png", [115,240], [450,220]],
		["src/content/posts/AI/Various-Free-AIs.png", [610,120], [480,50]],
		["src/content/posts/Make-Bing-look-like-Google.png", [405,55], [527,95]],
	];
	for (const [file, logoPoint, inkPoint] of samples) {
		const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
		const layers = splitAdaptiveCover(new Uint8ClampedArray(data), info.width, info.height);
		assert.ok(layers, file);
		const original = pixel(data,info.width,...logoPoint);
		assert.deepEqual(pixel(layers.color,info.width,...logoPoint),original,file);
		assert.equal(pixel(layers.ink,info.width,...logoPoint)[3],0,file);
		assert.ok(pixel(layers.ink,info.width,...inkPoint)[3]>200,file);
		assert.equal(pixel(layers.color,info.width,...inkPoint)[3],0,file);
	}
});
