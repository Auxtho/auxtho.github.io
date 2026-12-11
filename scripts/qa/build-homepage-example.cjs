'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {createRequire} = require('node:module');

const app = process.argv[2] || 'A:/Projects/Auxtho-financial/auxtho-fe';
const load = createRequire(path.join(app, 'package.json'));
const typescript = load('typescript');
const {compile} = load('@tailwindcss/node');
const {Scanner} = load('@tailwindcss/oxide');
const {webpack} = load('next/dist/compiled/webpack/webpack');
const here = path.resolve(__dirname, '../..');
const src = path.join(here, 'src/homepage-example');
const stage = path.join(here, 'assets/product-access/draft-example');
const sources = path.resolve(app, '../auxtho-be/tests/fixtures/public-document-cases/CASE-AUD-01');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

function sourceRows(name, expected) {
  const bytes = fs.readFileSync(path.join(sources, name));
  if (hash(bytes) !== expected) throw Error('Source pin mismatch: ' + name);
  const [header, ...rows] = bytes.toString('utf8').trimEnd().split(/\r?\n/);
  const data = rows.map(line => {
    const columns = line.split(',');
    const [period, currency, amount] = columns.slice(-3);
    if (period !== '2026-08' || currency !== 'GBP' || !/^\d+\.\d{2}$/.test(amount)) throw Error('Unexpected source row');
    return {id: columns.at(-4), line, cents: Number(amount.replace('.', ''))};
  });
  return {header, data, totalCents: data.reduce((sum, row) => sum + row.cents, 0)};
}

function fixtureData() {
  const ledger = sourceRows('ledger.csv', '25b30bdb882f713c54499cf135b3541efb4d5078178dbca1846cd9507f44b113');
  const summary = sourceRows('summary-v2.csv', '0daecbec40863410532569b3b1cf467f39710a4595a2e22082ef11f8da8e56fd');
  if (ledger.data.map(row => row.id).join(',') !== Array.from({length: 12}, (_, i) => 'ROW-' + String(i + 1).padStart(2, '0')).join(',')
      || summary.data.length !== 1 || ledger.totalCents !== 12000000 || summary.totalCents !== ledger.totalCents) {
    throw Error('Recorded version 2 totals or row binding changed');
  }
  return {
    ledger: {
      rows: ledger.data.length,
      totalCents: ledger.totalCents,
      evidence: {
        period: '2026-08',
        currency: 'GBP',
        total: (ledger.totalCents / 100).toFixed(2),
        rows: ledger.data.map(({id, line}) => ({id, amount: line.split(',').at(-1)})),
        original: {header: ledger.header, rows: ledger.data.map(({line}) => line)},
      },
    },
    summary: {rows: summary.data.length, totalCents: summary.totalCents},
  };
}

function selectedTranslations() {
  const keys = [
    'chat.enterprise_title', 'chat.mode_selector', 'chat.tier_express', 'chat.tier_standard', 'chat.tier_ultra',
    'chat.risk_officer', 'chat.risk_officer_off', 'chat.risk_toggle_title', 'chat.send_message', 'chat.input_label',
    'chat.placeholder_express', 'chat.new_packet_nudge', 'chat.start_new_packet',
    'governed_header.plane', 'governed_header.customer_review', 'governed_header.status', 'governed_header.workflow',
  ];
  return Object.fromEntries(['en', 'ko'].map(lang => {
    const source = JSON.parse(fs.readFileSync(path.join(app, 'src/locales', lang + '.json'), 'utf8'));
    const entries = keys.map(key => {
      const value = source[key] ?? key.split('.').reduce((obj, part) => obj?.[part], source);
      if (typeof value !== 'string') throw Error('Missing UI string: ' + key);
      return [key, value];
    });
    return [lang, {...Object.fromEntries(entries), 'governed_header.draft': lang === 'ko' ? '초안' : 'Draft'}];
  }));
}

