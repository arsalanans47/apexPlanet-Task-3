// Quiz Data
const quizData = [
    {
        question: "What is the capital of France?",
        options: ["London", "Berlin", "Paris", "Madrid"],
        correct: 2
    },
    {
        question: "Which planet is known as the Red Planet?",
        options: ["Venus", "Mars", "Jupiter", "Saturn"],
        correct: 1
    },
    {
        question: "What is the largest mammal in the world?",
        options: ["African Elephant", "Blue Whale", "Giraffe", "Hippopotamus"],
        correct: 1
    },
    {
        question: "In which year did World War II end?",
        options: ["1944", "1945", "1946", "1947"],
        correct: 1
    },
    {
        question: "What is the smallest country in the world?",
        options: ["Monaco", "Vatican City", "San Marino", "Liechtenstein"],
        correct: 1
    }
];

// Quiz Variables
let currentQuestion = 0;
let score = 0;
let selectedAnswer = null;

// Weather API Configuration
const WEATHER_API_KEY = '6b7ead9bc039c39c38acad1dedb0ac2e'; // Replace with your actual API key from OpenWeatherMap
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather';

// DOM Elements
const questionElement = document.getElementById('question');
const optionsElement = document.getElementById('options');
const questionNumberElement = document.getElementById('questionNumber');
const nextBtn = document.getElementById('nextBtn');
const restartBtn = document.getElementById('restartBtn');
const resultsElement = document.getElementById('results');
const scoreElement = document.getElementById('score');
const scoreVisualElement = document.getElementById('scoreVisual');

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherDisplay = document.getElementById('weatherDisplay');
const weatherError = document.getElementById('weatherError');

// Quiz Functions
function loadQuestion() {
    const current = quizData[currentQuestion];
    questionElement.textContent = current.question;
    questionNumberElement.textContent = `Question ${currentQuestion + 1}`;
    
    optionsElement.innerHTML = '';
    current.options.forEach((option, index) => {
        const optionElement = document.createElement('div');
        optionElement.className = 'option';
        optionElement.textContent = option;
        optionElement.addEventListener('click', () => selectAnswer(index, optionElement));
        optionsElement.appendChild(optionElement);
    });
    
    selectedAnswer = null;
    nextBtn.disabled = true;
}

function selectAnswer(index, element) {
    // Remove previous selections
    document.querySelectorAll('.option').forEach(option => {
        option.classList.remove('selected');
    });
    
    // Add selection to clicked option
    element.classList.add('selected');
    selectedAnswer = index;
    nextBtn.disabled = false;
}

function showAnswer() {
    const current = quizData[currentQuestion];
    const options = document.querySelectorAll('.option');
    
    options.forEach((option, index) => {
        if (index === current.correct) {
            option.classList.add('correct');
        } else if (index === selectedAnswer && index !== current.correct) {
            option.classList.add('incorrect');
        }
        option.style.pointerEvents = 'none';
    });
    
    if (selectedAnswer === current.correct) {
        score++;
    }
}

function nextQuestion() {
    showAnswer();
    
    setTimeout(() => {
        currentQuestion++;
        
        if (currentQuestion < quizData.length) {
            loadQuestion();
        } else {
            showResults();
        }
    }, 1500);
}

function showResults() {
    document.querySelector('.question-container').style.display = 'none';
    document.querySelector('.question-counter').style.display = 'none';
    nextBtn.style.display = 'none';
    restartBtn.style.display = 'inline-block';
    resultsElement.style.display = 'block';
    
    const percentage = Math.round((score / quizData.length) * 100);
    scoreElement.textContent = `You scored ${score} out of ${quizData.length} (${percentage}%)`;
    
    // Show star rating
    scoreVisualElement.innerHTML = '';
    const stars = 5;
    const earnedStars = Math.ceil((score / quizData.length) * stars);
    
    for (let i = 0; i < stars; i++) {
        const star = document.createElement('span');
        star.className = i < earnedStars ? 'score-star' : 'score-star empty';
        star.textContent = '⭐';
        scoreVisualElement.appendChild(star);
    }
}

function restartQuiz() {
    currentQuestion = 0;
    score = 0;
    selectedAnswer = null;
    
    document.querySelector('.question-container').style.display = 'block';
    document.querySelector('.question-counter').style.display = 'flex';
    nextBtn.style.display = 'inline-block';
    restartBtn.style.display = 'none';
    resultsElement.style.display = 'none';
    
    loadQuestion();
}

// Weather Functions
async function getWeather(city) {
    try {
        weatherError.style.display = 'none';
        weatherDisplay.style.display = 'none';
        searchBtn.textContent = 'Loading...';
        searchBtn.disabled = true;
        
        const response = await fetch(`${WEATHER_API_URL}?q=${city}&appid=${WEATHER_API_KEY}&units=metric`);
        
        if (!response.ok) {
            throw new Error('City not found');
        }
        
        const data = await response.json();
        displayWeather(data);
        
    } catch (error) {
        showWeatherError();
    } finally {
        searchBtn.textContent = 'Get Weather';
        searchBtn.disabled = false;
    }
}

function displayWeather(data) {
    const cityName = document.getElementById('cityName');
    const temperature = document.getElementById('temperature');
    const weatherDescription = document.getElementById('weatherDescription');
    const weatherIcon = document.getElementById('weatherIcon');
    const feelsLike = document.getElementById('feelsLike');
    const humidity = document.getElementById('humidity');
    const windSpeed = document.getElementById('windSpeed');
    const pressure = document.getElementById('pressure');
    
    cityName.textContent = `${data.name}, ${data.sys.country}`;
    temperature.textContent = `${Math.round(data.main.temp)}°C`;
    weatherDescription.textContent = data.weather[0].description;
    weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    weatherIcon.alt = data.weather[0].description;
    
    feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${data.wind.speed} m/s`;
    pressure.textContent = `${data.main.pressure} hPa`;
    
    weatherDisplay.style.display = 'block';
}

function showWeatherError() {
    weatherError.style.display = 'block';
    weatherDisplay.style.display = 'none';
}

// Event Listeners
nextBtn.addEventListener('click', nextQuestion);
restartBtn.addEventListener('click', restartQuiz);
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeather(city);
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeather(city);
        }
    }
});

// Initialize Quiz
loadQuestion();