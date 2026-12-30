(function(){'use strict';
const M={morphpo:['Morphine PO','mg/24h',1,1],morphiv:['Morphine IV/SC','mg/24h',3,3],civ:['Morphine CIV','mg/h',72,72],oxy:['Oxycodone PO','mg/24h',1.5,2],targin:['Targin ER (oxycodone 성분량)','mg/24h',1.5,2,160],hydro:['Hydromorphone PO','mg/24h',4,4],codeine:['Codeine PO','mg/24h',.15,.15,240],trampo:['Tramadol PO','mg/24h',.25,.25,400],tramiv:['Tramadol IV','mg/24h',.3,.3,400],fpatch:['Fentanyl patch','µg/h',1.44,2.88],fiv:['Fentanyl IV','µg/24h',.3,.3],peth:['Pethidine','mg/24h'],sl:['Fentanyl SL/점막','µg/24h'],other:['기타 opioid (환산 불가)','용량']};
const fmt=x=>Number(x.toFixed(2)).toLocaleString('en-US',{maximumFractionDigits:2}),range=(a,b)=>Math.abs(a-b)<1e-8?fmt(a):fmt(a)+'–'+fmt(b);
function patchTable(m){if(!Number.isFinite(m)||m<30||m>=1125)return null;if(m<90)return 12;if(m<135)return 25;return 50+25*Math.floor((m-135)/90);}
const rescue={12:[5,2.5],25:[10,5],37:[15,7.5],50:[20,10],62:[25,12.5],75:[30,15],100:[40,20]};
function calc(rows,s){
let lo=0,hi=0,current=0,unknown=false,bad=false,entered=false,sl=false,tot={};
for(const r of rows){if(!r.k&&!r.raw)continue;if(!M[r.k]||!r.valid||!Number.isFinite(r.n)||r.n<=0){bad=true;continue;}const m=M[r.k];tot[r.k]=(tot[r.k]||0)+r.n;entered=true;if(r.k==='sl')sl=true;if(m[2]===undefined){unknown=true;continue;}if(r.k==='fpatch')current+=r.n;lo+=r.n*m[2];hi+=r.n*m[3];}
for(const k of Object.keys(tot)){if(M[k][4]&&tot[k]>M[k][4])bad=true;}
let p=!bad&&(current||patchTable(lo)),pr=rescue[p],emergency=s.red==='yes'||s.tox==='severe',missing=[],blocks=[];
const checks=[['nrs',s.nrs!==null,'NRS'],['rescue',s.count!==null,'PRN 횟수'],['tox',!!s.tox,'부작용'],['type',!!s.type,'통증 유형'],['tolerant',!!s.tolerant,'7일 이상 정규 opioid 내약성'],['organ',!!s.organ,'신장·간 기능'],['red',!!s.red,'전환 위험']];
for(const [k,ok,t] of checks)if(!ok)missing.push([k,t]);
if(unknown)blocks.push('환산 불가 opioid 포함 · 부분 합계');if(bad)blocks.push('약제/용량 또는 입력 범위 확인');if(s.invalid)blocks.push('통증/PRN 입력 범위 확인');
if(s.type&&s.type!=='cancer')blocks.push('안정적 만성 암성 통증이 아님');if(s.tolerant==='no')blocks.push('7일 이상 정규 opioid 내약성 미충족');if(s.organ==='risk')blocks.push('신장·간 기능 장애');if(s.red==='review')blocks.push('전환 위험 요인 있음');if(s.tox==='moderate')blocks.push('중등도 부작용');if(s.nrs!==null&&s.nrs>=7)blocks.push('중증 통증 재평가');
const established=current>=25||(tot.morphpo||0)>=60||((tot.oxy||0)+(tot.targin||0))>=30||(tot.hydro||0)>=8 || (!unknown&&lo>=60);
// explicit 7-day regular-dose confirmation is required; 24-hour total alone cannot establish tolerance.
if(s.tolerant==='yes'&&!established)blocks.push('입력 용량이 내약성 기준 미만');
const safe=entered&&lo>0&&!emergency&&!missing.length&&!blocks.length&&established;
let dir='NRS와 PRN 횟수를 입력하면 조절 방향을 표시합니다.';
if(emergency)dir='추가 opioid 투여·증량 보류, 즉시 의식/호흡·응급 원인 평가';
else if(s.tox==='moderate')dir='부작용 조절 및 감량/회전 평가';
else if(s.nrs!==null&&s.nrs>=7)dir='중증 통증: 원인 및 rescue 반응 신속 평가';
else if(s.count!==null&&s.count>=3)dir='PRN 반복 사용: 효과·원인 확인 후 기저약 재평가 (자동 증량하지 않음)';
else if(s.nrs!==null&&s.nrs<=3&&s.count!==null&&s.tox)dir='통증 조절 양호: 현재 기저약 유지 우선, 필요 시 회전';
else if(s.nrs!==null&&s.nrs>=4)dir='통증 조절 불충분: rescue 효과 및 기저약 재평가';
const oralMissing=!s.oral,btMissing=!s.breakthrough;
const oralOK=safe&&s.oral==='yes'&&s.breakthrough==='yes';
const slOK=safe&&s.breakthrough==='yes'&&!sl;
return {lo,hi,current,unknown,bad,entered,sl,p,pr,emergency,missing,blocks,safe,dir,oralMissing,btMissing,oralOK,slOK,established,tot};
}
ClinicModule.register('pain',function(){
const q=k=>document.getElementById('pain-'+k),out=k=>document.getElementById('pain'+k),form=out('Form'),v=k=>q(k).value,n=k=>{const e=q(k);return e.value!==''&&e.validity.valid&&Number.isFinite(e.valueAsNumber)?e.valueAsNumber:null;};
const el=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e;}; const set=(k,t)=>out(k).textContent=t;
function add(){const r=el('div','');r.className='pain-med';const l=el('label','약제'),sel=el('select','');sel.append(new Option('약제 선택',''));for(const [k,m] of Object.entries(M))sel.append(new Option(m[0],k));l.append(sel);const amt=el('label',''),unit=el('span','용량'),inp=el('input','');inp.type='number';inp.min='0';inp.max='100000';inp.step='any';inp.inputMode='decimal';inp.placeholder='0';amt.append(unit,inp);const b=el('button','×');b.type='button';b.setAttribute('aria-label','약제 삭제');b.onclick=()=>{r.remove();if(!out('Meds').children.length)add();render();};sel.onchange=()=>{unit.textContent=M[sel.value]?.[1]||'용량';};r.append(l,amt,b);out('Meds').append(r);}
function rows(){return [...out('Meds').children].map(r=>{let sel=r.querySelector('select'),i=r.querySelector('input[type="number"]');return {k:sel.value,raw:i.value,n:i.valueAsNumber,valid:i.validity.valid};});}
function baseOptions(x,s){
if(x.emergency||x.bad||!x.entered||x.lo<=0)return [];
const p=x.current?null:patchTable(x.lo);
const a=x.lo/2,b=x.hi/1.5,tag=x.unknown?' · 부분 환산':'';
const t=a>160?'허가 최대량 초과 · 타진 단독 전환 제외':b>160?'일부 등가 범위가 허가 최대량 초과 · 자동 후보 제외':range(a/2,b/2)+' mg oxycodone/회 · q12h (날록손 1/2량)';
return [
['Fentanyl patch',x.current?fmt(x.current)+' µg/h 현재 부착량 · 신규 환산 아님':p?fmt(p)+' µg/h · q72h (허가표 하한)'+tag:'허가표 적용 범위 밖'],
['Morphine CIV',range(x.lo/72,x.hi/72)+' mg/h · 24시간 지속 IV'+tag],
['Oxycodone ER PO',(a>400?'일일 400 mg 초과 · 자동 후보 제외':b>400?'일부 등가 범위가 일일 400 mg 초과 · 자동 후보 제외':range(a/2,b/2)+' mg/회 · q12h ('+range(a,b)+' mg/day)')+tag+(s.oral==='no'?' · 경구 불가':'')],
['Targin ER PO',t+tag+(s.oral==='no'?' · 경구 불가':'')+' · 중등도 이상 간장애/특정 장폐색 금기']
];
}
function tr(a,b){const r=el('tr','');r.append(el('td',a),el('td',b));return r;}
function render(){const s={nrs:n('nrs'),count:n('rescue'),tox:v('tox'),type:v('type'),tolerant:v('tolerant'),oral:v('oral'),breakthrough:v('breakthrough'),organ:v('organ'),red:v('red'),invalid:['nrs','rescue'].some(k=>q(k).value!==''&&!q(k).validity.valid)};
const x=calc(rows(),s),data=[],notes=[],r=[],p=x.p,pr=x.pr;
for(const k of ['nrs','rescue','tox','type','tolerant','organ','red','oral','breakthrough']){q(k).removeAttribute('data-missing');if(x.entered&&(x.missing.some(m=>m[0]===k)||(k==='oral'&&x.oralMissing)||(k==='breakthrough'&&x.btMissing)))q(k).setAttribute('data-missing','true');}
set('Direction',x.dir);set('Alert',x.emergency?'응급 위험: 아래 신규 투여 조합 사용 금지.':x.bad?'약제와 양수 용량을 확인하세요.':x.unknown?'일부 opioid 환산 제외: 아래는 부분 등가량으로 실제 전환 시작량 아님.':'');out('Alert').className=x.emergency||x.bad?'pain-danger':'pain-note';
out('Plan').dataset.state=x.emergency?'danger':x.safe?'ready':'reference';
set('Status',x.emergency?'전환 보류':!x.entered?'약제 입력 대기':x.safe?'전환 옵션 비교 · 이론 등가량':'환산 참고 · 처방 조건 미충족/미확인');
set('Total',x.lo>0&&!x.bad?'경구 morphine '+range(x.lo,x.hi)+' mg/24h'+(x.unknown?' (부분 합계)':''):'');
const base=baseOptions(x,s);set('Base',base.length?'기저 진통제 · 아래 중 하나':'—');out('BaseOptions').replaceChildren(...base.map(a=>tr(...a)));
let oralReason=s.oral==='no'?'경구 불가 → 사용하지 않음':s.breakthrough==='no'?'돌발통 없음':x.oralOK?'패치 유지/전환 시 표 기준 · 필요 시 q4h':s.oral===''?'경구 가능 여부 확인':s.breakthrough===''?'돌발통 여부 확인':'환산 참고';
if(x.emergency||x.bad){r.push(['Oxycodone IR / Morphine IR','투여 보류'],['Fentanyl SL','투여 보류'],['Fentanyl IV','투여 보류']);}
else {
r.push(['Oxycodone IR PO',pr&&s.oral!=='no'&&s.breakthrough!=='no'?fmt(pr[1])+' mg · '+oralReason:!pr&&s.oral!=='no'&&s.breakthrough!=='no'?'해당 패치 PRN 표 없음 · 개별 적정':oralReason],['Morphine IR PO',pr&&s.oral!=='no'&&s.breakthrough!=='no'?fmt(pr[0])+' mg · '+oralReason:!pr&&s.oral!=='no'&&s.breakthrough!=='no'?'해당 패치 PRN 표 없음 · 개별 적정':oralReason]);
let slReason=s.breakthrough==='no'?'돌발통 없음':s.type&&s.type!=='cancer'?'암성 돌발통 전용 · 사용하지 않음':x.sl?'기존 SL 유효 용량 확인 · 100 µg로 임의 재시작 금지':s.tolerant==='no'||(x.entered&&!x.unknown&&!x.established)?'입력 이력상 내약성 기준 미충족 · 사용하지 않음':x.slOK?'100 µg SL 1회 · 30분 후 불충분 시 100 µg 1회 추가 (초회 적정)':'허가상 초회 100 µg SL 1회 (암성 돌발통·7일 이상 정규 opioid 내약성 및 안전 확인 후에만; 현재 처방 확정 아님)';
r.push(['Fentanyl SL (앱스트랄)',slReason]);
r.push(['Fentanyl IV',s.breakthrough==='no'?'돌발통 없음':s.tox==='moderate'||s.organ==='risk'||s.red==='review'?'초기 참고 12.5–25 µg IV 1회 · 위험 요인 있어 개별 평가 후 결정':(x.safe&&s.breakthrough==='yes'?'기존 유효 bolus 우선 · ':'조건 확인 전 참고 · ')+'12.5–25 µg IV 1회 (3–5분 천천히) · 입원 호흡/진정 감시, 반응 재평가 후 추가 결정']);

}
out('PRN').replaceChildren(...r.map(a=>tr(...a)));
set('Coverage',s.type==='cancer'&&s.breakthrough==='yes'&&s.oral==='no'?(x.slOK?'앱스트랄 급여: 암성 돌발통·경구불가 대상 조건 해당; 제품별 최종 확인.':'앱스트랄 급여: 경구불가 조건 해당; 내약성 등 확인 필요.'):s.oral==='yes'?'앱스트랄: 경구 복용 가능하면 일반 암성 돌발통 급여 조건 미충족 (허가 내 전액부담 가능).':'앱스트랄 급여: 지속 opioid 치료 중 암성 돌발통 + 연하곤란 등 경구 불가 여부 확인.');
const checklist=[...x.blocks,...x.missing.map(m=>m[1]),...(x.oralMissing?['경구 가능 여부']:[]),...(x.btMissing?['돌발통 여부']:[])];set('Next',x.emergency?'즉시 의료진 평가':!x.entered?'현재 사용 약제를 입력하세요.':checklist.length?'확인할 항목: '+checklist.join(' · '):x.current?'현재 패치 유지 여부와 PRN 반응 확인.':'전환 전 기존 opioid의 중단/겹침 및 초기 보충 계획을 확인하세요.');
out('CheckLink').hidden=!checklist.length&&!x.emergency;
if(x.lo>0&&!x.bad){for(const [k,m] of Object.entries(M)){if(m[2]===undefined||k==='fpatch'||k==='targin')continue;let a=x.lo/m[3],b=x.hi/m[2];data.push([m[0],m[4]&&b>m[4]?'일반 최대량 초과 · 전환 제외':range(a,b)+' '+m[1]]);}data.push(['Fentanyl patch',p?fmt(p)+' µg/h (하한 허가표; 단방향)':'적용 범위 밖']);}
out('Rows').replaceChildren(...data.map(a=>tr(...a)));
notes.push('패치: 효과 발현 지연, 초기 24시간 기존 제형별 중단/보충 계획 및 열 노출 금지. 기존 패치 재환산/자동 증량 금지.','앱스트랄은 삼키는 정제가 아님. 신규 패치 용량만으로 내약성 인정 금지. 초기 적정 중 30분 뒤 불충분하면 100 µg 1회 추가 가능, 발작 사이 최소 2시간, 하루 최대 4회 발작. 다른 점막 fentanyl과 1:1 전환 금지.','경구 PRN 수치는 패치 기준 참고표이며 CIV/서방정에 그대로 적용하지 않음. 정규약 용량을 기준으로 별도 rescue 용량 산정. IV fentanyl은 정맥로 및 호흡·진정 감시 가능한 환경에서만 사용. SL과 IV는 상호 1:1 환산 금지. IV 12.5–25 µg은 2025 Aotearoa 완화의료 중등도 통증 초기 참고 범위이며 기존 opioid 내약 환자에게 충분한 용량이라는 의미는 아님. 기존 유효 rescue 용량·정규 투여량·호흡 상태로 개별 적정하고, 투여 후 5–10분 간격으로 30분간 호흡·진정을 평가. 자동 반복 처방하지 않음.','타진: oxycodone 성분량으로 환산, q12h 통째로 복용. 허가상 안정 유지 후 최대 160/80 mg/day; 중등도 이상 간장애 및 해당 장폐색 금기. 다른 opioid에서 타진 직접 전환 경험 제한. 서방정은 PRN 아님.','PRN은 하나의 계획으로 선택. 변비 예방, 진정·호흡·통증 추적.');
if(n('apap')!==null&&n('apap')>4000)notes.push('Acetaminophen 4 g/day 초과: 즉시 확인.');if(['multi','risk'].includes(v('nsaid')))notes.push('NSAID 중복/출혈·신장 위험 확인.');out('Details').replaceChildren(...notes.map(t=>el('li',t)));
out('Emr').value=['[암성통증 '+(x.safe?'전환 후보':'환산 참고')+']',...rows().filter(a=>a.k&&a.raw).map(a=>M[a.k][0]+': '+a.raw+' '+M[a.k][1]),out('Direction').textContent,out('Status').textContent,out('Base').textContent,out('Total').textContent,...base.map(a=>a.join(': ')),...r.map(a=>a.join(': ')),out('Coverage').textContent,out('Next').textContent].join('\n');
}
out('Add').onclick=()=>{add();render();};form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('reset',()=>queueMicrotask(()=>{out('Meds').replaceChildren();add();render();}));out('Copy').onclick=async()=>{try{await navigator.clipboard.writeText(out('Emr').value);set('CopyStatus','복사 완료');}catch(e){out('Emr').select();set('CopyStatus','직접 복사하세요.');}};add();render();
});
})();