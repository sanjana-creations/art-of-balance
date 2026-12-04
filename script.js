// Image loading: hide failed photographs and keep their original fallback links.
function updatePhotoVisibility(event) {
    const image = event.target;
    if (image instanceof HTMLImageElement && image.hasAttribute('data-photo')) {
        image.hidden = event.type === 'error';
    }
}
document.addEventListener('load', updatePhotoVisibility, true);
document.addEventListener('error', updatePhotoVisibility, true);
document.querySelectorAll('img[data-photo]').forEach(image => {
    if (image.complete)
        image.hidden = image.naturalWidth === 0;
});

// Page navigation, mobile menu and animation preference.
const pages = ['home', 'yoga', 'lifestyle', 'ayurveda', 'about', 'know'];
const nav = document.querySelector('.nav');
function route() {
    let id = location.hash.slice(1) || 'home';
    let sub = id === 'pillars';
    if (sub)
        id = 'home';
    if (!pages.includes(id))
        id = 'home';
    document.querySelectorAll('.page').forEach(p => p.hidden = p.id !== id);
    document.querySelectorAll('.nav a').forEach(a => {
        let active = a.hash === '#' + id;
        a.classList.toggle('active', active);
        if (active)
            a.setAttribute('aria-current', 'page');
        else
            a.removeAttribute('aria-current');
    });
    nav.classList.remove('open');
    document.querySelector('.menu-toggle').setAttribute('aria-expanded', 'false');
    if (sub)
        requestAnimationFrame(() => document.querySelector('#pillars').scrollIntoView());
    else
        window.scrollTo({
            top: 0, behavior: 'instant'
        });
    if (id !== 'yoga')
        stopBreathing();
    document.title = 'The Art of Balance | ' + ({
        home: 'Home', yoga: 'Yoga', lifestyle: 'Healthy Lifestyle', ayurveda: 'Ayurveda', about: 'About & Sources', know: 'Know Your Body'
    }[id]);
}
window.addEventListener('hashchange', route);
document.querySelector('.menu-toggle').onclick = () => {
    let b = nav.classList.toggle('open');
    document.querySelector('.menu-toggle').setAttribute('aria-expanded', String(b));
};
document.querySelector('#motion').onclick = () => {
    const b = document.body.classList.toggle('reduce-motion');
    document.querySelector('#motion').textContent = b ? 'Enable animations' : 'Reduce animations';
};

