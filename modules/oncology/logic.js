ClinicModule.register('oncology',function(){
'use strict';
const E=id=>document.getElementById(id),form=E('oncForm');let dataset=null,chosen=null;
const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e;};
const number=id=>{const e=E(id);return e.value!==''&&e.validity.valid&&Number.isFinite(e.valueAsNumber)?e.valueAsNumber:null;};
function link(source){const a=make('a',source.label);a.href=source.url;a.target='_blank';a.rel='noopener';return a;}
function verdict(id,label,title,detail,style){const e=E(id);e.className='verdict '+style;e.replaceChildren(make('span',label,'label'),make('strong',title,'headline'),make('p',detail));}
function selectRegimen(){
 const r=dataset.rows.find(r=>r.id===E('oncRegimen').value);chosen=r||null;E('oncConditions').replaceChildren();E('oncCompleted').value='';E('oncMonths').value='';E('oncExtension').value='';E('oncSafety').checked=false;const conf=form.querySelector('[data-clinic-confirm="oncSafety"]');if(conf)conf.value='';
 E('oncCycles').hidden=!r||(!r.cap&&!r.phase);E('oncIci').hidden=!r||!r.ici;E('oncLineWrap').hidden=E('oncMode').value!=='pal'||E('oncRegimen').options.length<=1;
 E('oncNalBili').value='';E('oncUgt').value='';E('oncVariant').value='';E('oncPembroCycles').value='';doseKey='';for(let i=0;i<5;i++){E('oncMg'+i).value='';E('oncDr'+i).value='0';E('oncManualName'+i).value='';}dose();
 E('oncCycleLabel').firstChild.textContent=r?.combine?'선행+보조 FOLFIRINOX 완료 주기 (합계)':r?.phase?'GP 병용 완료 주기 (신규 0)':'현재 요법 이미 완료한 주기 (이번 투여 전)';
 if(r)r.conditions.forEach((text,i)=>{const label=make('label',text,'field'),s=make('select');s.id='oncCond'+i;for(const [v,l] of [['','미확인'],['yes','충족'],['no','미충족']]){const o=make('option',l);o.value=v;s.append(o);}label.append(s);E('oncConditions').append(label);});render();
}
function rebuild(){
 const cancer=E('oncCancer').value,mode=E('oncMode').value,s=E('oncRegimen');s.replaceChildren();
 let o=make('option','요법 선택');o.value='';s.append(o);
 for(const r of dataset.rows.filter(r=>r.cancer===cancer&&r.mode===mode)){o=make('option',r.name+(r.uncertain?' (확인 필요)':''));o.value=r.id;s.append(o);}
 const noRows=s.options.length===1, notice=E('oncNoRegimen');notice.hidden=!noRows;s.closest('label').hidden=noRows;
 if(noRows)notice.textContent=cancer==='btc'&&mode==='neo'?'2026.12 심평원 담도암 p.37–38에 별도 선행항암 급여 요법이 등재되어 있지 않습니다. 절제 가능하면 수술 우선 MDT 검토; 절제 불가 국소진행은 고식적 공고 조건을 별도 평가하고 반응 시 conversion surgery를 재평가합니다. 허가초과·기관 승인 절차 확인.':'이 암종·치료 목적의 별도 등재 요법이 현재 데이터에 없습니다. 비급여 확정이 아니며 최신 공고·허가 확인 필요.';
 const table=E('oncTable');table.replaceChildren();
 for(const r of dataset.rows.filter(r=>r.cancer===cancer)){const tr=make('tr'),td=make('td',r.name),td2=make('td',({neo:'선행',adj:'보조',pal:'고식적'})[r.mode]+' / '+r.line),td3=make('td',(r.uncertain?'확인 필요':'공고 등재')+' · '+r.date);td3.append(make('p',r.conditions.join(' / '),'muted'),make('p',r.note||'','muted'),link(dataset.sources[r.source]));tr.append(td,td2,td3);table.append(tr);}
 selectRegimen();
}
function evaluate(r,p){
 const no=[],unknown=[];
 if(r.minLine){if(p.line==null)unknown.push('치료 차수');else if(p.line<r.minLine||(r.maxLine&&p.line>r.maxLine))no.push('치료 차수');}
 r.conditions.forEach((c,i)=>{if(p.flags[i]==='no')no.push(c);else if(p.flags[i]!=='yes')unknown.push(c);});
 if(r.cap||r.phase){if(p.completed==null)unknown.push('완료 주기');else if((r.cap&&p.completed>=r.cap)||(r.phase&&p.completed>8))no.push('주기 한도');}
 if(r.ici){if(p.months==null)unknown.push('ICI 경과기간');else if(p.months>=24)no.push('ICI 최대 기간 도달');else if(p.months>=12){if(p.extension==='no')no.push('연장 조건');else if(p.extension!=='yes')unknown.push('연장 조건');}}
 if(r.id==='p-nap'){if(p.ps==null)unknown.push('ECOG');else if(p.ps>1)no.push('ECOG 0–1 조건');}
 if(r.uncertain)return ['확인 필요',r.note||'현행 급여·허가 확인 필요','no'];
 if(no.length)return ['공고 조건 미충족',no.join(' · ')+' / 타 요법 및 개별 청구 조건 확인','warn'];
 if(unknown.length)return ['조건 확인 필요',unknown.join(' · '),'no'];
 return ['공고 조건 충족 (조건부)','입력한 공고 항목 충족. 품목·기관·투여 이력 및 후속 개정 확인 후 청구.','ok'];
}
function renderCoverage(){
 if(!dataset)return;const r=chosen;E('oncCopyStatus').textContent='';
 if(!r){const empty=E('oncNoRegimen');verdict('oncCoverage','건강보험 급여',!empty.hidden?'해당 목적의 별도 등재 요법 미확인':'요법 선택 필요',!empty.hidden?empty.textContent:'공고 조건을 평가할 요법을 선택하십시오.','no');verdict('oncClinical','임상 치료 참고','대기','','');verdict('oncAction','실제 처방 검토','대기','','');E('oncPhase').hidden=true;E('oncRuleSource').replaceChildren();E('oncEmr').value='';E('oncCopy').disabled=true;return;}
 const p={line:E('oncLine').value?Number(E('oncLine').value):null,completed:number('oncCompleted'),months:number('oncMonths'),extension:E('oncExtension').value,ps:E('oncPs').value===''?null:Number(E('oncPs').value),flags:r.conditions.map((_,i)=>E('oncCond'+i).value)};
 const cov=evaluate(r,p);const clinical=r.clinical||'공고 등재 또는 지침 참고 요법. 치료 우선순위·기대효과·독성은 개별 평가.';
 verdict('oncCoverage','건강보험 급여',...cov);verdict('oncClinical','임상 치료 참고',r.name,clinical,'');
 const red=E('oncRed').checked,review=E('oncSafety').checked,blocked=red||p.ps===null||p.ps>=3||!review||cov[2]!=='ok';
 const action=red?'급성 문제 평가 우선':blocked?'처방 전 확인 / 보류':'전문의 최종 처방 검토';
 verdict('oncAction','실제 처방 검토',action,red?'급성 감염·중증 독성·장기부전 평가 전 자동 투약 금지.':blocked?'급여 및 전신상태·검사·제품 허가·이전 치료 이력을 확인하십시오.':'급여 조건 충족과 안전성 확인은 처방의 필요조건 일부이며 자동 승인 아님.',blocked?'no':'ok');
 const phase=[];if(r.cap&&p.completed!==null)phase.push('남은 공고 주기: '+Math.max(0,r.cap-p.completed)+'회 (이번 투여 포함).');if(r.phase&&p.completed!==null)phase.push(p.completed<8?'GP 병용 단계: '+(p.completed+1)+'번째 예정 (최대 8주기).':p.completed===8?'GP 중단; Durvalumab 단독 유지 검토.':'GP 병용 주기 초과 입력: 청구 및 치료 이력 확인.');
 if(r.note)phase.push(r.note);E('oncPhase').hidden=!phase.length;E('oncPhase').textContent=phase.join(' ');
 E('oncRuleSource').replaceChildren(make('span',r.date+' · '),link(dataset.sources[r.source]));
 E('oncEmr').value=['[항암 급여 검토 초안]',r.name+' / '+r.line,'급여: '+cov[0]+' — '+cov[1],'임상 참고: '+clinical,'처방 검토: '+action,'확인한 항목: '+r.conditions.map((c,i)=>c+' ['+(p.flags[i]||'미확인')+']').join('; '),...phase,'근거: '+r.date+' / '+dataset.sources[r.source].url,'최종 처방·급여는 병원 담당자 및 최신 공고 확인 후 결정.'].join('\n');E('oncCopy').disabled=false;
}
form.addEventListener('input',e=>{if(['oncCancer','oncMode','oncRegimen'].includes(e.target.id))return;render();});form.addEventListener('change',e=>{if(!dataset)return;if(['oncCancer','oncMode'].includes(e.target.id))rebuild();else if(e.target.id==='oncRegimen')selectRegimen();else render();});form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('reset',()=>queueMicrotask(()=>{if(dataset){resetExtras();rebuild();}}));
E('oncCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(E('oncEmr').value);E('oncCopyStatus').textContent='복사 완료';}catch(e){E('oncEmr').focus();E('oncEmr').select();E('oncCopyStatus').textContent='기록 선택 완료. Ctrl/Cmd+C로 복사.';}});
function dose(){const h=number('oncHeight'),w=number('oncWeight'),bsa=h!==null&&w!==null?Math.sqrt(h*w/3600):null;E('oncBsa').textContent=bsa===null?'—':bsa.toFixed(2);for(let i=0;i<5;i++){const d=number('oncMg'+i),red=number('oncDr'+i);E('oncOut'+i).textContent=!E('oncRed').checked&&bsa!==null&&d!==null&&red!==null?(bsa*d*(1-red/100)).toFixed(1):'—';}}
for(let i=0;i<5;i++){const tr=make('tr'),name=make('td'),a=make('td'),b=make('td'),out=make('td','—');out.id='oncOut'+i;const n=make('input');n.type='text';n.id='oncManualName'+i;n.placeholder='약제명';n.setAttribute('aria-label','수동 약제 '+(i+1)+' 이름');name.append(n);for(const [cell,id,min,max,val] of [[a,'oncMg'+i,0.01,10000,''],[b,'oncDr'+i,0,100,'0']]){const el=make('input');el.type='number';el.id=id;el.min=min;el.max=max;el.step='any';el.value=val;el.setAttribute('aria-label',id);el.addEventListener('input',dose);cell.append(el);}tr.append(name,a,b,out);E('oncDoses').append(tr);}
for(const id of ['oncHeight','oncWeight'])E(id).addEventListener('input',()=>{dose();autoDose();});

let doseKey='',doseText='',planCancer='';
const value=id=>E(id).value;
const validNum=id=>{const x=E(id);return x&&x.value!==''&&x.validity.valid&&Number.isFinite(x.valueAsNumber)?x.valueAsNumber:null;};
function render(){renderCoverage();if(dataset){dose();autoDose();planner();gcsf();}}
function calcDrug(dr,bsa,w,red,ugt,bili){
 if(!Number.isFinite(red)||red<0||red>100)return null;
 if(!dr.reduce&&red!==0)return null;
 if(dr.unit==='durva')return w===null?null:w>=30?1500:20*w;
 if(dr.unit==='nal'&&(bili!=='normal'||!['normal','homo'].includes(ugt)))return null;
 const base=dr.unit==='nal'&&ugt==='homo'?50:dr.amount;
 return dr.unit==='mg'?base*(1-red/100):dr.unit==='mg/kg'?(w===null?null:base*w*(1-red/100)):bsa===null?null:base*bsa*(1-red/100);
}
function protocolPhase(r,completed,months,raw){
 if(!r||!raw)return {key:'none',drugs:[],message:!r?'위에서 항암요법을 선택하십시오.':r.id==='net-lu'?'PRRT는 방사능 단위(7.4 GBq q8주 ×4, FDA 2024 참고) 및 핵의학과 프로토콜을 확인하십시오. mg 산술표 적용 금지.':'선택 요법의 자동 프로토콜 미검증. 아래 수동 표는 병원 원문 확인 후 사용하십시오.'};
 if(r.cap&&(completed===null||completed>=r.cap))return {key:'cap',drugs:raw.drugs,message:completed===null?'완료 주기를 입력해야 계산할 수 있습니다.':'공고 주기 한도 도달: 자동 계산 중지.',blocked:true};
 if(r.id==='b-pem'&&(completed===null||completed>=8))return {key:'pembroPhase',drugs:raw.drugs,blocked:true,message:completed===null?'GP 완료 주기 입력 필요 (신규 0).':'Cisplatin 최대 8주기 완료: 이후 gemcitabine 지속 및 ICI 계획은 개별 평가. 자동 용량 차단.'};
 if(r.phase){
  if(completed===null||completed>8)return {key:'phaseUnknown',drugs:raw.drugs,blocked:true,message:'이미 완료한 GP 병용 주기를 0–8로 입력해야 병용/유지 단계가 결정됩니다.'};
  if(completed===8)return {key:'maintenance',drugs:raw.drugs.filter(d=>d.name==='Durvalumab'),cycle:'28일 · 유지',message:'GP 중단; Durvalumab 단독 유지 단계. 임상 진행·독성 및 국내 급여 기간 확인.'};
 }
 return {key:'standard',drugs:raw.drugs,cycle:raw.cycle};
}
function autoDose(){
 const r=chosen,variant=r?.id==='b-folfox',pembro=r?.id==='b-pem';E('oncVariantWrap').hidden=!variant;E('oncPembroWrap').hidden=!pembro;const raw=r&&(!variant||value('oncVariant')==='folfox')&&dataset?.protocols?.[r.id],completed=validNum(pembro?'oncPembroCycles':'oncCompleted'),months=validNum('oncMonths'),phase=protocolPhase(r,completed,months,raw);
 const key=(r?.id||'none')+'|'+phase.key;
 const box=E('oncAutoDoses'),msg=E('oncProtocol'),warn=E('oncDoseWarning'),nal=r?.id==='p-nap'||r?.id==='p-nal';
 E('oncNalSafety').hidden=!nal;E('oncUgtLabel').hidden=r?.id!=='p-nap';
 const title=raw?raw.label+' · '+(phase.cycle||raw.cycle):r?'자동 용량 미검증':'요법 선택 필요';
 msg.replaceChildren(make('strong',title),make('p',variant&&!value('oncVariant')?'FOLFOX/FOLFIRI 중 실제 처방 프로토콜을 먼저 선택하십시오.':phase.message||raw?.note||'위에서 요법을 선택하십시오.'));
 if(raw){msg.append(link({label:'표준 프로토콜 원문 (국내 허가 별도)',url:raw.url}));if(phase.message&&raw.note)msg.append(make('p',raw.note));}
 if(key!==doseKey){doseKey=key;box.replaceChildren();
  phase.drugs.forEach((dr,i)=>{
   const item=make('div',null,'onc-drug');item.append(make('h3',dr.name),make('p',dr.day+' · '+dr.route,'muted'));
   const grid=make('div',null,'formrow'),l=make('label','개별 감량률 (%)','field'),n=make('input');n.type='number';n.min='0';n.max='100';n.step='any';n.value='0';n.id='oncAutoDr'+i;n.disabled=!dr.reduce;l.append(n);n.addEventListener('input',autoDose);
   const right=make('div'),standard=make('p',null,'muted');standard.id='oncAutoStd'+i;const out=make('output','—');out.id='oncAutoOut'+i;out.setAttribute('aria-label',dr.name+' 계산량');right.append(standard,out);grid.append(l,right);item.append(grid);box.append(item);
  });
 }
 const h=validNum('oncHeight'),w=validNum('oncWeight'),bsa=h!==null&&w!==null?Math.sqrt(h*w/3600):null;
 const blocked=phase.blocked||E('oncRed').checked||Number(value('oncPs'))>=3||(r?.ici&&(months===null||months>=24))||(nal&&value('oncNalBili')!=='normal')||(r?.id==='p-nap'&&!value('oncUgt'));
 const lines=[];let allValid=phase.drugs.length>0&&!blocked;
 phase.drugs.forEach((dr,i)=>{
  const reduction=validNum('oncAutoDr'+i),std=E('oncAutoStd'+i),out=E('oncAutoOut'+i);
  const unit=dr.unit==='durva'?(w===null?'1,500 mg (≥30 kg) / 20 mg/kg (<30 kg)':w>=30?'1,500 mg':'20 mg/kg'):dr.unit==='nal'?(value('oncUgt')==='homo'?'50 mg/m² 초회':value('oncUgt')==='normal'?'70 mg/m²':'50/70 mg/m² · UGT 확인'):dr.amount+' '+dr.unit;
  std.textContent='표준 '+unit+(dr.reduce?'':' · 임의 감량 금지');
  const input=E('oncAutoDr'+i);input.setAttribute('aria-invalid',String(!input.validity.valid));const n=blocked?null:calcDrug(dr,bsa,w,reduction,value('oncUgt'),value('oncNalBili'));
  out.textContent=n===null?'—':(n===0?'0 mg · 생략 검토':n.toFixed(1)+' mg'+(dr.route.includes('BID')?' / 회':''));
  if(!input.validity.valid){std.textContent+=' · 감량률 0–100% 입력 필요';input.style.borderColor='#c62828';}else input.style.borderColor='';if(n===null)allValid=false;else lines.push(dr.name+' '+dr.day+' '+dr.route+' '+out.textContent+' (감량 '+reduction+'%)');
 });
 warn.textContent=blocked?'계산 보류: 완료 주기/ICI 기간, 급성 상태/ECOG 또는 nal-IRI 필수 안전성 확인이 필요합니다.':raw?'계산량은 검토용 산술값이며 투약 승인 아님. BSA 용량은 신장·체중 필요. 고정/체중 용량은 해당 기준 적용. ICI와 leucovorin은 임의 감량하지 않습니다.':'미검증 요법은 자동으로 약제를 채우지 않습니다.';
 doseText=allValid?['[항암 용량 산술 참고 / 처방 아님]',r.name,phase.cycle||raw.cycle,bsa===null?'BSA 미입력':'BSA '+bsa.toFixed(3)+' m²',...lines,'근거: '+raw.url,'국내 허가·급여, 장기기능, 검사 및 기관 프로토콜 확인.'].join('\n'):'';
 E('oncDoseCopy').disabled=!doseText;E('oncDoseCopyStatus').textContent='';
}
function refillPrior(){
 const cancer=value('oncCancer');if(cancer===planCancer)return;planCancer=cancer;
 const s=E('oncPlanPrior');s.replaceChildren();
 for(const [v,t] of [['','미확인 / 없음'],...dataset.rows.filter(r=>r.cancer===cancer&&r.mode==='pal').map(r=>[r.id,r.name])]){const o=make('option',t);o.value=v;s.append(o);}
}
function planModel(p){
 const out=[],add=(id,reason)=>out.push({id,reason}),notes=[];
 if(p.red||p.ps>=3&&p.ps!==null)return {out,notes:['급성 문제 또는 ECOG 3–4: 전신치료 자동 후보 보류. 증상 완화와 가역 원인·전문의 평가 우선.']};
 if(p.ps===null)return {out,notes:['Planner의 ECOG PS를 입력하면 치료 후보를 검토합니다.']};
 if(p.resect==='resect'){notes.push('R0 가능성 재평가: MDT·외과 협진 우선. 전이 여부, 해부학·절제 범위, FLR 및 전신상태 확인. 수술을 자동 확정하지 않음.');return {out,notes};}
 if(p.cancer==='btc'&&p.resect==='local'&&['response','stable'].includes(p.response))notes.push('치료 반응 시 CT/MRI restaging 및 MDT에서 conversion surgery/국소치료 가능성을 재평가 (ESMO BTC).');
 if(p.line>0&&(!p.prior||!p.response))return {out,notes:[...notes,'이전 고식적 요법과 반응/독성을 입력하십시오.']};
 if(p.line>0&&['response','stable'].includes(p.response))return {out,notes:[...notes,'CR/PR/SD: 진행으로 간주하지 않음. 현 치료/유지 단계·독성·절제 가능성을 재평가하고 차수 자동 변경하지 않습니다.']};
 if(!p.adj)notes.push('선행/보조 치료 여부가 미확인입니다. 이전 치료 계열과 재발 간격을 확인 후 선택하십시오.');if(p.adj&&p.adj!=='none'&&!p.interval)notes.push('선행/보조 치료 종료 후 재발 간격을 확인하십시오.');
 if(p.cancer==='pdac'){
  if(p.line===0){
   if(p.ps<=1){if(p.adj==='ffx'&&p.interval==='early')add('p-gn','최근 fluoropyrimidine/irinotecan/oxaliplatin 노출: gemcitabine 계열 우선 검토.');else if(p.adj==='gem'&&p.interval==='early')add('p-ffx','최근 gemcitabine 계열 노출: 다른 계열 검토.');else{add('p-ffx','전신상태 양호, bilirubin·동반질환 확인.');add('p-gn','다른 1차 후보.');add('p-nal','ESMO 1차 후보; 국내 허가·급여 확인 필요.');}}
   else{add('p-gem','ECOG 2에서 단독요법 검토.');notes.push('KPS ≥70 및 bilirubin ≤1.5×ULN이면 GN도 개별 검토.');}
  }else if(['p-ffx','p-nal'].includes(p.prior)){add('p-gn','기존 fluoropyrimidine/irinotecan 계열 후 gemcitabine 기반 검토.');add('p-gem','상태/독성에 따른 단독요법.');}
  else if(['p-gn','p-gem','p-gp','p-ge'].includes(p.prior)&&p.ps<=1){if(p.nal==='no')add('p-nap','Gemcitabine 기반 치료 후 진행한 전이성 PDAC에서 ECOG 0–1; 입력한 치료 이력상 nal-IRI 미사용.');else notes.push(p.nal==='yes'?'입력 이력에 nal-IRI/NALIRIFOX 사용이 있어 NAPOLI 재사용을 자동 후보에서 제외합니다.':'선행/보조 치료 이력이 불명확하여 nal-IRI 재사용 여부를 확정할 수 없습니다.');}
  if(p.bio==='brca')notes.push('BRCA/PALB2: platinum 감수성 및 BRCA 관련 유지치료 적응증·국내 급여를 별도 검토.');
  if(p.bio==='msi')notes.push('MSI-H/dMMR: 면역치료 적응증·국내 급여 및 이전 ICI 여부 별도 확인.');
  if(p.line>=2)notes.push('3차 이후 표준 고정 순서는 없음. 누적 독성·이전 모든 약제·분자검사·임상시험·지지치료 검토.');
 }else if(p.cancer==='btc'){
  if(p.line===0){if(p.ps<=1){if(p.adj==='none'||p.interval==='late')add('b-dur','1차 ESMO 권고; 조직형, 절제 불가/전이, 6개월 기준 및 기관 요건 확인.');else notes.push('GP+Durvalumab의 선행/보조/근치 CCRT 후 ≥6개월 조건 확인 전 급여 충족으로 표시하지 않습니다.');add('btc-gp','GP 후보, 장기기능/이전 platinum 확인.');add('b-pem','ESMO 1차 대안; 국내 급여 및 비용 확인.');}else notes.push('ECOG 2: platinum 독성 위험 평가, 단독/완화요법 개별 검토.');}
  else{if(p.ps<=1&&['b-dur','btc-gp','b-pem'].includes(p.prior))add('b-folfox','GP 기반 치료 이후 FOLFOX 임상 후보; 국내 통상 급여 미확인. FOLFIRI와 구분.');const map={fgfr:'b-fg',idh:'b-idh',msi:'b-msi',her2:'b-her2',braf:'b-braf',fusion:'b-fusion'};if(map[p.bio])add(map[p.bio],'해당 분자변이와 이전 치료 조건에 맞는 표적치료 검토; ICI 재사용·허가·급여 개별 평가.');}
  notes.push('분자 프로파일링은 1차 전 또는 치료 중 시행. 3차 이후 고정 순서 없음.');
 }else if(p.cancer==='aov'){notes.push('AoV는 intestinal vs pancreatobiliary 조직형 및 이전 약제에 따라 별도 전략. BTC ICI 급여를 자동 적용하지 않습니다.');if(p.line===0&&p.ps<=1)add('aov-gp','공고 등재 참고; 조직형 및 적합성 확인.');if(p.line>0)add('a-folfox','후속 요법 후보; 국내 급여/허가 확인.');}
 else if(p.cancer==='net'){if(p.bio==='nec'){if(p.line===0)add('net-ep','Poorly differentiated NEC: platinum-etoposide 검토.');else notes.push('NEC 후속 치료는 NET과 별도. 전문 MDT/임상시험 검토.');}else if(p.bio==='sstr'){if(p.line===0)add('net-lan','SSTR+ well-differentiated NET의 SSA 후보.');else{add('net-lu','SSTR+ 진행성 NET PRRT 임상 후보; 국내 차수/조건 별도.');add('net-eve','표적치료 후보.');add('net-sun','췌장 NET 표적치료 후보.');}}else notes.push('NET/NEC 구분, Ki-67, 분화도, SSTR, 종양부하 검사부터 확인.');}
 return {out,notes};
}
function historyPrefix(values){const first=values.indexOf('');return values.slice(0,first<0?values.length:first);}
function nalFromHistory(history,adj){return history.some(x=>['p-nap','p-nal'].includes(x))?'yes':adj==='other'||!adj?'':'no';}
function historyInputs(){
 const host=E('oncPlanPrior').closest('label'), line=E('oncPlanLine');let box=E('oncFullHistory');
 if(!box){box=make('div');box.id='oncFullHistory';host.after(box);}
 const key=value('oncCancer');
 if(box.dataset.key!==key){if(box.dataset.key)E('oncPlanResponse').value='';box.dataset.key=key;box.replaceChildren();for(let i=1;i<=5;i++){const l=make('label','Palliative '+i+'차','field'),sel=make('select');sel.append(new Option('미시행',''));for(const r of dataset.rows.filter(x=>x.cancer===key&&x.mode==='pal'))sel.append(new Option(r.name,r.id));sel.id='oncHistory'+i;sel.setAttribute('aria-label','Palliative '+i+'차');sel.addEventListener('change',()=>{E('oncPlanResponse').value='';planner();});l.append(sel);box.append(l);}}
 host.hidden=true;line.closest('label').hidden=true;box.style.gridColumn='1 / -1';box.style.display='grid';box.style.gap='8px';for(const label of box.children){label.style.display='grid';label.style.gridTemplateColumns='minmax(100px,1fr) minmax(0,2fr)';label.style.alignItems='center';}
 const labels=Array.from(box.children),h=historyPrefix(labels.map(label=>label.querySelector('select').value));labels.forEach((label,i)=>{label.hidden=i>h.length;if(label.hidden)label.querySelector('select').value='';});line.value=String(h.length);return h;
}
function planner(){
 if(!dataset)return;refillPrior();
 let local=E('oncPlannerPs');
 if(!local){const label=make('label','ECOG PS (치료 전략)','field');local=E('oncPs').cloneNode(true);local.id='oncPlannerPs';local.removeAttribute('name');label.append(local);E('oncPlanAdj').closest('label').before(label);local.addEventListener('change',()=>{E('oncPs').value=local.value;E('oncPs').dispatchEvent(new Event('change',{bubbles:true}));planner();});}
 local.value=E('oncPs').value;
 const ps=value('oncPs')===''?null:Number(value('oncPs'));
 const p={cancer:value('oncCancer'),ps,red:E('oncRed').checked,adj:value('oncPlanAdj'),interval:value('oncPlanInterval'),line:Number(value('oncPlanLine')),prior:value('oncPlanPrior'),response:value('oncPlanResponse'),resect:value('oncPlanResect'),bio:value('oncPlanBio')};
 const history=historyInputs();p.line=history.length;p.prior=history.at(-1)||'';p.response=value('oncPlanResponse');p.nal=nalFromHistory(history,p.adj);
 const {out,notes}=planModel(p),box=E('oncPlanResult');box.replaceChildren();
 if(p.line>0&&['pd','tox'].includes(p.response)&&!p.red&&p.ps!==null&&p.ps<=2&&p.resect!=='resect'){
 const used=new Set(history);const families=[['p-ffx','p-nal'],['p-gn','p-gem','p-ge','p-gp'],['b-dur','b-pem','btc-gp']];
 for(let i=out.length-1;i>=0;i--)if(used.has(out[i].id)||families.some(f=>f.includes(out[i].id)&&history.some(x=>f.includes(x))))out.splice(i,1);
 notes.push('전체 이력 기반 미사용 요법 참고 목록: 아래 목록은 표준 권고 순서가 아니며 교차내성·독성·급여를 별도 평가합니다.');
 for(const r of dataset.rows.filter(x=>x.cancer===p.cancer&&x.mode==='pal'&&!used.has(x.id)&&(!x.minLine||x.minLine<=p.line+1)&&(!x.maxLine||x.maxLine>=p.line+1)&&!out.some(y=>y.id===x.id))){if(!['p-ts','p-fp','p-fl','p-flp','btc-fl','btc-fp','aov-fl','aov-fp'].includes(r.id))continue;out.push({id:r.id,reason:'미사용 공고 요법 참고; 이전 구성 약제와 교차내성 및 적합성 별도 확인.'});}
 }
 box.append(make('strong',p.line===0?'1차 치료 후보':p.line+'차 치료 후 재평가 / '+(p.line+1)+'차 후보'));
 for(const n of notes)box.append(make('p',n,'onc-note'));
 for(const item of out){const r=dataset.rows.find(x=>x.id===item.id);if(!r)continue;
  const row=make('div',null,'onc-planner-row');row.append(make('strong',r.name),make('p','임상: '+item.reason),make('p','급여: '+(r.uncertain?'확인 필요 (공고 일반 급여 확정 아님)':'공고 등재 · 차수 및 세부 조건 확인')+' · '+r.date,'muted'),make('p','국내 허가: 최신 품목 허가 및 기관 승인 별도 확인.','muted'),link(dataset.sources[r.source]));
  const btn=make('button','급여 판정으로 이동');btn.type='button';btn.addEventListener('click',()=>{E('oncMode').value=r.mode;rebuild();E('oncRegimen').value=r.id;selectRegimen();E('oncLine').value=String(p.line+1);renderCoverage();E('oncForm').scrollIntoView({block:'start',behavior:'smooth'});});row.append(btn);box.append(row);
 }
 if(!out.length)box.append(make('p','자동 후보 없음 / 개별 평가 필요.','muted'));
 const source=p.cancer==='pdac'?dataset.sources.esmoP:p.cancer==='btc'?dataset.sources.esmoB:p.cancer==='net'?{label:'ASCO NET 2023',url:'https://pubmed.ncbi.nlm.nih.gov/37774329/'}:dataset.sources.btc;
 box.append(link(source));if(p.cancer==='pdac')box.append(make('p','ESMO 2026 daraxonrasib 업데이트: 국내 허가/급여 미확인, 자동 순서에 편입하지 않음.','muted'),link(dataset.sources.esmoP26));
}
function gcsfModel(p){
 if(p.fever==='yes')return ['현재 발열/감염 의심: FN 등 응급 평가 우선','예방 급여 계산으로 대체 불가.'];
 let clinical='FN 위험 및 이전 합병증을 확인하십시오.';
 if(p.prev==='yes')clinical=p.intensity==='yes'?'이차 예방 G-CSF 권고 검토 (용량강도 유지 필요).':'이차 예방 또는 감량/지연을 개별 검토.';
 else if(p.risk==='high')clinical='FN ≥20%: 일차 예방 권고 검토 (동등한 대체 요법 여부 확인).';
 else if(p.risk==='mid')clinical=p.age!==null&&p.age>=65||p.factor==='yes'?'추가 위험인자 고려해 일차 예방 검토 (동등 대체 요법 없을 때).':p.factor==='no'&&p.age!==null?'일률적 일차 예방 권고 아님.':'추가 위험인자/나이 확인 필요.';
 if(p.risk==='low'&&p.prev!=='yes')clinical='FN <10%: 일률적 일차 예방 권고 아님; 예외적 환자 위험은 개별 평가.';
 let coverage='최신 공고의 해당 요법·제제·투여주기 확인 필요. FN 위험만으로 급여 확정 불가.';
 if(['p-neo','p-affx'].includes(p.regimen)){
  if((p.age!==null&&p.age>=65)||p.prev==='yes')coverage='2026.01 통합본 기준 조건에 해당하는 후보 (65세 이상 또는 예방 없이 이전 FN/용량제한 ANC <500). 2026.12 세부 부록 미확인: 현행 급여 확인 필요.';
  else if(p.age!==null&&p.prev==='no')coverage='2026.01 확인 조건 미충족. 2026.12 개정 및 다른 인정 조건 확인 필요.';
  else coverage='2026.01 FOLFIRINOX 선행/보조 기준: 나이 또는 이전 주기 합병증 입력 필요. 최신 부록 확인 필요.';
 }
 return [clinical,coverage];
}
function gcsf(){
 if(!dataset)return;
 const risk=E('oncGrisk');const id=chosen?.id||'';if(risk.dataset.regimen!==id){risk.dataset.regimen=id;const map={'p-ffx':'mid','p-neo':'mid','p-affx':'mid','p-gn':'low','p-gem':'low','p-ag':'low'};risk.value=map[id]||'';}
 let info=E('oncGriskInfo');if(!info){info=make('p',null,'muted');info.id='oncGriskInfo';risk.after(info);}info.textContent='선택 요법: '+(chosen?.name||'미선택')+' · 위험도는 대표 연구 기반 참고값이며 환자별 위험 및 실제 프로토콜에 따라 수정 가능. 미확인 요법은 자동 추정하지 않음.';const p={age:validNum('oncGage'),risk:value('oncGrisk'),factor:value('oncGfactor'),prev:value('oncGprev'),fever:value('oncGfever'),intensity:value('oncGintensity'),regimen:chosen?.id};
 const [clin,cov]=gcsfModel(p),box=E('oncGresult');box.replaceChildren(make('strong','임상: '+clin),make('p','급여: '+cov),link(dataset.sources.ascoG),make('p','현행 확인:','muted'),link(dataset.sources.gcsf),make('p',''),link(dataset.sources.gcsfRecent));
 const anc=validNum('oncGanc');if(anc!==null&&anc<500)box.append(make('p','현재 ANC <500: 감염·발열 여부와 치료적 G-CSF 기준을 별도 평가.','onc-note'));
 const product=dataset.refund.products[Number(value('oncRefundProduct'))],used=validNum('oncRefundUsed'),rbox=E('oncRefundResult');
 if(!product){rbox.textContent='제품 선택 필요';return;}const limit=value('oncRefundEra')==='new'?product[2]:product[1];
 rbox.replaceChildren(make('strong',product[0]+' · 표 기준 '+limit+'회'),make('p',used===null?'이미 환급받은 횟수를 입력하십시오.':'산술상 잔여 '+Math.max(0,limit-used)+'회'+(used>limit?' (표의 상한 초과 입력; 확인 필요)':'')),make('p','표 기재 금액 '+product[3].toLocaleString('ko-KR')+'원 · 지급 단위 미검증, 총 환급액 계산하지 않음.','muted'));
}
function setupExtras(){
 const table=E('oncRefundTable'),s=E('oncRefundProduct');table.replaceChildren();s.replaceChildren();
 dataset.refund.products.forEach((r,i)=>{const tr=make('tr');r.forEach((v,j)=>tr.append(make('td',j===3?v.toLocaleString('ko-KR')+'원':String(v))));table.append(tr);const o=make('option',r[0]);o.value=String(i);s.append(o);});
 for(const id of ['oncPlanAdj','oncPlanInterval','oncPlanLine','oncPlanPrior','oncPlanResponse','oncPlanResect','oncPlanBio'])E(id).addEventListener('change',planner);
 for(const id of ['oncGage','oncGrisk','oncGfactor','oncGprev','oncGanc','oncGfever','oncGintensity','oncRefundProduct','oncRefundEra','oncRefundUsed']){E(id).addEventListener('input',gcsf);E(id).addEventListener('change',gcsf);}
 for(const id of ['oncNalBili','oncUgt','oncVariant','oncPembroCycles']){E(id).addEventListener('change',autoDose);E(id).addEventListener('input',autoDose);}
 E('oncDoseCopy').addEventListener('click',async()=>{if(!doseText)return;try{await navigator.clipboard.writeText(doseText);E('oncDoseCopyStatus').textContent='복사 완료';}catch(e){E('oncDoseCopyStatus').textContent='복사 실패: 브라우저 권한 확인';}});
}
function resetExtras(){
 for(const id of ['oncHeight','oncWeight','oncNalBili','oncUgt','oncPlanAdj','oncPlanInterval','oncPlanPrior','oncPlanResponse','oncPlanResect','oncPlanBio','oncGage','oncGrisk','oncGfactor','oncGprev','oncGanc','oncGfever','oncGintensity','oncRefundUsed'])E(id).value='';
 E('oncFullHistory')?.querySelectorAll('select').forEach(s=>s.value='');E('oncPlanLine').value='0';E('oncRefundProduct').value='0';E('oncRefundEra').value='old';dose();
}

fetch('modules/oncology/rules.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('data');return r.json();}).then(d=>{if(!Array.isArray(d.rows)||!d.sources)throw Error('invalid');dataset=d;setupExtras();for(const s of Object.values(d.sources)){const li=make('li');li.append(link(s));E('oncSources').append(li);}rebuild();}).catch(()=>{verdict('oncCoverage','건강보험 급여','데이터 로딩 실패','페이지를 새로고침하십시오. 급여 판정을 제공하지 않습니다.','warn');});
});
