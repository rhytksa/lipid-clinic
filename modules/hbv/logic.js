(function(){'use strict';const id="hbv",fields=["mode","chronic","hbe","dnaStatus","dna","alt","ast","fib","liver","flare","hbs","hbc","risk","phase","endDate","transplantDate","startDate","drug","crcl","preg","review"];
const evaluate=function hbv(v,n,need){
let clinical="판정 대기",coverage="판정 대기",action="처방 검토 보류",ct="no",bt="no",at="no",detail=[];
need("mode","치료 목적 선택","clinical","required");const mode=v("mode"),dna=n("dna"),positive=v("dnaStatus")==="pos",l=v("liver"),cir=["comp","decomp","hcc","both"].includes(l),decomp=["decomp","both"].includes(l),ast=n("ast"),alt=n("alt"),enz=Math.max(ast??-1,alt??-1),h=v("hbe");
if(mode==="initial"){
for(const x of ["chronic","dnaStatus","liver","flare"])need(x,"초치료 평가","clinical","required");
if(positive&&!cir)need("dna","정량 기준 평가","clinical","required");
if(!cir&&positive){need("hbe","HBeAg별 급여 역가","coverage","conditional");if(ast===null&&alt===null){need("ast","AST/ALT 중 적어도 하나 필요","coverage","conditional");need("alt","AST/ALT 중 적어도 하나 필요","coverage","conditional");}if(enz>=40&&enz<80)need("fib","A2/F2 증빙 평가","coverage","conditional");}
if(v("chronic")==="active"||v("chronic")==="chronic"){
 if(positive&&cir){clinical="항바이러스 치료 권고";ct="ok";}
 else if(positive&&dna!==null&&dna>=2000&&dna<1e8){clinical="KASL 2026: 항바이러스 치료 권고";ct="ok";}
 else if(v("dnaStatus")){clinical="섬유화·ALT·위험인자 기반 개별 평가";ct="no";}
 if(v("chronic")==="active"&&positive&&cir){coverage="일반 초치료 대상 조건 충족";bt="ok";detail.push("간경변/HCC 동반, HBV DNA 검출 경로.");}
 else if(l==="none"&&positive&&dna!==null&&h){
 const threshold=h==="pos"?20000:2000;
 if(dna<threshold){coverage="일반 초치료 수치 조건 미충족";}
 else if(enz>=80||(enz>=40&&v("fib")==="yes")){coverage=v("chronic")==="active"?"일반 초치료 대상 조건 충족":"활동성 질환 증빙 확인 필요";bt=v("chronic")==="active"?"ok":"no";}
 else if(ast!==null&&alt!==null&&(enz<40||(enz<80&&v("fib")==="no")))coverage="일반 초치료 수치 조건 미충족";
 else coverage="AST/ALT 또는 인정 섬유화 증빙 확인 필요";
 }else if(v("dnaStatus")==="neg")coverage="일반 초치료 DNA 양성 경로 미충족";
 else coverage="추가 증빙 확인 필요";
 }
 if(positive&&dna===0){coverage="정량/검출 결과 확인 필요";bt="no";detail.push("검출인데 정량 0이면 정량한계 미만인지 확인하세요.");}
 if(v("dnaStatus")==="neg"&&dna!==null&&dna>0){coverage="DNA 입력 불일치";clinical="DNA 입력 재확인";bt="warn";ct="warn";}
}else if(mode==="ongoing"){clinical="기존 치료 지속·반응/내성 확인";coverage="기존 급여 근거·교체 기준 확인 필요";detail.push("치료 중 낮은 DNA/ALT만으로 초치료 기준을 재적용하거나 약제를 중단하지 않습니다.");}
else if(mode==="proph"){
 for(const x of ["hbs","dnaStatus","risk"])need(x,"재활성화 예방 경로 확인","coverage","required");
 const risk=v("risk"),hb=v("hbs")==="pos"||positive,anti=v("hbc")==="pos",resolved=v("hbs")==="neg"&&v("dnaStatus")==="neg"&&anti;
 if(v("hbs")==="neg"&&!positive)need("hbc","과거 HBV 감염 여부","clinical","required");
 const high=["ritux","bcell","hsct"].includes(risk),known=["ritux","bcell","hsct","anth","cyto","ici","tnf","steroid","short","low"].includes(risk),lo=["short","low"].includes(risk);
 const prophylaxis=hb&&known&&!lo||resolved&&high;
 const addMonths=(s,m)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;const d=new Date(s+"T00:00:00Z");if(!Number.isFinite(+d))return null;const day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+m);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));return d.toISOString().slice(0,10);};
 const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
 const phase=v("phase");
 if(prophylaxis){
 clinical="예방 항바이러스제 시작/유지 권고";ct="ok";
 let months=resolved&&risk==="hsct"?18:resolved&&risk==="ritux"?12:6;
 if(resolved&&risk==="bcell"){coverage="고위험 예방 권고 · 기타 B-cell 약제 고시 적용기간 별도 확인";months=null;}
 else if(hb&&risk==="hsct"){coverage="HBsAg/DNA 양성 이식: 고시 세부 경로 확인";months=null;}
 else {
 need("phase","항암 진행 상태에 따라 급여 종료일 계산","coverage","required");
 if(resolved&&risk==="hsct"){need("transplantDate","이식 후 18개월 상한","coverage","required");need("startDate","총 예방 투여 18개월 상한","coverage","required");const a=addMonths(v("transplantDate"),18),b=addMonths(v("startDate"),18);if(a&&b){const limit=a<b?a:b;coverage=today<=limit?"예방 급여 기간 조건 해당 · "+limit+"까지 (총 18개월 제한)":"고시 기간 초과 · "+limit+" 이후 약값 전액 부담 경로";bt=today<=limit?"ok":"no";}else coverage="이식일·예방약 시작일 필요";}
 else if(phase==="planned"||phase==="during"){coverage=phase==="planned"?"예방 대상 · 실제 면역억제 시작 시점 급여 확인":"요법 시행 중: 예방 급여 대상 조건 해당";bt=phase==="during"?"ok":"no";detail.push("고시: 요법 종료 후 "+months+"개월까지 인정. 종료일 입력 시 날짜 계산.");}
 else if(phase==="ended"){need("endDate","마지막 요법 날짜로 종료일 산출","coverage","required");const dt=v("endDate"),limit=addMonths(dt,months);if(!limit||dt>today){coverage="실제 종료일 입력 필요 (미래 날짜 불가)";}else{coverage=today<=limit?"예방 급여 기간 조건 해당 · "+limit+"까지":"고시 기간 초과 · "+limit+" 이후 약값 전액 부담 경로";bt=today<=limit?"ok":"no";}}
 else coverage="요법 진행 상태 입력 필요";
 }
 detail.push("임상: 항암 전 또는 시작 시 항바이러스 시작, 치료 중 유지. 급여 종료일을 자동 중단일로 사용하지 않음. B-cell 고갈/이식은 지연 재활성화 위험으로 장기 예방 및 추적.");
 }else if(hb&&lo){clinical="저위험: 예방약 또는 면밀 감시 결정";coverage="저위험 면역억제 예방약은 약값 전액 부담 경로";detail.push("만성 HBV 자체 치료 적응증이 있다면 초치료 경로로 평가.");}
 else if(resolved&&known){clinical="정기 HBV 재활성화 감시 · 예방약 일률 시작하지 않음";ct="ok";coverage="일반 예방 급여 고위험 경로 미해당";detail.push("ALT, HBsAg, HBV DNA 1–3개월 간격 감시; 검출/재활성화 시 즉시 항바이러스 치료 평가. 감시 불가능하면 예방 전략 별도 고려.");}
 else if(v("hbs")==="neg"&&v("hbc")==="neg"&&v("dnaStatus")==="neg"){clinical="HBV 재활성화 예방약 적응증 없음";ct="ok";coverage="예방약 대상 아님";detail.push("anti-HBs 확인 및 비면역이면 B형간염 백신 고려.");}
 else{clinical="HBV 검사 또는 실제 면역억제 요법 추가 입력 필요";coverage="예방 대상/기간 판단 대기";}
 if(known&&(hb||resolved))detail.push("KASL 2026 위험도: "+(high?"고위험":hb?(lo?"저위험":["anth","tnf","steroid"].includes(risk)?"고위험":"중등도"):["ici","tnf","short","low"].includes(risk)?"저위험":risk==="cyto"?"일반 세포독성 · 구성약제별 재평가":"중등도")+". 병용 요법은 구성약제별 위험 확인.");
}
if(mode&&(clinical.includes("권고")||mode==="ongoing")){for(const x of ["crcl","preg","review","liver","flare"])need(x,"처방 안전성 확인","safety","conditional");
 const cr=n("crcl"),treat=clinical.includes("권고")&&(!clinical.includes("감시")),drug=v("drug")||(treat&&cr!==null?(mode==="proph"?"etv":cr>=50?"etv":decomp?"etv":"taf"):"");
 if(treat&&!v("drug"))detail.unshift("약제 선택: "+(mode==="proph"?"Entecavir 또는 TDF 우선 (높은 내성장벽).":"Entecavir / TDF / TAF 중 신장·골 위험, 간기능, 내성 및 임신 고려.")+" 현재 입력에 따른 참고 후보 "+(drug?drug.toUpperCase():"신기능 입력 후 제시")+".");
 if(drug==="etv")detail.push("ETV: 초치료 일반 성인 0.5 mg QD 공복. CrCl <50, 내성·비대상성은 별도 용량 검토.");
 if(drug==="tdf")detail.push("TDF: 정상 신기능 성인 300 mg QD; CrCl <50 간격 조정, 신장/골 위험 평가.");
 if(drug==="taf")detail.push("TAF: 일반 성인 25 mg QD 식사와 함께; CrCl <15 및 투석 여부·비대상성 간질환은 허가 확인.");
 if(v("flare")==="yes"||decomp){action="간부전/비대상성: 항바이러스 치료 지연 금지 (적응증 해당 시), 입원/이식 평가 병행";at="warn";}
 else if(v("preg")==="yes"){action="임신·수유 전용 약제/수직감염 예방 경로 확인";}
 else if(drug&&cr!==null&&v("preg")==="no"&&v("review")==="yes"&&l&&v("flare")==="no"&&ct==="ok"&&!(drug==="taf"?cr<15:cr<50)){action=drug.toUpperCase()+" 표준 용법 후보 · 아래 급여 및 투약 계획 확인";at="ok";}
 else if(drug&&cr!==null&&(drug==="taf"?cr<15:cr<50)){action="신기능별 용량·투석 조건 확인";at="warn";}
}
if(mode==="initial"&&clinical==="섬유화·ALT·위험인자 기반 개별 평가"){clinical="즉시 시작 여부: ALT·섬유화·간암 위험 추가 평가";detail.unshift("HBV DNA <2,000 또는 고역가 경로: ALT 추적 및 섬유화 평가를 통해 치료 적응증 확인.");}
if(v("flare")==="yes"){clinical="급성 악화/간부전: 신속한 치료 평가";ct="warn";}
detail.push("추적: ALT, HBV DNA, 신기능·인산(약제별), HBeAg/항-HBe 및 HBsAg. HCC 고위험군 초음파±AFP 6개월 간격. 치료 중단은 별도 기준.");
return {clinical,coverage,action,ct,bt,at,detail};
};
ClinicModule.register(id,function(){
 const page=document.getElementById(id+'Page'),form=document.getElementById(id+'Form'),q=k=>document.getElementById(id+'-'+k),out=k=>document.getElementById(id+k);
 const v=k=>q(k)?.value??'',n=k=>{const x=q(k);return x&&x.value!==''&&x.validity.valid&&Number.isFinite(x.valueAsNumber)?x.valueAsNumber:null;};
 const make=(tag,cls,t)=>{const e=document.createElement(tag);e.className=cls;e.textContent=t;return e;};
 const verdict=(suffix,label,value,style)=>{const e=out(suffix);e.className='verdict '+style;e.replaceChildren(make('span','label',label),make('strong','headline',value));};
 function render(){
  const missing=[];
  for(const k of ["hbe","chronic","dna","alt","ast","fib","hbs","hbc","risk","phase","endDate","transplantDate","startDate"]){const e=q(k);if(e)e.closest("label").hidden=(["hbe","chronic","dna","alt","ast","fib"].includes(k)?v("mode")!=="initial":v("mode")!=="proph")||(k==="endDate"&&v("phase")!=="ended")||(["transplantDate","startDate"].includes(k)&&v("risk")!=="hsct");}
  const result=evaluate(v,n,(k,why,scope,kind)=>{const e=q(k);if(e&&(e.type==='number'?n(k)===null:!v(k)))missing.push(k);});
  const bad=fields.filter(k=>!q(k).closest("label").hidden&&(!q(k).validity.valid||(id==='htn'&&k==='dbp'&&n('dbp')!==null&&n('sbp')!==null&&n('dbp')>=n('sbp'))||(id==='hbv'&&k==='dna'&&v('dnaStatus')==='neg'&&n('dna')>0)));
  if(bad.length){result.action='입력 오류 확인 · 처방 검토 보류';result.at='warn';if(result.bt==='ok'){result.coverage='입력 오류 확인 후 급여 평가';result.bt='no';}}
  verdict('Coverage','건강보험 급여 (대상 조건)',result.coverage,result.bt);
  verdict('Clinical','임상 치료 권고',result.clinical,result.ct);
  verdict('Action','오늘의 치료 계획 / 안전성',result.action,result.at);
  out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!==''&&!q(k).closest('label').hidden).map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[B형간염 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
