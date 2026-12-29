(function(){'use strict';
const f=(x,d=1)=>Number(x.toFixed(d)).toLocaleString('en-US',{maximumFractionDigits:d});
function evaluate(s){
const cards=[],missing=new Set(),notes=[],add=(title,rx,next,state='ok',why='')=>cards.push({title,rx,next,state,why});
const req=(...a)=>a.forEach(x=>missing.add(x));
const na=s.na,k=s.k,g=s.glucose,abNa=na!==null&&(na<135||na>145),abK=k!==null&&(k<3.5||k>5),neuro=['neuro','both'].includes(s.sym),ecg=['ecg','both'].includes(s.sym),shock=s.volume==='shock',renal=s.aki==='yes',stable=s.sym==='no',both=abNa&&abK;
if(s.invalid.length)return {cards:[{title:'입력 범위 오류',rx:'입력한 수치를 확인하세요.',next:'오류 수정 후 계산',state:'hold',why:s.invalid.join(', ')}],missing:new Set(s.invalid),notes};
if(na===null&&k===null){add('검사값을 입력하세요','Na 또는 K 하나만 입력해도 됩니다.','', 'hold');return {cards,missing,notes};}
if(!s.sym&& (abNa||abK))req('sym');
if(shock)add('저관류/쇼크 · 우선 처치','등장성 crystalloid (NS/LR 등) 500 mL IV <15분은 일반 성인 소생 참고; 심부전/신부전/울혈은 소량 분할 및 즉시 재평가.','각 bolus 직후 혈압·관류·폐울혈 평가, 전해질 재검','urgent','원인별 응급 소생 우선. D5W를 쇼크 소생액으로 사용하지 않음.');
if(both)notes.push('Na와 K 동시 이상: K 보충도 Na 상승에 기여합니다. 두 카드의 수액을 그대로 합산하지 말고 단일 교정 계획과 재검으로 조정합니다.');
if(abNa){
 if(g===null)req('glucose');
 if(g!==null&&g>=250){add('Na · 고혈당 동반','고혈당 교정 및 DKA/HHS 평가 우선. Na 단독 수액 자동 계산 제외.','혈당·전해질·삼투압 및 케톤/산염기 신속 검사',neuro||shock?'urgent':'hold','고혈당 관련 Na 변화: 1.6 mmol/L/혈당 100 mg/dL 보정 참고 '+f(na+1.6*((g-100)/100))+'; 심한 고혈당에서는 오차 큼.');}
 else if(na>145){
  if(!s.volume)req('volume');if(!s.aki)req('aki');
  if(s.weight===null)req('weight');if(!s.tbw)req('tbw');if(!s.oral)req('oral');
  let calc=null;if(s.weight!==null&&s.tbw){const tbw=s.weight*Number(s.tbw),target=Math.max(145,na-8),def=tbw*(na/140-1),first=tbw*(na/target-1);calc={tbw,target,def,first,rate:Math.round(first*1000/24)};notes.push('고Na free-water deficit = TBW × (Na/140−1). 1일 목표 = max(145, Na−8); 목표까지 필요한 양 = TBW × (Na/목표−1). 이는 순수 수분 부족량으로 유지·진행손실 제외.');}
  const why=calc?'목표 Na '+f(calc.target)+' / 24h; 총 결핍 '+f(calc.def,2)+' L (140까지); 첫 24h 순수 수분 '+f(calc.first*1000,0)+' mL.':'체중과 TBW 비율 입력 시 수분 결핍량과 속도 계산.';
  if(shock)add('고Na '+na,'혈역학 안정 전 free-water 교정 속도 산출 보류.','소생 후 Na·혈압·소변량 재평가','urgent',why);
  else if(neuro||na>=160||s.duration==='acute'||ecg)add('고Na '+na+' · 고위험','중증/급성·증상성 고Na: 감시하 원인별 교정 (급성 sodium load/DI 등). 아래 결핍량은 참고만, 고정 수액 금지.','Na 2시간 이내 및 소변량·의식 확인','urgent',why);
  else if(renal||s.volume==='high'||s.volume==='low')add('고Na '+na,s.volume==='low'?'저혈량 교정: 등장성 crystalloid 우선 필요 여부 평가 후 free water 전환.':s.volume==='high'?'과혈량: D5W + loop diuretic 여부 개별 결정; 고정속도 금지.':'AKI/핍뇨: 수액 과부하/투석 필요성 평가; 고정속도 금지.','2–4시간 후 Na·Cr·소변량·체액 상태 재검','hold',why);
  else if(g===null||!stable||s.volume!=='normal'||s.aki!=='no'||!calc||!s.oral||both)add('고Na '+na,'정상혈량·신기능 보존·안정적 환자에서 경구/경관 free water 또는 D5W.', 'Na 2–4시간 후 재검하여 속도 조절','hold',why+(calc?' · D5W 수분결핍분 환산 '+f(calc.rate,0)+' mL/h (조건 충족 전 처방 아님).':''));
  else add('고Na '+na,s.oral==='yes'?'경구/경관 free water '+f(calc.first*1000,0)+' mL/24h 분할 (IV 필요 시 D5W '+calc.rate+' mL/h 대안)':'D5W IV '+calc.rate+' mL/h (24h 목표 수분량 '+f(calc.first*1000,0)+' mL)','Na 2–4시간 후 첫 재검; 이후 2–4시간마다 안정화까지 조절','ok',why+' 유지량·진행 손실은 별도 반영. 24h 감소 최대 10–12, 시간당 0.5 이하를 보수적으로 적용; 빠르면 감속.');
 }else{
  if(s.osm===null)req('osm');if(!s.volume)req('volume');if(!s.aki)req('aki');
  const d=s.prevNa===null?null:na-s.prevNa;
  const limit=8;const delta=d!==null?' · 24h 변화 '+f(d)+' mmol/L':'';
  notes.push('저Na: 초기 증상성 목표 +4–6 mmol/L; 장기간/불명 및 ODS 위험 미확인 포함 보수적 24h +8 이하. K 보충 포함 전체 상승량 감시.');
  if(d!==null&&d>=limit){add('저Na '+na+' · 과교정 위험','Na 상승 치료 중단·즉시 담당의 평가. D5W ± desmopressin 재하강 프로토콜 검토.','Na 1–2시간 이내 재검, 시간당 소변량 측정','urgent','24시간 상승 '+f(d)+' mmol/L.');}
  else if(neuro&&na<=130&&(s.osm===null||s.osm<275)){add('증상성 저Na '+na,'3% NaCl 100 mL IV 10분 bolus (중증 증상성 저삼투 저Na로 판단 시). 증상/Na 확인 후 필요시 반복, 총 3회 이내 초기 프로토콜.','첫 투여 후 1시간 Na, 반복 전 평가; 급성 중증은 초기 매시간, 안정화 후 4–6시간 간격','urgent','초기 +4–6 도달·증상 개선 시 bolus 중단. 혈당/삼투압 즉시 검사; 응급 치료 지연 금지. 24h +8 이하'+delta+'.');}
  else if(shock)add('저Na '+na,'소생 우선, 이후 Na 교정 속도 재평가.','Na 2시간 이내 재검','urgent','저혈량 회복 후 수분 이뇨로 급상승 가능.');
  else if(s.osm!==null&&s.osm>=275)add('저Na '+na+' · 비저삼투','3%/NS를 Na 수치만으로 투여하지 않음. 고혈당·가성저Na·삼투성 물질 감별.'+(neuro?' 경련/의식 저하 즉시 응급 평가.':''),'혈청 osmolality·혈당·직접 ISE 등 원인 검사',neuro?'urgent':'hold');
  else if(na<=120||ecg||neuro||!stable||g===null||s.osm===null||!s.volume||s.aki!=='no'||both){add('저Na '+na,na<=120?'중증 저Na: 감시하 원인별 교정. 증상 없다고 3% 자동 시작하지 않음.':'저삼투 저Na 여부·체액 상태 확인 후 치료 선택.','Na 2–4시간 이내 재검, 변화/소변량 확인',na<=120||neuro||ecg?'urgent':'hold','24시간 상승 +8 이하'+delta);}
  else if(s.volume==='low'){if(s.weight===null){req('weight');add('저혈량 저Na '+na,'0.9% NaCl 0.5–1 mL/kg/h (체중 입력 시 계산).','Na 4시간 후; 급격한 이뇨 시 2시간마다','hold');}else add('저혈량 저Na '+na,'0.9% NaCl IV '+f(s.weight*.5,0)+' mL/h 초기 (0.5–1 mL/kg/h 범위 '+f(s.weight*.5,0)+'–'+f(s.weight,0)+')','Na 4시간 후; 소변량 급증 시 2시간마다 검사','ok','혈량 회복 후 감량/중단; +8/24h 이하'+delta);}
  else if(s.volume==='normal'&&s.siadh==='yes')add('SIADH 저Na '+na,'총 수분 제한 500–1,000 mL/24h 범위, 초기 800 mL/day 참고 (IV 포함); 원인약 조정.','Na 4–6시간 후 및 I/O 확인','ok','저용질·부신/갑상선 감별 완료 조건; 치료 반응 따라 조정.');
  else if(s.volume==='normal')add('정상혈량 저Na '+na,'SIADH 확정 시 총 수분 제한 우선. 미확정이면 urine osm/Na, cortisol·TSH 등 원인 검사.','Na 4–6시간 후','hold','SIADH에는 0.9% NaCl이 악화시킬 수 있음.');
  else add('과혈량 저Na '+na,'총 수분 제한 800–1,000 mL/day 초기 참고; HF/간경변 등 원인별 loop diuretic.','Na 4–6시간, I/O·Cr·혈압 추적','hold','이뇨 용량은 현재 약제·혈압·울혈에 따라 결정.');
  if(s.uosm!==null)notes.push(s.uosm<=100?'Urine osm ≤100: 과다수분/저용질 고려.':s.una!==null&&s.una<=30?'Urine Na ≤30: 유효순환혈량 감소 고려.':'Urine osm >100: SIADH/약물/부신 등 감별; urine Na 및 체액 상태 해석.');
 }
}else if(na!==null)add('Na '+na+' · 정상','Na 교정 불필요.','임상 경과에 따라 재검');
if(abK){
 if(k<3.5){
  if(!s.aki)req('aki');if(!s.oral)req('oral');if(!s.volume)req('volume');
  const why='Mg/Cr·소변량 및 원인약 확인; KCl IV push 금지. 국내 KCl-40은 4시간 이상 희석 투여 기준. 케이콘틴 600 mg ≈ 8 mEq/정, 통상 2–5정/day 분할.';
  if(k<=2.5||ecg){add('저K '+k+' · 응급','ECG·연속 심전도 감시, 신기능/소변량 즉시 평가. 응급 KCl IV는 모니터 가능한 병원 프로토콜; 표준 참고 5–10 mEq/15–30분 (AAFP, 국내 일반 주사 허가와 다름).','K 2–4시간 간격, ECG 및 Mg 추적','urgent',why);}
  else if(shock||renal||s.volume==='high'||!stable||s.aki!=='no'||!s.volume||!s.oral||both){add('저K '+k,'경구 KCl 또는 희석 IV KCl은 신장·소변량/전해질 동시 이상 확인 후. 고정 용량 자동 산출 제외.','K·Mg·Cr 2–4시간 후','hold',why);}
  else if(s.oral==='yes'){const daily=k<3?4:2;add('저K '+k,'KCl 600 mg 서방정 1회 '+(daily===4?'2정 (16 mEq)':'1정 (8 mEq)')+' PO BID 후보 (총 '+daily+'정/day, 약 '+daily*8+' mEq/day)','첫 투여 4시간 후 K·Mg 재검; 남은 용량은 결과 후 결정','ok',why+' 식사 직후 그대로 삼킴.');}
  else add('저K '+k,'KCl 20 mEq + 0.9% NS 최종 500 mL IV 4시간 (125 mL/h, 5 mEq/h).','주입 종료 시 K·Mg·Cr, 필요시 2–4시간 간격','ok',why+' 말초 주입 농도 40 mEq/L; 조제·펌프·정맥로 확인. 다른 수액과 합산.');
 }else if(k>5){
  if(!s.confirm)req('confirm');if(!s.oral)req('oral');
  const kg=s.kglucose??s.glucose;
  if(k>=6.5||ecg||k>=6){if(kg===null)req('kglucose');let severe=k>=6.5||ecg;
   const tx=severe?'응급 ECG·연속 감시. 고K에 합당한 ECG 변화 있으면 10% calcium gluconate 30 mL IV 10분 (UKKA; 심정지/직전에는 calcium chloride 10 mL 5분 별도). 실제 중증 고K 또는 ECG 변화가 고K에 합당할 때 regular insulin 10 U IV + glucose 25 g IV.':'긴급 ECG/재검; K 6.0–6.4 지속 시 insulin 10 U IV + glucose 25 g 병원 감시하 고려.';
   const extra=kg===null?'투여 직전 혈당 확인; <126 mg/dL이면 D10W 50 mL/h ×5h 추가.':kg<126?'현재 혈당 '+kg+' → D10W 50 mL/h ×5h 추가 (초기 insulin-glucose 이후).':'현재 혈당 '+kg+' → 예방적 D10 추가 여부 혈당 추적에 따라 결정.';
   add('고K '+k+(severe?' · 응급':' · 중등도'),tx,'K 1·2·4·6·24h; 혈당 0·30·60·90·120·180·240·300·360분 (인슐린 투여 후)','urgent',extra+' 용혈 재검 병행, 위험 시 치료 지연 금지. K 제거(SZC/이뇨/투석) 별도; 핍뇨·불응 시 투석 평가.');
   if(s.oral==='yes'&&s.confirm==='yes')notes.push('지속 고K 제거 보조: SZC(로켈마) 10 g PO TID 교정기 24–48h, 필요시 최대 72h 참고; 응급 단독 사용 금지, 부종·Na 부하·약물 간격(2시간) 고려. 국내 급여 미검증.');
  }else if(k>=5.5){add('고K '+k+' · 경도',s.confirm==='yes'?'K 보충제·원인약 중단/조정 검토. 지속적 고K에서 '+(s.oral==='yes'?'SZC 10 g PO TID 24–48h 교정기 후보 (정상화 즉시 감량/중단).':'경구 가능 여부 확인 후 K binder 고려.'):'용혈 없는 혈액으로 재검 먼저; 실제 고K 확인 전 binder 자동 시작하지 않음.','입원 중 4–6시간 이내 K·Cr 재검, 악화/증상 시 즉시 ECG','hold','SZC는 응급 단독치료 아님; Na 부하/부종, 약물 간격 및 국내 급여 미검증. RAASi는 임상적 필요에 따라 조정.');}
  else add('K '+k+' · 경계 상승','용혈 가능성 및 약제·신기능 확인. 응급 K 저하 치료는 수치만으로 시작하지 않음.','K·Cr 당일 또는 상태에 따라 조기 재검','hold');
 }
}else if(k!==null)add('K '+k+' · 정상','K 교정 불필요.','임상 경과에 따라 재검');
if(neuro&&!(na!==null&&(na<=130||na>145))||ecg&&!abK){add('중증 증상 · 원인 평가','현재 전해질 수치만으로 응급 증상 설명 불가. 즉시 응급 평가.','ECG·의식·혈당·전해질 즉시 확인','urgent');}
return {cards,missing,notes};
}
ClinicModule.register('electrolyte',function(){
const out=k=>document.getElementById('electrolyte'+k),q=k=>document.getElementById('electrolyte-'+k),form=out('Form'),v=k=>q(k).value,n=k=>{let e=q(k);return e.value!==''&&e.validity.valid&&Number.isFinite(e.valueAsNumber)?e.valueAsNumber:null;};
const nums=['na','k','glucose','weight','osm','uosm','una','prevNa','kglucose'],sels=['sym','aki','volume','tbw','duration','ods','siadh','oral','confirm'];
const node=(tag,t,cls)=>{let e=document.createElement(tag);e.textContent=t;if(cls)e.className=cls;return e;};
function render(){
const na=n('na'),k=n('k'),naAb=na!==null&&(na<135||na>145),kAb=k!==null&&(k<3.5||k>5);
out('Extra').hidden=!(naAb||kAb);out('NaFields').hidden=!naAb;out('HighNa').hidden=!(na!==null&&na>145);out('LowNa').hidden=!(na!==null&&na<135);out('Oral').hidden=!(kAb||na!==null&&na>145);out('HighK').hidden=!(k!==null&&k>5);
const s={invalid:[]};for(const k of nums){const hidden=q(k).closest('[hidden]');s[k]=hidden?null:n(k);if(!hidden&&q(k).value!==''&&!q(k).validity.valid)s.invalid.push(k);}for(const k of sels)s[k]=q(k).closest('[hidden]')?'':v(k);
const result=evaluate(s);
for(const k of [...nums,...sels]){q(k).removeAttribute('data-missing');if(result.missing.has(k))q(k).setAttribute('data-missing','true');}
const cards=result.cards.map(c=>{const e=node('div','','ely-card');e.dataset.state=c.state;e.append(node('h3',c.title),node('p',c.rx,'rx'),node('p',c.next?'재검: '+c.next:'','next'));if(c.why)e.append(node('p',c.why,'ely-note'));return e;});out('Plans').replaceChildren(...cards);
const alert=out('Alert');alert.replaceChildren();alert.className='ely-note';if(naAb&&kAb)alert.append(node('p','Na/K 동시 이상: 수액 처방을 단순 합산하지 마세요.'));const labels={sym:'응급 증상',aki:'신기능·소변량',volume:'체액 상태',weight:'체중',tbw:'TBW 비율',glucose:'혈당',osm:'혈청 osmolality',oral:'경구/경관 가능 여부',confirm:'용혈 없는 재검',kglucose:'응급치료 전 혈당'};if(result.missing.size){alert.append(node('p','계산에 필요한 추가 입력:'));for(const k of result.missing){const b=node('button',labels[k]||k);b.type='button';b.style.cssText='margin:3px;padding:5px 8px';b.onclick=()=>{q(k).scrollIntoView({block:'center',behavior:'smooth'});q(k).focus({preventScroll:true});};alert.append(b);}}
out('Details').replaceChildren(...result.notes.map(t=>node('p',t)));
out('Emr').value=['[전해질 초기 교정 후보]',...result.cards.flatMap(c=>[c.title,c.rx,c.next?'재검: '+c.next:'',c.why]),...result.notes].filter(Boolean).join('\n');
}
form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));out('Copy').onclick=async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='직접 복사하세요.';}};render();
});
})();