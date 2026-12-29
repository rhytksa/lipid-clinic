(function(){'use strict';const id="vte",fields=["dx","urgent","phase","cause","crcl","special","review"];const evaluate=function(v,n,need){let clinical='판정 대기',coverage='최신 개별 급여 확인 필요',action='처방 전 확인 필요',ct='no',bt='no',at='no',detail=[];const req=(k,why,scope='clinical',kind='required')=>need(k,why,scope,kind);const dx=v('dx'),phase=v('phase'),cause=v('cause'),cr=n('crcl'); req('dx','객관적 진단');req('urgent','응급 위험');
if(v('urgent')==='yes'){clinical='응급 평가 우선';action='혈역학 불안정/출혈: 즉시 병원 내 평가';ct=at='warn';}
else if(dx==='suspect'){clinical='확진 검사 우선';detail.push('임상 사전확률, D-dimer 및 영상으로 확인. 고위험에서는 지연 여부를 담당의가 판단.');}
else if(dx){req('phase','치료 단계');req('cause','치료 기간 결정');req('crcl','신장 안전성');req('special','특수 상황');req('review','처방 전 확인');
clinical=phase==='long'?(cause==='transient'?'일시적 원인 교정: 중단 가능성 평가':'연장 항응고 위험–편익 평가'):'항응고 치료 권고 (금기 없을 때)';
if(phase&&cause){coverage=phase==='long'?(cause==='transient'?'일반 연장 급여 조건 미충족 가능':'연장 급여 대상 가능 · 재발/지속 위험 문서 확인'):'확진 DVT/PE 해당 급여 경로 · 약제 조건 확인';bt='warn';}
if(cr!==null&&cr>=30&&v('special')==='no'&&v('urgent')==='no'&&v('review')==='yes'&&phase){action=phase==='init'?'DOAC 초기 치료 시작 (아래 2개 중 하나)':phase==='maint'?'현재 항응고 유지 · 초기 고용량 반복하지 않음':cause==='transient'?'유발 요인 교정: 중단 여부 판단, 자동 연장 금지':'연장 항응고 적응증 및 출혈위험 평가';at='ok';detail.unshift(phase==='init'?'Apixaban 10 mg BID 7일 → 5 mg BID 또는 rivaroxaban 15 mg BID 21일 → 20 mg QD 식사와 함께.':phase==='maint'?'초기 loading 완료 후 apixaban 5 mg BID 또는 rivaroxaban 20 mg QD 식사와 함께 유지. 실제 치료일수 확인.':cause==='transient'?'일시적 유발요인 교정 및 충분한 치료기간 이후 중단 여부 평가.':'Apixaban 연장 예방 2.5 mg BID (6개월 이상 치료 완료 시) 등 연장 용법 검토. 활동성 암/재발 등은 감량 여부 별도 판단.');detail.push('AF 감량 기준 적용 금지.');}else detail.push('CrCl 30 미만 또는 특수 상황/미확인: DOAC 자동 용법 제시 보류; LMWH/UFH/VKA 등 상황별 검토.');
detail.push('최소 치료기간은 통상 3개월; 활동성 암, 재발, 비유발성은 연장 여부 개별 평가. CBC, CrCl, 간기능, 출혈 및 복약 순응도 추적.');}
return {clinical,coverage,action,ct,bt,at,detail};};
ClinicModule.register(id,function(){
 const page=document.getElementById(id+'Page'),form=document.getElementById(id+'Form'),q=k=>document.getElementById(id+'-'+k),out=k=>document.getElementById(id+k);
 const v=k=>q(k)?.value??'',n=k=>{const x=q(k);return x&&x.value!==''&&x.validity.valid&&Number.isFinite(x.valueAsNumber)?x.valueAsNumber:null;};
 const make=(tag,cls,t)=>{const e=document.createElement(tag);e.className=cls;e.textContent=t;return e;};
 const verdict=(suffix,label,value,style)=>{const e=out(suffix);e.className='verdict '+style;e.replaceChildren(make('span','label',label),make('strong','headline',value));};
 function render(){
  const missing=[];
    const result=evaluate(v,n,(k,why,scope,kind)=>{const e=q(k);if(e&&(e.type==='number'?n(k)===null:!v(k)))missing.push(k);});
  const bad=fields.filter(k=>!q(k).closest('label').hidden&&!q(k).validity.valid);
  if(bad.length){result.action='입력 오류 확인 · 처방 검토 보류';result.at='warn';if(result.bt==='ok'){result.coverage='입력 오류 확인 후 급여 평가';result.bt='no';}}
  if(missing.length&&result.at==='ok'){result.action='필수/조건부 입력 확인 후 처방 검토';result.at='no';}
  verdict('Coverage','건강보험 급여 (대상 조건)',result.coverage,result.bt);
  verdict('Clinical','임상 치료 권고',result.clinical,result.ct);
  verdict('Action','오늘의 치료 계획 / 안전성',result.action,result.at);
  out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!==''&&!q(k).closest('label').hidden).map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[정맥혈전색전증 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