async function build(work) {
  const hubPath = path.join(app, 'src/components/chat/ChatInputHub.tsx');
  const hub = fs.readFileSync(hubPath, 'utf8');
  const entry = fs.readFileSync(path.join(src, 'draft-example.tsx'), 'utf8');
  const csvCard = fs.readFileSync(path.join(app, 'src/components/source-preview/CsvCalculationEvidence.tsx'), 'utf8');
  for (const [name, content] of [['ChatInputHub', hub], ['CsvCalculationEvidence', csvCard], ['draft-example', entry]]) {
    const result = typescript.transpileModule(content, {
      fileName: name + '.tsx',
      compilerOptions: {module: typescript.ModuleKind.ESNext, target: typescript.ScriptTarget.ES2020, jsx: typescript.JsxEmit.ReactJSX},
      reportDiagnostics: true,
    });
    if (result.diagnostics.some(diagnostic => diagnostic.category === typescript.DiagnosticCategory.Error)) {
      throw Error('TypeScript parse failed: ' + name);
    }
    fs.writeFileSync(path.join(work, name + '.js'), result.outputText);
  }
  for (const [name, contents] of [['fixture', fixtureData()], ['labels', selectedTranslations()]]) {
    fs.writeFileSync(path.join(work, name + '.json'), JSON.stringify(contents));
  }

  const globals = fs.readFileSync(path.join(app, 'src/app/globals.css'), 'utf8');
  const secondary = globals.match(/\.ax-btn-secondary\s*\{[^}]+\}/)?.[0];
  if (!secondary) throw Error('Missing App secondary-button style');
  const compiler = await compile('@import "tailwindcss" source(none);\n@layer components {' + secondary + '}', {base: app, onDependency() {}});
  const scanner = new Scanner({sources: []});
  const styles = compiler.build(scanner.scanFiles([hub, entry, csvCard].map(content => ({content, extension: 'tsx'}))));
  fs.mkdirSync(stage, {recursive: true});
  const css = (styles + '\n' + fs.readFileSync(path.join(src, 'draft-example.css'), 'utf8')).replace(/\r\n/g, '\n');
  const cssPath = 'example.' + hash(css) + '.css';
  fs.writeFileSync(path.join(stage, cssPath), css);
  const bundleDirectory = path.join(work, 'bundle');

  await new Promise((resolve, reject) => webpack({
    mode: 'production', devtool: false, entry: path.join(work, 'draft-example.js'),
    output: {path: bundleDirectory, filename: 'example.js'},
    resolve: {modules: [path.join(app, 'node_modules'), 'node_modules']},
    optimization: {minimize: false, splitChunks: false, runtimeChunk: false},
  }, (error, stats) => {
    if (error || stats.hasErrors()) reject(error ?? Error(stats.toString({all: false, errors: true})));
    else resolve();
  }));

  const js = fs.readFileSync(path.join(bundleDirectory, 'example.js'), 'utf8')
    .replace(/\r\n/g, '\n')
    .replace(/^\/\*{6}\/[ \t]+$/gm, '/******/')
    .replaceAll(';// ./' + path.basename(work) + '/', ';// homepage-example/');
  const jsPath = 'example.' + hash(js) + '.js';
  fs.writeFileSync(path.join(stage, jsPath), js);
  console.log(JSON.stringify({composerSha256: hash(hub), csvCalculationComponentSha256: hash(csvCard), files: [cssPath, jsPath]}));
}

const work = fs.mkdtempSync(path.join(here, '.build-'));
build(work).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => {
  const bundleDirectory = path.join(work, 'bundle');
  if (fs.existsSync(bundleDirectory)) {
    for (const name of fs.readdirSync(bundleDirectory)) fs.unlinkSync(path.join(bundleDirectory, name));
    fs.rmdirSync(bundleDirectory);
  }
  for (const name of fs.readdirSync(work)) fs.unlinkSync(path.join(work, name));
  fs.rmdirSync(work);
});
