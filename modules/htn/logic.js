(function(){'use strict';const id="htn",fields=["site","sbp","dbp","confirmed","acute","special","risk","med","albumin","egfr","k","na","review"];
const evaluate=function htn(v,n,need){
let clinical="판정 대기",coverage="확인 필요",action="처방 검토 보류",detail=[],ct="neutral",at="no",bt="no";
for(const k of ["site","sbp","dbp","confirmed","acute","special","risk","med"])need(k,"진단 및 치료 방향 확인","clinical","required");
const s=n("sbp"),d=n("dbp"),g=n("egfr"),k=n("k"),na=n("na");
const urgent=v("acute")==="yes"||(s!==null&&s>=180)||(d!==null&&d>=120);
if(urgent){clinical="중증 혈압 / 응급 평가 우선";ct="warn";action="급성 표적장기손상 확인 · 외래 자동 증량 금지";at="warn";detail.push("증상·장기손상 동반 시 응급실 평가. 심한 무증상 혈압 상승도 재측정 후 신속한 평가가 필요합니다.");}
else if(s!==null&&d!==null&&d>=s){clinical="입력 오류: DBP ≥ SBP";ct="warn";}
else if(v("special")==="yes"){clinical="개별 경로 평가";action="임신·급성질환·기립저혈압 개별 관리";}
else if(s!==null&&d!==null&&v("site")){
 const lim={clinic:[140,90],home:[135,85],abpm:[130,80]}[v("site")],high=s>=lim[0]||d>=lim[1],stage=v("site")==="clinic"?(s>=160||d>=100?"2기":high?"1기":s>=130||d>=80?"고혈압 전단계":s>=120?"주의혈압":"정상 범위"):(high?"측정 환경별 고혈압 기준 이상":"측정 환경별 기준 미만");
 detail.push("혈압 분류: "+stage+" · "+s+"/"+d+" mmHg.");
 if(v("confirmed")!=="yes"){clinical="반복 측정·가정/활동혈압 확인";ct="no";}
 else if(v("risk")&&v("med")){
 const target=v("risk")==="high"?[130,80]:[140,90];
 detail.push("진료실 목표 참고: <"+target.join("/")+" mmHg (내약성·고령·기립혈압 고려). 가정/활동혈압에 동일 목표를 기계 적용하지 않습니다.");
 const uncontrolled=v("site")==="clinic"?s>=target[0]||d>=target[1]:high;
 if(v("med")!=="none"&&uncontrolled){clinical="목표 미달 · 치료 조정 검토";ct="no";}
 else if(v("med")!=="none"){clinical="현재 치료 유지 검토";ct="ok";}
 else if(high){clinical=v("site")==="clinic"&&s<160&&d<100&&v("risk")==="low"?"생활요법 및 약물 시작 검토":"약물치료와 생활요법 검토";ct="ok";}
 else {clinical="생활요법·추적 또는 동반질환 적응증 검토";ct="no";}
 if((high||v("med")!=="none")&&uncontrolled){for(const x of ["albumin","egfr","k","na","review"])need(x,"약제 선택·증량 전 확인","safety","conditional");
 if(g!==null&&k!==null&&na!==null&&v("review")==="yes"&&v("acute")==="no"&&v("special")==="no"&&v("albumin")){
 if(k>=5||k<3||na<130||g<30){action="전해질/신기능 이상 · 개별 조정";at="warn";}
 else {action="혈압 조절을 위해 아래 약제 시작/추가 계획 적용";at="ok";}
 } 
 const m=v("med");
 if(m==="none"){const dual=v("site")==="clinic"&&(s>=160||d>=100);if(v("risk")==="low"&&!dual){detail.unshift("오늘: 생활요법 시행 및 반복 혈압 확인. 약물 시작을 결정했다면 "+(v("albumin")==="yes"?"ARB 우선":"ARB 또는 DHP CCB 단독")+"부터 저용량으로 시작.");}else detail.unshift("오늘: "+(dual?"ARB + DHP CCB 초기 2제 권고 검토.":"ARB 또는 DHP CCB 시작; 목표 차이가 크면 초기 2제.")+" 알부민뇨 CKD면 ARB 우선. 안전성 입력 확인 후 처방.");}
 if(m==="r")detail.unshift("RAASi + DHP CCB 또는 thiazide(-like) 추가 고려.");
 if(m==="c")detail.unshift("CCB + ACEi/ARB 또는 이뇨제 추가 고려.");
 if(m==="d")detail.unshift("이뇨제 + ACEi/ARB 또는 CCB 추가 고려.");
 if(["rc","rd","cd"].includes(m))detail.unshift("내약 가능한 기존 용량과 순응도 확인 후 빠진 계열을 추가하는 3제 검토.");
 if(m==="rcd")detail.unshift("저항성 고혈압 평가: 가정혈압, 순응도, 이차성 원인, 과량 염분·NSAID. MRA는 eGFR/K 확인 후 전문 검토.");
 if(v("albumin")==="yes")detail.push("알부민뇨 동반 CKD: ACEi/ARB 우선 고려; 두 계열 병용 금지.");
 }
 }}
detail.push("시작·증량 후 BP/기립 증상 추적, RAASi/이뇨제 사용 시 Cr/eGFR·K·Na 재검(통상 1–2주, 위험도 따라 조정).");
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
  out('Emr').value=['[고혈압 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
