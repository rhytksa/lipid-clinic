(function(){'use strict';const id="pancreatitis",fields=["pain","lip","image","organ","comp","shock","sirs","bun","hct","weight","time","volume","urine","overload","cause","tg","cholangitis","obstruction","infection","oral"];const evaluate=function(v,n,need){let clinical='판정 대기',coverage='해당 치료/시술별 급여 · 췌장염 진단 자체와 별도',action='처방 전 확인 필요',ct='no',bt='no',at='no',detail=[];const req=(k,why,scope='clinical',kind='required')=>need(k,why,scope,kind);const lip=n('lip'),organ=v('organ'),cause=v('cause');const yes=(v('pain')==='yes'?1:0)+(lip!==null&&lip>=3?1:0)+(v('image')==='yes'?1:0);if(yes<2){req('pain','진단 3개 항목 중 2개');req('lip','진단 3개 항목 중 2개');req('image','진단 3개 항목 중 2개');}
if(v('shock')==='yes'||organ==='persistent'||organ==='ongoing'){action='장기부전/악화: 집중 감시 및 중환자 치료 평가';at='warn';}
if(yes>=2){clinical='급성 췌장염 진단 기준 충족';for(const k of ['organ','comp','shock','sirs','overload','cause','oral'])req(k,'중증도 및 치료');if(organ==='persistent')clinical+=' · 중증';else if(organ==='ongoing')clinical+=' · 중증도 경과 평가 중';else if(organ==='transient'||v('comp')==='yes'&&organ==='none')clinical+=' · 중등증';else if(organ==='none'&&v('comp')==='no')clinical+=' · 경증';
for(const k of ["time","volume","overload","infection"])req(k,"수액 및 감염 치료 결정");
const w=n("weight"),vol=v("volume"),time=v("time"),unstable=v("shock")!=="no"||["persistent","ongoing"].includes(organ)||organ===""||v("overload")!=="no"||vol==="over"||(n("urine")!==null&&n("urine")<0.5);
let fluids="";
if(v("shock")==="yes"||["persistent","ongoing"].includes(organ)){fluids="장기부전/쇼크: 즉시 monitored/ICU 평가, 혈역학과 수액반응성에 따라 LR 소생. 저혈압 지속 시 승압제/원인치료 평가. 고정 수액속도 금지.";}
else if(vol==="over"){fluids="과부하/폐부종: routine bolus 또는 지속 정액 수액 보류; 산소화·혈역학 확인 및 필요 시 이뇨/신대체 평가.";}
else if(v("overload")==="yes"){fluids="HF/CKD 과부하 위험: 고정 체중 기반 처방 금지. 소량 분할 투여 여부를 혈량·혈압·폐울혈·소변량에 따라 결정, 반응 반복 확인.";}
else if(time==="later"){fluids="24시간 이후: 정액 소생 지속 금지. 경구/장관 섭취, ongoing loss, 혈량·BUN/Hct·소변량으로 감량/중단 여부 결정.";}
else if(!unstable&&time==="early"&&["normal","low"].includes(vol)){req("weight","초기 LR 속도 계산");fluids=w===null?"초기 LR: 체중 입력하면 시간당 속도 표시.":("LR "+Math.round(w*1.5)+" mL/h (1.5 mL/kg/h 이하 초기 참고), "+(vol==="low"?"저혈량 보충 bolus "+Math.round(w*10)+" mL (10 mL/kg) 후 재평가.":"저혈량 없음: routine bolus 하지 않음.")+" 3–6시간 내 재평가, 활력/소변량·BUN/Hct·폐울혈에 따라 감량·증량.");action="초기 LR 수액 및 3–6시간 재평가";}
else fluids="수액 속도 결정 보류: 혈량·수액 단계·장기기능/과부하 위험·소변량 확인. 핍뇨/악화 시 고정 볼루스 대신 원인/혈역학 평가.";
detail.unshift("수액: "+fluids);
if(v('sirs')==='yes'||(n('bun')??0)>20||(n('hct')??0)>44)detail.push('SIRS/BUN/Hct 상승: 악화 위험, 반복 검사 및 모니터링.');
if(cause==='biliary'){req('cholangitis','ERCP 적응증','clinical','conditional');req('obstruction','담도 폐쇄','clinical','conditional');if(v('cholangitis')==='yes'){detail.push('담관염 동반: 조기 ERCP(통상 24시간 이내) 및 항생제.');action='담관염: 응급 담도 배액 평가';at='warn';}else if(v('obstruction')==='yes')detail.push('지속 폐쇄: EUS/MRCP 및 치료적 ERCP 적응증 평가.');else if(v('cholangitis')==='no'&&v('obstruction')==='no')detail.push('ERCP: 담관염/지속 폐쇄가 없는 담석성 AP는 시행하지 않음. 경증은 동일 입원 중 담낭절제.');else detail.push('ERCP: 담관염·지속 담도 폐쇄 여부 입력 후 결정.');}
if(cause==='tg'){req('tg','고TG 원인 확인','clinical','conditional');detail.push('TG >1000 mg/dL이면 원인으로 강하게 고려. 이차 원인 및 TG 관리.');}
if(v('oral')==='yes'&&v('shock')==='no'&&organ==='none'&&v('comp')==='no')detail.push('영양: 내약 가능하면 24–48시간 내 저지방 고형식 시작. Lipase 정상화까지 금식할 필요 없음.');else if(v('oral')==='no'||['persistent','transient','ongoing'].includes(organ)||v('comp')==='yes')detail.push('영양: 중등증/중증 또는 경구 불가이면 혈역학 안정 후 NG 장관영양 우선, 불내약 시 NJ 고려. TPN은 장관영양 불가 시.');else detail.push('영양: 섭취 가능 여부 및 혈역학 안정성 확인 후 경구/장관 시작.');
const inf=v("infection"),cholangitis=v("cholangitis")==="yes"&&cause==="biliary";
if(inf==="yes"||cholangitis){detail.splice(1,0,"항생제: "+(cholangitis?"담관염 치료용 항생제 시작 및 24시간 이내 담도 배액.":"감염성 괴사/다른 감염 의심: 배양·감염원 평가 후 경험적 항생제 시작 (괴사 투과성·중증도·신기능·지역 내성 고려, 예: meropenem 또는 적절한 cephalosporin + metronidazole).")+" 배양 결과에 따라 de-escalation; 안정 괴사 중재는 가능한 4주 이후 step-up.");}
else if(inf==="no")detail.splice(1,0,"항생제: 감염 근거 없으면 투여하지 않음 (중증/무균 괴사 자체도 예방적 항생제 적응증 아님).");
else detail.splice(1,0,"항생제: 감염 여부 미확인. 예방적 항생제는 투여하지 않으며 감염 의심 여부 확인 후 치료 항생제 결정.");
detail.push("진통: NRS와 장기기능에 따라 acetaminophen/NSAID 금기 검토, 중등도 이상 통증은 적절한 opioid 적정 (Pain 탭).");
detail.push('원인 평가: US, 필요 시 TG/Ca/약물·알코올; 진단 불명확 또는 48–72h 호전 없을 때 CT 고려.');}else clinical='진단 조건 '+yes+'/3 · 2개 이상 필요';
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
  out('Emr').value=['[급성 췌장염 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
