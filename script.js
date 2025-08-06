// 게임 상태 관리
const gameState = {
    money: 0,
    items: {
        seed: false,      // 씨앗
        soil: false,      // 흙
        pesticide: 0,     // 살충제 (사용 횟수)
        pot: false,       // 화분
        wateringCan: false // 물뿌리개
    },
    itemInHand: null,     // 현재 손에 들고 있는 아이템
    currentMartScene: 0,
    currentHomeScene: 0,
    martScenes: [
        './마트씨.png',
        './마트흙.png',
        './마트살충.png',
        './마트하분.png',
        './마트물뿌리개.png'
    ],
    homeScenes: [
        './집흙.png',
        './쌀멱.png',
        './집물뿌리개.png',
        './집살충.png',
        './집씨앗.png',
        './화분.png'
    ],
    visibleHomeScenes: [],
    waterScene: './물없물.png',
    filledWaterScene: './물물.png',
    // 식물 관련 상태 추가
    plantState: {
        stage: 'none',     // none, soil, seed, sprout, growing, blooming, fruit, dead
        currentEvent: null, // null, thirst, pest
        patienceTimer: null, // 인내심 타이머 ID
        patienceRemaining: 0, // 남은 인내심 시간(초)
        trialsResolved: 0,   // 해결한 시련 수
        trialsRequired: {    // 각 단계별 필요한 시련 해결 수
            seed: 2,
            sprout: 3,
            growing: 4,
            blooming: 5
        }
    },
    plantImages: {
        soil: '/c:/Users/Admin/Desktop/ww/흙화분.png',
        seed: '/c:/Users/Admin/Desktop/ww/씨앗화분.png',
        sprout: '/c:/Users/Admin/Desktop/ww/새싹화.png',
        growing: '/c:/Users/Admin/Desktop/ww/중간화.png',
        blooming: '/c:/Users/Admin/Desktop/ww/꽃.png',
        fruit: '/c:/Users/Admin/Desktop/ww/열매.png',
        dead: '/c:/Users/Admin/Desktop/ww/죽은화.png',
        watered: '/c:/Users/Admin/Desktop/ww/물줘요.png',
        pest: '/c:/Users/Admin/Desktop/ww/벌레.png'
    },
    itemPrices: {
        seed: 2000,       // 씨앗 가격
        soil: 1500,       // 흙 가격
        pesticide: 5000,  // 살충제 가격
        pot: 3000,        // 화분 가격
        wateringCan: 4000 // 물뿌리개 가격
    },
    itemNames: {
        seed: '씨앗',
        soil: '흙',
        pesticide: '살충제',
        pot: '화분',
        wateringCan: '물뿌리개'
    }
};

// DOM 요소
const mainScreen = document.getElementById('main-screen');
const martScreen = document.getElementById('mart-screen');
const moneyDisplay = document.getElementById('money-display');
const martMoneyDisplay = document.getElementById('mart-money-display');
const sellButton = document.getElementById('sell-button');
const martButton = document.getElementById('mart-button');
const jackpotButton = document.getElementById('jackpot-button');
const martItemDisplay = document.getElementById('mart-item-display');
const martLeftArrow = document.getElementById('mart-left-arrow');
const martRightArrow = document.getElementById('mart-right-arrow');
const martBuyButton = document.getElementById('mart-buy-button');
const martExitButton = document.getElementById('mart-exit-button');
const homeLeftArrow = document.getElementById('home-left-arrow');
const homeRightArrow = document.getElementById('home-right-arrow');
const itemInHandDisplay = document.getElementById('item-in-hand');
const actionButtonsContainer = document.getElementById('action-buttons');
const plantStatusContainer = document.getElementById('plant-status');
const plantEventDisplay = document.getElementById('plant-event');
const plantGrowthDisplay = document.getElementById('plant-growth');
const plantPatienceDisplay = document.getElementById('plant-patience');
const gameResultContainer = document.getElementById('game-result');
const resultMessageDisplay = document.getElementById('result-message');
const restartButton = document.getElementById('restart-button');
const miniGameContainer = document.getElementById('mini-game-container');
const miniGameContent = document.getElementById('mini-game-content');
const miniGameExit = document.getElementById('mini-game-exit');