// Know Your Body: questions and questionnaire navigation.
const questions = [
    ['Which landscape appeals to you most?', 'An open sky with moving clouds', 'A warm golden sunset', 'A quiet green forest'],
    ['How do you like to spend free time?', 'Exploring something new', 'Working towards a goal', 'Relaxing somewhere familiar'],
    ['Which pace feels most natural to you?', 'Changing and flexible', 'Focused and purposeful', 'Steady and unhurried'],
    ['Which atmosphere would you choose?', 'Light and breezy', 'Warm and bright', 'Cool and peaceful'],
    ['What kind of project sounds enjoyable?', 'Brainstorming new ideas', 'Solving a challenging problem', 'Building something carefully over time'],
    ['What do you appreciate in a daily routine?', 'Variety and freedom', 'Clear goals and structure', 'Consistency and comfort'],
    ['Choose a quality you connect with.', 'Movement', 'Transformation', 'Stability'],
    ['Which element pairing interests you most?', 'Air and space', 'Fire and water', 'Earth and water'],
    ['Which image best represents balance to you?', 'Wind moving through leaves', 'Sunlight reflected on water', 'Roots growing in the earth']
];
const names = ['Vata', 'Pitta', 'Kapha'], symbols = ['≋', '☼', '◆'], elements = ['Air & space', 'Fire & water', 'Earth & water'];
let pos = 0, ans = Array(9).fill(null);
const q = document.querySelector('#quiz'), res = document.querySelector('#result'), intro = document.querySelector('#quiz-intro');
document.querySelector('#quiz-start').onclick = () => {
    ans = Array(9).fill(null);
    pos = 0;
    intro.hidden = true;
    res.hidden = true;
    q.hidden = false;
    drawQuestion();
};
function drawQuestion() {
    const v = questions[pos];
    q.innerHTML = `<div class="quiz-top"><span>Question ${pos + 1} of 9</span><span>${ans.filter(x => x !== null).length} answered</span></div><div class="progress" role="progressbar" aria-label="Question progress" aria-valuemin="0" aria-valuemax="9" aria-valuenow="${pos + 1}"><div></div></div><h3 tabindex="-1">${v[0]}</h3><div class="answers">${v.slice(1).map((text, i) => `<button class="answer ${ans[pos] === i ? 'selected' : ''}" aria-pressed="${ans[pos] === i}" data-choice="${i}"><span class="answer-symbol">${symbols[i]}</span><span>${text}</span></button>`).join('')}</div><div class="quiz-actions"><button class="btn outline" id="prev" ${pos === 0 ? 'disabled' : ''}>← Back</button><button class="btn" id="next" ${ans[pos] === null ? 'disabled' : ''}>${pos === 8 ? 'Reveal my profile' : 'Next →'}</button></div>`;
    q.querySelector('.progress > div').style.width = `${(pos + 1) / 9 * 100}%`;
    q.querySelectorAll('.answer').forEach(b => b.onclick = () => {
        ans[pos] = +b.dataset.choice;
        drawQuestion();
        q.querySelector('.selected').focus();
    });
    q.querySelector('#prev').onclick = () => {
        pos--;
        drawQuestion();
        q.querySelector('h3').focus();
    };
    q.querySelector('#next').onclick = () => {
        if (ans[pos] === null)
            return;
        if (pos === 8)
            showResult();
        else {
            pos++;
            drawQuestion();
            q.querySelector('h3').focus();
        }
    };
}

