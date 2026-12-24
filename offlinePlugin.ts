import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

const listFiles = (dir: string, base = dir): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(full, base) : [path.relative(base, full).split(path.sep).join('/')];
  });

const EXTERNAL_TAG = /<(?:script|link)\b[^>]*\b(?:src|href)=["'](?:https?:)?\/\/[^>]*>/i;
const EXTERNAL_CSS = /@import\s+(?:url\()?\s*["']?(?:https?:)?\/\/|url\(\s*["']?(?:https?:)?\/\//i;

/**
 * Writes sw.js with the list of built files, and stops the build if a page or stylesheet
 * needs something from another site, because the game would then not open offline.
 */
export function offlinePlugin(): Plugin {
  let outDir = 'dist';
  let root = '.';
  return {
    name: 'dour-offline',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      // A failed build has nothing to list
      if (!fs.existsSync(path.join(outDir, 'index.html'))) return;
      const files = listFiles(outDir).filter(f => f !== 'sw.js' && !f.endsWith('.woff') && !f.endsWith('.map')).sort();
      const hash = createHash('sha256');
      const template = fs.readFileSync(path.join(root, 'sw.template.js'), 'utf8');
      hash.update(template);
      for (const file of files) {
        const content = fs.readFileSync(path.join(outDir, file));
        hash.update(file).update(content);
        const text = file.endsWith('.html') || file.endsWith('.css') ? content.toString('utf8') : '';
        if ((file.endsWith('.html') && EXTERNAL_TAG.test(text)) || (file.endsWith('.css') && EXTERNAL_CSS.test(text))) {
          this.error(`${file} loads something from another site, so the game would not open offline`);
        }
      }
      const worker = template
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__FILES__', JSON.stringify(files.map(f => `./${f}`), null, 2));
      fs.writeFileSync(path.join(outDir, 'sw.js'), worker);
    }
  };
}
