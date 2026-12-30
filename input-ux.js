/* Shared presentation-only input guidance. Clinical and reimbursement engines are unchanged. */
(function(){
'use strict';
const host=document.getElementById('moduleHost');
if(!host)return;
const owned='clinic-ux-owned', configs=new Map(), timers=new WeakMap();
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x;};
const kinds={required:'필수',conditional:'조건부 필수',optional:'선택',risk:'위험·금기 (해당 시 체크)'};
const scopes={clinical:'진단·치료',coverage:'급여',safety:'처방 안전성',dose:'용량 계산'};
const visible=x=>!!x&&!x.closest('[hidden],.hide');
const field=x=>x.closest('label')||x.parentElement;
function name(x){const l=x.closest('label');if(l){const t=[...l.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim();if(t)return t;}
const m=x.id.match(/^onc(Mg|Dr)(\d+)$/);return m?'약제 '+(Number(m[2])+1)+(m[1]==='Mg'?' 용량 (mg/m²)':' 감량률 (%)'):x.getAttribute('aria-label')||x.id;}
function confirmControl(x){
 const l=field(x);let s=l.querySelector('select[data-clinic-confirm]');
 if(s)return s;
 s=el('select',owned+' clinic-confirm');s.dataset.clinicConfirm=x.id;s.id='clinic-confirm-'+x.id;l.htmlFor=s.id;s.setAttribute('aria-label',name(x)+' 확인 상태');
 for(const [v,t] of [['','미확인'],['yes','예 / 확인 완료'],['no','아니오 / 미충족']]){const o=el('option','',t);o.value=v;s.append(o);}
 s.value=x.checked?'yes':'';x.hidden=true;l.classList.add('clinic-confirm-label');l.append(s);return s;
}
function context(page,config){
 const q=id=>page.querySelector('#'+id),v=id=>q(id)?.value??'',num=id=>{const x=q(id);return x&&x.value!==''&&x.validity.valid&&Number.isFinite(x.valueAsNumber)?x.valueAsNumber:null;},c=id=>!!q(id)?.checked;
 const title=id=>q(id)?.querySelector('.headline')?.textContent||'', detail=id=>q(id)?.querySelector('p')?.textContent||'';
 const rules=[],groups=[],negative=[];
 const confirmation=id=>{const x=q(id);return x?field(x).querySelector('select[data-clinic-confirm]')?.value??(x.checked?'yes':''):'';};
 function require(ids,why,scope='clinical',kind='conditional',done=null){
  const fields=(Array.isArray(ids)?ids:[ids]).map(q).filter(x=>x&&visible(field(x)));if(!fields.length)return;
  const isDone=done===null?fields.every(x=>x.type==='number'?num(x.id)!==null:x.type==='checkbox'?confirmation(x.id)!=='':!['','unknown'].includes(x.value)):done;
  groups.push({fields,why,scope,kind,done:isDone});
  for(const x of fields){rules.push({x,kind,missing:!isDone,why});if((x.type==='checkbox'&&confirmation(x.id)==='no')||((x.id.startsWith('oncCond')||x.id==='oncExtension')&&x.value==='no'))negative.push({x,why:'아니오 / 미충족으로 응답함. '+why,scope});}
 }
 return {page,q,v,num,c,title,detail,confirmation,require,rules,groups,negative};
}
function lipid(t){
 const {v,num,title,require}=t;
 require('ldl','초회 급여 및 임상 위험 판정에 치료 전 LDL-C가 필요합니다.','coverage','required');
 require('hdl','위험인자 계산에 HDL-C가 필요합니다.','coverage','required');
 if(num('ldl')===null||num('hdl')===null)return;
 if(v('extra')==='yes'&&v('disease')==='none')require('disease','급여 동반질환을 선택했으므로 해당 환자 분류를 직접 선택해야 합니다.','clinical','conditional',false);
 if(/스타틴.*(권고|고려)/.test(title('clinical'))&&v('prior')==='none'&&v('hepatic')!=='contra'&&v('frailty')!=='pregnancy'){
  require('renal','신규 스타틴의 신기능 및 용량 제한 평가에 필요합니다.','safety');
  require('hepatic','활동성 간질환 및 간기능 금기 평가에 필요합니다.','safety');
  require('interactions','약물 상호작용·금기 검토 완료 여부를 명시하십시오.','safety');
 }
}
function dm(t){
 const {v,num,c,title,detail,require}=t;
 if(v('dmType')!=='t2'||c('dmEmergency')||/즉시 안전성/.test(title('dmClinical')))return;
 const a=c('dmA1cUnreliable')?null:num('dmA1c'), f=num('dmFbs'), o=num('dmOgtt'), r=num('dmRandom'), pp=num('dmPp'), stage=Number(v('dmStage'));
 const dx=Number(a!==null&&a>=6.5)+Number(f!==null&&f>=126)+Number(o!==null&&o>=200), symptomatic=c('dmSymptoms')&&r!==null&&r>=200, confirmed=v('dmDx')==='confirmed'||dx>=2||symptomatic;
 const diag=[...(c('dmA1cUnreliable')?[]:['dmA1c']),'dmFbs','dmOgtt',...(c('dmSymptoms')?['dmRandom']:[])];
 if(!confirmed){
  if(dx===0&&[a,f,o,r].every(x=>x===null))require(diag,'진단 평가에 사용할 검사 중 해당 검사를 입력하십시오. 모든 검사가 필수는 아닙니다.','clinical','required',false);
  else if(dx===1)require('dmDx','단일 이상 검사만으로 확진하지 않습니다. 반복/다른 검사 확인 또는 확진 이력 확인이 필요합니다.','clinical','conditional',false);
  return;
 }
 if(stage===0&&title('dmCoverage').includes('신규 급여 근거'))require(diag,'초회 치료 당시 진단 검사 근거를 확인하십시오. 가능한 검사를 입력합니다.','coverage','conditional',false);
 if(stage===1||stage===2){
  require('dmMed1','현재 경구 약제 성분을 선택하십시오.','coverage');
  if(stage===2)require('dmMed2','현재 두 번째 경구 약제 성분을 선택하십시오.','coverage');
  if(title('dmCoverage').includes('투여기간')||/^[23]제 추가/.test(title('dmCoverage')))require('dmDuration','현재 요법의 충분한 투여기간 여부를 확인하십시오.','coverage');
  if(stage===1&&[a,f,pp].every(x=>x===null)&&!['ins','glp'].includes(v('dmCandidate')))require([...(c('dmA1cUnreliable')?[]:['dmA1c']),'dmFbs','dmPp'],'2제 추가 급여에 HbA1c, FBS, PP2 중 해당 검사가 필요합니다.','coverage','conditional',false);
  if(stage===2&&a===null&&!c('dmA1cUnreliable')&&!title('dmCoverage').includes('GLP-1'))require('dmA1c','3제/인슐린 추가 급여 수치 평가에는 유효한 HbA1c가 필요합니다.','coverage');
 }
 if(stage===0&&title('dmCoverage').includes('초기 인슐린')&&a===null&&!c('dmA1cUnreliable'))require('dmA1c','초기 인슐린의 일반 급여 수치 기준 확인에 필요합니다.','coverage');
 if(title('dmAction').includes('처방 전 확인')||title('dmAction').includes('처방 후보')){
  require('dmEgfr','신규·추가 약제 신기능 안전성 및 용량 판단에 필요합니다.','safety');
  require('dmLiver','간기능 관련 약제 제한 평가에 필요합니다.','safety');
  require('dmReviewed','금기·상호작용·알레르기 검토 여부를 확인하십시오.','safety');
 }
}
function hf(t){
 const {v,num,c,require,confirmation}=t, ef=num('hfEf'), nyha=Number(v('hfNyha')), sym=nyha>=2&&nyha<=4;
 const urgent=c('hfRed')||v('hfStage')==='acute'||(num('hfBp')!==null&&num('hfBp')<90)||(num('hfHr')!==null&&num('hfHr')<40)||(num('hfK')!==null&&(num('hfK')>=6||num('hfK')<2.5))||(num('hfNa')!==null&&num('hfNa')<120);
 if(urgent)return;
 require('hfEf','현재 EF가 있어야 HF 분류와 약제 적응증을 평가합니다.','clinical','required');
 require('hfDx','객관적 HF 확진 여부를 확인해야 신규 치료 판정이 가능합니다.','clinical','required');
 require('hfStage','급성 악화와 안정적 만성 HF를 구분하십시오.','clinical','required');
 require('hfNyha','NYHA 증상 등급은 약제 적응증 및 급여 평가에 필요합니다.','clinical','required');
 if(v('hfDx')!=='confirmed'||v('hfStage')!=='stable'||ef===null)return;
 for(const [id,reason] of [['hfBp','저혈압 및 혈역학적 안전성'],['hfHr','서맥 및 BB 안전성'],['hfG','신기능과 약제별 제한'],['hfK','칼륨과 RAASi/MRA 안전성'],['hfVolume','울혈·저혈량 및 이뇨제 판단'],['hfReviewed','제품 허가·금기·상호작용 검토']])require(id,reason+' 평가에 필요합니다.','safety');
 if(v('hfVolume')==='wet')require('hfNa','울혈에서 이뇨제 조정 전 Na 확인이 필요합니다.','safety');
 if(sym){
  if(ef<=40)require('hfStandard','ARNI 급여의 표준치료 병용 조건을 확인하십시오.','coverage');
  require('hfDiabetes','SGLT2i 비당뇨 HF 급여 적용 여부 확인에 필요합니다.','coverage');
  if(v('hfDiabetes')==='no'){
   if(ef<=40)require('hfStableStd','비당뇨 EF ≤40%의 안정 표준치료 여부를 확인하십시오.','coverage');
   else{
    require('hfSigns','EF >40%에서 HF 증상 및 징후 여부를 확인하십시오.','coverage');
    if(c('hfSigns')&&!c('hfAdmit')&&!(c('hfEcho')&&((num('hfNt')??-1)>=125||(num('hfBnp')??-1)>=35))){
     require('hfAdmit','최근 12개월 HF 응급실·입원 여부를 확인하십시오. 객관적 검사 경로로도 평가 가능합니다.','coverage');
     if(confirmation('hfAdmit')!=='yes'){
      require('hfEcho','입원 경로가 없을 때 객관적 심장 이상 여부를 확인하십시오.','coverage');
      if(c('hfEcho')&&num('hfNt')===null&&num('hfBnp')===null)require(['hfNt','hfBnp'],'객관적 검사 경로에서는 NT-proBNP 또는 BNP 중 해당 수치가 필요합니다.','coverage','conditional',false);
     }
    }
   }
  }
 }
 for(const [med,dose] of [['hfRa','hfRaDose'],['hfBb','hfBbDose'],['hfMra','hfMraDose'],['hfSg','hfSgDose'],['hfLoop','hfLoopDose']]){
  if(!['none','other',''].includes(v(med))&&(med!=='hfLoop'||v('hfVolume')==='wet'))require(dose,'현재 복용 약제의 용량 확인 후 유지·증량을 평가합니다.','dose');
 }
 if([['hfRa','hfRaDose',{arni:[50,100],ena:[2.5,5,10],val:[40,80]}],['hfBb','hfBbDose',{biso:[1.25,2.5,3.75,5,7.5],carv:[3.125,6.25,12.5]}],['hfMra','hfMraDose',{spiro:[12.5,25]}]].some(([m,d,steps])=>steps[v(m)]?.includes(num(d))))require('hfTitrate','현재 용량 유지 기간과 내약성 확인 여부가 다음 증량 단계에 필요합니다.','dose');
}
function oncology(t){
 const {page,v,num,c,require}=t;
 const s=t.q('oncRegimen');if(s?.options.length===1&&s.options[0].textContent==='로딩 중')return;
 require('oncRegimen','급여 기준을 적용할 항암요법을 선택하십시오.','coverage','required');
 if(v('oncRegimen')){
  if(v('oncMode')==='pal')require('oncLine','해당 고식적 요법의 치료 차수 기준 확인에 필요합니다.','coverage');
  require('oncCompleted','이미 완료한 주기 수 확인에 필요합니다. 처음 투여라면 0을 입력하십시오.','coverage');
  require('oncMonths','ICI 경과 기간을 개월로 입력하십시오. 처음 투여라면 0입니다.','coverage');
  if(num('oncMonths')!==null&&num('oncMonths')>=12&&num('oncMonths')<24)require('oncExtension','12개월 이상 24개월 미만의 공고 연장 요건을 확인하십시오.','coverage');
  for(const x of page.querySelectorAll('#oncConditions select'))require(x.id,'해당 공고 조건의 충족 / 미충족을 선택하십시오.','coverage');
  if(!c('oncRed')){
   require('oncPs','ECOG 전신상태 평가가 처방 검토에 필요합니다.','safety');
   require('oncSafety','혈액검사·장기기능·독성·허가 및 병원 프로토콜 검토 여부를 명시하십시오.','safety');
  }
 }
 if([0,1,2,3,4].some(i=>num('oncMg'+i)!==null)){require('oncHeight','BSA 기반 용량 계산을 위한 키가 필요합니다.','dose');require('oncWeight','BSA 기반 용량 계산을 위한 체중이 필요합니다.','dose');}
}
function register(id,config){configs.set(id,config);}
register('lipidPage',{form:'form',result:'results',verdicts:{coverage:'coverage',clinical:'clinical',safety:'action'},confirm:['interactions'],risk:[],build:lipid});
register('dmPage',{form:'dmForm',result:'dmResults',verdicts:{coverage:'dmCoverage',clinical:'dmClinical',safety:'dmAction'},confirm:['dmDuration','dmReviewed'],risk:['dmEmergency','dmCatabolic','dmA1cUnreliable','dmMetNo','dmDialysis','dmHypo','dmPancreas','dmAcute'],build:dm});
register('hfPage',{form:'hfForm',result:'hfResults',verdicts:{coverage:'hfCov',clinical:'hfClinical',safety:'hfAction'},confirm:['hfReviewed','hfStandard','hfStableStd','hfSigns','hfEcho','hfAdmit','hfWash','hfTitrate'],risk:['hfRed','hfDial','hfAki','hfHypo','hfBlock','hfAsthma','hfAngio','hfDka','hfLiver'],build:hf});
register('oncologyPage',{form:'oncForm',verdicts:{coverage:'oncCoverage',clinical:'oncClinical',safety:'oncAction'},confirm:['oncSafety'],risk:['oncRed'],build:oncology});
function invalidReason(x){
 const v=x.validity;if(!v||v.valid)return '';
 if(v.badInput||v.typeMismatch)return '숫자 형식을 확인하십시오.';
 if(v.rangeUnderflow)return '최소 '+x.min+' 이상 입력하십시오.';
 if(v.rangeOverflow)return '최대 '+x.max+' 이하 입력하십시오.';
 if(v.stepMismatch)return '허용 입력 간격 '+x.step+'에 맞추십시오.';
 return '입력값 형식을 확인하십시오.';
}
function go(x){
 const l=field(x),native=x.hidden?l.querySelector('select[data-clinic-confirm]'):x;if(!visible(native))return;
 for(let parent=l.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
 const target=optionFocus(native);
 l.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 target.focus({preventScroll:true});l.classList.add('clinic-ux-flash');clearTimeout(timers.get(l));timers.set(l,setTimeout(()=>l.classList.remove('clinic-ux-flash'),2400));
}
function button(x,text){const b=el('button','clinic-ux-jump',text);b.type='button';b.addEventListener('click',()=>go(x));return b;}
function decorate(page,config){
 const form=page.querySelector('#'+config.form),grid=page.querySelector('.decision-grid');if(!form||!grid)return;
 for(const id of config.confirm){const x=page.querySelector('#'+id);if(!x)continue;const s=confirmControl(x);if(x.checked&&s.value!=='yes')s.value='yes';if(!x.checked&&s.value==='yes')s.value='';}
 const t=context(page,config);config.build(t);
 const inputs=[...form.querySelectorAll('input,select'),...page.querySelectorAll('#oncHeight,#oncWeight,#oncDoses input')].filter(x=>!x.matches('[data-clinic-confirm]'));
 const invalid=[];
 for(const x of inputs){
  if(!visible(x)&&!x.matches('[hidden]'))continue;
  const l=field(x);if(!visible(l))continue;
  const rule=t.rules.find(r=>r.x===x),kind=rule?.kind||(config.risk.includes(x.id)?'risk':config.confirm.includes(x.id)?'conditional':'optional');
  let error=invalidReason(x);
  if(x.id==='hfDbp'&&t.num('hfDbp')!==null&&t.num('hfBp')!==null&&t.num('hfDbp')>=t.num('hfBp'))error='DBP는 SBP보다 낮아야 합니다.';
  if(error)invalid.push({x,why:error});
  const target=x.hidden?l.querySelector('select[data-clinic-confirm]'):x;
  let info=l.querySelector(':scope > .clinic-ux-info');
  if(!info){info=el('span',owned+' clinic-ux-info');l.append(info);}
  const missing=!!rule?.missing;
  const message=error|| (missing?rule.why:'');
  const label=kinds[kind]+(x.type==='checkbox'&&kind==='optional'&&!config.confirm.includes(x.id)?' · 해당 시 체크':'');
  const key=kind+'|'+message+'|'+label;
  if(info.dataset.key!==key){
   info.dataset.key=key;info.replaceChildren(el('span','clinic-ux-badge '+kind,label));
   if(message)info.append(el('span','clinic-ux-reason',message));
  }
  l.classList.toggle('clinic-ux-required-missing',missing&&kind==='required');
  l.classList.toggle('clinic-ux-conditional-missing',missing&&kind==='conditional');
  l.classList.toggle('clinic-ux-invalid',!!error);
  if(target){if(error||missing)target.setAttribute('aria-invalid','true');else target.removeAttribute('aria-invalid');}
 }
 const actionBox=config.verdicts.safety&&page.querySelector('#'+config.verdicts.safety);if(actionBox&&actionBox.parentElement===grid&&grid.firstElementChild!==actionBox)grid.prepend(actionBox);
 let summary=grid.nextElementSibling;
 if(!summary?.classList.contains('clinic-ux-summary')){summary=grid.previousElementSibling?.classList.contains('clinic-ux-summary')?grid.previousElementSibling:el('div',owned+' clinic-ux-summary');grid.after(summary);}
 const pending=t.groups.filter(g=>!g.done),done=t.groups.length-pending.length;
 const key=JSON.stringify([done,t.groups.length,pending.map(g=>[g.scope,g.why,g.fields.map(x=>[x.id,name(x)])]),invalid.map(g=>[g.x.id,g.why]),t.negative.map(g=>g.x.id)]);
 if(summary.dataset.key!==key){
  summary.dataset.key=key;summary.replaceChildren(el('h3','',pending.length||invalid.length?'추가 입력 필요':'입력 확인 완료'),el('p','clinic-ux-status',pending.length||invalid.length?'누락 '+pending.length+' · 입력 오류 '+invalid.length:'현재 경로의 필수 입력 확인 완료'));if(pending.length||invalid.length)summary.append(el('p','clinic-ux-caption','아래 항목을 누르면 입력 위치로 이동합니다. 입력 미완료는 급여 미충족과 다릅니다.'));
  for(const [scope,label] of Object.entries(scopes)){
   const group=pending.filter(g=>g.scope===scope);if(!group.length)continue;
   summary.append(el('strong','clinic-ux-group',label));
   for(const g of group){const row=el('div','clinic-ux-item '+g.kind);for(const x of g.fields)row.append(button(x,name(x)));row.append(el('small','',g.why));summary.append(row);}
  }
  for(const g of invalid){const row=el('div','clinic-ux-item invalid');row.append(button(g.x,name(g.x)),el('small','',g.why));summary.append(row);}
  if(t.negative.length){summary.append(el('strong','clinic-ux-group','명시적 미충족 / 아니오 응답 (누락 아님)'));for(const g of t.negative){const row=el('div','clinic-ux-item negative');row.append(button(g.x,name(g.x)),el('small','',g.why));summary.append(row);}}
 }
 for(const [scope,id] of Object.entries(config.verdicts)){
  const box=page.querySelector('#'+id);if(!box)continue;
  const groups=pending.filter(g=>g.scope===scope||(scope==='clinical'&&g.scope==='coverage')||(scope==='safety'&&g.scope==='dose'));
  const first=groups[0]?.fields[0]||(scope==='safety'?invalid[0]?.x:null);
  const old=box.querySelector('.clinic-ux-verdict-link');
  if(!first){old?.remove();continue;}
  if(old?.dataset.target===first.id&&old.dataset.count===String(groups.length))continue;
  old?.remove();const b=button(first,'입력 확인 '+(groups.length?groups.length+'항목':'오류')+' · 이동');b.classList.add(owned,'clinic-ux-verdict-link');b.dataset.target=first.id;b.dataset.count=String(groups.length);box.append(b);
 }
}

// Presentation adapter: native selects remain the sole source of truth for every calculator.
const optionGroups=new WeakMap(), groupOwners=new WeakMap();
function choose(select,index){
 const option=select.options[index];
 if(!option||select.disabled||option.disabled||option.parentElement?.disabled)return;
 if(select.selectedIndex===index)return;
 select.selectedIndex=index;
 select.dispatchEvent(new Event('input',{bubbles:true}));
 select.dispatchEvent(new Event('change',{bubbles:true}));
 schedule();
}
function syncOptions(page){
 for(const group of page.querySelectorAll('.clinic-options')){
  const select=groupOwners.get(group);
  if(!select||!select.isConnected||select.nextElementSibling!==group)group.remove();
 }
 for(const select of page.querySelectorAll('select')){
  if(select.multiple||select.size>1)continue;
  let group=optionGroups.get(select);
  if(!group||group.parentElement!==select.parentElement||select.nextElementSibling!==group){
   group=el('span',owned+' clinic-options');group.setAttribute('role','radiogroup');
   group.setAttribute('aria-label',select.getAttribute('aria-label')||name(select)||'선택');
   optionGroups.set(select,group);groupOwners.set(group,select);
   select.after(group);
   group.addEventListener('click',event=>{
    const item=event.target.closest?.('[data-option-index]');if(!item||!group.contains(item))return;
    event.preventDefault();event.stopPropagation();choose(select,Number(item.dataset.optionIndex));
    if(item.isConnected)item.focus({preventScroll:true});
   });
   group.addEventListener('keydown',event=>{
    const item=event.target.closest?.('[data-option-index]');if(!item)return;
    const options=[...group.querySelectorAll('[data-option-index]:not([aria-disabled="true"])')];
    let next=null,i=options.indexOf(item);
    if(['ArrowRight','ArrowDown'].includes(event.key))next=options[(i+1)%options.length];
    else if(['ArrowLeft','ArrowUp'].includes(event.key))next=options[(i+options.length-1)%options.length];
    else if(event.key==='Home')next=options[0];else if(event.key==='End')next=options.at(-1);
    else if(event.key===' '||event.key==='Enter')next=item;else return;
    event.preventDefault();event.stopPropagation();if(next){choose(select,Number(next.dataset.optionIndex));next.focus({preventScroll:true});}
   });
  }
  const arr=[...select.options], signature=JSON.stringify(arr.map(o=>[o.textContent,o.value,o.disabled||!!o.parentElement?.disabled]));
  if(group.dataset.signature!==signature){
   group.dataset.signature=signature;group.replaceChildren();
   for(const [i,option] of arr.entries()){
    const item=el('span','clinic-option',option.textContent.trim());item.setAttribute('role','radio');item.dataset.optionIndex=String(i);group.append(item);
   }
  }
  const use=arr.length>1;select.classList.toggle('clinic-native-option',use);
  group.hidden=!use||select.hidden;group.classList.toggle('clinic-options-many',arr.length>9);
  group.setAttribute('aria-disabled',String(select.disabled));
  const available=arr.findIndex(o=>!o.disabled&&!o.parentElement?.disabled);
  const selected=select.selectedIndex, selectedUsable=selected>=0&&!arr[selected].disabled&&!arr[selected].parentElement?.disabled;
  for(const [i,item] of [...group.children].entries()){
   const disabled=select.disabled||arr[i].disabled||!!arr[i].parentElement?.disabled;
   item.classList.toggle('clinic-option-unknown',['','unknown'].includes(arr[i].value)&&/미확인|선택|미검사|불명/.test(arr[i].textContent));item.setAttribute('aria-checked',String(i===selected));
   item.setAttribute('aria-disabled',String(disabled));item.tabIndex=!disabled&&i===(selectedUsable?selected:available)?0:-1;
  }
  if(select.getAttribute('aria-invalid')==='true')group.setAttribute('aria-invalid','true');else group.removeAttribute('aria-invalid');
 }
}
function optionFocus(select){const g=optionGroups.get(select);return g&&!g.hidden?g.querySelector('[tabindex="0"]')||g.querySelector('[aria-checked="true"]')||select:select;}


/* Explicit batch entry for observed negatives; never infer or prefill clinical findings. */
const negativeDefaults={"lipidPage":{"hepatic":"safe"},"dmPage":{"dmRecentLow":"none","dmLiver":"normal"},"hfPage":{"hfVolume":"dry","hfDiabetes":"no"},"oncologyPage":{"oncGfactor":"no","oncGprev":"no","oncGfever":"no"},"htnPage":{"htn-acute":"no","htn-special":"no","htn-risk":"low","htn-med":"none","htn-lowdose":"no"},"hbvPage":{"hbv-liver":"none","hbv-flare":"no","hbv-preg":"no"},"hcvPage":{"hcv-liver":"none","hcv-prior":"none","hcv-preg":"no","hcv-interact":"none","hcv-special":"no"},"ckdPage":{"ckd-acute":"no","ckd-dial":"no","ckd-dm":"no","ckd-hf":"no","ckd-risk":"no","ckd-ras":"none","ckd-sglt":"none","ckd-fine":"none"},"afPage":{"af-hf":"no","af-htn":"no","af-dm":"no","af-stroke":"no","af-vasc":"no","af-valve":"no","af-acute":"no","af-special":"no","af-med":"none","af-pgp":"no"},"copdPage":{"copd-acute":"no","copd-med":"none","copd-pneumonia":"no"},"vtePage":{"vte-urgent":"no","vte-special":"no"},"goutPage":{"gout-sepsis":"no","gout-tophus":"no","gout-stone":"no","gout-cv":"no","gout-ult":"none","gout-risk":"no","gout-colch":"no"},"thyroidPage":{"thyroid-risk":"no","thyroid-special":"no","thyroid-urgent":"no","thyroid-med":"none"},"anemiaPage":{"anemia-urgent":"no","anemia-infection":"no","anemia-dial":"no"},"electrolytePage":{"electrolyte-sym":"no"},"pancreatitisPage":{"pancreatitis-organ":"none","pancreatitis-comp":"no","pancreatitis-shock":"no","pancreatitis-sirs":"no","pancreatitis-overload":"no","pancreatitis-cholangitis":"no","pancreatitis-obstruction":"no","pancreatitis-infection":"no"},"painPage":{"pain-tox":"none","pain-red":"no","pain-nsaid":"none"},"steroidPage":{"steroid-acute":"no","steroid-stress":"no","steroid-withdraw":"no","steroid-otherimm":"no"}};
const quickPanels=new WeakMap();
function negativeFields(page){
 const entries=Object.entries(negativeDefaults[page.id]||{});
 return entries.flatMap(([id,value])=>{
  const x=page.querySelector('#'+id);
  if(!x||x.tagName!=='SELECT'||x.disabled||!visible(x)||x.closest('details:not([open])')||!['','unknown'].includes(x.value))return [];
  const i=[...x.options].findIndex(o=>o.value===value&&!o.disabled&&!o.parentElement?.disabled);
  return i<0?[]:[{x,i,value,label:name(x)+' → '+x.options[i].textContent.trim()}];
 });
}
function quickNegatives(page){
 let panel=quickPanels.get(page),items=negativeFields(page);
 if(!items.length){if(panel)panel.hidden=true;return;}
 const form=page.querySelector('form'),heading=form?.querySelector('h2');if(!form)return;
 if(!panel){
  panel=el('div',owned+' clinic-quick-negatives');
  const top=el('strong','','해당 없음 빠른 입력'),list=el('div','clinic-quick-list'),b=el('button','clinic-quick-button','아래 항목 모두 해당 없음 · 적용');
  b.type='button';
  b.addEventListener('click',()=>{
   const current=negativeFields(page);
   if(panel.dataset.key!==JSON.stringify(current.map(a=>[a.x.id,a.value,a.label]))){quickNegatives(page);return;}
   for(const a of current){if(negativeFields(page).some(z=>z.x===a.x&&z.value===a.value))choose(a.x,a.i);}
   schedule();
  });
  panel.append(top,list,b);
  if(heading)heading.after(panel);else form.prepend(panel);
  quickPanels.set(page,panel);
 }
 panel.hidden=false;
 const key=JSON.stringify(items.map(a=>[a.x.id,a.value,a.label]));
 if(panel.dataset.key===key)return;panel.dataset.key=key;
 panel.querySelector('.clinic-quick-list').textContent=items.map(a=>a.label).join(' · ');
 panel.querySelector('button').textContent='위 '+items.length+'개 항목 모두 확인됨 · 적용';
}

let scheduled=false;
function schedule(){if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;for(const page of host.children){const config=configs.get(page.id);if(!page.hidden){if(config)decorate(page,config);syncOptions(page);quickNegatives(page);}}});}
host.addEventListener('input',event=>{const s=event.target;if(s.matches?.('[data-clinic-confirm]')){const x=document.getElementById(s.dataset.clinicConfirm);if(x)x.checked=s.value==='yes';}schedule();},true);
host.addEventListener('change',event=>{const s=event.target;if(s.matches?.('[data-clinic-confirm]')){const x=document.getElementById(s.dataset.clinicConfirm);if(x)x.checked=s.value==='yes';}if(['oncCancer','oncMode','oncRegimen'].includes(s.id)){const x=host.querySelector('[data-clinic-confirm="oncSafety"]');if(x)x.value='';}schedule();},true);
host.addEventListener('reset',()=>queueMicrotask(schedule),true);
host.addEventListener('click',schedule,true);host.addEventListener('toggle',schedule,true);
new MutationObserver(records=>{if(records.some(r=>!r.target.closest?.('.'+owned)&&!(r.type==='childList'&&[...r.addedNodes,...r.removedNodes].length&&[...r.addedNodes,...r.removedNodes].every(n=>n.nodeType===1&&n.classList.contains(owned)))))schedule();}).observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','disabled','selected','value','label']});
Object.defineProperty(window,'ClinicInputUX',{value:Object.freeze({register}),writable:false});
schedule();
})();
