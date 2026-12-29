(function(){'use strict';const id="ckd",fields=["egfr","acr","pcr","dip","chronic","damage","acute","dial","dm","hf","nyha","ras","sglt","fine","k","sbp","risk","review"];
const evaluate=function ckd(v,n,need){
let clinical="판정 대기",coverage="입력 필요",action="처방 검토 보류",ct="no",bt="no",at="no",detail=[];
const g=n("egfr"),a=n("acr"),p=n("pcr"),k=n("k"),s=n("sbp"),d=v("dm"),ras=v("ras"),dip=v("dip");
for(const x of ["egfr","acr","chronic","acute","dial"])need(x,"CKD 진단과 안전성 평가","clinical","required");
if(g!==null&&g>=60&&a!==null&&a<30)need("damage","G1/2 A1은 다른 손상 지표 필요","clinical","conditional");
if(v("acute")==="yes"||v("dial")==="yes"||(k!==null&&k>=6)){clinical="급성/특수 신장질환 평가";action="외래 자동 약제 시작 보류 · 고칼륨혈증/AKI 신속 평가";ct=at="warn";return {clinical,coverage,action,ct,bt,at,detail};}
if(g===null||a===null||v("chronic")!=="yes"){clinical="만성 여부 및 G/A 확인 필요";return {clinical,coverage,action,ct,bt,at,detail};}
const G=g>=90?"G1":g>=60?"G2":g>=45?"G3a":g>=30?"G3b":g>=15?"G4":"G5",A=a<30?"A1":a<=300?"A2":"A3";
if(g>=60&&a<30&&v("damage")!=="yes"){clinical="CKD 진단 근거 추가 확인";detail.push(G+" "+A+"만으로 CKD 확진 불가.");return {clinical,coverage,action,ct,bt,at,detail};}
clinical=G+" "+A+" · CKD 신장 보호 치료 평가";ct="ok";
for(const x of ["dm","hf","ras","sglt","k","sbp","risk","review"])need(x,"약제·급여/안전성 판정","safety","conditional");
if(d==="yes"){need("fine","현재 finerenone 복용 여부","clinical","conditional");}if(d==="yes"&&v("hf")!=="no")need("nyha","Finerenone 급여 제외조건","coverage","conditional");
if(a>=30)detail.push("ACEi/ARB: 알부민뇨 및 당뇨 여부에 따라 우선 고려. ACEi+ARB 병용 금지; 최대내약 용량, 시작/증량 2–4주 후 혈압·Cr·K.");
if(g>=20&&(d==="yes"||a>=200||v("hf")==="yes"))detail.push("KDIGO: SGLT2i 권고 (1A).");
else if(g>=20&&g<=45&&a<200)detail.push("KDIGO: SGLT2i 고려 (2B).");
else if(v("hf")==="yes")detail.push("HF 적응증은 HF 탭 및 제품별 시작 제한 확인.");
if(g<20&&v("sglt")&&v("sglt")!=="none")detail.push("기존 SGLT2i는 내약성·투석 시작 여부에 따라 지속 검토; 신규 시작과 다름.");
const r=(eligible,unknown=false)=>unknown?"확인 필요":eligible?"대상 수치/조건 충족":"해당 초치료 조건 미충족";
let empa="확인 필요",dapa="확인 필요",fine="확인 필요";
if(d==="no"&&ras){
 empa=r(ras==="yes"&&g>=20&&g<=90&&(g<45||a>=200||(p!==null&&p>=300)),ras==="yes"&&g>=45&&g<=90&&a<200&&p===null);
 dapa=r(ras==="yes"&&g>=25&&g<=75&&(a>=200||dip==="yes"),ras==="yes"&&g>=25&&g<=75&&a<200&&!dip);
}else if(d==="yes"){empa=dapa="DM 적응증 급여 별도";}
if(d==="no")fine="T2DM 조건 미충족";
if(d==="yes"&&ras&&(v("hf")==="no"||v("nyha")))fine=r(ras==="yes"&&(v("hf")==="no"||v("nyha")==="no")&&g>=25&&g<75&&(a>300||dip==="yes"),ras==="yes"&&(v("hf")==="no"||v("nyha")==="no")&&g>=25&&g<75&&a<=300&&!dip);
coverage="약제별 급여 조건 아래 확인";bt="no";
detail.push("Empagliflozin (2026-159): "+empa+" · 비당뇨 CKD, RAASi ≥4주, eGFR 20–90; ≥45에서 ACR ≥200 또는 PCR ≥300.");
detail.push("Dapagliflozin (2025-102): "+dapa+" · 비당뇨 CKD, RAASi ≥4주, eGFR 25–75, ACR ≥200 또는 dipstick ≥1+.");
detail.push("Finerenone (2024-20): "+fine+" · T2DM, 최대내약 RAASi ≥4주, eGFR 25–<75, ACR >300 또는 dipstick ≥1+, 지속 증상성 HF 제외; eGFR <15 시 중단.");
if(d==="yes"&&g>25&&a>30&&ras==="yes"&&k!==null&&k<=4.8)detail.push("KDIGO: finerenone 고려. 초기 10 mg QD (eGFR 25–<60), 20 mg QD (≥60) 참고; K/Cr 4주 후 확인, 고칼륨혈증·CYP3A4 상호작용 확인.");
if(g>=20)detail.push("Empagliflozin CKD 10 mg QD 참고; dapagliflozin 10 mg QD 신규 시작은 eGFR ≥25 허가 확인. 둘을 중복 사용하지 않음.");
if(k!==null&&s!==null&&v("review")==="yes"&&v("acute")==="no"&&v("dial")==="no"&&v("risk")==="no"&&k<5&&s>=90){action="약제별 허가·급여 확인 후 후보 검토";at="ok";}
else if((k!==null&&k>=5)||(s!==null&&s<90)||v("risk")==="yes"){action="금기/저혈압·칼륨·급성질환 평가 우선";at="warn";}
const steps=[],safeBase=v("acute")==="no"&&v("dial")==="no"&&v("risk")==="no"&&v("review")==="yes"&&s!==null&&s>=90,rasInd=a>300||a>=30&&d==="yes",sg=v("sglt"),fnow=v("fine");
if(rasInd||a>=30&&d==="no"){
 if(ras==="none")steps.push("1. ACEi 또는 ARB "+(rasInd?"시작 권고":"시작 고려")+" (둘 중 하나). "+(safeBase&&k!==null&&k<5?"예: losartan 25–50 mg QD부터 혈압에 따라 적정; 최대내약 용량 목표.":"BP/K/급성질환·금기 확인 후 시작; 현재는 용량 결정 보류."));
 else if(ras==="low")steps.push("1. 현재 ACEi/ARB 최대내약 용량까지 증량 고려. BP/K/Cr 확인 후 조정.");
 else if(ras==="yes"||ras==="recent")steps.push("1. 현재 ACEi/ARB 유지 (최대내약 용량).");
 else if(ras==="contra")steps.push("1. ACEi/ARB 불내약·금기: 신규 시작하지 말고 원인 교정/대안 평가.");
 else steps.push("1. 현재 ACEi/ARB 복용 상태 입력 필요.");
}
const strong=g>=20&&(d==="yes"||a>=200||v("hf")==="yes"),weak=g>=20&&g<=45&&a<200;
if(sg&&sg!=="none")steps.push("2. 현재 SGLT2i 유지 검토; 내약성/투석/급성질환에 따라 일시 중단. 두 SGLT2i 병용하지 않음.");
else if(sg==="none"&&(strong||weak))steps.push("2. SGLT2i "+(strong?"시작 권고 (1A)":"시작 고려 (2B)")+"; "+(safeBase?"Empagliflozin 10 mg QD"+(g>=25?" 또는 dapagliflozin 10 mg QD":" (dapagliflozin 신규 시작 기준 미달)")+" 중 하나.":"체액·급성질환·금기 확인 후 시작.")+" DM/CKD/HF 급여 경로 별개.");
else if(sg==="none")steps.push("2. 현재 입력의 CKD 신규 SGLT2i 권고 수치 미충족 또는 적응증 불명확.");
else steps.push("2. 현재 SGLT2i 복용 여부 입력 필요.");
if(d==="yes"){
 if(fnow==="10"||fnow==="20")steps.push("3. 현재 finerenone "+fnow+" mg/day: K와 eGFR에 따라 유지·감량·중단 결정. 새로 시작하지 않음.");
 else if(fnow==="none"&&g>25&&a>30&&ras==="yes"&&k!==null&&k<=4.8)steps.push("3. 잔여 알부민뇨: finerenone 추가 고려 (2A). "+(safeBase&&v("hf")!=="yes"?"시작 "+(g<60?10:20)+" mg QD, 4주 후 K/eGFR.":"혈압·금기 및 HF/MRA 병용 확인 후 용량 결정.")+" 임상 권고와 급여 조건은 다름.");
 else if(fnow==="none")steps.push("3. Finerenone 신규 시작 보류: "+[g<=25?"eGFR ≤25 (KDIGO 권고 경계)":"",a<=30?"uACR ≤30":"",ras!=="yes"?"최대내약 ACEi/ARB 4주 이상 여부":"",k===null?"K 미입력":k>4.8?"K >4.8 (보수적 시작 기준)":""] .filter(Boolean).join(" / ")+".");
}
steps.push("추적: ACEi/ARB 시작·증량 후 2–4주 BP/Cr/K, finerenone 시작·변경 후 4주 K/eGFR. Cr 30% 초과 상승 시 원인 평가. SGLT2i는 금식·수술·중증 급성질환 시 일시 중단.");
detail.unshift(...steps);clinical=G+" "+A+" · "+(steps.length>1?"신장 보호 단계별 계획":"신장 보호 평가");action=steps[0]||action;if(!safeBase||k===null){at="warn";action="안전성 미확인: 아래 단계별 계획 참고, 실제 신규 처방 보류";}else if(k>=5){at="warn";action="K 상승: RASi/MRA 신규·증량 보류, 기존 치료와 SGLT2i는 별개 검토";}else{at="ok";action="아래 순서로 현재 약제 유지·시작·추가 판단 (급여 별도)";}
detail.push("eGFR·ACR 최소 연 1회, G/A 위험도에 따라 더 자주; G4–5, 빠른 악화, 중증 단백뇨/혈뇨·전해질 이상은 신장내과 의뢰. 빈혈·산증·CKD-MBD 별도 평가.");
return {clinical,coverage,action,ct,bt,at,detail};
};
ClinicModule.register(id,function(){
 const page=document.getElementById(id+'Page'),form=document.getElementById(id+'Form'),q=k=>document.getElementById(id+'-'+k),out=k=>document.getElementById(id+k);
 const v=k=>q(k)?.value??'',n=k=>{const x=q(k);return x&&x.value!==''&&x.validity.valid&&Number.isFinite(x.valueAsNumber)?x.valueAsNumber:null;};
 const make=(tag,cls,t)=>{const e=document.createElement(tag);e.className=cls;e.textContent=t;return e;};
 const verdict=(suffix,label,value,style)=>{const e=out(suffix);e.className='verdict '+style;e.replaceChildren(make('span','label',label),make('strong','headline',value));};
 function render(){
  const missing=[];
  if(id==='copd'){for(const l of form.querySelectorAll('[data-path]'))l.hidden=l.dataset.path==='copd'?v('dx')!=='copd':!['asthma','both'].includes(v('dx'));}
  const result=evaluate(v,n,(k,why,scope,kind)=>{const e=q(k);if(e&&(e.type==='number'?n(k)===null:!v(k)))missing.push(k);});
  const bad=fields.filter(k=>!q(k).closest('label').hidden&&!q(k).validity.valid);
  if(bad.length){result.action='입력 오류 확인 · 처방 검토 보류';result.at='warn';if(result.bt==='ok'){result.coverage='입력 오류 확인 후 급여 평가';result.bt='no';}}
  if(missing.length&&result.at==='ok'){result.action='필수/조건부 입력 확인 후 처방 검토';result.at='no';}
  verdict('Coverage','건강보험 급여 (대상 조건)',result.coverage,result.bt);
  verdict('Clinical','임상 치료 권고',result.clinical,result.ct);
  verdict('Action','오늘의 치료 계획 / 안전성',result.action,result.at);
  out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!==''&&!q(k).closest('label').hidden).map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[만성콩팥병 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
