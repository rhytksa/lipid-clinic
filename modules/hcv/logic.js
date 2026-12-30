(function(){'use strict';const id="hcv",fields=["rna","chronic","geno","liver","prior","rbv","egfr","preg","hbv","interact","ddi","special"];
const evaluate=function hcv(v,n,need){
let clinical="RNA 결과 입력",coverage="판정 대기",action="RNA 결과를 선택하세요",ct="no",bt="no",at="no",detail=[];
const l=v("liver"),p=v("prior"),g=v("geno"),rna=v("rna"),standard=["none","ifn"].includes(p),safe=["none","comp"].includes(l),advanced=["past","decomp"].includes(l);
const req=(k,why,scope="clinical",kind="required")=>need(k,why,scope,kind);
const ep="엡클루사 400/100 mg 1정 PO 하루 1회 (식사 무관)",ma="마비렛 100/40 mg 3정 PO 하루 1회 식사와 함께",vo="보세비 400/100/100 mg 1정 PO 하루 1회 식사와 함께";
req("rna","활동성 감염 확인");
if(rna==="neg"){clinical="활동성 C형간염 근거 없음";coverage="DAA 급여 대상 아님";action="DAA 시작하지 않음";ct="ok";at="ok";detail.push("최근 노출 또는 급성 감염 의심 시 RNA 반복 검사.");return {clinical,coverage,action,ct,bt,at,detail};}
if(rna!=="pos")return {clinical,coverage,action,ct,bt,at,detail};
clinical="활동성 HCV: 항바이러스 치료 권고";ct="ok";
req("liver","Child B/C 또는 과거 비대상성이면 PI 사용 금지");req("prior","초치료/재치료 요법 결정");
const chronic=v("chronic")==="yes",geno=!!g,known=l&&p;
if(!known){action="간경변 상태와 이전 치료만 먼저 입력하세요";coverage="간경변·치료 이력 입력 대기";}
else if(standard&&safe){
 action=(p==="none"&&l==="comp"&&g==="3"?ma+" × 8주":ep+" × 12주");
 coverage=chronic&&geno?"엡클루사 12주 급여 조건 충족 (2026-117호)":"엡클루사: "+(!chronic?"만성 여부":"유전자형")+" 기록 필요";bt=chronic&&geno?"ok":"no";
 if(p==="none"){if(l==="comp"&&g==="3"){coverage="마비렛 8주: 2025 급여표 부합, 2026 성인 첨부표 미확인";bt="no";detail.push("엡클루사 12주 급여 대상 수치/이력 경로는 별도이나 GT3 대상성에서 Y93H 평가 필요.");}detail.push("마비렛 요법: "+ma+" × 8주 (KASL 2025). 2025 급여집에서 GT1–6 초치료/대상성까지 8주 인정; 2026-117 성인 첨부표 미확인으로 최신 급여만 확정 보류.");if(l==="comp"&&g==="3")detail.push("GT3 대상성: 마비렛 우선 후보. 엡클루사 단독 선택 시 NS5A Y93H 등 내성 평가.");if(l==="comp"&&!g)detail.push("대상성 간경변에서 GT3 여부를 모르므로 엡클루사 단독 전에 유전자형/필요시 Y93H 평가 또는 마비렛 고려.");}
 else detail.push("IFN 계열 실패: 엡클루사 12주 우선. 마비렛 기간은 GT/간경변에 따라 다름.");
}
else if(standard&&advanced){
 action=ep+" + RBV × 12주 (RBV 가능 시)";
 if(v("rbv")==="no")action=ep+" × 24주 (RBV 불가 시)";
 req("rbv","빈혈·신기능·임신 등 RBV 가능 여부","safety","conditional");
 coverage=l==="decomp"&&v("rbv")==="yes"&&chronic&&geno?"엡클루사 + RBV 12주 급여 조건 충족":"비대상성: 엡클루사 + RBV 12주 고시 경로; 단독 24주/과거 비대상성은 별도 조건 확인";bt=l==="decomp"&&v("rbv")==="yes"&&chronic&&geno?"ok":"no";
 detail.push("마비렛·보세비 등 PI 포함 약제 사용 금지/회피. RBV 용량은 체중·Hb·CrCl·임신 위험에 따라 정하며 Child C는 저용량 시작. 간이식 평가 병행.");
}
else if(safe&&["ns5a","sof","gle","other","vox"].includes(p)){
 if(p==="vox"||p==="other"){action="다회 실패/약제 불명: 정확한 실패 요법 확인 후 구제치료";detail.push("보세비 실패 시 SOF + GLE/PIB + RBV 16주 등 구제요법 전문 평가. 이전 성분·횟수·내성 확인 없이 반복 처방 금지.");coverage="다회 실패/약제 불명: 자동 급여 확정 불가";}
 else{action=vo+" × 12주"+(l==="comp"&&(g==="3"||p==="gle")?" + RBV 고려":"");const eligible=geno&&(p==="ns5a"||p==="gle"||p==="sof"&&["1a","3"].includes(g));coverage=chronic&&eligible?"보세비 12주: 2022-250호 급여 표 조건 충족":"보세비 급여: "+(!chronic?"만성 여부 기록 필요":!geno?"유전자형 필요":"이전 SOF 단독 계열 실패는 GT1a/3만 인정 경로");bt=chronic&&eligible?"ok":"no";if(l==="comp"&&(g==="3"||p==="gle"||!g)){detail.push("간경변 + GT3/마비렛 실패/GT 미확인: RBV 추가 필요성 결정 후 처방.");req("rbv","구제요법 RBV 적합성","safety","conditional");}detail.push("보세비 급여 표는 2022-250호, 2025 급여집에 수록; 이후 개정 여부는 미확인.");}
}
else if(advanced){action=ep+" + RBV × 24주 (DAA 실패 구제 후보)";coverage="DAA 실패 + 비대상성: 표준 초치료 급여 기준 외";req("rbv","RBV 적합성 확인","safety","conditional");detail.push("PI 금지/회피. RBV 불가 시 표준 대안 확립 부족; 간이식·구제요법 평가.");}
if(known){
 if(!g)req("geno","급여 표 유전자형 (임상 초치료 후보는 표시)","coverage","conditional");
 const checks={egfr:"신기능 및 RBV 안전성",preg:"임신/수유 및 RBV 금기",hbv:"HBV 재활성화 예방/감시",ddi:"DAA 병용약 상호작용",special:"HCC/이식/HIV 특수상황"};
 for(const [k,w] of Object.entries(checks))req(k,w,"safety","conditional");
 let issue=[];
 if(v("preg")==="yes")issue.push("임신·수유: DAA 시작 개별 판단, RBV 금기");
 if(v("hbv")!=="yes")issue.push("HBsAg/anti-HBc 검사 및 양성 시 예방·감시 계획");
 if(v("ddi")!=="yes")issue.push("병용약 상호작용 점검");
 if(v("special")==="yes")issue.push("HCC·이식·HIV 동반에 따른 요법/시점 조정");
 if(n("egfr")===null)issue.push("신기능 입력");
 if(!v("preg"))issue.push("임신/수유 여부");
 if(!v("special"))issue.push("HCC·이식·HIV 여부");
 if(advanced&&v("rbv")!=="yes"&&(!standard||!v("rbv")))issue.push("RBV 적합성 결정");
 const inter=v("interact");
 if(inter==="acid"){issue.push("PPI/P-CAB: velpatasvir 흡수 저하, 종류별 병용 조건 확인");if(p==="none"&&safe)detail.unshift("위산 억제제가 꼭 필요하면 마비렛 "+ "3정 하루 1회 식사와 함께 8주도 후보 (병용약 확인 후).");}
 if(inter==="amio")issue.push("Amiodarone + SOF 심각한 서맥 위험: SOF 요법 자동 시작 금지");
 if(inter==="inducer")issue.push("Rifampicin/carbamazepine 등 강유도제: DAA 효과 저하, 대체약 필요");
 if(inter==="statin"||inter==="other")issue.push("Statin 등 구체 약제 상호작용 및 용량 조정");
 if(l==="comp"&&g==="3"&&p==="ifn")issue.push("GT3 대상성 재치료: NS5A 내성 및 RBV 필요성");
 if(l==="comp"&&!g)issue.push("GT3 여부에 따른 요법 선택");
 if(advanced)issue.push("비대상성/과거 비대상성: PI 사용 금지/회피 및 간기능·이식 평가");
 if(issue.length){action=(["amio","inducer"].includes(inter)||v("preg")==="yes"?"현재 시작 보류 · 후보 요법: ":"조건부 후보: ")+action;detail.unshift("처방 전 남은 항목: "+issue.join(" / "));at=["amio","inducer"].includes(inter)||v("preg")==="yes"||advanced?"warn":"no";}else if(safe&&standard)at="ok";
 detail.push("치료 전 CBC·INR·간기능·신기능·HBV/HIV 검사. 치료 중 순응도 확인, RBV 사용 시 Hb 조기 추적. 치료 종료 12주 이후 HCV RNA(SVR12). 간경변은 완치 후에도 6개월 간격 간암 감시.");
}
return {clinical,coverage,action,ct,bt,at,detail};
};
ClinicModule.register(id,function(){
 const page=document.getElementById(id+'Page'),form=document.getElementById(id+'Form'),q=k=>document.getElementById(id+'-'+k),out=k=>document.getElementById(id+k);
 const v=k=>{const raw=q('rna').value;if(k==='rna'&&raw==='acute')return 'pos';if(k==='chronic')return raw==='pos'?'yes':raw==='acute'?'no':'';return q(k)?.value??'';},n=k=>{const x=q(k);return x&&x.value!==''&&x.validity.valid&&Number.isFinite(x.valueAsNumber)?x.valueAsNumber:null;};
 const make=(tag,cls,t)=>{const e=document.createElement(tag);e.className=cls;e.textContent=t;return e;};
 const verdict=(suffix,label,value,style)=>{const e=out(suffix);e.className='verdict '+style;e.replaceChildren(make('span','label',label),make('strong','headline',value));};
 function render(){
  const missing=[];for(const k of fields){const e=q(k);e.closest("label").hidden=k==="chronic"||k!=="rna"&&(v("rna")!=="pos"||(["egfr","preg","hbv","interact","ddi","special"].includes(k)&&!(v("liver")&&v("prior")))||(k==="rbv"&&!["decomp","past"].includes(v("liver"))&&!(v("liver")==="comp"&&["ns5a","sof","gle"].includes(v("prior")))));}
  out("Safety").hidden=!(v("rna")==="pos"&&v("liver")&&v("prior"));const result=evaluate(v,n,(k,why,scope,kind)=>{const e=q(k);if(e&&(e.type==='number'?n(k)===null:!v(k)))missing.push(k);});
  const bad=fields.filter(k=>!q(k).closest("label").hidden&&!q(k).validity.valid||(id==='htn'&&k==='dbp'&&n('dbp')!==null&&n('sbp')!==null&&n('dbp')>=n('sbp'))||(id==='hbv'&&k==='dna'&&v('dnaStatus')==='neg'&&n('dna')>0));
  if(bad.length){result.action='입력 오류 확인 · 처방 검토 보류';result.at='warn';if(result.bt==='ok'){result.coverage='입력 오류 확인 후 급여 평가';result.bt='no';}}
  verdict('Coverage','건강보험 급여 (대상 조건)',result.coverage,result.bt);
  verdict('Clinical','임상 치료 권고',result.clinical,result.ct);
  verdict('Action','오늘의 치료 계획 / 안전성',result.action,result.at);
  const d=out('Safety');if(!d.hidden&&!d.open){const link=make('button','','처방 전 추가 입력 펼치기');link.type='button';link.addEventListener('click',()=>{d.open=true;d.scrollIntoView({block:'center'});});out('Action').append(link);}out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!==''&&!q(k).closest('label').hidden).map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[C형간염 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 out('Results').addEventListener('click',()=>{if(!out('Safety').hidden)out('Safety').open=true;},true);form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
