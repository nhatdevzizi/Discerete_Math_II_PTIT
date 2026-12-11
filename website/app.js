import bank from './bank.js';
import { grade, run } from './judge.js';

const { questions, problems } = bank;
const main = document.querySelector('main');
const titles = [
  'Biểu diễn đồ thị', 'Duyệt và liên thông', 'Euler và Hamilton',
  'Cây và cây khung', 'Đường đi ngắn nhất', 'Luồng cực đại',
];
const book = [
  'Bài giảng Toán rời rạc 2, phần 1',
  'Bài giảng Toán rời rạc 2, phần 2',
  '4-EulerHamilton.pdf',
  '5-Cây và cây khung.pdf',
];
const references = [
  'Giáo trình phần 1, trang PDF 7–30',
  'Giáo trình phần 1, trang PDF 31–60',
  'Giáo trình phần 2, trang PDF 2–20 · 4-EulerHamilton.pdf',
  'Giáo trình phần 2, trang PDF 21–40 · 5-Cây và cây khung.pdf',
  'Giáo trình phần 2, trang PDF 41–54',
  'Bộ câu hỏi trắc nghiệm số 06',
];
const exerciseTypes = [
  ['Dijkstra', /dijkstra/i], ['Bellman–Ford', /bellman/i], ['Floyd', /floyd/i],
  ['BFS', /\bBFS\b/i], ['DFS', /\bDFS\b/i], ['Kruskal', /kruskal/i], ['Prim', /\bprim\b/i],
  ['Đỉnh trụ và cầu', /đỉnh trụ|\bcầu\b/i], ['Hamilton', /hamilton/i], ['Euler', /euler/i],
  ['Lát cắt', /lát cắt/i], ['Luồng', /luồng/i],
  ['Ma trận liên thuộc', /liên thuộc/i], ['Danh sách cạnh', /biểu diễn.*danh sách cạnh/i],
  ['Danh sách kề', /biểu diễn.*danh sách kề/i], ['Liên thông', /liên thông/i],
];
const exerciseType = question => exerciseTypes.find(([, pattern]) =>
  pattern.test(question.lines.at(-1)))?.[0] ?? chapter(question.chapter);
const graph = '<svg viewBox="0 0 310 235" aria-hidden="true"><g fill="none" stroke="#6a9c87" stroke-width="2"><path d="M26 116 107 36 198 69 276 118 198 190 107 204 26 116 198 69 107 204 276 118M107 36 107 204M198 69 198 190"/></g><g fill="#d8f3ae"><circle cx="26" cy="116" r="8"/><circle cx="107" cy="36" r="8"/><circle cx="198" cy="69" r="8"/><circle cx="276" cy="118" r="8"/><circle cx="198" cy="190" r="8"/><circle cx="107" cy="204" r="8"/></g></svg>';
const starter = '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n    return 0;\n}\n';
const drafts = {};
let exam;
let timer;
let renderId = 0;

const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const chapter = number => titles[number - 1];
const answerName = index => String.fromCharCode(65 + index);
const equal = (selected = [], correct) => selected.length === correct.length && correct.every(item => selected.includes(item));
const dateLeft = end => Math.max(0, Math.ceil((end - Date.now()) / 1000));
const clock = seconds => [Math.floor(seconds / 60), seconds % 60].map(part => String(part).padStart(2, '0')).join(':');
const take = (items, count) => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy.slice(0, count);
};

