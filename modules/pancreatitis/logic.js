(function(){'use strict';const id="pancreatitis",fields=["pain","lip","image","organ","comp","shock","sirs","bun","hct","overload","cause","tg","cholangitis","obstruction","infection","oral"];const evaluate=function(v,n,need){let clinical='판정 대기',coverage='최신 개별 급여 확인 필요',action='처방 전 확인 필요',ct='no',bt='no',at='no',detail=[];const req=(k,why,scope='clinical',kind='required')=>need(k,why,scope,kind);const lip=n('lip'),organ=v('organ'),cause=v('cause');const yes=(v('pain')==='yes'?1:0)+(lip!==null&&lip>=3?1:0)+(v('image')==='yes'?1:0);if(yes<2){req('pain','진단 3개 항목 중 2개');req('lip','진단 3개 항목 중 2개');req('image','진단 3개 항목 중 2개');}
if(v('shock')==='yes'||organ==='persistent'||organ==='ongoing'){action='장기부전/악화: 집중 감시 및 중환자 치료 평가';at='warn';}
if(yes>=2){clinical='급성 췌장염 진단 기준 충족';for(const k of ['organ','comp','shock','sirs','overload','cause','oral'])req(k,'중증도 및 치료');if(organ==='persistent')clinical+=' · 중증';else if(organ==='ongoing')clinical+=' · 중증도 경과 평가 중';else if(organ==='transient'||v('comp')==='yes'&&organ==='none')clinical+=' · 중등증';else if(organ==='none'&&v('comp')==='no')clinical+=' · 경증';
if(at!=='warn'&&v('overload')==='no')action='LR 중심 중등도 수액, 초기 6시간 내 재평가';if(v('overload')==='yes')detail.push('HF/CKD: 수액 과부하 위험, 용량 개별 조정 및 면밀 감시.');
if(v('sirs')==='yes'||(n('bun')??0)>20||(n('hct')??0)>44)detail.push('SIRS/BUN/Hct 상승: 악화 위험, 반복 검사 및 모니터링.');
if(cause==='biliary'){req('cholangitis','ERCP 적응증','clinical','conditional');req('obstruction','담도 폐쇄','clinical','conditional');if(v('cholangitis')==='yes'){detail.push('담관염 동반: 조기 ERCP(통상 24시간 이내) 및 항생제.');action='담관염: 응급 담도 배액 평가';at='warn';}else if(v('obstruction')==='yes')detail.push('지속 폐쇄: EUS/MRCP 및 치료적 ERCP 적응증 평가.');else detail.push('담관염 없는 담석성 AP: routine early ERCP 지양. 경증은 동일 입원 중 담낭절제 고려.');}
if(cause==='tg'){req('tg','고TG 원인 확인','clinical','conditional');detail.push('TG >1000 mg/dL이면 원인으로 강하게 고려. 이차 원인 및 TG 관리.');}
if(v('oral')==='yes')detail.push('경증·내약 가능 시 24–48h 내 저지방 경구 식사.');else detail.push('경구 불가 시 장관영양 우선, 비경구 영양은 필요 시.');
detail.push(v('infection')==='yes'?'감염성 괴사 의심: 항생제 및 다학제 step-up 배액 검토.':'예방적 항생제 사용하지 않음. 안정된 괴사 중재는 가능하면 약 4주 지연.');detail.push('원인 평가: US, 필요 시 TG/Ca/약물·알코올; 진단 불명확 또는 48–72h 호전 없을 때 CT 고려.');}else clinical='진단 조건 '+yes+'/3 · 2개 이상 필요';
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
  out('Emr').value=['[급성 췌장염 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
