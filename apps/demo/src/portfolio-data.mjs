// Original procedural diagnostic images, dedicated to the public domain under CC0 1.0.
// These inputs test engineering behaviour; aesthetic quality requires real artwork review.
export const fixtures = [
  {id:'face', title:'五官与轮廓', focus:'观察两个深色标记和外轮廓在低分辨率下的保留。', license:'CC0-1.0'},
  {id:'figure', title:'全身与细肢', focus:'观察窄手臂、双腿及身体色块之间的连接。', license:'CC0-1.0'},
  {id:'background', title:'复杂背景', focus:'主体和背景使用相近颜色，比较完整画面的量化取舍。', license:'CC0-1.0'},
  {id:'thin', title:'亚像素细线', focus:'失败边界：源图细线比一个珠格更窄，缩采样可能丢失线段。', license:'CC0-1.0'},
  {id:'near-colors', title:'近似色阶', focus:'比较相邻暖色映射到实体色卡后的合并情况。', license:'CC0-1.0'},
  {id:'low-contrast', title:'低对比边界', focus:'观察低对比图案的边缘与阴影在有限色数下的变化。', license:'CC0-1.0'},
]

export function createFixture(id) {
  if (!fixtures.some(f => f.id === id)) throw new Error(`Unknown fixture: ${id}`)
  const width = 96, height = 96, data = new Uint8ClampedArray(width * height * 4)
  const circle = (x,y,cx,cy,r) => (x-cx)**2+(y-cy)**2 <= r*r
  for (let y=0;y<height;y++) for (let x=0;x<width;x++) {
    let rgb = [247,240,225]
    if (id === 'face') {
      if (circle(x,y,48,48,33)) rgb=[48,55,65]
      if (circle(x,y,48,49,29)) rgb=[237,173,119]
      if (y<34 && circle(x,y,48,48,32)) rgb=[83,56,49]
      if ((x>=35&&x<40 || x>=56&&x<61)&&y>=43&&y<51) rgb=[34,36,41]
      if (x>=42&&x<55&&y>=64&&y<67) rgb=[151,67,63]
    } else if (id === 'figure') {
      if(circle(x,y,48,22,12))rgb=[235,177,132]
      if(x>=35&&x<61&&y>=34&&y<66)rgb=[53,124,146]
      if((x>=29&&x<35||x>=61&&x<67)&&y>=39&&y<62)rgb=[235,177,132]
      if((x>=37&&x<44||x>=52&&x<59)&&y>=66&&y<87)rgb=[43,57,76]
    } else if (id === 'background') {
      rgb=((Math.floor(x/8)+Math.floor(y/8))%2)?[153,174,138]:[190,190,141]
      if(circle(x,y,48,48,25))rgb=[161,122,85]
      if(circle(x,y,43,42,10))rgb=[207,172,118]
    } else if (id === 'thin') {
      if(x===23 || y===47 || Math.abs(y-x)<1)rgb=[49,65,89]
      if(x>=67&&x<72)rgb=[184,88,68]
    } else if (id === 'near-colors') {
      const stripe=Math.floor(x/16)
      rgb=[219+stripe*5,150+stripe*5,105+stripe*5]
      if(y>=44&&y<49)rgb=[105,79,68]
    } else if (id === 'low-contrast') {
      rgb=[172,179,164]
      if(circle(x,y,48,48,29))rgb=[154,165,151]
      if(circle(x,y,43,42,13))rgb=[164,173,158]
      if(x>=34&&x<61&&y>=62&&y<65)rgb=[140,153,141]
    }
    const p=(y*width+x)*4
    data[p]=rgb[0];data[p+1]=rgb[1];data[p+2]=rgb[2];data[p+3]=255
  }
  return {width,height,data}
}

export function comparisonOptions(baseline, size=24, maxColors=12) {
  return {canvas:{mode:'fixed',size:{width:size,height:size}}, maxColors, maxCandidates:1,
    styles:['faithful'], baseline, aiEnhancement:false,
    structure:{occupancyMode:'full-frame',valueMode:'preserve',valueStrength:0},
    optimization:{minRegionSize:2,isolatedPixelPenalty:1,stripePenalty:1}}
}

export function countSmallComponents(grid,width,height,maxSize=2) {
  const seen=new Set(); let small=0
  for(let i=0;i<grid.length;i++) {
    if(seen.has(i)||grid[i]===null||grid[i]===undefined)continue
    const stack=[i]; seen.add(i); let count=0
    while(stack.length) {
      const p=stack.pop();count++
      const x=p%width,y=Math.floor(p/width)
      for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
        const nx=x+dx,ny=y+dy,n=ny*width+nx
        if(nx>=0&&nx<width&&ny>=0&&ny<height&&!seen.has(n)&&grid[n]===grid[p]) {seen.add(n);stack.push(n)}
      }
    }
    if(count<=maxSize)small++
  }
  return small
}

export function summarizePattern(pattern) {
  const grid=Array(pattern.width*pattern.height).fill(null)
  for(const c of pattern.cells)grid[c.y*pattern.width+c.x]=c.colorId
  return {width:pattern.width,height:pattern.height,beads:pattern.cells.length,
    colors:new Set(pattern.cells.map(c=>c.colorId)).size,
    smallComponents:countSmallComponents(grid,pattern.width,pattern.height)}
}

export function drawSource(canvas,image) {
  canvas.width=image.width;canvas.height=image.height
  canvas.getContext('2d').putImageData(new ImageData(image.data,image.width,image.height),0,0)
}

export function drawPattern(canvas,pattern) {
  canvas.width=pattern.width;canvas.height=pattern.height
  const ctx=canvas.getContext('2d'),colors=new Map(pattern.palette.map(c=>[c.id,c.hex]))
  ctx.clearRect(0,0,canvas.width,canvas.height)
  for(const cell of pattern.cells){ctx.fillStyle=colors.get(cell.colorId);ctx.fillRect(cell.x,cell.y,1,1)}
}