// 게임 초기화
function initGame() {
    resetGameState();
    updateMoneyDisplay();
    updateVisibleHomeScenes();
    updateHomeScene();
    setupEventListeners();
}

// 게임 상태 초기화
function resetGameState() {
    gameState.money = 0;
    gameState.items = {
        seed: false,
        soil: false,
        pesticide: 0,
        pot: false,
        wateringCan: false
    };
    gameState.itemInHand = null;
    gameState.currentMartScene = 0;
    gameState.currentHomeScene = 1; // 기본 장면(쌀멱.png)으로 설정
    
    // 식물 상태 초기화
    gameState.plantState = {
        stage: 'none',
        currentEvent: null,
        patienceTimer: null,
        patienceRemaining: 0,
        trialsResolved: 0,
        trialsRequired: {
            seed: 2,
            sprout: 3,
            growing: 4,
            blooming: 5
        }
    };
    
    // UI 초기화
    plantStatusContainer.classList.add('hidden');
    gameResultContainer.classList.add('hidden');
    miniGameContainer.classList.add('hidden');
    updateItemInHand();
}

// 보이는 집 장면 업데이트
function updateVisibleHomeScenes() {
    gameState.visibleHomeScenes = [];
    
    // 기본 장면 (쌀멱.png)
    gameState.visibleHomeScenes.push(1);
    
    // 흙 장면
    if (gameState.items.soil) {
        gameState.visibleHomeScenes.push(0);
    }
    
    // 물뿌리개 장면
    if (gameState.items.wateringCan) {
        gameState.visibleHomeScenes.push(2);
    }
    
    // 살충제 장면
    if (gameState.items.pesticide > 0) {
        gameState.visibleHomeScenes.push(3);
    }
    
    // 씨앗 장면
    if (gameState.items.seed) {
        gameState.visibleHomeScenes.push(4);
    }
    
    // 화분 장면
    gameState.visibleHomeScenes.push(5);
    
    // 물 장면 (물뿌리개를 들고 있을 때만)
    if (gameState.itemInHand === 'emptyWateringCan') {
        gameState.visibleHomeScenes.push(6); // 인덱스 6은 물 장면을 의미
    }
}

// 돈 표시 업데이트
function updateMoneyDisplay() {
    moneyDisplay.textContent = `${gameState.money}원`;
    martMoneyDisplay.textContent = `${gameState.money}원`;
}