function guidance(question) {
  const text = question.lines.join(' ').toLowerCase();
  if (text.includes('dijkstra')) return 'Đặt d[s] = 0 và các d còn lại bằng vô cực. Mỗi lượt lấy đỉnh chưa xét có d nhỏ nhất, sau đó thử giảm d của từng đỉnh kề. Nếu đề hỏi đường đi, truy ngược các đỉnh cha rồi đảo kết quả.';
  if (/bellman|ford/.test(text) && question.chapter === 5) return 'Khởi tạo d[s] = 0. Qua tối đa n − 1 lượt, cập nhật d[v] khi d[u] hữu hạn và d[u] + w(u,v) nhỏ hơn d[v]. Nếu lượt kế tiếp vẫn giảm được khoảng cách, kiểm tra chu trình âm đến được từ s.';
  if (text.includes('floyd')) return 'Bắt đầu với ma trận trọng số, đường chéo 0 và vô cực cho cặp không có cạnh. Với mỗi k, so sánh d[i,j] với d[i,k] + d[k,j]. Sau lượt k, chỉ các đỉnh 1 đến k được dùng làm trung gian.';
  if (text.includes('bfs')) return 'Bắt đầu ở đỉnh đề chỉ định, hoặc đỉnh 1 nếu đề dùng thứ tự mặc định. Đánh dấu đỉnh ngay khi đưa vào hàng đợi. Lấy đỉnh theo FIFO và xét các đỉnh kề theo thứ tự đề cho.';
  if (text.includes('dfs')) return 'Bắt đầu ở đỉnh đề chỉ định, hoặc đỉnh 1 nếu đề dùng thứ tự mặc định. Ghi đỉnh khi thăm lần đầu. Đi sâu theo đỉnh kề chưa thăm rồi quay lui khi hết lựa chọn.';
  if (text.includes('kruskal')) return 'Sắp cạnh theo trọng số tăng dần và theo quy tắc phá hòa của đề. Giữ cạnh nếu nó nối hai thành phần khác nhau, rồi gộp chúng. Dừng khi đủ n − 1 cạnh.';
  if (text.includes('prim')) return 'Bắt đầu từ đỉnh đề cho. Mỗi bước chọn cạnh nhẹ nhất có đúng một đầu thuộc cây đang dựng. Ghi cạnh được chọn rồi thêm đỉnh mới vào cây.';
  if (text.includes('đỉnh trụ') || text.includes('là cầu')) return 'So sánh số thành phần liên thông trước và sau khi bỏ đỉnh hoặc cạnh đang xét. Số thành phần tăng là dấu hiệu của đỉnh trụ hoặc cầu.';
  if (question.chapter === 3 && text.includes('hamilton')) return 'Kiểm tra dãy đi qua mỗi đỉnh đúng một lần và hai đỉnh liên tiếp luôn có cạnh nối. Với chu trình Hamilton, kiểm tra thêm cạnh từ đỉnh cuối về đỉnh đầu.';
  if (question.chapter === 3) return 'Với đồ thị vô hướng liên thông, hãy đếm đỉnh bậc lẻ. Không có đỉnh lẻ cho chu trình Euler. Hai đỉnh lẻ cho đường đi Euler mở. Với đồ thị có hướng, so sánh bậc vào và bậc ra.';
  if (question.chapter === 4) return 'Kiểm tra liên thông và số cạnh. Đồ thị vô hướng liên thông có đúng n − 1 cạnh là cây. Với cây khung, kiểm tra thêm rằng cây chứa đủ các đỉnh của đồ thị gốc.';
  if (question.chapter === 6) return 'Với lát cắt (X, V∖X), chỉ cộng sức chứa cung đi từ X sang phần bù. Để tìm luồng cực đại, tăng luồng dọc đường từ nguồn đến đích trong mạng dư cho đến khi hết đường tăng.';
  if (question.chapter === 2) return 'Duyệt từ một đỉnh và ghi tập đỉnh đến được. Với đồ thị vô hướng, tiếp tục từ các đỉnh chưa thăm để đếm thành phần. Với đồ thị có hướng, kiểm tra chiều đi và chiều về.';
  return 'Mỗi phần tử khác 0 của ma trận kề cho biết có cạnh hoặc cung. Với đồ thị vô hướng, mỗi cạnh xuất hiện hai lần trong ma trận đối xứng. Trong ma trận liên thuộc, mỗi cột biểu diễn một cạnh.';
}

