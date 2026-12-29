ClinicModule.register('oncology',function(){
'use strict';
const E=id=>document.getElementById(id),form=E('oncForm');let dataset=null,chosen=null;
const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e;};
const number=id=>{const e=E(id);return e.value!==''&&e.validity.valid&&Number.isFinite(e.valueAsNumber)?e.valueAsNumber:null;};
function link(source){const a=make('a',source.label);a.href=source.url;a.target='_blank';a.rel='noopener';return a;}
function verdict(id,label,title,detail,style){const e=E(id);e.className='verdict '+style;e.replaceChildren(make('span',label,'label'),make('strong',title,'headline'),make('p',detail));}
function selectRegimen(){
 const r=dataset.rows.find(r=>r.id===E('oncRegimen').value);chosen=r||null;E('oncConditions').replaceChildren();E('oncCompleted').value='';E('oncMonths').value='';E('oncExtension').value='';E('oncSafety').checked=false;
 E('oncCycles').hidden=!r||(!r.cap&&!r.phase);E('oncIci').hidden=!r||!r.ici;E('oncLineWrap').hidden=E('oncMode').value!=='pal';
 E('oncCycleLabel').firstChild.textContent=r?.combine?'선행+보조 FOLFIRINOX 완료 주기 (합계)':r?.phase?'GP 병용 완료 주기 (신규 0)':'현재 요법 이미 완료한 주기 (이번 투여 전)';
 if(r)r.conditions.forEach((text,i)=>{const label=make('label',text,'field'),s=make('select');s.id='oncCond'+i;for(const [v,l] of [['','미확인'],['yes','충족'],['no','미충족']]){const o=make('option',l);o.value=v;s.append(o);}label.append(s);E('oncConditions').append(label);});render();
}
function rebuild(){
 const cancer=E('oncCancer').value,mode=E('oncMode').value,s=E('oncRegimen');s.replaceChildren();
 let o=make('option','요법 선택');o.value='';s.append(o);
 for(const r of dataset.rows.filter(r=>r.cancer===cancer&&r.mode===mode)){o=make('option',r.name+(r.uncertain?' (확인 필요)':''));o.value=r.id;s.append(o);}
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
function render(){
 if(!dataset)return;const r=chosen;E('oncCopyStatus').textContent='';
 if(!r){verdict('oncCoverage','건강보험 급여','요법 선택 필요','공고 조건을 평가할 요법을 선택하십시오.','no');verdict('oncClinical','임상 치료 참고','대기','','');verdict('oncAction','실제 처방 검토','대기','','');E('oncPhase').hidden=true;E('oncRuleSource').replaceChildren();E('oncEmr').value='';E('oncCopy').disabled=true;return;}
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
form.addEventListener('input',e=>{if(['oncCancer','oncMode','oncRegimen'].includes(e.target.id))return;render();});form.addEventListener('change',e=>{if(!dataset)return;if(['oncCancer','oncMode'].includes(e.target.id))rebuild();else if(e.target.id==='oncRegimen')selectRegimen();else render();});form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('reset',()=>queueMicrotask(()=>{if(dataset)rebuild();}));
E('oncCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(E('oncEmr').value);E('oncCopyStatus').textContent='복사 완료';}catch(e){E('oncEmr').focus();E('oncEmr').select();E('oncCopyStatus').textContent='기록 선택 완료. Ctrl/Cmd+C로 복사.';}});
function dose(){const h=number('oncHeight'),w=number('oncWeight'),bsa=h!==null&&w!==null?Math.sqrt(h*w/3600):null;E('oncBsa').textContent=bsa===null?'—':bsa.toFixed(2);for(let i=0;i<5;i++){const d=number('oncMg'+i),red=number('oncDr'+i);E('oncOut'+i).textContent=bsa!==null&&d!==null&&red!==null?(bsa*d*(1-red/100)).toFixed(1):'—';}}
for(let i=0;i<5;i++){const tr=make('tr'),name=make('td','약제 '+(i+1)),a=make('td'),b=make('td'),out=make('td','—');out.id='oncOut'+i;for(const [cell,id,min,max,val] of [[a,'oncMg'+i,0.01,10000,''],[b,'oncDr'+i,0,100,'0']]){const el=make('input');el.type='number';el.id=id;el.min=min;el.max=max;el.step='any';el.value=val;el.setAttribute('aria-label',id);el.addEventListener('input',dose);cell.append(el);}tr.append(name,a,b,out);E('oncDoses').append(tr);}
for(const id of ['oncHeight','oncWeight'])E(id).addEventListener('input',dose);
fetch('modules/oncology/rules.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('data');return r.json();}).then(d=>{if(!Array.isArray(d.rows)||!d.sources)throw Error('invalid');dataset=d;for(const s of Object.values(d.sources)){const li=make('li');li.append(link(s));E('oncSources').append(li);}rebuild();}).catch(()=>{verdict('oncCoverage','건강보험 급여','데이터 로딩 실패','페이지를 새로고침하십시오. 급여 판정을 제공하지 않습니다.','warn');});
});