// 이벤트 리스너 설정
function setupEventListeners() {
    // 아이템 팔기 버튼
    sellButton.addEventListener('click', () => {
        // 쌀멱.png 장면에서만 작동
        if (gameState.currentHomeScene === 1) {
            gameState.money += 100;
            updateMoneyDisplay();
        }
    });

    // 마트 가기 버튼
    martButton.addEventListener('click', () => {
        mainScreen.classList.remove('active');
        martScreen.classList.add('active');
        updateMartScene();
    });

    // 한탕 하기 버튼
    jackpotButton.addEventListener('click', startMiniGame);

    // 마트 나가기 버튼
    martExitButton.addEventListener('click', () => {
        martScreen.classList.remove('active');
        mainScreen.classList.add('active');
        updateVisibleHomeScenes();
        updateHomeScene();
    });

    // 마트 왼쪽 화살표
    martLeftArrow.addEventListener('click', () => {
        gameState.currentMartScene = (gameState.currentMartScene - 1 + gameState.martScenes.length) % gameState.martScenes.length;
        updateMartScene();
    });

    // 마트 오른쪽 화살표
    martRightArrow.addEventListener('click', () => {
        gameState.currentMartScene = (gameState.currentMartScene + 1) % gameState.martScenes.length;
        updateMartScene();
    });

    // 마트 구매 버튼
    martBuyButton.addEventListener('click', buyCurrentItem);
    
    // 집 왼쪽 화살표
    homeLeftArrow.addEventListener('click', () => {
        if (gameState.visibleHomeScenes.length > 0) {
            const currentIndex = gameState.visibleHomeScenes.indexOf(gameState.currentHomeScene);
            const newIndex = (currentIndex - 1 + gameState.visibleHomeScenes.length) % gameState.visibleHomeScenes.length;
            gameState.currentHomeScene = gameState.visibleHomeScenes[newIndex];
            updateHomeScene();
        }
    });

    // 집 오른쪽 화살표
    homeRightArrow.addEventListener('click', () => {
        if (gameState.visibleHomeScenes.length > 0) {
            const currentIndex = gameState.visibleHomeScenes.indexOf(gameState.currentHomeScene);
            const newIndex = (currentIndex + 1) % gameState.visibleHomeScenes.length;
            gameState.currentHomeScene = gameState.visibleHomeScenes[newIndex];
            updateHomeScene();
        }
    });
    
    // 재시작 버튼
    restartButton.addEventListener('click', () => {
        resetGameState();
        updateVisibleHomeScenes();
        updateHomeScene();
    });
    
    // 미니게임 나가기 버튼
    miniGameExit.addEventListener('click', () => {
        miniGameContainer.classList.add('hidden');
    });
}

// 마트 장면 업데이트
function updateMartScene() {
    const currentScene = gameState.martScenes[gameState.currentMartScene];
    martScreen.style.backgroundImage = `url('${currentScene}')`;
    updateBuyButton();
}

// 구매 버튼 업데이트
function updateBuyButton() {
    const itemKeys = ['seed', 'soil', 'pesticide', 'pot', 'wateringCan'];
    const currentItem = itemKeys[gameState.currentMartScene];
    const itemName = gameState.itemNames[currentItem];
    const itemPrice = gameState.itemPrices[currentItem];
    
    // 아이템 상태에 따라 버튼 텍스트와 상태 업데이트
    if (currentItem === 'pesticide') {
        martBuyButton.textContent = `${itemName} 사기 (${itemPrice}원)`;
        martBuyButton.disabled = gameState.money < itemPrice;
        martBuyButton.classList.toggle('sold-out', gameState.money < itemPrice);
    } else {
        const isSoldOut = gameState.items[currentItem];
        martBuyButton.textContent = isSoldOut ? 
            `${itemName} (품절)` : 
            `${itemName} 사기 (${itemPrice}원)`;
        martBuyButton.disabled = isSoldOut || gameState.money < itemPrice;
        martBuyButton.classList.toggle('sold-out', isSoldOut || gameState.money < itemPrice);
    }
}

// 현재 아이템 구매
function buyCurrentItem() {
    const itemKeys = ['seed', 'soil', 'pesticide', 'pot', 'wateringCan'];
    const currentItem = itemKeys[gameState.currentMartScene];
    const itemPrice = gameState.itemPrices[currentItem];
    
    // 돈이 충분한지 확인
    if (gameState.money < itemPrice) {
        alert('돈이 부족합니다!');
        return;
    }
    
    // 이미 구매한 아이템인지 확인 (살충제 제외)
    if (currentItem !== 'pesticide' && gameState.items[currentItem]) {
        alert('이미 구매한 아이템입니다!');
        return;
    }
    
    // 아이템 구매 처리
    gameState.money -= itemPrice;
    
    if (currentItem === 'pesticide') {
        gameState.items.pesticide += 3; // 살충제는 3번 사용 가능
        alert(`살충제를 구매했습니다! (남은 사용 횟수: ${gameState.items.pesticide}회)`);
    } else {
        gameState.items[currentItem] = true;
        alert(`${gameState.itemNames[currentItem]}을(를) 구매했습니다!`);
    }
    
    updateMoneyDisplay();
    updateBuyButton();
    updateVisibleHomeScenes(); // 집 화면의 보이는 장면 업데이트
}