// Know Your Body: result images and scoring.
const resultPhoto = [
    "<figure class=\"photo sky\"><div class=\"fallback\"><a href=\"https://www.pexels.com/photo/blue-sky-with-white-clouds-8257783/\" target=\"_blank\" rel=\"noopener\" class=\"photo-source-link\">Blue sky and white clouds</a><small class=\"photo-source-label\">View photograph</small></div><img src=\"https://images.pexels.com/photos/8257783/pexels-photo-8257783.jpeg?auto=compress&amp;cs=tinysrgb&amp;w=1200\" data-photo=\"sky\" alt=\"Blue sky and white clouds\" loading=\"lazy\"></figure>",
    "<figure class=\"photo sun\"><div class=\"fallback\"><a href=\"https://www.pexels.com/photo/reflection-of-the-sun-on-water-surface-during-sunset-9578480/\" target=\"_blank\" rel=\"noopener\" class=\"photo-source-link\">Golden sunset over water</a><small class=\"photo-source-label\">View photograph</small></div><img src=\"https://images.pexels.com/photos/9578480/pexels-photo-9578480.jpeg?auto=compress&amp;cs=tinysrgb&amp;w=1200\" data-photo=\"sunset\" alt=\"Golden sunset over water\" loading=\"lazy\"></figure>",
    "<figure class=\"photo forest\"><div class=\"fallback\"><a href=\"https://www.pexels.com/photo/trees-around-stream-in-forest-16631011/\" target=\"_blank\" rel=\"noopener\" class=\"photo-source-link\">A green forest stream</a><small class=\"photo-source-label\">View photograph</small></div><img src=\"https://images.pexels.com/photos/16631011/pexels-photo-16631011.jpeg?auto=compress&amp;cs=tinysrgb&amp;w=1200\" data-photo=\"forest\" alt=\"A green forest stream\" loading=\"lazy\"></figure>"
];
function showResult() {
    let scores = [0, 0, 0];
    ans.forEach(a => scores[a]++);
    let max = Math.max(...scores), dominant = scores.map((n, i) => n === max ? i : -1).filter(i => i >= 0);
    let sorted = [...scores].sort((a, b) => b - a);
    if (dominant.length === 1 && sorted[0] - sorted[1] === 1 && sorted[1] > sorted[2])
        dominant = scores.map((n, i) => n >= sorted[1] ? i : -1).filter(i => i >= 0);
    const title = dominant.length === 3 ? 'Vata · Pitta · Kapha' : dominant.map(i => names[i]).join(' + ');
    const descriptions = [
        'Vata is traditionally connected to movement, lightness and change, represented by air and space.',
        'Pitta is traditionally connected to warmth and transformation, represented by fire and water.',
        'Kapha is traditionally connected to steadiness and structure, represented by earth and water.'
    ];
    q.hidden = true;
    res.hidden = false;
    res.innerHTML = `<span class="eyebrow">YOUR TRADITIONAL QUALITIES PROFILE</span><h2 tabindex="-1">${title}</h2><div class="result-photos">${dominant.map(i => resultPhoto[i]).join('')}</div><p>${dominant.map(i => descriptions[i]).join(' ')}</p><h4>Your answer distribution</h4><div class="bars">${scores.map((v, i) => `<div class="barlabel"><span>${names[i]} · ${elements[i]}</span><span>${v}/9</span></div><div class="bar"><i></i></div>`).join('')}</div><p class="small">The bars count your answers; they do not measure your body, health or dosha levels. Equal or close leading scores may produce a combined profile.</p><h4>Explore the three pillars</h4><ul class="result-tips"><li><a href="#yoga">Yoga:</a> learn about gentle movement and mindful breathing.</li><li><a href="#lifestyle">Healthy lifestyle:</a> explore balanced everyday habits, rest and activities you enjoy.</li><li><a href="#ayurveda">Ayurveda:</a> learn about the traditional elements and daily routines.</li></ul><button class="btn" id="restart">Start again</button>`;
    res.querySelectorAll('.bar > i').forEach((bar, i) => {
        bar.style.width = `${scores[i] / 9 * 100}%`;
    });
    res.querySelector('#restart').onclick = () => {
        ans = Array(9).fill(null);
        res.hidden = true;
        intro.hidden = false;
        intro.querySelector('button').focus();
    };
    res.querySelector('h2').focus();
}

// Ayurveda: Myth or Fact quiz.
const mythQs = [
    ['Ayurveda is only about herbs and natural remedies.', false, 'It also includes routines, food, movement and meditation.'],
    ['Ayurveda originated in ancient India.', true, 'It developed in India over thousands of years.'],
    ['All Ayurvedic products are safe because they are natural.', false, 'Some may cause side effects, contain harmful substances or interact with medicines.'],
    ['Ayurveda gives importance to individual needs.', true, 'This is an important traditional idea.'],
    ['Ayurveda can cure every illness.', false, 'There is not enough scientific evidence for this claim.'],
    ['Yoga and meditation can be included in Ayurvedic practices.', true, 'Both are included in some traditional approaches.'],
    ['All Ayurvedic treatments have been scientifically proven.', false, 'Many traditional uses still need more scientific evidence.']
];
let mi = 0, ms = 0;
function drawMyth() {
    let m = document.querySelector('#myth');
    if (mi === mythQs.length) {
        m.innerHTML = `<h4>You got ${ms} out of ${mythQs.length} correct!</h4><button class="btn" id="myth-reset">Try again</button>`;
        m.querySelector('button').onclick = () => {
            mi = 0;
            ms = 0;
            drawMyth();
        };
        return;
    }
    m.innerHTML = `<p class="small">Statement ${mi + 1} of ${mythQs.length}</p><h4>${mythQs[mi][0]}</h4><div class="myth-options"><button class="myth-btn" data-val="false">Myth</button><button class="myth-btn" data-val="true">Fact</button></div><div id="myth-feedback" hidden></div>`;
    m.querySelectorAll('.myth-btn').forEach(b => b.onclick = () => {
        let correct = (b.dataset.val === 'true') === mythQs[mi][1];
        if (correct)
            ms++;
        m.querySelectorAll('button').forEach(x => x.disabled = true);
        let f = m.querySelector('#myth-feedback');
        f.hidden = false;
        f.innerHTML = `<div class="feedback"><b>${correct ? 'Correct!' : 'Not quite.'}</b> ${mythQs[mi][2]}</div><button class="btn">${mi === 6 ? 'See score' : 'Next statement →'}</button>`;
        f.querySelector('button').onclick = () => {
            mi++;
            drawMyth();
        };
    });
}
drawMyth();

