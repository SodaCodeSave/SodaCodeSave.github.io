import assert from "node:assert/strict";
import { test } from "node:test";
import {
	betaTextCell,
	findBetaArtBounds,
	renderBubbleRing,
	renderBetaField,
	betaFieldPalette,
} from "../src/utils/beta-art.ts";

test("half-blocks preserve independent samples, transparency and theme-adaptive ink", () => {
	const sample = (a, b, kind = "cover") => betaTextCell(new Uint8ClampedArray([...a, ...b]), 0, 4, kind);
	assert.deepEqual(sample([255,255,255,255],[0,0,0,0]), {char:" "});
	assert.deepEqual(sample([0,0,0,255],[0,0,0,255]), {char:"█", color:"var(--art-ink)", background:"var(--art-ink)"});
	assert.deepEqual(sample([0,170,120,255],[200,30,10,255]), {char:"▀", color:"rgb(0,172,120)",background:"rgb(200,32,12)"});
	assert.equal(sample([0,0,0,0],[0,0,0,255]).char, "▄");
	assert.equal(sample([220,170,195,255],[0,0,0,255], "avatar").char, "▀");
});

test("crop bounds remove white margin without cropping avatar", () => {
	const pixels = new Uint8ClampedArray(10 * 10 * 4).fill(255);
	for (let y = 3; y < 7; y++)
		for (let x = 2; x < 6; x++) pixels.set([0, 0, 0, 255], (y * 10 + x) * 4);
	assert.deepEqual(findBetaArtBounds(pixels, 10, 10, "cover"), [1, 2, 6, 6]);
	assert.deepEqual(findBetaArtBounds(pixels, 10, 10, "avatar"), [0, 0, 10, 10]);
});

test("bubble ring uses a fixed-width ASCII grid, moves, and loops deterministically", () => {
	const first = renderBubbleRing(0);
	const next = renderBubbleRing(12);
	assert.equal(first.split("\n").length, 16);
	assert.ok(first.split("\n").every((row) => row.length === 34));
	assert.match(first, /^[\x20-\x7e\n]+$/);
	assert.notEqual(first, next);
	assert.equal(first, renderBubbleRing(64));
});

test("transition field is seeded, rectangular, and uses only balanced strokes", () => {
	const first = renderBetaField(24, 12, 41);
	assert.equal(first, renderBetaField(24, 12, 41));
	assert.notEqual(first, renderBetaField(24, 12, 42));
	assert.equal(first.split("\n").length, 12);
	assert.ok(first.split("\n").every(row => row.length === 24));
	assert.ok([...first].every(glyph => glyph === "\n" || betaFieldPalette.includes(glyph)));
});
