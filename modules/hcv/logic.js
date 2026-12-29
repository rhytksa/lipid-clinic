(function(){'use strict';const id="hcv",fields=["rna","chronic","geno","liver","prior","rbv","egfr","preg","hbv","ddi","special"];
const evaluate=function hcv(v,n,need){
let clinical="판정 대기",coverage="판정 대기",action="처방 검토 보류",ct="no",bt="no",at="no",detail=[];
need("rna","활동성 HCV 확인","clinical","required");if(v("rna")==="neg"){clinical="현재 RNA 불검출 · DAA 시작 대상 아님";coverage="활동성 감염 근거 없음";detail.push("최근 노출/검사시점에 따라 RNA 반복 확인.");return {clinical,coverage,action,ct,bt,at,detail};}
if(v("rna")==="pos"){
 clinical="DAA 치료 평가 권고";ct="ok";for(const x of ["chronic","geno","liver","prior"])need(x,"요법/급여 선택","coverage","required");
 for(const x of ["egfr","preg","hbv","ddi","special"])need(x,"치료 전 안전성","safety","conditional");
 const l=v("liver"),p=v("prior"),g=v("geno"),standard=["none","ifn"].includes(p),safe=["none","comp"].includes(l),decomp=l==="decomp";
 if(v("chronic")==="yes"&&g&&l&&p){
 if(standard&&safe){
 coverage="엡클루사 12주: 고시 대상 조건 충족";bt="ok";detail.push("엡클루사 SOF/VEL 400/100 mg 1정 QD, 12주. 음식 무관.");
 if(p==="none")detail.push("마비렛 GLE/PIB 100/40 mg 3정 QD 식사와 함께, 8주 (KASL 2025 초치료). 성인 급여 세부표 확인 필요.");
 else detail.push("마비렛은 이전 치료 및 유전자형별 기간이 달라 고시/허가 확인 필요.");
 }else if(standard&&decomp){
 need("rbv","비대상성 간경변 RBV 가능 여부","coverage","conditional");
 if(v("rbv")==="yes"){coverage="엡클루사 + RBV 12주: 고시 대상 조건 충족";bt="ok";detail.push("RBV 체중·Hb·CrCl·임신 위험별 용량/금기 별도 확인.");}
 else if(v("rbv")==="no"){coverage="엡클루사 단독 24주: 고시 예외 대상 조건 충족";bt="ok";}
 else coverage="RBV 사용 가능 여부 확인 필요";
 detail.push("비대상성 간경변에서는 protease inhibitor 함유 마비렛·보세비 사용 금지/회피. 간이식 전문 평가.");
 }else if(safe&&(p==="ns5a"||(p==="sof"&&["1a","3"].includes(g)))){
 coverage="보세비 12주: 2022-250호 조건상 부합 (최신 개정 확인 필요)";detail.push("SOF/VEL/VOX 400/100/100 mg 1정 QD, 식사와 함께 12주. 재치료 전문 검토, 고위험 시 추가 전략 필요.");
 }else {coverage="개별 재치료/과거 비대상성 경로 확인 필요";}
 }else coverage="급여 필수 정보 확인 필요";
 if(v("preg")==="yes"||decomp||l==="past"||v("special")==="yes"){action="전문 평가 필요 · 자동 처방 금지";at="warn";}
 else if(safe&&standard&&v("chronic")==="yes"&&g&&n("egfr")!==null&&v("preg")==="no"&&v("hbv")==="yes"&&v("ddi")==="yes"&&v("special")==="no"){action="초치료 후보 검토 가능 · 최종 허가/상호작용 확인";at="ok";}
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
  verdict('Action','처방 안전성 / 다음 단계',result.action,result.at);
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
