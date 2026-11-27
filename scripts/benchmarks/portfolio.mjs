import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {performance} from 'node:perf_hooks'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {createPatternAlgorithm,createPatternDocument,patternMaterialsCsv,patternSvg} from '../../packages/pattern-core/dist/index.js'
import {getPalette} from '../../packages/material-palettes/dist/index.js'
import {fixtures,createFixture,comparisonOptions,summarizePattern} from '../../apps/demo/src/portfolio-data.mjs'
const output=resolve(process.argv[2]??'output/portfolio')
await mkdir(output,{recursive:true})
const palette=await getPalette('mard-291'),rows=[],sections=[]
for(const fixture of fixtures){
  const image=createFixture(fixture.id)
  await sharp(Buffer.from(image.data),{raw:{width:image.width,height:image.height,channels:4}}).png().toFile(resolve(output,`${fixture.id}-source.png`))
  const figures=[`<figure><img src="${fixture.id}-source.png" alt="原图"><figcaption>原图</figcaption></figure>`]
  for(const baseline of ['a0','mvp']){
    const request={image,palette,options:comparisonOptions(baseline)}
    const start=performance.now(),result=await createPatternAlgorithm({clock:()=>0}).generate(request),elapsedMs=performance.now()-start
    const candidate=result.recommended??result.bestEffort
    assert.ok(candidate,`${fixture.id}/${baseline}`)
    const pattern=candidate.pattern,doc=createPatternDocument(pattern),summary=summarizePattern(pattern)
    const rerun=await createPatternAlgorithm({clock:()=>0}).generate(request)
    assert.deepEqual(pattern,(rerun.recommended??rerun.bestEffort).pattern)
    assert.equal(doc.materials.reduce((n,m)=>n+m.count,0),doc.totalBeads)
    assert.equal(doc.grid.filter(i=>i>=0).length,doc.totalBeads)
    const pixels=Buffer.alloc(pattern.width*pattern.height*4,255),map=new Map(pattern.palette.map(c=>[c.id,c.rgb]))
    for(const c of pattern.cells){const p=(c.y*pattern.width+c.x)*4,rgb=map.get(c.colorId);pixels[p]=rgb[0];pixels[p+1]=rgb[1];pixels[p+2]=rgb[2]}
    const name=`${fixture.id}-${baseline}`
    await sharp(pixels,{raw:{width:pattern.width,height:pattern.height,channels:4}}).resize(384,384,{kernel:'nearest'}).png().toFile(resolve(output,`${name}.png`))
    await writeFile(resolve(output,`${name}.json`),JSON.stringify(doc,null,2))
    await writeFile(resolve(output,`${name}.csv`),patternMaterialsCsv(pattern))
    await writeFile(resolve(output,`${name}.svg`),patternSvg(pattern))
    rows.push({fixture:fixture.id,route:baseline,...summary,elapsedMs:Math.round(elapsedMs*100)/100,status:result.status,deterministic:true,exportsConsistent:true})
    figures.push(`<figure><img src="${name}.png" alt="${baseline}结果"><figcaption>${baseline.toUpperCase()} · ${summary.colors} 色 · ${summary.smallComponents} 个小色块</figcaption><p><a href="${name}.svg">图纸</a> · <a href="${name}.csv">用量</a> · <a href="${name}.json">网格</a></p></figure>`)
  }
  sections.push(`<section><h2>${fixture.title}</h2><p>${fixture.focus}</p><div class="comparison">${figures.join('')}</div></section>`)
}
await writeFile(resolve(output,'metrics.json'),JSON.stringify({schema:'portfolio-comparison-v1',config:{size:24,maxColors:12,palette:'mard-291',fixtureKind:'original-procedural-CC0',routes:['a0','mvp'],clock:0},rows},null,2))
const headers=Object.keys(rows[0]);await writeFile(resolve(output,'metrics.csv'),headers.join(',')+'\n'+rows.map(row=>headers.map(h=>row[h]).join(',')).join('\n')+'\n')
await writeFile(resolve(output,'index.html'),`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>拼豆算法对比</title><style>body{font:16px/1.6 system-ui;color:#293f3a;background:#f7f4ed;margin:0}main{max-width:1100px;margin:auto;padding:28px}.comparison{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}figure{margin:0}img{width:100%;image-rendering:pixelated}section{padding:24px 0;border-top:1px solid #ccd6cd}a{color:#276554}@media(max-width:600px){.comparison{grid-template-columns:1fr}}</style><main><h1>从图像到珠格：六组算法对比</h1><p>固定 24 × 24 网格、12 色上限与 MARD 291 色卡。A0 使用最近邻采样与 RGB 最近色，MVP 使用结构规划、CIEDE2000 配色和精修。全部输入为 CC0 原创合成诊断图，用于理解算法行为；美术偏好通过真实作品评审另行判断。</p>${sections.join('')}</main></html>`)
console.log(JSON.stringify({output,cases:fixtures.length,comparisons:rows.length,rows},null,2))
