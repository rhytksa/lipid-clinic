(function(){'use strict';const id="pancreatitis",fields=["pain","lip","image","organ","comp","shock","sirs","bun","hct","weight","time","volume","urine","overload","cause","tg","cholangitis","obstruction","infection","oral","nrs"];const evaluate=function(v,n,need){
 const cards=[],add=(key,label,headline,body,style='')=>cards.push({key,label,headline,body,style}),req=(k,why,scope='clinical',kind='required')=>need(k,why,scope,kind);
 const lip=n('lip'),organ=v('organ'),comp=v('comp'),cause=v('cause'),shock=v('shock'),vol=v('volume'),time=v('time'),over=v('overload'),weight=n('weight'),urine=n('urine'),oral=v('oral'),inf=v('infection'),nrs=n('nrs');
 const dx=(v('pain')==='yes'?1:0)+(lip!==null&&lip>=3?1:0)+(v('image')==='yes'?1:0);
 const urgent=shock==='yes'||['persistent','ongoing'].includes(organ),risk=urgent||organ==='transient'||comp==='yes'||over==='yes'||vol==='over'||(urine!==null&&urine<0.5);
 const severity=organ==='persistent'?'중증':organ==='ongoing'?'장기부전 진행 중':organ==='transient'||comp==='yes'&&organ==='none'?'중등증':organ==='none'&&comp==='no'?'경증':'중증도 미분류';
 add('Clinical','진단 · 중증도',dx>=2?'급성 췌장염 · '+severity:'진단 기준 '+dx+'/3 충족',dx>=2?'다른 급성 복증 배제. '+(urgent?'장기부전/악화: 집중 감시 및 ICU 평가 우선.':''):'전형적 통증, 효소 ≥3×ULN, 특징적 영상 중 2개 필요. '+(urgent?'응급 평가를 지연하지 마십시오.':''),urgent?'warn':dx>=2?'ok':'no');
 if(dx<2){
 for(const k of ['pain','lip','image'])req(k,'진단 기준 3개 중 2개 확인');
 add('Action','수액',urgent?'응급 소생 평가':'진단 평가 먼저',urgent?'혈역학과 수액반응성에 따라 균형성 결정질 소생; 고정 속도 계산 금지.':'췌장염용 체중 기반 수액 계획은 진단 기준 확인 후 표시.',urgent?'warn':'no');
 return {cards,detail:cards.map(c=>c.label+': '+c.headline+' · '+c.body),urgent};
 }
 for(const [k,why] of [['organ','장기부전 기간에 따른 중증도'],['comp','국소/전신 합병증에 따른 중증도'],['shock','응급 소생 필요 여부'],['time','초기/후기 수액 구분'],['volume','볼루스 및 과부하 판단'],['overload','HF/CKD 과부하 위험'],['infection','치료용 항생제 적응증'],['cause','원인별 재발 예방'],['oral','경구 또는 경장영양 선택']])req(k,why);
 const fluidType='LR (하트만액, Hartmann) — 1차 선택. PSA(Plasma Solution A)는 대체 균형성 결정질; AP 직접 근거는 LR 우선. NS는 LR 부적합 시 대안. D5W는 초기 소생용 아님.';
 const monitor='3–6시간 내 BP/MAP, HR, 소변량(목표 ≥0.5 mL/kg/h), BUN/Hct, Cr/전해질 및 폐울혈 재평가. 악화 시 더 일찍.';
 if(urgent)add('Action','수액 · 응급','LR 소생 / ICU 평가',fluidType+' 쇼크·장기부전: 혈역학/수액반응성에 따라 개별 소생, 지속 저혈압이면 승압제·원인 치료 평가. 고정 속도 금지.','warn');
 else if(vol==='over')add('Action','수액','정규 bolus/정액 수액 보류','폐부종/과부하: 산소화·혈압·관류 확인, 과부하 치료 및 필요 시 이뇨/신대체 평가. '+monitor,'warn');
 else if(time==='later')add('Action','수액','24시간 이후: 감량 또는 중단',fluidType+' 경구/경장 섭취와 계속되는 손실을 반영하고, 저혈량이면 개별 보충. '+monitor+(risk?' 과부하/중등증 위험에서 고정 속도 금지.':''),'no');
 else if(risk)add('Action','수액','LR 우선 · 고정 속도 적용하지 않음',fluidType+' '+(over==='yes'?'HF/CKD 과부하 위험. ':urine!==null&&urine<0.5?'핍뇨: 저혈량/AKI 원인 평가. ':'중등증 또는 합병증. ')+(vol==='low'?'저혈량에 한해 소량 분할 보충, 매 투여 후 폐울혈/관류 재평가.':'Routine bolus 피하고 필요량을 혈량에 따라 개별 결정.')+' '+monitor,'no');
 else if(time==='early'&&shock==='no'&&organ==='none'&&comp==='no'&&over==='no'&&['normal','low'].includes(vol)){
 req('weight','LR 실제 mL/h 계산','dose');
 const bolus=vol==='low'?(weight===null?'10 mL/kg를 2시간 동안 보충 후 ':'LR '+Math.round(weight*10)+' mL를 2시간 동안 보충 후 '):'Routine bolus 불필요. ';
 add('Action','수액',weight===null?'LR 1.5 mL/kg/h · 체중 입력':'LR '+Math.round(weight*1.5)+' mL/h IV',bolus+(vol==='low'?'LR 1.5 mL/kg/h로 이어서 투여. ':'')+monitor+' '+fluidType,weight===null?'no':'ok');
 }else{const miss=[['time','수액 단계'],['volume','혈량'],['shock','응급 소견'],['organ','장기부전'],['comp','합병증'],['overload','HF/CKD 위험']].filter(([k])=>!v(k)).map(x=>x[1]);add('Action','수액','LR 우선 · '+(miss.length?miss.join(' / ')+' 입력':'상태 재평가'),fluidType+' 초기 안정 경증·저혈량 위험 없는 경우 1.5 mL/kg/h; 확정 전 고정 속도 적용 금지. '+monitor,'no');}
 const chol=cause==='biliary'&&v('cholangitis')==='yes';
 if(inf==='yes'||chol)add('Antibiotic','항생제','치료용 항생제 시작',chol?'담관염: 혈액배양(지연 없이), 경험적 항생제 + 24시간 이내 ERCP. 예: ceftriaxone + metronidazole 또는 중증/내성 위험에 따라 piperacillin-tazobactam.':'감염성 괴사/기타 감염 의심: 배양 및 감염원 확인. 감염성 괴사 후보 meropenem 또는 적절한 cephalosporin + metronidazole; 신기능/중증도/지역 감수성에 따라 선택·조절. 안정 괴사는 가능하면 4주 이후 step-up 중재.','warn');
 else if(inf==='no'&&(cause!=='biliary'||v('cholangitis')==='no'))add('Antibiotic','항생제','투여하지 않음','감염 근거 없음. 중증/무균 괴사에도 예방용 항생제는 사용하지 않음.','ok');
 else add('Antibiotic','항생제','예방 투여하지 않음','감염성 괴사·담관염·다른 감염 가능성 평가. 감염이 있으면 치료 시작.','no');
 if(urgent)add('Nutrition','영양','혈역학 안정 후 조기 장관영양','쇼크/저관류 교정 후 가능한 48시간 이내 경장영양. NG 우선, 위 불내약 시 NJ. TPN은 장관 불가 시.','no');
 else if(oral==='yes'&&shock==='no'&&organ==='none'&&comp==='no')add('Nutrition','영양','저지방 고형식 시작','내약되는 즉시, 통상 24–48시간 내 경구식. Lipase 정상화 기다리지 않음.','ok');
 else if(oral==='no'||['transient','persistent','ongoing'].includes(organ)||comp==='yes')add('Nutrition','영양','조기 NG 경장영양 고려','혈역학 안정 후 경구 가능하면 경구, 불가/불충분하면 NG 우선, 불내약 시 NJ. TPN은 장관 불가 시.','no');
 else add('Nutrition','영양','경구 내약성 평가','가능하면 조기 저지방식, 불가능하면 장관 경로 선택.','no');
 let painTitle=nrs===null?'NRS 평가 후 진통제 선택':nrs===0?'진통제 필요 시만':nrs<=3?'경증 통증 · 비opioid 우선':'중등도 이상 통증 · 적정 진통';
 let painBody='경증: acetaminophen(간질환/중복 성분 확인) 또는 NSAID(신장기능·출혈 위험 없을 때). 심한 통증: IV morphine 또는 fentanyl 단기 적정, 필요 시 PCA. AKI에서 NSAID 피하고 morphine 축적 유의; 호흡/진정 감시. 급성 통증에 fentanyl patch 신규 시작하지 않음.';
 if(urgent)painBody='응급 상태에서는 호흡·의식·혈압 감시하 단기 IV 진통제 적정. '+painBody;
 add('Analgesia','진통',painTitle,painBody,nrs!==null&&nrs>=7?'no':'');
 if(cause==='biliary'){
 req('cholangitis','담관염 → 응급 ERCP','clinical','conditional');req('obstruction','지속 폐쇄 → ERCP','clinical','conditional');
 if(chol)add('Etiology','원인 치료 · 담석','ERCP 24시간 이내','항생제와 담도 배액. 담낭절제는 회복 후 중증도에 따라 시기 결정.','warn');
 else if(v('obstruction')==='yes')add('Etiology','원인 치료 · 담석','지속 폐쇄 평가 → 치료적 ERCP','담관결석 확실하면 치료적 ERCP, 불확실하면 EUS/MRCP. 경증은 동일 입원 중 담낭절제.','no');
 else if(v('cholangitis')==='no'&&v('obstruction')==='no')add('Etiology','원인 치료 · 담석','응급 ERCP 불필요',severity==='경증'?'동일 입원 중 담낭절제 권고.':'중등증/중증·액체저류는 회복/저류 안정 후 담낭절제 시기 결정.','ok');
 else add('Etiology','원인 치료 · 담석','담관염·지속 폐쇄 여부 확인','담관염/지속 폐쇄 없으면 응급 ERCP 불필요.','no');
 }else if(cause==='tg'){req('tg','TG 원인 확인','clinical','conditional');add('Etiology','원인 치료 · 고TG',n('tg')===null?'TG 입력':n('tg')>=1000?'고TG 원인 가능성 높음':'다른 원인도 평가','혈당·당뇨·약물·음주 및 이차 원인 평가. 고혈당/DKA 시 인슐린 별도 적응증 적용. 회복 후 TG 관리. 혈장교환은 일상 시행하지 않음.','no');}
 else if(cause==='alcohol')add('Etiology','원인 치료 · 음주','금주 및 재발 예방','마지막 음주·금단 위험 평가, 필요 시 thiamine 및 금단 경로. 담석·TG 등 동반 원인도 평가.','ok');
 else add('Etiology','원인 평가','복부 US + LFT/TG/Ca','약물·음주력 확인. 원인불명/재발 시 EUS 또는 MRCP; 40세 이상 원인불명은 췌장 종양 감별.','no');
 add('Protease','단백분해효소 억제제','후탄 / 우리스틴: 일상 사용 권고 안 함','IAP 2025: 사망률·합병증 개선이 입증된 특이 치료 없음. 허가·급여가 치료 권고를 뜻하지 않음. 아래 국내 허가 참고.','');
 add('Coverage','국내 허가 및 급여 · 억제제','후탄: 급성기 급여 인정 기준 있음','HIRA 2020-161: 췌염 급성 증상 개선 목적으로 급성기 사용(해당 허가품목). 후탄 10 mg, D5W 500 mL에 2시간 IV, 1–2회/일 허가 참고. 우리스틴(ulinastatin): 급성 췌염 허가, 5만/10만 단위 급여 등재 확인; 췌염 별도 세부 인정기준은 확인되지 않음. 허가 초기 25,000–50,000 U/회 수액 500 mL, 1–2시간 IV, 1–3회/일. 둘 다 routine 처방 아님. 추가 수액량 포함, 과민반응 감시, 후탄 K 확인.','');
 add('Follow','재평가 · 검사',urgent?'즉시 / 집중 모니터링':'초기 3–6시간 재평가',(v('sirs')==='yes'||(n('bun')??0)>20||(n('hct')??0)>44?'SIRS/BUN/Hct 상승: 중증화 위험. ':'')+'활력, 관류, I/O, BUN/Cr/Hct/전해질. 진단 불명확 또는 48–72시간 내 호전 없을 때 CT 고려. Lipase 수치 정상화를 치료 종료 목표로 삼지 않음.',urgent?'warn':'');
 return {cards,detail:cards.map(c=>c.label+': '+c.headline+' · '+c.body),urgent};
};
ClinicModule.register(id,function(){
 const page=document.getElementById(id+'Page'),form=document.getElementById(id+'Form'),q=k=>document.getElementById(id+'-'+k),out=k=>document.getElementById(id+k);
 const v=k=>q(k)?.value??'',n=k=>{const x=q(k);return x&&x.value!==''&&x.validity.valid&&Number.isFinite(x.valueAsNumber)?x.valueAsNumber:null;};
 const make=(tag,cls,t)=>{const e=document.createElement(tag);e.className=cls;e.textContent=t;return e;};
 const verdict=(suffix,label,value,style)=>{const e=out(suffix);e.className='verdict '+style;e.replaceChildren(make('span','label',label),make('strong','headline',value));};
 function render(){
  const missing=[];
  const result=evaluate(v,n,(k,why,scope,kind)=>{const e=q(k);if(e&&(e.type==='number'?n(k)===null:!v(k)))missing.push(k);});
  const bad=fields.filter(k=>!q(k).closest('label').hidden&&!q(k).validity.valid);
  for(const suffix of ['Clinical','Action','Antibiotic','Nutrition','Analgesia','Etiology','Protease','Coverage','Follow']){
   const c=result.cards.find(c=>c.key===suffix),e=out(suffix);e.hidden=!c;
   if(c){verdict(suffix,c.label,c.headline,c.style);e.append(make('p','',c.body));}
  }
  const vals=fields.filter(k=>v(k)!==''&&!q(k).closest('label').hidden).map(k=>{const e=q(k);return e.closest('label').childNodes[0].textContent.trim()+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value);});
  out('Emr').value=['[급성 췌장염 진료 참고]',...vals,...result.detail,...(missing.length||bad.length?['입력 미완료/오류 있음']:[])].join('\n');
 }
 if(window.ClinicInputUX)window.ClinicInputUX.register(id+'Page',{form:id+'Form',result:id+'Results',verdicts:{coverage:id+'Coverage',clinical:id+'Clinical',safety:id+'Action'},confirm:[],risk:[],build(t){evaluate(v,n,(k,why,scope,kind)=>t.require(id+'-'+k,why,scope,kind));}});
 form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(render));
 out('Copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('Emr').value);out('CopyStatus').textContent='복사 완료';}catch(e){out('Emr').select();out('CopyStatus').textContent='자동 복사 불가: 선택된 내용을 직접 복사하세요.';}});
 render();
});
})();
