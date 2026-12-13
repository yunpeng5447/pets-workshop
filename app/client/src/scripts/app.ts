import { words, type WordEntry } from '../data/words';

interface ProgressState {
  learned: string[];
  wrong: string[];
  correctCounts: Record<string, number>;
  attempts: number;
  today: string;
  todayNew: string[];
}

type PracticeMode = 'listen' | 'meaning' | 'spelling';

const storageKey = 'wordsteps-progress-v1';
const todayKey = new Date().toLocaleDateString('en-CA');
const defaultState: ProgressState = {
  learned: [],
  wrong: [],
  correctCounts: {},
  attempts: 0,
  today: todayKey,
  todayNew: [],
};

const app = document.querySelector<HTMLElement>('[data-app]');
if (app) {
  let state = loadState();
  let activeWordIndex = 0;
  let activeMode: PracticeMode = 'listen';
  let exerciseIndex = 0;
  let reviewOnly = false;
  let reviewQueue: string[] = [];
  let meaningRevealed = false;
  let selectedChoiceId: string | null = null;
  let answerState: { correct: boolean; message: string } | null = null;
  let toastTimer: number | undefined;

  function loadState(): ProgressState {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return { ...defaultState };
      const parsed = JSON.parse(saved) as Partial<ProgressState>;
      return {
        ...defaultState,
        ...parsed,
        learned: Array.isArray(parsed.learned) ? parsed.learned.filter(isKnownWord) : [],
        wrong: Array.isArray(parsed.wrong) ? parsed.wrong.filter(isKnownWord) : [],
        correctCounts: parsed.correctCounts && typeof parsed.correctCounts === 'object' ? parsed.correctCounts : {},
        attempts: typeof parsed.attempts === 'number' && parsed.attempts >= 0 ? parsed.attempts : 0,
        today: todayKey,
        todayNew: parsed.today === todayKey && Array.isArray(parsed.todayNew) ? parsed.todayNew.filter(isKnownWord) : [],
      };
    } catch (error) {
      console.error('Unable to read saved vocabulary progress.', error);
      return { ...defaultState };
    }
  }

  function isKnownWord(id: string): boolean {
    return words.some((word) => word.id === id);
  }

  function saveState(): void {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (error) {
      console.error('Unable to save vocabulary progress.', error);
      showToast('进度暂时无法保存，请检查浏览器存储设置。');
    }
  }

  function currentWord(): WordEntry {
    return words[activeWordIndex] ?? words[0]!;
  }

  function setText(selector: string, value: string): void {
    app?.querySelectorAll<HTMLElement>(selector).forEach((element) => {
      element.textContent = value;
    });
  }

  function showToast(message: string): void {
    const toast = app?.querySelector<HTMLElement>('[data-toast]');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2500);
  }

  function updateDashboard(): void {
    const mastered = words.filter((word) => (state.correctCounts[word.id] ?? 0) >= 3).length;
    const percent = Math.round((state.learned.length / words.length) * 100);
    setText('[data-today-new]', String(state.todayNew.length));
    setText('[data-review-count]', String(state.wrong.length));
    setText('[data-learned-count]', String(state.learned.length));
    setText('[data-mastered-count]', String(mastered));
    setText('[data-attempt-count]', String(state.attempts));
    setText('[data-progress-percent]', String(percent));
    setText('[data-not-learned-count]', String(words.length - state.learned.length));
    app?.querySelectorAll<HTMLElement>('[data-home-progress], [data-progress-bar]').forEach((bar) => {
      bar.style.width = `${percent}%`;
    });
    const dateLabel = app?.querySelector<HTMLElement>('[data-today-label]');
    if (dateLabel) {
      dateLabel.textContent = new Date().toLocaleDateString('zh-CN', {
        month: 'long',
        day: 'numeric',
        weekday: 'long',
      });
    }
    renderReviewList();
    renderWordProgress();
  }

  function switchView(view: string): void {
    app?.querySelectorAll<HTMLElement>('[data-view]').forEach((section) => {
      const isActive = section.dataset.view === view;
      section.hidden = !isActive;
      section.classList.toggle('is-active', isActive);
    });
    document.querySelectorAll<HTMLAnchorElement>('[data-view-link]').forEach((button) => {
      const isActive = button.dataset.viewLink === view;
      button.classList.toggle('is-current', isActive);
      if (isActive) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    const nextUrl = view === 'home' ? '/' : `/?view=${view}`;
    window.history.replaceState(null, '', nextUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderWord(): void {
    const word = currentWord();
    setText('[data-word-position]', String(activeWordIndex + 1));
    setText('[data-word-title]', word.word);
    setText('[data-word-part]', word.partOfSpeech);
    setText('[data-word-part-inline]', word.partOfSpeech);
    setText('[data-word-meaning]', word.meaning);
    setText('[data-word-example]', word.example);
    setText('[data-us-ipa]', word.usIpa);
    setText('[data-uk-ipa]', word.ukIpa);
    const audioStatus = app?.querySelector<HTMLElement>('[data-audio-status]');
    if (audioStatus) audioStatus.textContent = '';
    const syllables = app?.querySelector<HTMLElement>('[data-syllables]');
    if (syllables) {
      syllables.innerHTML = word.syllables
        .map((syllable, index) => `<span class="syllable${index === word.stressedSyllable ? ' is-stressed' : ''}">${syllable}</span>`)
        .join('');
    }
  }

  function renderReviewList(): void {
    const list = app?.querySelector<HTMLElement>('[data-review-list]');
    if (!list) return;
    const wrongWords = words.filter((word) => state.wrong.includes(word.id));
    if (!wrongWords.length) {
      list.innerHTML = '<div class="empty-state"><strong>暂时没有待复习的错词</strong>完成练习后，答错的单词会自动出现在这里。</div>';
      return;
    }
    list.innerHTML = wrongWords
      .map((word) => `<div class="review-row"><div><strong class="review-word">${word.word}</strong><span class="review-meaning">${word.meaning}</span></div><span class="review-ipa">${word.usIpa}</span></div>`)
      .join('');
  }

  function renderWordProgress(): void {
    const list = app?.querySelector<HTMLElement>('[data-word-progress-list]');
    if (!list) return;
    list.innerHTML = words
      .map((word) => {
        const learned = state.learned.includes(word.id);
        const mastered = (state.correctCounts[word.id] ?? 0) >= 3;
        const status = mastered ? '已掌握' : learned ? '已学习' : '未学习';
        return `<div class="word-progress-row"><strong>${word.word}</strong><span class="${learned ? 'status-learned' : ''}">${status}</span></div>`;
      })
      .join('');
  }

  function setMode(mode: PracticeMode): void {
    activeMode = mode;
    exerciseIndex = 0;
    answerState = null;
    meaningRevealed = false;
    selectedChoiceId = null;
    reviewOnly = false;
    app?.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) => {
      const selected = button.dataset.mode === mode;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-selected', String(selected));
    });
    renderExercise();
  }

  function exercisePool(): WordEntry[] {
    return reviewOnly ? words.filter((word) => reviewQueue.includes(word.id)) : words;
  }

  function exerciseWord(): WordEntry | undefined {
    const pool = exercisePool();
    return pool.length ? pool[exerciseIndex % pool.length] : undefined;
  }

  function renderExercise(): void {
    const area = app?.querySelector<HTMLElement>('[data-exercise-area]');
    if (!area) return;
    const word = exerciseWord();
    if (!word) {
      area.innerHTML = '<div class="empty-state"><strong>复习完成，做得很好！</strong>目前没有待复习的错词，可以回到首页开始学习新词。</div>';
      return;
    }

    const feedback = answerState
      ? `<p class="exercise-feedback${answerState.correct ? '' : ' is-error'}" role="status">${answerState.message}</p><div class="exercise-controls"><button class="button button-primary" type="button" data-action="next-question">下一题 →</button></div>`
      : '';
    let prompt = '';
    if (activeMode === 'listen') {
      const choices = createChoices(word);
      prompt = `<p class="exercise-eyebrow">LISTEN &amp; CHOOSE</p><p class="exercise-question">听一听，选出你听到的单词</p><div class="exercise-controls"><button class="audio-button" type="button" data-action="play-exercise-audio"><span class="audio-icon" aria-hidden="true">▶</span><span><b>播放标准读音</b><small>音频按需加载</small></span></button></div><div class="exercise-options">${choices.map((choice) => {
        const selected = answerState && choice.id === word.id ? ' is-correct' : answerState && choice.id === selectedChoiceId ? ' is-wrong' : '';
        const disabled = answerState ? ' disabled' : '';
        return `<button class="option-button${selected}" type="button" data-option-id="${choice.id}"${disabled}>${choice.word}</button>`;
      }).join('')}</div>${feedback}`;
    } else if (activeMode === 'meaning') {
      prompt = `<p class="exercise-eyebrow">RECALL THE MEANING</p><p class="exercise-question">看到 <strong>${word.word}</strong>，试着回忆它的意思</p>${
        answerState ? feedback : `<div class="exercise-controls"><button class="button button-primary" type="button" data-action="show-answer">显示释义</button></div>`
      }<div data-meaning-answer>${meaningRevealed && !answerState ? `<p class="exercise-feedback">释义：${word.meaning}</p><div class="exercise-controls"><button class="button button-primary" type="button" data-action="remembered">我记得</button><button class="button button-quiet" type="button" data-action="forgot">需要复习</button></div>` : ''}</div>`;
    } else {
      const blank = word.word.replace(/[a-z]/gi, '_');
      prompt = `<p class="exercise-eyebrow">SPELLING PRACTICE</p><p class="exercise-question">${word.meaning} <span class="part-tag">${word.partOfSpeech}</span></p><p class="example-row"><span class="detail-label">例句</span><span>${word.example}</span></p>${
        answerState
          ? feedback
          : `<form class="exercise-controls" data-spelling-form><input class="exercise-answer" name="answer" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="单词拼写" placeholder="拼写提示：${blank}" /><button class="button button-primary" type="submit">检查拼写</button></form>`
      }`;
    }
    area.innerHTML = prompt;
    if (activeMode === 'meaning' && answerState) {
      const answer = area.querySelector<HTMLElement>('[data-meaning-answer]');
      if (answer) {
        answer.innerHTML = `<p class="exercise-feedback${answerState.correct ? '' : ' is-error'}">释义：${word.meaning}</p>`;
      }
    }
  }

  function createChoices(correct: WordEntry): WordEntry[] {
    const others = words.filter((word) => word.id !== correct.id);
    const offset = words.indexOf(correct);
    const picks = [correct, ...Array.from({ length: 3 }, (_, index) => others[(offset + index * 2) % others.length]!)];
    return picks.sort((left, right) => left.id.localeCompare(right.id));
  }

  function recordAnswer(correct: boolean): void {
    const word = exerciseWord();
    if (!word || answerState) return;
    state.attempts += 1;
    if (correct) {
      state.correctCounts[word.id] = (state.correctCounts[word.id] ?? 0) + 1;
      state.wrong = state.wrong.filter((id) => id !== word.id);
      if (!state.learned.includes(word.id)) {
        state.learned.push(word.id);
        if (!state.todayNew.includes(word.id)) state.todayNew.push(word.id);
      }
      answerState = { correct: true, message: '答对了！这个词已经加入你的学习进度。' };
    } else {
      if (!state.wrong.includes(word.id)) state.wrong.push(word.id);
      answerState = { correct: false, message: `再记一下：${word.word} — ${word.meaning}` };
    }
    saveState();
    updateDashboard();
    renderExercise();
  }

  async function playAudio(word: WordEntry, statusElement: HTMLElement | null): Promise<void> {
    if (!statusElement) return;
    statusElement.textContent = '正在加载 Free Dictionary API 标准音频…';
    statusElement.classList.remove('is-error');
    try {
      const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.word)}`);
      if (!response.ok) throw new Error(`词典服务返回 ${response.status}`);
      const entries: unknown = await response.json();
      if (!Array.isArray(entries)) throw new Error('词典服务未返回有效音频信息');
      const phonetics = entries.flatMap((entry: { phonetics?: unknown }) =>
        Array.isArray(entry.phonetics) ? entry.phonetics : [],
      ) as Array<{ audio?: unknown }>;
      const playable = phonetics
        .map((phonetic) => (typeof phonetic.audio === 'string' ? phonetic.audio.trim() : ''))
        .filter((audio) => audio.length > 0);
      if (!playable.length) throw new Error('该示例词暂时没有可用的标准音频');
      const accentPattern = /(?:\/|-)us(?:[./-]|$)/i;
      const audioUrl = playable.find((audio) => accentPattern.test(audio)) ?? playable[0]!;
      const audio = new Audio(audioUrl);
      audio.addEventListener('error', () => {
        statusElement.textContent = '音频播放失败，请检查网络后重试。音节拆分仅作辅助，请以标准音频为准。';
        statusElement.classList.add('is-error');
      }, { once: true });
      await audio.play();
      statusElement.textContent = '正在播放标准音频。';
    } catch (error) {
      console.error(`Unable to play the standard pronunciation for "${word.word}".`, error);
      statusElement.textContent = `标准音频暂不可用（${error instanceof Error ? error.message : '未知错误'}），请稍后重试。`;
      statusElement.classList.add('is-error');
    }
  }

  function startReview(): void {
    if (!state.wrong.length) {
      showToast('目前没有待复习的错词，先完成一组练习吧。');
      return;
    }
    reviewOnly = true;
    reviewQueue = [...state.wrong];
    activeMode = 'meaning';
    exerciseIndex = 0;
    answerState = null;
    meaningRevealed = false;
    selectedChoiceId = null;
    app?.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) => {
      const selected = button.dataset.mode === activeMode;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-selected', String(selected));
    });
    renderExercise();
    switchView('study');
  }

  app.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const modeButton = target.closest<HTMLButtonElement>('[data-mode]');
    if (modeButton?.dataset.mode) {
      setMode(modeButton.dataset.mode as PracticeMode);
      return;
    }
    const option = target.closest<HTMLButtonElement>('[data-option-id]');
    if (option) {
      selectedChoiceId = option.dataset.optionId ?? null;
      recordAnswer(option.dataset.optionId === exerciseWord()?.id);
      return;
    }
    const action = target.closest<HTMLButtonElement>('[data-action]')?.dataset.action;
    switch (action) {
      case 'begin-learning':
        switchView('study');
        break;
      case 'previous-word':
        activeWordIndex = (activeWordIndex - 1 + words.length) % words.length;
        renderWord();
        break;
      case 'next-word':
        activeWordIndex = (activeWordIndex + 1) % words.length;
        renderWord();
        break;
      case 'mark-learned': {
        const word = currentWord();
        if (!state.learned.includes(word.id)) {
          state.learned.push(word.id);
          state.todayNew.push(word.id);
          saveState();
          updateDashboard();
          showToast(`${word.word} 已加入已学单词。`);
        } else {
          showToast(`${word.word} 已经在你的学习进度里。`);
        }
        activeWordIndex = (activeWordIndex + 1) % words.length;
        renderWord();
        break;
      }
      case 'play-audio':
      case 'play-exercise-audio':
        void playAudio(currentWordForAction(action), app.querySelector<HTMLElement>('[data-audio-status]'));
        break;
      case 'show-answer':
        meaningRevealed = true;
        renderExercise();
        break;
      case 'remembered':
        recordAnswer(true);
        break;
      case 'forgot':
        recordAnswer(false);
        break;
      case 'next-question':
        if (reviewOnly) {
          const currentId = exerciseWord()?.id;
          if (currentId) {
            reviewQueue = answerState?.correct
              ? reviewQueue.filter((id) => id !== currentId)
              : [...reviewQueue.filter((id) => id !== currentId), currentId];
          }
          exerciseIndex = 0;
        } else {
          exerciseIndex += 1;
        }
        answerState = null;
        meaningRevealed = false;
        selectedChoiceId = null;
        renderExercise();
        break;
      case 'start-review':
        startReview();
        break;
    }
  });

  function currentWordForAction(action: string): WordEntry {
    return action === 'play-exercise-audio' ? exerciseWord() ?? currentWord() : currentWord();
  }

  app.addEventListener('submit', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLFormElement) || !target.matches('[data-spelling-form]')) return;
    event.preventDefault();
    const input = target.elements.namedItem('answer');
    if (!(input instanceof HTMLInputElement)) return;
    const word = exerciseWord();
    if (word) recordAnswer(input.value.trim().toLocaleLowerCase() === word.word.toLocaleLowerCase());
  });

  document.querySelectorAll<HTMLAnchorElement>('[data-view-link]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (window.location.pathname === '/' && link.dataset.viewLink) {
        event.preventDefault();
        switchView(link.dataset.viewLink);
      }
    });
  });

  renderWord();
  setMode('listen');
  updateDashboard();
  const requestedView = new URLSearchParams(window.location.search).get('view');
  switchView(['home', 'study', 'review', 'progress'].includes(requestedView ?? '') ? requestedView! : 'home');
}
