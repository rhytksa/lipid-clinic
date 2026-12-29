(function(){'use strict';const id="gout",fields=["dx","flare","sepsis","ua","attacks","tophus","stone","egfr","ult","hla","cv","risk","colch","review"];const evaluate=function(v,n,need){let clinical='판정 대기',coverage='최신 개별 급여 확인 필요',action='처방 전 확인 필요',ct='no',bt='no',at='no',detail=[];const req=(k,why,scope='clinical',kind='required')=>need(k,why,scope,kind);const dx=v('dx'),eg=n('egfr'),ua=n('ua'),att=n('attacks');req('dx','진단');req('flare','발작 여부');req('sepsis','감염 감별');
if(v('sepsis')==='yes'){clinical='패혈성 관절염 배제 우선';action='관절천자/배양 및 응급 평가';ct=at='warn';}
else if(dx==='no'){clinical='무증상 고요산혈증: 통상 ULT 시작하지 않음';}
else if(dx==='suspect'){clinical='결정 확인 및 감별진단';}
else if(dx==='yes'){for(const k of ['ua','attacks','tophus','stone','egfr','ult'])req(k,'요산강하치료 적응증');if(v('flare')==='yes'){req('risk','NSAID 사용 가능 여부','safety','conditional');req('colch','Colchicine 사용 가능 여부','safety','conditional');}if(v('flare')==='yes')detail.push('급성 발작: colchicine, NSAID 또는 glucocorticoid 중 신장·출혈·상호작용·감염 고려. 기존 ULT는 일반적으로 유지.');
const strong=v('tophus')==='yes'||att!==null&&att>=2,conditional=att===1&&(eg!==null&&eg<60||ua!==null&&ua>9||v('stone')==='yes');clinical=strong?'요산강하치료 권고':conditional?'요산강하치료 조건부 고려':v('ult')&&v('ult')!=='none'?'기존 ULT 유지·목표 기반 조절':'발작 병력 및 위험에 따른 ULT 적응증 평가';if(ua!==null)detail.push('혈청 요산 목표 <6 mg/dL: '+(ua<6?'도달':'미도달'));
if((strong||conditional)&&v('ult')==='none'){req('hla','Allopurinol 신규 고려 시 HLA','safety','conditional');req('cv','Febuxostat 고려 시 CV 병력','safety','conditional');req('review','Azathioprine/6-MP 병용 여부','safety','conditional');}
if(v('hla')==='pos')detail.push('HLA-B*58:01 양성: allopurinol 회피.');else if(v('hla')==='neg')detail.push('Allopurinol: 저용량 시작(통상 ≤100 mg/day, CKD에서는 더 낮게), 요산을 보며 증량.');else detail.push('한국인에서 allopurinol 시작 전 HLA-B*58:01 검사 고려.');
if(v('cv')==='yes')detail.push('Febuxostat 심혈관 위험 및 대체약 검토.');
detail.push('ULT 도입 시 발작 예방 항염증 치료 3–6개월 이상 고려. 요산·신장·간기능 추적.');if(eg!==null&&v('sepsis')==='no'){const ult=v('ult');action=v('flare')==='yes'?'급성 발작 항염 치료 + 기존 ULT 유지':ult!=='none'&&ult?'기존 ULT '+(ua!==null&&ua>=6?'목표까지 증량 검토':'유지'):strong||conditional?'ULT 시작 '+(v('hla')==='neg'?'Allopurinol 저용량':v('hla')==='pos'?'Allopurinol 금지, 대체약 선택':'HLA 검사 후 약제 선택'):'현재는 ULT routine 시작하지 않음';if(v('flare')==='yes'&&eg>=60&&v('colch')==='no')detail.unshift('Colchicine 0.6 mg 정: 발작 초기에 1.2 mg PO, 1시간 후 0.6 mg PO (총 1.8 mg). 이미 투여한 양 및 재투여 간격 확인.');if(v('colch')==='yes')detail.push('Colchicine 기본 용법 보류: 약물 상호작용/중증 질환. NSAID 또는 steroid 적합성 검토.');if(v('risk')==='yes')detail.push('NSAID 보류: 위장관/출혈/심·신·간 위험. Colchicine 또는 steroid 적합성 검토.');if(v('review')==='no')detail.push('Azathioprine/6-MP 복용: 신규 allopurinol/febuxostat 자동 시작 금지.');if((strong||conditional)&&ult==='none'&&v('hla')==='neg'&&v('review')==='yes')detail.unshift('ULT 시작: allopurinol '+(eg<60?'50 mg/day 등 신기능에 맞춘 저용량':'100 mg/day 이하')+'부터 시작, 요산 목표 <6 mg/dL까지 적정. 발작 예방 병행.');}}
if(dx==='yes'&&v('ult')==='none'&&v('review')!=='yes'&&v('sepsis')==='no'&&v('flare')!=='yes'){action=v('review')==='no'?'Azathioprine/6-MP 복용: 신규 XO 억제제 보류':'신규 ULT 판단 시 azathioprine/6-MP 복용 여부 확인';}return {clinical,coverage,action,ct,bt,at,detail};};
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
  const p=out('Plan');p.replaceChildren();const add=(title,t)=>{const d=make('div','', '');d.style.cssText='border:1px solid #c9d8de;border-radius:10px;padding:12px;margin:8px 0';d.append(make('strong','',title),make('p','',t));p.append(d);};
  const eg=n('egfr'),a=n('attacks'),ua=n('ua'),confirmed=v('dx')==='yes'&&v('sepsis')==='no'&&!bad.length,strong=v('tophus')==='yes'||a!==null&&a>=2,cond=a===1&&(eg!==null&&eg<60||ua!==null&&ua>9||v('stone')==='yes');
  if(v('sepsis')==='yes'){add('응급 평가 우선','패혈성 관절염 가능성: 관절천자/배양 및 평가. 항염증 처방은 감염 평가 후.');}
  else if(confirmed){
   if(v('flare')==='yes'){const colch=eg!==null&&eg>=60&&v('colch')==='no',ns=eg!==null&&eg>=60&&v('risk')==='no';add('급성 발작 · 항염증제 한 가지',colch?'Colchicine 1.2 mg PO → 1시간 후 0.6 mg (초기 총 1.8 mg). 기존 투여량 확인.':ns?'NSAID 단일제 후보 (출혈·신장·심혈관 위험 확인).':v('colch')==='yes'||v('risk')==='yes'||eg!==null&&eg<60?'경구 steroid 후보: prednisolone 30 mg/day × 5일 참고; 감염·혈당·금기 확인.':'eGFR 및 colchicine/NSAID 위험을 입력하면 약제 선택 가능.');}
   if(v('ult')&&v('ult')!=='none')add('기저 요산강하제',ua!==null&&ua>=6?'기존 '+v('ult')+' 유지, 요산 목표 <6까지 용량 재평가. 발작 때문에 중단하지 않음.':'기존 ULT 유지, 요산 목표 <6 mg/dL.');
   else if(strong||cond){add('요산강하제 신규 '+(strong?'권고':'조건부 고려'),v('review')==='no'?'Azathioprine/6-MP 복용: 신규 XO 억제제 보류.':v('review')!=='yes'?'Azathioprine/6-MP 복용 여부 확인.':v('hla')==='neg'&&eg!==null?'Allopurinol '+(eg<60?'50 mg/day 등 신기능에 맞춘 저용량':'100 mg/day 이하')+'부터 시작 후보, 요산에 따라 적정.':v('hla')==='pos'?'Allopurinol 회피; febuxostat 대안 (심혈관 위험 확인).':'한국인: allopurinol 시작 전 HLA-B*58:01 검사.');}
   else if(v('ult')==='none')add('요산강하제','발작 횟수·결절·CKD·결석·요산 기준에 따라 결정.');
  }else add('치료 평가','확진 여부 및 감염 가능성을 먼저 입력하세요.');
  verdict('Coverage','건강보험 급여 (대상 조건)',result.coverage,result.bt);
  verdict('Clinical','임상 치료 권고',result.clinical,result.ct);
  verdict('Action','오늘의 치료 계획 / 안전성',result.action,result.at);
  out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!==''&&!q(k).closest('label').hidden).map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[통풍 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...Array.from(out('Plan').children).map(d=>d.textContent),...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
