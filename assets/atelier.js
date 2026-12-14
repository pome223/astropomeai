(() => {
'use strict'
const one = s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const ja=document.documentElement.lang==='ja'
function project([current,prior,shelf,tracked,prep,due]){
 const demand=current+prior, n=shelf+tracked+prep
 const gap=Math.max(0,demand-n), minimum=Math.max(0,gap-due)
 return [gap,minimum,minimum?'shortage':gap?'unknown':'covered']
}
const boxes=all('.controls select')
function update(){
 const v=boxes.map(el=>Number(el.value)),[gap,min,status]=project(v)
 one('.calcOut').dataset.status=status
 one('.calcOut strong').textContent=ja?({shortage:'少なくとも'+min+'着不足',unknown:'不明。返却の追跡が必要',covered:'足りる見込み'})[status]:({shortage:'At least '+min+' short',unknown:'Uncertain. Check returns',covered:'Projected coverage'})[status]
 const need=v[0]+v[1], have=v[2]+v[3]+v[4]
 one('.calcOut span').textContent=ja?'必要 '+need+'着　／　棚と見込み '+have+'着　／　期限のみを足すと '+(have+v[5])+'着':'Needed '+need+' · Eligible '+have+' · Including due-only '+(have+v[5])
}
boxes.forEach(s=>s.onchange=update)
one('#reset').onclick=()=>{boxes.forEach((s,i)=>s.value=[2,0,1,0,0,0][i]);update()}
const entries=all('.story-grid tbody tr').map(r=>[...r.cells].map(c=>c.textContent))
const slider=one('.story input')
function step(move=0){
 slider.value=Number(slider.value)+move
 const i=Number(slider.value), r=entries[i]
 one('.frame small').textContent=r[0]
 one('.frame strong').textContent=r[1]
 one('.frame p').textContent=r[2]
 one('.steps span').textContent=(i+1)+' / '+entries.length
 one('#prev').disabled=i===0
 one('#next').disabled=i===entries.length-1
}
one('#prev').onclick=()=>step(-1)
one('#next').onclick=()=>step(1)
slider.oninput=()=>step()
update();step()
})();
