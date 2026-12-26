import assert from "node:assert/strict";
import { test } from "node:test";
import {
	betaTextCell,
	findBetaArtBounds,
	renderBubbleRing,
} from "../src/utils/beta-art.ts";

test("character art keeps blank background, colored marks and theme-adaptive ink", () => {
	assert.deepEqual(betaTextCell(255, 255, 255, 255, "cover", false), {
		char: " ",
	});
	assert.deepEqual(betaTextCell(40, 50, 60, 0, "logo", false), { char: " " });
	assert.equal(
		betaTextCell(0, 0, 0, 255, "cover", false).color,
		"var(--art-ink)",
	);
	const color = betaTextCell(0, 170, 120, 255, "cover", false);
	assert.match(color.color, /^rgb\(/);
	assert.match(color.char, /^[░▒▓█]$/);
	assert.notEqual(betaTextCell(220, 170, 195, 255, "avatar", false).char, " ");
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
