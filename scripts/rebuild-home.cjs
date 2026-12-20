// Optional maintenance tool for the pinned Framer homepage export.
// The deployed site is static. Serving it requires no build or npm packages.
// To regenerate the markup and its matching bundle, use Node 20+ with
// esbuild 0.27.0 and react-dom 18.2.0. An optional argument points at a
// directory containing the original modules for an offline rebuild.
process.env.NODE_ENV = 'production';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { PassThrough } = require('node:stream');
const esbuild = require('esbuild');

const project = path.resolve(__dirname, '..');
const career = fs.readFileSync(path.join(__dirname, 'home-career.html'), 'utf8').trim();
const files = require('./home-sources.json');
const site = 'https://framerusercontent.com/sites/SS3tgRVYiOaJcxEJsztvB/';
const arrow = 'https://framerusercontent.com/modules/bbCOPtP1LONZuLPi23Fj/Eah5VrIhLJ3JWtam56gU/ArrowForward.js';
const assets = Object.entries(files.assets).sort(([a], [b]) => b.length - a.length);
const sources = new Map();

async function source(file) {
  if (sources.has(file)) return sources.get(file);
  let bytes;
  if (process.argv[2]) {
    bytes = fs.readFileSync(path.join(process.argv[2], file));
  } else {
    const url = file === 'ArrowForward.js' ? arrow : new URL(file, site);
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch ' + file);
    bytes = Buffer.from(await res.arrayBuffer());
  }
  if (createHash('sha256').update(bytes).digest('hex') !== files.modules[file]) {
    throw new Error('Unexpected contents for ' + file);
  }
  const text = bytes.toString('utf8');
  sources.set(file, text);
  return text;
}

