(function(){'use strict';const id="hbv",fields=["mode","chronic","hbe","dnaStatus","dna","alt","ast","fib","liver","flare","hbs","hbc","risk","period","drug","crcl","preg","review"];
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
 for(const x of ["hbs","hbc","dnaStatus","risk","period"])need(x,"재활성화 예방 경로 확인","coverage","required");
 const risk=v("risk"),hb=v("hbs")==="pos"||positive,anti=v("hbc")==="pos";
 if((hb&&["moderate","ritux"].includes(risk))||(anti&&risk==="ritux")||(anti&&risk==="hsct"&&v("hbs")==="neg"&&v("dnaStatus")==="neg")){
 clinical="예방 항바이러스 치료 검토";ct="ok";coverage=v("period")==="yes"?"고시 예방 대상·기간 조건 충족":v("period")==="no"?"고시 예방 기간 초과: 약값 전액 부담 경로":"급여 인정 기간 확인 필요";bt=v("period")==="yes"?"ok":"no";
 }else if(hb&&risk==="low"){clinical="재활성화 위험·예방 또는 감시 개별 평가";coverage="저위험 항암·면역억제: 약값 전액 부담 경로";}
 else {clinical="재활성화 위험 개별 평가";coverage="고시 예방 대상 확인 필요";}
 detail.push("고시 인정기간: HBsAg 또는 DNA 양성 중·고위험 요법 시행 중 및 종료 후 6개월; anti-HBc 양성 rituximab 요법 종료 후 12개월까지; HBsAg/DNA 음성·anti-HBc 양성 조혈모세포이식 총 18개월. 임상 예방기간은 별도로 결정.");
}
if(mode){for(const x of ["drug","crcl","preg","review","liver","flare"])need(x,"처방 안전성 확인","safety","conditional");
 const drug=v("drug"),cr=n("crcl");
 if(drug==="etv")detail.push("ETV: 초치료 일반 성인 0.5 mg QD 공복. CrCl <50, 내성·비대상성은 별도 용량 검토.");
 if(drug==="tdf")detail.push("TDF: 정상 신기능 성인 300 mg QD; CrCl <50 간격 조정, 신장/골 위험 평가.");
 if(drug==="taf")detail.push("TAF: 일반 성인 25 mg QD 식사와 함께; CrCl <15 및 투석 여부·비대상성 간질환은 허가 확인.");
 if(v("flare")==="yes"||decomp){action="간부전/비대상성 · 신속한 전문 평가";at="warn";}
 else if(v("preg")==="yes"){action="임신·수유 전용 약제/수직감염 예방 경로 확인";}
 else if(drug&&cr!==null&&v("preg")==="no"&&v("review")==="yes"&&l&&v("flare")==="no"&&ct==="ok"&&!(drug==="taf"?cr<15:cr<50)){action="약제 후보 검토 가능 · 허가/급여 최종 확인";at="ok";}
 else if(drug&&cr!==null&&(drug==="taf"?cr<15:cr<50)){action="신기능별 용량·투석 조건 확인";at="warn";}
}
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
  const result=evaluate(v,n,(k,why,scope,kind)=>{const e=q(k);if(e&&(e.type==='number'?n(k)===null:!v(k)))missing.push(k);});
  const bad=fields.filter(k=>!q(k).validity.valid||(id==='htn'&&k==='dbp'&&n('dbp')!==null&&n('sbp')!==null&&n('dbp')>=n('sbp'))||(id==='hbv'&&k==='dna'&&v('dnaStatus')==='neg'&&n('dna')>0));
  if(bad.length){result.action='입력 오류 확인 · 처방 검토 보류';result.at='warn';if(result.bt==='ok'){result.coverage='입력 오류 확인 후 급여 평가';result.bt='no';}}
  verdict('Coverage','건강보험 급여 (대상 조건)',result.coverage,result.bt);
  verdict('Clinical','임상 치료 권고',result.clinical,result.ct);
  verdict('Action','처방 안전성 / 다음 단계',result.action,result.at);
  out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!=='').map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[B형간염 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