// 집 장면 업데이트
function updateHomeScene() {
    // 현재 보이는 장면이 없으면 기본 장면(쌀멱.png)으로 설정
    if (gameState.visibleHomeScenes.length === 0) {
        gameState.visibleHomeScenes.push(1);
        gameState.currentHomeScene = 1;
    }
    
    // 현재 장면이 보이는 장면 목록에 없으면 첫 번째 보이는 장면으로 설정
    if (!gameState.visibleHomeScenes.includes(gameState.currentHomeScene)) {
        gameState.currentHomeScene = gameState.visibleHomeScenes[0];
    }
    
    let currentSceneImage;
    
    // 물 장면 처리 (인덱스 6)
    if (gameState.currentHomeScene === 6) {
        currentSceneImage = gameState.waterScene;
    } else if (gameState.currentHomeScene === 5 && gameState.plantState.stage !== 'none') {
        // 화분 장면이고 식물이 있는 경우
        if (gameState.plantState.currentEvent === 'pest') {
            // 해충 이벤트 중이면 벌레 이미지 표시
            currentSceneImage = gameState.plantImages.pest;
        } else {
            // 현재 식물 단계에 맞는 이미지 표시
            currentSceneImage = gameState.plantImages[gameState.plantState.stage];
        }
    } else {
        currentSceneImage = gameState.homeScenes[gameState.currentHomeScene];
    }
    
    mainScreen.style.backgroundImage = `url('${currentSceneImage}')`;
    
    // 쌀멱.png 장면에서만 한탕 하기 버튼 표시
    jackpotButton.style.display = gameState.currentHomeScene === 1 ? 'block' : 'none';
    
    // 쌀멱.png 장면에서만 아이템 팔기 버튼 표시
    sellButton.style.display = gameState.currentHomeScene === 1 ? 'block' : 'none';
    
    // 식물 상태 표시 업데이트
    updatePlantStatus();
    updateActionButtons();
}

