ClinicModule.register("dm",function(){


(function(){
'use strict';
const E=id=>document.getElementById(id);
const drugs={met:['Metformin XR','Biguanide'],lina:['Linagliptin','DPP-4i'],sita:['Sitagliptin','DPP-4i'],dapa:['Dapagliflozin','SGLT2i'],empa:['Empagliflozin','SGLT2i'],su:['Glimepiride','SU'],pio:['Pioglitazone','TZD'],glp:['Dulaglutide','GLP-1 RA'],ins:['기저인슐린','Insulin'],other:['기타 / 미확인','기타']};
function evaluate(p){
 const a=p.unreliable?null:p.a, ge=(v,n)=>v!==null&&v>=n;
 const stages=p.stage, dxCriteria=Number(ge(a,6.5))+Number(ge(p.f,126))+Number(ge(p.o,200));
 const symptomatic=p.sym&&ge(p.r,200);
 const confirmed=p.dx==='confirmed'||symptomatic||dxCriteria>=2||p.mode==='follow'&&[1,2,3,4].includes(p.rawStage);
 const severe=p.sym||p.cat|| (a!==null&&a>10)||[p.f,p.r,p.pp,p.o].some(v=>ge(v,300));
 const low=[p.f,p.r,p.pp,p.o].some(v=>v!==null&&v<70);
 const diagnosis=confirmed?'확진 / 기준 충족':dxCriteria===1?'확진 검사 필요':(a!==null||p.f!==null||p.o!==null||p.r!==null)?'진단 기준 미충족':'검사 입력 필요';
 const metNo=p.metNo||p.dial||(p.g!==null&&p.g<45)||p.liver==='severe';
 const initialDual=ge(a,7.5);
 const monoFail=ge(a,7)||ge(p.f,130)||ge(p.pp,180);
 const tripleFail=ge(a,7);
 const need=(stages===0||ge(a,p.goal)|| (a===null&&monoFail)||severe);
 const history=stages===1?[p.med1]:stages===2?[p.med1,p.med2]:stages===3&&p.rawStage===3?[p.med1,p.med2,p.med3,p.med4].filter(Boolean):[];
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
 if(candidate!=='ins'&&!p.reviewed)safety.push(drugs[candidate]?.[0]+' 알레르기·병용금기 확인 필요');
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
 const dosing={met:'Metformin XR 500 mg QD 저녁 식사와 함께'+(p.g!==null&&p.g<60?' (해당 국내 제품 최대 1,000 mg/day)':''),lina:'Linagliptin 5 mg QD',sita:'Sitagliptin '+(p.dial||p.g<30?25:p.g<45?50:100)+' mg QD',dapa:'Dapagliflozin 10 mg QD',empa:'Empagliflozin 10 mg QD (품목별 신기능 기준 확인)',su:'Glimepiride 1 mg QD 첫 식사 직전',pio:'Pioglitazone 15 mg QD',glp:'Dulaglutide 0.75 mg SC 주 1회',ins:'기저인슐린 시작 후보'};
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
 return {diagnosis,cov,clinical,action,dose,combo,insulin:severe?'인슐린 임상 기준: 증상/이화 또는 A1c >10% / 혈당 ≥300. 급성 위기·type 1 의심은 별도 즉시 치료. 안정된 T2DM 외래에서만 기저인슐린 0.1–0.2 U/kg/day 참고.':'인슐린 급여 초기 A1c ≥9%와 임상적 시작 권고는 다릅니다.',comorbid:com.join(' '),regime,safety,confirmed,severe,low,historyValid,history,follow:'약물 시작/변경 후 약 3개월 HbA1c; 목표 달성 후 6개월마다. eGFR/UACR 최소 연 1회(이상 시 더 자주), 안저·발 검사, 체중·저혈당 및 복약 확인. 인슐린/SU 사용 시 SMBG/CGM 및 저혈당 교육.',candidate};
}


function insulinPlan(p,r){
 const a=p.unreliable?null:p.a, stage=p.stage, ex=p.insException&&p.insException!=='none';
 const prod=p.insProduct==='degludec'?'Degludec (트레시바)':'Glargine (란투스)';
 const alt=p.insProduct==='degludec'?'Glargine (란투스)':'Degludec (트레시바)';
 const existing=stage===3&&p.insExisting==='ins',unknownExisting=stage===3&&p.insExisting==='unknown';
 const names={type1:'LADA/1형 감별 곤란',complication:'고혈당 관련 급성 합병증',organ:'신장·간손상',vascular:'심근경색·뇌졸중',acute:'급성질환·수술',preg:'임신'};
 const initial=stage===0&&a!==null&&a>=9, oral=stage===2&&r.historyValid&&a!==null&&a>=7;
 let cov,insurance='unknown';
 if(!r.confirmed){cov=['확진/급여 평가 전','일반 T2DM 급여는 진단 근거가 필요합니다. 급성 위기 치료는 지연하지 않음.','no'];}
 else if(existing){cov=['기존 인슐린 유지/변경 급여 확인','과거 시작 및 현재 병용 이력에 따라 평가. 현재 수치만으로 신규 기준 적용 금지.','no'];}
 else if(initial){cov=['기저인슐린 단독 급여 조건 충족','초기 HbA1c '+a+'% ≥9% (2026-242호). 해당 제품 허가 범위 내.','ok'];insurance='yes';}
 else if(ex){cov=['인슐린 별도 인정 사유 해당','선택 근거: '+names[p.insException]+'. 임상기록 및 해당 요법의 조건 확인. 병용은 별도.','ok'];insurance='exception';}
 else if(oral){cov=[stage===1?'인슐린 + 경구 1제 급여 수치 충족':'인슐린 + 경구 2제 급여 수치 충족','경구제 치료 중 HbA1c '+a+'% ≥7%; '+(stage===2?'두 경구제의 인정 조합은 최신 첨부표 미확인.':'단일 경구제 병용 경로.')+' (HIRA 이전 원문 및 최신 고시 변경 사유 확인)','ok'];insurance=stage===2?'combo':'yes';}
 else if(stage===3){cov=['기존 요법 이력 필요','3제 이상/주사제: 현재 성분 확인. 인슐린+경구제 급여는 최대 2종 인정 조합 원칙.','no'];}
 else if(a===null){cov=['급여 판정 자료 부족',p.unreliable?'HbA1c 신뢰도 저하: 실제 별도 인정 사유 또는 이전 검사 기록 확인.':'유효 HbA1c 또는 별도 인정 사유를 입력하세요.','no'];}
 else if(stage>0&&!r.historyValid){cov=['기존 경구제 입력 필요','현재 복용 성분을 선택하세요.','no'];}
 else {cov=['인슐린 일반 급여 조건 미충족',stage===0?'초기 HbA1c '+a+'% <9%, 선택된 인정 예외 없음.':'경구제 치료 중 HbA1c '+a+'% <7%, 선택된 인정 예외 없음.','no'];insurance='no';}
 const reasons=[];
 if(!r.confirmed)reasons.push('당뇨 확진 여부');
 if(stage===3)reasons.push(existing?'기존 인슐린 용량·종류 (신규 시작량 적용 금지)':'현재 3제 이상/주사제 성분과 용량');
 if(!r.historyValid)reasons.push('현재 경구제 성분');if(stage===2&&!p.duration&&!r.severe)reasons.push('기존 경구 2제 충분한 치료 여부');
 if(p.insReady!=='yes')reasons.push(p.insReady==='no'?'외래 시작 조건 미충족':'급성위기·1형 감별 및 식사/자가혈당·주사교육 확인');
 if(p.emergency||r.low)reasons.push('응급 고혈당 위기 또는 저혈당');
 if(p.cat||p.acute||ex&&['type1','complication','vascular','acute','preg'].includes(p.insException))reasons.push('급성 이화·질환/별도 유형: 외래 고정용량 적용 제외');
 if(p.g===null)reasons.push('eGFR');
 else if(p.g<30||p.dial)reasons.push('신기능 저하/투석: 저혈당 위험, 개별 용량');
 if(p.liver==='unknown')reasons.push('간기능');
 else if(p.liver!=='normal')reasons.push('간기능 장애: 저혈당 위험, 개별 용량');
 if(p.hypo)reasons.push('고령·쇠약/저혈당 고위험: 개별 시작량');
 
 if(p.insException==='organ')reasons.push('신장/간손상 조건: 개별 용량 평가');
 const acute=p.emergency||r.low||p.cat||p.acute||p.insReady==='no'||ex&&['type1','complication','vascular','acute','preg'].includes(p.insException);
 const clinically=r.severe?'심한 고혈당/증상: 인슐린 치료 필요성 높음':stage===0?'안정적 신규 환자는 비인슐린 치료 우선 검토; 기저인슐린 시작 용량은 참고':a!==null&&a>=p.goal?'혈당 목표 미달: 기존 치료 최적화·충분한 치료 실패 시 기저인슐린 추가 검토':'목표 또는 기존 치료 상태 재평가; 신규 인슐린 일률 시작하지 않음';
 const dose=p.w!==null&&p.w<50?Math.max(1,Math.floor(p.w*.1)):10;
 const weight=p.w!==null?'체중 '+p.w+' kg 기준 일반 범위 '+Math.max(1,Math.floor(p.w*.1))+'–'+Math.max(1,Math.floor(p.w*.2))+' 단위/일. ':'체중 미입력: 일반 성인 고정 시작량 10단위 참고. ';
 const suitable=r.confirmed&&!reasons.length&&(r.severe||stage===2&&p.duration&&a!==null&&a>=p.goal);
 const plan=suitable?insurance==='no'?'임상 후보 · 일반 급여 미충족':insurance==='unknown'||insurance==='combo'?'임상 후보 · 급여 확인 필요':'기저인슐린 시작 후보':acute?'응급/개별 치료 우선':existing?'현재 인슐린 유지/조절 평가':'표준 시작 용량 참고';
 const rx=acute||existing||unknownExisting?'신규 기저인슐린 고정용량 적용 금지':prod+' '+dose+' 단위 SC 하루 1회';
 const schedule='매일 같은 시간 (예: 취침 전). 100 U/mL는 농도, 투여량은 '+dose+' 단위. '+weight+'대안: '+alt+' — 둘 중 하나만 선택.';
 const titrate='매일 아침 공복혈당 확인, 시작 후 3일 이내 기록 검토. 일반 FBS 목표 80–130 mg/dL(개별화). 목표 초과가 3일 지속되고 저혈당 없으면 +2단위/3일 적정; 설명되지 않는 저혈당은 원인 확인 및 10–20% 감량 검토. HbA1c 3개월. Degludec은 최소 3–4일 간격으로 증량.';
 const next=acute?'급성 위기·인슐린 결핍 및 저혈당 우선 평가; 이 외래 용량표 적용하지 않음.':existing||unknownExisting?'현재 기저/식사 인슐린 단위, FBS/PP2·저혈당 확인 후 조절.':titrate;
 const medNames=(r.history||[]).map(k=>drugs[k]?.[0]||'미확인');
 const keep=medNames.length?'기존 경구제: '+medNames.join(' + ')+'. '+((r.history||[]).includes('su')?'Glimepiride(SU)는 저혈당 위험 때문에 감량/중단 검토. ':'')+((r.history||[]).includes('met')&&(p.metNo||p.g===null||p.g<45||p.dial||p.liver==='severe')?'Metformin XR은 신기능/금기 때문에 유지 여부 재평가. ':'안전한 기존 약제 유지 여부 검토. '):'신규 시작 시 기저인슐린 단독 경로를 우선 표시; 비인슐린 병용은 환자 상태 및 별도 급여에 맞춰 결정.';
 const pay=insurance==='no'?'급여 조건 미충족이 치료 금기는 아닙니다. 응급/인슐린 결핍이면 급여 때문에 치료를 지연하지 않음. 허가 범위 내 기준 외 투여 시 약값 전액 부담 가능. 안정적이면 급여 가능한 비인슐린 요법과 비교.':insurance==='combo'?'인슐린과 기존 경구 2제 병용은 인정 조합일 때만 급여. 최신 표 미확인으로 조합 확정하지 않음.':'';
 return {cov,insurance,prod,plan,rx,desc:acute||existing||unknownExisting?'':schedule,reasons,clinically,next,keep,pay,suitable,acute,existing};
}


function newInsulinRoute(p,r,ip){
 if(!ip.suitable){if(ip.reasons.length){ip.rx='신규 인슐린 용량 확정 전 확인 필요';ip.desc='안정적인 제2형 외래라면 기저 하루 1회, 식후 고혈당 동반 시 식사 인슐린 또는 혼합형을 평가합니다. 아래 누락 조건부터 확인하세요.';}return ip;}
 const f=p.f,pp=p.pp, highPP=pp!==null&&pp>=180, both=f!==null&&f>=180&&pp!==null&&pp>=250;
 if(highPP&&p.insPattern==='regular'&&p.w!==null){
  ip.plan='혼합형 인슐린 2회 시작 후보';
  ip.rx='NovoMix 30 (인슐린 아스파트 30/70) 아침 식전 6단위 + 저녁 식전 6단위 SC';
  ip.desc='식사 규칙적·2회 주사 선호, 식후 고혈당 동반. 기저인슐린이나 별도 식사 인슐린을 동시에 시작하지 않습니다. 국내 제품 초기 용량 참고. '+(both?'심한 공복·식후 고혈당으로 조기 재평가 필수.':'');
  ip.next='아침 식전·저녁 식전 혈당 매일 기록; 2–3일 이내 확인. 저혈당 시 해당 시간대 원인·앞선 주사 용량 평가. 식사 거르면 투약 계획 재평가. 혼합형 제품별 급여 확인.';
  if(ip.insurance==='yes')ip.cov=['초기 인슐린 수치 충족 · 혼합형 품목 확인','기저 단독 판정과 동일시하지 않음; 실제 혼합형 품목·병용 조건 확인.','no'];
 }else if(both&&p.insPattern==='multi'&&p.w!==null&&p.w>=45){
  const total=Math.floor(p.w*.3), basal=Math.floor(total/2), meal=total-basal, b=Math.floor(meal/3), lunch=Math.floor((meal-b)/2), d=meal-b-lunch;
  ip.plan='다회 인슐린 (MDI, 하루 4회) 검토 우선';
  ip.rx='Glargine U100 (란투스) '+basal+'단위 SC 취침 전 + Aspart (노보래피드) 아침 '+b+' / 점심 '+lunch+' / 저녁 '+d+'단위 식전 SC';
  ip.desc='보수적 TDD 0.3 U/kg/day = '+total+'단위/일, 기저 약 50%·식사 약 50%. 공복·식후 모두 현저히 높은 안정된 T2DM에서 다회요법 후보; FBS ≥180 및 PP2 ≥250은 이 도구의 선별 기준이지 지침의 절대 MDI 기준은 아닙니다. 고정 식사량·자가관리 가능 여부 전제.';
  ip.next='매 식전·취침 전 혈당/CGM, 식후 기록. 1–3일 이내 용량 재평가. 식사를 하지 않으면 해당 식사 용량을 투여하지 않음(별도 교정 처방 제외). 저혈당 시 해당 인슐린 감량 평가. HbA1c 약 3개월.';
  if(ip.insurance==='yes')ip.cov=['초기 인슐린 수치 충족 · MDI 조합 확인','기저/초속효성 병용 품목 조건 별도 확인.','no'];
 }else{
  ip.desc+=' 기저 단독은 공복혈당을 먼저 낮추는 방법입니다. '+(highPP?'식후혈당도 높아 식사 인슐린/GLP-1 또는 혼합형 강화 가능성이 있습니다. ':'')+'초속효성 인슐린을 처음부터 반드시 병용하는 것은 아닙니다. '+(p.insPattern==='unknown'?'MDI/혼합형 판단에는 식사·주사 여건과 FBS/PP2가 필요합니다.':'');
 }
 return ip;
}
function existingPlan(p,r){
 const a=p.unreliable?null:p.a, hasLow=r.low||!['none','unknown'].includes(p.recentLow), good=a!==null&&a<p.goal, repeated=p.repeated==='yes', fastOK=p.f!==null&&p.f>=80&&p.f<=130, ppOK=p.pp!==null&&p.pp<180;
 const names=xs=>xs.filter(Boolean).map(k=>drugs[k]?.[0]||'기타').join(' + ');
 const take=(title,rx,desc,next,cov=['기존 치료 급여 이력 확인','신규 시작 기준을 기존 치료에 재적용하지 않음.','no'], style='ok')=>({plan:title,rx,desc,next,cov,reasons:[],acute:style==='warn',clinically:title,insurance:'unknown',suitable:style==='ok',pay:'기존 급여 및 변경되는 약제의 급여는 구분하여 평가.',keep:'',style});
 const next='자가혈당 기록; 조절 후 2–3일 내 저혈당/혈당 확인, HbA1c 약 3개월.';
 if(p.type!=='t2'||p.emergency||p.cat||p.acute)return take('급성 상태/별도 당뇨 유형','외래 자동 용량 변경 금지','DKA/HHS·인슐린 결핍·급성질환 우선 평가.','즉시 상태에 맞춰 평가.',undefined,'warn');
 if(p.rawStage!==4){
  const h=r.history||[], meds=names(h);
  if(hasLow)return take('저혈당 원인 치료 및 감량 검토',h.includes('su')?'Glimepiride 감량/중단 검토':'현재 약제 및 식사량 재평가','혈당 저하 교정 후 원인 약제 확인. 저혈당 유발 약제가 없다면 다른 원인 평가.',next,undefined,'warn');
  if(!r.confirmed)return null;
  if(p.rawStage===5&&good&&!r.severe&&r.confirmed)return take('생활습관 유지','LSM 유지 · 약제 필요성 개별 평가','확진 T2DM에서는 심신장 보호 적응증 및 조기 약물치료 이득을 별도 평가.','HbA1c 3개월 재검.');
  if(good&&!r.severe&&h.length&&h.every(Boolean))return take('현재 약제 유지',meds||'생활습관 및 현재 치료 유지','저혈당·부작용 없으면 증량 불필요. HF/CKD/ASCVD 약제 적응증은 별도 평가.','HbA1c 안정 시 6개월, 생활습관 교육.');
  if(!r.severe&&a!==null&&a>=p.goal&&h.includes('met')&&p.metDose!==null&&p.metDose>0&&p.metDose<1000&&p.g!==null&&p.g>=45&&!p.metNo&&!p.dial&&p.liver==='normal'&&p.reviewed&&(p.rawStage===1||p.rawStage===2)){
   const d=Math.min(1000,p.metDose+500);
   return take('현재 Metformin 먼저 증량','Metformin XR '+p.metDose+' → '+d+' mg/day 저녁 식사와 함께','기존 '+meds+' 중 metformin만 조정. 위장관 내약성 확인 후 1–2주 간격으로 적정.','1–2주 내 내약성/혈당 확인, HbA1c 3개월.', ['기존 Metformin 용량 조정','제품별 허가 최대량 범위 내, 병용 급여 이력 별도.','no']);
  }
  if(p.rawStage===3&&!r.severe)return take('기존 복합요법 최적화',meds||'현재 성분과 용량 먼저 확인','3제 이상/GLP-1은 중복 계열 및 실제 용량·순응도 확인 후 변경. 임의로 4제 추가하지 않음.',next,undefined,'no');
  return null;
 }
 const k=p.insKind, bu=p.basalUnits, mb=p.mixB, md=p.mixD, bol=[p.bolusB,p.bolusL,p.bolusD], prod=p.currentProduct==='degludec'?'Degludec':'Glargine U100', oral=[p.insOral,p.insOral2].filter(Boolean), current=k==='mix'?'혼합형 '+(mb??'?')+' / '+(md??'?')+'단위 아침·저녁':prod+' '+(bu??'?')+'단위/일'+(k==='mdi'?' + 식사 인슐린 '+bol.map(n=>n??'?').join('/')+'단위':'');
 const valid=(k==='basal'||k==='mdi')&&bu!==null&&p.currentProduct!=='other'&&(k!=='mdi'||bol.every(n=>n!==null))||k==='mix'&&mb!==null&&md!==null;
 const unsafe=p.g===null||p.g<30||p.dial||p.liver!=='normal'||p.hypo||!valid;
 const out=(...args)=>{const x=take(...args);x.keep='현재: '+current+(oral.length?' + '+names(oral):'');return x;};
 if(hasLow){
  const reduce=n=>Math.max(1,Math.floor(n*.9));
  let rx='저혈당을 교정하고 시간대·원인 약제 확인 후 해당 용량 감량';
  if(valid&&!unsafe&&p.recentLow==='fast')rx=k==='mix'?'저녁 혼합형 '+md+' → '+reduce(md)+'단위 검토':prod+' '+bu+' → '+reduce(bu)+'단위/일 검토';
  if(valid&&!unsafe&&p.recentLow==='meal'&&k==='mdi'&&['B','L','D'].includes(p.meal)){const n=bol['BLD'.indexOf(p.meal)];if(n>0)rx='해당 식사 인슐린 '+n+' → '+Math.max(0,Math.floor(n*.9))+'단위 검토';}
  return out('저혈당 우선 · 증량 금지',rx,'원인 불명 저혈당에서 해당 인슐린 10–20% 감량 원칙. 식사량·SU 병용 여부 확인. 중증/반복 저혈당은 즉시 평가.',next,undefined,'warn');
 }
 if(!valid)return out('현재 인슐린 정보 필요','현재 주사 종류·각 단위 입력','기존 인슐린에 초회 10단위를 적용하지 않습니다.',next,undefined,'no');
 if(p.insReason==='deficient')return out('인슐린 결핍 경로','현재 인슐린 유지·개별 조절','인슐린 결핍/DKA 병력은 경구약으로 단순 전환하지 않습니다.',next,undefined,'no');
 if(unsafe||p.recentLow!=='none')return out('현재 용량 확인 후 조절','자동 증량/감량 보류','신기능·간기능·저혈당 여부가 확인되어야 용량 변경 가능합니다.',next,undefined,'no');
 if(p.insReason==='temporary'&&good&&fastOK&&ppOK&&repeated&&p.g!==null&&p.g>=45&&!p.metNo&&!oral.includes('met')&&!p.dial&&p.reviewed){
  return out('경구약 전환 단계 검토','Metformin XR 500 mg 저녁 QD 추가 후보 · 현재 인슐린 즉시 중단하지 않음','일시적 glucotoxicity 호전, 반복 혈당 목표 도달. 식사 인슐린부터 단계 감량을 검토하고, 기저 필요량을 추적해 감량하거나 중단 여부 결정. 인슐린 결핍 재평가.',next, ['경구약 전환 급여 확인','기존 인슐린·경구약 이력 및 전환 이유별 인정 조건 확인.','no']);
 }
 if(repeated&&p.f!==null&&p.f>130&&(!good||p.f>=180)&&k!=='mix'&&!(p.w!==null&&bu/p.w>=.5))return out('기저인슐린 증량',prod+' '+bu+' → '+(bu+2)+'단위 SC 하루 1회','반복 공복혈당 목표 초과, 저혈당 없음. 식사 용량은 우선 유지.',next);
 if(repeated&&fastOK&&p.pp!==null&&p.pp>=180&&!good){
  if(k==='basal'&&p.insPattern==='regular')return out('혼합형 BID 전환 또는 식사 인슐린 강화','현재 기저 유지 후 혼합형 2회 전환 용량 별도 설계','혼합형은 기존 인슐린 총량 기반 전환이며 신규 6+6 단위를 그대로 적용하지 않습니다.',next,undefined,'no');
  if(k==='basal')return out('기저 유지 · 식사 치료 강화',prod+' '+bu+'단위 유지 + (GLP-1 RA 적합하지 않을 때) Aspart 4단위 또는 기저의 10%를 가장 높은 식사 직전 SC 1회 추가 검토','ADA: GLP-1 RA 기반 치료를 먼저 고려; 저녁 bolus 추가 시 기저 감량 필요성 평가. A1c <8%라면 기저 4단위/10% 감량 고려. 현재 SU 감량·중단 검토.',next,undefined,'no');
  if(k==='mdi'&&['B','L','D'].includes(p.meal)){const n=bol['BLD'.indexOf(p.meal)];return out('해당 식사 인슐린 증량 검토','해당 식사 '+n+' → '+(n+1)+'단위 SC, 기저와 나머지 식사 용량 유지','같은 식사의 반복 PP2 목표 초과, 저혈당 없음. 다른 식사에는 적용하지 않음.',next);}
 }
 if(k==='mix'&&repeated&&!good&&(p.f>130||p.preDinner>130))return out('혼합형 용량 조절 검토','아침 투여량은 저녁 식전 혈당, 저녁 투여량은 다음날 공복혈당에 맞추어 조절','현재 혼합형 제품과 최근 최소 3회 혈당 확인 후 제품별 적정표 적용. 신환 용량 재적용 금지.',next,undefined,'no');
 if(good&&fastOK&&ppOK)return out('현재 인슐린 유지','현재 '+current+' 유지','저혈당 없음. 일시적 고혈당으로 시작했다면 단계적 단순화 가능성 평가. 인슐린 결핍이면 중단 금지.','자가혈당 계속, HbA1c 3–6개월.');
 return out('혈당패턴 추가 확인','현재 '+current+' 유지 후 조절 여부 재평가','단일 HbA1c만으로 기저/식사 용량을 증량하거나 중단하지 않습니다. 최근 3일 공복·식후 및 저혈당 기록 필요.',next,undefined,'no');
}

let lastReviewCandidate='';const f=E('dmForm');
const opts=(values,first)=>'<option value="'+first[0]+'">'+first[1]+'</option>'+values.map(k=>'<option value="'+k+'">'+drugs[k][0]+' ('+drugs[k][1]+')</option>').join('');
const oral=['met','lina','sita','dapa','empa','su','pio','glp','other'];
E('dmMed1').innerHTML=opts(oral,['','선택 필요']);E('dmMed2').innerHTML=opts(oral,['','선택 필요']);
for(const id of ['dmMed3','dmMed4','dmInsOral','dmInsOral2'])E(id).innerHTML=opts(oral,['','없음 / 미입력']);
E('dmCandidate').innerHTML=opts([...oral.slice(0,-1),'glp','ins'],['auto','자동 후보 선택']);
const val=id=>E(id).value, check=id=>E(id).checked;
const num=id=>{const el=E(id);return el.value===''||!el.validity.valid||!Number.isFinite(el.valueAsNumber)?null:el.valueAsNumber};
function verdict(id,label,[headline,detail,style]){
 const box=E(id);box.className='verdict'+(style?' '+style:'');box.replaceChildren();
 for(const [tag,cls,txt] of [['span','label',label],['strong','headline',headline],['p','',detail]]){const n=document.createElement(tag);n.className=cls;n.textContent=txt;box.append(n);}
}
function read(){return {type:val('dmType'),dx:val('dmDx'),a:num('dmA1c'),f:num('dmFbs'),pp:num('dmPp'),o:num('dmOgtt'),r:num('dmRandom'),goal:Number(val('dmGoal')),sym:check('dmSymptoms'),cat:check('dmCatabolic'),emergency:check('dmEmergency'),unreliable:check('dmA1cUnreliable'),mode:val('dmMode'),rawStage:val('dmMode')==='new'?0:Number(val('dmStage')),stage:val('dmMode')==='new'||val('dmStage')==='5'?0:Math.min(3,Number(val('dmStage'))),med1:val('dmMed1'),med2:val('dmMed2'),duration:check('dmDuration'),candidate:'auto',med3:val('dmMed3'),med4:val('dmMed4'),metDose:num('dmMetDose'),insPattern:val('dmInsPattern'),insKind:val('dmInsKind'),currentProduct:val('dmCurrentProduct'),basalUnits:num('dmBasalUnits'),bolusB:num('dmBolusB'),bolusL:num('dmBolusL'),bolusD:num('dmBolusD'),mixB:num('dmMixB'),mixD:num('dmMixD'),preDinner:num('dmPreDinner'),insOral:val('dmInsOral'),insOral2:val('dmInsOral2'),insReason:val('dmInsReason'),recentLow:val('dmRecentLow'),repeated:val('dmRepeated'),meal:val('dmMeal'),metNo:check('dmMetNo'),g:num('dmEgfr'),w:num('dmWeight'),dial:check('dmDialysis'),liver:val('dmLiver'),asc:check('dmAsc'),hf:check('dmHf'),ckd:check('dmCkd'),obesity:check('dmObesity'),hypo:check('dmHypo'),pancreas:check('dmPancreas'),acute:check('dmAcute'),reviewed:check('dmReviewed'),insProduct:val('dmInsProduct'),insExisting:val('dmInsExisting'),insReady:val('dmInsReady'),insException:val('dmInsException')}}
function renderDm(){
 const p=read();const follow=p.mode==='follow',oldIns=p.rawStage===4;E('dmFollowFields').hidden=!follow;E('dmPrevious').hidden=!follow||oldIns||p.stage===0;E('dmMed2Field').hidden=p.stage<2;E('dmMoreMeds').hidden=p.rawStage!==3;E('dmMetDoseField').hidden=![p.med1,p.med2,p.med3,p.med4].includes('met');E('dmCurrentIns').hidden=!oldIns;E('dmFollowPattern').hidden=!follow;E('dmBasalCurrent').hidden=!['basal','mdi'].includes(p.insKind);E('dmBolusCurrent').hidden=p.insKind!=='mdi';E('dmMixCurrent').hidden=p.insKind!=='mix';
 let r=evaluate(p);if(lastReviewCandidate&&r.candidate!==lastReviewCandidate){E('dmReviewed').checked=false;const c=document.getElementById('clinic-confirm-dmReviewed');if(c)c.value='';p.reviewed=false;r=evaluate(p);}lastReviewCandidate=r.candidate;const ins=r.candidate==='ins'&&p.type==='t2';E('dmInsFields').hidden=!ins&&!oldIns;E('dmInsReady').closest('label').hidden=oldIns;E('dmInsException').closest('label').hidden=oldIns;E('dmInsExistingField').hidden=p.stage!==3;E('dmReviewField').hidden=ins&&!oldIns;E('dmSelected').hidden=oldIns;E('dmSelected').textContent='자동 추천 후보: '+(ins?(p.insProduct==='degludec'?'Degludec (트레시바)':'Glargine (란투스)'):(drugs[r.candidate]?.[0]||'미선택'));E('dmReviewText').textContent=oldIns?'현재 약제 및 Metformin 신규 고려 시 알레르기·병용금기 없음 확인':(drugs[r.candidate]?.[0]||'추천 약제')+' 알레르기·병용 금기 없음 확인';const ip=follow&&p.type==='t2'&&!p.emergency&&!p.cat&&!p.acute?existingPlan(p,r)||(!oldIns&&ins?newInsulinRoute(p,r,insulinPlan(p,r)):null):oldIns?existingPlan(p,r):ins?newInsulinRoute(p,r,insulinPlan(p,r)):null;if(ip){r.cov=ip.cov;r.clinical=[ip.acute?ip.plan:ip.clinically,oldIns?'현재 인슐린 용량과 혈당패턴 기반 재평가.':r.severe?'ADA: HbA1c >10%, 혈당 ≥300, 증상/이화 상태에서 고려.':'임상 적응증과 보험 인정 조건은 구분.',ip.acute?'warn':'no'];r.action=[ip.plan,ip.reasons.length?'확인할 항목: '+ip.reasons.join(' · '):'치료 후보와 급여 판정은 아래 기준 참조.',ip.acute?'warn':ip.suitable&&ip.insurance==='yes'?'ok':'no'];r.dose=ip.rx;r.insulin=ip.pay||'기저인슐린은 식사 인슐린이 아님. 공복 목표 도달 후 A1c 미달 시 식사 인슐린/GLP-1 별도 강화 검토.';r.combo=ip.keep;r.follow=ip.next;}const invalid=[...f.querySelectorAll('input[type=number]')].some(i=>!i.closest('[hidden]')&&!i.validity.valid);
 if(invalid){r.action=['입력값 오류','숫자 입력의 허용 범위를 확인하십시오.','warn'];r.dose='자동 용량 제안 보류';r.cov=['입력값 오류','검사 범위 확인 후 재평가','warn'];}
 verdict('dmCoverage','건강보험 급여 (HIRA 일반원칙)',r.cov);
 verdict('dmClinical','임상 치료 권고',r.clinical);
 verdict('dmAction','처방 상태',r.action);const plan=E('dmPlan');plan.replaceChildren();const add=(tag,text,style='')=>{let e=document.createElement(tag);e.textContent=text;if(style)e.style.cssText=style;plan.append(e);};if(invalid){add('strong','입력값 확인 후 처방 후보 표시');}else if(ip){add('p',ip.plan,'font-weight:700;color:#315d57;margin:0 0 6px');add('div',ip.rx,'font-size:1.3rem;font-weight:750;margin:6px 0');if(ip.desc)add('p',ip.desc,'margin:6px 0');if(ip.reasons.length)add('p','필요 확인: '+ip.reasons.join(' · '),'font-size:.9rem;color:#6d572e');if(ip.pay)add('p',ip.pay,'font-size:.9rem');add('p',ip.keep,'font-size:.9rem');}else {add('strong','자동 추천: '+(drugs[r.candidate]?.[0]||'미선택'),'font-size:1.15rem');if(r.action[2]==='ok')add('p',r.dose,'font-size:1.15rem;font-weight:700');else add('p',r.action[1],'font-size:.95rem');}
 E('dmDxOut').textContent=r.diagnosis;E('dmGoalOut').textContent=p.type==='t2'?'< '+p.goal+'%':'개별화';
 E('dmDose').className='dose'+(r.action[2]==='ok'?'':r.action[2]==='warn'?' blocked':' neutral');E('dmDose').textContent=r.dose;
 E('dmCombo').textContent=r.combo;E('dmInsulin').textContent=r.insulin;E('dmComorbid').textContent=r.comorbid;E('dmFollow').textContent=r.follow;
 const entered=[p.a,p.f,p.pp,p.o,p.r].some(v=>v!==null)||p.dx==='confirmed'||p.type!=='t2'||p.emergency;
 E('dmEmr').value=entered&&!invalid?['[DM 평가 초안]','진단: '+r.diagnosis,'HbA1c '+(p.a??'미입력')+'%, FBS '+(p.f??'미입력')+', PP2 '+(p.pp??'미입력')+', OGTT '+(p.o??'미입력')+', random '+(p.r??'미입력')+' mg/dL; eGFR '+(p.g??'미확인')+'.'+(p.unreliable?' HbA1c 신뢰도 저하.':''),'급여: '+r.cov.slice(0,2).join(' / '),'임상: '+r.clinical.slice(0,2).join(' / '),'계획: '+r.action.slice(0,2).join(' / '),'처방 후보(확정 아님): '+r.dose,...(ip?[ip.desc,ip.pay,ip.keep,ip.reasons.join(' · ')]:[]),r.combo,r.comorbid,r.follow,'개별 허가 및 급여 확인 후 결정.'].join('\n'):'';
 E('dmCopy').disabled=!E('dmEmr').value;E('dmCopyStatus').textContent='';
}
f.addEventListener('input',renderDm);f.addEventListener('change',renderDm);f.addEventListener('submit',e=>e.preventDefault());f.addEventListener('reset',()=>queueMicrotask(renderDm));
E('dmCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(E('dmEmr').value);E('dmCopyStatus').textContent='복사 완료';}catch(e){E('dmEmr').focus();E('dmEmr').select();E('dmCopyStatus').textContent='선택 완료. Ctrl/Cmd+C로 복사하세요.'}});
if(window.ClinicInputUX)window.ClinicInputUX.register('dmPage',{form:'dmForm',result:'dmResults',verdicts:{coverage:'dmCoverage',clinical:'dmClinical',safety:'dmAction'},confirm:['dmDuration','dmReviewed'],risk:['dmEmergency','dmCatabolic','dmA1cUnreliable','dmMetNo','dmDialysis','dmHypo','dmPancreas','dmAcute'],build(t){const p=read(),r=evaluate(p);if(p.type!=='t2'||p.emergency||r.low)return;if(p.rawStage===4){t.require('dmInsKind','현재 인슐린 방식','clinical');t.require('dmEgfr','저혈당 위험 평가','safety');t.require('dmLiver','간기능','safety');t.require('dmRecentLow','최근 저혈당 여부','safety');if(['basal','mdi'].includes(p.insKind))t.require('dmBasalUnits','현재 기저 단위','clinical');if(p.insKind==='mdi')for(const id of ['dmBolusB','dmBolusL','dmBolusD'])t.require(id,'현재 식사별 단위','clinical');if(p.insKind==='mix')for(const id of ['dmMixB','dmMixD'])t.require(id,'현재 혼합형 단위','clinical');return;}if(p.mode==='follow'&&existingPlan(p,r))return;const req=t.require;if(!r.confirmed){req(['dmA1c','dmFbs','dmOgtt','dmRandom'],'진단 확인에 해당하는 검사 또는 확진 이력 필요','clinical','conditional',false);return;}if([1,2].includes(p.stage)){req('dmMed1','현재 복용 약제','coverage');if(p.stage===2)req('dmMed2','현재 두 번째 약제','coverage');}
if(r.candidate==='ins'){if(!p.unreliable&&p.a===null&&p.insException==='none')req('dmA1c','인슐린 일반 급여 평가','coverage');if(p.stage===3)req('dmInsExisting','기존 인슐린/주사제 여부','safety');req('dmInsReady','외래 시작 가능 여부','safety');req('dmEgfr','저혈당 위험과 신기능','safety');req('dmLiver','저혈당 위험 및 간기능','safety');}else if(r.action[2]==='warn'||r.action[2]==='ok'){req('dmEgfr','약제별 신기능/용량','safety');req('dmLiver','간기능','safety');req('dmReviewed',(drugs[r.candidate]?.[0]||'검토 약제')+' 알레르기/병용금기','safety', 'conditional',p.reviewed);if([1,2].includes(p.stage)&&r.candidate!=='glp')req('dmDuration','경구 치료기간','coverage');}}});
renderDm();
})();


});
