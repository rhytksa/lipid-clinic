(function(){'use strict';const id="copd",fields=["dx","confirm","acute","ratio","fev","cat","mmrc","exac","eos","med","uncontrolled","pneumonia","asthmaStep","asthmaControl","review"];
const evaluate=function copd(v,n,need){
let clinical="판정 대기",coverage="확인 필요",action="처방 검토 보류",ct="no",bt="no",at="no",detail=[];
for(const x of ["dx","confirm","acute"])need(x,"질환·급성 악화 여부","clinical","required");
if(v("acute")==="yes"){clinical="급성 악화 평가 우선";action="산소화·호흡부전·감염/심부전 등 감별 및 신속 평가";ct=at="warn";if(v("dx")==="copd")detail.unshift("급성 COPD: SABA ± SAMA 반복 흡입, 저산소 시 O₂ 목표 88–92%, ABG. 중등도/중증 악화는 prednisone 40 mg/day 5일 고려, 화농성 객담/감염 또는 환기 필요 시 항생제 5일 평가; 급성 호흡성 산증은 NIV 고려.");else if(["asthma","both"].includes(v("dx")))detail.unshift("급성 천식: SABA 반복 흡입, 산소 필요 시 목표 92–95%, 중증/반응 불충분 시 prednisolone 40–50 mg/day 5–7일. 심한 악화 ipratropium 추가, 항생제 routine 투여하지 않음. 1시간 후 반응 재평가.");else detail.push("COPD 또는 천식 선택 후 급성 치료 경로 확인.");return {clinical,coverage,action,ct,bt,at,detail};}
if(v("confirm")!=="yes")return {clinical,coverage,action,ct,bt,at,detail};
const dx=v("dx");
if(dx==="copd"){
const r=n("ratio"),f=n("fev"),e=n("exac"),cat=n("cat"),mm=n("mmrc"),eo=n("eos"),m=v("med");
for(const x of ["ratio","fev","exac","med","uncontrolled","review"])need(x,"COPD 분류/치료 평가","clinical","required");
if(r===null||f===null||e===null||!m)return {clinical,coverage,action,ct,bt,at,detail};
if(r>=70){clinical="COPD 기류제한 기준 미충족";detail.push("진단 재확인/반복 폐기능검사.");return {clinical,coverage,action,ct,bt,at,detail};}
if(e===0&&cat===null&&mm===null){need("cat","CAT 또는 mMRC 중 하나","clinical","conditional");need("mmrc","CAT 또는 mMRC 중 하나","clinical","conditional");return {clinical,coverage,action,ct,bt,at,detail};}
const G=f>=80?1:f>=50?2:f>=30?3:4,A=e>=1?"E":(cat!==null&&cat>=10)||(mm!==null&&mm>=2)?"B":"A";
clinical="GOLD "+G+" · "+A+"군";ct="ok";
if(m==="none"){
detail.push(A==="A"?"초치료: LAMA (GOLD 2027).": "초치료: LABA+LAMA 우선.");
if(A==="E"){need("eos","초기 삼제 요법 고려에 필요","clinical","conditional");if(eo!==null&&eo>=300)detail.push("호산구 ≥300: LABA+LAMA+ICS 초기 고려.");}
}else if(v("uncontrolled")==="yes"||e>=1){
if(m==="mono")detail.push("장기 기관지확장제 단독에도 호흡곤란/악화: LABA+LAMA 고려.");
if(m==="dual"&&e>=1){need("eos","ICS 추가 근거","clinical","conditional");detail.push(eo!==null&&eo>=100?"악화 지속 + eos ≥100: 삼제 고려.":"악화 지속: eos 확인, 낮으면 비ICS 추가 전략 전문 검토.");}
if(m==="ics"||m==="triple")detail.push("지속 악화: ICS 적응증·폐렴 위험, 흡입법/순응도 및 전문 추가치료 평가.");
}else detail.push("안정 조절 시 유지·추적.");
if(v("pneumonia")==="yes")detail.push("반복 폐렴/ICS 부작용: ICS 이득과 위험 재평가 (천식 동반 시 임의 중단 금지).");
coverage=f<80||v("uncontrolled")==="yes"?"일부 지정 흡입제의 고시 조건에 부합":"FEV1 ≥80 및 미조절 여부 확인 필요";
detail.push("고시 2022-56: 일부 지정 단일/복합제의 유지요법만 해당. 개별 제품/삼제 최신 고시 확인.");
}else if(dx==="asthma"||dx==="both"){
for(const x of ["asthmaStep","asthmaControl","review"])need(x,"천식 단계와 안전성","clinical","required");
clinical="ICS 포함 치료 우선";ct="ok";
const step=v("asthmaStep"),ctrl=v("asthmaControl");
if(step==="mild")detail.push("GINA Track 1: 저용량 ICS-formoterol 필요 시 (AIR).");
if(step==="freq")detail.push("저용량 ICS-formoterol MART 등 초기 유지치료 검토; 심한 경우 별도 평가.");
if(step&&["s1","s3","s4"].includes(step)){
if(ctrl==="good")detail.push("조절 유지; 안정 2–3개월 이상이면 점진적 step-down 검토. ICS 완전 중단 금지.");
if(ctrl==="part"||ctrl==="poor")detail.push(step==="s1"?"흡입법/순응도 확인 후 저용량 MART 등 step-up 검토.":step==="s3"?"확인 후 중용량 MART 검토.":"전문 진료: 표현형, LAMA/생물학제제 평가.");
}
detail.push("SABA 단독 또는 LABA 단독 피함. MART는 허가된 ICS-formoterol 제형만; 다른 ICS-LABA와 병용 reliever로 사용하지 않음.");
coverage="천식/동반 COPD 개별 제품 급여 확인 필요";
}
if(v("review")==="yes"&&v("acute")==="no"&&clinical!=="판정 대기"){action="오늘 흡입 치료: "+(detail.find(t=>/초치료:|GINA Track|MART|안정 조절|장기 기관지|삼제/.test(t))||"현 치료 상태와 악화 원인에 따른 아래 계획");at="ok";}
detail.push("금연·예방접종·흡입기 교육·폐재활/활동·악화 대처계획, 시작/변경 후 증상 및 폐기능 추적.");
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
  out('Emr').value=['[COPD / 천식 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
