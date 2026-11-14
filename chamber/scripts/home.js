const weatherStatus = document.querySelector("#weather-status");
const weatherForecast = document.querySelector("#weather-forecast");
const spotlightGrid = document.querySelector("#spotlight-grid");
const weatherFields = {
    temperature: document.querySelector("#weather-temperature"),
    condition: document.querySelector("#weather-condition"),
    feelsLike: document.querySelector("#weather-feels-like"),
    humidity: document.querySelector("#weather-humidity"),
    wind: document.querySelector("#weather-wind"),
    updated: document.querySelector("#weather-updated")
};
const owerriCoordinates = {
    latitude: 5.485,
    longitude: 7.035
};
const owerriTimeZone = "Africa/Lagos";

const menuButton = document.querySelector("#menu-button");
const navigation = document.querySelector("#navigation");
const themeButton = document.querySelector("#theme-button");

menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", isOpen);
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
});

themeButton.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
document.querySelector("#last-modified").textContent =
    new Date(document.lastModified).toLocaleString();

function showWeatherUnavailable(message) {
    weatherFields.temperature.textContent = "—";
    weatherFields.condition.textContent = "Conditions unavailable";
    weatherFields.feelsLike.textContent = "—";
    weatherFields.humidity.textContent = "—";
    weatherFields.wind.textContent = "—";
    weatherFields.updated.textContent = "—";
    weatherStatus.textContent = message;
    weatherForecast.replaceChildren();
    const forecastStatus = document.createElement("p");
    forecastStatus.className = "forecast-status";
    forecastStatus.textContent = "Forecast unavailable.";
    weatherForecast.append(forecastStatus);
}

function formatWeatherDate(date) {
    return new Intl.DateTimeFormat("en-NG", {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: owerriTimeZone
    }).format(date);
}

function getWeatherRequestError(status) {
    if (status === 401) {
        return "OpenWeatherMap rejected the API key (401). Check that it is correct and activated.";
    }
    if (status === 403) {
        return "OpenWeatherMap denied access (403). Check API access and the key's allowed website domains.";
    }
    if (status === 429) {
        return "OpenWeatherMap rate limit reached (429). Please try again later.";
    }
    return `OpenWeatherMap request failed (HTTP ${status}).`;
}

function getThreeDayForecast(forecast, timezoneOffset) {
    if (!Array.isArray(forecast.list) || !Number.isFinite(timezoneOffset)) {
        throw new Error("OpenWeatherMap returned an incomplete forecast.");
    }

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: owerriTimeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());
    const dailyForecasts = new Map();

    forecast.list.forEach(item => {
        if (!Number.isFinite(item.dt) || !Number.isFinite(item.main?.temp)) {
            return;
        }

        const localDate = new Date((item.dt + timezoneOffset) * 1000);
        const dateKey = localDate.toISOString().slice(0, 10);
        if (dateKey <= today) {
            return;
        }

        const localHour = localDate.getUTCHours();
        const existingForecast = dailyForecasts.get(dateKey);
        if (!existingForecast || Math.abs(localHour - 12) < Math.abs(existingForecast.localHour - 12)) {
            dailyForecasts.set(dateKey, {
                item,
                localHour
            });
        }
    });

    return Array.from(dailyForecasts.entries())
        .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
        .slice(0, 3)
        .map(([date, dailyForecast]) => ({
            date: new Date(`${date}T12:00:00Z`),
            temperature: dailyForecast.item.main.temp,
            description: dailyForecast.item.weather?.[0]?.description || "Forecast conditions"
        }));
}

function displayForecast(days) {
    if (days.length !== 3) {
        throw new Error("OpenWeatherMap did not provide three forecast days.");
    }

    weatherForecast.replaceChildren();
    days.forEach(day => {
        const dayCard = document.createElement("article");
        dayCard.className = "forecast-day";

        const date = document.createElement("h4");
        date.textContent = formatWeatherDate(day.date);

        const temperature = document.createElement("p");
        temperature.className = "forecast-temperature";
        temperature.textContent = `${Math.round(day.temperature)} °C`;

        const description = document.createElement("p");
        description.className = "forecast-condition";
        description.textContent = day.description;

        dayCard.append(date, temperature, description);
        weatherForecast.append(dayCard);
    });
}

