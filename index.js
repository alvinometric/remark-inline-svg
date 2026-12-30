import path from 'node:path';
import { visit } from 'unist-util-visit';
import transform from './transform.js';

const resolveRootUrl = (url, root, baseCwd) => {
  return path.join(path.resolve(baseCwd, root || '.'), url);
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
        node.url = path.posix.isAbsolute(node.url)
          ? resolveRootUrl(node.url, options.root, baseCwd)
          : path.resolve(markdownFileDir, node.url);

        return await transform(node, options);
      });

      await Promise.all(promises);
    }

    return tree;
  };
};

export { transform };
