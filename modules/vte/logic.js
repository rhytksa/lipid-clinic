(function(){'use strict';const id="vte",fields=["dx","urgent","phase","cause","crcl","special","review"];const evaluate=function(v,n,need){let clinical='판정 대기',coverage='최신 개별 급여 확인 필요',action='처방 전 확인 필요',ct='no',bt='no',at='no',detail=[];const req=(k,why,scope='clinical',kind='required')=>need(k,why,scope,kind);const dx=v('dx'),phase=v('phase'),cause=v('cause'),cr=n('crcl'); req('dx','객관적 진단');req('urgent','응급 위험');
if(v('urgent')==='yes'){clinical='응급 평가 우선';action='혈역학 불안정/출혈: 즉시 병원 내 평가';ct=at='warn';}
else if(dx==='suspect'){clinical='확진 검사 우선';detail.push('임상 사전확률, D-dimer 및 영상으로 확인. 고위험에서는 지연 여부를 담당의가 판단.');}
else if(dx){req('phase','치료 단계');req('cause','치료 기간 결정');req('crcl','신장 안전성');req('special','특수 상황');
clinical=phase==='long'?(cause==='transient'?'일시적 원인 교정: 중단 가능성 평가':'연장 항응고 위험–편익 평가'):'항응고 치료 권고 (금기 없을 때)';
if(phase&&cause){coverage=phase==='long'?'6개월 초과: 연장 급여 개별 확인 (자동 인정 아님)':'확진 DVT/PE: 초기 및 6개월 이내 유지 급여 경로 해당 가능';bt='no';}
if(cr!==null&&cr>=30&&v('special')==='no'&&v('urgent')==='no'&&phase){action=phase==='init'?'DOAC 초기 치료 시작 (아래 2개 중 하나)':phase==='maint'?'현재 항응고 유지 · 초기 고용량 반복하지 않음':cause==='transient'?'유발 요인 교정: 중단 여부 판단, 자동 연장 금지':'연장 항응고 적응증 및 출혈위험 평가';at=v('review')==='yes'?'ok':'no';detail.unshift(phase==='init'?'Apixaban 10 mg BID 7일 → 5 mg BID 또는 rivaroxaban 15 mg BID 21일 → 20 mg QD 식사와 함께.':phase==='maint'?'초기 loading 완료 후 apixaban 5 mg BID 또는 rivaroxaban 20 mg QD 식사와 함께 유지. 실제 치료일수 확인.':cause==='transient'?'일시적 유발요인 교정 및 충분한 치료기간 이후 중단 여부 평가.':'Apixaban 연장 예방 2.5 mg BID (6개월 이상 치료 완료 시) 등 연장 용법 검토. 활동성 암/재발 등은 감량 여부 별도 판단.');detail.push('AF 감량 기준 적용 금지.');}else detail.push('CrCl 30 미만 또는 특수 상황/미확인: 표준 용량은 참고만; 개별 약제 허가와 LMWH/UFH/VKA 등 검토.');if(v('review')!=='yes')detail.push('처방 전 점검 미완료: Hb·혈소판, 간·신기능, 출혈, 약물 상호작용, 기존 항응고제 확인. 용량표는 위에 표시.');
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
  const confirmed=['dvt','pe'].includes(v('dx')),safe=confirmed&&v('urgent')==='no'&&v('special')==='no'&&n('crcl')!==null&&n('crcl')>=30&&v('review')==='yes'&&!bad.length;
  out('TableStatus').textContent=safe?'표준 후보 (개별 약제 선택)':'표준 용법 참고 · '+(v('urgent')==='yes'?'응급/출혈 상태로 신규 투여 보류':!confirmed?'DVT/PE 확진 확인':n('crcl')===null?'CrCl 확인':n('crcl')<30?'CrCl 30 미만: 개별 허가 확인':v('special')!=='no'?'특수 위험 상황 확인':v('review')!=='yes'?'검사·약력 점검 미완료':'입력 확인');
  out('Today').textContent=v('urgent')==='yes'?'응급 평가 우선':!confirmed?'DVT/PE 확진 여부 확인':v('phase')==='init'?'신규 치료: 아래 초기 고용량부터 시작 검토':v('phase')==='maint'?'기존 항응고 유지: 실제 치료일에 따른 용량 확인':v('phase')==='long'?(v('cause')==='transient'?'일시적 원인 교정: 치료 종료 여부 판단':'연장 항응고: 지속 위험·출혈 평가'):'신규/유지 치료 단계 선택';
  const agent=q('agent').value,day=n('day');let dose='약제와 치료일을 입력하세요.';
  if(agent&&day!==null){const conflict=(v('phase')==='init'&&day!==1)||(v('phase')==='maint'&&day===1);dose=conflict?'치료 단계와 치료일이 맞지 않습니다.':v('phase')==='long'||day>181?'6개월 치료 완료 여부 및 연장 용량 별도 판단':agent==='api'?(day<=7?'10 mg BID (초기 1–7일)':'5 mg BID (8일째부터)'):(day<=21?'15 mg BID (초기 1–21일, 식사와 함께)':'20 mg QD (22일째부터, 식사와 함께)');if(!safe)dose='참고만: '+dose;}
  out('Dose').textContent=v('urgent')==='yes'?'응급 상태: 신규 투여 보류':dose;
  verdict('Coverage','건강보험 급여 (대상 조건)',result.coverage,result.bt);
  verdict('Clinical','임상 치료 권고',result.clinical,result.ct);
  verdict('Action','오늘의 치료 계획 / 안전성',result.action,result.at);
  out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!==''&&!q(k).closest('label').hidden).map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[정맥혈전색전증 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 out('Calc').addEventListener('click',()=>{const a=n('age'),w=n('weight'),c=n('scr'),sex=v('sex');if(a===null||w===null||c===null||!sex){out('CalcStatus').textContent='나이·성별·체중·Cr 입력 필요';return;}const cr=(140-a)*w/(72*c)*(sex==='f'?.85:1);if(!Number.isFinite(cr)||cr<0||cr>200){out('CalcStatus').textContent='범위 밖: 개별 평가 필요';return;}q('crcl').value=String(Math.floor(cr*100)/100);out('CalcStatus').textContent='CrCl '+q('crcl').value+' mL/min';render();q('crcl').dispatchEvent(new Event('input',{bubbles:true}));});q('agent').addEventListener('change',render);q('day').addEventListener('input',render);form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(()=>{out('CalcStatus').textContent='';q('agent').value='';q('day').value='';render();}));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