async function loadOwerriWeather() {
    const apiKey = window.OPENWEATHER_API_KEY;
    if (!apiKey) {
        showWeatherUnavailable("Add your domain-restricted OpenWeatherMap key in scripts/config.js.");
        return;
    }

    const query = `lat=${owerriCoordinates.latitude}&lon=${owerriCoordinates.longitude}&appid=${encodeURIComponent(apiKey)}&units=metric`;
    const currentUrl = `https://api.openweathermap.org/data/2.5/weather?${query}`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?${query}`;

    try {
        const [currentResponse, forecastResponse] = await Promise.all([
            fetch(currentUrl),
            fetch(forecastUrl)
        ]);
        const failedResponse = [currentResponse, forecastResponse].find(response => !response.ok);
        if (failedResponse) {
            throw new Error(getWeatherRequestError(failedResponse.status));
        }

        const [currentData, forecastData] = await Promise.all([
            currentResponse.json(),
            forecastResponse.json()
        ]);
        const current = currentData.main;
        const currentDescription = currentData.weather?.[0]?.description;
        const requiredValues = [current?.temp, current?.feels_like, current?.humidity, currentData.wind?.speed, currentData.dt];
        if (requiredValues.some(value => !Number.isFinite(Number(value))) || !currentDescription) {
            throw new Error("OpenWeatherMap returned incomplete current conditions.");
        }

        weatherFields.temperature.textContent = Number(current.temp).toFixed(1);
        weatherFields.condition.textContent = currentDescription;
        weatherFields.feelsLike.textContent = Number(current.feels_like).toFixed(1);
        weatherFields.humidity.textContent = Math.round(Number(current.humidity));
        weatherFields.wind.textContent = (Number(currentData.wind.speed) * 3.6).toFixed(1);
        const updatedAt = new Date(currentData.dt * 1000);
        const updatedTime = document.createElement("time");
        updatedTime.dateTime = updatedAt.toISOString();
        updatedTime.textContent = `${new Intl.DateTimeFormat("en-NG", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: owerriTimeZone
        }).format(updatedAt)} WAT`;
        weatherFields.updated.replaceChildren(updatedTime);

        const days = getThreeDayForecast(forecastData, Number(forecastData.city?.timezone));
        displayForecast(days);
        weatherStatus.textContent = "Current conditions updated from OpenWeatherMap.";
    } catch (error) {
        console.error("Unable to load Owerri weather:", error);
        const message = error instanceof TypeError
            ? "Could not reach OpenWeatherMap. Check your connection and that the key allows this website's domain."
            : error instanceof Error
                ? error.message
                : "Live weather is currently unavailable. Please try again later.";
        showWeatherUnavailable(message);
    }
}

function getMembershipName(level) {
    return level === 3 ? "Gold Membership" : "Silver Membership";
}

function shuffleMembers(members) {
    const shuffledMembers = [...members];
    for (let index = shuffledMembers.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffledMembers[index], shuffledMembers[randomIndex]] = [shuffledMembers[randomIndex], shuffledMembers[index]];
    }
    return shuffledMembers;
}

function createSpotlight(member) {
    const card = document.createElement("article");
    card.className = "spotlight";

    const imageContainer = document.createElement("div");
    imageContainer.className = "spotlight-image";
    const image = document.createElement("img");
    image.src = `images/${member.image}`;
    image.alt = `${member.name} logo`;
    image.loading = "lazy";
    imageContainer.append(image);

    const caption = document.createElement("div");
    caption.className = "spotlight-caption";

    const membership = document.createElement("p");
    membership.className = "spotlight-category";
    membership.textContent = getMembershipName(member.membership);

    const name = document.createElement("h3");
    name.textContent = member.name;

    const phone = document.createElement("p");
    const phoneLink = document.createElement("a");
    phoneLink.href = `tel:${member.phone}`;
    phoneLink.textContent = member.phone;
    phone.append("Phone: ", phoneLink);

    const address = document.createElement("p");
    address.textContent = `Address: ${member.address}`;

    const website = document.createElement("a");
    const websiteUrl = new URL(member.website);
    if (websiteUrl.protocol !== "http:" && websiteUrl.protocol !== "https:") {
        throw new Error(`Unsupported website URL for ${member.name}.`);
    }
    website.href = websiteUrl.href;
    website.target = "_blank";
    website.rel = "noopener noreferrer";
    website.textContent = "Visit website ↗";
    website.setAttribute("aria-label", `Visit ${member.name} website (opens in a new tab)`);

    caption.append(membership, name, phone, address, website);
    card.append(imageContainer, caption);
    return card;
}

async function loadMemberSpotlights() {
    try {
        const response = await fetch("data/members.json");
        if (!response.ok) {
            throw new Error(`Could not load chamber members (${response.status}).`);
        }

        const members = await response.json();
        if (!Array.isArray(members)) {
            throw new Error("Chamber member data must be a list.");
        }

        const eligibleMembers = members.filter(member =>
            (member.membership === 2 || member.membership === 3) &&
            member.name && member.image && member.phone && member.address && member.website
        );
        if (eligibleMembers.length < 2) {
            throw new Error("At least two complete gold or silver members are needed for spotlights.");
        }

        const selectedMembers = shuffleMembers(eligibleMembers).slice(0, Math.min(3, eligibleMembers.length));
        spotlightGrid.replaceChildren(...selectedMembers.map(createSpotlight));
    } catch (error) {
        console.error("Unable to load member spotlights:", error);
        const status = document.createElement("p");
        status.className = "spotlight-status";
        status.textContent = "Member spotlights are currently unavailable. Please try again later.";
        spotlightGrid.replaceChildren(status);
    }
}

loadOwerriWeather();
loadMemberSpotlights();
