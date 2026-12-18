(()=>{
  const $=s=>document.querySelector(s);
  const cards=[
    ['What does SOLAS address?','An international framework for the safety of life at sea. Check the current convention and applicability for the vessel.'],
    ['How many technical annexes does MARPOL currently have?','Six: oil; noxious liquid substances in bulk; harmful substances in packaged form; sewage; garbage; and air pollution.'],
    ['What is the subject of the COLREG Convention?','International regulations for preventing collisions at sea. A learning card is not a navigation decision aid.'],
    ['What is the IMSBC Code for?','It extends SOLAS chapter VI provisions for carriage of solid bulk cargoes and addresses hazards and procedures.'],
    ['What topics does the MLC address?','Seafarers’ working and living conditions, including employment, rest, accommodation, health protection and complaints.'],
    ['What does the ISM Code establish?','An international standard for safe management and operation of ships and for pollution prevention.'],
    ['What does the IMDG Code cover?','The maritime transport of dangerous goods in packaged form. Consult the applicable current approved publication for actual cargo work.'],
    ['What is UNCLOS?','The United Nations Convention on the Law of the Sea, a broad treaty framework for ocean activities and maritime zones.']
  ];
  const questions=[
    {q:'Which MARPOL annex addresses garbage from ships?',choices:['Annex II','Annex V','Annex VI'],answer:1,why:'Annex V addresses garbage pollution from ships.'},
    {q:'What does the IMDG Code concern?',choices:['Packaged dangerous goods by sea','Ship radio licensing','Seafarer employment agreements'],answer:0,why:'The IMDG Code addresses dangerous goods transported in packaged form.'},
    {q:'Which body publishes the MLC, 2006?',choices:['International Labour Organization','International Hydrographic Organization','World Meteorological Organization'],answer:0,why:'The MLC is an International Labour Organization convention.'},
    {q:'What is the principal subject of COLREG?',choices:['Collision prevention at sea','Marine pollution from ships','Ship recycling'],answer:0,why:'COLREG is the Convention on the International Regulations for Preventing Collisions at Sea.'},
    {q:'Which code covers solid bulk cargo carriage?',choices:['IMSBC Code','FSS Code','ISM Code'],answer:0,why:'The International Maritime Solid Bulk Cargoes Code covers solid bulk cargoes.'}
  ];
  const state=()=>{try{return JSON.parse(localStorage.getItem('samudra:learning')||'{}')}catch{return{}}};
  const save=x=>localStorage.setItem('samudra:learning',JSON.stringify(x));
  const show=(mode)=>{
    const backdrop=$('#modal-backdrop');backdrop.hidden=false;
    $('#modal-kicker').textContent='LEARNING STUDIO · LOCAL PRACTICE';
    if(mode==='home'){
      const s=state();$('#modal-title').textContent='Learn by recall';
      $('#modal-body').innerHTML=`<p>Short, self-paced practice cards based on the curated maritime overviews. These are for revision only; verify details against current approved sources.</p><div class="learning-stats"><div><strong>${s.reviewed||0}</strong><small>CARDS REVIEWED</small></div><div><strong>${s.mastered||0}</strong><small>MARKED KNOWN</small></div><div><strong>${s.quizzes||0}</strong><small>QUIZZES TAKEN</small></div></div><div class="learning-choice"><button class="modal-action" data-learning-action="flash">Review flashcards</button><button class="modal-action" data-learning-action="quiz">Start 5-question quiz</button></div><p>Flashcard review dates are stored on this device. The practice set is an original learning aid, not an examination or operational reference.</p>`;
      $('#modal-body').querySelectorAll('[data-learning-action]').forEach(b=>b.onclick=()=>show(b.dataset.learningAction));return;
    }
    if(mode==='flash'){
      let i=0,revealed=false;const paint=()=>{const s=state();$('#modal-title').textContent=`Flashcards · ${i+1} of ${cards.length}`;$('#modal-body').innerHTML=`<div class="flashcard"><span class="panel-kicker">${revealed?'ANSWER':'QUESTION'}</span><p>${cards[i][revealed?1:0]}</p></div>${revealed?'<div class="learning-choice"><button class="modal-action" data-rate="again">Review again</button><button class="modal-action" data-rate="known">I knew this</button></div>':'<button class="modal-action" data-reveal>Show answer</button>'}<div class="learning-progress"><span style="width:${(i/cards.length)*100}%"></span></div><p class="learning-caption">${s.reviewed||0} reviews saved on this device</p>`;const r=$('[data-reveal]');if(r)r.onclick=()=>{revealed=true;paint()};$('#modal-body').querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{const x=state();x.reviewed=(x.reviewed||0)+1;x.due=x.due||{};const key=cards[i][0];x.due[key]=Date.now()+(b.dataset.rate==='known'?3:0)*86400000;if(b.dataset.rate==='known')x.mastered=(x.mastered||0)+1;save(x);if(i<cards.length-1){i++;revealed=false;paint()}else show('home')})};paint();return;
    }
    let i=0,score=0,answered=false;const paint=()=>{if(i>=questions.length){const s=state();s.quizzes=(s.quizzes||0)+1;s.lastScore=score;s.bestScore=Math.max(s.bestScore||0,score);save(s);$('#modal-title').textContent='Practice complete';$('#modal-body').innerHTML=`<div class="flashcard"><span class="panel-kicker">YOUR RESULT</span><p>${score} / ${questions.length} correct</p><small>Best score on this device: ${s.bestScore} / ${questions.length}</small></div><p>Use missed topics as a cue to review an authoritative source. This score is for your own revision only.</p><button class="modal-action" data-restart>Try again</button>`;$('#modal-body [data-restart]').onclick=()=>show('quiz');return}const q=questions[i];answered=false;$('#modal-title').textContent=`Knowledge check · ${i+1} of ${questions.length}`;$('#modal-body').innerHTML=`<div class="flashcard"><span class="panel-kicker">QUESTION ${i+1}</span><p>${q.q}</p></div><div class="quiz-options">${q.choices.map((c,n)=>`<button class="quiz-option" data-choice="${n}">${c}</button>`).join('')}</div><div id="quiz-feedback"></div>`;$('#modal-body').querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{if(answered)return;answered=true;const ok=Number(b.dataset.choice)===q.answer;if(ok)score++;$('#quiz-feedback').innerHTML=`<div class="modal-result">${ok?'Correct.':'Review this one.'} ${q.why}<br><button class="modal-action" data-next style="margin-top:8px">${i===questions.length-1?'See result':'Next question'}</button></div>`;$('#quiz-feedback [data-next]').onclick=()=>{i++;paint()}})};paint();
  };
  document.querySelectorAll('[data-learning]').forEach(b=>b.addEventListener('click',()=>show('home')));
})();
