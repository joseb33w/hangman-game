(() => {
  try {
    const words = [
      { word: 'JAVASCRIPT', hint: 'The language powering this game.' },
      { word: 'MOUNTAIN', hint: 'A very tall natural place to climb.' },
      { word: 'GALAXY', hint: 'A massive system of stars and planets.' },
      { word: 'PUZZLE', hint: 'A challenge made to test your brain.' },
      { word: 'ORANGE', hint: 'A citrus fruit and a bright color.' },
      { word: 'CASTLE', hint: 'A fortified home for kings and queens.' },
      { word: 'ROCKET', hint: 'A vehicle built to launch into space.' },
      { word: 'VICTORY', hint: 'What you earn when you win.' },
      { word: 'ISLAND', hint: 'Land surrounded by water.' },
      { word: 'PYTHON', hint: 'A snake and a programming language.' }
    ];

    const maxMisses = 6;
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const bodyParts = [
      'part-head',
      'part-body',
      'part-left-arm',
      'part-right-arm',
      'part-left-leg',
      'part-right-leg'
    ];

    const wordEl = document.getElementById('word');
    const hintEl = document.getElementById('hint');
    const statusEl = document.getElementById('status');
    const keyboardEl = document.getElementById('keyboard');
    const winsEl = document.getElementById('wins');
    const missesEl = document.getElementById('misses');
    const streakEl = document.getElementById('streak');
    const newRoundBtn = document.getElementById('newRoundBtn');
    const revealBtn = document.getElementById('revealBtn');

    let currentWord = '';
    let currentHint = '';
    let guessedLetters = new Set();
    let misses = 0;
    let wins = 0;
    let streak = 0;
    let roundActive = true;
    let lastWord = '';

    function chooseWord() {
      let choice = words[Math.floor(Math.random() * words.length)];
      if (words.length > 1) {
        while (choice.word === lastWord) {
          choice = words[Math.floor(Math.random() * words.length)];
        }
      }
      lastWord = choice.word;
      return choice;
    }

    function updateStats() {
      winsEl.textContent = wins;
      missesEl.textContent = misses;
      streakEl.textContent = streak;
    }

    function renderWord(reveal = false) {
      wordEl.innerHTML = '';
      currentWord.split('').forEach((letter) => {
        const slot = document.createElement('span');
        slot.className = 'letter-slot';
        slot.textContent = reveal || guessedLetters.has(letter) ? letter : '';
        wordEl.appendChild(slot);
      });
    }

    function renderKeyboard() {
      keyboardEl.innerHTML = '';
      alphabet.forEach((letter) => {
        const key = document.createElement('button');
        key.className = 'key';
        key.type = 'button';
        key.textContent = letter;
        key.setAttribute('aria-label', `Guess ${letter}`);
        key.addEventListener('click', () => handleGuess(letter, key));
        keyboardEl.appendChild(key);
      });
    }

    function setKeyboardState(disabled) {
      document.querySelectorAll('.key').forEach((key) => {
        key.disabled = disabled || guessedLetters.has(key.textContent);
      });
    }

    function updateHangman() {
      bodyParts.forEach((id, index) => {
        const part = document.getElementById(id);
        if (part) {
          part.classList.toggle('visible', index < misses);
        }
      });
    }

    function setStatus(message, type = '') {
      statusEl.textContent = message;
      statusEl.classList.remove('win', 'lose');
      if (type) statusEl.classList.add(type);
    }

    function hasWon() {
      return currentWord.split('').every((letter) => guessedLetters.has(letter));
    }

    function endRound(won) {
      roundActive = false;
      setKeyboardState(true);

      if (won) {
        wins += 1;
        streak += 1;
        setStatus('You saved the day! 🎉', 'win');
      } else {
        streak = 0;
        renderWord(true);
        setStatus(`Round over! The word was ${currentWord}.`, 'lose');
      }

      updateStats();
    }

    function handleGuess(letter, key) {
      try {
        if (!roundActive || guessedLetters.has(letter)) return;

        guessedLetters.add(letter);
        key.disabled = true;

        if (currentWord.includes(letter)) {
          key.classList.add('correct');
          renderWord();
          setStatus('Nice guess! Keep going.');

          if (hasWon()) {
            endRound(true);
          }
        } else {
          key.classList.add('wrong');
          misses += 1;
          updateHangman();
          updateStats();
          setStatus(misses < maxMisses ? 'Nope — try another letter.' : 'One miss too many!', misses < maxMisses ? '' : 'lose');

          if (misses >= maxMisses) {
            endRound(false);
          }
        }
      } catch (error) {
        console.error('Guess error:', error.message, error.stack);
        setStatus('Something went wrong with that guess. Try a new word.', 'lose');
      }
    }

    function newRound() {
      try {
        const next = chooseWord();
        currentWord = next.word;
        currentHint = next.hint;
        guessedLetters = new Set();
        misses = 0;
        roundActive = true;

        hintEl.textContent = `Hint: ${currentHint}`;
        setStatus('Pick a letter to start guessing.');
        renderWord();
        renderKeyboard();
        updateHangman();
        updateStats();
      } catch (error) {
        console.error('New round error:', error.message, error.stack);
        setStatus('Could not start a new word. Refresh and try again.', 'lose');
      }
    }

    function revealWord() {
      try {
        if (!roundActive) return;
        misses = maxMisses;
        updateHangman();
        endRound(false);
      } catch (error) {
        console.error('Reveal error:', error.message, error.stack);
      }
    }

    newRoundBtn.addEventListener('click', newRound);
    revealBtn.addEventListener('click', revealWord);

    newRound();
  } catch (error) {
    console.error('Init error:', error.message, error.stack);
    document.body.innerHTML = '<main style="min-height:100vh;display:grid;place-items:center;background:#111827;color:white;font-family:sans-serif;padding:24px;"><section class="error-banner"><h1>Game failed to load</h1><p>Please refresh the preview and try again.</p></section></main>';
  }
})();