function list(kind, filter = '', type = '') {
  const coding = kind === 'code';
  const entries = coding ? problems : questions;
  const pageTitle = coding ? 'Luyện C++17' : 'Luyện trắc nghiệm';
  const selected = Number(filter) || 0;
  const matchingChapter = entries.filter(item => !selected || selected === item.chapter);
  const types = coding ? [] : [...new Set(matchingChapter.map(exerciseType))].sort((a, b) => a.localeCompare(b, 'vi'));
  const shown = matchingChapter.filter(item => coding || !type || exerciseType(item) === type);
  main.innerHTML = `<h1>${pageTitle}</h1><div class="field"><label for="chapter">Chủ đề</label>
    <select id="chapter"><option value="">Tất cả chủ đề</option>${titles.map((title, index) =>
      `<option value="${index + 1}" ${selected === index + 1 ? 'selected' : ''}>${title}</option>`).join('')}</select></div>
    ${coding ? '' : `<div class="field"><label for="type">Dạng bài</label><select id="type">
    <option value="">Tất cả dạng bài</option>${types.map(value =>
      `<option ${value === type ? 'selected' : ''}>${escape(value)}</option>`).join('')}</select></div>`}
    ${references[selected - 1] ? `<p class="muted">${references[selected - 1]}</p>` : ''}
    <p class="muted">${shown.length} ${coding ? 'bài lập trình' : 'câu hỏi'}</p>
    ${shown.map(item => `<a class="row" href="#${kind}/${item.id}"><strong>${item.id} · ${coding ? item.title : exerciseType(item)}</strong>
      <span aria-hidden="true">→</span></a>`).join('') || '<p>Chủ đề này chưa có bài lập trình.</p>'}`;
  main.querySelector('#chapter').onchange = event => {
    location.hash = kind + (event.target.value ? '/chuong-' + event.target.value : '');
  };
  const typeSelect = main.querySelector('#type');
  if (typeSelect) typeSelect.onchange = event => {
    location.hash = `quiz/${selected ? 'chuong-' + selected : ''}/${encodeURIComponent(event.target.value)}`;
  };
}

function quizForm(question, selected = []) {
  const multiple = question.answers.length > 1;
  return `<section class="panel"><p class="eyebrow">Câu ${question.id} · ${chapter(question.chapter)}</p>
    <div class="stem">${escape(question.lines.join('\n'))}</div>
    <fieldset><legend>${multiple ? 'Chọn các đáp án đúng' : 'Chọn một đáp án'}</legend>
    ${question.options.map((option, index) => `<label class="choice"><input type="${multiple ? 'checkbox' : 'radio'}"
      name="answer" value="${index}" ${selected.includes(index) ? 'checked' : ''}><span><strong>${answerName(index)}.</strong>
      ${escape(option)}</span></label>`).join('')}</fieldset></section>`;
}

function quizReview(question, selected = []) {
  return `<p><strong>${equal(selected, question.answers) ? 'Đúng' : 'Đáp án trong tài liệu'} ·
    ${question.answers.map(answerName).join(', ')}</strong></p>
    ${question.answers.map(index => `<p>${escape(question.options[index])}</p>`).join('')}
    <p><strong>Cách làm.</strong> ${guidance(question)}</p>
    <small>Nguồn câu hỏi · ${escape(question.source)}<br>Đọc thêm · ${references[question.chapter - 1]}</small>`;
}

function practiceQuiz(question) {
  const next = questions.slice(questions.indexOf(question) + 1).find(item => item.chapter === question.chapter);
  main.innerHTML = `<a href="#quiz/chuong-${question.chapter}">← ${chapter(question.chapter)}</a>${quizForm(question)}
    <div class="actions"><button class="primary" id="check">Kiểm tra đáp án</button>
    ${next ? `<a class="button" href="#quiz/${next.id}">Câu tiếp theo</a>` : ''}</div><section id="review" aria-live="polite"></section>`;
  main.querySelector('#check').onclick = () => {
    const selected = [...main.querySelectorAll('input:checked')].map(input => Number(input.value));
    main.querySelector('#review').innerHTML = selected.length
      ? `<div class="panel">${quizReview(question, selected)}</div>` : '<p class="error">Hãy chọn đáp án.</p>';
  };
}

