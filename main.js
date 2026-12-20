const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const box=(c,h)=>`<div class="res ${c}">${h}</div>`;

// ---- abjad ----
const AL='ابجدهوزحطيكلمنسعفصقرشتثخذضظغ'.split(''),AB={};
AL.forEach((c,i)=>{if(i<10)AB[c]=i+1;else{const k=i-10;AB[c]=(k%9+2)*10**(Math.floor(k/9)+1)}});
const V={'ى':'ا','أ':'ا','إ':'ا','آ':'ا','ة':'ه','ئ':'ي','ؤ':'و','ء':'ا','پ':'ب','چ':'ج','گ':'ك','ی':'ي','ژ':'ز'};
const nz=s=>[...s.replace(/[\s\u064B-\u0652\u0640]/g,'')].map(c=>V[c]||c).join('');
const okName=s=>{const n=nz(s);return n.length>0&&[...n].every(c=>c in AB)};
const num=s=>[...nz(s)].reduce((a,c)=>a+AB[c],0);
const chk=(n,l='الاسم')=>{if(!n.replace(/\s/g,''))throw new Error('أدخل '+l);if(!okName(n))throw new Error(l+' غير صحيح: اكتب بحروف عربية فقط')};
const CP={1:'فهو وطئ ولا خير فيه',2:'فهو طيب',3:'أوله وطئ وأخره رديء ويأتي بعد الضيق الفرج',4:'فيه قوة و توفيق',5:'فهو بيت الجمع والبنين',6:'اوله طيب وأخره هم وغم وان بقي',7:'هو بيت الفراس والسعد',8:'فهو بيت اللهو والمتعة',9:'فهو بيت الرحيل والنزاع والفرار'};
const SG=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','جدي','دلو','حوت'];
const ZD=['القرد','الديك','الكلب','الخنزير','الفأر','البقرة','النمر','الارنب','الحوت','الافعى','الحصان','الخروف'];
const WD=['السبت','الاحد','الاثنين','الثلاثاء','الاربعاء','الخميس','الجمعه'];
const ST=[[1,20,'دلو'],[2,19,'حوت'],[3,21,'الحمل'],[4,20,'الثور'],[5,21,'الجوزاء'],[6,21,'السرطان'],[7,23,'الأسد'],[8,23,'العذراء'],[9,23,'الميزان'],[10,23,'العقرب'],[11,22,'القوس'],[12,22,'جدي']];
const sign=(d,m)=>{let s='جدي';for(const[a,b,n]of ST)if(m>a||m===a&&d>=b)s=n;return s};
const omen=(a,b,w)=>{const r=(num(a)+num(b)+num(w))%3;return r===1?['يوم جيد وفيه خير.','ok']:r===0?['يوم لا خير فيه.','bad']:['الأمر متوقف أو يحتاج لصبر ومراجعة.','mid']};
const dayKind=d=>[3,5,13,16,21,24,25].includes(d)?['يوم غير جيد','bad']:[29,30].includes(d)?['يوم غير محبب','mid']:[1,4,7,10,12,14].includes(d)?['يوم مبارك','ok']:null;

