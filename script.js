// 1. HTML 요소들을 변수로 가져오기
const wordInput = document.getElementById('word-input');
const definitionInput = document.getElementById('definition-input');
const addBtn = document.getElementById('add-btn');
const cardContainer = document.getElementById('flashcard-container');
const incorrectListUl = document.getElementById('incorrect-list');
const resetBtn = document.getElementById('reset-btn'); // 💡 새로 추가된 리셋 버튼

// 2. 데이터 초기화
let flashcards = JSON.parse(localStorage.getItem('flashcards')) || [];


// 3. 카드 추가 기능 (이전과 동일)
addBtn.addEventListener('click', () => {
    const word = wordInput.value.trim();
    const definition = definitionInput.value.trim();

    if (word && definition) {
        const newCard = {
            word: word,
            definition: definition,
            isIncorrect: false // 초기에는 오답이 아님
        };

        flashcards.push(newCard);
        localStorage.setItem('flashcards', JSON.stringify(flashcards));
        
        renderCards();
        
        wordInput.value = '';
        definitionInput.value = '';
    } else {
        alert("단어와 정의를 모두 입력해주세요!");
    }
});


// 4. 복습 결과 처리 함수 (정/오답 기록) - 이전과 동일
window.handleReview = function(index, isCorrect) {
    const card = flashcards[index];
    card.isIncorrect = !isCorrect;

    localStorage.setItem('flashcards', JSON.stringify(flashcards));
    renderReviewList(); 

    const cardElement = cardContainer.querySelector(`.flashcard[data-index="${index}"]`);
    if (cardElement) {
        cardElement.classList.remove('flipped');
    }
}


// 5. 오답 목록에서 '복습 완료' 버튼 처리 함수 - 이전과 동일
window.markAsCorrect = function(wordToFind) {
    const index = flashcards.findIndex(card => card.word === wordToFind);
    if (index !== -1) {
        flashcards[index].isIncorrect = false; 
        localStorage.setItem('flashcards', JSON.stringify(flashcards));
        renderReviewList();
    }
}


// 6. 카드 삭제 기능 (재통합)
window.deleteCard = function(index) {
    if (confirm("이 카드를 삭제하시겠습니까?")) {
        flashcards.splice(index, 1); 
        localStorage.setItem('flashcards', JSON.stringify(flashcards));
        renderCards(); // 카드가 삭제되면 화면을 갱신합니다.
    }
}


// 7. 💡 모든 데이터 리셋 기능 (새로 추가)
resetBtn.addEventListener('click', () => {
    if (confirm("경고: 모든 카드 데이터가 영구적으로 삭제됩니다. 계속하시겠습니까?")) {
        // 1. Local Storage에서 데이터 삭제
        localStorage.removeItem('flashcards');

        // 2. 현재 메모리 데이터 초기화
        flashcards = [];

        // 3. 화면 갱신
        renderCards();
        
        alert("모든 플래시카드가 초기화되었습니다.");
    }
});


// 8. 오답 목록을 화면에 표시하는 함수 - 이전과 동일
function renderReviewList() {
    const incorrectCards = flashcards.filter(card => card.isIncorrect);
    incorrectListUl.innerHTML = ''; 

    if (incorrectCards.length === 0) {
        incorrectListUl.innerHTML = '<li>복습할 오답 카드가 없습니다.</li>';
        return;
    }

    incorrectCards.forEach(card => {
        const listItem = document.createElement('li');
        listItem.innerHTML = `
            <strong>${card.word}</strong>: ${card.definition} 
            <button onclick="markAsCorrect('${card.word}')" style="margin-left: 15px; background-color: #f8d7da; border: 1px solid #f5c6cb; border-radius: 5px;">복습 완료</button>
        `;
        incorrectListUl.appendChild(listItem);
    });
}


// 9. 카드들을 화면에 표시하는 메인 함수 (삭제 버튼 포함)
function renderCards() {
    cardContainer.innerHTML = '';
    renderReviewList(); 

    if (flashcards.length === 0) {
        cardContainer.innerHTML = '<p>새로운 카드를 추가해보세요!</p>';
        return;
    }

    flashcards.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.className = 'flashcard';
        cardElement.dataset.index = index; 

        cardElement.innerHTML = `
            <div class="card-inner">
                <div class="card-face card-front">
                    <p>${card.word}</p>
                    
                    <button class="delete-btn" onclick="deleteCard(${index})">&times;</button> 

                </div>
                <div class="card-face card-back">
                    <p>${card.definition}</p>
                    
                    <div class="review-buttons">
                        <button class="correct-btn" onclick="handleReview(${index}, true)">✅ 정답</button>
                        <button class="incorrect-btn" onclick="handleReview(${index}, false)">❌ 오답</button>
                    </div>
                </div>
            </div>
        `;

        // 카드 클릭 시 뒤집기 기능
        cardElement.addEventListener('click', (event) => {
            if (event.target.tagName !== 'BUTTON') {
                cardElement.classList.toggle('flipped');
            }
        });

        cardContainer.appendChild(cardElement);
    });
}

// 페이지 로드 시 초기 실행
renderCards();