const RANDOM_QUOTE_API_URL = 'https://api.quotable.io/random?minLength=100'
const quoteDisplayElement = document.getElementById('quoteDisplay')
const quoteInputElement = document.getElementById('quoteInput')
const timerElement = document.getElementById('timer')
const wpmElement = document.getElementById('wpm')
const accuracyElement = document.getElementById('accuracy')
const landingPage = document.getElementById('landingPage')
const gameArea = document.getElementById('gameArea')
const instructionText = document.getElementById('instructionText')

let timerInterval
let startTime
let correctStrokes = 0
let totalTyped = 0
let isTimerStarted = false

function startGame() {
    landingPage.classList.add('hidden')
    gameArea.classList.add('active')
    renderNewQuote()
    quoteInputElement.focus()
}

quoteInputElement.addEventListener('input', () => {
    // 1. Start Timer on first input
    if (!isTimerStarted) {
        startTimer()
        isTimerStarted = true
        instructionText.innerText = "Go! Go! Go!"
    }

    const arrayQuote = quoteDisplayElement.querySelectorAll('span')
    const arrayValue = quoteInputElement.value.split('')

    let currentCorrectStrokes = 0
    
    // 2. Loop through all characters to color them (Green/Red)
    arrayQuote.forEach((characterSpan, index) => {
        const character = arrayValue[index]
        
        // Remove old cursor from everywhere
        characterSpan.classList.remove('cursor')

        if (character == null) {
            characterSpan.classList.remove('correct')
            characterSpan.classList.remove('incorrect')
        } else if (character === characterSpan.innerText) {
            characterSpan.classList.add('correct')
            characterSpan.classList.remove('incorrect')
            currentCorrectStrokes++
        } else {
            characterSpan.classList.remove('correct')
            characterSpan.classList.add('incorrect')
        }
    })

    // 3. Add Custom Cursor to the NEXT character
    if (arrayValue.length < arrayQuote.length) {
        arrayQuote[arrayValue.length].classList.add('cursor')
    }

    // Update Stats
    correctStrokes = currentCorrectStrokes
    totalTyped = arrayValue.length

    if (arrayValue.length > arrayQuote.length) {
        quoteInputElement.value = quoteInputElement.value.substring(0, arrayQuote.length)
    }

    // Check Win Condition
    if (totalTyped === arrayQuote.length && correctStrokes === arrayQuote.length) {
        endGame()
    }
})

function getRandomQuote() {
    return fetch(RANDOM_QUOTE_API_URL)
        .then(response => response.json())
        .then(data => data.content)
        .catch(err => "Code is like humor. When you have to explain it, it’s bad.")
}

async function renderNewQuote() {
    quoteDisplayElement.innerHTML = 'Loading...'
    const quote = await getRandomQuote()
    quoteDisplayElement.innerHTML = ''
    
    // Create spans
    quote.split('').forEach(character => {
        const characterSpan = document.createElement('span')
        characterSpan.innerText = character
        quoteDisplayElement.appendChild(characterSpan)
    })
    
    // Add cursor to the very first character initially
    const firstSpan = quoteDisplayElement.querySelector('span')
    if(firstSpan) firstSpan.classList.add('cursor')
    
    quoteInputElement.value = null
}

function startTimer() {
    timerElement.innerText = 0
    startTime = new Date()
    timerInterval = setInterval(() => { updateStats() }, 1000)
}

function updateStats() {
    const timeInSeconds = getTimerTime()
    timerElement.innerText = timeInSeconds

    if (timeInSeconds > 0) {
        const wpm = Math.round((correctStrokes / 5) / (timeInSeconds / 60))
        wpmElement.innerText = (wpm < 0 || !isFinite(wpm)) ? 0 : wpm
        const accuracy = totalTyped > 0 ? Math.round((correctStrokes / totalTyped) * 100) : 100
        accuracyElement.innerText = accuracy
    }
}

function getTimerTime() {
    return Math.floor((new Date() - startTime) / 1000)
}

function endGame() {
    clearInterval(timerInterval)
    instructionText.innerText = "Test Complete! Click Restart."
    updateStats()
    quoteInputElement.blur()
    // Remove all cursors
    const spans = quoteDisplayElement.querySelectorAll('span')
    spans.forEach(s => s.classList.remove('cursor'))
}

function resetGame() {
    clearInterval(timerInterval)
    isTimerStarted = false
    timerElement.innerText = 0
    wpmElement.innerText = 0
    accuracyElement.innerText = 100
    instructionText.innerText = "Timer starts when you type..."
    correctStrokes = 0
    totalTyped = 0
    renderNewQuote()
    quoteInputElement.focus()
}