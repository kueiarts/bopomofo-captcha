/* Bopomofo CAPTCHA 2.0 — deterministic stimulus specification. */
(function(root,factory){ const api=factory(); if(typeof module==='object'&&module.exports) module.exports=api; else root.BopoEngine=api; })(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const ALPHABETS=Object.freeze({bopomofo:'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ',latin:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'});
const LEVELS=Object.freeze([0,33,66,100]);
function hash(s){let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){let a=typeof seed==='number'?seed>>>0:hash(seed);return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
function normalize(s){return String(s??'').normalize('NFKC').replace(/[\s\u200B\uFEFF]/gu,'').toUpperCase();}
function distance(a,b){a=Array.from(normalize(a));b=Array.from(normalize(b));let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(q[j-1]+1,p[j]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q;}return p[b.length];}
function score(answer,guess){const a=normalize(answer),g=normalize(guess),d=distance(a,g);return {exact:a===g,editDistance:d,cer:a.length?d/Array.from(a).length:null};}
function createChallenge({seed='KUEI-001',script='bopomofo',intensity=100,length=4}={}){if(!Object.hasOwn(ALPHABETS,script))throw new Error('Unknown script');if(!Number.isInteger(length)||length<3||length>8)throw new Error('Length must be 3–8');if(!Number.isInteger(intensity)||intensity<0||intensity>100)throw new Error('Intensity must be 0–100');seed=String(seed).trim();if(!seed||seed.length>80)throw new Error('Seed must contain 1–80 characters');const r=rng(seed+'|symbols');const alphabet=Array.from(ALPHABETS[script]);const answer=Array.from({length},()=>alphabet[Math.floor(r()*alphabet.length)]).join('');return {version:'2.1.0',id:`v210-${script}-${intensity}-${length}-${hash(seed).toString(16).padStart(8,'0')}`,seed,script,intensity,length,answer};}
function makeProtocol(seed='KUEI-PILOT-01',repeats=3){if(!Number.isInteger(repeats)||repeats<1||repeats>10)throw new Error('Repeats must be 1–10');const out=[];for(let i=1;i<=repeats;i++)for(const intensity of LEVELS)for(const script of ['bopomofo','latin'])out.push(createChallenge({seed:`${seed}/${i}/${intensity}`,script,intensity,length:4}));const random=rng(seed+'|order');for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function summarize(rows){const groups={};for(const row of rows){const key=row.script+' / '+row.intensity;const g=groups[key]??={script:row.script,intensity:row.intensity,humanN:0,humanExact:0,modelN:0,modelExact:0,pairedN:0,pairedHumanExact:0,pairedModelExact:0};if(typeof row.humanExact==='boolean'){g.humanN++;g.humanExact+=Number(row.humanExact);}if(typeof row.modelExact==='boolean'){g.modelN++;g.modelExact+=Number(row.modelExact);}if(typeof row.humanExact==='boolean'&&typeof row.modelExact==='boolean'){g.pairedN++;g.pairedHumanExact+=Number(row.humanExact);g.pairedModelExact+=Number(row.modelExact);}}return Object.values(groups).map(g=>({...g,humanRate:g.humanN?g.humanExact/g.humanN:null,modelRate:g.modelN?g.modelExact/g.modelN:null,pairedGap:g.pairedN?(g.pairedHumanExact-g.pairedModelExact)/g.pairedN:null})).sort((a,b)=>a.script.localeCompare(b.script)||a.intensity-b.intensity);}
function csv(rows,headers){return [headers.join(','),...rows.map(row=>headers.map(k=>{let s=String(row[k]??'');if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}).join(','))].join('\r\n');}
return {ALPHABETS,LEVELS,hash,rng,normalize,distance,score,createChallenge,makeProtocol,summarize,csv};
});

/* Derived from the supplied CodePen JavaScript, preserving its five rendering stages. */
function render(captchaCanvas,spec){
 const E=window.BopoEngine; let d=spec.intensity/100;
 const level=key=>(spec.parameters?.[key]??spec.intensity)/100;
 const capture=(index)=>{if(spec.capture)spec.capture(index,captchaCanvas);};
 captchaCanvas.width=300;captchaCanvas.height=100;
 const ctx=captchaCanvas.getContext('2d',{willReadFrequently:true});let random;
function drawCaptcha() {
    random = E.rng(spec.seed + "|background");
    // 清空 Canvas 並設置初始背景 (可以考慮透明，讓干擾元素更突出)
    ctx.clearRect(0, 0, captchaCanvas.width, captchaCanvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, captchaCanvas.width, captchaCanvas.height);
    // ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'; // 如果 Canvas 容器的背景色是透明的，這裡可以補一個半透明白色
    // ctx.fillRect(0, 0, captchaCanvas.width, captchaCanvas.height);


    // 步驟 1: 繪製更多的背景干擾線和點 (在文字下方)
    d=level("background"); drawBackgroundNoise(); capture(1);
    d=level("geometry");

    const captcha = spec.answer;
    random = E.rng(spec.seed + "|glyphs");

    // 步驟 2: 繪製注音符號 (帶有更強烈的變形)
    for (let i = 0; i < captcha.length; i++) {
        const char = captcha[i];

        ctx.save(); // 儲存當前狀態

        // 更大的隨機字體大小
        const fontSize = 52 + (random() * 25 - 12) * d; // 從 40px 到 65px，範圍更大
        // 隨機字重和顏色 (注音符號通常筆畫較少，顏色變化可增加難度)
        ctx.font = `${random() > 0.5 ? 'bold' : 'normal'} ${fontSize}px "Noto Sans TC", "Noto Sans CJK TC", "PingFang TC", "Microsoft JhengHei", sans-serif`;
        const hue=random()*360, sat=70+random()*20, light=30+random()*30;
        ctx.fillStyle = `hsl(${hue}, ${sat*level("color")}%, ${18+(light-18)*level("color")}%)`; // 隨機顏色，飽和度和亮度有變化

        // 隨機位置偏移 (偏移量更大，增加重疊)
        const slot = captchaCanvas.width / captcha.length;
        const x = (i + 0.5) * slot + (random() - 0.5) * Math.min(40, slot * 0.38) * d; // 偏移範圍增加到 +/- 20px
        const y = captchaCanvas.height / 2 + (random() - 0.5) * 30 * d; // 垂直偏移範圍增加到 +/- 15px

        ctx.translate(x, y); // 移動到字符位置

        // 更誇張的隨機旋轉
        ctx.rotate((random() - 0.5) * 1.5 * d); // 旋轉範圍 (-0.75 到 0.75 弧度，約 +/- 43 度)

        // 更大的隨機扭曲 (Shear/Skew)
        const shearX = (random() - 0.5) * 0.4 * d; // +/- 0.2
        const shearY = (random() - 0.5) * 0.4 * d; // +/- 0.2
        ctx.transform(1, shearY, shearX, 1, 0, 0); // 應用扭曲

        // 隨機應用模糊 (字元級別)
        const blurChance = random(), blurStrength = (0.5 + random() * 1.5) * level("blur");
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if (spec.parameters && level("blur") > 0) {
            // Anatomy only: visible, continuous blur on every glyph, even without Canvas filter support.
            drawAnatomyBlurredGlyph(char, 3 * level("blur"));
        } else {
            ctx.filter = blurChance > 0.6 && level("blur") > 0 ? `blur(${blurStrength}px)` : 'none';
            ctx.fillText(char, 0, 0);
        }
        ctx.restore(); // 恢復之前儲存的狀態
    }

    // 步驟 3: 在文字上方繪製更多干擾 (隨機線、點、矩形)
    random = E.rng(spec.seed + "|foreground");
    capture(2); d=level("foreground"); drawForegroundNoise(); capture(3);


    // 步驟 4: 像素級波浪扭曲效果 (更強)
    random = E.rng(spec.seed + "|wave");
    d=level("wave"); if (d > 0) applyPixelWaveDistortion(); capture(4);

    // 步驟 5: 應用整體 Canvas 濾鏡 (在所有繪製完成後)
    random = E.rng(spec.seed + "|filter");
    d=level("filter"); if (d > 0) applyGlobalCanvasFilter(); capture(5);
}

// Blur a single transformed glyph's alpha mask, not the background or foreground noise.
// A separable Gaussian avoids reliance on CanvasRenderingContext2D.filter in Safari.
function drawAnatomyBlurredGlyph(char, sigma) {
    const w=captchaCanvas.width,h=captchaCanvas.height;
    const layer=document.createElement('canvas');layer.width=w;layer.height=h;
    const g=layer.getContext('2d',{willReadFrequently:true});
    g.setTransform(ctx.getTransform());g.font=ctx.font;g.textAlign=ctx.textAlign;
    g.textBaseline=ctx.textBaseline;g.fillStyle=ctx.fillStyle;g.fillText(char,0,0);
    const image=g.getImageData(0,0,w,h),data=image.data;
    const radius=Math.ceil(3*sigma),weights=[];let total=0;
    for(let k=-radius;k<=radius;k++){const weight=Math.exp(-k*k/(2*sigma*sigma));weights.push(weight);total+=weight;}
    for(let k=0;k<weights.length;k++)weights[k]/=total;
    const horizontal=new Float32Array(w*h),alpha=new Float32Array(w*h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        let a=0;for(let k=-radius;k<=radius;k++)if(x+k>=0&&x+k<w)a+=data[(y*w+x+k)*4+3]*weights[k+radius];
        horizontal[y*w+x]=a;
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        let a=0;for(let k=-radius;k<=radius;k++)if(y+k>=0&&y+k<h)a+=horizontal[(y+k)*w+x]*weights[k+radius];
        alpha[y*w+x]=a;
    }
    for(let i=0;i<alpha.length;i++){data[i*4]=255;data[i*4+1]=255;data[i*4+2]=255;data[i*4+3]=alpha[i];}
    g.putImageData(image,0,0);g.resetTransform();g.globalCompositeOperation='source-in';
    g.fillStyle=ctx.fillStyle;g.fillRect(0,0,w,h);
    ctx.save();ctx.resetTransform();ctx.drawImage(layer,0,0);ctx.restore();
}

// 繪製背景干擾 (在文字下方)
function drawBackgroundNoise() {
    // 更多、更複雜的直線
    for (let i = 0; i < Math.round(20 * d); i++) {
        ctx.beginPath();
        ctx.moveTo(random() * captchaCanvas.width, random() * captchaCanvas.height);
        ctx.lineTo(random() * captchaCanvas.width, random() * captchaCanvas.height);
        // 顏色隨機，可能接近文字顏色
        ctx.strokeStyle = `rgba(${Math.floor(random() * 150)}, ${Math.floor(random() * 150)}, ${Math.floor(random() * 150)}, ${0.1 + random() * 0.4})`;
        ctx.lineWidth = 1 + random() * 3; // 更粗
        ctx.stroke();
    }

    // 更多的貝茲曲線 (波浪線)
    for (let i = 0; i < Math.round(6 * d); i++) {
        ctx.beginPath();
        ctx.moveTo(0, random() * captchaCanvas.height);
        const cp1x = random() * captchaCanvas.width;
        const cp1y = random() * captchaCanvas.height;
        const cp2x = random() * captchaCanvas.width;
        const cp2y = random() * captchaCanvas.height;
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, captchaCanvas.width, random() * captchaCanvas.height);
        ctx.strokeStyle = `rgba(${Math.floor(random() * 255)}, ${Math.floor(random() * 255)}, ${Math.floor(random() * 255)}, ${(0.2 + random() * 0.5)*d})`;
        ctx.lineWidth = 1 + random() * 3;
        ctx.stroke();
    }

    // 更多的圓點和矩形作為背景噪點
    for (let i = 0; i < Math.round(150 * d); i++) {
        ctx.beginPath();
        if (random() < 0.5) { // 隨機圓點或矩形
            ctx.arc(random() * captchaCanvas.width, random() * captchaCanvas.height, 1 + random() * 2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${Math.floor(random() * 255)}, ${Math.floor(random() * 255)}, ${Math.floor(random() * 255)}, ${0.1 + random() * 0.4})`;
            ctx.fill();
        } else {
            const rectX = random() * captchaCanvas.width;
            const rectY = random() * captchaCanvas.height;
            const rectW = 2 + random() * 8;
            const rectH = 2 + random() * 8;
            ctx.save();
            ctx.translate(rectX, rectY);
            ctx.rotate(random() * Math.PI / 2); // 0-90度旋轉
            ctx.fillStyle = `rgba(${Math.floor(random() * 255)}, ${Math.floor(random() * 255)}, ${Math.floor(random() * 255)}, ${0.1 + random() * 0.4})`;
            ctx.fillRect(-rectW/2, -rectH/2, rectW, rectH);
            ctx.restore();
        }
    }
}

// 繪製前景干擾 (在文字上方)
function drawForegroundNoise() {
    // 少量的、更粗的、顏色更接近字元的線條，會覆蓋部分文字
    for (let i = 0; i < Math.round(5 * d); i++) {
        ctx.beginPath();
        ctx.moveTo(random() * captchaCanvas.width, random() * captchaCanvas.height);
        ctx.lineTo(random() * captchaCanvas.width, random() * captchaCanvas.height);
        ctx.strokeStyle = `rgba(0, 0, 0, ${0.1 + random() * 0.3})`; // 黑色或深灰色，半透明
        ctx.lineWidth = 2 + random() * 4; // 更粗
        ctx.stroke();
    }

    // 少量、大尺寸、高透明度的點或圓圈，作為前景干擾
    for (let i = 0; i < Math.round(30 * d); i++) {
        ctx.beginPath();
        ctx.arc(random() * captchaCanvas.width, random() * captchaCanvas.height, 2 + random() * 3, 0, Math.PI * 2); // 較大半徑
        ctx.fillStyle = `rgba(${Math.floor(random() * 255)}, ${Math.floor(random() * 255)}, ${Math.floor(random() * 255)}, ${0.3 + random() * 0.4})`; // 更明顯的透明度
        ctx.fill();
    }
}

// 像素級波浪扭曲效果 (更強)
function applyPixelWaveDistortion() {
    const imageData = ctx.getImageData(0, 0, captchaCanvas.width, captchaCanvas.height);
    const data = imageData.data;
    const originalData = new Uint8ClampedArray(data); // 創建原始像素數據的副本

    const distortionStrength = (8 + random() * 4) * d; // 像素最大移動距離 (8-12 像素，更強)
    const waveFrequency = 0.08 + random() * 0.04; // 波浪頻率 (0.08-0.12，更密集)
    const wavePhaseX = random() * Math.PI * 2; // 隨機波浪起始點
    const wavePhaseY = random() * Math.PI * 2;

    for (let y = 0; y < captchaCanvas.height; y++) {
        for (let x = 0; x < captchaCanvas.width; x++) {
            // 兩個獨立的波浪方向
            const offsetX = Math.sin(x * waveFrequency + wavePhaseX) * distortionStrength;
            const offsetY = Math.cos(y * waveFrequency * 1.2 + wavePhaseY) * distortionStrength * 0.7; // 另一組波浪，強度略低

            const newX = x + offsetX;
            const newY = y + offsetY;

            // 確保取樣的像素在 Canvas 範圍內
            const clampedNewX = Math.max(0, Math.min(captchaCanvas.width - 1, newX));
            const clampedNewY = Math.max(0, Math.min(captchaCanvas.height - 1, newY));

            // 計算原始像素數據的索引
            const originalIndex = (Math.floor(clampedNewY) * captchaCanvas.width + Math.floor(clampedNewX)) * 4;
            // 計算當前像素數據的索引
            const newIndex = (y * captchaCanvas.width + x) * 4;

            // 將原始位置的像素顏色複製到新位置
            data[newIndex] = originalData[originalIndex];      // R
            data[newIndex + 1] = originalData[originalIndex + 1]; // G
            data[newIndex + 2] = originalData[originalIndex + 2]; // B
            data[newIndex + 3] = originalData[originalIndex + 3]; // A (保持透明度)
        }
    }
    ctx.putImageData(imageData, 0, 0); // 將修改後的像素數據放回 Canvas
}

// 應用整體 Canvas 濾鏡 (更強、更多樣)
function applyGlobalCanvasFilter() {
    const filters = [
        `blur(${(0.3 + random() * 1.2)*d}px)`, // 1px-3px 模糊
        `contrast(${100 + random() * 45*d}%) brightness(${100 + random() * 15*d}%)`, // 更大對比和亮度變化
        `saturate(${100 + random() * 45*d}%) hue-rotate(${random() * 360*d}deg)`, // 更大飽和和色相旋轉
        `drop-shadow(${2*d}px ${2*d}px ${4*d}px rgba(0,0,0,${0.5*d}))`, // 更明顯的陰影
        // Original undefined SVG #wavy filter omitted; pixel wave remains.
        `grayscale(${(0.2 + random() * 0.5)*d})`, // 20%-70% 灰度化
        `sepia(${(0.2 + random() * 0.5)*d})`, // 20%-70% 懷舊色
        'none' // 隨機無濾鏡，增加變化性
    ];

    // 隨機選擇 1 到 3 個濾鏡組合
    let appliedFilters = [];
    const numFilters = 1;
    for (let i = 0; i < numFilters; i++) {
        const randomIndex = Math.floor(random() * filters.length);
        appliedFilters.push(filters[randomIndex]);
    }
    // 設置 Canvas 的 filter 屬性
    // Bake the final filter into the exported PNG (CSS-only filters were missing from exports).
    const scratch=document.createElement('canvas'); scratch.width=captchaCanvas.width; scratch.height=captchaCanvas.height;
    scratch.getContext('2d').drawImage(captchaCanvas,0,0);
    const filter=appliedFilters.filter(f=>f!=='none').join(' ')||'none';
    if ('filter' in ctx) { ctx.clearRect(0,0,captchaCanvas.width,captchaCanvas.height); ctx.fillStyle='#fff';ctx.fillRect(0,0,captchaCanvas.width,captchaCanvas.height);ctx.filter=filter;ctx.drawImage(scratch,0,0);ctx.filter='none'; }

}



drawCaptcha();
}

const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function zip(entries){let offset=0,centralLength=0,local=[],central=[];const enc=new TextEncoder();for(const entry of entries){const n=enc.encode(entry.name),d=entry.data,crc=crc32(d),h=new Uint8Array(30+n.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,crc,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,n.length,true);h.set(n,30);local.push(h,d);const ch=new Uint8Array(46+n.length),cv=new DataView(ch.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint32(16,crc,true);cv.setUint32(20,d.length,true);cv.setUint32(24,d.length,true);cv.setUint16(28,n.length,true);cv.setUint32(42,offset,true);ch.set(n,46);central.push(ch);offset+=h.length+d.length;centralLength+=ch.length;}const end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,centralLength,true);v.setUint32(16,offset,true);return new Blob([...local,...central,end],{type:'application/zip'});}

/* v2 interaction layer. The original experience and the experiment are separate. */
(function(){
'use strict';
const E=window.BopoEngine,$=id=>document.getElementById(id);
let play,current,started,closed=false,rows=[],playCount=0;
const PLAY_INTENSITY=60;
function seed(){const a=new Uint32Array(2);crypto.getRandomValues(a);return 'KUEI-'+Array.from(a,n=>n.toString(16).padStart(8,'0')).join('');}
function show(id){for(const name of ['captchaScreen','nextScreen'])$(name).classList.toggle('hidden',name!==id);}
function playNew(clear=true){play=E.createChallenge({seed:seed(),intensity:PLAY_INTENSITY});$('playNumber').textContent=String(++playCount).padStart(3,'0');render($('captchaCanvas'),play);$('captchaInput').value='';if(clear){$('messageBox').textContent='';$('messageBox').className='text-center text-lg font-medium';}}
function verify(){const guess=E.normalize($('captchaInput').value);if(!guess){$('messageBox').textContent='Enter the four symbols.';return;}if(E.score(play.answer,guess).exact){$('messageBox').textContent='Verification complete.';$('messageBox').className='text-center text-lg font-semibold text-green-600';show('nextScreen');}else{$('messageBox').textContent='Verification failed. Try a new specimen.';$('messageBox').className='text-center text-lg font-semibold text-red-600';playNew(false);}}
function keyboard(container,input,script){const k=$(container);k.replaceChildren();for(const ch of [...E.ALPHABETS[script],'⌫','CLR']){const b=document.createElement('button');b.type='button';b.textContent=ch;b.setAttribute('aria-label',ch==='⌫'?'Backspace':ch==='CLR'?'Clear':ch);b.onclick=()=>{const f=$(input);if(f.disabled)return;if(ch==='⌫')f.value=Array.from(f.value).slice(0,-1).join('');else if(ch==='CLR')f.value='';else if(f.value.length<80)f.value+=ch;f.focus();};k.append(b);}}
function enter(e,fn){if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();fn();}}
$('refreshButton').onclick=()=>playNew();$('verifyButton').onclick=verify;$('captchaInput').onkeydown=e=>enter(e,verify);$('backButton').onclick=()=>{show('captchaScreen');playNew();};keyboard('playKeys','captchaInput','bopomofo');
function researchNew(){try{current=E.createChallenge({seed:$('seedInput').value,script:$('scriptSelect').value,intensity:Number($('intensity').value),length:4});}catch(e){$('researchStatus').textContent=e.message;return;}render($('researchCanvas'),current);started=performance.now();closed=false;$('challengeId').textContent=current.id+' · '+current.script+' · D'+current.intensity;$('researchGuess').value='';$('modelName').value='';$('modelGuess').value='';$('modelNone').checked=false;for(const id of ['researchGuess','modelName','modelGuess','modelNone','recordTrial','skipTrial'])$(id).disabled=false;$('researchStatus').textContent='';keyboard('researchKeys','researchGuess',current.script);}
const pages={experience:'experiencePage',laboratory:'researchScreen',methodology:'methodologyPage',about:'aboutPage'};
function navigate(){const key=location.hash.slice(1);const selected=Object.hasOwn(pages,key)?key:'experience';for(const [name,id] of Object.entries(pages))$(id).classList.toggle('hidden',name!==selected);document.querySelectorAll('[data-page]').forEach(a=>{if(a.dataset.page===selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});if(selected==='laboratory'&&!current)researchNew();if(selected==='methodology'&&!anatomyReady)initAnatomy();window.scrollTo(0,0);}
document.querySelectorAll('button[data-page]').forEach(b=>b.addEventListener('click',()=>{location.hash=b.dataset.page;}));
window.addEventListener('hashchange',navigate);document.querySelectorAll('[data-research]').forEach(b=>b.onclick=()=>{location.hash='laboratory';});
const anatomyDefaults={geometry:60,background:60,foreground:60,wave:60,blur:60,color:60,filter:60};
let anatomyReady=false,anatomySeed='ANATOMY-716602',anatomyParams={...anatomyDefaults};
const anatomyNames={geometry:'Geometry / rotation & shear',background:'Background interference',foreground:'Foreground interference',wave:'Pixel displacement',blur:'Glyph blur',color:'Color variation',filter:'Final filter'};
function initAnatomy(){anatomyReady=true;const names=['Original glyphs','Background interference','Geometric glyphs + background','Foreground interference','Pixel displacement','Final rendering'];for(const [i,name] of names.entries()){const fig=document.createElement('figure'),c=document.createElement('canvas'),caption=document.createElement('figcaption');c.id='anatomyStage'+i;c.width=300;c.height=100;c.setAttribute('role','img');c.setAttribute('aria-label',name);caption.textContent=String(i+1).padStart(2,'0')+' / '+name;fig.append(c,caption);$('anatomyStages').append(fig);}for(const [key,name] of Object.entries(anatomyNames)){const label=document.createElement('label'),o=document.createElement('output'),r=document.createElement('input');label.className='range-label';label.htmlFor='anatomy-'+key;label.append(name,o);o.id='anatomy-out-'+key;r.id=label.htmlFor;r.type='range';r.min='0';r.max='100';r.value=anatomyParams[key];r.oninput=()=>{anatomyParams[key]=Number(r.value);updateAnatomy();};$('anatomyControls').append(label,r);}$('anatomyReset').onclick=()=>{anatomyParams={...anatomyDefaults};for(const key of Object.keys(anatomyParams))$('anatomy-'+key).value=anatomyParams[key];updateAnatomy();};$('anatomyNew').onclick=()=>{anatomySeed='ANATOMY-'+seed();updateAnatomy();};updateAnatomy();}
function updateAnatomy(){for(const [key,v] of Object.entries(anatomyParams))$('anatomy-out-'+key).textContent=v+'%';const base=E.createChallenge({seed:anatomySeed,script:'bopomofo',intensity:0});render($('anatomyStage0'),base);const scratch=document.createElement('canvas');render(scratch,{...base,intensity:60,parameters:anatomyParams,capture:(i,source)=>{const c=$('anatomyStage'+i),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(source,0,0);}});}
$('intensity').oninput=()=>{$('intensityValue').textContent=$('intensity').value+'%';};$('applyResearch').onclick=researchNew;$('newSeed').onclick=()=>{$('seedInput').value=seed();researchNew();};$('scriptSelect').onchange=researchNew;$('modelNone').onchange=()=>{$('modelGuess').disabled=$('modelNone').checked;};
function record(skip){if(closed)return;const human=$('researchGuess').value,modelName=$('modelName').value.trim(),model=$('modelGuess').value,none=$('modelNone').checked;if(!skip&&!E.normalize(human)){$('researchStatus').textContent='Enter a human response or skip.';return;}const hasModel=Boolean(modelName||E.normalize(model)||none);if(hasModel&&(!modelName||(!none&&!E.normalize(model)))){$('researchStatus').textContent='Enter model/version and result, or select no transcription.';return;}const row={version:current.version,challengeId:current.id,seed:current.seed,script:current.script,intensity:current.intensity,length:current.length,answer:current.answer,humanGuess:skip?'':human,humanSkipped:skip,trialElapsedMs:Math.round(performance.now()-started),modelName:hasModel?modelName:'',modelGuess:hasModel&&!none?model:'',modelNoTranscription:hasModel?none:''};if(!skip){const s=E.score(current.answer,human);row.humanExact=s.exact;row.humanCER=s.cer;}if(hasModel){const s=E.score(current.answer,none?'':model);row.modelExact=s.exact;row.modelCER=s.cer;}rows.push(row);closed=true;for(const id of ['researchGuess','modelName','modelGuess','modelNone','recordTrial','skipTrial'])$(id).disabled=true;for(const b of $('researchKeys').children)b.disabled=true;$('researchStatus').textContent=`Answer: ${current.answer} · ${skip?'Skipped':row.humanExact?'Correct':'Mismatch'}${hasModel?' · Model: '+(row.modelExact?'Correct':'Mismatch'):''}`;results();}
$('recordTrial').onclick=()=>record(false);$('skipTrial').onclick=()=>record(true);$('researchGuess').onkeydown=e=>enter(e,()=>record(false));
const pct=n=>n==null?'—':Math.round(n*100)+'%',gap=n=>n==null?'—':(n>0?'+':'')+Math.round(n*100)+' pp';
function results(){const gs=E.summarize(rows);const total=gs.reduce((a,g)=>{for(const k of ['humanN','humanExact','modelN','modelExact','pairedN','pairedHumanExact','pairedModelExact'])a[k]=(a[k]||0)+g[k];return a;},{});$('humanRate').textContent=pct(total.humanN?total.humanExact/total.humanN:null);$('machineRate').textContent=pct(total.modelN?total.modelExact/total.modelN:null);$('gapRate').textContent=gap(total.pairedN?(total.pairedHumanExact-total.pairedModelExact)/total.pairedN:null);const b=$('resultsBody');b.replaceChildren();for(const g of gs){const tr=b.insertRow();for(const v of [g.script,g.intensity+'%',pct(g.humanRate)+' (n='+g.humanN+')',pct(g.modelRate)+' (n='+g.modelN+')',gap(g.pairedGap)+' (n='+g.pairedN+')'])tr.insertCell().textContent=v;}$('exportCSV').disabled=!rows.length;$('clearCSV').disabled=!rows.length;}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);}
const fields=['version','challengeId','seed','script','intensity','length','answer','humanGuess','humanSkipped','humanExact','humanCER','trialElapsedMs','modelName','modelGuess','modelNoTranscription','modelExact','modelCER'];
$('exportCSV').onclick=()=>download(new Blob(['\uFEFF',E.csv(rows,fields)],{type:'text/csv;charset=utf-8'}),'bopomofo-observations.csv');$('clearCSV').onclick=()=>{if(confirm('Clear all observations?')){rows=[];results();researchNew();}};
function png(canvas){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG export failed')),'image/png'));}
$('downloadPNG').onclick=async()=>{try{const name=current.id+'.png';download(await png($('researchCanvas')),name);}catch(e){$('researchStatus').textContent=e.message;}};
$('dataset').onclick=async()=>{const s=$('datasetSeed').value.trim();if(!s||s.length>70){$('datasetStatus').textContent='Enter a seed of 1–70 characters.';return;}$('dataset').disabled=true;try{const specs=E.makeProtocol(s),entries=[],manifest=[],keys=[],enc=new TextEncoder(),cv=document.createElement('canvas');for(const [i,c] of specs.entries()){const id='S'+String(i+1).padStart(3,'0'),file='stimuli/'+id+'.png';render(cv,c);entries.push({name:file,data:new Uint8Array(await (await png(cv)).arrayBuffer())});manifest.push({version:c.version,stimulusId:id,file,script:c.script,intensity:c.intensity,length:c.length});keys.push({stimulusId:id,answer:c.answer,seed:c.seed,challengeId:c.id});$('datasetStatus').textContent=`${i+1} / ${specs.length}`;}entries.push({name:'manifest.csv',data:enc.encode(E.csv(manifest,['version','stimulusId','file','script','intensity','length']))},{name:'answer-key.csv',data:enc.encode(E.csv(keys,['stimulusId','answer','seed','challengeId']))},{name:'PROTOCOL.txt',data:enc.encode('Bopomofo CAPTCHA 2.1.0 / Pilot\n24 PNGs: 2 scripts × 4 intensities (0, 33, 66, 100) × 3 replicates.\nGive observers only PNGs; keep the key and seed separate. Record script familiarity, model/version, response and timing. Use the same PNGs across participants. This is an artistic research prototype, not a security test. No observations are fabricated.\n')});download(zip(entries),'bopomofo-pilot-dataset.zip');$('datasetStatus').textContent='24 PNGs + manifest + answer key + protocol.';}catch(e){$('datasetStatus').textContent='Export failed: '+e.message;}finally{$('dataset').disabled=false;}};
function init(){playNew();results();navigate();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
