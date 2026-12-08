import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: '/Metro-News/',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'fix-gh-pages-assets-and-html',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          
          // 1. Copy src/assets into dist/src/assets
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          // 2. Copy all standalone .html/.htm files from root into dist/
          for (const file of fs.readdirSync(__dirname)) {
            if ((file.endsWith('.html') || file.endsWith('.htm')) && file !== 'index.html') {
              fs.copyFileSync(path.resolve(__dirname, file), path.resolve(distDir, file));
            }
          }

          // 3. Rewrite hardcoded root-relative asset and game .html paths
          const fixPaths = (dir: string) => {
            for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
              const fullPath = path.join(dir, entry.name);
              if (entry.isDirectory()) {
                fixPaths(fullPath);
              } else if (/\.(js|css|html|htm)$/.test(entry.name)) {
                let content = fs.readFileSync(fullPath, 'utf8');
                content = content
                  .replace(/(["'`(])\/src\/assets\//g, '$1/Metro-News/src/assets/')
                  .replace(/(["'`(])\/assets\//g, '$1/Metro-News/assets/')
                  .replace(/(["'`])\/([a-zA-Z0-9_-]+\.html?)(["'`])/g, '$1/Metro-News/$2$3');
                fs.writeFileSync(fullPath, content);
              }
            }
          };
          fixPaths(distDir);
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
