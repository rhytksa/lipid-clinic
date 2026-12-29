(function(){'use strict';const id="af",fields=["dx","age","sex","hf","htn","dm","stroke","vasc","valve","acute","special","wt","scr","hr","ef","review","med","pgp"];
const evaluate=function af(v,n,need){
let clinical="판정 대기",coverage="입력 필요",action="처방 검토 보류",ct="no",bt="no",at="no",detail=[];
const age=n("age"),wt=n("wt"),scr=n("scr"),sex=v("sex"),risk=["hf","htn","dm","stroke","vasc"],nv=v("valve")==="no";
for(const x of ["dx","age","sex",...risk,"valve","acute","special"])need(x,"AF 진단·뇌졸중 위험 평가","clinical","required");
if(v("acute")==="yes"){clinical="응급 AF/출혈 등 우선 평가";action="응급 평가 · 자동 항응고/심율동 조정 금지";ct=at="warn";return {clinical,coverage,action,ct,bt,at,detail};}
if(v("dx")!=="yes"||age===null||!sex||risk.some(x=>!v(x))||!v("valve"))return {clinical,coverage,action,ct,bt,at,detail};
const va=(age>=75?2:age>=65?1:0)+risk.reduce((sum,x)=>sum+(v(x)==="yes"?(x==="stroke"?2:1):0),0),vasc=va+(sex==="f"?1:0);
detail.push("CHA₂DS₂-VA "+va+"점 · CHA₂DS₂-VASc "+vasc+"점.");
clinical=nv?(va>=2?"항응고 치료 권고":va===1?"항응고 치료 고려":"일반적 장기 항응고 적응증 없음"):"기계판막/승모판협착: VKA 전문 평가";ct=va>=2||!nv?"ok":"no";
if(nv){const hit=age>=75||v("stroke")==="yes"||vasc>=2;coverage=hit?"Apixaban 일반 고시 대상 조건 충족":"Apixaban 일반 장기 급여 조건 미충족";bt=hit?"ok":"no";detail.push("2022-184호: 뇌졸중/TIA/색전 또는 ≥75세, 또는 6개 위험인자 중 2개 이상. 시술 경로·다른 DOAC 최신 고시 별도 확인.");}else coverage="비판막성 AF DOAC 경로 해당 없음";
if(nv&&va>=1){
for(const x of ["wt","scr","review","med","pgp"])need(x,"DOAC 용량·상호작용 평가","safety","conditional");
if(wt!==null&&scr!==null){
const cr=(140-age)*wt/(72*scr)*(sex==="f"?.85:1),reduce=Number(age>=80)+Number(wt<=60)+Number(scr>=1.5);
detail.push("Cockcroft–Gault CrCl ≈ "+cr.toFixed(1)+" mL/min (실제체중 입력; 비만·AKI는 개별 산정).");
if(cr<15){detail.push("CrCl <15: DOAC 일반 용량 산출 제외.");at="warn";}
else{
detail.push("Apixaban: "+(cr<30||reduce>=2?"2.5 mg BID":"5 mg BID")+" (3조건 중 2개 또는 CrCl 15–29).");
detail.push("Rivaroxaban: "+(cr<50?"15":"20")+" mg QD 식사와 함께; CrCl 15–29 주의.");
if(v("pgp"))detail.push("Edoxaban: "+(cr<=50||wt<=60||v("pgp")==="yes"?"30":"60")+" mg QD 일반 기준; 고령 고출혈위험 15 mg 특수 허가/높은 CrCl 별도 확인.");
detail.push(cr<30?"Dabigatran: CrCl <30 사용 금기.":"Dabigatran: 일반 150 mg BID; 고령·CrCl 30–49·출혈위험·병용약에 따른 110 mg BID 적용 여부 확인.");
if(v("review")==="yes"&&v("acute")==="no"&&v("special")==="no"&&v("med")&&v("pgp")){action=va>=2?"항응고 시작/유지 권고: 아래 신기능별 DOAC 중 하나":"항응고 개별 고려: 아래 신기능별 DOAC 중 하나";at="ok";}
}
}}
if(v("special")==="yes"){action="특수 고위험 AF · 전문 평가 필요";at="warn";}
const hr=n("hr"),ef=n("ef");
if(hr!==null)detail.push("HR "+hr+": "+(hr>110?"안정기 빈맥: 심박수 조절 필요, 혈압·LVEF에 맞춰 BB/digoxin 등 조정.":"안정기 심박수 목표 <110에 해당 가능; 증상 지속 시 개별 조정.")+" diltiazem/verapamil은 LVEF >40%에서만 고려."+(ef!==null&&ef<=40?" 현재 EF에서는 non-DHP CCB 회피.":""));
detail.push("항혈소판은 항응고 대체 아님. CBC/CrCl/간기능·출혈위험 및 병용약 추적, 고령/신기능 저하에서 더 자주. 심율동전환·절제술 항응고 기간 및 리듬 조절 전문 평가.");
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
  out('Emr').value=['[심방세동 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