function codingForm(problem, attempt) {
  const isExam = Boolean(attempt);
  return `<section class="panel"><p class="eyebrow">${problem.id} · ${chapter(problem.chapter)}</p>
    <h2>${problem.title}</h2><p>${problem.prompt}</p>
    <div class="grid"><div><strong>Input mẫu</strong><pre>${escape(problem.cases[0].input)}</pre></div>
    <div><strong>Output mẫu</strong><pre>${escape(problem.cases[0].output)}</pre></div></div>
    <label for="editor"><strong>Mã C++17</strong></label>
    <textarea class="editor" id="editor" spellcheck="false" autocapitalize="off" maxlength="50000">${escape((attempt ?? drafts)[problem.id] ?? starter)}</textarea>
    <label for="stdin">Input chạy thử</label><textarea id="stdin" spellcheck="false" maxlength="20000">${escape(problem.cases[0].input)}</textarea>
    <div class="actions"><button id="run">Chạy thử</button>${isExam ? '' : '<button class="primary" id="grade">Chấm bài</button>'}</div>
    <p class="muted">Mã và input được gửi đến Wandbox khi chạy hoặc chấm.</p>
    <pre id="output" role="status" hidden></pre>
    ${isExam ? '' : `<details><summary>Gợi ý và mã tham khảo</summary><p>${problem.hint}</p>
      <p class="muted">Nguồn · ${problem.source}</p><pre>${escape(problem.solution)}</pre></details>`}</section>`;
}

function wireCode(problem, attempt) {
  const editor = main.querySelector('#editor');
  const output = main.querySelector('#output');
  const runButton = main.querySelector('#run');
  const gradeButton = main.querySelector('#grade');
  const buttons = [runButton, gradeButton].filter(Boolean);
  editor.oninput = () => { (attempt ?? drafts)[problem.id] = editor.value; };
  async function execute(grading) {
    output.hidden = false;
    if (!editor.value.trim()) {
      output.textContent = 'Hãy nhập mã C++17.';
      return;
    }
    buttons.forEach(button => { button.disabled = true; });
    output.textContent = grading ? 'Đang chấm bộ test…' : 'Đang biên dịch và chạy…';
    try {
      if (grading) {
        const result = await grade(editor.value, problem.cases);
        output.textContent = `Qua ${result.passed}/${result.total} test` + (result.detail ? '\n' + result.detail : '');
      } else {
        const result = await run(editor.value, main.querySelector('#stdin').value);
        output.textContent = [result.program_output, result.compiler_error, result.program_error, result.signal]
          .filter(Boolean).join('\n') || 'Chương trình không in kết quả.';
      }
    } catch (error) {
      output.textContent = `Không chạy được mã. ${error.message}`;
    } finally {
      buttons.forEach(button => { button.disabled = false; });
    }
  }
  runButton.onclick = () => execute(false);
  if (gradeButton) gradeButton.onclick = () => execute(true);
}

const modeNames = { mixed: 'Code + trắc nghiệm', code: 'Chỉ code', quiz: 'Chỉ trắc nghiệm' };

function examSetup() {
  main.innerHTML = `<h1>Thi thử</h1><p>Chọn cấu trúc đề và thời lượng trước khi bắt đầu.</p>
    <form class="panel"><div class="field"><label for="mode">Hình thức thi</label><select id="mode" name="mode">
    ${Object.entries(modeNames).map(([key, title]) => `<option value="${key}">${title}</option>`).join('')}</select></div>
    <div class="field" id="quiz-field"><label for="quiz-count">Số câu trắc nghiệm</label>
    <input id="quiz-count" name="quiz" type="number" min="1" max="${questions.length}" value="10" required></div>
    <div class="field" id="code-field"><label for="code-count">Số bài code</label>
    <input id="code-count" name="code" type="number" min="1" max="${problems.length}" value="2" required></div>
    <div class="field"><label for="minutes">Thời lượng (phút)</label><input id="minutes" name="minutes" type="number" min="1" max="240" value="45" required></div>
    <button class="primary">Bắt đầu thi</button></form>`;
  const form = main.querySelector('form');
  form.elements.mode.onchange = () => {
    for (const kind of ['quiz', 'code']) {
      const disabled = form.elements.mode.value !== 'mixed' && form.elements.mode.value !== kind;
      form.elements[kind].disabled = disabled;
      main.querySelector('#' + kind + '-field').hidden = disabled;
    }
  };
  form.onsubmit = event => {
    event.preventDefault();
    const values = new FormData(form);
    const quiz = take(questions, Number(values.get('quiz')));
    const code = take(problems, Number(values.get('code')));
    exam = { mode: values.get('mode'), quiz, code, all: [...quiz, ...code], index: 0, answers: {}, drafts: {},
      deadline: Date.now() + Number(values.get('minutes')) * 60000, status: 'active', scores: {} };
    examView();
  };
}

