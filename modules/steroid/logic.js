(function(){'use strict';const id="steroid",fields=["drug","dose","days","repeat","control","acute","stress","withdraw","cort","cortok","otherimm","hbv","review"];
const evaluate=function steroid(v,n,need){
let clinical="판정 대기",coverage="질환·약제별 급여 확인 필요",action="감량/처방 검토 보류",ct="no",bt="no",at="no",detail=[];
const drug=v("drug"),dose=n("dose"),days=n("days"),c=n("cort");
for(const x of ["drug","dose","days","repeat","control","acute","stress","withdraw"])need(x,"등가용량 및 감량 판단","clinical","required");
if(v("acute")==="yes"){clinical="부신위기 가능 · 응급 평가";action="검사 결과 대기 없이 응급 치료 경로";ct=at="warn";detail.push("혈역학 불안정/구토 등에서는 비경구 glucocorticoid와 수액 등 응급 평가; 경구 감량 알고리즘 적용 금지.");return {clinical,coverage,action,ct,bt,at,detail};}
if(!drug||dose===null||days===null||dose===0)return {clinical,coverage,action,ct,bt,at,detail};
const eq=dose*({pred:1,methyl:1.25,dex:5/.75,hydro:.25}[drug]);
detail.push("항염 효과 기준 prednisone 등가 ≈ "+eq.toFixed(2)+" mg/day (HC 20 = pred 5 = MP 4 = dex 0.75 mg; HPA 억제력은 별도).");
if(days>=21||v("repeat")==="yes")detail.push("3–4주 이상 또는 반복 노출: 부신 억제 가능, 특히 생리적 용량 초과. 다른 노출·장기작용제 고려.");
if(v("stress")==="yes"){action="스트레스 용량 평가 우선";at="warn";detail.push("HPA 회복 미확인인 현재/최근 투여 환자의 감염·수술 등 스트레스에는 적정 보충 필요.");}
if(v("control")!=="yes"){clinical="기저질환 치료 필요 여부 확인 · 임의 감량 금지";}
else if(days<21&&v("repeat")==="no"){clinical="단기 투여: HPA 관점 일반적 감량 불필요";ct="ok";detail.push("기저질환 치료 종료가 적절한 경우에만. 반복 노출·특수질환 예외.");}
else if(v("withdraw")==="yes"){clinical="금단/재발·부신기능저하 평가";ct="warn";detail.push("중증 금단이면 마지막 내약 용량 및 더 느린 감량 검토.");}
else if(eq>6){
clinical="치료적 감량 검토";ct="ok";
if(drug==="dex")detail.push("장기작용 dexamethasone은 불필요해지면 pred/HC 등 단기작용제로 전환 검토.");
const step=eq>40?"5–10 mg, 매주":eq>20?"5 mg, 매주":eq>10?"2.5 mg, 1–4주마다":"1 mg, 1–4주마다";
detail.unshift("다음 감량: 현재 prednisone 등가 "+eq.toFixed(2)+" mg/day에서 "+step+". 생리적 범위 4–6 mg/day 접근 시 속도 늦춤. 기저질환/제형 고려.");
}else{
clinical="생리적 용량 부근 · HPA 회복 평가";ct="no";
if(c!==null){need("cortok","검사 조건 확인","safety","conditional");
if(v("cortok")==="yes"){detail.push(c>10?"아침 cortisol >10: 회복을 시사, 임상 평가 후 중단 고려.":c>=5?"cortisol 5–10: 생리적 용량 유지 후 수주–수개월 재검.":"cortisol <5: 생리적 용량 유지, 수개월 후 재검.");}
else detail.push("적절한 검사 조건 미확인: cortisol로 중단 판단 금지.");}
else detail.push("생리적 용량에서 천천히 감량하며 증상 관찰 또는 적절한 아침 cortisol 검사.");
}
for(const x of ["otherimm","hbv","review"])need(x,"장기 합병증 및 감염 예방","safety","conditional");
if(eq>=20&&days>=28)detail.push("Prednisone 등가 ≥20 mg/day 약 4주 이상: 면역억제·기저질환에 따라 PJP 예방 필요성 평가. TMP-SMX 신장/K/알레르기 검토.");
if(days>=90)detail.push("장기 투여: 골절 위험 평가/DXA, 칼슘·비타민D 및 골다공증 예방 적응증 검토.");
if(v("hbv")!=="yes")detail.push("HBsAg/anti-HBc/HBV DNA 및 재활성화 예방 경로를 HBV 탭에서 확인.");
if(v("review")==="yes"&&v("acute")==="no"&&v("stress")==="no"&&v("control")==="yes"&&v("withdraw")==="no"&&v("repeat")){action=days<21&&v("repeat")==="no"?"기저질환 치료가 끝났다면 HPA 관점 감량 없이 종료 가능":eq>6?"아래 감량 간격·감량폭에 따라 다음 단계 조정":"생리적 범위 유지/아침 cortisol로 중단 여부 판단";at="ok";}
detail.push("혈당·혈압·감염·기분/수면·골절·안과 합병증 추적. Sick-day 교육 및 HPA 회복 전 스트레스 보충 계획.");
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
  verdict('Action','오늘의 치료 계획 / 안전성',result.action,result.at);
  out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!==''&&!q(k).closest('label').hidden).map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[스테로이드 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