// 액션 버튼 업데이트
function updateActionButtons() {
    // 기존 버튼 제거
    actionButtonsContainer.innerHTML = '';
    
    // 현재 장면에 따라 버튼 추가
    switch (gameState.currentHomeScene) {
        case 0: // 집흙.png
            if (gameState.itemInHand !== 'soil') {
                const soilButton = createActionButton('흙 퍼오기', () => {
                    gameState.itemInHand = 'soil';
                    updateItemInHand();
                    // 흙을 퍼오면 이 장면은 더 이상 보이지 않음
                    const index = gameState.visibleHomeScenes.indexOf(0);
                    if (index > -1) {
                        gameState.visibleHomeScenes.splice(index, 1);
                    }
                    updateHomeScene();
                });
                actionButtonsContainer.appendChild(soilButton);
            }
            break;
            
        case 2: // 집물뿌리개.png
            if (gameState.itemInHand === null) {
                const wateringCanButton = createActionButton('물뿌리개 들기', () => {
                    gameState.itemInHand = 'emptyWateringCan';
                    updateItemInHand();
                    updateVisibleHomeScenes(); // 물 장면 추가를 위해 업데이트
                    updateHomeScene();
                });
                actionButtonsContainer.appendChild(wateringCanButton);
            }
            break;
            
        case 3: // 집살충.png
            if (gameState.itemInHand !== 'pesticide' && gameState.items.pesticide > 0) {
                const pesticideButton = createActionButton('살충제 쓰기', () => {
                    gameState.itemInHand = 'pesticide';
                    updateItemInHand();
                    // 살충제를 들면 이 장면은 더 이상 보이지 않음
                    const index = gameState.visibleHomeScenes.indexOf(3);
                    if (index > -1) {
                        gameState.visibleHomeScenes.splice(index, 1);
                    }
                    updateHomeScene();
                });
                actionButtonsContainer.appendChild(pesticideButton);
            }
            break;
            
        case 4: // 집씨앗.png
            if (gameState.itemInHand === null) {
                const seedButton = createActionButton('씨앗 봉지 들기', () => {
                    gameState.itemInHand = 'seed';
                    updateItemInHand();
                    
                    // 씨앗을 들면 씨앗 장면 숨기기
                    const index = gameState.visibleHomeScenes.indexOf(4);
                    if (index > -1) {
                        gameState.visibleHomeScenes.splice(index, 1);
                    }
                    
                    updateHomeScene();
                });
                actionButtonsContainer.appendChild(seedButton);
            }
            break;
            
        case 5: // 화분.png
            // 화분이 구매되지 않았으면 버튼 표시하지 않음
            if (!gameState.items.pot) {
                break;
            }
            
            // 화분에 흙 넣기
            if (gameState.itemInHand === 'soil' && gameState.plantState.stage === 'none') {
                const useSoilButton = createActionButton('흙 넣기', () => {
                    gameState.itemInHand = null;
                    gameState.plantState.stage = 'soil';
                    updateItemInHand();
                    updateHomeScene();
                    alert('화분에 흙을 넣었습니다!');
                });
                actionButtonsContainer.appendChild(useSoilButton);
            }
            
            // 흙 화분에 씨앗 넣기
            if (gameState.itemInHand === 'seed' && gameState.plantState.stage === 'soil') {
                const useSeedButton = createActionButton('씨앗 넣기', () => {
                    gameState.itemInHand = null;
                    gameState.plantState.stage = 'seed';
                    updateItemInHand();
                    updateHomeScene();
                    alert('화분에 씨앗을 심었습니다!');
                    
                    // 첫 이벤트 시작 (10~20초 후)
                    const firstEventDelay = 10000 + Math.random() * 10000;
                    setTimeout(startPlantEvent, firstEventDelay);
                });
                actionButtonsContainer.appendChild(useSeedButton);
            }
            
            // 갈증 이벤트 해결 (물 주기)
            if (gameState.itemInHand === 'filledWateringCan' && 
                gameState.plantState.stage !== 'none' && 
                gameState.plantState.stage !== 'soil' && 
                gameState.plantState.stage !== 'dead') {
                
                const useWaterButton = createActionButton('물 주기', () => {
                    // 갈증 이벤트 해결
                    if (gameState.plantState.currentEvent === 'thirst') {
                        resolveEvent();
                        
                        // 물 주기 애니메이션 (물줘요.png로 변경)
                        mainScreen.style.backgroundImage = `url('${gameState.plantImages.watered}')`;
                        
                        // 2초 후 원래 이미지로 복귀
                        setTimeout(() => {
                            updateHomeScene();
                        }, 2000);
                    } else {
                        alert('지금은 물이 필요하지 않습니다!');
                    }
                    
                    // 물뿌리개 비우기
                    gameState.itemInHand = 'emptyWateringCan';
                    updateItemInHand();
                    updateVisibleHomeScenes(); // 물 장면 추가를 위해 업데이트
                });
                actionButtonsContainer.appendChild(useWaterButton);
            }
            
            // 해충 이벤트 해결 (살충제 사용)
            if (gameState.itemInHand === 'pesticide' && 
                gameState.plantState.stage !== 'none' && 
                gameState.plantState.stage !== 'soil' && 
                gameState.plantState.stage !== 'dead') {
                
                const usePesticideButton = createActionButton('살충제 사용', () => {
                    // 해충 이벤트 해결
                    if (gameState.plantState.currentEvent === 'pest') {
                        resolveEvent();
                    } else {
                        alert('지금은 살충제가 필요하지 않습니다!');
                    }
                    
                    // 살충제 사용 횟수 감소
                    gameState.itemInHand = null;
                    gameState.items.pesticide--;
                    
                    // 살충제를 모두 사용했으면 장면에서 제거
                    if (gameState.items.pesticide <= 0) {
                        const index = gameState.visibleHomeScenes.indexOf(3);
                        if (index > -1) {
                            gameState.visibleHomeScenes.splice(index, 1);
                        }
                    }
                    
                    updateItemInHand();
                    updateVisibleHomeScenes();
                    alert(`살충제를 사용했습니다! (남은 사용 횟수: ${gameState.items.pesticide}회)`);
                });
                actionButtonsContainer.appendChild(usePesticideButton);
            }
            break;
            
        case 6: // 물없물.png (물 장면)
            const fillWaterButton = createActionButton('물 채우기', () => {
                // 물 채우기 버튼을 누르면 2초 동안 물물.png로 변경
                mainScreen.style.backgroundImage = `url('${gameState.filledWaterScene}')`;
                
                // 모든 버튼 비활성화
                const buttons = document.querySelectorAll('button');
                buttons.forEach(button => button.disabled = true);
                
                // 2초 후 상태 변경
                setTimeout(() => {
                    gameState.itemInHand = 'filledWateringCan';
                    updateItemInHand();
                    
                    // 물 장면 제거
                    const index = gameState.visibleHomeScenes.indexOf(6);
                    if (index > -1) {
                        gameState.visibleHomeScenes.splice(index, 1);
                    }
                    
                    // 버튼 다시 활성화
                    buttons.forEach(button => button.disabled = false);
                    
                    updateHomeScene();
                }, 2000);
            });
            actionButtonsContainer.appendChild(fillWaterButton);
            break;
    }
}