function examView() {
  clearInterval(timer);
  if (exam.status !== 'active') return examResults();
  const current = exam.all[exam.index];
  const isQuiz = Boolean(current.options);
  main.innerHTML = `<h1>Thi thử</h1><div class="exam-bar"><strong>${modeNames[exam.mode]}</strong>
    <span>Còn <b id="time" role="timer">${clock(dateLeft(exam.deadline))}</b></span>
    <button class="primary" id="submit">Nộp bài</button></div>
    <div class="field"><label for="jump">Chuyển câu</label><select id="jump">
    ${exam.all.map((item, index) => `<option value="${index}" ${index === exam.index ? 'selected' : ''}>${index + 1}. ${item.options ? 'Trắc nghiệm ' : 'Code '}${item.id}</option>`).join('')}
    </select></div>${isQuiz ? quizForm(current, exam.answers[current.id]) : codingForm(current, exam.drafts)}
    <div class="actions"><button id="prev" ${exam.index === 0 ? 'disabled' : ''}>Câu trước</button>
    <button id="next" ${exam.index === exam.all.length - 1 ? 'disabled' : ''}>Câu tiếp</button></div>`;
  if (isQuiz) {
    main.querySelector('fieldset').onchange = () => {
      exam.answers[current.id] = [...main.querySelectorAll('input:checked')].map(input => Number(input.value));
    };
  } else {
    wireCode(current, exam.drafts);
  }
  const jump = index => { exam.index = index; examView(); main.focus(); window.scrollTo(0, 0); };
  main.querySelector('#jump').onchange = event => jump(Number(event.target.value));
  main.querySelector('#prev').onclick = () => jump(exam.index - 1);
  main.querySelector('#next').onclick = () => jump(exam.index + 1);
  main.querySelector('#submit').onclick = () => {
    if (window.confirm('Nộp bài thi và xem kết quả?')) submitExam();
  };
  const update = () => {
    const seconds = dateLeft(exam.deadline);
    main.querySelector('#time').textContent = clock(seconds);
    if (!seconds) submitExam(true);
  };
  timer = setInterval(update, 250);
  update();
}

async function submitExam(automatic = false) {
  if (exam.status !== 'active') return;
  exam.status = 'submitted';
  exam.automatic = automatic;
  clearInterval(timer);
  await gradeExam(exam);
}

async function gradeExam(attempt) {
  attempt.busy = true;
  examResults();
  for (const problem of attempt.code) {
    if (attempt.scores[problem.id] && !attempt.scores[problem.id].error) continue;
    const code = attempt.drafts[problem.id]?.trim();
    if (!code) {
      attempt.scores[problem.id] = { passed: 0, total: problem.cases.length, detail: 'Chưa làm' };
      continue;
    }
    try {
      attempt.scores[problem.id] = await grade(code, problem.cases);
    } catch {
      attempt.scores[problem.id] = { error: 'Dịch vụ chấm chưa phản hồi.' };
    }
  }
  attempt.busy = false;
  if (exam === attempt && location.hash === '#exam') examResults();
}

