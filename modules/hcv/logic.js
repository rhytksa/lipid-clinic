(function(){'use strict';const id="hcv",fields=["rna","chronic","geno","liver","prior","rbv","egfr","preg","hbv","interact","ddi","special"];
const evaluate=function hcv(v,n,need){
let clinical="판정 대기",coverage="판정 대기",action="처방 검토 보류",ct="no",bt="no",at="no",detail=[];
need("rna","활동성 HCV 확인","clinical","required");if(v("rna")==="neg"){clinical="현재 RNA 불검출 · DAA 시작 대상 아님";coverage="활동성 감염 근거 없음";detail.push("최근 노출/검사시점에 따라 RNA 반복 확인.");return {clinical,coverage,action,ct,bt,at,detail};}
if(v("rna")==="pos"){
 clinical="HCV RNA 검출: 항바이러스 치료 권고";ct="ok";for(const x of ["chronic","liver","prior"])need(x,"요법/급여 선택","coverage","required");
 for(const x of ["egfr","preg","hbv","ddi","special"])need(x,"치료 전 안전성","safety","conditional");
 const l=v("liver"),p=v("prior"),g=v("geno"),standard=["none","ifn"].includes(p),safe=["none","comp"].includes(l),decomp=l==="decomp";
 if(v("chronic")==="yes"&&l&&p){
 if(standard&&safe){
 clinical=p==="none"?"DAA 초치료 시작 권고 · 엡클루사 12주 또는 마비렛 8주":"IFN 실패: 엡클루사 12주 재치료 권고";
 coverage=g?"엡클루사 12주: 고시 대상 조건 충족":"엡클루사 급여: 유전자형 등 고시 증빙 확인 필요";bt=g?"ok":"no";detail.push("엡클루사 SOF/VEL 400/100 mg 1정 QD, 12주. 음식 무관.");
 if(p==="none")detail.push("마비렛 GLE/PIB 100/40 mg 3정 QD 식사와 함께, 8주 (KASL 2025 초치료). 성인 급여 세부표 확인 필요.");
 else detail.push("마비렛은 이전 치료 및 유전자형별 기간이 달라 고시/허가 확인 필요.");
 }else if(standard&&decomp){
 clinical="비대상성: 엡클루사 + RBV 12주 또는 엡클루사 단독 24주 (RBV 불가 시)";
 need("rbv","비대상성 간경변 RBV 가능 여부","coverage","conditional");
 if(v("rbv")==="yes"){coverage=g?"엡클루사 + RBV 12주: 고시 대상 조건 충족":"엡클루사 + RBV: 유전자형 증빙 필요";bt=g?"ok":"no";detail.push("RBV 체중·Hb·CrCl·임신 위험별 용량/금기 별도 확인.");}
 else if(v("rbv")==="no"){coverage=g?"엡클루사 단독 24주: 고시 예외 대상 조건 충족":"엡클루사 24주: 유전자형 증빙 필요";bt=g?"ok":"no";}
 else coverage="RBV 사용 가능 여부 확인 필요";
 detail.push("비대상성 간경변에서는 protease inhibitor 함유 마비렛·보세비 사용 금지/회피. 간이식 전문 평가.");
 }else if(safe&&(p==="ns5a"||(p==="sof"&&["1a","3"].includes(g)))){
 clinical="DAA 실패: 보세비 기반 재치료 권고";coverage="보세비 12주: 2022-250호 조건상 부합 (최신 개정 확인 필요)";if(l==="none"&&g&&g!=="3")detail.push("보세비 SOF/VEL/VOX 400/100/100 mg 1정 QD 식사와 함께 12주. 기존 요법 및 내성 확인.");else detail.push("유전자형 3/간경변/유전자형 미확인: RBV 추가 또는 연장 등 재치료 별도 판단; 보세비 단독 12주 자동 추천 금지.");
 }else if(decomp&&["ns5a","sof","other"].includes(p)){clinical="DAA 실패 + 비대상성: SOF/VEL + RBV 24주 고려";coverage="해당 재치료 급여·RBV 적합성 별도 확인";detail.push("Protease inhibitor(마비렛/보세비) 사용 금지/회피. 간이식 평가 병행.");}else if(l==="past"){clinical="과거 비대상성: protease inhibitor 회피, SOF/VEL 기반 개별 치료";coverage="과거 비대상성 및 재치료 고시 경로 확인 필요";}else {coverage="개별 재치료/과거 비대상성 경로 확인 필요";}
 }else coverage="급여 필수 정보 확인 필요";
 if(v("preg")==="yes"){action="임신/수유: DAA 개별 판단, RBV 금기";at="warn";}else if(decomp||l==="past"){action="SOF/VEL 기반 치료 · PI 금지/회피 · RBV/Hb/신기능 및 간이식 평가";at="warn";}else if(v("special")==="yes"){action="위 치료 후보 기준으로 HCC/이식/HIV 등 특수 상황별 조정";at="warn";}
 else if(safe&&standard&&v("chronic")==="yes"&&n("egfr")!==null&&v("preg")==="no"&&v("hbv")==="yes"&&v("ddi")==="yes"&&v("special")==="no"){action=p==="none"?"엡클루사 1정 QD 12주 또는 마비렛 3정 QD 식사와 함께 8주 중 하나":"엡클루사 1정 QD 12주 후보";at="ok";}
 const inter=v("interact");
 if(inter==="acid"){detail.unshift("PPI/P-CAB 병용: Velpatasvir 흡수 저하 가능. 제품별 병용 가능 여부와 위산억제제 감량/중단 검토; 마비렛 가능 여부도 상호작용 확인. 시간 분리만으로 안전하다고 가정 금지.");action="위산억제제 병용 검토 후 DAA 선택";at="warn";}
 else if(inter==="amio"||inter==="inducer"){action="중대한 상호작용: 현재 DAA 자동 시작 보류";at="warn";detail.unshift(inter==="amio"?"SOF 포함 약제 + amiodarone: 심각한 서맥 위험; 대안 약제 검토.":"강유도제: DAA 효과 저하 위험; 병용 회피 및 대체약 검토.");}
 else if(inter==="statin"){action="Statin 종류/용량 상호작용 확인 후 DAA 선택";at="warn";}
 if(!g&&v("chronic")==="yes"&&standard&&safe)detail.push("KASL 2025 범유전자형 초치료는 유전자형 불명이어도 임상 후보 제시 가능. 보험 증빙 및 재치료에서는 별도 확인.");
 detail.push("PPI/P-CAB은 velpatasvir 노출 감소 가능, amiodarone+SOF 서맥 위험, rifampicin 등 유도제·statin 상호작용 확인. 단순 시간 분리로 해결된다고 가정하지 않습니다.");
 detail.push("치료 전 CBC·INR·간기능·신기능·HBV/HIV 검사, 치료 중 순응도 및 필요 안전성 확인, 종료 12주 이후 HCV RNA(SVR12). 간경변은 완치 후에도 간암 감시.");
}
return {clinical,coverage,action,ct,bt,at,detail};
};
ClinicModule.register(id,function(){
 const page=document.getElementById(id+'Page'),form=document.getElementById(id+'Form'),q=k=>document.getElementById(id+'-'+k),out=k=>document.getElementById(id+k);
 const v=k=>q(k)?.value??'',n=k=>{const x=q(k);return x&&x.value!==''&&x.validity.valid&&Number.isFinite(x.valueAsNumber)?x.valueAsNumber:null;};
 const make=(tag,cls,t)=>{const e=document.createElement(tag);e.className=cls;e.textContent=t;return e;};
 const verdict=(suffix,label,value,style)=>{const e=out(suffix);e.className='verdict '+style;e.replaceChildren(make('span','label',label),make('strong','headline',value));};
 function render(){
  const missing=[];
  const result=evaluate(v,n,(k,why,scope,kind)=>{const e=q(k);if(e&&(e.type==='number'?n(k)===null:!v(k)))missing.push(k);});
  const bad=fields.filter(k=>!q(k).validity.valid||(id==='htn'&&k==='dbp'&&n('dbp')!==null&&n('sbp')!==null&&n('dbp')>=n('sbp'))||(id==='hbv'&&k==='dna'&&v('dnaStatus')==='neg'&&n('dna')>0));
  if(bad.length){result.action='입력 오류 확인 · 처방 검토 보류';result.at='warn';if(result.bt==='ok'){result.coverage='입력 오류 확인 후 급여 평가';result.bt='no';}}
  verdict('Coverage','건강보험 급여 (대상 조건)',result.coverage,result.bt);
  verdict('Clinical','임상 치료 권고',result.clinical,result.ct);
  verdict('Action','오늘의 치료 계획 / 안전성',result.action,result.at);
  out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!=='').map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[C형간염 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
