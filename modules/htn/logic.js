(function(){'use strict';const id="htn",fields=["site","sbp","dbp","confirmed","acute","special","risk","med","albumin","egfr","k","na","review","lowdose"];
const evaluate=function htn(v,n,need){
let clinical="판정 대기",coverage="혈압·치료 이력 입력 필요",action="처방 계획 대기",detail=[],ct="neutral",at="no",bt="no",rx=[],why="",follow="";
const done=()=>({clinical,coverage,action,ct,bt,at,detail,rx,why,follow});
for(const x of ["site","sbp","dbp","confirmed","acute","special","risk","med"])need(x,"진단 및 치료 방향 확인","clinical","required");
const s=n("sbp"),d=n("dbp"),g=n("egfr"),k=n("k"),na=n("na"),site=v("site"),med=v("med"),albumin=v("albumin"),atRisk=v("risk")==="high"||albumin==="yes";
if(s!==null&&d!==null&&d>=s){clinical="입력 오류: DBP ≥ SBP";ct="warn";return done();}
if(v("acute")==="yes"||(s!==null&&s>=180)||(d!==null&&d>=120)){clinical="중증 혈압 / 응급 평가 우선";ct=at="warn";action="재측정·급성 표적장기손상 평가 · 자동 외래 증량 금지";detail.push("흉통·호흡곤란·신경학적 이상 등 장기손상 의심 시 즉시 응급 평가. 무증상이어도 신속한 평가 필요.");return done();}
if(v("special")==="yes"){clinical="개별 경로 평가";action="임신·급성질환·증상성 기립저혈압·급성 심혈관질환은 별도 관리";at="warn";return done();}
if(s===null||d===null||!site)return done();
const lim={clinic:[140,90],home:[135,85],abpm:[130,80]}[site], high=s>=lim[0]||d>=lim[1], severe=site==="clinic"&&(s>=160||d>=100);
const stage=site==="clinic"?(severe?"2기":high?"1기":s>=130||d>=80?"고혈압 전단계":s>=120?"주의혈압":"정상 범위"):(high?"측정 환경별 고혈압 기준 이상":"측정 환경별 기준 미만");
detail.push("혈압 분류: "+stage+" · "+s+"/"+d+" mmHg.");
if(v("confirmed")!=="yes"){clinical="진단 확인 · 반복 측정 또는 가정/활동혈압";action="치료 전 진단 확인 (중증 상승은 지연하지 말 것)";return done();}
if(!med||!v("risk"))return done();
const target=atRisk?[130,80]:[140,90], uncontrolled=site==="clinic"?s>=target[0]||d>=target[1]:high;
detail.push("진료실 목표: "+target.join("/")+" mmHg 미만 (고령·쇠약·기립 증상·동반질환에 따라 개별화).");
const bp140=s>=140||d>=90, dual=s>=160||d>=100;
if(atRisk){coverage="동반질환 경로 · 일반 고혈압 제한 고시 적용 대상 아님";bt="no";detail.push("고시 2023-23호는 합병증·동반질환 없는 환자에 적용. DM/CKD/CVD 등 동반은 해당 적응증·제품 허가에 따라 판단하며 140/90·160/100 숫자로 급여를 일률 배제하지 않음. 각 추천 제품의 급여 등재는 아래에 표시.");}
else if(site!=="clinic"){coverage="진료실 혈압으로 일반 고시 대상 판단 보완";detail.push("가정/24시간 혈압은 진단 기준으로 활용. 일반 고시 수치(140/90 및 160/100)를 임의 환산해 보험 판정하지 않음.");}
else if(med==="none"){coverage=dual?"초기 2제 급여 기준 충족":bp140?"초기 단독 급여 기준 충족":"초기 일반 급여 수치 미충족";bt=bp140?"ok":"no";}
else if(med==="rcd"){coverage="4성분군 추가는 소견 기재 후 사례별 심사";bt="no";}
else if(med==="other"){coverage="현재 성분군 확인 후 추가 급여 판정";}
else{coverage=bp140?"다른 기전 1종 추가 급여 기준 충족":"추가 약제 일반 급여 수치 미충족 · 기존 유지 별도";bt=bp140?"ok":"no";}
detail.push("고시 2023-23호(2023.02.01): 합병증 없는 환자 초기 SBP ≥140 또는 DBP ≥90 단독, ≥160 또는 ≥100 초기 2제, 치료 중 ≥140 또는 ≥90 다른 기전 1종 추가. 동일 성분군 중복 금지; 4성분군 이상 사례별 인정.");
if(!uncontrolled){clinical=med==="none"?"생활요법·혈압 추적":"현재 치료 유지 검토";action=med==="none"?"신규 혈압약 일률 시작하지 않음":"현재 용량 유지 후보 (기립 증상 확인)";ct=at="ok";follow="가정혈압 기록, 안정 시 3–6개월 추적.";return done();}
if(med==="none"&&!high){clinical="고위험 혈압 목표 초과 · 질환별 적응증 평가";action="고혈압 신규 확진 기준 미만 · 동반질환에 맞춘 개별 치료";follow="가정혈압 및 위험인자 확인.";return done();}
clinical=med==="none"?"약물치료와 생활요법 권고":"목표 미달 · 치료 조정 검토";ct="ok";
if(med==="none"&&!severe&&!atRisk){clinical="생활요법 우선 · 지속 상승 시 약물치료";ct="no";}
need("review","처방 전 기존 약제·금기·상호작용·순응도 및 기립 증상","safety","conditional");
if(v("acute")!=="no"||v("special")!=="no"||v("review")!=="yes"){action="안전성 확인 후 후보 적용";why="응급/특수 상태 및 금기·기존 처방·순응도를 확인하면 개별 약제 계획을 표시합니다.";return done();}
if((k!==null&&(k>=6||k<3))||(na!==null&&(na<130||na>150))){action="중요 전해질 이상 · 원인 평가 및 교정 우선";at="warn";return done();}
const arbOK=g!==null&&g>=30&&k!==null&&k>=3&&k<5;
const thiazOK=g!==null&&g>=45&&k!==null&&k>3.5&&k<5&&na!==null&&na>=135&&na<=145;
const C="Amlodipine (노바스크) 5 mg · 1회 1정 · PO QD (매일 같은 시간, 식사 무관)";
const R="Valsartan (디오반) 80 mg · 1회 1정 · PO QD (매일 같은 시간)";
const D="Hydrochlorothiazide (다이크로짇) 25 mg · 1회 1정 · PO QAM";
const low=v("lowdose")==="yes";
const cc=low?"Amlodipine (노바스크) 2.5 mg · 1회 1정 · PO QD":C;
const add=(x)=>rx.push(x);
const reqARB=()=>{need("egfr","ARB 시작 안전성: 신기능","safety","conditional");need("k","ARB 시작 안전성: 칼륨","safety","conditional");};
const reqD=()=>{for(const x of ["egfr","k","na"])need(x,"이뇨제 추가 안전성","safety","conditional");};
action="오늘의 처방 후보";at="ok";
if(med==="none"){
 if(severe&&!low&&arbOK){add(R);add(cc);why="초기 2제: 2기 고혈압. 서로 다른 기전 ARB + DHP CCB. 알부민뇨 검사 결과와 무관하게 시작 가능.";}
 else if(severe&&!low&&!arbOK){add(cc);why="초기 2제 적응이지만 ARB 안전성 값이 부족하거나 부적합하므로 CCB 먼저 시작. "+(k!==null&&k>=5?"고칼륨혈증 평가 후":"Cr/eGFR·K 확인 후")+" 두 번째 약제로 "+R+" 추가 검토. 알부민뇨 결과는 기다리지 않음.";}
 else if(albumin==="yes"&&arbOK&&!low){add(R);why="알부민뇨 동반: ARB 우선. ACEi와 중복하지 않음.";}
 else{add(cc);why=low?"고령·쇠약/저혈압 위험: 저용량 단독으로 시작 후 조기 평가.":albumin==="yes"?"ARB 안전성 확인 전 CCB로 혈압 조절. 신장 보호 약제는 신기능·K 확인 후 재평가.":"기본 단독 후보. 알부민뇨 미검사여도 CCB 시작 가능.";}
 if(!severe&&!atRisk){action="생활요법 우선 · 약물 시작 시 아래 후보";at="no";}
 if(severe&&rx.length===1&&low)why+=" 초기 2제 급여 수치를 충족할 수 있어도 저혈압 위험 때문에 단독부터 적정.";
}else if(med==="r"||med==="rd"){add(cc);why="기존 ACEi/ARB"+(med==="rd"?" + 이뇨제":"")+" 유지, CCB 미사용 확인 후 추가. 기존 RAASi를 중복 추가하지 않음.";}
else if(med==="c"||med==="cd"){if(arbOK&&!low){add(R);why="기존 CCB"+(med==="cd"?" + 이뇨제":"")+" 유지, ARB 추가. ACEi/ARB 중복 금지.";}else{reqARB();action="ARB 추가 전 신기능·K 및 내약성 평가";at="no";why="기존 CCB의 현재 용량이 낮다면 증량 가능 여부를 먼저 평가. 고칼륨/AKI/쇠약 시 자동 추가하지 않음.";}}
else if(med==="d"){if(albumin==="yes"&&arbOK&&!low){add(R);why="기존 이뇨제 유지, 알부민뇨로 ARB 추가 우선.";}else{add(cc);why="기존 이뇨제 유지, CCB 추가." ;}}
else if(med==="rc"){if(thiazOK&&!low){add(D);why="기존 ACEi/ARB + CCB 유지 후 다른 기전 이뇨제 추가. 저Na·저K·통풍 및 탈수 여부 검토.";}else{reqD();action="3제 추가 전 전해질·신기능 확인";at="no";why="기존 약제 증량 가능 여부 검토. K가 3.5 이하이거나 Na <135, eGFR <45이면 자동 이뇨제 추가하지 않음." ;}}
else if(med==="rcd"){action="저항성 고혈압 경로";at="warn";why="최대 내약 용량, 순응도, 가정혈압, 이차성 원인 확인. 4제는 소견 기재 및 사례별 급여 인정. MRA는 K 및 신기능과 적응증 검토 후 결정.";}
else{action="현재 성분 확인 필요";at="no";why="복합제 성분 중복을 피하기 위해 계열 확인 후 조정.";}
if(albumin==="")detail.push("알부민뇨 미검사: UACR를 추후 검사해 CKD 및 ARB 우선 여부 평가. 혈압약 시작 자체를 지연하지 않음.");
if(albumin==="yes")detail.push("알부민뇨: CKD 위험 평가·정량 UACR, RAASi 적합성 확인. ACEi+ARB 병용 금지.");
if(d===110||d>110||severe)follow="가정혈압 아침·저녁 기록, 1주 이내 혈압 및 증상 재평가. ";
else follow="가정혈압 아침·저녁 기록, 2–4주 내 혈압 및 내약성 재평가. ";
if(rx.some(t=>t.includes("Valsartan")||t.includes("Hydrochlorothiazide")))follow+="시작·증량 1–2주 후 Cr/eGFR·K"+(rx.some(t=>t.includes("Hydrochlorothiazide"))?"·Na":"")+" 재검. ";
if(rx.some(t=>t.includes("Amlodipine")))follow+="부종·어지럼 확인. ";
if(severe&&!arbOK&&med==="none")follow+="가능한 빨리 Cr/eGFR·K 검사 후 병합 판단. ";
follow+="흉통·신경학적 이상·급성 호흡곤란이면 즉시 응급 평가.";
detail.push("약가 등재(대표 제품): 디오반 80 mg 653600210, 노바스크 5 mg 073400360 (2026.01.01), 다이크로짇 25 mg 642100160 (2017.02.01). 약제별 고혈압 허가 확인; 실제 청구는 해당 제품 및 환자 적응증에 따름.");
return done();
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
  if(bad.length){result.rx=[];result.why='';result.follow='';result.action='입력 오류 확인 · 처방 검토 보류';result.at='warn';if(result.bt==='ok'){result.coverage='입력 오류 확인 후 급여 평가';result.bt='no';}}
  verdict('Coverage','건강보험 급여 (대상 조건)',result.coverage,result.bt);
  verdict('Clinical','임상 치료 권고',result.clinical,result.ct);
  verdict('Action','오늘의 치료 계획 / 안전성',result.action,result.at);
  out('Rx').className='verdict '+result.at;out('Rx').replaceChildren(make('h3','',result.rx.length?'오늘의 처방 후보':'오늘의 치료 계획'),...(result.rx.length?result.rx.map(t=>make('strong','headline',t)):[make('strong','headline',result.action)]),make('p','',result.why),...(result.follow?[make('p','', '추적: '+result.follow)]:[]));
  out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!=='').map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[고혈압 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.rx.map(x=>'처방 후보: '+x),...(result.why?[result.why]:[]),...(result.follow?['추적: '+result.follow]:[]),...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
