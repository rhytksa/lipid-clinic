ClinicModule.register("dm",function(){


(function(){
'use strict';
const E=id=>document.getElementById(id);
const drugs={met:['Metformin XR','Biguanide'],lina:['Linagliptin','DPP-4i'],sita:['Sitagliptin','DPP-4i'],dapa:['Dapagliflozin','SGLT2i'],empa:['Empagliflozin','SGLT2i'],su:['Glimepiride','SU'],pio:['Pioglitazone','TZD'],glp:['Dulaglutide','GLP-1 RA'],ins:['Glargine U100','Insulin'],other:['기타 / 미확인','기타']};
function evaluate(p){
 const a=p.unreliable?null:p.a, ge=(v,n)=>v!==null&&v>=n;
 const stages=p.stage, dxCriteria=Number(ge(a,6.5))+Number(ge(p.f,126))+Number(ge(p.o,200));
 const symptomatic=p.sym&&ge(p.r,200);
 const confirmed=p.dx==='confirmed'||symptomatic||dxCriteria>=2;
 const severe=p.sym||p.cat|| (a!==null&&a>10)||[p.f,p.r,p.pp,p.o].some(v=>ge(v,300));
 const low=[p.f,p.r,p.pp,p.o].some(v=>v!==null&&v<70);
 const diagnosis=confirmed?'확진 / 기준 충족':dxCriteria===1?'확진 검사 필요':(a!==null||p.f!==null||p.o!==null||p.r!==null)?'진단 기준 미충족':'검사 입력 필요';
 const metNo=p.metNo||p.dial||(p.g!==null&&p.g<45)||p.liver==='severe';
 const initialDual=ge(a,7.5);
 const monoFail=ge(a,7)||ge(p.f,130)||ge(p.pp,180);
 const tripleFail=ge(a,7);
 const need=(stages===0||ge(a,p.goal)|| (a===null&&monoFail)||severe);
 const history=stages===1?[p.med1]:stages===2?[p.med1,p.med2]:[];
 const historyValid=stages===0||stages===3||history.every(k=>k&&['met','lina','sita','dapa','empa','su','pio'].includes(k))&&new Set(history.map(k=>drugs[k][1])).size===history.length;
 let candidate=p.candidate;
 const available=k=>!history.some(h=>drugs[h]?.[1]===drugs[k]?.[1]);
 if(candidate==='auto'){
   if(severe)candidate='ins';
   else if(stages===0&&!metNo&&!initialDual)candidate='met';
   else if((p.hf||p.ckd)&&p.g!==null&&p.g>=45&&!p.dial&&available('dapa'))candidate='dapa';
   else if((p.asc||p.obesity)&&stages>0&&!p.pancreas&&available('glp')&&!history.some(h=>drugs[h]?.[1]==='DPP-4i'))candidate='glp';
   else if(available('lina')&&!p.pancreas)candidate='lina';
   else if(available('met')&&!metNo)candidate='met';
   else if(available('dapa')&&p.g!==null&&p.g>=45&&!p.dial)candidate='dapa';
   else if(available('pio')&&!p.hf&&p.liver==='normal')candidate='pio';
   else if(available('su')&&!p.hypo&&p.g!==null&&p.g>=60)candidate='su';
   else candidate='other';
   if(stages===0&&metNo&&!initialDual&&!severe&&!p.hypo&&!p.pancreas&&p.g!==null&&p.g>=60)candidate='su';
 }
 const base=stages===0&&initialDual&&candidate!=='ins'&&candidate!=='glp'?(metNo?'su':'met'):null;
 const regime=[...history,...(base&&base!==candidate?[base]:[]),candidate];
 const duplicate=regime.some((k,i)=>regime.slice(0,i).some(h=>drugs[h]?.[1]===drugs[k]?.[1]));
 const dppGlp=regime.some(h=>drugs[h]?.[1]==='DPP-4i')&&regime.includes('glp');
 const comboName=regime.map(k=>drugs[k]?.[0]||'미선택').join(' + ');
 let cov=['확인 필요','수치·치료 이력 입력 필요','no'], clinical=['판정 대기','검사와 진단 상태 확인',''], action=['처방 보류','안전성 및 대상 확인 필요','no'];
 if(p.type!=='t2'){
  const reason=p.type==='t3'?'췌장성 당뇨: 인슐린 분비부전·영양 및 외분비 기능 평가, 조기 인슐린 고려.':p.type==='t1'?'인슐린 결핍 / LADA 평가 및 인슐린 치료 우선.':'임신·수유 관련 별도 진료지침 및 약제 안전성 검토.';
  return {diagnosis:'별도 유형 평가',cov:['T2DM 일반원칙 적용 제외','개별 급여 확인','no'],clinical:['별도 진료 필요',reason,'warn'],action:[p.emergency?'즉시 응급 평가':'개별 치료 계획',reason,'warn'],dose:'자동 약제·용량 산출하지 않음',combo:'개별 급여 확인',insulin:'별도 인슐린 계획 수립',comorbid:reason,follow:'혈당·저혈당, 영양 상태 및 원인질환 추적',candidate};
 }
 if(confirmed){
   if(stages===0){
     if(candidate==='ins')cov=ge(a,9)?['초기 인슐린 수치 기준 충족','HbA1c ≥9%; 허가·급여 세부사항 확인','ok']:['초기 인슐린 급여 확인 필요','HbA1c ≥9% 미충족 또는 미입력. 급성합병증 등 별도 인정 예외 확인','no'];
     else if(candidate==='glp')cov=['GLP-1 RA 급여 별도 확인','경구 초기 2제 기준으로 주사제 급여 확정 불가','no'];
     else if(initialDual&&base!==candidate)cov=['초기 2제 수치 기준 충족','HbA1c ≥7.5%; '+(metNo?'SU 포함 및 투여소견 첨부. ':'Metformin 포함. ')+'개별 조합표 및 제품 확인 필요','ok'];
     else if(dxCriteria||symptomatic){
       if(candidate==='met'&&!metNo)cov=['신규 Metformin 단독 기준 충족','진단 수치 충족; 실제 품목 허가·급여 확인','ok'];
       else if(candidate==='su'&&metNo)cov=['SU 단독 예외 기준 충족','Metformin 금기·불내성 사유 및 투여소견 첨부','ok'];
       else if(initialDual&&base===candidate)cov=['초기 2제 수치 기준 충족','선택 성분 1종만 사용 시에도 인정 가능 성분 및 제품 확인 필요','ok'];
       else cov=['선택 약제 단독 급여 확인 필요','일반 초회 단독은 Metformin (금기·불내성 시 SU). 별도 고시 확인','no'];
     } else cov=['신규 급여 근거 확인 필요','과거 확진 이력은 있으나 초회 치료 당시 진단 검사 수치 확인 필요','no'];
   }else if(stages===3)cov=['개별 급여 확인 필요','기존 3제 이상 또는 주사제 치료는 약제별 이력·고시 확인','no'];
   else if(!historyValid)cov=['기존 약제 입력 필요','현재 경구제 성분과 계열을 확인하십시오','no'];
   else if(candidate==='ins')cov=stages===2&&tripleFail?['인슐린 추가 수치 기준 충족','기존 경구 병용에도 HbA1c ≥7%; 개별 조합 및 이력 확인','ok']:['인슐린 급여 확인 필요','경구 병용 실패 또는 급성 예외 조건 확인','no'];
   else if(candidate==='glp')cov=['GLP-1 RA 급여 별도 확인','주사제 별도 BMI·기존 치료 및 병용 조건 확인','no'];
   else if(!p.duration)cov=['투여기간 기준 확인 필요','현재 요법 2–4개월 이상 충분한 투여 확인. 빠른 변경은 투여소견 첨부 후 사례별 심사','no'];
   else if(stages===1)cov=monoFail?['2제 추가 수치·기간 기준 충족','HbA1c ≥7%, FBS ≥130, PP ≥180 중 하나; 개별 조합 확인 필요','ok']:['2제 추가 수치 기준 미충족 / 검사 확인','HbA1c ≥7%, FBS ≥130 또는 PP ≥180 필요','no'];
   else cov=tripleFail?['3제 추가 수치·기간 기준 충족','HbA1c ≥7%; 모든 조합과 예외 3제 확인 필요','ok']:['3제 추가 수치 기준 미충족 / 검사 확인','HbA1c ≥7% 필요 (FBS/PP 단독으로 인정되지 않음)','no'];
   if(duplicate||dppGlp)cov=['병합 불가 / 변경 검토','동일 기전 중복 또는 DPP-4i + GLP-1 RA 병용 비권장','warn'];
   clinical=severe?['인슐린 치료 적극 고려','증상·이화 상태 또는 HbA1c >10% / 혈당 ≥300. 급성 위기 및 인슐린 결핍 평가 우선.','warn']:stages===0?['약물치료 시작 권고',a!==null&&a+1e-9>=p.goal+1.5?'목표 대비 ≥1.5%p: 초기 병합요법 권고.':'생활습관 개선과 함께 단독 또는 초기 병합요법 개별화.','ok']:a===null?['HbA1c / 혈당 목표 재평가','유효한 HbA1c 또는 SMBG/CGM 결과와 기존 치료 확인.','no']:a>=p.goal?['치료 강화 검토','개별 목표 이상: 복약 순응도, 기존 약제 최적화 및 추가 약제 고려.','ok']:['혈당 목표 도달','유지 치료·저혈당 평가. 심신장 보호 적응증은 HbA1c와 별도 고려.','ok'];
 }else if(dxCriteria===1)cov=['진단 확인 필요','무증상 단일 이상검사는 반복 또는 다른 진단 검사 확인 후 처방','no'];
 else cov=['신규 당뇨 급여 기준 미충족 / 입력 필요','일반 PP2는 당뇨 진단 기준이 아님','no'];
 if(!confirmed&&severe)clinical=['고혈당 긴급 평가','당뇨 유형과 급성 합병증 확인 후 치료. 확진 검사 대기로 지연하지 않음.','warn'];
 let safety=[];
 if(p.g===null)safety.push('eGFR 미확인');
 if(p.liver==='unknown')safety.push('간기능 미확인');
 if(p.liver==='severe'||p.liver==='caution')safety.push('간장애 개별 평가');
 if(!p.reviewed)safety.push('금기·병용약 확인 필요');
 if(p.acute)safety.push('급성질환 / 금식 / AKI 등: 외래 신규 처방 보류');
 if(!historyValid)safety.push('기존 약제 확인');
 if(stages===3)safety.push('기존 복합요법/주사제 확인');
 if(duplicate||dppGlp)safety.push('병합 중복 또는 비권장 조합');
 if(regime.includes('met')&&metNo)safety.push('Metformin 금기·불내성 또는 국내 XR 제품 eGFR 제한');
 if(regime.some(k=>k==='dapa'||k==='empa')&&(p.dial||p.g===null||p.g<45))safety.push('SGLT2i 혈당조절 신기능 제한(심신장 목적 별도)');
 if(regime.includes('pio')&&(p.hf||p.liver!=='normal'))safety.push('Pioglitazone 심부전/간장애 제한');
 if(regime.includes('su')&&(p.hypo||p.g===null||p.g<60||p.liver!=='normal'))safety.push('SU 저혈당·신장/간장애 위험');
 if(regime.some(k=>['lina','sita','glp'].includes(k))&&p.pancreas)safety.push('췌장염 병력/위마비에 따른 약제 재검토');
 if(candidate==='other')safety.push('약제 선택 필요');
 if(severe&&candidate!=='ins')safety.push('심한 고혈당/증상: 인슐린 필요성 먼저 평가');
 if(candidate==='ins'&&(p.cat||p.sym||p.hypo||p.dial||p.g===null||p.g<30))safety.push('인슐린 결핍/저혈당 위험 및 혈당패턴 평가 후 개별 용량');
 if(candidate==='glp'&&stages===0)safety.push('Dulaglutide 1차 치료 제한 검토');
 if(!confirmed)action=['진단 우선','확진 및 당뇨 유형 평가 후 처방','no'];
 else if(!need&&!(p.hf||p.ckd||p.asc))action=['현재 치료 유지 검토','혈당 목표 도달 또는 추가 근거 부족','no'];
 else if(safety.length)action=['처방 전 확인 / 보류',safety.join(' · '),'warn'];
 else action=['처방 후보 검토 가능',cov[2]==='ok'?'임상 및 수치/기간 기준 평가 완료. 조합·품목 급여 최종 확인 후 결정.':'임상 적응증과 급여를 별도 검토하십시오.','ok'];
 if(p.emergency||low){clinical=['즉시 안전성 평가',low?'혈당 70 미만 입력: 저혈당 교정 및 원인 평가.':'DKA/HHS 등 급성 위기 의심: 응급 평가.','warn']; action=['외래 처방 보류','급성 위기 또는 저혈당 우선 관리','warn'];}
 const dosing={met:'Metformin XR 500 mg QD 저녁 식사와 함께'+(p.g!==null&&p.g<60?' (해당 국내 제품 최대 1,000 mg/day)':''),lina:'Linagliptin 5 mg QD',sita:'Sitagliptin '+(p.dial||p.g<30?25:p.g<45?50:100)+' mg QD',dapa:'Dapagliflozin 10 mg QD',empa:'Empagliflozin 10 mg QD (품목별 신기능 기준 확인)',su:'Glimepiride 1 mg QD 첫 식사 직전',pio:'Pioglitazone 15 mg QD',glp:'Dulaglutide 0.75 mg SC 주 1회',ins:'Glargine U100 기저인슐린: 10 U/day 또는 0.1–0.2 U/kg/day'};
 let dose=action[2]==='ok'?((base&&base!==candidate?dosing[base]+' + ':'')+dosing[candidate]):'자동 용량 제안 보류 — 참고표 및 안전성 조건 확인';
 if(candidate==='ins'&&action[2]==='ok'&&p.w!==null)dose+=' (체중 기준 '+Math.max(1,Math.floor(p.w*.1))+'–'+Math.max(1,Math.floor(p.w*.2))+' U/day; 시작량은 개별 결정)';
 let combo=confirmed&&historyValid?'검토 조합: '+comboName+'. 기존 치료는 임의 중단하지 않음. ':'';
 combo+=duplicate||dppGlp?'중복/비권장 병합. ':regime.length>1?'조합별 급여: 확인 필요 (최신 첨부표 미검증). ':'';
 if(regime.includes('glp')||regime.includes('ins'))combo+='주사제 개별 급여·병용 조건 확인. ';
 if(regime.includes('su')||regime.includes('ins'))combo+='저혈당 위험 및 SU/인슐린 감량 필요성 평가.';
 const com=[];
 if(p.hf||p.ckd)com.push('HF/CKD: 입증된 SGLT2i 우선 검토; 심신장 적응증은 혈당조절 허가/급여와 별도. Dapagliflozin HF/CKD 신규 eGFR ≥25 제품 참고, ADA는 CKD에서 eGFR ≥20의 근거 기반 약제 고려.');
 if(p.asc)com.push('ASCVD: 심혈관 이득이 확인된 GLP-1 RA 또는 SGLT2i 고려.');
 if(p.obesity)com.push('비만: GLP-1 RA 또는 GIP/GLP-1 계열의 체중·혈당 효과 고려; 비만 적응증/급여는 별도.');
 if(p.hypo)com.push('저혈당 위험: DPP-4i 등 저위험 약제 및 목표 개별화. SU/인슐린 신중.');
 if(!com.length)com.push('Metformin 중심(허용 시), 효과·부작용·비용·환자 선호에 따라 약제 선택.');
 return {diagnosis,cov,clinical,action,dose,combo,insulin:severe?'인슐린 임상 기준: 증상/이화 또는 A1c >10% / 혈당 ≥300. 급성 위기·type 1 의심은 별도 즉시 치료. 안정된 T2DM 외래에서만 기저인슐린 0.1–0.2 U/kg/day 참고.':'인슐린 급여 초기 A1c ≥9%와 임상적 시작 권고는 다릅니다.',comorbid:com.join(' '),follow:'약물 시작/변경 후 약 3개월 HbA1c; 목표 달성 후 6개월마다. eGFR/UACR 최소 연 1회(이상 시 더 자주), 안저·발 검사, 체중·저혈당 및 복약 확인. 인슐린/SU 사용 시 SMBG/CGM 및 저혈당 교육.',candidate};
}

const f=E('dmForm');
const opts=(values,first)=>'<option value="'+first[0]+'">'+first[1]+'</option>'+values.map(k=>'<option value="'+k+'">'+drugs[k][0]+' ('+drugs[k][1]+')</option>').join('');
const oral=['met','lina','sita','dapa','empa','su','pio','other'];
E('dmMed1').innerHTML=opts(oral,['','선택 필요']);E('dmMed2').innerHTML=opts(oral,['','선택 필요']);
E('dmCandidate').innerHTML=opts([...oral.slice(0,-1),'glp','ins'],['auto','자동 후보 선택']);
const val=id=>E(id).value, check=id=>E(id).checked;
const num=id=>{const el=E(id);return el.value===''||!el.validity.valid||!Number.isFinite(el.valueAsNumber)?null:el.valueAsNumber};
function verdict(id,label,[headline,detail,style]){
 const box=E(id);box.className='verdict'+(style?' '+style:'');box.replaceChildren();
 for(const [tag,cls,txt] of [['span','label',label],['strong','headline',headline],['p','',detail]]){const n=document.createElement(tag);n.className=cls;n.textContent=txt;box.append(n);}
}
function read(){return {type:val('dmType'),dx:val('dmDx'),a:num('dmA1c'),f:num('dmFbs'),pp:num('dmPp'),o:num('dmOgtt'),r:num('dmRandom'),goal:Number(val('dmGoal')),sym:check('dmSymptoms'),cat:check('dmCatabolic'),emergency:check('dmEmergency'),unreliable:check('dmA1cUnreliable'),stage:Number(val('dmStage')),med1:val('dmMed1'),med2:val('dmMed2'),duration:check('dmDuration'),candidate:val('dmCandidate'),metNo:check('dmMetNo'),g:num('dmEgfr'),w:num('dmWeight'),dial:check('dmDialysis'),liver:val('dmLiver'),asc:check('dmAsc'),hf:check('dmHf'),ckd:check('dmCkd'),obesity:check('dmObesity'),hypo:check('dmHypo'),pancreas:check('dmPancreas'),acute:check('dmAcute'),reviewed:check('dmReviewed')}}
function renderDm(){
 const p=read();E('dmPrevious').hidden=p.stage===0||p.stage===3;E('dmMed2Field').hidden=p.stage!==2;
 const r=evaluate(p);const invalid=[...f.querySelectorAll('input[type=number]')].some(i=>!i.validity.valid);
 if(invalid){r.action=['입력값 오류','숫자 입력의 허용 범위를 확인하십시오.','warn'];r.dose='자동 용량 제안 보류';r.cov=['입력값 오류','검사 범위 확인 후 재평가','warn'];}
 verdict('dmCoverage','건강보험 급여 (HIRA 일반원칙)',r.cov);
 verdict('dmClinical','임상 치료 권고',r.clinical);
 verdict('dmAction','오늘의 치료 계획',r.action[2]==='ok'?[r.dose,r.action[1],r.action[2]]:r.action);
 E('dmDxOut').textContent=r.diagnosis;E('dmGoalOut').textContent=p.type==='t2'?'< '+p.goal+'%':'개별화';
 E('dmDose').className='dose'+(r.action[2]==='ok'?'':r.action[2]==='warn'?' blocked':' neutral');E('dmDose').textContent=r.dose;
 E('dmCombo').textContent=r.combo;E('dmInsulin').textContent=r.insulin;E('dmComorbid').textContent=r.comorbid;E('dmFollow').textContent=r.follow;
 const entered=[p.a,p.f,p.pp,p.o,p.r].some(v=>v!==null)||p.dx==='confirmed'||p.type!=='t2'||p.emergency;
 E('dmEmr').value=entered&&!invalid?['[DM 평가 초안]','진단: '+r.diagnosis,'HbA1c '+(p.a??'미입력')+'%, FBS '+(p.f??'미입력')+', PP2 '+(p.pp??'미입력')+', OGTT '+(p.o??'미입력')+', random '+(p.r??'미입력')+' mg/dL; eGFR '+(p.g??'미확인')+'.'+(p.unreliable?' HbA1c 신뢰도 저하.':''),'급여: '+r.cov.slice(0,2).join(' / '),'임상: '+r.clinical.slice(0,2).join(' / '),'계획: '+r.action.slice(0,2).join(' / '),'처방 후보(확정 아님): '+r.dose,r.combo,r.comorbid,r.follow,'개별 허가 및 급여 확인 후 결정.'].join('\n'):'';
 E('dmCopy').disabled=!E('dmEmr').value;E('dmCopyStatus').textContent='';
}
f.addEventListener('input',renderDm);f.addEventListener('change',renderDm);f.addEventListener('submit',e=>e.preventDefault());f.addEventListener('reset',()=>queueMicrotask(renderDm));
E('dmCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(E('dmEmr').value);E('dmCopyStatus').textContent='복사 완료';}catch(e){E('dmEmr').focus();E('dmEmr').select();E('dmCopyStatus').textContent='선택 완료. Ctrl/Cmd+C로 복사하세요.'}});
renderDm();
})();


});
