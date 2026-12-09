import { defineConfig } from 'vite';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, join, posix } from 'node:path';
import { sourceFingerprint, engineFiles } from './src/source-node.ts';

// For a self-contained production build the optional reader is a previously
// verified local output of design/reader/build_reader.py.
export default defineConfig(({ command }) => {
  const reader = process.env.RNTF_READER_DIR;
  if (reader && !existsSync(join(reader, 'docs', 'projection-law.html')))
    throw new Error('RNTF_READER_DIR must contain the built reader index and docs directory.');
  return {
    base: './',
    define: {
      __TROUT_ENGINE_FINGERPRINT__: JSON.stringify(sourceFingerprint),
      __TROUT_DOCS_REVISION__: JSON.stringify(
        JSON.parse(readFileSync(new URL('../design/reader/manifest.json', import.meta.url), 'utf8'))
          .source_revision,
      ),
      __TROUT_READER__: JSON.stringify(
        reader
          ? command === 'build'
            ? './model-docs/'
            : '/@fs/' + resolve(reader).replaceAll('\\', '/') + '/'
          : '',
      ),
    },
    server: reader ? { fs: { allow: [process.cwd(), resolve(reader)] } } : undefined,
    plugins: [
      {
        name: 'local-scientific-reader',
        configureServer(server) {
          server.watcher.on('change', (path) => {
            if (engineFiles.includes(resolve(path))) void server.restart();
          });
        },
        generateBundle() {
          if (!reader) return;
          const emit = (dir: string, prefix: string) => {
            for (const item of readdirSync(dir, { withFileTypes: true })) {
              const path = join(dir, item.name),
                name = prefix + item.name;
              if (item.isDirectory()) emit(path, name + '/');
              else if (item.isFile()) {
                const bytes = readFileSync(path);
                const actions = '<div class="reader-top-actions">';
                const home = posix.relative(posix.dirname(name), 'index.html');
                const source = name.endsWith('.html')
                  ? bytes
                      .toString('utf8')
                      .replace(actions, actions + '<a href="' + home + '">Open simulator</a>')
                  : bytes;
                this.emitFile({ type: 'asset', fileName: name, source });
              }
            }
          };
          emit(reader, 'model-docs/');
          const plan = '../model-docs/docs/resident-fishery-stage-plan.html';
          this.emitFile({
            type: 'asset',
            fileName: 'stage-plan/index.html',
            source:
              '<!doctype html><meta charset="utf-8"><title>Resident fishery stage plan</title>' +
              '<meta http-equiv="refresh" content="0;url=' +
              plan +
              '"><a href="' +
              plan +
              '">Open the stage plan</a>',
          });
        },
      },
    ],
  };
});
