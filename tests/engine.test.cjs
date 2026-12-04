const {test}=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const moduleBox={exports:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../codepen/script.js'),'utf8').split('/* Derived from')[0],{module:moduleBox});const E=moduleBox.exports;
test('37 Bopomofo, 26 Latin',()=>{assert.equal(E.ALPHABETS.bopomofo.length,37);assert.equal(E.ALPHABETS.latin.length,26)});
test('four glyphs and deterministic seed',()=>{let a=E.createChallenge(),b=E.createChallenge();assert.equal(a.answer.length,4);assert.equal(a.answer,b.answer);assert.equal(a.id,b.id)});
test('intensity independent of answer',()=>{assert.equal(E.createChallenge({intensity:0}).answer,E.createChallenge({intensity:100}).answer)});
test('Latin glyphs',()=>assert.match(E.createChallenge({script:'latin'}).answer,/^[A-Z]{4}$/));
test('invalid configuration',()=>{assert.throws(()=>E.createChallenge({intensity:101}));assert.throws(()=>E.createChallenge({script:'unknown'}))});
test('24 balanced protocol conditions',()=>{const p=E.makeProtocol();assert.equal(p.length,24);for(const script of ['latin','bopomofo'])for(const intensity of [0,33,66,100])assert.equal(p.filter(c=>c.script===script&&c.intensity===intensity).length,3)});
test('exact and CER',()=>{assert.equal(E.score('ABCD','ab cd').exact,true);assert.equal(E.score('ABCD','ABXD').cer,.25);assert.equal(E.score('ABCD','').cer,1)});
test('paired gap excludes unpaired responses',()=>{const g=E.summarize([{script:'latin',intensity:0,humanExact:true,modelExact:false},{script:'latin',intensity:0,humanExact:false}])[0];assert.equal(g.humanRate,.5);assert.equal(g.pairedGap,1)});
test('CSV escapes formulas and quotes',()=>assert.equal(E.csv([{a:'=1',b:'a"b'}],['a','b']),`a,b\r\n"'=1","a""b"`));

test('default anatomy seed reproduces ㄇㄉㄈㄎ',()=>{const source=fs.readFileSync(path.join(__dirname,'../codepen/script.js'),'utf8');const seed=source.match(/anatomySeed='([^']+)'/)[1];assert.equal(E.createChallenge({seed,intensity:0}).answer,'ㄇㄉㄈㄎ');});
