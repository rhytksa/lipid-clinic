(function(){'use strict';const id='pain',meds=['morphpo','morphiv','civ','oxy','codeine','trampo','tramiv','fpatch','fiv','hydro','peth'];
function equiv(z){const b=z('morphpo')+3*z('morphiv')+72*z('civ')+.15*z('codeine')+.25*z('trampo')+.3*z('tramiv')+.3*z('fiv')+4*z('hydro');return [b+1.5*z('oxy')+1.44*z('fpatch'),b+2*z('oxy')+2.88*z('fpatch')];}
// MFDS 2026-09-21 Durogesic D-trans label Table 2: oral morphine → patch only.
function patchTable(m){if(!Number.isFinite(m)||m<30||m>=1125)return null;if(m<90)return 12;if(m<135)return 25;return 50+25*Math.floor((m-135)/90);}
const patchRescue={12:[5,2.5],25:[10,5],37:[15,7.5],50:[20,10],62:[25,12.5],75:[30,15],100:[40,20]};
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
else{summary=range(lo,hi)+' mg/24h'+(unknown?' (환산 가능 부분 합계)':'');out('Error').textContent=unknown?'Pethidine/기타 opioid는 제외. 아래 값은 전체 투여량이 아니라 환산 가능한 약제의 부분 합계입니다.':v('other')===''?'입력된 약만 합산했습니다. 기타 opioid 미확인.':'';for(const [label,unit,divLo,divHi,max] of options){const a=lo/divLo,b=hi/divHi;rows.push([label, max&&b>max?'일반 최대량 초과 범위 · 전환 제외':range(a,b)+' '+unit]);}
const p=patchTable(lo),pHi=patchTable(hi);rows.push(['Fentanyl patch',z('fpatch')>0?'기존 '+fmt(z('fpatch'))+' µg/h · 기존 패치 포함 재환산 금지':p===null?'허가표 적용 범위 밖/내약성 별도 확인':fmt(p)+(pHi!==null&&pHi!==p?'–'+fmt(pHi):'')+' µg/h (MFDS 표2 단방향 참고'+(unknown?', 부분 합계 기준':'')+')']);rows.push(['Pethidine','전환 권장하지 않음']);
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
const plan=[],safe=v('type')==='cancer'&&v('tolerant')==='yes'&&v('review')==='yes'&&v('red')==='no'&&['none','mild'].includes(tox)&&n('egfr')!==null&&n('egfr')>=30&&v('liver')==='no'&&v('other')==='no'&&!unknown&&!bad.length&&lo>0&&score!==null&&score<7;
let planTitle="환산표 참고 · 안정적인 암성 통증/내약성 확인 후 전환 후보 표시";
const p=patchTable(lo),current=z('fpatch'),refPatch=current||p,pr=patchRescue[refPatch];
if(!bad.length&&lo>0){
 if(current)plan.push("현재 fentanyl patch "+fmt(current)+" µg/h (추가 투여량은 별도). 기존 패치 제거/증량을 자동 계산하지 않음.");
 else if(p!==null)plan.push("패치 전환표 하한: "+fmt(p)+" µg/h q72h (듀로제식 국내 허가표; "+fmt(lo)+" mg/day 경구 morphine 하한 기준). "+(unknown?"부분 합계 참고만, 실제 신규 패치 용량으로 사용 금지.":"표2는 패치로 전환할 때만 사용."));
 if(pr)plan.push("패치 "+refPatch+" µg/h 기준 PRN 참고 (GMMMG 2025 별도 표): morphine IR "+pr[0]+" mg 또는 oxycodone IR "+pr[1]+" mg/회. 실제 PRN은 내약성·신장·기존 투여 및 경구 가능 여부 확인; 두 약 동시 PRN 아님.");
 else if(refPatch)plan.push("해당 패치 강도 PRN 표 미확인: 기존 효과적 PRN/전문의 개별 적정; 고용량 외삽 금지.");
 if(safe&&!current&&score<=3&&v('oral')==='yes') {
 const lower=lo*.5,upper=lo*.75;plan.push("경구 morphine 회전 후보 총량 "+range(lower,upper)+" mg/day (25–50% 감량한 하한 등가 기준). 기존 morphine 유지 시에는 동일 약제 감량 규칙을 그대로 적용하지 않음.");
 const ol=lower/2,oh=upper/2;plan.push("Oxycodone 경구 회전 후보 총량 "+range(ol,oh)+" mg/day (서방형 BID라면 1회 "+range(ol/2,oh/2)+" mg 이론값, 실제 제형에 맞춰 조정). 보수적 oxycodone IR PRN 초기 참고 "+fmt(ol*.1)+" mg/회 (새 총량 하한의 10%; 제형/반응으로 결정).");
 }
 if(safe&&v('oral')==='yes'&&pr&&v('breakthrough')==='yes')plan.push("패치 + oxycodone IR PRN 조합 검토 가능: 위 참고표 하한부터, 반응과 졸림/호흡 확인. 새 패치 부착 초기 24h 기존 opioid의 제형별 전환 시점과 속효성 보충 계획 필수.");
 const established=current>=25||z('morphpo')>=60||z('oxy')>=30||z('hydro')>=8;
 if(safe&&v('breakthrough')==='yes'&&established){plan.push("대안 PRN: 앱스트랄 설하정 100 µg부터 별도 적정 (기존 1주 이상 내약성 확인). 30분 후 불충분 시 같은 episode에서 100 µg 1회 추가 가능, episode 간 최소 2시간, 하루 최대 4회. 다른 점막 fentanyl과 1:1 전환 금지; 삼키는 경구정이 아님.");}
 else if(v('breakthrough')==='yes')plan.push("앱스트랄: 현재 안정적 내약성 기준 또는 안전 조건 미충족/미확인으로 자동 시작 후보 제외. 신규 패치 용량만으로 내약성을 충족했다고 판단하지 않음.");
 if(safe){planTitle=score<=3?"기저 진통제 유지 또는 보수적 회전 후보":"통증 재평가 후 유지/회전 후보 · 맹목적 증량 금지";if(current&&r!==null&&r>=3)plan.push("추가진통제 반복: 24h 실제 PRN 사용량, 효과, 부작용 확인 후 다음 패치 적정 검토 (최소 투약 간격 및 steady state 확인).");}
 if(unknown)planTitle="부분 등가량 및 참고 조합만 표시 · 전체 약력 확인 전 실제 처방 보류";
 if(!safe&&!unknown)planTitle="참고 조합만 표시 · 처방 후보를 위한 내약성·안전성 미확인";
 if(safe&&v('oral')==='no')plan.push("경구 oxycodone/morphine PRN 불가: 경구 처방하지 말고 점막/비경구 대안 평가.");
 if(v('red')==='yes'||tox==='severe'){planTitle="응급 위험/독성: 추가 투여 및 신규 전환 보류";plan.length=0;}
}
verd('Plan','기저약 + PRN',planTitle,safe?'ok':'warn');out('PlanDetails').replaceChildren(...plan.map(t=>el('li',t)));
notes.push(...plan);
notes.push('변비·오심·진정·호흡 및 통증 재평가. 완전한 약력과 교차내성 검토 없는 자동 회전/증량 금지.');
verd('Clinical','통증 조절 방향',clinical,ct);verd('Action','처방 안전성',action,at);verd('Coverage','급여',coverage);out('Details').replaceChildren(...notes.map(t=>el('li',t)));
const vals=meds.filter(k=>v(k)!=='').map(k=>q(k).closest('label').childNodes[0].textContent.trim()+': '+v(k));out('Emr').value=['[진통제 등가 참고 — 실제 처방량 아님]',...vals,'경구 morphine 등가: '+summary,...rows.map(([a,b])=>a+': '+b),'조절: '+clinical,'안전성: '+action,'급여: '+coverage,...notes].join('\n');
}
form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 직접 복사하세요.';}});render();
});})();