// Healthy Lifestyle: interactive daily routine.
const routines = {
    morning: [['07:00', 'Wake up and get ready'], ['07:30', 'Have breakfast'], ['08:00', 'Travel to school']], afternoon: [['12:00', 'Lunch and a break'], ['15:30', 'Snack and relax'], ['16:30', 'Move in a way you enjoy']], evening: [['17:30', 'Homework and breaks'], ['19:00', 'Dinner and time with family'], ['Before bed', 'Wind down and get enough sleep']]
};
function routine(key) {
    document.querySelectorAll('[data-time]').forEach(b => {
        b.classList.toggle('active', b.dataset.time === key);
        b.setAttribute('aria-pressed', String(b.dataset.time === key));
    });
    document.querySelector('#routine').innerHTML = '<div class="routine-list">' + routines[key].map(([t, d]) => `<div><span class="eyebrow">${t}</span><h4>${d}</h4></div>`).join('') + '</div>';
}
document.querySelectorAll('[data-time]').forEach(b => b.onclick = () => routine(b.dataset.time));
routine('morning');

// Yoga: guided breathing exercise.
let timer = null, elapsed = 0;
function stopBreathing() {
    clearInterval(timer);
    timer = null;
    document.querySelector('#breath-circle').classList.remove('expand');
    document.querySelector('#breath-label').textContent = 'Ready';
    document.querySelector('#breath-start').disabled = false;
}
document.querySelector('#breath-start').onclick = () => {
    stopBreathing();
    elapsed = 0;
    document.querySelector('#breath-start').disabled = true;
    function tick() {
        if (elapsed >= 40) {
            stopBreathing();
            document.querySelector('#breath-label').textContent = 'Finished';
            return;
        }
        let inhale = elapsed % 8 < 4;
        document.querySelector('#breath-circle').classList.toggle('expand', inhale);
        document.querySelector('#breath-label').textContent = inhale ? 'Breathe in gently' : 'Breathe out gently';
        elapsed += 4;
    }
    tick();
    timer = setInterval(tick, 4000);
};
document.querySelector('#breath-stop').onclick = stopBreathing;

// Yoga: local podcast video playback.
let videoURL;
document.querySelector('#video-file').onchange = e => {
    let file = e.target.files[0];
    if (!file)
        return;
    if (videoURL)
        URL.revokeObjectURL(videoURL);
    videoURL = URL.createObjectURL(file);
    let v = document.querySelector('#podcast-video');
    v.src = videoURL;
    v.hidden = false;
    document.querySelector('#video-status').textContent = 'Selected: ' + file.name;
    v.onerror = () => document.querySelector('#video-status').textContent = 'This video format cannot be played here. Try an MP4 file.';
};

// Wisdom cards and initial page setup.
const wisdom = [
    'Balance grows through small, everyday choices.',
    'You do not need to be flexible to begin exploring yoga.',
    'A balanced routine includes time for both activity and rest.',
    'Traditional knowledge and scientific evidence are not the same.',
    'Natural does not automatically mean safe.'
];
let wi = 0;
document.querySelector('#wisdom-next').onclick = () => {
    wi = (wi + 1) % wisdom.length;
    document.querySelector('#wisdom-text').textContent = wisdom[wi];
};
route();
