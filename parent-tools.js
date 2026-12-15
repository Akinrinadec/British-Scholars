(() => {
  const track = name => window.gtag?.('event', name, { page_path: location.pathname });
  const finder = document.querySelector('#tutor-finder');
  if (finder) {
    const result = document.querySelector('#suggestion');
    const [,,,areaField,formatField] = finder.querySelectorAll("select");
    areaField.addEventListener("change", () => {
      formatField.disabled = areaField.value === "Online only";
      if (formatField.disabled) formatField.value = "Online";
    });
    finder.onchange = () => result.hidden = true;
    finder.onsubmit = e => {
      e.preventDefault();
      const [year,course,subject,area,format] = [...finder.querySelectorAll('select')].map(s=>s.value);
      const subjectSlug = subject.toLowerCase().replaceAll(' ','-');
      const courseSlug = course.toLowerCase().replaceAll(' ','-');
      let page = 'resources';
      if (subject === 'Entrance assessments') page = 'school-entrance-assessments-dubai';
      else if (subject === 'English' && course === 'GCSE') page = 'gcse-english-tutors-dubai';
      else if (Number(year) <= 6 && course === 'British curriculum') page = 'primary-tutors-dubai';
      else if (['IGCSE','IB','A Level'].includes(course) && (['Maths','Chemistry','Biology','Physics'].includes(subject) || (course==='IGCSE' && ['Science','English'].includes(subject)))) page = courseSlug+'-'+subjectSlug+'-tutors-dubai';
      else if (subject !== 'Other') page = (['Chemistry','Biology','Physics'].includes(subject)?'science':subjectSlug)+'-tutors-dubai';
      result.querySelector('a').href = page;
      result.querySelector('span').textContent = 'Year '+year+' · '+course+' · '+subject+' · '+area+' · '+format;
      result.hidden = false;
      result.focus();
      track('tutor_finder_used');
      result.querySelector('button').onclick = () => {
        track('finder_whatsapp_open');
        window.open('https://wa.me/971585123370?text='+encodeURIComponent('Hello British Scholars, please check tutor availability for '+result.querySelector('span').textContent+'.'),'_blank','noopener,noreferrer');
      };
    };
  }
  const cost = document.querySelector('#estimate');
  if (cost && !cost.hasAttribute('data-budget-calculator')) {
    cost.oninput = () => {
      const [rate,hours] = [...cost.querySelectorAll('input')].map(i=>i.valueAsNumber);
      const tuition = rate*hours;
      cost.querySelector('output').textContent = [...cost.querySelectorAll('input')].every(input => input.checkValidity()) ?
        'Lessons AED '+tuition.toLocaleString('en-GB')+' · Including the AED 200 matching fee if you proceed, AED '+(tuition+200).toLocaleString('en-GB') : 'Enter a positive rate and number of hours.';
    };
    cost.oninput();
    cost.onchange = () => track('cost_estimate_used');
  }
  const quiz = document.querySelector('#practice');
  if (!quiz) return;
  quiz.hidden = false;
  const output = document.querySelector('#feedback');
  quiz.onchange = () => output.replaceChildren();
  quiz.onsubmit = e => {
    e.preventDefault();
    const answers = [...quiz.querySelectorAll('input:checked')];
    const score = answers.filter(a=>a.value==='yes').length;
    output.replaceChildren();
    const title = document.createElement('h2');
    title.textContent = score+' out of '+answers.length+' correct';
    output.append(title);
    answers.forEach((answer,i)=>{
      const line = document.createElement('p');
      line.textContent = (i+1)+'. '+(answer.value==='yes'?'Correct. ':'Review this one. ')+answer.closest('fieldset').dataset.tip;
      output.append(line);
    });
    output.focus();
    track('practice_completed');
  };
})();
