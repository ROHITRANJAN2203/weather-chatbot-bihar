// FIXED JavaScript - Right side sunrise/sunset now works perfectly
const WEATHER_API_KEY = "cefcd70f32405f5998871bb3dff62dba";
const BIHAR_API_KEY = "47859880165afc92bc8046dea1b72b82";

const biharDistricts = ["patna","gaya","bhagalpur","muzaffarpur","darbhanga","purnia","arrah","begusarai","katihar","munger","chapra","bettiah","siwan","motihari","samastipur","sasaram","hajipur","jehanabad","nawada","buxar"];

document.addEventListener('DOMContentLoaded', () => {
    const nightToggle = document.getElementById('nightToggle');
    const modeStatus = document.getElementById('modeStatus');
    
    // Night mode toggle
    const savedMode = localStorage.getItem('nightMode');
    if (savedMode === 'enabled') {
        document.body.classList.add('night-mode');
        nightToggle.checked = true;
        modeStatus.textContent = 'Dark Mode';
    }

    nightToggle.addEventListener('change', () => {
        document.body.classList.toggle('night-mode');
        modeStatus.textContent = nightToggle.checked ? 'Dark Mode' : 'Light Mode';
        localStorage.setItem('nightMode', nightToggle.checked ? 'enabled' : 'disabled');
    });

    // Initialize
    updateDateTime();
    setInterval(updateDateTime, 60000);
    getCurrentWeather('Kolkata');
    
    document.getElementById('districtSelect').addEventListener('change', getDistrictWeather);
    document.getElementById('cityInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            getCurrentWeather(e.target.value);
            e.target.value = '';
        }
    });

    addInteractiveElements();
});

// Interactive hover effects
function addInteractiveElements() {
    document.querySelectorAll('.highlight-card').forEach((el, index) => {
        el.style.animationDelay = `${index * 0.1}s`;
        el.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        el.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
        el.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => this.style.transform = '', 150);
        });
    });
}

// Update date time
function updateDateTime() {
    const now = new Date();
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    const day = days[now.getDay()];
    const month = months[now.getMonth()];
    const date = now.getDate();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = now.getHours() >= 12 ? 'PM' : 'AM';
    
    const dateStr = `${day}, ${month} ${date} | ${hours}:${minutes} ${ampm}`;
    document.getElementById('dateTime').textContent = dateStr;
    document.getElementById('resultDateTime').textContent = dateStr;
}

// Left panel - Current weather (Kolkata)
async function getCurrentWeather(city = 'Kolkata') {
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${WEATHER_API_KEY}&units=metric`);
        const data = await response.json();
        
        // Update left panel
        document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}°`;
        document.getElementById('weatherDesc').textContent = data.weather[0].description;
        document.getElementById('feelsLike').textContent = `Feels like ${data.main.feels_like.toFixed(1)}°C`;
        
        // Update highlight cards
        document.getElementById('leftHumidity').textContent = `${data.main.humidity}%`;
        document.getElementById('leftWind').textContent = `${(data.wind?.speed || 0).toFixed(1)}m/s`;
        document.getElementById('leftRainfall').textContent = `${data.rain?.['1h'] || data.rain?.['3h'] || 0}mm`;
        document.getElementById('leftTemperature').textContent = `${Math.round(data.main.temp)}°C`;
        document.getElementById('leftPressure').textContent = `${data.main.pressure}hPa`;
        
        // **FIXED: Fetch sunrise/sunset for LEFT panel too**
        const sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
        const sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
        
        document.getElementById('leftSunriseTime').textContent = sunrise;
        document.getElementById('leftSunsetTime').textContent = sunset;
        
        // Update weather icon
        updateWeatherIcon(data.weather[0].main);
        
    } catch (error) {
        console.error('Weather error:', error);
    }
}

// **FIXED: Right panel Bihar district weather - Complete sunrise/sunset data**
async function getDistrictWeather() {
    const district = document.getElementById('districtSelect').value.toLowerCase();
    const chatBox = document.getElementById('chatBox');
    const weatherResult = document.getElementById('weatherResult');
    
    if (district === 'select-district') return;
    
    // Add user message
    chatBox.innerHTML += `<div class="message user">🌍 ${district.toUpperCase()}</div>`;
    
    if (!biharDistricts.includes(district)) {
        chatBox.innerHTML += `<div class="message bot">❌ Only Bihar districts supported!</div>`;
        chatBox.scrollTop = chatBox.scrollHeight;
        return;
    }
    
    chatBox.innerHTML += `<div class="message bot">✨ Loading weather forecast...</div>`;
    chatBox.scrollTop = chatBox.scrollHeight;
    
    try {
        // Get current weather
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${district},IN&appid=${BIHAR_API_KEY}&units=metric`);
        const data = await response.json();
        
        // **FIX 1: Use CURRENT weather data for sunrise/sunset (immediate)**
        let sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
        let sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
        
        // Update all result fields
        document.getElementById('resultHumidity').textContent = `${data.main.humidity}%`;
        document.getElementById('resultWind').textContent = `${(data.wind?.speed || 0).toFixed(1)}m/s`;
        document.getElementById('resultRainfall').textContent = `${data.rain?.['1h'] || data.rain?.['3h'] || 0}mm`;
        document.getElementById('resultTemperature').textContent = `${Math.round(data.main.temp)}°C`;
        document.getElementById('resultPressure').textContent = `${data.main.pressure}hPa`;
        document.getElementById('resultCondition').textContent = data.weather[0].main;
        document.getElementById('resultTempRange').textContent = `${Math.round(data.main.temp)}°C`;
        
        // **FIX 2: Update sunrise/sunset IMMEDIATELY from current data**
        document.getElementById('resultSunriseTime').textContent = sunrise;
        document.getElementById('resultSunsetTime').textContent = sunset;
        
        // Smooth transition
        chatBox.style.opacity = '0';
        chatBox.style.transition = 'opacity 0.3s ease';
        
        setTimeout(() => {
            chatBox.style.display = 'none';
            weatherResult.style.display = 'block';
            weatherResult.style.opacity = '1';
        }, 300);
        
        // Success message
        chatBox.innerHTML += `<div class="message bot">✅ Weather data loaded for ${district.toUpperCase()}!</div>`;
        
    } catch (error) {
        console.error('District weather error:', error);
        chatBox.innerHTML += `<div class="message bot">❌ Error fetching ${district.toUpperCase()} weather!</div>`;
        chatBox.scrollTop = chatBox.scrollHeight;
    }
}

// Update weather icon based on condition
function updateWeatherIcon(condition) {
    const weatherIcon = document.getElementById('weatherIcon');
    weatherIcon.innerHTML = '';
    
    const iconMap = {
        'Clear': '<i class="fas fa-sun"></i>',
        'Clouds': '<i class="fas fa-cloud"></i>',
        'Rain': '<i class="fas fa-cloud-rain"></i>',
        'Snow': '<i class="fas fa-snowflake"></i>',
        'Thunderstorm': '<i class="fas fa-bolt"></i>',
        'Drizzle': '<i class="fas fa-cloud-drizzle"></i>',
        'Mist': '<i class="fas fa-smog"></i>'
    };
    
    weatherIcon.innerHTML = iconMap[condition] || '<i class="fas fa-sun"></i>';
}
