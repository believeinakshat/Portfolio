// Writes docs/how-it-was-made.md in each project's own repo, from src/made/projects.json:
//   npm run made-docs
// The repos must sit beside this one. Projects without a folder are skipped.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const here = resolve(import.meta.dirname, '..');
const site = 'https://believeinakshat.vercel.app';
const projects = JSON.parse(readFileSync(join(here, 'src/made/projects.json'), 'utf8'));
const list = (items) => items.map((item) => `- ${item}`).join('\n');
const section = (title, body) => (body ? `## ${title}\n\n${body}\n\n` : '');

for (const p of projects) {
  if (!p.folder) continue;
  const repo = resolve(here, p.folder);
  if (!existsSync(join(repo, '.git'))) { console.log(`Skipped ${p.name}: ${repo} isn't here`); continue; }
  const text = `# How ${p.name} was made\n\n${p.line}\n\n| | |\n|---|---|\n${p.facts.map(([name, value]) => `| ${name} | ${value} |`).join('\n')}\n\n`
    + section('The idea', p.idea.join('\n\n'))
    + section('How it got here', p.steps.map(([title, body], i) => `${i + 1}. **${title}.** ${body}`).join('\n'))
    + section("Ideas that didn't make it", list(p.dropped.map(([title, body]) => `**${title}.** ${body}`)))
    + section('Colours and look', `| Colour | Code | Used for |\n|---|---|---|\n${p.colours.map(([hex, name, use]) => `| ${name} | \`${hex}\` | ${use} |`).join('\n')}\n\n${p.look} Font: ${p.font}.`)
    + section('Tools', list(p.tools.map(([group, items]) => `**${group}:** ${items.join(', ')}`)))
    + section('Skills it took', p.skills.join(', ') + '.')
    + section('Good to know', list(p.limits))
    + section('Credits', p.credits.length ? list(p.credits.map(([name, href]) => `[${name}](${href})`)) + (p.note ? `\n\n${p.note}` : '') : '')
    + `---\n\n[See this page on my portfolio](${site}/made/index.html#${p.id}). It's written from \`src/made/projects.json\` in the Portfolio repo, so change it there.\n`;
  mkdirSync(join(repo, 'docs'), { recursive: true });
  writeFileSync(join(repo, 'docs/how-it-was-made.md'), text);
  console.log(`Wrote ${p.name}`);
}
