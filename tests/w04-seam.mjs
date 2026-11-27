import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createPatternAlgorithm} from '../packages/pattern-core/dist/index.js';
const data=new Uint8ClampedArray([0,0,0,255,27,27,27,255,0,0,0,255,27,27,27,255]);
const request={image:{width:2,height:2,data},palette:{id:'seam-fixture',name:'Synthetic seam fixture',colors:[{id:'A',name:'A',rgb:[0,0,0],hex:'#000000'},{id:'B',name:'B',rgb:[27,27,27],hex:'#1b1b1b'}],inventory:{A:2,B:2}},options:{canvas:{mode:'fixed',size:{width:2,height:2}},maxColors:2,maxCandidates:1,styles:['faithful'],baseline:'a0',structure:{valueMode:'preserve',valueStrength:0,outlineMode:'off'},optimization:{minRegionSize:1,isolatedPixelPenalty:0,stripePenalty:0,aliasPenalty:0,paletteCoherence:0,localSearchIterations:0}}};
test('2x2 final seam changes feasible A2 B2 into A4 and refuses standard output', async()=>{
const a=await createPatternAlgorithm().generate(request);assert.equal(a.status,'success');assert.deepEqual(a.recommended.pattern.cells.map(x=>x.colorId),['A','B','A','B']);
request.options.artDirection={mode:'tile',tileEdges:{top:'top-only',bottom:'bottom-only',left:'repeat',right:'repeat'}};
const b=await createPatternAlgorithm().generate(request);assert.equal(b.status,'best-effort');assert.equal(b.bestEffort.valid,false);assert.deepEqual(b.bestEffort.pattern.cells.map(x=>x.colorId),['A','A','A','A']);assert.deepEqual(b.bestEffort.rejectionReasons,['inventory-exceeded']);assert.deepEqual(b.bestEffort.inventoryShortfalls,[{colorId:'A',required:4,available:2,missing:2}]);
});
