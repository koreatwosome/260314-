// 단어 학습 플래시 카드 앱
class FlashCardApp {
    constructor() {
        this.words = [];
        this.currentWords = [];
        this.currentIndex = 0;
        this.score = 0;
        this.isFlipped = false;
        this.quizMode = false;
        this.startTime = null;
        
        this.initializeElements();
        this.bindEvents();
        this.loadWords();
    }

    initializeElements() {
        // DOM 요소 초기화
        this.studyBtn = document.getElementById('studyBtn');
        this.scoresBtn = document.getElementById('scoresBtn');
        this.manageBtn = document.getElementById('manageBtn');
        
        this.studySection = document.getElementById('studySection');
        this.scoresSection = document.getElementById('scoresSection');
        this.manageSection = document.getElementById('manageSection');
        this.resultSection = document.getElementById('resultSection');
        
        this.flashcard = document.querySelector('.flashcard');
        this.wordText = document.getElementById('wordText');
        this.meaningText = document.getElementById('meaningText');
        this.progressBar = document.getElementById('progressBar');
        this.progressText = document.getElementById('progressText');
        
        this.quizSection = document.getElementById('quizSection');
        this.quizOptions = document.querySelectorAll('.quiz-option');
        this.nextBtn = document.getElementById('nextBtn');
        
        this.wordsData = document.getElementById('wordsData');
        this.saveWordsBtn = document.getElementById('saveWordsBtn');
        this.scoresList = document.getElementById('scoresList');
        
        this.finalScore = document.getElementById('finalScore');
        this.resultMessage = document.getElementById('resultMessage');
        this.resultIcon = document.getElementById('resultIcon');
        this.restartBtn = document.getElementById('restartBtn');
    }

    bindEvents() {
        // 네비게이션 이벤트
        this.studyBtn.addEventListener('click', () => this.startStudy());
        this.scoresBtn.addEventListener('click', () => this.showSection('scores'));
        this.manageBtn.addEventListener('click', () => this.showSection('manage'));
        
        // 플래시 카드 이벤트
        this.flashcard.addEventListener('click', () => this.flipCard());
        
        // 퀴즈 이벤트
        this.quizOptions.forEach((option, index) => {
            option.addEventListener('click', () => this.selectAnswer(index));
        });
        
        // 다음 버튼
        this.nextBtn.addEventListener('click', () => this.nextQuestion());
        
        // 단어 관리 이벤트
        this.saveWordsBtn.addEventListener('click', () => this.saveWords());
        
        // 다시 시작 버튼
        this.restartBtn.addEventListener('click', () => this.restart());
    }

    async loadWords() {
        try {
            const response = await fetch('tables/words');
            const data = await response.json();
            this.words = data.data;
            
            if (this.words.length === 0) {
                // 기본 단어 추가
                await this.addDefaultWords();
            }
        } catch (error) {
            console.error('단어 로드 실패:', error);
            this.words = [];
        }
    }

    async addDefaultWords() {
        const defaultWords = [
            { word: 'abandon', meaning: '버리다, 포기하다' },
            { word: 'ability', meaning: '능력, 재능' },
            { word: 'absorb', meaning: '흡수하다, 받아들이다' },
            { word: 'accept', meaning: '받아들이다, 동의하다' },
            { word: 'access', meaning: '접근, 접속' },
            { word: 'accurate', meaning: '정확한, 정밀한' },
            { word: 'achieve', meaning: '달성하다, 성취하다' },
            { word: 'acquire', meaning: '획득하다, 습득하다' },
            { word: 'adapt', meaning: '적응하다, 조정하다' },
            { word: 'adequate', meaning: '충분한, 적절한' },
            { word: 'adjust', meaning: '조정하다, 적응하다' },
            { word: 'advance', meaning: '전진, 발전' },
            { word: 'advantage', meaning: '이점, 장점' },
            { word: 'advise', meaning: '조언하다, 충고하다' },
            { word: 'affect', meaning: '영향을 미치다' }
        ];

        for (const word of defaultWords) {
            await fetch('tables/words', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(word)
            });
        }
        
