const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
global.window={devicePixelRatio:1};require('../dist/exercise.js');const R=global.window.RitmoMotion;
const dir=path.resolve(__dirname,'../dist/media');
test('all 12 original guides have a local MP4 and two WebP images',()=>{assert.equal(Object.keys(R.guides).length,12);for(const id of Object.keys(R.guides)){const v=fs.readFileSync(path.join(dir,id+'-demo.mp4'));assert.equal(v.toString('ascii',4,8),'ftyp');assert.ok(v.length>1000&&v.length<200000);for(const p of ['start','move']){const img=fs.readFileSync(path.join(dir,id+'-'+p+'.webp'));assert.equal(img.toString('ascii',8,12),'WEBP');assert.ok(img.length>100);}}});
test('the media selector has four modes and starts without autoplay',()=>{const m=R.markup('curl');for(const k of ['video','images','animation','reference'])assert.ok(m.includes('data-media-mode="'+k+'"'));assert.ok(m.includes('controls playsinline'));assert.ok(!m.includes('autoplay'));});
test('all twelve guides have explicit external references and no embeds',()=>{assert.equal(Object.keys(R.references).length,12);for(const [id,r] of Object.entries(R.references)){assert.ok(R.guides[id]);assert.ok(['video','photos','text'].includes(r.kind));assert.equal(new URL(r.url).protocol,'https:');const m=R.markup(id,'reference');assert.ok(m.includes(r.url));assert.ok(m.includes(r.provider));assert.ok(m.includes('target="_blank"'));assert.ok(m.includes('rel="noopener noreferrer"'));assert.ok(!m.includes('<iframe'));assert.ok(!m.includes('<video'));}assert.equal(R.references.row.url,'https://www.youtube.com/watch?v=JIXkf_i3kG0&t=497s');assert.equal(R.references.breath.kind,'text');});
test('references do not cause external requests from the default local media view',()=>{for(const id of Object.keys(R.guides)){const m=R.markup(id,'video');assert.doesNotMatch(m,/src="https?:/);assert.doesNotMatch(m,/href="https?:/);assert.match(m,/poster="\.\/media\//);}});
test('the manifest and assets work under a GitHub Pages repository subpath',()=>{const m=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/manifest.webmanifest')));assert.equal(m.start_url,'./');assert.equal(m.id,'./');assert.equal(m.scope,'./');const index=fs.readFileSync(path.resolve(__dirname,'../dist/index.html'),'utf8');assert.ok(index.includes('./design-v5.css'));});

test('fallback branch-root entry opens the application, not the README',()=>{const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');assert.ok(html.includes('url=./dist/'));assert.ok(fs.existsSync(path.resolve(__dirname,'../dist/index.html')));});

test('Ritmo 7 ships an original editorial WebP and licensed local display font',()=>{
 const media=fs.readFileSync(path.join(dir,'ritmo-studio.webp'));
 assert.equal(media.toString('ascii',8,12),'WEBP');assert.ok(media.length<200000);
 assert.ok(fs.existsSync(path.resolve(__dirname,'../dist/fonts/barlow-condensed-bold.ttf')));
 assert.match(fs.readFileSync(path.resolve(__dirname,'../dist/fonts/LICENSE-Barlow.txt'),'utf8'),/SIL OPEN FONT LICENSE/i);
 const index=fs.readFileSync(path.resolve(__dirname,'../dist/index.html'),'utf8');
 assert.match(index,/ritmo-v8\.css\?v=8\.0\.0/);
 assert.match(index,/<header class="sidebar app-header">/);
});
