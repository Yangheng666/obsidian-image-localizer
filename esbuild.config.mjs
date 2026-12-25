import esbuild from 'esbuild';

const production = process.argv.includes('production');
const watch = process.argv.includes('watch');

const context = await esbuild.context({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'cjs',
  target: 'es2020',
  platform: 'node',
  outfile: 'main.js',
  external: ['obsidian', 'electron', '@codemirror/*', '@lezer/*'],
  // Obsidian 加载 CommonJS main.js 时要求 module.exports 直接是 Plugin 类
  footer: { js: '\nmodule.exports = ImageLocalizerPlugin;\n' },
  sourcemap: false,
  logLevel: 'info',
});

if (watch) {
  await context.watch();
  console.log('Watching src/ for changes...');
} else {
  await context.rebuild();
  await context.dispose();
  if (production) console.log('Built main.js');
}