// 액션 버튼 생성 헬퍼 함수
function createActionButton(text, onClick) {
    const button = document.createElement('button');
    button.textContent = text;
    button.classList.add('action-button');
    button.addEventListener('click', onClick);
    return button;
}

// 손에 든 아이템 업데이트
function updateItemInHand() {
    if (gameState.itemInHand) {
        let displayText = '';
        
        switch (gameState.itemInHand) {
            case 'soil':
                displayText = '흙';
                break;
            case 'seed':
                displayText = '씨앗';
                break;
            case 'pesticide':
                displayText = '살충제';
                break;
            case 'emptyWateringCan':
                displayText = '빈 물뿌리개';
                break;
            case 'filledWateringCan':
                displayText = '물 채워진 물뿌리개';
                break;
        }
        
        itemInHandDisplay.textContent = `손에 든 아이템: ${displayText}`;
        itemInHandDisplay.style.display = 'block';
    } else {
        itemInHandDisplay.style.display = 'none';
    }
}

// 식물 상태 업데이트
function updatePlantStatus() {
    // 화분 장면이고 식물이 심어져 있을 때만 상태 표시
    if (gameState.currentHomeScene === 5 && gameState.plantState.stage !== 'none') {
        plantStatusContainer.classList.remove('hidden');
        
        // 이벤트 표시
        let eventText = '없음';
        if (gameState.plantState.currentEvent === 'thirst') {
            eventText = '갈증';
        } else if (gameState.plantState.currentEvent === 'pest') {
            eventText = '해충';
        }
        plantEventDisplay.textContent = `이벤트: ${eventText}`;
        
        // 성장 단계 표시
        let stageText = '';
        let requiredTrials = 0;
        
        switch (gameState.plantState.stage) {
            case 'seed':
                stageText = '기본';
                requiredTrials = gameState.plantState.trialsRequired.seed;
                break;
            case 'sprout':
                stageText = '새싹';
                requiredTrials = gameState.plantState.trialsRequired.sprout;
                break;
            case 'growing':
                stageText = '자람';
                requiredTrials = gameState.plantState.trialsRequired.growing;
                break;
            case 'blooming':
                stageText = '개화';
                requiredTrials = gameState.plantState.trialsRequired.blooming;
                break;
            case 'fruit':
                stageText = '결실';
                break;
        }
        
        if (gameState.plantState.stage !== 'fruit') {
            plantGrowthDisplay.textContent = `성장 단계: ${stageText} (${gameState.plantState.trialsResolved}/${requiredTrials})`;
        } else {
            plantGrowthDisplay.textContent = `성장 단계: ${stageText}`;
        }
        
        // 인내심 표시
        if (gameState.plantState.currentEvent) {
            plantPatienceDisplay.textContent = `남은 인내심: ${gameState.plantState.patienceRemaining}초`;
        } else {
            plantPatienceDisplay.textContent = '남은 인내심: -';
        }
    } else {
        plantStatusContainer.classList.add('hidden');
    }
}

