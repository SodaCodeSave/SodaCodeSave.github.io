# Folder11 Icons Skill

Public distribution of SodaCodeSave's Folder11 icon workflow and generator.

## Install

Unzip the archive and put the `folder11-icons` directory in your Codex skills directory (`~/.codex/skills/` by default; use `$CODEX_HOME/skills/` if configured). Read the files before installing. Invoke `$folder11-icons` in Codex.

Node.js 18+ is required for the included standalone ES module generator. In the skill directory, run:

```sh
node scripts/generate.mjs --manifest assets/examples.json --out ./preview
```

The included example is an original geometric mark and does not represent any software company. The generator produces three initial folder variants; follow SKILL.md for the optical-sizing review, small icons, appropriate colorways and diffuse gradients. It is not a substitute for verifying the actual logo and contribution requirements.

Folder11 styling and upstream contributions: https://github.com/icon11-community/Folder11

Do not assume any third-party brand is licensed for redistribution. Follow the upstream project's personal-use notice and each brand's applicable terms. This public package deliberately excludes the third-party brand logo example files from my private skill. It does not grant rights to those logos or any upstream template.
