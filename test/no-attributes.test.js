import { test } from 'node:test';
import { equal } from 'node:assert/strict';
import { remark } from 'remark';
import inlineSVG from '../index.js';

const markdown = '![No attributes](test/no-attributes.inline.svg)';

const noAttributes = `<figure class="markdown-inline-svg">
  <svg role="img" aria-hidden="true"><circle cx="125" cy="125" r="100"/></svg>
</figure>
`;

test('svg without attributes', async () => {
  const file = await remark().use(inlineSVG).process(markdown);

  equal(file.toString(), noAttributes);
});
