(function(){'use strict';const id="pain",fields=["type","nrs","rescue","red","tox","tolerant","oral","breakthrough","egfr","liver","risk","review","morphpo","morphiv","civ","oxy","codeine","trampo","tramiv","fpatch","fiv","hydro","peth","apap","nsaid","other"];
const evaluate=function pain(v,n,need){
let clinical="판정 대기",coverage="개별 약제 급여 확인 필요",action="처방 검토 보류",ct="no",bt="no",at="no",detail=[];
const score=n("nrs"),r=n("rescue"),tox=v("tox"),cancer=v("type")==="cancer";
for(const x of ["type","nrs","red","tox","rescue","tolerant","oral","egfr","liver","risk","review","nsaid","other"])need(x,"통증과 약제 안전성 평가","clinical","required");
if(v("red")==="yes"||tox==="severe"){clinical="응급 원인/오피오이드 독성 우선";action="추가 투여·증량 보류, 호흡·의식 평가 및 응급 대응";ct=at="warn";return {clinical,coverage,action,ct,bt,at,detail};}
const keys=["morphpo","morphiv","civ","oxy","codeine","trampo","tramiv","fpatch","fiv","hydro","peth"];
const z=x=>n(x)??0;
const subset=4*z("hydro")+z("morphpo")+3*(z("morphiv")+24*z("civ"))+.15*z("codeine")+.25*z("trampo")+.3*z("tramiv");
const lo=subset+1.5*z("oxy"),hi=subset+2*z("oxy");
const omitted=["fpatch","fiv","peth"].some(x=>z(x)>0)||v("other")!=="no";
if(keys.some(x=>n(x)!==null))detail.push("검증된 일부 24시간 opioid 경구 morphine 등가 참고: "+lo.toFixed(1)+(hi===lo?"":"–"+hi.toFixed(1))+" mg/day"+(omitted?" (일부만 계산, 전체 총량 아님)":" (입력된 약만; 누락/공란은 0으로 계산)")+". 새 약 처방량으로 그대로 사용 금지.");
if(omitted)detail.push("펜타닐 패치/IV, pethidine 및 기타 opioid는 합산 제외. 약제·방향별 환산, 불완전 교차내성, 제형·신장기능 검토. Pethidine 만성 통증 회피.");
if(cancer){need("breakthrough","점막흡수 fentanyl 급여 평가","coverage","conditional");
if(v("breakthrough")==="yes"&&v("oral")==="no")coverage="점막흡수 fentanyl: 암성 돌발통증 고시 요건 일부 부합 (내약성·경구불가 사유 확인)";
else if(v("breakthrough")==="no"||v("oral")==="yes")coverage="점막흡수 fentanyl 일반 암성 돌발 급여 조건 미충족";
}
if(score!==null&&v("type")&&tox){
if(tox==="moderate"){clinical="부작용 조절·감량/회전 검토 우선";ct="warn";}
else if(score===0||score<=4){clinical=r!==null&&r>=3?"반복 돌발통증 · 기저통증 조절 재평가":"기존 치료 유지/감량 또는 비마약성 조절 검토";ct="ok";}
else {clinical=cancer?(score>=7?"중증 암성 통증 · 신속한 재평가/적정":"중등도 암성 통증 · 속효성 약제 적정 검토"):"비암성 통증 · 원인 치료 및 다중양식 진통 우선";ct="no";}
if(cancer&&score>=5&&v("tolerant")==="yes"&&r!==null&&r>=3&&tox!=="moderate")detail.push("지속 통증/반복 rescue: 실제 24h 사용량·효과를 검토해 기저 진통제 조정 고려. 자동 증량량은 산출하지 않음.");
if(v("tolerant")!=="yes")detail.push("내약성 미확인/초치료: 장시간형·패치·점막흡수 fentanyl 신규 시작 금지; 속효성 적정 및 관찰.");
}
if(z("apap")>4000)detail.push("Acetaminophen 총량 >4 g/day: 과량 가능 · 복합제 포함 즉시 검토.");
if(v("nsaid")==="multi")detail.push("NSAID 2종 이상 중복: 중단/단일제로 재검토. 용량 등가 자동 전환 금지.");
if(v("risk")==="yes"||(n("egfr")!==null&&n("egfr")<60))detail.push("NSAID 신장/출혈/HF 위험: 회피 또는 전문 검토.");
if(n("egfr")!==null&&n("egfr")<30)detail.push("중증 신장애: morphine·codeine·pethidine 축적/독성 위험, 대체제 전문 검토.");
if(v("liver")==="yes")detail.push("간기능 장애: opioid/acetaminophen 용량 및 간경변 NSAID 금기 검토.");
if(v("review")==="yes"&&v("red")==="no"&&tox&&tox!=="severe"&&score!==null&&n("egfr")!==null&&v("liver")&&v("risk")&&v("tolerant")){action="효과·부작용에 따른 조정 검토 (직접 용량 결정)";at="no";}
detail.push("변비 예방/치료, 진정·호흡·오심 및 통증 재평가. 신경병증·골전이·폐쇄 등 원인별 보조치료/시술 고려.");
return {clinical,coverage,action,ct,bt,at,detail};
};
ClinicModule.register(id,function(){
 const page=document.getElementById(id+'Page'),form=document.getElementById(id+'Form'),q=k=>document.getElementById(id+'-'+k),out=k=>document.getElementById(id+k);
 const v=k=>q(k)?.value??'',n=k=>{const x=q(k);return x&&x.value!==''&&x.validity.valid&&Number.isFinite(x.valueAsNumber)?x.valueAsNumber:null;};
 const make=(tag,cls,t)=>{const e=document.createElement(tag);e.className=cls;e.textContent=t;return e;};
 const verdict=(suffix,label,value,style)=>{const e=out(suffix);e.className='verdict '+style;e.replaceChildren(make('span','label',label),make('strong','headline',value));};
 function render(){
  const missing=[];
  if(id==='copd'){for(const l of form.querySelectorAll('[data-path]'))l.hidden=l.dataset.path==='copd'?v('dx')!=='copd':!['asthma','both'].includes(v('dx'));}
  const result=evaluate(v,n,(k,why,scope,kind)=>{const e=q(k);if(e&&(e.type==='number'?n(k)===null:!v(k)))missing.push(k);});
  const bad=fields.filter(k=>!q(k).closest('label').hidden&&!q(k).validity.valid);
  if(bad.length){result.action='입력 오류 확인 · 처방 검토 보류';result.at='warn';if(result.bt==='ok'){result.coverage='입력 오류 확인 후 급여 평가';result.bt='no';}}
  if(missing.length&&result.at==='ok'){result.action='필수/조건부 입력 확인 후 처방 검토';result.at='no';}
  verdict('Coverage','건강보험 급여 (대상 조건)',result.coverage,result.bt);
  verdict('Clinical','임상 치료 권고',result.clinical,result.ct);
  verdict('Action','처방 안전성 / 다음 단계',result.action,result.at);
  out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!==''&&!q(k).closest('label').hidden).map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[통증 / 진통제 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
