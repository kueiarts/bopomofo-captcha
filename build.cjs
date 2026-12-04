const fs=require('node:fs'), path=require('node:path');const r=n=>fs.readFileSync(path.join(__dirname,'codepen',n),'utf8');const output=`<!doctype html>\n<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Bopomofo CAPTCHA | KUEIARTS</title><style>\n${r('style.css')}\n</style></head><body>\n${r('html.html')}\n<script>\n${r('script.js')}\n</script></body></html>`;
const dest=path.join(__dirname,'index.html');
if(process.argv.includes('--check')){
 if(fs.readFileSync(dest,'utf8')!==output){console.error('Standalone build is out of sync. Run npm run build.');process.exitCode=1;}
 else console.log('PASS: standalone build matches CodePen source');
}else fs.writeFileSync(dest,output);