// 식물 이벤트 시작
function startPlantEvent() {
    // 이미 이벤트가 진행 중이면 무시
    if (gameState.plantState.currentEvent) return;
    
    // 식물이 없거나 이미 결실 단계면 무시
    if (gameState.plantState.stage === 'none' || gameState.plantState.stage === 'fruit' || gameState.plantState.stage === 'dead') return;
    
    // 랜덤으로 이벤트 선택 (갈증 또는 해충)
    const eventType = Math.random() < 0.5 ? 'thirst' : 'pest';
    gameState.plantState.currentEvent = eventType;
    
    // 이벤트에 따른 인내심 설정
    if (eventType === 'thirst') {
        gameState.plantState.patienceRemaining = 15; // 갈증은 15초
    } else {
        gameState.plantState.patienceRemaining = 10; // 해충은 10초
    }
    
    // 인내심 타이머 시작
    startPatienceTimer();
    
    // 해충 이벤트면 화면 업데이트
    if (eventType === 'pest' && gameState.currentHomeScene === 5) {
        updateHomeScene();
    }
    
    // 식물 상태 업데이트
    updatePlantStatus();
}

// 인내심 타이머 시작
function startPatienceTimer() {
    // 기존 타이머가 있으면 제거
    if (gameState.plantState.patienceTimer) {
        clearInterval(gameState.plantState.patienceTimer);
    }
    
    // 1초마다 인내심 감소
    gameState.plantState.patienceTimer = setInterval(() => {
        gameState.plantState.patienceRemaining--;
        
        // 인내심이 0이 되면 식물 사망
        if (gameState.plantState.patienceRemaining <= 0) {
            clearInterval(gameState.plantState.patienceTimer);
            gameState.plantState.patienceTimer = null;
            gameState.plantState.stage = 'dead';
            gameState.plantState.currentEvent = null;
            
            // 화면 업데이트
            if (gameState.currentHomeScene === 5) {
                updateHomeScene();
            }
            
            // 게임 오버 표시
            showGameOver();
        }
        
        // 식물 상태 업데이트
        updatePlantStatus();
    }, 1000);
}

// 이벤트 해결
function resolveEvent() {
    // 이벤트가 없으면 무시
    if (!gameState.plantState.currentEvent) return;
    
    // 타이머 중지
    if (gameState.plantState.patienceTimer) {
        clearInterval(gameState.plantState.patienceTimer);
        gameState.plantState.patienceTimer = null;
    }
    
    // 시련 해결 카운트 증가
    gameState.plantState.trialsResolved++;
    
    // 현재 단계에 필요한 시련 수 확인
    let requiredTrials = 0;
    switch (gameState.plantState.stage) {
        case 'seed':
            requiredTrials = gameState.plantState.trialsRequired.seed;
            break;
        case 'sprout':
            requiredTrials = gameState.plantState.trialsRequired.sprout;
            break;
        case 'growing':
            requiredTrials = gameState.plantState.trialsRequired.growing;
            break;
        case 'blooming':
            requiredTrials = gameState.plantState.trialsRequired.blooming;
            break;
    }
    
    // 필요한 시련을 모두 해결했으면 성장
    if (gameState.plantState.trialsResolved >= requiredTrials) {
        growPlant();
    }
    
    // 이벤트 초기화
    gameState.plantState.currentEvent = null;
    gameState.plantState.patienceRemaining = 0;
    
    // 화면 업데이트
    updateHomeScene();
    
    // 일정 시간 후 새 이벤트 시작 (10~20초 사이)
    const nextEventDelay = 10000 + Math.random() * 10000;
    setTimeout(startPlantEvent, nextEventDelay);
}

