# remark-inline-svg

<!-- prettier-ignore-start -->
<!-- Definitions at the end of the document -->
[![Downloads][downloads-badge]][downloads]
[![Size][size-badge]][size]
[![version](https://img.shields.io/npm/v/remark-inline-svg.svg?style=flat-square)](https://www.npmjs.com/package/remark-inline-svg)
[![MIT License](https://img.shields.io/npm/l/remark-inline-svg.svg?style=flat-square)](https://github.com/alvinometric/remark-inline-svg/blob/main/LICENSE)
<!-- prettier-ignore-end -->

Plugin that takes SVG images in markdown, optimises them with [SVGO](https://github.com/svg/svgo) and adds them inline to the HTML output.

- [remark-inline-svg](#remark-inline-svg)
  - [Installation](#installation)
  - [Install](#install)
  - [Usage](#usage)
    - [Docusaurus](#docusaurus)
  - [Options](#options)
    - [`suffix`](#suffix)
    - [`replace`](#replace)
    - [`className`](#classname)
    - [`root`](#root)
    - [`allowScripts`](#allowscripts)
  - [SVGO configuration](#svgo-configuration)

## Installation

## Install

This package is [ESM only](https://gist.github.com/sindresorhus/a39789f98801d908bbc7ff3ecc99d99c).
In Node.js (version 12 onwards), install with [npm](https://npmjs.com):

```sh
npm install remark-inline-svg
```

In Deno with [`esm.sh`](https://esm.sh/):

```js
import inlineSVG from 'https://esm.sh/remark-inline-svg@1';
```

In browsers with [`esm.sh`](https://esm.sh/):

```html
<script type="module">
  import inlineSVG from 'https://esm.sh/remark-inline-svg@1?bundle';
</script>
```

## Usage

Say we have the following file `example.md`:

```markdown
# Hello

This is a test markdown document.

![Inline SVG](circle.inline.svg)

Cheers
```

And our module `example.js` looks as follows:

```js
import { remark } from 'remark';
import inlineSVG from 'remark-inline-svg';
import { readSync } from 'to-vfile';

const file = readSync('./example.md');

remark()
  .use(inlineSVG)
  .process(file, function (err, file) {
    if (err) throw err;
    console.log(String(file));
  });
```

Now running `node example.js` yields:

```markdown
# Hello

This is a test markdown document.

<figure class="markdown-inline-svg">
  <svg fill="none" viewBox="0 0 250 250" role="img" aria-hidden="true"><circle cx="125" cy="125" r="100" fill="#BA5B5B"/></svg>
</figure>

Cheers
```

### Docusaurus

Because this package is [ESM only](https://gist.github.com/sindresorhus/a39789f98801d908bbc7ff3ecc99d99c), load it with a dynamic `import()` in an async `docusaurus.config.js` and pass options in a nested array.

If your SVGs live in Docusaurus's `static/` directory and are referenced with root-relative paths like `/img/diagram.svg`, set `root: 'static'`:

## Options

| Key                             | Default value         | Description                                                             |
| ------------------------------- | --------------------- | ----------------------------------------------------------------------- |
| [`suffix`](#suffix)             | `".inline.svg"`       | The plugin only processes SVG files ending with this value              |
| [`replace`](#replace)           | `undefined`           | Lets you replace strings within the SVG file                            |
| [`className`](#className)       | `markdown-inline-svg` | class of the wrapper element                                            |
| [`root`](#root)                 | `file.cwd`            | Root directory for resolving root-relative `/` image URLs               |
| [`allowScripts`](#allowscripts) | `false`               | Keeps scripts and event handlers in the SVG files, use at your own risk |

### `suffix`

This plugin will ignore SVG files if they don't have the specified suffix, set to `.inline.svg` by default. This is to minimise disruption to your workflow.

### `replace`

Array of strings to replace with other strings, for example:

```js
{
  replace: {
    "#41DE50": "currentColor"
  }
}
```

Then `#41DE50` will be replaced with `currentColor` in the SVG output.

### `className`

The inlined SVG is wrapped in a `<figure>` element, and given a class of `markdown-inline-svg` to let you apply some custom styles. You can change that class by modifiying the value of the `className` option.

```html
<!-- You can change this class name 👇 -->
<figure class="markdown-inline-svg">
  <svg fill="none" viewBox="0 0 250 250" role="img" aria-hidden="true">
    <circle cx="125" cy="125" r="100" fill="#BA5B5B" />
  </svg>
</figure>
```

### `root`

Directory used to resolve root-relative image URLs starting with `/` (such as `/img/diagram.svg`). Relative paths are resolved from `file.cwd`, which defaults to `process.cwd()`.

### `allowScripts`

`<script>` elements, event handlers and script URIs are stripped from SVGs. Set to `true` to keep them, for example for interactive SVGs. Only do this if you trust every SVG you inline.

## SVGO configuration

The SVGO configuration is as follows:

```js
const svgoPlugins = [
  {
    name: 'preset-default',
    params: {
      overrides: {
        removeDesc: false,
        // keep colour casing so `replace` patterns match the source SVG
        convertColors: { convertCase: false },
      },
    },
  },
  'removeXMLNS',
  'removeDimensions',
  'removeScripts',
];
```

Setting `allowScripts: true` leaves `removeScripts` out of this list.

TODO:

- [ ] Support titles

[downloads-badge]: https://img.shields.io/npm/dm/remark-inline-svg.svg?style=flat-square
[downloads]: https://www.npmjs.com/package/remark-inline-svg
[size-badge]: https://img.shields.io/bundlephobia/minzip/remark-inline-svg.svg?style=flat-square
[size]: https://bundlephobia.com/result?p=remark-inline-svg
