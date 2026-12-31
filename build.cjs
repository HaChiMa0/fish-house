const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const encode = name => fs.readFileSync(path.join(__dirname, 'assets', name)).toString('base64');
const fish = fs.readdirSync(path.join(__dirname, 'assets')).filter(f => /^0[123]-.*\.png$/.test(f)).sort();
if (fish.length !== 3) throw Error('Expected one PNG per fish');
const src = path.join(__dirname, 'src');
let js = esbuild.buildSync({
  stdin: {contents: read('src/kitchen.js'), resolveDir: src},
  bundle: true, write: false, minify: true, legalComments: 'inline', target: 'es2020'
}).outputFiles[0].text;
function embed(marker, value) {
  if (!js.includes(marker)) throw Error('Missing asset marker ' + marker);
  js = js.replace(marker, () => value);
}
embed('"DB_TEXTURES"', JSON.stringify(fish.map(f => 'data:image/png;base64,' + encode(f))));
embed('"KITCHEN_MAPS"', JSON.stringify([4,5,6].map(n => 'data:image/jpeg;base64,' + encode('surface' + n + '.jpg'))));
embed('THOCK_BASE64', encode('clip.wav'));
const page = read('src/kitchen.html').replace('/*game*/', () => js.replace(/<\/script/gi, '<\\/script'));
const notice = read('src/THREE-LICENSE.txt').trim();
fs.writeFileSync(path.join(__dirname, 'index.html'), page.trimEnd() + '\n<!--\n' + notice + '\n\n-->\n');
