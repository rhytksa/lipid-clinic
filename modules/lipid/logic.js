ClinicModule.register("lipid",function(){

'use strict';
const $=id=>document.getElementById(id);
const form=$('form');
function assess(p){
 const valid=Number.isFinite(p.ldl)&&p.ldl>0&&p.ldl<=1000&&Number.isFinite(p.hdl)&&p.hdl>0&&p.hdl<=300;
 if(!valid)return {valid:false};
 const clinicalCount=p.risk+(p.hdl<40?1:0);
 const count=Math.max(0,clinicalCount-(p.hdl>=60?1:0));
 const d=p.disease, asc=['acs','cad','vascular','stroke'].includes(d),vascular=asc||d==='carotid';
 const threshold=d==='acs'?70:(['dm','cad','vascular'].includes(d)||p.extra==='yes')?100:count>=2?130:160;
 const coverage=p.ldl>=threshold;
 const coverageReason=d==='acs'?'현재 ACS':(['dm','cad','vascular'].includes(d)||p.extra==='yes')?'급여 인정 동반질환':count>=2?'급여 위험인자 2개 이상':'급여 위험인자 0–1개';
 const dmHigh=p.dmLong||p.dmOrgan||p.dmRisk||clinicalCount>0;
 const severeLDL=p.ldl>=190;
 const koreanGoal=d==='acs'||d==='cad'?55:vascular?70:d==='dm'?(dmHigh?70:100):clinicalCount>=2?130:160;
 const auto=severeLDL?Math.min(koreanGoal,100):koreanGoal;
 const goal=p.target==='auto'?auto:Number(p.target);
 const reduction=Math.max(vascular||severeLDL?50:0,Math.max(0,(1-goal/p.ldl)*100));
 const high=vascular||severeLDL||reduction>=50;
 let clinicalStatus='life',clinicalTitle='생활습관 교정 우선',clinical='현재 입력으로는 신규 스타틴이 일률적으로 권고되지 않습니다. 위험강화인자 및 전체 임상 위험에 따라 재평가하십시오.';
 if(d==='acs'||severeLDL){clinicalStatus='recommend';clinicalTitle='스타틴 치료 권고';clinical=d==='acs'?'ACS: LDL 수치와 별개로 조기 고강도 치료 권고.':'LDL-C ≥190: 이차성 원인 및 가족성 고콜레스테롤혈증 평가 후 최대 내약 스타틴 치료 권고.';}
 else if(vascular){clinicalStatus=p.ldl>=koreanGoal?'recommend':'consider';clinicalTitle=clinicalStatus==='recommend'?'스타틴 치료 권고':'스타틴 치료 고려';clinical='혈관질환 위험군: LDL 목표 및 임상 위험에 따라 투약 판단. 확립된 ASCVD에서는 LDL이 낮더라도 이차예방 치료를 평가합니다.';}
 else if(d==='dm'&&p.ldl>=70){clinicalStatus='recommend';clinicalTitle='스타틴 치료 권고';clinical='당뇨병 환자: 생활습관 교정과 함께 약물치료 권고. 유병기간과 표적장기손상에 따라 목표를 조절합니다.';}
 else if(d==='dm'&&(dmHigh||p.ldl>=55)){clinicalStatus='consider';clinicalTitle='스타틴 치료 고려';clinical='당뇨병 환자: LDL이 낮더라도 전반적인 심혈관 위험에 따라 투약을 고려합니다.';}
 else if(d==='none'&&p.ldl>=koreanGoal){clinicalStatus=p.lifestyle?'recommend':'consider';clinicalTitle=p.lifestyle?'스타틴 시작 권고':'스타틴 시작 고려 · 생활습관 교정';clinical=p.lifestyle?'생활습관 교정에도 위험군 목표 이상이므로 스타틴 시작을 권고합니다.':'저·중등도 위험군: 생활습관 교정을 우선 시행하고 LDL이 목표 이상이면 스타틴을 고려합니다. 급여 자체는 생활습관 선행기간과 무관합니다.';}
 else if(d==='none'&&(p.ldl>=Math.min(goal,auto)||(clinicalCount>=2&&p.ldl>=100))){clinicalStatus='consider';clinicalTitle='스타틴 치료 고려';clinical='기본 목표 미만이더라도 위험강화인자와 선택한 목표에 따라 약물치료를 고려할 수 있습니다.';}
 if(p.extra==='yes'&&d==='none'){if(!severeLDL){clinicalStatus='review';clinicalTitle='동반질환 재선택 필요';}clinical+=' 급여 동반질환이 선택되어 있으나 환자 분류가 없습니다. 해당 질환을 직접 선택해 임상 권고를 확인하십시오.';}
 if(p.extra==='yes'&&(d==='stroke'||d==='carotid'))clinical+=' 동반 급여질환의 상세 임상 목표도 별도 평가하십시오.';
 if(d==='dm'&&(p.dmOrgan||clinicalCount>=3))clinical+=' 고위험 DM은 LDL <55 목표를 선택적으로 고려할 수 있습니다.';
 if(d==='stroke'||d==='carotid')clinical+=' 뇌졸중/TIA 또는 무증상 경동맥질환 자체에는 급여 100 기준을 자동 적용하지 않았습니다.';
 let goalNote='임상 위험인자 '+clinicalCount+'개(고 HDL 차감 없음) · 급여 위험인자 '+count+'개. 임상 LDL 목표와 급여 기준은 별개입니다.';
 if(severeLDL)goalNote+=' LDL ≥190: 최대 내약 스타틴 권고. 자동 목표는 국내 위험군 목표와 ACC/AHA 2026 중증 고콜레스테롤혈증 참고 목표 중 낮은 값(최대 100)을 사용합니다. 추가 위험인자·FH가 있으면 <70 등을 별도 평가하십시오.';
 if(p.target!=='auto'&&goal>auto)goalNote+=' 선택한 목표가 자동 목표보다 높습니다. 재검토하십시오.';
 const needs=['recommend','consider'].includes(clinicalStatus);
 const caution=[],block=[],review=[];
 if(p.extra==='yes'&&d==='none')review.push('해당 동반질환을 직접 선택');
 if(p.target!=='auto'&&goal>auto)review.push('임상 목표 재검토');
 if(p.renal==='unknown')caution.push('신기능(CrCl) 확인');
 if(p.renal==='dialysis')review.push('유지투석 중 신규 시작 적합성 평가');
 if(p.hepatic==='unknown')caution.push('간기능(AST/ALT) 및 활동성 간질환 확인');
 if(p.hepatic==='caution')review.push('간경변 또는 간기능 이상 별도 평가');
 if(p.hepatic==='contra')block.push('활동성 간질환 또는 간기능 금기 소견 평가');
 if(p.frailty==='pregnancy')block.push('임신·수유 또는 임신 계획 관련 금기 평가');
 if(p.interactions==='yes')review.push('상호작용 가능 약제 복용 중: 병용 성분별 스타틴 선택·감량 또는 일시 중단 여부 결정');else if(p.interactions!=='no')caution.push('위 병용약 목록 확인');
 if(p.prior==='current')review.push('기존 스타틴 종류·용량·치료 전 LDL 및 급여 이력 확인');
 if(p.prior==='intolerance')review.push('스타틴 불내약·근병증 병력 평가');
 if(severeLDL)clinical+=' TSH, 담즙정체 등 이차 원인 및 FH 평가를 병행하십시오.';
 let dose='신규 스타틴 자동 제안 없음',rationale='',combo='현재 신규 약물의 일률적 시작 권고는 없습니다.',doseState='neutral';
 let actionTitle='생활습관 교정 및 추적',actionText='필요 시 추가 위험인자를 평가하고 지질검사를 추적하십시오.',actionClass='no';
 if(needs){
  const cautious=p.frailty==='frail',ros=p.renal!=='severe'&&p.renal!=='unknown';
  if(high&&!cautious){dose='Atorvastatin 40 mg PO QD';rationale='고강도 치료 후보. 개별 내약성과 국내 허가사항 확인.';if(ros)rationale+=' Rosuvastatin은 국내 권장 초회 5 mg에서 조절하며 고강도 20 mg은 적정 후 고려.';}
  else{dose=(ros?'Rosuvastatin 5 mg PO QD 또는 ':'')+'Atorvastatin '+(!cautious&&reduction>40?'20':'10')+' mg PO QD';rationale=cautious?'고령·쇠약 또는 근병증 위험: 낮은 용량에서 시작·조절.':'중강도 스타틴 초회 후보.';}
  if(p.renal==='severe')rationale+=' CrCl <30: rosuvastatin 금기.';
  if(p.renal==='moderate')rationale+=' CrCl 30–59: rosuvastatin 20 mg 사용 시 특별 주의.';
  if(high&&cautious)rationale+=' 고강도 목표에 필요한 최대 내약 용량 또는 병용을 평가.';
  combo='목표 미달 시 내약성·순응도·이차 원인을 확인 후 최대 내약 용량으로 조절하거나 Ezetimibe 10 mg QD 추가 고려. 복합제/병용 급여 별도 확인.';
  if(d==='acs')combo+=' ACS에서는 초기 병용도 고려 가능.';
  actionTitle=coverage?'스타틴 급여 처방 가능':clinicalStatus==='recommend'?'스타틴 치료 권고 · 초회 급여 미충족':'스타틴 시작 고려 · 초회 급여 미충족';
  actionText=(clinicalStatus==='recommend'?'아래 초회 후보 중 하나를 선택.':'임상적으로 투약을 선택할 경우 아래 후보 중 하나를 사용.')+' 생활습관 교정 병행. 시작/증량 4–12주 후 lipid profile 및 이상반응 평가, 목표 LDL-C <'+goal+' mg/dL.';
  actionClass=coverage?'ok':clinicalStatus==='recommend'?'ok':'no';doseState=clinicalStatus==='recommend'?'':'conditional';
  if(caution.length){actionTitle=coverage?'스타틴 급여 기준 충족 · 안전성 확인 후 시작':'안전성 확인 후 처방 검토';actionText=caution.join(' · ')+'. '+actionText;actionClass='no';doseState='conditional';rationale='조건부 후보 · '+rationale;combo='안전성 확인 후 '+combo;}
 }
 if(review.length||block.length){actionTitle=block.length?'안전성 문제로 처방 보류':'개별 평가 후 처방 결정';actionText=[...block,...review,...(needs?caution:[])].join(' · ')+'. 신규 자동 용량 제안은 하지 않습니다.';actionClass=block.length?'warn':'no';dose='신규 스타틴 자동 제안 보류';rationale=actionText;doseState=block.length?'blocked':'conditional';combo='개별 평가 후 병용 여부 판단.';}
 if(p.prior==='current'&&!block.length){actionTitle='기존 약제 유지·조정 평가';actionText='신규 처방 계산 대상이 아닙니다. '+actionText;}
 if(!coverage&&needs){actionText+=' 초회 급여 수치 미충족: 임상 필요성과 별개로 기존 급여 이력·개별 기준 및 환자 부담을 확인하십시오.';}
 if(needs&&coverage&&!review.length&&!block.length)actionText+=' 초회 급여 기준 충족(생활습관 교정 선행기간 조건 없음).';
 return {valid,count,threshold,coverage,coverageReason,goal,reduction,goalNote,clinicalStatus,clinicalTitle,clinical,dose,rationale,doseState,combo,asc,actionTitle,actionText,actionClass,needs,high};
}
function read(){return {ldl:$('ldl').valueAsNumber,hdl:$('hdl').valueAsNumber,risk:[...form.querySelectorAll('[name=risk]')].filter(x=>x.checked).length,disease:$('disease').value,extra:$('extra').value,dmLong:$('dmLong').checked,dmOrgan:$('dmOrgan').checked,dmRisk:$('dmRisk').checked,target:$('target').value,renal:$('renal').value,hepatic:$('hepatic').value,frailty:$('frailty').value,prior:$('prior').value,interactions:$('interactions').value,lifestyle:$('lifestyle').checked}}
function verdict(id,label,title,detail,kind,link){
 const el=$(id);el.className='verdict'+(kind?' '+kind:'');el.replaceChildren();
 const l=document.createElement('span');l.className='label';l.textContent=label;el.append(l);
 const h=document.createElement('strong');h.className='headline';h.textContent=title;el.append(h);
 if(detail){const t=document.createElement('p');t.textContent=detail;el.append(t);}
 if(link){const t=document.createElement('p');const a=document.createElement('a');a.href='#safetySection';a.textContent='처방 전 확인사항으로 이동';t.append(a);el.append(t);}
}
function render(){
 const p=read(),r=assess(p);
 $('dmFields').classList.toggle('hide',p.disease!=='dm');
 $('copyStatus').textContent='';
 for(const k of ['count','threshold','goal','reduction'])$(k).textContent='—';
 $('copy').disabled=!r.valid;
 if(!r.valid){verdict('coverage','건강보험 급여 (초회 LDL 수치 기준)','LDL-C · HDL-C 입력 필요','','');verdict('clinical','임상 치료 권고','판정 대기','','');verdict('action','지금 어떻게 할까요?','판정 대기','','');$('goalNote').textContent='임상 목표치는 보험 급여 시작 수치와 다릅니다.';$('dose').className='dose neutral';$('dose').textContent='검사 수치 입력 후 표시됩니다.';$('combo').textContent='목표 미달 시 증량 또는 병용을 고려합니다.';$('emr').value='';return;}
 $('count').textContent=r.count+'개';$('threshold').textContent='≥ '+r.threshold;$('goal').textContent='< '+r.goal;$('reduction').textContent=Math.ceil(r.reduction)+'%';
 const coverageTitle=r.coverage?(r.doseState==='blocked'?'급여 기준 충족 · 현재 처방 보류':p.prior==='current'?'초회 급여 수치 기준 충족':r.dose.includes('보류')?'급여 기준 충족 · 처방 개별 평가':'스타틴 급여 기준 충족 · 급여 처방 가능'):'초회 급여 기준 미충족';
 const coverageDetail='치료 전 LDL-C '+p.ldl+' mg/dL '+(r.coverage?'≥':'<')+' '+r.threshold+' mg/dL ('+r.coverageReason+'). '+(r.coverage?'허가 범위 내 단일 스타틴 급여 가능. 생활습관 교정은 병행 권장(선행기간 조건 없음).':'이 일반원칙의 초회 기준에는 해당하지 않음. 기존 급여 이력 및 개별 약제 기준 확인.');
 verdict('coverage','건강보험 급여 (초회 LDL 수치 기준)',coverageTitle,coverageDetail,r.coverage?'ok':'warn');
 verdict('clinical','임상 치료 권고',r.clinicalTitle,r.clinical,r.clinicalStatus==='recommend'?'ok':'no');
 verdict('action','오늘의 치료 계획',r.actionTitle+(r.needs&&!['blocked','neutral'].includes(r.doseState)&&!r.dose.includes('보류')?' · '+r.dose:''),r.actionText,r.actionClass,r.needs&&r.actionClass!=='ok');
 $('goalNote').textContent=r.goalNote;
 $('dose').className='dose'+(r.doseState?' '+r.doseState:'');
 $('dose').replaceChildren();const strong=document.createElement('strong');strong.textContent=r.dose;$('dose').append(strong);
 if(r.rationale){const para=document.createElement('p');para.textContent=r.rationale;$('dose').append(para);}
 $('combo').textContent=r.combo;
 $('emr').value='[Dyslipidemia 평가 초안]\n치료 전 LDL-C '+p.ldl+', HDL-C '+p.hdl+' mg/dL. 급여 위험인자 '+r.count+'개. '+coverageTitle+' (LDL ≥'+r.threshold+' 기준).\n임상: '+r.clinicalTitle+' / 목표 LDL-C <'+r.goal+' mg/dL, 필요 감소율 약 '+Math.ceil(r.reduction)+'%. '+r.clinical+'\n계획: '+r.actionTitle+'. '+r.actionText+'\n처방 후보(확정 아님): '+r.dose+'. '+r.rationale+'\n'+r.combo+'\n시작 또는 용량 조정 시 4–12주 뒤 lipid profile 및 이상반응 재평가. 최종 처방 및 급여 확인 필요.';
}
form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('reset',()=>queueMicrotask(render));$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('emr').value);$('copyStatus').textContent='복사 완료';}catch(e){$('emr').focus();$('emr').select();$('copyStatus').textContent='기록을 선택했습니다. Ctrl/Cmd+C로 복사하세요.';}});render();

});