function examResults() {
  const correct = exam.quiz.filter(question => equal(exam.answers[question.id], question.answers)).length;
  main.innerHTML = `<h1>Kết quả thi thử</h1><p>${exam.automatic ? 'Đã tự nộp khi hết giờ.' : 'Đã nộp bài.'}</p>
    ${exam.quiz.length ? `<h2>Trắc nghiệm · ${correct}/${exam.quiz.length} câu đúng</h2>` : ''}
    ${exam.quiz.map(question => `<details class="panel"><summary>Câu ${question.id} ·
      ${equal(exam.answers[question.id], question.answers) ? 'Đúng' : 'Xem đáp án'}</summary>
      <p class="stem">${escape(question.lines.join('\n'))}</p>
      <p>Bạn chọn · ${exam.answers[question.id]?.map(answerName).join(', ') || 'Bỏ qua'}</p>
      ${quizReview(question, exam.answers[question.id])}</details>`).join('')}
    ${exam.code.length ? '<h2>C++17</h2>' : ''}
    ${exam.busy ? '<p role="status">Đang chấm các bài C++17…</p>' : ''}
    ${exam.code.map(problem => {
      const result = exam.scores[problem.id];
      return `<section class="panel"><h3>${problem.title}</h3><p>${result?.error ??
        (result ? `Qua ${result.passed}/${result.total} test` : 'Chờ chấm')}</p>
        ${result?.detail ? `<pre>${escape(result.detail)}</pre>` : ''}</section>`;
    }).join('')}
    <div class="actions"><button id="new-exam">Tạo đề mới</button>
      ${!exam.busy && Object.values(exam.scores).some(score => score.error) ? '<button id="retry">Chấm lại bài gặp lỗi kết nối</button>' : ''}</div>`;
  main.querySelector('#new-exam').onclick = () => { exam = undefined; examSetup(); };
  const retry = main.querySelector('#retry');
  if (retry) retry.onclick = () => gradeExam(exam);
}

function home() {
  main.innerHTML = `<section class="hero"><div><h1>Ôn thi Toán<br>rời rạc 2</h1>
    <p>Luyện theo dạng bài trong giáo trình. Viết C++17, giải trắc nghiệm và làm đề có đồng hồ.</p>
    <div class="actions"><a class="button primary" href="#quiz">Luyện theo chủ đề</a>
      <a class="button secondary" href="#exam">Tạo đề thi thử</a></div></div>${graph}</section>
    <h2>Chủ đề ôn tập</h2><div class="grid">${titles.map((title, index) => {
      const number = index + 1;
      const quizCount = questions.filter(question => question.chapter === number).length;
      const codeCount = problems.filter(problem => problem.chapter === number).length;
      return `<article class="card"><h3>${title}</h3>
       <div class="actions"><a class="button" href="#quiz/chuong-${number}">${quizCount} câu</a>
       ${codeCount ? `<a class="button" href="#code/chuong-${number}">${codeCount} bài code</a>` : ''}</div></article>`;
    }).join('')}</div><section class="panel"><h2>Tài liệu đối chiếu</h2>
    <ul>${book.map(title => `<li>${title}</li>`).join('')}<li>TRR2_TN_LuyenTap · sáu bộ trắc nghiệm</li></ul></section>`;
}

function route() {
  clearInterval(timer);
  const [page, id, encodedType] = location.hash.slice(1).split('/');
  const filter = id?.startsWith('chuong-') ? id.slice(7) : '';
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === '#' + page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (page === 'quiz') {
    const question = questions.find(item => item.id === id);
    if (question) practiceQuiz(question);
    else {
      let type = '';
      try { type = decodeURIComponent(encodedType ?? ''); } catch { /* Invalid URL filter. */ }
      list('quiz', filter, type);
    }
  } else if (page === 'code') {
    const problem = problems.find(item => item.id === id);
    if (problem) {
      main.innerHTML = `<a href="#code/chuong-${problem.chapter}">← Danh sách bài</a>${codingForm(problem)}`;
      wireCode(problem);
    } else list('code', filter);
  } else if (page === 'exam') {
    if (exam) examView();
    else examSetup();
  } else home();
  if (renderId++) { main.focus(); window.scrollTo(0, 0); }
}

window.addEventListener('hashchange', () => { if (location.hash !== '#main') route(); });
route();