function patch(file, code, server) {
  // This is the pinned home export, so fail loudly if the generated source changes.
  function replace(from, to) {
    const next = code.replace(from, to);
    if (next === code) throw new Error('Pattern missing in ' + file + ' ' + from);
    code = next;
  }
  if (file.startsWith('flOnkV2e')) {
    replace('children:m(Le,{baseColor:', 'children:m(HomeBio,{baseColor:');
    replace(/tag:`h1`,text:\$\(`v9`,s\)\?\?`Design System Designer with [^`]+`,/, '');
    code = 'import{HomeBio}from"./home-bio.mjs";import{P as onHomeMount}from"./react.BEI-V41z.mjs";' + code;
    // Signal when the home component is committed so that the language
    // adapter can translate Framer's text without replacing the SSR tree.
    replace('ti=M(_(function(e,t){let n=p(null)', 'ti=M(_(function(e,t){onHomeMount(()=>{document.dispatchEvent(new Event("home-mounted"))},[]);let n=p(null)');
    // Include the same career section in the initial HTML and the responsive Framer tree.
    const afterHero = 'm(y.div,{className:`framer-wd4uvt`';
    replace(afterHero, 'm("section",{className:"home-career","aria-labelledby":"career-title",suppressHydrationWarning:true,dangerouslySetInnerHTML:{__html:' + JSON.stringify(career) + '}}),' + afterHero);
    // The local project list replaces the old hidden CMS list and its requests.
    replace(/import\{a as Re,i as ze,r as Be\}from"\.\/r4v_cg9CW[^"]+";/,'');
    replace(/import\{n as Me,t as Ne\}from"\.\/JsMvgH7oG[^"]+";/,'');
    replace('rr(),Me(),Pe(),sr(),Ie(),ze(),Oe()', 'rr(),Pe(),sr(),Ie(),Oe()');
    replace('Tr=K(Ue),Er=K(Ne),Dr=', 'Tr=K(Ue),Dr=');
    replace('...Tr,...Er,...C(Ae)', '...Tr,...C(Ae)');
    replace(/Xr=\(\)=>\(\{from:.*?Qr=\{/, 'Qr={');
    replace(/(className:`framer-1dvq5oy`),children:m\(pe,.*?\}\)\]\}\)\]\}\),m\(`div`,\{id:`overlay`/, '"data-work-list":"",suppressHydrationWarning:true,dangerouslySetInnerHTML:{__html:""}})]})]}),m(`div`,{id:`overlay`');
    replace(/ti\.loader=\{load:.*?\}\},ri=\{exports:/,'ti.loader={load:(e,t)=>Promise.allSettled([k(nr,{},t),k(dt,{},t),k(Fe,{},t)])},ri={exports:');
  }
  if (file.startsWith('TextReveal.')) {
    // Preserve the original scroll effect while allowing language-specific word boundaries.
    replace('x=(i||``).split(` `)', 'x=e.words||(i||``).split(` `)');
    replace('let D=p;', 'let D=p,renderWord=e.renderWord;');
    replace('return s(`span`,{style:{display:`inline-block`', 'return renderWord?renderWord(e,t,o):s(`span`,{style:{display:`inline-block`');
  }
  if (file.startsWith('script_main.')) {
    if (server) code += '\nexport {S as homeReact} from "./react.BEI-V41z.mjs";';
    // Let the portfolio script fill these slots without invalidating server rendering.
    const slot = 'S(`div`,{className:"site-language",suppressHydrationWarning:true,dangerouslySetInnerHTML:{__html:""}})';
    replace('te()&&k(M.div,{className:`framer-ic0eg3`', 'te()&&' + slot + ',te()&&k(M.div,{className:`framer-ic0eg3`');
    replace('layoutId:`RgeKU8pmn`})]})]})', 'layoutId:`RgeKU8pmn`})]}),!te()&&' + slot + ']})');
    // Static copy of the site has no Framer editing surface.
    replace(/EditorBar:r===void 0\?void 0:.*?,adaptLayoutToTextDirection:/,'adaptLayoutToTextDirection:');
  }
  if (file.startsWith('Material.')) {
    replace('let e=await import(`${D}${w}${E||``}.js@0.0.32`)', 'let e=await(w==="ArrowForward"&&!E?import("./ArrowForward.js"):import(`${D}${w}${E||``}.js@0.0.32`))');
  }
  for (const [from, to] of assets) {
    code = code.replaceAll(from, '/assets/home/' + to);
  }
  return code;
}

async function bundle(server) {
  const result = await esbuild.build({
    entryPoints: ['script_main.CXaUYHV0.mjs'],
    bundle: true, minify: true, format: 'esm', platform: 'browser', target: 'es2020',
    write: false, legalComments: 'inline', charset: 'utf8',
    banner: { js: '/* Hassan portfolio — Framer home export, SS3tgRVYiOaJcxEJsztvB / CXaUYHV0. */' },
    plugins: [{
      name: 'home-export',
      setup(build) {
        build.onResolve({ filter: /.*/ }, args => {
          if (args.path === './home-bio.mjs') return { path: path.join(__dirname, 'home-bio.mjs') };
          const file = path.basename(args.path);
          if (Object.hasOwn(files.modules, file)) return { path: file, namespace: 'home' };
          // Keep dynamic imports for unrelated Framer routes out of this build.
          if (args.kind === 'dynamic-import') return { path: new URL(args.path, site).href, external: true };
          throw new Error('Unexpected dependency ' + args.path);
        });
        build.onLoad({ filter: /.*/, namespace: 'home' }, async ({ path }) => ({
          contents: patch(path, await source(path), server), loader: 'js'
        }));
      }
    }]
  });
  return result.outputFiles[0].text;
}

async function prerender() {
  const compiled = Buffer.from(await bundle(true)).toString('base64');
  const { getPageRoot, homeReact } = await import('data:text/javascript;base64,' + compiled);
  // ReactDOMServer must use the same React instance as the exported components.
  const react = require.resolve('react');
  require(react);
  require.cache[react].exports = homeReact;
  const renderer = require('react-dom/server');
  if (renderer.version !== homeReact.version) throw new Error('Expected React DOM ' + homeReact.version);
  const page = await getPageRoot({ routeId: 'augiA20Il', localeId: 'default' });
  const stream = new PassThrough();
  const render = renderer.renderToPipeableStream(page, {
    onAllReady() { render.pipe(stream); },
    onError(error) { stream.destroy(error); }
  });
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks).toString()
    .replaceAll('<div class="ssr-variant-group-separator"></div>', '')
    .replaceAll('href="./about"', 'href="/about/"')
    .replaceAll('href="./projects"', 'href="/projects/"')
    .replaceAll('href="./"', 'href="/"');
}

async function main() {
  for (const [, file] of assets) fs.accessSync(path.join(project, 'assets/home', file));
  const page = path.join(project, 'index.html');
  const html = fs.readFileSync(page, 'utf8');
  const start = html.indexOf('<!--$-->', html.indexOf('<div id="main"'));
  const end = html.indexOf('</div><script>', html.indexOf('id="template-overlay"'));
  if (start < 0 || end <= start) throw new Error('Unexpected home page structure');
  const client = await bundle(false);
  const markup = await prerender();
  if (!markup.includes('data-work-list') || !markup.includes('site-language') || !markup.includes('home-career')) {
    throw new Error('Missing portfolio slots');
  }
  fs.writeFileSync(path.join(project, 'assets/home/home.mjs'), client);
  fs.writeFileSync(page, html.slice(0, start) + markup + html.slice(end));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
