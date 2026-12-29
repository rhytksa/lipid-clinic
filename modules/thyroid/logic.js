(function(){'use strict';const id="thyroid",fields=["age","tsh","ft4","low","high","tshlow","repeat","risk","special","urgent","med","review"];const evaluate=function(v,n,need){let clinical='판정 대기',coverage='최신 개별 급여 확인 필요',action='처방 전 확인 필요',ct='no',bt='no',at='no',detail=[];const req=(k,why,scope='clinical',kind='required')=>need(k,why,scope,kind);const t=n('tsh'),f=n('ft4'),l=n('low'),h=n('high'),tl=n('tshlow'),age=n('age');for(const k of ['age','tsh','ft4','low','high','tshlow','special','urgent','med','review'])req(k,'검사 판정');
if(v('urgent')==='yes'){clinical='갑상선 응급질환 의심';action='즉시 병원 내 집중 평가';ct=at='warn';}
else if(v('special')==='yes'){clinical='일반 성인 기준 적용 제외';action='전문의/특수 기준 확인';}
else if([t,f,l,h,tl,age].every(x=>x!==null)){if(l>=h){clinical='fT4 참고범위 오류';action='정상 하한·상한 재입력';}
else if(t>6.8&&f<l){clinical='현성 일차성 갑상선기능저하증 의심';detail.push('Levothyroxine 치료 고려. 고령/CAD는 저용량·서서히 증량; TSH 6–8주 후 재평가.');}
else if(t<tl&&f>h){clinical='현성 갑상선기능항진증 의심';detail.push('T3, TRAb, 원인 감별. Graves 항갑상선제 고려; CBC/간기능 및 발열·인후통 교육. 갑상선염과 구분.');}
else if(f<l){clinical='중추성 저하증/비갑상선질환 등 감별';detail.push('부신기능저하 배제 후 LT4 고려.');}
else if(t>6.8&&f<=h){req('repeat','TSH 상승 지속 확인','clinical','conditional');req('risk','치료 위험인자','clinical','conditional');clinical=t>10?(age<70?'TSH >10: 지속 확인 후 치료 고려':'고령: 치료 개별화, 일반적으로 관찰 우선'):'경도 무증상 저하증: 일반적으로 재검/관찰';if(v('repeat')!=='yes')detail.push('2–3개월 후 TSH/fT4 및 TPOAb 재검.');}
else if(t<tl&&f<=h){clinical='무증상 항진증 가능 · T3/재검 및 원인 확인';}
else if(f>h){clinical='불일치 검사: 간섭/중추성 원인 확인';}
else clinical='한국 성인 TSH 기준 및 입력 fT4 범위 내';
if(v('med')&&v('med')!=='none')detail.push('치료 중 검사: 신규 진단 기준을 그대로 적용하지 말고 기존 용량·순응도·검사시점 검토.');if(v('review')==='yes'&&v('special')==='no'&&v('urgent')==='no'&&l<h)action=clinical.includes('현성 일차성')?'Levothyroxine 시작 또는 기존 용량 조정 · 6–8주 TSH':clinical.includes('현성 갑상선기능항진')?'TRAb/T3로 원인 감별, Graves 확인 시 항갑상선제; 증상 조절 고려':clinical.includes('TSH >10')&&v('repeat')==='yes'?'지속 TSH >10: levothyroxine 시작 고려':clinical.includes('무증상')?'지금은 재검/원인 확인, 일률적 신규 처방하지 않음':clinical.includes('범위 내')?'일반적으로 신규 갑상선 약제 불필요':clinical.includes('중추성')?'부신기능 및 뇌하수체 평가 먼저':'검사 불일치 확인 후 치료';}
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
  out('Emr').value=['[갑상선 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
