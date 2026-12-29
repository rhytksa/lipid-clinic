(function(){'use strict';const id="electrolyte",fields=["na","k","glucose","osm","uosm","una","prevNa","sym","aki","ods","volume","review"];const evaluate=function(v,n,need){let clinical='판정 대기',coverage='최신 개별 급여 확인 필요',action='처방 전 확인 필요',ct='no',bt='no',at='no',detail=[];const req=(k,why,scope='clinical',kind='required')=>need(k,why,scope,kind);const na=n('na'),k=n('k'),osm=n('osm'),u=n('uosm'),un=n('una'),prev=n('prevNa');req('sym','응급 증상/ECG');if(na===null&&k===null){req('na','Na 또는 K 중 하나');req('k','Na 또는 K 중 하나');}
if(v('sym')==='yes'||k!==null&&(k>=6.5||k<=2.5)||na!==null&&na<=120){clinical='중증 전해질 이상/응급 가능';action='즉시 재검·ECG·응급 감시 및 원인별 치료';ct=at='warn';}else if(na!==null||k!==null){clinical=[na===null?'':na<135?'저Na':na>145?'고Na':'Na 정상 범위',k===null?'':k<3.5?'저K':k>5?'고K':'K 일반 범위'].filter(Boolean).join(' / ');action='원인 확인 후 교정 및 재검';}
if(k!==null&&k>=6)detail.push('K ≥6: 긴급 ECG, 용혈 재검 및 심장모니터 고려. ECG 정상이어도 위험 배제 불가.');
if(k!==null&&k<3.5)detail.push('Mg, 산염기, 소변 K, 약물 및 신장 기능 평가. IV 보충은 모니터링/병원 규정.');if(na!==null&&na<135){for(const x of ['glucose','osm','ods','volume'])req(x,'저Na 원인 및 교정 안전성','clinical','conditional');if(osm!==null&&osm<275){req('uosm','저삼투성 저Na 원인','clinical','conditional');if(u!==null&&u>100)req('una','소변 Na 감별','clinical','conditional');detail.push('저삼투성 저Na'+(u!==null&&u<=100?': 희석뇨/과다 수분·저용질 고려':un!==null&&un<=30?': 유효순환혈량 감소 고려':': SIADH/약물·부신/갑상선 및 체액 상태 평가'));}else if(osm!==null)detail.push('비저삼투성 저Na: 고혈당 등 원인 평가.');
detail.push('중증 증상 시 3% saline 병원 프로토콜, 초기 목표 +4–6 mmol/L; 고 ODS 위험 24시간 ≤8. 과교정 감시 및 즉시 대응.');}
if(na!==null&&prev!==null){const d=na-prev;detail.push('24시간 Na 변화 '+d.toFixed(1)+' mmol/L'+(d>8?' · 과교정 위험, 즉시 평가':''));if(d>8){action='Na 과교정 가능 · 즉시 평가';at='warn';}}
if(na!==null&&na>145)detail.push('고Na: 기간·체액상태·수분 손실 평가, 쇼크 먼저 치료하고 교정속도 개별화.');if(v('aki')==='yes')detail.push('AKI/핍뇨: 신장내과 및 투석 필요성 평가.');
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
  verdict('Action','처방 안전성 / 다음 단계',result.action,result.at);
  out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!==''&&!q(k).closest('label').hidden).map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[전해질 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
