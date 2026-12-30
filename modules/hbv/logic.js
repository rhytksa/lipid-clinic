(function(){'use strict';const id="hbv",fields=["mode","age","sex","chronic","hbe","dnaStatus","dna","alt","ast","fib","liver","flare","hbs","hbc","risk","phase","endDate","transplantDate","startDate","drug","crcl","preg","review"];
const evaluate=function hbv(v,n,need){
let clinical="판정 대기",coverage="판정 대기",action="처방 검토 보류",ct="no",bt="no",at="no",detail=[];
need("mode","치료 목적 선택","clinical","required");const mode=v("mode"),dna=n("dna"),positive=v("dnaStatus")==="pos",l=v("liver"),cir=["comp","decomp","hcc","both"].includes(l),decomp=["decomp","both"].includes(l),ast=n("ast"),alt=n("alt"),enz=Math.max(ast??-1,alt??-1),h=v("hbe");
if(mode==="initial"){
need("liver","간경변/HCC 여부","clinical","required");if(dna===null&&!v("dnaStatus"))need("dna","HBV DNA 정량 입력 (불검출 0)","clinical","required");
if(positive&&!cir)need("dna","정량 기준 평가","clinical","required");
if(!cir&&positive&&dna!==null&&dna>=2000){need("hbe","HBeAg별 급여 역가","coverage","conditional");if(ast===null&&alt===null){need("alt","ALT 또는 AST 한 가지를 입력하면 급여 판정","coverage","conditional");}if(enz>=40&&enz<80)need("fib","A2/F2 증빙 평가","coverage","conditional");}
if(v("chronic")==="active"||v("chronic")==="chronic"){
 if(positive&&cir){clinical="항바이러스 치료 권고";ct="ok";}
 else if(positive&&dna!==null&&dna>=2000&&dna<=1e8){clinical="KASL 2026: 항바이러스 치료 권고";ct="ok";}
 else if(l==="none"&&positive&&dna!==null&&dna>1e8){const age=n("age"),sex=v("sex");if(age>30||v("fib")==="yes"||(alt!==null&&sex&&alt>(sex==="m"?34:30))){clinical="고역가 + 치료 위험기준 해당: 항바이러스 치료 권고";ct="ok";}else{clinical="고역가: 나이·ALT·섬유화로 치료 여부 결정";need("age","30세 초과 여부","clinical","conditional");need("sex","ALT 정상상한 남34/여30","clinical","conditional");need("alt","고역가 치료 기준","clinical","conditional");need("fib","유의 섬유화 판단","clinical","conditional");if(age!==null&&age<=30&&sex&&alt!==null&&alt<=(sex==="m"?34:30)&&v("fib")==="no"){clinical="현재 관찰: 고역가이나 추가 위험기준 없음";ct="ok";detail.push("ALT·HBV DNA 3–6개월 재검.");}}}
 else if(l==="none"&&(v("dnaStatus")==="neg"||positive&&dna!==null&&dna<2000)){clinical="저역가: 일률적인 초치료 대신 추적";ct="ok";detail.push("ALT·HBV DNA 3–6개월 재검, 섬유화 검사. ALT 상승 시 다른 원인 평가.");}
 else if(v("dnaStatus")){clinical="치료 판단에 간경변 여부 또는 DNA 정량 필요";ct="no";}
 if(["active","chronic"].includes(v("chronic"))&&positive&&cir){coverage="일반 초치료 대상 조건 충족";bt="ok";detail.push("간경변/HCC 동반, HBV DNA 검출 경로.");}
 else if(l==="none"&&positive&&dna!==null&&h){
 const threshold=h==="pos"?20000:2000;
 if(dna<threshold){coverage="일반 초치료 수치 조건 미충족";}
 else if(enz>=80||(enz>=40&&v("fib")==="yes")){coverage="일반 초치료 수치 조건 충족 · 활동성 질환 기록 필요";bt="ok";}
 else if(enz>=0&&(enz<40&&ast!==null&&alt!==null||(enz>=40&&enz<80&&v("fib")==="no")))coverage="일반 초치료 수치 조건 미충족";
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
if(mode&&(clinical.includes("권고")&&!clinical.includes("감시")||mode==="ongoing")){for(const x of ["crcl","preg","review","liver","flare"])need(x,({crcl:"신기능에 맞는 약제/용량 선정",preg:"임신 시 약제 선택 변경",review:"기존 내성·HIV 및 상호작용 배제",liver:"비대상성 여부에 따른 약제 선택",flare:"간부전 여부에 따른 긴급치료"})[x],"safety","conditional");
 const cr=n("crcl"),preg=v("preg"),existing=mode==="ongoing",drug=(existing?v("drug"):v("drug")||(preg==="yes"?"tdf":decomp?"etv":cr!==null&&cr<50?"taf":"etv"));
 let dose="",reason="";
 if(drug==="etv"){const base=decomp?1:0.5;dose=cr===null?"Entecavir "+base+" mg PO 하루 1회 공복 (CrCl ≥50일 때)":cr>=50?"Entecavir "+base+" mg PO 하루 1회 공복":cr>=30?"Entecavir "+base+" mg PO 48시간마다 공복":cr>=10?"Entecavir "+base+" mg PO 72시간마다 공복":"Entecavir "+base+" mg PO 7일마다 공복 (투석일은 투석 후)";}
 if(drug==="tdf")dose=cr===null?"TDF 300 mg PO 하루 1회 (CrCl ≥50일 때)":cr>=50?"TDF 300 mg PO 하루 1회":cr>=30?"TDF 300 mg PO 48시간마다":cr>=10?"TDF 300 mg PO 72–96시간마다":"TDF: CrCl <10 투석 종류 확인 필요";
 if(drug==="taf")dose=cr!==null&&cr<15?"TAF: CrCl <15, 혈액투석 여부 없이는 시작 불가":"TAF 25 mg PO 하루 1회 식사와 함께";
 if(existing){action="기존 항바이러스제 유지 · DNA 억제 확인";if(drug)detail.unshift("현재 약제: "+drug.toUpperCase()+". 기존 실제 용량 유지; 신규 용량으로 자동 변경하지 않음.");else need("drug","현재 복용 중인 약제","clinical","required");detail.push("HBV DNA 재상승 시 복약 누락 확인·재검·내성 검사. 내성/반응 불충분/임신/객관적 중증 부작용 교체는 고시 인정 경로.");}
 else if(dose){action="1차 후보: "+dose;detail.unshift("대체 후보: "+(drug==="etv"?"TAF 25 mg 하루 1회 식후 (CrCl ≥15, 간기능 고려), TDF 300 mg 하루 1회 (CrCl ≥50).":"Entecavir 0.5 mg 하루 1회 공복 (초치료, 대상성 및 CrCl ≥50일 때).")+" 서로 병용하지 않습니다.");
 if(mode==="proph")detail.unshift("항암 시작 전 또는 시작 시 투여. 치료 중 계속 유지; 아래 급여 종료일과 실제 중단 시점은 별개.");
 if(preg==="yes"&&drug!=="tdf")reason="임신·수유: TDF 우선 경로로 변경 필요";
 else if(preg==="yes")reason="임신·수유: 산과 병행 및 수직감염 예방 시점은 별도";
 else if(decomp&&drug==="taf")reason="비대상성에서 TAF 개별 허가·간기능 확인";
 else if(cr!==null&&cr<15)reason="중증 신장애: 투석/신기능 안정 여부 확인";
 else if(v("review")==="no")reason="내성·HIV/HDV 또는 상호작용 있음: 해당 요인에 맞춰 약제 변경";
 else if(cr===null||!preg||!l||!v("flare")||v("review")!=="yes")reason="아래 후보는 조건부: 미확인 안전 항목만 추가 입력";
 if(reason){action=(preg==="yes"&&drug!=="tdf"||v("review")==="no"||decomp&&drug==="taf"?"현재 시작 보류 · ":"조건부 ")+action;detail.unshift("처방 전: "+reason);at="no";}else at="ok";
 }
 if(v("flare")==="yes"||decomp){detail.unshift("간부전/비대상성: 항바이러스 치료 지연하지 말고 입원/이식 평가 병행.");at="warn";}
 detail.push("시작 후 ALT·HBV DNA 3개월, 신기능/인산은 약제 및 위험도에 따라 1–3개월; 안정 후 3–6개월.");
}
if(mode==="initial"&&clinical==="섬유화·ALT·위험인자 기반 개별 평가"){clinical="즉시 시작 여부: ALT·섬유화·간암 위험 추가 평가";detail.unshift("HBV DNA <2,000 또는 고역가 경로: ALT 추적 및 섬유화 평가를 통해 치료 적응증 확인.");}
if(/저역가:|현재 관찰:|정기 HBV 재활성화 감시/.test(clinical)){action="현재 항바이러스제 일률 시작하지 않음 · 아래 추적 일정";at="ok";}if(clinical.includes("적응증 없음")){action="예방 항바이러스제 시작하지 않음";at="ok";}if(v("flare")==="yes"){clinical="급성 악화/간부전: 즉시 평가·치료 지연 금지";if(action.includes("일률 시작하지 않음"))action="급성 악화: 즉시 HBV 및 간부전 평가";ct="warn";at="warn";}
detail.push("추적: ALT, HBV DNA, 신기능·인산(약제별), HBeAg/항-HBe 및 HBsAg. HCC 고위험군 초음파±AFP 6개월 간격. 치료 중단은 별도 기준.");
return {clinical,coverage,action,ct,bt,at,detail};
};
ClinicModule.register(id,function(){
 const page=document.getElementById(id+'Page'),form=document.getElementById(id+'Form'),q=k=>document.getElementById(id+'-'+k),out=k=>document.getElementById(id+k);
 const v=k=>{if(k==='chronic'&&q('mode').value==='initial')return 'chronic';if(k==='dnaStatus'&&q('mode').value==='initial'&&q('dna').value!==''&&q('dna').validity.valid)return Number(q('dna').value)>0?'pos':'neg';return q(k)?.value??'';},n=k=>{const x=q(k);return x&&x.value!==''&&x.validity.valid&&Number.isFinite(x.valueAsNumber)?x.valueAsNumber:null;};
 const make=(tag,cls,t)=>{const e=document.createElement(tag);e.className=cls;e.textContent=t;return e;};
 const verdict=(suffix,label,value,style)=>{const e=out(suffix);e.className='verdict '+style;e.replaceChildren(make('span','label',label),make('strong','headline',value));};
 function render(){
  const missing=[];
  for(const k of ["age","sex","hbe","chronic","dna","alt","ast","fib","hbs","hbc","risk","phase","endDate","transplantDate","startDate"]){const e=q(k);if(e)e.closest("label").hidden=(["age","sex","hbe","chronic","dna","alt","ast","fib"].includes(k)?v("mode")!=="initial":v("mode")!=="proph")||(["age","sex"].includes(k)&&!(n("dna")>1e8))||(k==="fib"&&!(n("dna")>1e8)&&!(Math.max(n("alt")??-1,n("ast")??-1)>=40&&Math.max(n("alt")??-1,n("ast")??-1)<80))||(k==="dna"&&v("dnaStatus")!=="pos")||(k==="endDate"&&v("phase")!=="ended")||(["transplantDate","startDate"].includes(k)&&!(v("risk")==="hsct"&&v("hbs")==="neg"&&v("dnaStatus")==="neg"&&v("hbc")==="pos"));}
  const result=evaluate(v,n,(k,why,scope,kind)=>{const e=q(k);if(e&&(e.type==='number'?n(k)===null:!v(k)))missing.push(k);});const treating=result.clinical.includes("권고")&&!result.clinical.includes("감시")||v("mode")==="ongoing";for(const k of ["drug","crcl","preg","review"])q(k).closest("label").hidden=!treating;for(const k of ["liver","flare"])q(k).closest("label").hidden=!(v("mode")==="initial"||treating);out("Safety").hidden=!treating; if(v("mode")==="ongoing")out("Safety").open=true;q("chronic").closest("label").hidden=true;q("dnaStatus").closest("label").hidden=!v("mode")||v("mode")==="ongoing"||v("mode")==="initial"&&n("dna")!==null;q("dna").closest("label").hidden=v("mode")!=="initial";
  const bad=fields.filter(k=>!q(k).closest("label").hidden&&(!q(k).validity.valid||(id==='htn'&&k==='dbp'&&n('dbp')!==null&&n('sbp')!==null&&n('dbp')>=n('sbp'))||(id==='hbv'&&k==='dna'&&v('dnaStatus')==='neg'&&n('dna')>0)));
  if(bad.length){result.action='입력 오류 확인 · 처방 검토 보류';result.at='warn';if(result.bt==='ok'){result.coverage='입력 오류 확인 후 급여 평가';result.bt='no';}}
  verdict('Coverage','건강보험 급여 (대상 조건)',result.coverage,result.bt);
  verdict('Clinical','임상 치료 권고',result.clinical,result.ct);
  verdict('Action','오늘의 치료 계획 / 안전성',result.action,result.at);
  const d=out('Safety');if(!d.hidden&&!d.open){const link=make('button','','처방 전 추가 입력 펼치기');link.type='button';link.addEventListener('click',()=>{d.open=true;d.scrollIntoView({block:'center'});});out('Action').append(link);}out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!==''&&!q(k).closest('label').hidden).map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[B형간염 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 out('Results').addEventListener('click',()=>{if(!out('Safety').hidden)out('Safety').open=true;},true);form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
