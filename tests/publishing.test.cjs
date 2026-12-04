const {test}=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const r=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
test('canonical GitHub URLs in source and docs',()=>{
 for(const file of ['README.md','codepen/html.html','index.html','RIGHTS.md','docs/RESEARCH.md']){
  assert.doesNotMatch(r(file),/https?:\/\/(?:elizguei\.github\.io|github\.com\/elizguei)(?:\/|$)/i);
 }
 assert.match(r('README.md'),/https:\/\/kueiarts\.github\.io\/bopomofo-captcha\//);
 assert.match(r('codepen/html.html'),/https:\/\/github\.com\/kueiarts\/bopomofo-captcha\/blob\/main\/docs\/PROTOCOL\.md/);
});
test('previous MIT rights and designated new research scope',()=>{
 assert.match(r('LICENSE'),/Copyright \(c\) 2026 elizguei/);
 assert.match(r('RIGHTS.md'),/existing permissions remain intact/);
 assert.match(r('docs/RESEARCH.md'),/creativecommons\.org\/licenses\/by-nc\/4\.0\//);
});

test('About identifies the artist and independent research practice',()=>{
 const s=r('codepen/html.html');
 assert.match(s,/id="peoplePracticeTitle">People &amp; practice\./);
 assert.match(s,/Yu-Chien Kuei is a Taiwanese artist and interdisciplinary designer/);
 assert.match(s,/Xenoesis Lab is an independent artistic research practice/);
 assert.match(s,/https:\/\/kueiarts\.github\.io\/nipple-color-system\//);
 assert.match(s,/Existing MIT permissions remain intact/);
});

test('About research precedes the single people and practice section',()=>{
 const s=r('codepen/html.html').split('<section id="aboutPage"')[1].split('</main>')[0];
 assert.match(s,/ARTIST \/ YU-CHIEN KUEI<br>OPEN RESEARCH PROTOTYPE \/ V2\.1\.0/);
 assert.equal((s.match(/Yu-Chien Kuei is a Taiwanese artist/g)||[]).length,1);
 assert.doesNotMatch(s,/Artist \/ interdisciplinary designer/);
 assert.ok(s.indexOf('Selected references.')<s.indexOf('id="peoplePracticeTitle"'));
 assert.match(s,/Only the first is directly scored/);
});

test('all four pages use the shared editorial intro and footer',()=>{
 const s=r('codepen/html.html');
 assert.equal((s.match(/class="page-intro series-intro/g)||[]).length,4);
 assert.match(s,/XENOESIS LAB \/ 001/);
 assert.match(s,/FIG\. 01 \/ Three layers of cultural legibility/);
 assert.doesNotMatch(s.split('<footer')[1],/View source/);
});

test('shared shell, continuous About and two-column experience',()=>{
 const s=r('codepen/html.html');
 assert.match(s,/<span class="meta">XENOESIS LAB \/ 001<\/span><\/header>/);
 assert.doesNotMatch(s.split('</header>')[0],/GitHub/);
 assert.match(s,/<footer class="site-footer"><span>© 2026 Yu-Chien Kuei \/ KUEIARTS \/ Xenoesis Lab<\/span><span>Open research prototype · V2\.1\.0<\/span><\/footer>/);
 assert.doesNotMatch(s,/M16 181h212|07 \/ Selected references|class="side-note/);
 assert.match(s,/class="experience-stimulus"/);assert.match(s,/class="experience-controls"/);
 assert.match(s,/class="research-credits-grid"/);
});


test('About diagram uses ㄅㄆㄇㄈ on desktop and mobile',()=>{
 const s=r('codepen/html.html').split('<figure class="series-figure">')[1].split('</figure>')[0];
 assert.equal((s.match(/ㄅㄆㄇㄈ/g)||[]).length,2);
 assert.doesNotMatch(s,/ㄇㄉㄈㄎ/);
});

test('Experience restores the original writing-system specimen',()=>{
 const s=r('codepen/html.html').split('<section id="experiencePage"')[1].split('</section>')[0];
 assert.match(s,/class="glyph-index">ㄅ ㄆ ㄇ ㄈ<\/p>/);
 assert.match(s,/Bopomofo \(Zhuyin\)<br>37 phonetic symbols/);
 assert.match(s,/class="script-specimen"/);
});
