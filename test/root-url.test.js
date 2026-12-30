import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'uvu';
import { is } from 'uvu/assert';
import { remark } from 'remark';
import { readSync } from 'to-vfile';
import inlineSVG from '../index.js';

const circleSvg = `<svg width="250" height="250" viewBox="0 0 250 250" xmlns="http://www.w3.org/2000/svg">
  <circle fill-opacity="0.5" cx="125" cy="125" r="100" fill="#BA5B5B"/>
</svg>
`;

const expectedFigure = `<figure class="markdown-inline-svg">
  <svg viewBox="0 0 250 250" role="img" aria-hidden="true"><circle cx="125" cy="125" r="100" fill="#BA5B5B" fill-opacity=".5"/></svg>
</figure>
`;

let tmpRoot;

test.before(async () => {
  tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'remark-inline-svg-'));
  await fs.mkdir(path.join(tmpRoot, 'docs/understand/architecture'), { recursive: true });
  await fs.mkdir(path.join(tmpRoot, 'static/img'), { recursive: true });
  await fs.mkdir(path.join(tmpRoot, 'public/img'), { recursive: true });
  await fs.mkdir(path.join(tmpRoot, 'custom-assets/img'), { recursive: true });
  await fs.mkdir(path.join(tmpRoot, 'img'), { recursive: true });

  await fs.writeFile(
    path.join(tmpRoot, 'docs/understand/architecture/local.inline.svg'),
    circleSvg,
  );
  await fs.writeFile(
    path.join(tmpRoot, 'docs/understand/architecture/doc.md'),
    '![Actor distribution](/img/actor-distribution.svg)\n',
  );
  await fs.writeFile(path.join(tmpRoot, 'static/img/actor-distribution.svg'), circleSvg);
  await fs.writeFile(path.join(tmpRoot, 'public/img/public-icon.inline.svg'), circleSvg);
  await fs.writeFile(path.join(tmpRoot, 'custom-assets/img/custom.svg'), circleSvg);
  await fs.writeFile(path.join(tmpRoot, 'img/direct.inline.svg'), circleSvg);
});

test.after(async () => {
  if (tmpRoot) {
    await fs.rm(tmpRoot, { recursive: true, force: true });
  }
});

test('resolves root-relative URLs against explicit absolute root option', async () => {
  const markdown = readSync(path.join(tmpRoot, 'docs/understand/architecture/doc.md'));

  const file = await remark()
    .use(inlineSVG, {
      suffix: '.svg',
      root: path.join(tmpRoot, 'static'),
    })
    .process(markdown);

  is(file.toString(), expectedFigure);
});

test('resolves root-relative URLs against relative root option from cwd', async () => {
  const prevCwd = process.cwd();
  process.chdir(tmpRoot);
  try {
    const markdown = readSync(path.join(tmpRoot, 'docs/understand/architecture/doc.md'));

    const file = await remark()
      .use(inlineSVG, {
        suffix: '.svg',
        root: 'custom-assets',
      })
      .process('![Custom](/img/custom.svg)\n');

    is(file.toString(), expectedFigure);

    const staticFile = await remark()
      .use(inlineSVG, {
        suffix: '.svg',
        root: 'static',
      })
      .process(markdown);

    is(staticFile.toString(), expectedFigure);
  } finally {
    process.chdir(prevCwd);
  }
});

test('resolves root-relative URLs automatically from cwd, static/, and public/', async () => {
  const prevCwd = process.cwd();
  process.chdir(tmpRoot);
  try {
    const docPath = path.join(tmpRoot, 'docs/understand/architecture/doc.md');

    const directFile = await remark()
      .use(inlineSVG)
      .process({ path: docPath, value: '![Direct](/img/direct.inline.svg)\n' });
    is(directFile.toString(), expectedFigure);

    const staticFile = await remark()
      .use(inlineSVG, { suffix: '.svg' })
      .process(readSync(docPath));
    is(staticFile.toString(), expectedFigure);

    const publicFile = await remark()
      .use(inlineSVG)
      .process({ path: docPath, value: '![Public](/img/public-icon.inline.svg)\n' });
    is(publicFile.toString(), expectedFigure);
  } finally {
    process.chdir(prevCwd);
  }
});

test('keeps relative URLs anchored to markdown file directory even when root is set', async () => {
  const docPath = path.join(tmpRoot, 'docs/understand/architecture/doc.md');
  const markdown = {
    path: docPath,
    value: '![Local](./local.inline.svg)\n',
  };

  const file = await remark()
    .use(inlineSVG, {
      root: path.join(tmpRoot, 'static'),
    })
    .process(markdown);

  is(file.toString(), expectedFigure);
});

test('does not fall back to static/ when explicit root does not contain the file', async () => {
  const prevCwd = process.cwd();
  process.chdir(tmpRoot);
  let error;
  try {
    await remark()
      .use(inlineSVG, {
        suffix: '.svg',
        root: 'custom-assets',
      })
      .process('![Missing](/img/actor-distribution.svg)\n');
  } catch (err) {
    error = err;
  } finally {
    process.chdir(prevCwd);
  }

  is(error?.code, 'ENOENT');
});

test.run();
