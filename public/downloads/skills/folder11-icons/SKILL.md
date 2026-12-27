---
name: folder11-icons
description: Create, revise and preview Folder11-style vector folder icons for software or games, including default, logo-color and optional Windows yellow variants. Use for icon selection, duplicate checks, optical sizing, and matching small icons.
---

# Folder11 icon workflow

## Selection and sources

- Do not create software icons whose visual identity is an anime character/anthropomorphic anime mascot (e.g. AUTO-MAS). Skip the user's own projects unless specifically requested.
- Only select clean, simple marks that remain readable at 32 px. Skip photorealistic, bitmap-like, excessively detailed logos (e.g. HandBrake) even if a vector trace is technically possible. Prefer projects with at least 1,000 GitHub stars when choosing open-source software.
- Check the upstream main tree, open PRs and the target fork branch for names, aliases and existing equivalent logos before creating.
- Use a verified official app icon or brand asset, preserve the original silhouette and recognizable detail. Skip uncertain or explicitly prohibited modifications; record source/license where required in SVG metadata, not extraneous PR files.
- For game folder icons create just the brand variant and matching small icon, not white or Windows yellow.

## Folder colorways

Use the existing Folder11 folder geometry (256×256, four folder paths); match existing lighting, rounded corners and tab. For ordinary software:

1. **Default** (`name.svg`): usually the light folder with the original color logo. If the official app logo is explicitly designed on a black or white background, use that exact background family as the folder base, e.g. Grok Bot / UGREEN NAS black. Do not isolate a white mark on a white folder. Do not invent a white-background version.
2. **Logo color** (`name-1.svg`): derive the folder palette from the actual dominant logo color, not an unrelated dark color or a generic hue. If the original logo is dark/low-contrast on that palette, produce a white version. Distinguish the original color regions with different white opacities (about .50–1 where appropriate); preserve all meaningful holes, cutouts, gradients and details. Verify contrast; never turn the whole design into a flat solid white silhouette when internal details matter. See OpenList-style: bright blue folder, white/light emblem with translucent secondary areas. For black/white brands, use an opposite contrasting palette and correct corresponding mark.
For brands with several genuinely distinct prominent colors (e.g. Xiaomi HyperConnect, Smart Connect), use their palette as a soft multicolor diffuse-light gradient on the brand folder and matching monochrome small-icon tile. Use overlapping native SVG radial gradients with transparent edges, preserve folder geometry and continue the same gradient across the back/tab, top highlight and bottom edge (shade these portions for depth, not with unrelated solid bands). Keep strong contrast with the white layered mark. When one color overwhelmingly dominates the original logo (e.g. vivo Office Kit), keep that dominant color as the folder base rather than forcing a rainbow; if using minor accent hues, restrict their diffusion radius and opacity. Do not apply diffuse colors to monochrome/same-hue brands or change the original and Windows-yellow variants.

3. **Windows yellow** (`name-2.svg`): existing matching yellow folder and warm-tone logo. If the default and brand colorway are effectively identical, omit the redundant one. Keep filename pairing consistent even when omitting a variant.

## Optical size and placement (non-negotiable)

- All logos must look equally sized across the sheet, NOT merely occupy equal bounding boxes. Reference: the OpenList folder's face is about 84 px wide in the preview, its actual centered mark about 35–38 px wide. With a 224-unit-wide Folder11 folder face, **start at 80–100 units of actual visible mark extent** (approximately 36–44% of folder face width); a wide wordmark may stretch to ~110–120 units if its visual weight is low. Typical centered vertical extent ~80–95 units. Avoid the previous oversized 120–160-unit marks.
- Measure the rendered visible logo itself, excluding transparent margins and folder chrome. Use stroke/solid area to correct: shrink dense solid badges, slightly increase thin/open marks, keep each mark proportionate. Preserve aspect ratio. Center optically on the front face near (129, 137); compare all icons side by side at identical actual folder sizes.
- If a mark is intentionally cut off on one edge (e.g. the bottom-left Grok Bot mascot), either use a verified uncut official logo or fit the cut edges flush into the actual folder corner; clip to the folder face so the rounded corner is clean. Apply analogous corner alignment within a small icon tile. Do not center a visibly chopped shape.
- Small icon: match the corresponding folder mark colors, no background for a colorful logo; add a contrasting rounded tile only when needed for a monochrome black/white mark. Yellow small icon must be byte-identical to the default small icon. Small marks retain their own natural scale around 190–220 units.


## Local generator and recoloring

Start with the user's earlier submissions as references and [assets/examples.json](assets/examples.json) as the manifest format. The existing generator is a starting point: `node scripts/generate.mjs --manifest <file> --out <directory>` produces three folder SVG drafts and a preview. Its default mark box is centered at (128,136) and measures 96×96; adjust the artwork or `markBox` as needed for optical size. It does not automatically produce small icons, suppress redundant/game variants, adopt black/white defaults, or implement multi-color diffusion; manually generate/adjust the required variants and paired small SVGs before delivery. Do not present the raw generator output as final. Only trace an official raster source when its actual logo is clean and simple enough for faithful vector reproduction; never embed the bitmap.

Use `solid` for a single paint, `tonal` for distinct flat paints with their opacity mappings, and `gradient` for genuine continuous gradients. Preserve original gradient geometry and stops, and keep flat-color boundaries sharp. Optional `tones` maps exact RGB hex colors to opacity (including zero for cutouts); `flatGradients` flattens erroneous trace gradients. `markViewBox` and `markBox` override the recolored crop and position; original logo retains its original colors. Use `fadeBottom` only for genuine gradients when desired. The standard Windows mark is `#B18412`. Keep original assets and existing generator interface intact.

## Validate and deliver

- Create `svg/` and `small/` pairs with matching names. Keep true SVG paths, gradients, local masks/clips; no embedded bitmaps, scripts, external URLs in rendering, or invented logo text. Preserve required attribution metadata.
- Render every variant, including 32px folder and small icons, in a contact sheet matching the actual folder geometry. Compare overall mark width, height and perceived mass. Look at the sheet; correct oversize or inconsistent space before delivery.
- Report skipped/duplicate apps and provide a preview first. Do not publicly post PRs, issues or comments without explicit approval. Commit to the authorized fork branch only when requested.
