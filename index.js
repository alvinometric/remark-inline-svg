import fs from 'node:fs/promises';
import path from 'node:path';
import { visit } from 'unist-util-visit';
import transform from './transform.js';

const resolveRootUrl = async (url, root, baseCwd) => {
  const relativeUrl = url.replace(/^\/+/, '');
  if (root) {
    return path.resolve(baseCwd, root, relativeUrl);
  }

  const cwdPath = path.resolve(baseCwd, relativeUrl);
  for (const dir of ['', 'static', 'public']) {
    const candidate = dir ? path.resolve(baseCwd, dir, relativeUrl) : cwdPath;
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // Try next common static directory
    }
  }

  return cwdPath;
};

export default (options = {}) => {
  const suffix = options.suffix || '.inline.svg';

  return async (tree, file) => {
    const svgs = [];
    const baseCwd = file.cwd || process.cwd();
    const markdownFileDir = file.history[0]
      ? path.resolve(baseCwd, path.dirname(file.history[0]))
      : baseCwd;

    visit(tree, 'image', (node) => {
      const { url } = node;

      if (url && url.endsWith(suffix)) {
        svgs.push(node);
      }
    });

    if (svgs.length > 0) {
      const promises = svgs.map(async (node) => {
        node.url = node.url.startsWith('/')
          ? await resolveRootUrl(node.url, options.root, baseCwd)
          : path.resolve(markdownFileDir, node.url);

        return await transform(node, options);
      });

      await Promise.all(promises);
    }

    return tree;
  };
};

export { transform };
