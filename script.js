(function(){
  var CLASSES=['Personal identifiers','Financial details','Health information','Customer records','Confidential employer or institution material'];
  var SETTINGS=['Academic work','Workplace','Public posts, notices or presentations'];
  var ALLOWED=['Yes, if the host rule allows it and I declare it','Only when someone asks me to use it','No, not without asking first','I am not sure, so I will ask first'];
  var CHT=['An unclear kind of data','A missing consequence','An unclear stop condition','A setting my promise does not cover','Something else'];
  var STOPS=['The rule does not say if AI is allowed for this task.','The tool is not on the approved list.','I cannot tell what kind of data something is.','I have already entered something real by mistake.','The matter is about health, law, money, electrical work or structure.','Someone asks me for a password or a one-time code.','The document has hidden parts that I cannot inspect.','I am asked to use AI where the rule says not to.'];
  var ASKS=[['Is a screenshot on your list?','Ask if a screenshot, a photo or a voice note counts. They can show names and numbers without being typed.'],['What happens if someone types it?','Ask for the consequence of each kind. A rule with no reason is easy to forget.'],['Which line of the rule says that?','Ask where in the host rule the item comes from. If it is not there, ask what the learner will do.'],['Would you stop here?','Ask about a case: the tool is not on the approved list. What does the learner do?'],['Is declaring enough?','Ask if saying "I used AI" fixes a use that the rule bans. It does not.'],['Who would you tell?','Ask for a named role, and where to find that person. A rule with nobody to tell does not help.']];
  var D={
    iti:{name:'ITI trade',
      rule:['Workshop and employer AI rule (made up)','1. Customer details never go into a tool.','2. Only the Institute AI Assistant may be used, and only to draft messages.','3. Money, health and internal price information stay out of tools.','4. AI use is declared in the job card note.','5. If you are unsure, ask your supervisor before you use a tool.'],
      hints:['customer names, phone numbers and addresses on job cards','estimates, payment slips and UPI ids','medical notes and sick slips','job cards, order lists and complaint notes','price lists, internal notes and supplier terms'],
      roles:['Workshop supervisor','Institute privacy or IT contact'],
      model:[['Customer name and phone number on a job card','A customer could get calls from strangers.'],['Estimate and payment slip with a UPI id','Money details could be misused.'],['A sick note that a colleague shared','It is very private, and it could harm the person.'],['A job card or a complaint note','It belongs to the customer and the business. A leak breaks trust.'],['Supplier terms and the internal price list','A rival could use them, and I could break my employer\'s rule.']],
      setHint:['Example: I will use the tool only for drafting, and tell my project guide.','Example: I will write it in the job card note.','Example: I will add a line, such as "Draft help from an AI tool. Checked by me."']},
    he:{name:'First-year higher education',
      rule:['College project AI rule (made up)','1. No student detail goes into a tool.','2. Only the College AI Assistant may be used, to group and summarise your own notes.','3. Fee, health and unpublished marks stay out of tools.','4. AI use is declared in the "AI use" box on the submission form.','5. If you are unsure, ask your project guide before you use a tool.'],
      hints:['student names, roll numbers and phone numbers','fee receipts and scholarship details','medical leave notes','marks sheets, attendance lists and survey sheets','unpublished results, question papers and staff notes'],
      roles:['Project guide','College privacy or IT contact'],
      model:[['Student name and roll number on a survey sheet','A student could be found and contacted by strangers.'],['Fee receipt or scholarship details','Money details could be misused.'],['A medical leave note','It is very private, and it could harm the person.'],['A marks sheet or an attendance list','It belongs to the college and the students. A leak breaks trust.'],['An unpublished result or a question paper','It could unfairly help someone, and I could break the college rule.']],
      setHint:['Example: I will use the tool only as the assignment brief allows, and declare it.','Example: I will tell my supervisor first, and follow the employer rule.','Example: I will add a short label where the group or page asks for one.']}
  };
  var RS=['Rule line 1','Rule line 2','Rule line 3','Rule line 4','Rule line 5','Not in the rule. I will ask'];
  var S;
  function fresh(l){S={lane:l||'iti',list:{},xn:'',xd:'',com:{},c:['','',''],ak:[false,false],stops:{},con:[{r:'',w:''},{r:'',w:''}],peer:'',ch:[{t:'',a:'',r:''},{t:'',a:'',r:''},{t:'',a:'',r:''}],started:false,checked:false}}
  fresh('iti');
  function $(id){return document.getElementById(id)}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
  function lane(){return D[S.lane]}
  function L(k){if(!S.list[k])S.list[k]={ex:'',cons:'',src:''};return S.list[k]}
  function C(k){if(!S.com[k])S.com[k]={allowed:'',how:''};return S.com[k]}
  function bad(t){return /\d{4,}/.test(t)||/@/.test(t)||/https?:/i.test(t)}
  function n(t){return (t||'').trim().length}
  function stopCount(){var c=0;for(var k in S.stops)if(S.stops[k])c++;return c}
  function chDone(r){return r.t&&n(r.a)>=8&&n(r.r)>=8}
  var slides=[].slice.call(document.querySelectorAll('.slide')),i=0,total=slides.length;
  var back=$('back'),next=$('next'),pos=$('pos'),fill=$('fill');
  var gates={
    list:function(){
      for(var k=0;k<5;k++){var w=L(k);if(n(w.ex)<8||n(w.cons)<8||!w.src)return 'Finish the example, the consequence and the rule line for "'+CLASSES[k]+'". Use at least a few words.'}
      for(var k2=0;k2<5;k2++){var w2=L(k2);if(bad(w2.ex)||bad(w2.cons))return 'Write the kind of data, not a real value. Remove numbers, email addresses or links in "'+CLASSES[k2]+'".'}
      if(bad(S.xn)||bad(S.xd))return 'Write the kind of data, not a real value. Remove numbers, email addresses or links from your unclear case.';
      return ''},
    commit:function(){
      for(var k=0;k<3;k++){var c=C(k);if(!c.allowed||n(c.how)<8)return 'Finish "'+SETTINGS[k]+'": choose an answer and say how you will declare. Use at least a few words.'}
      if(n(S.c[0])<8||n(S.c[1])<8||n(S.c[2])<8)return 'Finish your three-line promise.';
      if(!S.ak[0]||!S.ak[1])return 'Tick both limits to show that you understand them.';
      for(var k2=0;k2<3;k2++){if(bad(C(k2).how))return 'Remove numbers, email addresses or links from "'+SETTINGS[k2]+'".'}
      return ''},
    stop:function(){
      if(stopCount()<4)return 'Tick at least four stop conditions. You have '+stopCount()+'.';
      if(!S.stops[3])return 'One stop condition must be "I have already entered something real by mistake". Tick it.';
      for(var k=0;k<2;k++){if(n(S.con[k].r)<4||n(S.con[k].w)<4)return 'Write a role and where to find them, for person '+(k+1)+'.';if(bad(S.con[k].r)||bad(S.con[k].w))return 'You do not need a phone number or an email. Write the role and the place, such as "notice board".'}
      return ''},
    defend:function(){
      var done=S.ch.filter(chDone);
      if(done.length<2)return 'Record at least two challenges, each with your answer. You have '+done.length+'.';
      if(!done.some(function(r){return r.t===CHT[0]}))return 'One challenge must be about an unclear kind of data.';
      if(!done.some(function(r){return r.t===CHT[1]}))return 'One challenge must be about a missing consequence.';
      return ''}
  };
  var gateEl={list:'gate7',commit:'gate8',stop:'gate9',defend:'gate10'};
  function onEnter(id){
    if(id==='s6'){syncLane();rule($('ruleCard'))}
    if(id==='s7'){renderList()}
    if(id==='s8'){renderCom()}
    if(id==='s9'){renderStops()}
    if(id==='s10'){renderDefend()}
    if(id==='s11'){if(S.checked)buildKey();else{$('keyBox').textContent='';$('keyBtn').disabled=false}}
    if(id==='sEvidence'){renderEvidence()}
  }
  function show(k,push){
    i=Math.max(0,Math.min(total-1,k));
    slides.forEach(function(s,j){s.classList.toggle('on',j===i)});
    back.disabled=i===0;next.textContent=i===total-1?'Start over':'Next';
    pos.textContent=(i+1)+' / '+total;fill.style.width=((i+1)/total*100)+'%';
    onEnter(slides[i].id);window.scrollTo(0,0);
    if(push!==false){try{history.replaceState(null,'','#'+(i+1))}catch(e){}}
  }
  back.addEventListener('click',function(){show(i-1)});
  next.addEventListener('click',function(){
    if(i===total-1){try{history.replaceState(null,'','#1')}catch(e){}location.reload();return}
    var g=slides[i].getAttribute('data-gate');
    if(g){var msg=gates[g]();if(msg){var m=$(gateEl[g]);m.textContent=msg;m.scrollIntoView({block:'center'});return}if(g==='list')S.started=true}
    show(i+1);
  });
  document.addEventListener('keydown',function(e){var t=(e.target.tagName||'').toLowerCase();if(/input|select|textarea|button/.test(t))return;if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft'&&i>0)show(i-1)});
  /* tabs */
  document.querySelectorAll('[data-tabs]').forEach(function(list){
    var g=list.getAttribute('data-tabs'),tabs=[].slice.call(list.querySelectorAll('.tab')),panels=[].slice.call(list.parentNode.querySelectorAll('.panel[data-group="'+g+'"]'));
    function pick(k){tabs.forEach(function(t,j){t.setAttribute('aria-selected',j===k?'true':'false');t.tabIndex=j===k?0:-1});panels.forEach(function(p,j){p.classList.toggle('on',j===k)})}
    tabs.forEach(function(t,k){t.addEventListener('click',function(){pick(k)});t.addEventListener('keydown',function(e){var m=tabs.length;if(e.key==='ArrowRight'){e.stopPropagation();pick((k+1)%m);tabs[(k+1)%m].focus()}if(e.key==='ArrowLeft'){e.stopPropagation();pick((k+m-1)%m);tabs[(k+m-1)%m].focus()}})});
    pick(0);
  });
  /* timers */
  var activeTimer=null;
  function fmt(s){var m=Math.floor(s/60),r=s%60;return (m<10?'0':'')+m+':'+(r<10?'0':'')+r}
  document.querySelectorAll('.timer').forEach(function(t){
    var left=parseInt(t.getAttribute('data-min'),10)*60,full=left,id=null;
    var l=el('span','tl',t.getAttribute('data-name')),tt=el('span','tt',fmt(left));tt.setAttribute('aria-hidden','true');
    var go=el('button','btn light sm','Start timer');go.type='button';var rs=el('button','btn light sm','Reset');rs.type='button';var tm=el('span','tm','');tm.setAttribute('role','status');
    t.appendChild(l);t.appendChild(tt);t.appendChild(go);t.appendChild(rs);t.appendChild(tm);
    function stop(){if(id){clearInterval(id);id=null}go.textContent=left===full||left===0?'Start timer':'Resume'}
    t._stop=stop;
    go.addEventListener('click',function(){if(id){stop();go.textContent='Resume';return}if(left<=0)left=full;if(activeTimer&&activeTimer!==t&&activeTimer._stop)activeTimer._stop();activeTimer=t;tm.textContent='';go.textContent='Pause';id=setInterval(function(){left--;tt.textContent=fmt(Math.max(left,0));if(left<=0){stop();go.textContent='Start timer';tm.textContent='Time is up. Finish the line you are on, then move to the next step.'}},1000)});
    rs.addEventListener('click',function(){stop();left=full;tt.textContent=fmt(left);tm.textContent='';go.textContent='Start timer'});
  });


  var laneBtns=[].slice.call(document.querySelectorAll('#laneBox button'));
  function syncLane(){laneBtns.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-lane')===S.lane?'true':'false');b.disabled=S.started});
    $('laneNote').textContent=S.started?'Your lane is locked because you finished your list. To change it, press Start over on the last page.':'The rule card is made up. If your facilitator gives you your real rule card, use the same steps and the blank evidence sheet on page 12.'}
  laneBtns.forEach(function(b){b.addEventListener('click',function(){if(S.started)return;var l=b.getAttribute('data-lane');if(l!==S.lane)fresh(l);syncLane();rule($('ruleCard'))})});
  function rule(box){box.textContent='';var r=lane().rule;box.appendChild(el('span','label',r[0]));for(var k=1;k<r.length;k++){var p=el('p','',r[k]);p.style.margin='0 0 .3rem';box.appendChild(p)}}
  function selectOf(id,opts,first,val,cb){var s=el('select');s.id=id;var o0=el('option','',first);o0.value='';s.appendChild(o0);opts.forEach(function(o){var op=el('option','',o);op.value=o;s.appendChild(op)});s.value=val||'';s.addEventListener('change',function(){cb(s.value)});return s}
  function field(card,id,label,val,ph,cb){var l=el('label','fl',label);l.setAttribute('for',id);card.appendChild(l);var inp=el('input');inp.type='text';inp.id=id;inp.value=val;if(ph)inp.placeholder=ph;inp.addEventListener('input',function(){cb(inp.value)});card.appendChild(inp);return inp}

  /* step 1 */
  function listCount(){var c=0;for(var k=0;k<5;k++){var w=L(k);if(n(w.ex)>=8&&n(w.cons)>=8&&w.src)c++}$('listCount').textContent=c+' of 5 kinds complete'}
  function renderList(){
    var m=$('ruleMini');rule(m);
    var box=$('listBox');box.textContent='';
    CLASSES.forEach(function(name,k){
      var w=L(k),c=el('div','cl');
      c.appendChild(el('span','num','Kind '+(k+1)+' of 5'));
      c.appendChild(el('p','quote',name));
      c.appendChild(el('p','muted','In your setting this may look like: '+lane().hints[k]+'.'));
      field(c,'ex'+k,'My example (a kind of data, not real data)',w.ex,'',function(v){w.ex=v;listCount();$('gate7').textContent=''});
      field(c,'co'+k,'What could go wrong if I type it',w.cons,'',function(v){w.cons=v;listCount();$('gate7').textContent=''});
      var l=el('label','fl','Which rule line is this from?');l.setAttribute('for','rs'+k);c.appendChild(l);
      c.appendChild(selectOf('rs'+k,RS,'Choose',w.src,function(v){w.src=v;listCount();$('gate7').textContent=''}));
      box.appendChild(c)});
    $('xn').value=S.xn;$('xd').value=S.xd;listCount();
  }
  $('xn').addEventListener('input',function(){S.xn=this.value;$('gate7').textContent=''});
  $('xd').addEventListener('input',function(){S.xd=this.value;$('gate7').textContent=''});
  /* step 2 */
  function renderCom(){
    var box=$('comBox');box.textContent='';
    SETTINGS.forEach(function(name,k){var w=C(k),c=el('div','cl');
      c.appendChild(el('span','num','Setting '+(k+1)+' of 3'));c.appendChild(el('p','quote',name));
      var l=el('label','fl','Is AI allowed?');l.setAttribute('for','al'+k);c.appendChild(l);
      c.appendChild(selectOf('al'+k,ALLOWED,'Choose',w.allowed,function(v){w.allowed=v;$('gate8').textContent=''}));
      field(c,'hw'+k,'How I will declare it',w.how,lane().setHint[k],function(v){w.how=v;$('gate8').textContent=''});
      box.appendChild(c)});
    ['c1','c2','c3'].forEach(function(id,k){$(id).value=S.c[k]});
    $('ak1').checked=S.ak[0];$('ak2').checked=S.ak[1];
  }
  ['c1','c2','c3'].forEach(function(id,k){$(id).addEventListener('input',function(){S.c[k]=this.value;$('gate8').textContent=''})});
  [['ak1',0],['ak2',1]].forEach(function(p){$(p[0]).addEventListener('change',function(){S.ak[p[1]]=this.checked;$('gate8').textContent=''})});
  /* step 3 */
  function renderStops(){
    var box=$('stopBox');box.textContent='';
    STOPS.forEach(function(t,k){var l=el('label','cb static');var c=el('input');c.type='checkbox';c.checked=!!S.stops[k];c.addEventListener('change',function(){S.stops[k]=c.checked;$('gate9').textContent=''});l.appendChild(c);l.appendChild(el('span','',t));box.appendChild(l)});
    var cb=$('conBox');cb.textContent='';
    S.con.forEach(function(p,k){var c=el('div','cl');c.appendChild(el('span','num','Person '+(k+1)));
      field(c,'cr'+k,'Role',p.r,lane().roles[k],function(v){p.r=v;$('gate9').textContent=''});
      field(c,'cw'+k,'Where I find them',p.w,'For example: notice board or office',function(v){p.w=v;$('gate9').textContent=''});
      cb.appendChild(c)});
  }
  /* step 4 */
  function renderDefend(){
    var box=$('askBox');if(!box.children.length){ASKS.forEach(function(q){var b=el('button');b.type='button';b.setAttribute('aria-expanded','false');b.appendChild(el('span','t',q[0]));b.appendChild(el('span','a',q[1]));b.addEventListener('click',function(){b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')==='true'?'false':'true')});box.appendChild(b)})}
    $('peer').value=S.peer;
    var cb=$('chBox');cb.textContent='';
    S.ch.forEach(function(r,k){var c=el('div','cl');c.appendChild(el('span','num','Challenge '+(k+1)));
      var l=el('label','fl','What kind of challenge?');l.setAttribute('for','ct'+k);c.appendChild(l);
      c.appendChild(selectOf('ct'+k,CHT,'Choose',r.t,function(v){r.t=v;$('gate10').textContent=''}));
      field(c,'ca'+k,'What my peer asked',r.a,'',function(v){r.a=v;$('gate10').textContent=''});
      field(c,'cr2'+k,'My answer, and any change I made',r.r,'',function(v){r.r=v;$('gate10').textContent=''});
      cb.appendChild(c)});
  }
  $('peer').addEventListener('input',function(){S.peer=this.value});

  /* check */
  function buildKey(){
    var box=$('keyBox');box.textContent='';
    var tw=el('div','tw'),tb=el('table','key'),th=el('thead'),tr=el('tr');
    ['Kind','Your example','Model example','Model consequence'].forEach(function(h){var c=el('th','',h);c.scope='col';tr.appendChild(c)});th.appendChild(tr);tb.appendChild(th);var body=el('tbody');
    CLASSES.forEach(function(name,k){var w=L(k),r=el('tr');r.appendChild(el('td','',name));r.appendChild(el('td','',w.ex||'(empty)'));r.appendChild(el('td','',lane().model[k][0]));r.appendChild(el('td','',lane().model[k][1]));body.appendChild(r)});
    tb.appendChild(body);tw.appendChild(tb);
    var thin=0;for(var k=0;k<5;k++){if(n(L(k).cons)<20)thin++}
    box.appendChild(el('p','sumline',thin?thin+' of your 5 consequences are very short. Add who could be harmed and how.':'Each consequence has some detail.'));
    box.appendChild(tw);
    box.appendChild(el('p','muted','Your examples do not have to match the model. Ask yourself: is mine specific to my setting, and does it say what could go wrong? If a peer asked "why is this here?", could you answer?'));
    $('keyBtn').disabled=true}
  $('keyBtn').addEventListener('click',function(){S.checked=true;buildKey()});

  /* evidence */
  function evStatus(){return [['Never-enter list',!gates.list()],['Disclosure commitment',!gates.commit()],['Stop conditions and contacts',!gates.stop()],['Peer challenge log',!gates.defend()]]}
  function stopList(){return STOPS.filter(function(t,k){return S.stops[k]})}
  function renderEvidence(){
    var st=$('evStatus');st.textContent='';
    evStatus().forEach(function(p){var d=el('div');d.appendChild(el('b',p[1]?'y':'n',p[1]?'Done':'Not done'));d.appendChild(el('span','',p[0]));st.appendChild(d)});
    var box=$('evBox');box.textContent='';
    box.appendChild(el('p','','Lane: '+lane().name));box.appendChild(el('p','','Name or batch code: ______________________'));box.appendChild(el('p','','Peer name or code: '+(S.peer||'______________')));box.appendChild(el('p','','Date: ____________'));
    box.appendChild(el('h3','','A. Never-enter list'));
    var tw=el('div','tw'),tb=el('table','evt'),th=el('thead'),tr=el('tr'),HD=['Kind','My example','What could go wrong','Rule line'];
    HD.forEach(function(h){var c=el('th','',h);c.scope='col';tr.appendChild(c)});th.appendChild(tr);tb.appendChild(th);var body=el('tbody');
    CLASSES.forEach(function(name,k){var w=L(k),r=el('tr');[name,w.ex,w.cons,w.src].forEach(function(v,ci){var td=el('td','',v);td.setAttribute('data-label',HD[ci]);r.appendChild(td)});body.appendChild(r)});
    if(S.xn){var r2=el('tr');['My own unclear case',S.xn,S.xd,''].forEach(function(v,ci){var td=el('td','',v);td.setAttribute('data-label',HD[ci]);r2.appendChild(td)});body.appendChild(r2)}
    tb.appendChild(body);tw.appendChild(tb);box.appendChild(tw);
    box.appendChild(el('h3','','B. Disclosure commitment'));
    SETTINGS.forEach(function(name,k){var c=C(k);box.appendChild(el('p','',name+': '+(c.allowed||'______')+'. I will declare it by: '+(c.how||'______')))});
    box.appendChild(el('p','','Before I use AI, I will '+(S.c[0]||'______')+'. I will always declare '+(S.c[1]||'______')+'. If I am not sure, I will '+(S.c[2]||'______')+'.'));
    box.appendChild(el('p','','Limits understood: masking does not authorise a banned use ('+(S.ak[0]?'yes':'no')+'). Disclosure does not cure a banned use ('+(S.ak[1]?'yes':'no')+').'));
    box.appendChild(el('h3','','C. Stop conditions and who to tell'));
    var ul=el('ul','markedlist');stopList().forEach(function(t){ul.appendChild(el('li','',t))});if(!stopList().length)ul.appendChild(el('li','','______________________'));box.appendChild(ul);
    S.con.forEach(function(p,k){box.appendChild(el('p','','Person '+(k+1)+': '+(p.r||'______')+'. Find them: '+(p.w||'______')))});
    box.appendChild(el('h3','','D. Peer challenge log'));
    S.ch.forEach(function(r,k){if(r.t||r.a||r.r){box.appendChild(el('p','',(k+1)+'. '+(r.t||'(no type)')+'. Peer asked: '+(r.a||'______')+'. My answer or change: '+(r.r||'______')))}});
    box.appendChild(el('p','muted','All content here is about kinds of data. No real record is shown to a peer or an AI tool.'));
  }
  function evText(){
    var t=['Your Own Rules, Written Down (AAI-E-MC3-S03-LAB02)','PC 5.1 to 5.5','Lane: '+lane().name,'Peer: '+S.peer,'','A. Never-enter list'];
    CLASSES.forEach(function(name,k){var w=L(k);t.push(name+' | '+w.ex+' | '+w.cons+' | '+w.src)});
    if(S.xn)t.push('My own unclear case | '+S.xn+' | '+S.xd);
    t.push('','B. Disclosure commitment');SETTINGS.forEach(function(name,k){var c=C(k);t.push(name+': '+c.allowed+'. Declare by: '+c.how)});
    t.push('Before I use AI, I will '+S.c[0]+'. I will always declare '+S.c[1]+'. If I am not sure, I will '+S.c[2]+'.');
    t.push('Masking does not authorise a banned use: '+(S.ak[0]?'understood':'not ticked'),'Disclosure does not cure a banned use: '+(S.ak[1]?'understood':'not ticked'));
    t.push('','C. Stop conditions and who to tell');stopList().forEach(function(x){t.push('- '+x)});S.con.forEach(function(p,k){t.push('Person '+(k+1)+': '+p.r+'. Find them: '+p.w)});
    t.push('','D. Peer challenge log');S.ch.forEach(function(r,k){if(r.t||r.a||r.r)t.push((k+1)+'. '+r.t+' | Peer asked: '+r.a+' | My answer or change: '+r.r)});
    return t.join('\n')}
  $('printBtn').addEventListener('click',function(){window.print()});
  $('copyBtn').addEventListener('click',function(){var txt=evText(),msg=$('copyMsg');function done(){msg.textContent='Copied. Paste it into a document or message.'}
    function fb(){var ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(e){msg.textContent='Copy did not work. Use Print instead.'}document.body.removeChild(ta)}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,fb)}else{fb()}});
  window.__L4={D:D,CLASSES:CLASSES,SETTINGS:SETTINGS,ALLOWED:ALLOWED,CHT:CHT,RS:RS};
  var h=parseInt((location.hash||'').replace('#',''),10);
  show(isNaN(h)||h>7?0:h-1,false);
})();