// 식물 성장
function growPlant() {
    // 현재 단계에 따라 다음 단계로 성장
    switch (gameState.plantState.stage) {
        case 'seed':
            gameState.plantState.stage = 'sprout';
            break;
        case 'sprout':
            gameState.plantState.stage = 'growing';
            break;
        case 'growing':
            gameState.plantState.stage = 'blooming';
            break;
        case 'blooming':
            gameState.plantState.stage = 'fruit';
            // 결실 단계에 도달하면 게임 클리어
            showGameClear();
            break;
    }
    
    // 시련 해결 카운트 초기화
    gameState.plantState.trialsResolved = 0;
}

// 게임 오버 표시
function showGameOver() {
    resultMessageDisplay.textContent = '게임 오버! 식물이 죽었습니다.';
    gameResultContainer.classList.remove('hidden');
}

// 게임 클리어 표시
function showGameClear() {
    resultMessageDisplay.textContent = '축하합니다! 식물이 열매를 맺었습니다!';
    gameResultContainer.classList.remove('hidden');
}

// 미니게임 시작
function startMiniGame() {
    miniGameContainer.classList.remove('hidden');
    miniGameContent.innerHTML = '';
    
    // 간단한 색상 선 커넥트 게임 생성
    const colors = ['red', 'blue', 'green', 'yellow', 'purple'];
    const gameSize = 5; // 5x5 그리드
    
    // 게임 컨테이너 생성
    const gameGrid = document.createElement('div');
    gameGrid.style.display = 'grid';
    gameGrid.style.gridTemplateColumns = `repeat(${gameSize}, 60px)`;
    gameGrid.style.gridTemplateRows = `repeat(${gameSize}, 60px)`;
    gameGrid.style.gap = '10px';
    
    // 색상 점 생성
    const dots = [];
    for (let i = 0; i < gameSize; i++) {
        for (let j = 0; j < gameSize; j++) {
            const dot = document.createElement('div');
            const colorIndex = Math.floor(Math.random() * colors.length);
            dot.style.backgroundColor = colors[colorIndex];
            dot.style.borderRadius = '50%';
            dot.style.width = '60px';
            dot.style.height = '60px';
            dot.style.cursor = 'pointer';
            dot.dataset.color = colors[colorIndex];
            dot.dataset.row = i;
            dot.dataset.col = j;
            dot.dataset.selected = 'false';
            
            // 클릭 이벤트
            dot.addEventListener('click', handleDotClick);
            
            gameGrid.appendChild(dot);
            dots.push(dot);
        }
    }
    
    // 클리어 버튼
    const clearButton = document.createElement('button');
    clearButton.textContent = '클리어';
    clearButton.style.marginTop = '20px';
    clearButton.style.padding = '10px 20px';
    clearButton.style.backgroundColor = '#4CAF50';
    clearButton.style.color = 'white';
    clearButton.style.border = 'none';
    clearButton.style.borderRadius = '5px';
    clearButton.style.cursor = 'pointer';
    clearButton.addEventListener('click', () => {
        // 게임 클리어 보상
        gameState.money += 500;
        updateMoneyDisplay();
        alert('축하합니다! 500원을 획득했습니다!');
        miniGameContainer.classList.add('hidden');
    });
    
    miniGameContent.appendChild(gameGrid);
    miniGameContent.appendChild(clearButton);
}

// 미니게임 점 클릭 처리
function handleDotClick(event) {
    const dot = event.target;
    const isSelected = dot.dataset.selected === 'true';
    
    if (isSelected) {
        // 선택 해제
        dot.dataset.selected = 'false';
        dot.style.border = 'none';
    } else {
        // 선택
        dot.dataset.selected = 'true';
        dot.style.border = '3px solid white';
    }
}

// 게임 시작
window.addEventListener('load', initGame);