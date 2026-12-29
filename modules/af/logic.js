(function(){'use strict';const id="af",fields=["dx","age","sex","hf","htn","dm","stroke","vasc","valve","acute","special","wt","scr","hr","ef","review","med","pgp","dose","freq"];
const evaluate=function af(v,n,need){
let clinical="판정 대기",coverage="입력 필요",action="처방 검토 보류",ct="no",bt="no",at="no",detail=[],rx="",why="",alternatives=[];
const result=()=>({clinical,coverage,action,ct,bt,at,detail,rx,why,alternatives});
const age=n("age"),wt=n("wt"),scr=n("scr"),sex=v("sex"),risk=["hf","htn","dm","stroke","vasc"],nv=v("valve")==="no",med=v("med");
for(const x of ["dx","age","sex",...risk,"valve","acute","special"])need(x,"AF 진단·뇌졸중 위험 평가","clinical","required");
if(v("acute")==="yes"){clinical="응급 AF/출혈 등 우선 평가";action="응급 평가 · 자동 항응고/심율동 조정 금지";ct=at="warn";return result();}
if(v("dx")!=="yes"||age===null||!sex||risk.some(x=>!v(x))||!v("valve"))return result();
const va=(age>=75?2:age>=65?1:0)+risk.reduce((sum,x)=>sum+(v(x)==="yes"?(x==="stroke"?2:1):0),0),vasc=va+(sex==="f"?1:0);
detail.push("CHA₂DS₂-VA "+va+"점 · CHA₂DS₂-VASc "+vasc+"점.");
clinical=nv?(va>=2?"항응고 치료 권고":va===1?"항응고 치료 고려":"일반적 장기 항응고 적응증 없음"):"기계판막/승모판협착: VKA 필요성 평가";ct=va>=2||!nv?"ok":"no";
const hit=age>=75||v("stroke")==="yes"||vasc>=2;
if(nv){coverage=hit?"DOAC 4종 일반 장기 급여 대상 충족":"DOAC 일반 장기 급여 대상 조건 미충족";bt=hit?"ok":"no";detail.push("일반 장기 급여: 75세 이상 또는 뇌졸중/TIA/혈전색전 과거력 또는 6개 위험인자(심부전·고혈압·당뇨·혈관질환·65–74세·여성) 중 2개 이상. Apixaban/rivaroxaban/dabigatran 2022-184호, edoxaban 2026-222호. 시술 관련 급여는 별도.");}
else{coverage="비판막성 AF DOAC 급여 경로 해당 없음";action="Warfarin 경로 · 판막 종류/INR 목표 확인";at="warn";}
if(v("special")==="yes"){action="특수 고위험 AF · 개별 처방 필요";at="warn";return result();}
if(nv&&va===0){action="장기 항응고 신규 시작하지 않음";at=med&&med!=="none"?"warn":"ok";if(at==="warn")why="현재 항응고제의 다른 적응증(시술·VTE 등) 확인 전 임의 중단하지 않음.";return result();}
if(nv&&va>=1){
for(const x of ["wt","scr","review","med"])need(x,"DOAC 용량·상호작용 평가","safety","conditional");
if(med==="edox")need("pgp","Edoxaban 감량 대상 병용약 확인","safety","conditional");
if(["apix","riva","edox","dabi"].includes(med)){need("dose","현재 1회 투여량 비교","safety","conditional");need("freq","현재 1일 횟수 비교","safety","conditional");}
if(wt!==null&&scr!==null){
const cr=(140-age)*wt/(72*scr)*(sex==="f"?.85:1),reduce=Number(age>=80)+Number(wt<=60)+Number(scr>=1.5);
detail.push("Cockcroft–Gault CrCl ≈ "+cr.toFixed(1)+" mL/min (실제체중 적용; 비만·AKI는 개별 산정).");
if(cr<15){action="CrCl <15: 일반 DOAC 자동 처방 제외";at="warn";}
else{
const apidose=cr<30||reduce>=2?2.5:5;
const candidates={
apix:{name:"Apixaban (엘리퀴스)",dose:apidose,freq:2,how:"경구, 아침·저녁, 식사 무관",reason:cr<30?"CrCl 15–29: 국내 허가상 2.5 mg BID.":reduce>=2?"80세 이상·60 kg 이하·혈청 Cr 1.5 이상 중 "+reduce+"개 충족 → 감량.":"감량 조건 "+reduce+"/3개 → 표준 5 mg BID."},
riva:{name:"Rivaroxaban (자렐토)",dose:cr<50?15:20,freq:1,how:"경구, 매일 같은 식사(예: 저녁)와 함께",reason:cr<30?"CrCl 15–29: 제한된 자료로 개별 판단 필요.":cr<50?"CrCl 15–49: 신기능 감량 기준.":"CrCl ≥50: 표준 용량.",block:cr<30},
edox:{name:"Edoxaban (릭시아나)",dose:cr<=50||wt<=60||v("pgp")==="yes"?30:60,freq:1,how:"경구, 매일 같은 시간, 식사 무관",reason:cr>95?"높은 CrCl에서 상대 효과 저하 가능; 별도 적합성 판단.":!v("pgp")?"감량 대상 P-gp 저해제 확인 필요.":cr<=50||wt<=60||v("pgp")==="yes"?"신기능·체중·특정 P-gp 저해제 중 감량 요인 해당.":"일반 60 mg 기준.",block:cr>95||!v("pgp")},
dabi:{name:"Dabigatran (프라닥사)",dose:150,freq:2,how:"경구, 아침·저녁, 캡슐 통째 삼킴",reason:cr<30?"CrCl <30 금기.":age>=75||cr<50?"75세 이상 또는 CrCl 30–49: 110 mg BID 고려, 출혈위험·병용약에 따라 결정.":"일반 NVAF 150 mg BID; 출혈 고위험 또는 병용약 감량 필요성 별도 확인.",block:cr<50||age>=75}};
const format=c=>c.name+" "+c.dose+" mg, 1회 1정(해당 함량), 하루 "+c.freq+"회 — "+c.how;
const ready=v("review")==="yes"&&v("acute")==="no"&&v("special")==="no"&&med;
if(ready){
const key=med==="none"?"apix":med,c=candidates[key];
if(med==="war"){action="Warfarin 유지/전환 판단: INR 및 기존 적응증 확인";at="warn";why="INR·유지 용량 없이 새 항응고제를 추가하지 않음.";}
else if(c){
if(c.block){action="현재 "+c.name+" 용량 개별 결정";at="warn";why=c.reason;}
else if(med==="none"){rx=format(c);action=va>=2?"신규 시작 추천 후보":"공동 의사결정 후 시작 후보";at=va>=2?"ok":"no";why=c.reason+" Apixaban을 기본 표시 후보로 설정(모든 환자에서 다른 DOAC보다 우월하다는 의미는 아님).";}
else if(n("dose")===null||!v("freq")){action="현재 용량/횟수 입력 필요";}
else if(n("dose")===c.dose&&Number(v("freq"))===c.freq){rx=format(c);action="현재 항응고 용법 유지 후보";at="ok";why=c.reason;}
else{action="현재 용량과 표준 허가 용량 불일치: 처방 조정 검토";at="warn";why="현재 "+n("dose")+" mg × "+v("freq")+"회/일. 일반 NVAF 기준 후보: "+format(c)+". "+c.reason+" 변경 전 특수 감량 이유 및 실제 처방 확인.";}
}
if(rx){for(const [k,c2] of Object.entries(candidates)){if(k===key)continue;alternatives.push(c2.block?c2.name+": "+c2.reason:""+format(c2)+" — "+c2.reason);}}
if(!hit&&rx)why+=" 일반 장기 급여 대상 미충족이므로 급여 적용은 별도 판단.";
}else{action="처방 전 안전성 확인 필요";why="현재 항응고제와 출혈·간기능·신기능·병용약 검토를 완료하면 용법을 표시합니다.";}
}
}}
const hr=n("hr"),ef=n("ef");
if(hr!==null)detail.push("HR "+hr+": "+(hr>110?"안정기 빈맥: 심박수 조절 필요, 혈압·LVEF에 맞춰 BB/digoxin 등 조정.":"안정기 심박수 목표 <110에 해당 가능; 증상 지속 시 개별 조정.")+" diltiazem/verapamil은 LVEF >40%에서만 고려."+(ef!==null&&ef<=40?" 현재 EF에서는 non-DHP CCB 회피.":""));
detail.push("항혈소판제는 항응고제 대체 아님. 신규/변경 후 1개월 내 복약·출혈·이상반응 점검; CBC/CrCl/간기능 적어도 연 1회, 고령·신기능 저하 시 더 자주. 시술 항응고 별도.");
return result();
};
ClinicModule.register(id,function(){
 const page=document.getElementById(id+'Page'),form=document.getElementById(id+'Form'),q=k=>document.getElementById(id+'-'+k),out=k=>document.getElementById(id+k);
 const v=k=>q(k)?.value??'',n=k=>{const x=q(k);return x&&x.value!==''&&x.validity.valid&&Number.isFinite(x.valueAsNumber)?x.valueAsNumber:null;};
 const make=(tag,cls,t)=>{const e=document.createElement(tag);e.className=cls;e.textContent=t;return e;};
 const verdict=(suffix,label,value,style)=>{const e=out(suffix);e.className='verdict '+style;e.replaceChildren(make('span','label',label),make('strong','headline',value));};
 function render(){
  const missing=[];
  if(id==='copd'){for(const l of form.querySelectorAll('[data-path]'))l.hidden=l.dataset.path==='copd'?v('dx')!=='copd':!['asthma','both'].includes(v('dx'));}
  const existing=['apix','riva','edox','dabi'].includes(v('med'));q('dose').closest('label').hidden=!existing;q('freq').closest('label').hidden=!existing;q('pgp').closest('label').hidden=v('med')!=='edox';
  const result=evaluate(v,n,(k,why,scope,kind)=>{const e=q(k);if(e&&(e.type==='number'?n(k)===null:!v(k)))missing.push(k);});
  const bad=fields.filter(k=>!q(k).closest('label').hidden&&!q(k).validity.valid);
  if(bad.length){result.action='입력 오류 확인 · 처방 검토 보류';result.at='warn';if(result.bt==='ok'){result.coverage='입력 오류 확인 후 급여 평가';result.bt='no';}}
  if(missing.length||bad.length){result.rx='';result.alternatives=[];}
  if(missing.length&&result.at==='ok'){result.action='필수/조건부 입력 확인 후 처방 검토';result.at='no';}
  verdict('Coverage','건강보험 급여 (대상 조건)',result.coverage,result.bt);
  verdict('Clinical','임상 치료 권고',result.clinical,result.ct);
  verdict('Action','오늘의 치료 계획 / 안전성',result.action,result.at);
  out('Rx').replaceChildren(make('h3','',result.rx?'오늘의 항응고 처방 후보':'오늘의 항응고 계획'),make('strong','headline',result.rx||result.action),make('p','',result.why||''));out('Rx').className='verdict '+(result.rx&&result.at==='ok'?'ok':result.at);out('Alt').hidden=!result.alternatives.length;out('AltList').replaceChildren(...result.alternatives.map(t=>make('li','',t)));
  out('Details').replaceChildren(...result.detail.map(t=>make('li','',t)));
  const vals=fields.filter(k=>v(k)!==''&&!q(k).closest('label').hidden).map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[심방세동 진료 참고 — 자동 산출, 직접 검증 필요]',...vals,'급여: '+result.coverage,'임상: '+result.clinical,'안전성: '+result.action,...(result.rx?['항응고 처방 후보: '+result.rx]:[]),...(result.why?[result.why]:[]),...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
