(function(){'use strict';const id='pain',meds=['morphpo','morphiv','civ','oxy','codeine','trampo','tramiv','fpatch','fiv','hydro','peth'];
function equiv(z){const b=z('morphpo')+3*z('morphiv')+72*z('civ')+.15*z('codeine')+.25*z('trampo')+.3*z('tramiv')+.3*z('fiv')+4*z('hydro');return [b+1.5*z('oxy')+1.44*z('fpatch'),b+2*z('oxy')+2.88*z('fpatch')];}
const options=[['Morphine PO','mg/24h',1,1],['Morphine IV/SC','mg/24h',3,3],['Morphine CIV (24h)','mg/h',72,72],['Oxycodone PO','mg/24h',2,1.5],['Hydromorphone PO','mg/24h',4,4],['Codeine PO','mg/24h',.15,.15,240],['Tramadol PO','mg/24h',.25,.25,400],['Tramadol IV','mg/24h',.3,.3,400],['Fentanyl IV','µg/24h',.3,.3]];
ClinicModule.register(id,function(){
const form=document.getElementById('painForm'),q=k=>document.getElementById('pain-'+k),out=k=>document.getElementById('pain'+k),v=k=>q(k)?.value??'',n=k=>{const e=q(k);return e&&e.value!==''&&e.validity.valid&&Number.isFinite(e.valueAsNumber)?e.valueAsNumber:null;},z=k=>n(k)??0;
const el=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e;};
const verd=(k,label,t,style='no')=>{const e=out(k);e.className='verdict '+style;const a=el('span',label),b=el('strong',t);a.className='label';b.className='headline';e.replaceChildren(a,b);};
const fmt=x=>Number(x.toFixed(2)).toLocaleString('en-US',{maximumFractionDigits:2}),range=(a,b)=>Math.abs(a-b)<.00001?fmt(a):fmt(a)+'–'+fmt(b);
function render(){
let bad=meds.filter(k=>v(k)!==''&&n(k)===null),entered=meds.some(k=>n(k)!==null&&n(k)>0),unknown=z('peth')>0||v('other')==='yes',notes=[],rows=[],summary;
for(const k of meds){const e=q(k);e.style.borderColor=bad.includes(k)?'#b91c1c':'';e.setAttribute('aria-invalid',bad.includes(k)?'true':'false');}
const [lo,hi]=equiv(z);
if(bad.length){summary='입력 오류: 범위·단위 확인';out('Error').textContent=bad.map(k=>q(k).closest('label').childNodes[0].textContent.trim()).join(', ')+' — 유효한 0 이상 수치를 입력하세요.';}
else if(!entered){summary='사용 중인 진통제를 입력하세요';out('Error').textContent=unknown?'환산 불가 약제 있음. 전체 약력 확인 필요.':'';}
else if(unknown){summary='전체 환산 불가';out('Error').textContent='Pethidine 또는 기타 opioid가 포함되어 있습니다. 일부만으로 전체 등가량을 산출하지 않습니다.';}
else{summary=range(lo,hi)+' mg/24h';out('Error').textContent=v('other')===''?'입력된 약만 합산했습니다. 기타 opioid 미입력 시 실제 총량과 다를 수 있습니다.':'';for(const [label,unit,divLo,divHi,max] of options){const a=lo/divLo,b=hi/divHi;rows.push([label, max&&b>max?'일반 최대량 초과 범위 · 전환 제외':range(a,b)+' '+unit]);}
rows.push(['Fentanyl patch','별도 제품 허가 전환표 적용 (자동 산출 제외)']);rows.push(['Pethidine','전환 권장하지 않음']);
if(z('fpatch')>0)notes.push('기존 patch는 심평원 부록 경험적 IV morphine 범위에서 추정한 넓은 등가 범위. 제형별 전환표 우선.');
if(z('oxy')>0)notes.push('Oxycodone 15–20 mg PO ≈ morphine 30 mg PO 범위 사용.');
}
verd('Total','입력된 opioid의 경구 morphine 등가량 (이론값)',summary,bad.length||unknown?'warn':entered?'ok':'no');
out('Rows').replaceChildren(...rows.map(([a,b])=>{const tr=el('tr','');tr.append(el('td',a),el('td',b));return tr;}));
let clinical='NRS/부작용 입력 시 조절 방향 표시',action='등가량은 처방량 아님 · 회전 전 안전성 검토',coverage='개별 약제 급여 확인 필요',ct='no',at='no';
const score=n('nrs'),r=n('rescue'),tox=v('tox');
if(v('red')==='yes'||tox==='severe'){clinical='응급 원인 또는 opioid 독성 우선';action='추가 투여/증량 보류 · 즉시 호흡·의식 및 응급 평가';ct=at='warn';}
else if(tox==='moderate'){clinical='부작용 우선 조절 · 감량/회전 고려';ct='warn';}
else if(score!==null&&tox){if(score<=3&&(r??0)<3){clinical='조절 양호 · 유지 또는 감량 검토';ct='ok';}else if(score>=7){clinical='중증 통증 · 원인 확인 및 신속 재평가';ct='warn';}else{clinical='조절 불충분 · rescue 효과/기저치료 재평가';}if(r!==null&&r>=3)notes.push('추가 투여 반복: 실제 총량 및 효과 확인 후 기저치료 조정 검토.');}
if(v('type')==='cancer'){if(v('breakthrough')==='yes'&&v('oral')==='no')coverage='점막흡수 fentanyl: 일부 급여 조건 해당 · 내약성/경구불가 사유 확인';else if(v('breakthrough')==='no'||v('oral')==='yes')coverage='점막흡수 fentanyl 일반 암성 돌발 급여 조건 미충족 가능';}
if(v('tolerant')!=='yes')notes.push('내약성 미확인: fentanyl patch/점막 제형 신규 시작 금지.');
if(n('egfr')!==null&&n('egfr')<30)notes.push('중증 신장애: morphine/codeine/pethidine 축적 위험, 대체제 검토.');
if(v('liver')==='yes')notes.push('중증 간장애: 용량 및 간격 별도 검토.');
if(z('apap')>4000)notes.push('Acetaminophen 4 g/day 초과: 즉시 검토.');
if(v('nsaid')==='multi')notes.push('NSAID 중복: 단일제로 검토. 비마약제는 opioid 등가환산에 포함하지 않음.');
if(v('risk')==='yes')notes.push('NSAID 신장/출혈 등 위험 확인.');
if(bad.length){action='입력 오류 수정 필요 · 처방 검토 보류';at='warn';}
if(unknown){notes.push('환산하지 못한 약제 포함: 전문 약력 검토 필요.');}
notes.push('변비·오심·진정·호흡 및 통증 재평가. 완전한 약력과 교차내성 검토 없는 자동 회전/증량 금지.');
verd('Clinical','통증 조절 방향',clinical,ct);verd('Action','처방 안전성',action,at);verd('Coverage','급여',coverage);out('Details').replaceChildren(...notes.map(t=>el('li',t)));
const vals=meds.filter(k=>v(k)!=='').map(k=>q(k).closest('label').childNodes[0].textContent.trim()+': '+v(k));out('Emr').value=['[진통제 등가 참고 — 실제 처방량 아님]',...vals,'경구 morphine 등가: '+summary,...rows.map(([a,b])=>a+': '+b),'조절: '+clinical,'안전성: '+action,'급여: '+coverage,...notes].join('\n');
}
form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 직접 복사하세요.';}});render();
});})();