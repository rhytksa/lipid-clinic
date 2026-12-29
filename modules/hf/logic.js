ClinicModule.register("hf",function(){


(function(){
'use strict';
const E=id=>document.getElementById(id);
const med={arni:'Sacubitril/valsartan',ena:'Enalapril',val:'Valsartan',biso:'Bisoprolol',carv:'Carvedilol IR',spiro:'Spironolactone',eple:'Eplerenone',fine:'Finerenone',dapa:'Dapagliflozin',empa:'Empagliflozin',other:'기타 / 미확인',none:'없음'};
function assessHF(p){
 const ef=p.ef, prior=p.priorEf, known=ef!==null;
 const imp=known&&prior!==null&&prior<=40&&ef>40;
 const classic=!known?'—':imp?'HFimpEF (AHA)':ef<=40?'HFrEF':ef<50?'HFmrEF':'HFpEF';
 const esc=!known?'—':(ef<50?'HFrEF (<50%)':'HFpEF (≥50%)')+(imp?' · EF 개선 이력':'');
 const sym=p.nyha!==null&&p.nyha>=2&&p.nyha<=4;
 const confirmed=p.dx==='confirmed'&&known;
 const stable=p.stage==='stable';
 const severe=p.red||(p.bp!==null&&p.bp<90)||(p.hr!==null&&p.hr<40)||(p.k!==null&&(p.k>=6||p.k<2.5))||(p.na!==null&&p.na<120);
 const lowBP=p.bp===null||p.bp<100||p.hypo;
 const hasLabs=p.g!==null&&p.k!==null&&p.bp!==null&&p.hr!==null;
 const reduced=known&&ef<=40, escReduced=known&&ef<50, foundation=reduced||imp||escReduced;
 const highK=p.k===null||p.k>=5;
 const baseBlock=[];
 if(!confirmed)baseBlock.push('객관적 HF 진단 및 EF 확인');
 if(!stable)baseBlock.push('안정적 만성 HF 상태 확인');
 if(!sym&&!imp)baseBlock.push('NYHA II–IV 등 적응증 및 증상 평가');
 if(!hasLabs)baseBlock.push('SBP/HR/eGFR/K 필수 입력');
 if(p.volume==='unknown')baseBlock.push('울혈/체액 상태 확인');
 if(p.volume==='depleted')baseBlock.push('저혈량 교정 후 재평가');
 if(p.aki)baseBlock.push('AKI·급성질환·금식/수술: 신규/증량 보류');
 if(p.dial)baseBlock.push('투석 환자: 개별 전문의 평가');
 if(p.liver)baseBlock.push('임신·중증 간장애 등 금기 평가');
 if(!p.reviewed)baseBlock.push('품목 허가·금기·상호작용 확인');
 if(p.invalid)baseBlock.push('입력 범위 오류');
 if(p.bp!==null&&p.dbp!==null&&p.dbp>=p.bp)baseBlock.push('혈압 입력값 확인');
 if(severe)baseBlock.push('응급 평가 우선');
 if(p.k!==null&&p.k<3.5)baseBlock.push('저칼륨 교정/원인 평가');
 const yes=(head,detail)=>[head,detail,'ok'], no=(head,detail)=>[head,detail,'no'], warn=(head,detail)=>[head,detail,'warn'];
 let arCov=no('확인 필요','HF 확진, EF, NYHA 및 병용조건 확인');
 let sgCov=no('확인 필요','HF 확진, EF, NYHA 및 당뇨병 여부 확인');
 if(confirmed&&stable&&p.nyha!==null){
   if(!sym||ef>40)arCov=no('신규 급여 기준 미충족','확인한 고시: EF ≤40% 및 NYHA II–IV. HFimpEF의 유지 급여/기존 이력 별도 확인.');
   else if(p.standard||p.bb!=='none'&&p.bb!=='other'||p.mra!=='none'&&p.mra!=='other')arCov=yes('급여 조건 충족 (조건부)','고시 2023-120: EF ≤40%, NYHA II–IV, BB/MRA 등 표준치료와 병용. ACEi/ARB 동시투여 불인정. 현재 입력상 병용 근거 있음.');
   else arCov=no('표준치료 병용 조건 미충족/미확인','EF/NYHA 충족. 현재 BB/MRA 없음 또는 미확인. Entresto는 BB/MRA 등 표준치료와 병용할 때 급여 인정 (고시 2023-120). ACEi/ARB 병용 불인정.');
   if(p.diabetes==='yes')sgCov=no('당뇨 급여 별도 확인','T2DM은 당뇨병용제 일반원칙 및 개별 고시 적용; DM 탭 참고.');
   else if(p.diabetes==='unknown')sgCov=no('당뇨 여부 확인 필요','비당뇨 HF 고시 적용 여부 확인.');
   else if(!sym)sgCov=no('신규 급여 기준 미충족','비당뇨 만성 HF NYHA II–IV 필요.');
   else if(reduced)sgCov=p.stableStd?yes('급여 조건 충족 (조건부)','EF ≤40% 및 안정적 표준치료; HF 허가 품목/신기능 최종 확인.'):no('안정적 표준치료 확인 필요','EF ≤40%: 안정 용량의 RAASi + BB/MRA 등 표준치료 필요.');
   else if(!p.signs)sgCov=no('증상 및 징후 확인 필요','EF >40%: 증상·징후 및 아래 객관적 조건 필요.');
   else if(p.admit||(p.echo&&((p.nt!==null&&p.nt>=125)||(p.bnp!==null&&p.bnp>=35))))sgCov=yes('급여 조건 충족 (조건부)','EF >40%, 증상/징후 + '+(p.admit?'12개월 내 HF 응급실/입원':'객관적 심장 이상 및 NP 기준')+'; HF 허가 품목 최종 확인.');
   else sgCov=no('추가 근거 확인 필요','EF >40%: 객관적 구조·기능 이상/충만압 증가(NT-proBNP ≥125 또는 BNP ≥35) 또는 12개월 내 악화 응급실/입원 확인.');
 }
 let clinical=!confirmed?no('진단 평가 우선','EF 단독으로 HF 진단 불가. 심초음파/NP 및 원인 평가.'):imp?yes('HFimpEF · 기존 GDMT 유지','기존 EF ≤40%, 현재 >40%. 회복해도 임의 중단 금지. EF 개선 ≥10%p 조건은 별도 universal definition 참조.'):!sym?no('무증상/NYHA 미확인','Stage B 또는 치료된 HF 등 구분, 기존 요법 검토.'):foundation?yes('4 pillars GDMT 권고','RAASi/ARNI + 근거 BB + MRA + SGLT2i. ESC 2026은 EF <50%를 HFrEF로 분류; EF 41–49%에서 국내 허가/근거·급여 차이 확인.'):yes('HFpEF: SGLT2i + MRA 중심','ESC 2026: 증상성 HF에 SGLT2i/MRA 권고. 울혈 및 동반질환 관리. ARNI/BB 신규는 개별 적응증.');
 if(p.stage==='acute')clinical=warn('비대상성 HF: 급성 치료 우선','울혈/관류, ECG·troponin, 신기능/전해질 및 유발 원인 평가. 혈역학 안정 후 GDMT 재평가.');
 if(severe)clinical=warn('응급 평가 필요','저관류/심한 활력 또는 전해질 이상: 외래 증량보다 응급 처치 우선.');
 const action=baseBlock.length?warn('신규·증량 보류',baseBlock.join(' · ')):yes('약제별 신규/증량 검토 가능','아래 각 약제의 안전 조건 및 급여를 별도로 확인. 기존 약을 자동 중단하지 않음.');
 const rows=[];
 function row(name,current,indicated,coverage,contra,plan){
  let blocked=[...baseBlock,...contra];
  let state=blocked.length?'warn':!indicated?'no':'ok';
  let title=blocked.length?'신규·증량 보류':!indicated?'별도 적응증 평가':'검토 가능';
  if(!sym&&current==='none') {blocked.push('현재 무증상: 신규 적응증 별도 평가'); state='warn'; title='신규·증량 보류';}
  if(current!=='none'&&blocked.length)title='유지/감량 여부 개별 평가';
  rows.push({name,current:med[current]||current,clinical:indicated?'권고 또는 유지 검토':'일률적 신규 권고 아님',coverage,state,title,detail:blocked.length?blocked.join(' · '):!indicated?'현재 약의 기존 적응증 확인. 임의 중단 금지.':plan});
 }
 function titrate(d,steps,unit,interval){
  if(d===null)return '현재 용량 확인 후 증량 판단.';
  if(!steps.includes(d))return '입력 용량이 표준 단계와 다름: 단위 및 기존 처방 확인.';
  if(d>=steps.at(-1))return '참고 목표 도달: 내약성에 따라 유지.';
  if(!p.titrate)return '현재 '+d+' '+unit+' 유지·내약성 및 '+interval+' 확인 후 다음 단계 검토.';
  return '현재 '+d+' → '+steps[steps.indexOf(d)+1]+' '+unit+' 증량 후보; '+interval+' 및 재검 확인.';
 }
 const raBlocks=[];
 if(lowBP)raBlocks.push('SBP <100 또는 증상성 저혈압/미확인 (보수적 신규 기준)');
 if(highK)raBlocks.push('K ≥5.0 또는 미확인');
 if(p.g!==null&&p.g<30)raBlocks.push('eGFR <30: ARNI 저용량 가능 여부·RAASi 전문의 검토');
 if(p.angio)raBlocks.push('혈관부종/ARNI 금기: 대체제 개별 평가');
 if(p.ra==='other')raBlocks.push('기존 RAASi 성분/용량 먼저 확인');
 let raPlan=p.ra==='none'?'Entresto 50 mg BID 시작 후보 (제품 총량), 목표 200 mg BID; 2–4주마다 내약성 확인. ACEi/ARB는 대체 선택지.':p.ra==='arni'?titrate(p.raDose,[50,100,200],'mg BID','2–4주'):p.ra==='ena'?titrate(p.raDose,[2.5,5,10,20],'mg BID','1–2주 이상')+' ARNI로 전환 시 ACEi 중단 ≥36시간 이후, 병용 금지.':p.ra==='val'?titrate(p.raDose,[40,80,160],'mg BID','1–2주 이상')+' ARNI 전환 시 ARB 중단, 병용 금지.':'기존 약제 확인.';
 if(p.ra==='ena')raPlan+=p.wash?' ACEi 중단 ≥36시간 선택됨: 실제 마지막 투약 및 새 처방 재확인.':' ACEi 중단 36시간 미확인: ARNI 시작 금지.';
 row('1. ARNI / ACEi / ARB',p.ra,confirmed&&foundation&&(sym||imp),arCov,raBlocks,raPlan);
 const bBlocks=[];
 if(lowBP)bBlocks.push('저혈압 또는 미확인');
 if(p.hr===null||p.hr<60)bBlocks.push('HR <60 또는 미확인: 신규·증량 보류');
 if(p.block)bBlocks.push('서맥/고도 AV block');
 if(p.asthma)bBlocks.push('중증 천식/활동성 기관지연축');
 if(p.volume!=='dry')bBlocks.push('euvolemia 및 안정화 먼저 확인');
 if(p.bb==='carv'&&(p.hr===null||p.hr<65||ef>45||!p.stableStd))bBlocks.push('Carvedilol 대표 국내 제품: HR ≥65, EF ≤45, 기본 치료 ≥4주 안정 조건 확인');
 if(p.bb==='other')bBlocks.push('근거 BB 성분 확인');
 const bPlan=p.bb==='none'?'Bisoprolol 1.25 mg QD 시작 후보, 목표 10 mg QD; ≥2주 간격. Carvedilol은 국내 허가조건 검토 후 대안.':p.bb==='biso'?titrate(p.bbDose,[1.25,2.5,3.75,5,7.5,10],'mg QD','≥2주'):p.bb==='carv'?titrate(p.bbDose,[3.125,6.25,12.5,25],'mg BID','≥2주'):'약제 확인.';
 row('2. 근거 기반 Beta blocker',p.bb,confirmed&&foundation&&(sym||imp),p.bb==='none'||p.bb==='biso'?confirmed&&stable&&ef<=40?no('콩코르 HF 허가 대상 · 등재 미확인','콩코르 2.5mg: 좌심실 수축기능 저하 안정형 만성 HF, ACEi·이뇨제 등 병용 허가. 별도 HF 제한고시는 확인되지 않음; 약가 등재 자료는 미확인.') :no('HF 허가 대상 확인','콩코르: 안정형 만성 수축기능 저하 HF에서 사용.') :no('현 사용 제품 확인','Carvedilol 등 제품별 허가가 다름. 대표 제품 EF ≤45%, HR ≥65, 기본치료 안정 조건.'),bBlocks,bPlan);
 const mBlocks=[];
 const useFine=p.mra==='fine'||(p.mra==='none'&&ef>=50);
 if(lowBP)mBlocks.push('저혈압/미확인: 안전성 검토');
 if(p.k===null||p.k>=5)mBlocks.push('K ≥5.0 또는 미확인 (보수적인 신규·증량 차단)');
 if(p.g===null||(useFine?p.g<25:p.g<=30))mBlocks.push(useFine?'Finerenone 신규 eGFR ≥25 확인':'steroidal MRA 신규 eGFR >30 확인');
 if(p.mra==='spiro'&&p.g!==null&&p.g<=50&&p.mraDose!==null&&p.mraDose>=25)mBlocks.push('신기능 저하: 25 mg 초과 증량 전 전문의 평가');
 if(p.mra==='eple')mBlocks.push('Eplerenone CrCl 기반 국내 용량 확인 (자동증량 제한)');
 if(p.mra==='other')mBlocks.push('현재 MRA 확인');
 if(p.mra==='fine'&&ef<40)mBlocks.push('Finerenone HF 허가 EF ≥40% 확인');
 if(p.k!==null&&p.k>=5.5)mBlocks.push('K 재검, 감량/일시 중단 여부 평가');
 let mPlan;
 if(p.mra==='none')mPlan=useFine?'Finerenone '+(p.g>=60?'20 → 40':'10 → 20')+' mg QD (1회 시작/목표; HF 적응증), K/eGFR 4주 후 확인. 기존 MRA와 병용 금지.':'Spironolactone '+(p.g<50?'12.5':'12.5–25')+' mg QD 시작 후보, 25–50 mg QD 목표; 국내 제품 용량 확인. K/Cr 조기 추적.';
 else if(p.mra==='spiro')mPlan=titrate(p.mraDose,[12.5,25,50],'mg QD','약 4주')+' K/Cr 확인, 기존 MRA와 중복 금지.';
 else if(p.mra==='fine')mPlan='현재 '+(p.mraDose??'미입력')+' mg/day. 치료 시작 시 eGFR에 따라 목표 20/40 mg QD; 시작 당시 신기능·최근 K/eGFR 변화 확인 후 개별 증량 (자동 산출 안 함).';
 else mPlan='제품별 시작·목표, CrCl 및 K 확인.';
 row('3. MRA',p.mra,confirmed&&(sym||imp),useFine?no('Finerenone HF 급여 미확인','HF 별도 고시 확인되지 않음; T2DM CKD 급여 기준을 HF에 적용하지 않음.'):p.mra==='none'||p.mra==='spiro'?confirmed&&sym?yes('알닥톤 급여 등재 · HF 허가','알닥톤 25mg 보험코드 648900610, 2026.07.01 급여 등재. 울혈성 HF 적응증; 별도 EF/NYHA 제한고시 확인되지 않음.'):no('HF 진단 확인 필요','알닥톤 25mg 급여 등재, 울혈성 HF 허가.'):no('현재 제품의 허가 범위','Eplerenone 등 별도 제품 조건.'),mBlocks,mPlan);
 const sgBlocks=[];
 const newSg=p.sg==='none'?(p.g!==null&&p.g<25?'empa':'dapa'):p.sg;
 if(lowBP)sgBlocks.push('저혈압/저혈량 위험 평가');
 if(p.g===null||p.g<(newSg==='empa'?20:25))sgBlocks.push('HF 신규 시 eGFR: dapagliflozin ≥25, empagliflozin ≥20; 기존 유지 기준 별도');
 if(p.dka)sgBlocks.push('제1형 DM/DKA 위험 — 신규 보류');
 if(p.sg==='other')sgBlocks.push('성분 확인 및 HF 허가품목 확인');
 if(p.sg!=='none'&&p.sgDose!==10)sgBlocks.push('HF 목표 10 mg/day: 현재 용량·혈당 목적 병용 여부 확인');
 row('4. SGLT2 inhibitor',p.sg,confirmed&&(sym||imp),sgCov,sgBlocks,(p.sg==='none'?med[newSg]+' 10 mg QD 시작 후보':'10 mg QD 유지 후보')+' — HF 시작=목표. 탈수/감염/DKA 교육; 금식·수술 전 중단 계획.');
 let diuretic;
 if(severe||p.stage==='acute')diuretic='응급/입원 평가: IV loop 이뇨제 필요성 평가. 입원에서 기존 경구 furosemide 등가 총량의 1–2.5배 IV/day 또는 미사용 시 40–80 mg IV/day 범위는 2024 ACC 참고(상태·신기능에 따라 개별); 자동 처방 금지. I/O, 체중, 혈압, Cr/K/Mg 추적.';
 else if(p.volume==='dry')diuretic='울혈 없음: 기존 이뇨제 최저 유효량 유지/감량을 개별 검토. 신규 loop 일률 처방 불필요.';
 else if(p.volume!=='wet')diuretic='체액 상태 확인. 저혈량이면 이뇨제 추가/증량 보류.';
 else if(baseBlock.length||lowBP||p.na===null||p.na<130||p.k<3.5||p.g<30)diuretic='울혈 있음: 전해질·혈압·신기능/급성 악화 확인 후 개별 이뇨제 조정. 자동 시작·증량 보류.';
 else if(p.loop==='none')diuretic='안정 외래 울혈: Furosemide 20–40 mg PO QD 시작 후보, 체중·소변량·증상과 신기능/전해질로 조정.';
 else if(p.loop==='furo'&&p.loopDose!==null)diuretic='현재 furosemide '+p.loopDose+' mg/day. 울혈 잔존: 순응도, 염분, 용량·투여 횟수, 신기능 및 반응 확인 후 증량/분복 개별 검토. 고용량 또는 불응 시 전문의/입원 평가.';
 else diuretic='기존 loop 종류·총량 확인 후 조절. 자동 등가 전환하지 않음.';
 return {classic,esc,clinical,action,arCov,sgCov,rows,diuretic,follow:'GDMT 시작/변경 1–2주 내 BP/HR, Cr/eGFR, K/Na 및 증상 확인. MRA는 K/Cr 3–7일 및 4주 후, 이후 주기적 검사; finerenone은 4주 후 K/eGFR. ARNI 2–4주, BB ≥2주, MRA 약 4주 간격으로 내약성 평가. 이뇨제 변경 후 3–7일 전해질/Cr 및 매일 체중·울혈 확인. 약 3개월 GDMT 후 EF 재평가 및 ICD/CRT 적응증 검토; HF 악화 시 조기 진료.'};
}

const form=E('hfForm');
const val=id=>E(id).value, check=id=>E(id).checked;
const num=id=>{const x=E(id);return x.value===''||!x.validity.valid||!Number.isFinite(x.valueAsNumber)?null:x.valueAsNumber};
function read(){
 const p={};
 for(const k of ['Ef','PriorEf','Bp','Dbp','Hr','G','K','Na','Nt','Bnp','RaDose','BbDose','MraDose','SgDose','LoopDose'])p[k[0].toLowerCase()+k.slice(1)]=num('hf'+k);
 for(const k of ['Dx','Stage','Volume','Diabetes','Ra','Bb','Mra','Sg','Loop'])p[k.toLowerCase()]=val('hf'+k);
 for(const k of ['Red','Dial','Aki','Hypo','Block','Asthma','Angio','Dka','Liver','Reviewed','Standard','StableStd','Signs','Echo','Admit','Wash','Titrate'])p[k[0].toLowerCase()+k.slice(1)]=check('hf'+k);
 p.nyha=val('hfNyha')===''?null:Number(val('hfNyha'));
 p.invalid=[...form.querySelectorAll('input[type=number]')].some(x=>!x.validity.valid);
 return p;
}
function node(tag,text,cls){const x=document.createElement(tag);x.textContent=text;if(cls)x.className=cls;return x;}
function verdict(id,label,arr){const x=E(id);x.className='verdict'+(arr[2]?' '+arr[2]:'');x.replaceChildren(node('span',label,'label'),node('strong',arr[0],'headline'),node('p',arr[1]));}
function render(){
 const p=read(),r=assessHF(p);
 const status=r.arCov[2]==='ok'||r.sgCov[2]==='ok'?'ok':'no';
 verdict('hfCov','건강보험 급여 (신규 HF 기준)',[status==='ok'?'일부 약제 급여 조건 충족':'급여 조건 확인 필요','ARNI: '+r.arCov[0]+' / SGLT2i: '+r.sgCov[0]+'. 아래 약제별 근거 확인.',status]);
 verdict('hfClinical','임상 치료 권고',r.clinical);verdict('hfAction','오늘의 치료 계획 (아래 약제별 시작·유지·증량)',r.action);
 E('hfClass').textContent=r.classic;E('hfEsc').textContent=r.esc;
 const box=E('hfPillars');box.replaceChildren();
 for(const row of r.rows){
 const panel=node('div','','dose '+(row.state==='warn'?'blocked':row.state==='no'?'conditional':''));
 panel.append(node('h3',row.name),node('p','현재: '+row.current,'muted'),node('p','임상: '+row.clinical),node('p','급여: '+row.coverage[0]+' — '+row.coverage[1]),node('strong',row.title),node('p',row.detail));box.append(panel);
 }
 E('hfDiuretic').textContent=r.diuretic;E('hfFollow').textContent=r.follow;
 E('hfEmr').value=(p.ef!==null||p.red||p.dx==='confirmed')&&!p.invalid?['[Heart failure A/P 초안]',r.classic+' / ESC 2026 '+r.esc+'; EF '+(p.ef??'미입력')+'%, prior EF '+(p.priorEf??'미입력')+'%, NYHA '+(p.nyha??'미확인')+', 상태 '+p.stage+'.','BP '+(p.bp??'미확인')+'/'+(p.dbp??'미확인')+', HR '+(p.hr??'미확인')+', eGFR '+(p.g??'미확인')+', K '+(p.k??'미확인')+', Na '+(p.na??'미확인')+'.','임상: '+r.clinical.slice(0,2).join(' / '),'급여: ARNI '+r.arCov.slice(0,2).join(' / ')+'; SGLT2i '+r.sgCov.slice(0,2).join(' / '),'계획: '+r.action.slice(0,2).join(' / '),...r.rows.map(x=>x.name+' (현재 '+x.current+'): '+x.title+' — '+x.detail),'이뇨제: '+r.diuretic,'추적: '+r.follow,'최종 제품별 허가 및 급여·안전성 재확인 후 처방.'].join('\n'):'';
 E('hfCopy').disabled=!E('hfEmr').value;E('hfCopyStatus').textContent='';
}
form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('reset',()=>queueMicrotask(render));
E('hfCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(E('hfEmr').value);E('hfCopyStatus').textContent='복사 완료';}catch(e){E('hfEmr').focus();E('hfEmr').select();E('hfCopyStatus').textContent='선택 완료. Ctrl/Cmd+C로 복사하세요.'}});
render();
})();


});
