
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");

const loading = document.getElementById("loading");
const error = document.getElementById("error");
const weatherInfo = document.getElementById("weather-info");

const cityName = document.getElementById("city-name");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");

// Convert weather codes into descriptions
function getWeatherCondition(code) {
    if (code === 0) return "Clear Sky";
    if (code === 1) return "Mainly Clear";
    if (code === 2) return "Partly Cloudy";
    if (code === 3) return "Overcast";
    if (code === 45 || code === 48) return "Foggy";
    if (code >= 51 && code <= 57) return "Drizzle";
    if (code >= 61 && code <= 67) return "Rainy";
    if (code >= 71 && code <= 77) return "Snowy";
    if (code >= 80 && code <= 82) return "Rain Showers";
    if (code >= 85 && code <= 86) return "Snow Showers";
    if (code >= 95 && code <= 99) return "Thunderstorm";

    return "Unknown Weather";
}

// Search weather by city
async function getWeather() {
    const city = cityInput.value.trim();

    if (city === "") {
        error.textContent = "Please enter a city name.";
        weatherInfo.style.display = "none";
        return;
    }

    loading.textContent = "Loading weather...";
    error.textContent = "";
    weatherInfo.style.display = "none";
    searchBtn.disabled = true;

    try {
        // Step 1: Get city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find the city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try again.");
        }

        const location = geoData.results[0];

        // Step 2: Get weather using latitude and longitude
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather data.");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        // Step 3: Display weather information
        cityName.textContent =
            `${location.name}, ${location.country}`;

        temperature.textContent =
            `${current.temperature_2m} °C`;

        condition.textContent =
            getWeatherCondition(current.weather_code);

        humidity.textContent =
            `Humidity: ${current.relative_humidity_2m}%`;

        wind.textContent =
            `Wind Speed: ${current.wind_speed_10m} km/h`;

        weatherInfo.style.display = "block";

    } catch (err) {
        error.textContent = err.message ||
            "Something went wrong. Please try again.";
    } finally {
        loading.textContent = "";
        searchBtn.disabled = false;
    }
}

// Search button click
searchBtn.addEventListener("click", getWeather);

// Search using Enter key
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});
