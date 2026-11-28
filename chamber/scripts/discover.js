import { places } from "../data/places.mjs";

const placesGrid = document.querySelector("#places-grid");

function showLastVisit() {
    const visitMessage = document.querySelector("#visit-message");
    const storageKey = "owerriChamberDiscoverLastVisit";
    const now = Date.now();

    try {
        const previousVisit = localStorage.getItem(storageKey);

        if (previousVisit === null) {
            visitMessage.textContent = "Welcome! Let us know if you have any questions.";
        } else {
            const previousTimestamp = Number(previousVisit);
            if (!Number.isFinite(previousTimestamp) || previousTimestamp < 0 || previousTimestamp > now) {
                throw new RangeError("The stored discover-page visit date is invalid.");
            }

            const daysSinceVisit = Math.floor((now - previousTimestamp) / 86400000);

            if (daysSinceVisit < 1) {
                visitMessage.textContent = "Back so soon! Awesome!";
            } else {
                const dayLabel = daysSinceVisit === 1 ? "day" : "days";
                visitMessage.textContent = `You last visited ${daysSinceVisit} ${dayLabel} ago.`;
            }
        }

        localStorage.setItem(storageKey, now.toString());
    } catch (error) {
        console.error("Could not read or store the discover-page visit date:", error);
        visitMessage.textContent = "Your visit history is unavailable in this browser.";
    }
}

function createPlaceCard(place, index) {
    const card = document.createElement("article");
    card.className = `discover-card discover-card--${index + 1}`;

    const heading = document.createElement("h2");
    heading.textContent = place.title;

    const figure = document.createElement("figure");
    const image = document.createElement("img");
    image.src = place.image;
    image.alt = place.imageAlt;
    image.width = 300;
    image.height = 200;
    image.loading = "lazy";
    image.decoding = "async";

    const caption = document.createElement("figcaption");
    const sourceLink = document.createElement("a");
    sourceLink.href = place.sourceUrl;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = `${place.creator} · ${place.license}`;

    caption.append("Photo: ", sourceLink);
    figure.append(image, caption);

    const address = document.createElement("address");
    address.textContent = place.address;

    const description = document.createElement("p");
    description.className = "discover-card-description";
    description.textContent = place.description;

    const learnMore = document.createElement("button");
    learnMore.className = "learn-more";
    learnMore.type = "button";
    learnMore.textContent = "Learn more";
    learnMore.setAttribute("aria-label", `Learn more about ${place.title}`);
    learnMore.addEventListener("click", () => {
        window.open(place.mapUrl, "_blank", "noopener,noreferrer");
    });

    card.append(heading, figure, address, description, learnMore);
    return card;
}

function displayPlaces() {
    placesGrid.replaceChildren(...places.map(createPlaceCard));
}

showLastVisit();
displayPlaces();