        this.words = defaultWords;
    }

    startStudy() {
        if (this.words.length < 4) {
            alert('최소 4개 이상의 단어가 필요합니다.');
            return;
        }

        this.currentWords = this.shuffleArray([...this.words]).slice(0, 10);
        this.currentIndex = 0;
        this.score = 0;
        this.startTime = Date.now();
        this.quizMode = false;
        this.showSection('study');
        this.updateProgress();
        this.showCurrentWord();
    }

    showCurrentWord() {
        if (this.currentIndex >= this.currentWords.length) {
            this.showResult();
            return;
        }

        const currentWord = this.currentWords[this.currentIndex];
        this.wordText.textContent = currentWord.word;
        this.meaningText.textContent = currentWord.meaning;
        this.flashcard.classList.remove('flipped');
        this.isFlipped = false;
        this.quizMode = false;
        this.quizSection.style.display = 'none';
        this.nextBtn.disabled = true;
        this.nextBtn.innerHTML = '다음 단어 <i class="fas fa-arrow-right ml-2"></i>';
    }

    flipCard() {
        if (this.quizMode) return;
        
        this.flashcard.classList.toggle('flipped');
        this.isFlipped = !this.isFlipped;
        
        if (this.isFlipped) {
            setTimeout(() => {
                this.showQuiz();
            }, 600);
        }
    }

    showQuiz() {
        this.quizMode = true;
        const currentWord = this.currentWords[this.currentIndex];
        
        // 정답 포함 4지선다 만들기
        const options = this.createQuizOptions(currentWord);
        
        this.quizOptions.forEach((option, index) => {
            option.className = 'quiz-option bg-gray-100 hover:bg-gray-200 p-4 rounded-lg text-left border-2 border-transparent';
            option.querySelector('div').textContent = options[index].meaning;
            option.dataset.correct = options[index].word === currentWord.word;
        });
        
        this.quizSection.style.display = 'grid';
    }

    createQuizOptions(currentWord) {
        const options = [currentWord];
        const availableWords = this.words.filter(w => w.word !== currentWord.word);
        const shuffled = this.shuffleArray(availableWords);
        
        for (let i = 0; i < 3; i++) {
            options.push(shuffled[i]);
        }
        
        return this.shuffleArray(options);
    }

    selectAnswer(index) {
        if (!this.quizMode) return;
        
        const selectedOption = this.quizOptions[index];
        const isCorrect = selectedOption.dataset.correct === 'true';
        
        // 선택지 스타일 적용
        this.quizOptions.forEach(option => {
            option.classList.remove('correct', 'incorrect');
            if (option.dataset.correct === 'true') {
                option.classList.add('correct');
            } else if (option === selectedOption && !isCorrect) {
                option.classList.add('incorrect');
            }
        });
        
        if (isCorrect) {
            this.score++;
        }
        
        this.nextBtn.disabled = false;
    }

    nextQuestion() {
        this.currentIndex++;
        this.updateProgress();
        this.showCurrentWord();
    }

    updateProgress() {
        const progress = ((this.currentIndex) / this.currentWords.length) * 100;
        this.progressBar.style.width = `${progress}%`;
        this.progressText.textContent = `${this.currentIndex + 1}/${this.currentWords.length}`;
    }

    async showResult() {
        const studyTime = Math.floor((Date.now() - this.startTime) / 1000);
        
        // 점수 저장
        try {
            await fetch('tables/scores', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    study_date: new Date().toISOString(),
                    total_questions: this.currentWords.length,
                    correct_answers: this.score,
                    score: Math.round((this.score / this.currentWords.length) * 100),
                    study_time: studyTime
                })
            });
        } catch (error) {
            console.error('점수 저장 실패:', error);
        }
        
        this.finalScore.textContent = this.score;
        
        let message = '';
        let icon = '';
        
        if (this.score >= 9) {
            message = '훌륭합니다! 모든 단어를 거의 완벽하게 암기하셨어요!';
            icon = 'fas fa-trophy text-yellow-500';
        } else if (this.score >= 7) {
            message = '잘 하셨습니다! 조금만 더 노력하면 완벽해질 거예요!';
            icon = 'fas fa-medal text-gray-400';
        } else if (this.score >= 5) {
            message = '괜찮습니다. 더 많은 연습이 필요해요!';
            icon = 'fas fa-star text-yellow-600';
        } else {
            message = '더 열심히 공부해봐요! 포기하지 마세요!';
            icon = 'fas fa-heart text-red-500';
        }
        
        this.resultMessage.textContent = message;
        this.resultIcon.className = icon;
        
        this.studySection.classList.add('hidden');
        this.resultSection.classList.remove('hidden');
    }

    restart() {
        this.resultSection.classList.add('hidden');
        this.startStudy();
    }

    showSection(section) {
        // 모든 섹션 숨기기
        this.studySection.classList.add('hidden');
        this.scoresSection.classList.add('hidden');
        this.manageSection.classList.add('hidden');
        this.resultSection.classList.add('hidden');
        
        // 버튼 스타일 초기화
        this.studyBtn.className = 'px-6 py-2 rounded-lg font-medium transition-colors bg-gray-200 text-gray-700 hover:bg-gray-300';
        this.scoresBtn.className = 'px-6 py-2 rounded-lg font-medium transition-colors bg-gray-200 text-gray-700 hover:bg-gray-300';
        this.manageBtn.className = 'px-6 py-2 rounded-lg font-medium transition-colors bg-gray-200 text-gray-700 hover:bg-gray-300';
        
        // 선택된 섹션 표시 및 버튼 활성화
        switch (section) {
            case 'study':
                this.studySection.classList.remove('hidden');
                this.studyBtn.className = 'px-6 py-2 rounded-lg font-medium transition-colors bg-indigo-600 text-white';
                if (this.currentWords.length === 0) {
                    this.startStudy();
                }
                break;
            case 'scores':
                this.scoresSection.classList.remove('hidden');
                this.scoresBtn.className = 'px-6 py-2 rounded-lg font-medium transition-colors bg-indigo-600 text-white';
                this.loadScores();
                break;
            case 'manage':
                this.manageSection.classList.remove('hidden');
                this.manageBtn.className = 'px-6 py-2 rounded-lg font-medium transition-colors bg-indigo-600 text-white';
                this.loadWordsData();
                break;
        }
    }

    async loadScores() {
        try {
            const response = await fetch('tables/scores?sort=study_date&limit=20');
            const data = await response.json();
            const scores = data.data;
            
            if (scores.length === 0) {
                this.scoresList.innerHTML = '<p class="text-gray-500 text-center">기록된 점수가 없습니다.</p>';
                return;
            }
            
            let html = '';
            scores.reverse().forEach(score => {
                const date = new Date(score.study_date).toLocaleDateString('ko-KR');
                const time = Math.floor(score.study_time / 60);
                
                html += `
                    <div class="bg-gray-50 p-4 rounded-lg flex justify-between items-center">
                        <div>
                            <div class="font-medium">${date}</div>
                            <div class="text-sm text-gray-600">${score.correct_answers}/${score.total_questions} 정답, ${time}분</div>
                        </div>
                        <div class="text-2xl font-bold ${score.score >= 80 ? 'text-green-600' : score.score >= 60 ? 'text-yellow-600' : 'text-red-600'}">
                            ${score.score}%
                        </div>
                    </div>
                `;
            });
            
            this.scoresList.innerHTML = html;
        } catch (error) {
            console.error('점수 로드 실패:', error);
            this.scoresList.innerHTML = '<p class="text-red-500 text-center">점수를 불러오는데 실패했습니다.</p>';
        }
    }

    loadWordsData() {
        const wordsText = this.words.map(w => `${w.word},${w.meaning}`).join('\n');
        this.wordsData.value = wordsText;
    }

    async saveWords() {
        const lines = this.wordsData.value.trim().split('\n');
        const newWords = [];
        
        for (const line of lines) {
            const [word, meaning] = line.split(',');
            if (word && meaning) {
                newWords.push({ word: word.trim(), meaning: meaning.trim() });
            }
        }
        
        if (newWords.length === 0) {
            alert('단어를 올바른 형식으로 입력해주세요.');
            return;
        }
        
        try {
            // 기존 단어 삭제
            const response = await fetch('tables/words');
            const data = await response.json();
            
            for (const word of data.data) {
                await fetch(`tables/words/${word.id}`, { method: 'DELETE' });
            }
            
            // 새 단어 추가
            for (const word of newWords) {
                await fetch('tables/words', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(word)
                });
            }
            
            this.words = newWords;
            alert('단어가 저장되었습니다.');
        } catch (error) {
            console.error('단어 저장 실패:', error);
            alert('단어 저장에 실패했습니다.');
        }
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}

// 앱 초기화
document.addEventListener('DOMContentLoaded', () => {
    new FlashCardApp();
});