// ---- dates ----
const DAY=864e5,H='islamic-umalqura',J='persian',fmts={};
let OFF=1;
try{const s=localStorage.getItem('hoff');if(s!==null&&[0,1,2].includes(+s))OFF=+s}catch(e){}
function parts(ts,cal){const f=fmts[cal]||(fmts[cal]=new Intl.DateTimeFormat('en-u-ca-'+cal+'-nu-latn',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'}));const o={};for(const p of f.formatToParts(ts))if(p.type!=='literal')o[p.type]=+p.value;return[o.day,o.month,o.year??o.relatedYear]}
function gUTC(d,m,y){if(!(y>=100))return null;const t=Date.UTC(y,m-1,d),x=new Date(t);return x.getUTCDate()===d&&x.getUTCMonth()===m-1&&x.getUTCFullYear()===y?t:null}
function fromCal(d,m,y,cal){const s=cal===J?Date.UTC(y+621,0,1):Date.UTC(Math.floor(621.57+y*.970229)-1,0,1);if(!isFinite(s))return null;for(let i=0;i<1100;i++){const t=s+i*DAY,p=parts(t,cal);if(p[0]===d&&p[1]===m&&p[2]===y)return cal===H?t+OFF*DAY:t}return null}
const toG=(d,m,y,c)=>c==='g'?gUTC(d,m,y):fromCal(d,m,y,c==='j'?J:H);
const fromG=(t,c)=>c==='g'?parts(t,'gregory'):parts(t-(c==='h'?OFF*DAY:0),c==='j'?J:H);
const wdOf=t=>WD[(new Date(t).getUTCDay()+1)%7];
const f2=p=>String(p[0]).padStart(2,'0')+'.'+String(p[1]).padStart(2,'0')+'.'+p[2];
function pd(s){s=s.replace(/[٠-٩۰-۹]/g,c=>c.charCodeAt(0)&15).trim();const g=s.split(/\D+/).filter(Boolean);if(g.length===3)return g.map(Number);const n=s.replace(/\D/g,'');return g.length===1&&n.length>=5?[+n.slice(0,2),+n.slice(2,4),+n.slice(4)]:null}
function gd(s){const p=pd(s);if(!p)throw new Error('اكتب التاريخ بالصيغة DD.MM.YYYY');const t=gUTC(p[0],p[1],p[2]);if(t===null)throw new Error('تاريخ غير صحيح');return{d:p[0],m:p[1],y:p[2],t}}

// ---- tools ----
const DT={ty:'dt',ph:'DD.MM.YYYY'};
const CN={g:'ميلادي',j:'شمسي',h:'هجري'},CO=['g','j','h'].map(k=>[k,CN[k]]);
const T=[
{id:'t1',b:'ا',t:'حساب الشراكة',d:'اكتب كل اسم في سطر، اسمين على الأقل.',f:[{k:'a',l:'الأسماء',ty:'area'}],
 run:v=>{const ns=v.a.split(/[\n,،]+/).map(s=>s.replace(/\s/g,'')).filter(Boolean);if(ns.length<2)throw new Error('أدخل اسمين على الأقل، اسم في كل سطر');ns.forEach(n=>chk(n));const c=(ns.reduce((a,n)=>a+num(n),0)+7)%9||9;return box('ok',ns.map(esc).join(' + ')+'<br><b>'+c+'</b>: '+CP[c])}},
{id:'t2',b:'ب',t:'الأبراج حسب الاسم',f:[{k:'a',l:'اسمك'},{k:'b',l:'اسم أمك'}],
 run:v=>{chk(v.a);chk(v.b,'اسم الأم');return box('ok','البرج: <b>'+SG[(num(v.a)+num(v.b))%12]+'</b>')}},
{id:'t3',b:'ج',t:'الأبراج حسب تاريخ الميلاد',f:[{k:'dt',l:'تاريخ الميلاد (ميلادي)',...DT}],
 run:v=>{const g=gd(v.dt);return box('ok','البرج: <b>'+sign(g.d,g.m)+'</b>')}},
{id:'t4',b:'د',t:'برج السنة الشمسية',f:[{k:'dt',l:'تاريخ الميلاد (ميلادي)',...DT}],
 run:v=>{const g=gd(v.dt),y=g.m<3||g.m===3&&g.d<21?g.y-1:g.y;return box('ok','برج السنة: <b>'+ZD[y%12]+'</b>')}},
{id:'t6',b:'ه',t:'تحويل بين التقاويم',d:'يستخدم التقويم الهجري أم القرى مع التعديل في أسفل القائمة.',
 f:[{k:'s',l:'من',ty:'sel',o:CO,v:'g'},{k:'e',l:'إلى',ty:'sel',o:CO,v:'h'},{k:'dt',l:'التاريخ',...DT}],
 run:v=>{const p=pd(v.dt);if(!p)throw new Error('اكتب التاريخ بالصيغة DD.MM.YYYY');const t=toG(p[0],p[1],p[2],v.s);if(t===null)throw new Error('تاريخ غير صحيح');return box('ok',f2(p)+' '+CN[v.s]+'<br>= <b>'+f2(fromG(t,v.e))+'</b> '+CN[v.e]+'<br><small>'+wdOf(t)+'</small>')}},
{id:'t7',b:'و',t:'تحويل الاسم إلى رقم',f:[{k:'a',l:'الاسم'}],
 run:v=>{chk(v.a);return box('ok','قيمة الاسم: <b>'+num(v.a)+'</b>')}},
{id:'t8',b:'ز',t:'حساب الأيام',f:[{k:'w',l:'يوم الأسبوع',ty:'sel',o:WD.map(w=>[w,w])},{k:'a',l:'الاسم'},{k:'b',l:'اسم الأم'}],
 run:v=>{chk(v.a);chk(v.b,'اسم الأم');const[m,c]=omen(v.a,v.b,v.w);return box(c,m)}},
{id:'t9',b:'ح',t:'أيام ملفتة للنظر',d:'يحدد اليوم الهجري ويوم الأسبوع من التاريخ الميلادي. للأيام العادية أضف الاسمين لحساب اليوم.',
 f:[{k:'dt',l:'التاريخ (ميلادي)',...DT},{k:'a',l:'الاسم (اختياري)'},{k:'b',l:'اسم الأم (اختياري)'}],
 run:v=>{const g=gd(v.dt),h=fromG(g.t,'h'),w=wdOf(g.t),k=dayKind(h[0]);let o=f2([g.d,g.m,g.y])+' ميلادي = <b>'+f2(h)+'</b> هجري<br>'+w+'<br>';
  if(k)return box(k[1],o+k[0]+' ('+h[0]+')');
  o+='يوم عادي، يمكنك التأكد بطريقة أيام الأسبوع.';
  const a=v.a.replace(/\s/g,''),b=v.b.replace(/\s/g,'');
  if(a&&b){chk(a);chk(b,'اسم الأم');const[m,c]=omen(a,b,w);return box(c,o+'<br><b>'+m+'</b>')}
  return box('mid',o+'<br><small>أضف الاسم واسم الأم لحساب اليوم.</small>')}}
];

// ---- views ----
const app=$('#app');
const fld=f=>'<label>'+f.l+(f.ty==='area'?'<textarea id="'+f.k+'" rows="4"></textarea>':f.ty==='sel'?'<select id="'+f.k+'">'+f.o.map(o=>'<option value="'+o[0]+'"'+(o[0]===f.v?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>':'<input id="'+f.k+'" autocomplete="off"'+(f.ty==='dt'?' inputmode="decimal"':'')+' placeholder="'+(f.ph||'')+'">')+'</label>';
function home(){
  app.innerHTML='<h1>برنامج حساب الجفر</h1><p class="sub">اختر الحساب الذي تريده</p><nav class="menu">'+T.map(t=>'<a href="#'+t.id+'"><span class="badge">'+t.b+'</span>'+t.t+'</a>').join('')+'</nav>'
  +'<div class="set"><label>فرق التقويم الهجري عن أم القرى (بالأيام)<select id="off"><option value="0">بدون تعديل</option><option value="1">يوم واحد أقل</option><option value="2">يومان أقل</option></select></label><p class="hint">يطرح هذا العدد من الأيام ليوافق رؤية الهلال في بلدك.</p></div>';
  const s=$('#off');s.value=OFF;s.onchange=()=>{OFF=+s.value;try{localStorage.setItem('hoff',OFF)}catch(e){}};
}
function form(t){
  app.innerHTML='<a class="bk" href="#">→ القائمة</a><h2>'+t.t+'</h2>'+(t.d?'<p class="hint">'+t.d+'</p>':'')+t.f.map(fld).join('')+'<button id="go">احسب</button><div id="out"></div>';
  $('#go').onclick=()=>{const v={};t.f.forEach(f=>v[f.k]=$('#'+f.k).value);try{$('#out').innerHTML=t.run(v)}catch(e){$('#out').innerHTML=box('bad',esc(e.message))}};
}
function route(){const t=T.find(x=>x.id===location.hash.slice(1));t?form(t):home();scrollTo(0,0)}
addEventListener('hashchange',route);route();
