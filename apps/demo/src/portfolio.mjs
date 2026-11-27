import {createPatternAlgorithm,createPatternDocument,patternMaterialsCsv,patternSvg} from '../../../packages/pattern-core/dist/index.js'
import {getPalette} from '../../../packages/material-palettes/dist/index.js'
import {fixtures,createFixture,comparisonOptions,summarizePattern,drawSource,drawPattern} from './portfolio-data.mjs'
const $=id=>document.getElementById(id)
const select=$('fixture'),button=$('generate'),status=$('status')
for(const f of fixtures){const option=document.createElement('option');option.value=f.id;option.textContent=f.title;select.append(option)}
const palette=await getPalette('mard-291')
function download(filename,text,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function exportsFor(id,pattern,name){const target=$(id+'Exports');target.replaceChildren();for(const [label,ext,type,content] of [['图纸 SVG','svg','image/svg+xml',()=>patternSvg(pattern)],['用量 CSV','csv','text/csv',()=>patternMaterialsCsv(pattern)],['网格 JSON','json','application/json',()=>JSON.stringify(createPatternDocument(pattern),null,2)]]){const b=document.createElement('button');b.textContent=label;b.addEventListener('click',()=>download(`${name}.${ext}`,content(),type));target.append(b)}}
async function generate(){button.disabled=true;select.disabled=true;status.textContent='正在本地生成两组结果';try{
  const fixture=fixtures.find(f=>f.id===select.value),image=createFixture(fixture.id),size=Number($('size').value),colors=Number($('colors').value)
  $('focus').textContent=fixture.focus;drawSource($('source'),image)
  for(const [baseline,id] of [['a0','baseline'],['mvp','full']]){
    await new Promise(resolve=>setTimeout(resolve,0))
    const start=performance.now(),result=await createPatternAlgorithm({clock:()=>0}).generate({image,palette,options:comparisonOptions(baseline,size,colors)}),elapsed=performance.now()-start
    const candidate=result.recommended??result.bestEffort;if(!candidate)throw new Error(`${baseline}: ${result.status}`)
    const summary=summarizePattern(candidate.pattern);drawPattern($(id),candidate.pattern)
    $(id+'Metrics').textContent=`${summary.beads} 颗 · ${summary.colors} 色 · ${summary.smallComponents} 个小色块 · ${Math.round(elapsed)} ms · ${result.status}`
    exportsFor(id,candidate.pattern,`${fixture.id}-${size}-${baseline}`)
  }
  status.textContent=`已生成 ${fixture.title} · ${size} × ${size} · 上限 ${colors} 色`
}catch(error){status.textContent=`生成遇到问题：${error.message}`}finally{button.disabled=false;select.disabled=false}}
button.addEventListener('click',generate)
select.addEventListener('change',generate)
for(const b of document.querySelectorAll('[data-case]'))b.addEventListener('click',()=>{if(button.disabled)return;select.value=b.dataset.case;generate()})
await generate()
