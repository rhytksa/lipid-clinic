(function(){'use strict';const id="anemia",fields=["sex","hb","hct","mcv","ferr","tsat","ckd","dial","egfr","ida","urgent","infection","review"];const evaluate=function(v,n,need){let clinical='판정 대기',coverage='최신 개별 급여 확인 필요',action='처방 전 확인 필요',ct='no',bt='no',at='no',detail=[];const req=(k,why,scope='clinical',kind='required')=>need(k,why,scope,kind);const hb=n('hb'),hc=n('hct'),m=n('mcv'),f=n('ferr'),ts=n('tsat'),eg=n('egfr'),dial=v('dial');for(const k of ['sex','hb','urgent','ckd','review'])req(k,'빈혈 평가');if(v('urgent')==='yes'){clinical='응급 출혈/허혈 평가 우선';action='수혈·소생 여부 즉시 개별 판단';ct=at='warn';}
else if(hb!==null&&v('sex')){const low=hb<(v('sex')==='m'?13:12);clinical=low?'빈혈: 원인 및 철 상태 평가':'일반 성인 Hb 빈혈 기준 미충족';if(low){for(const k of ['mcv','ferr','tsat'])req(k,'빈혈 유형');if(m!==null)detail.push(m<80?'소구성':m>100?'대구성':'정구성');detail.push('출혈, 철결핍, 염증, B12/folate 및 용혈/골수 원인 평가.');}
if(v('ckd')==='yes'){for(const k of ['dial','ida','infection'])req(k,'CKD 빈혈/ESA 평가');if(dial==='no')req('egfr','비투석 ESA 기준','coverage','conditional');if(f!==null&&ts!==null){const iron=dial==='hd'?f<=500&&ts<=30:(f<100&&ts<40)||(f>=100&&f<300&&ts<25);detail.push(f>700||ts>=40?'철분 정규 투여 보류 고려':iron?'KDIGO 철분 시작 기준에 해당 가능':'철분 시작 수치 기준 미충족');if(v('infection')==='yes')detail.push('활동성 전신감염 시 철분 보류 고려.');else if(iron&&v('infection')==='no'&&!(f>700||ts>=40))detail.unshift(dial==='hd'?'철분 치료: 혈액투석 환자 IV iron 우선.':'철분 치료: 경구 또는 IV iron 중 내약성·반응·중증도에 따라 선택. 경구 실패 시 IV 고려.');}
if(v('ida')==='no'&&dial&&(dial!=='no'||eg!==null)){const renal=dial!=='no'||eg<30,threshold=hb<=10||hc!==null&&hc<=30;if(renal&&threshold){coverage='EPO 고시 수치·신장 조건 해당 · 기타 요건 확인';bt='warn';}else if(!renal||hc!==null&&!threshold){coverage='EPO 고시 수치/신장 조건 미충족';}else{req('hct','Hb >10: Hct 대체 급여 기준 확인','coverage','conditional');coverage='Hct 입력 필요';}}
else if(v('ida')==='yes')coverage='철결핍성 빈혈: EPO 해당 고시 경로 제외';
detail.push('ESA는 교정 가능한 원인 치료 후 증상·수혈 위험·혈전/CV 위험으로 결정. Hb 정상화 목적 투여 금지; Hb, 철 상태 및 혈압 추적.');}
if(v('review')==='yes'&&v('urgent')==='no'){action=!low?'빈혈 치료 신규 시작 근거 없음':v('ida')==='yes'?'철분 치료 및 출혈 원인 평가':v('ckd')==='yes'&&dial&&dial!=='no'&&hb<=10?'투석 빈혈: 철결핍 교정 후 ESA 시작 고려 (Hb 9–10 기준)':v('ckd')==='yes'&&hb<=10?'비투석 CKD: 철분 및 증상·수혈위험 기준 ESA 개별 결정':'빈혈 원인 검사를 우선하고 원인별 치료';}if(low&&hb<7)detail.unshift('Hb <7 g/dL: 안정적 입원 성인에서도 수혈 고려 기준이며 출혈/허혈/증상에 따라 즉시 판단.');}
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
  out('Emr').value=['[빈혈 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
