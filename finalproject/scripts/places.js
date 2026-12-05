const KEY = "eph-saved-places";

// Reading saved places should never stop the rest of the page from working.
function readSaved() {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (error) {
        console.warn("Could not read saved places", error);
        return [];
    }
}

function writeSaved(ids) {
    try {
        localStorage.setItem(KEY, JSON.stringify(ids));
    } catch (error) {
        console.warn("Could not save places", error);
    }
}

function safe(value = "") {
    // Keep JSON data from introducing HTML when it is used in generated cards.
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[character]));
}

function card(place, saved) {
    const isSaved = saved.includes(place.id);

    return `
        <article class="place-card">
            <img src="${safe(place.image)}" alt="${safe(place.imageAlt)}" loading="lazy">
            <div class="place-card-content">
                <span class="pill">${safe(place.category)}</span>
                <h2>${safe(place.name)}</h2>
                <p class="place-meta">📍 ${safe(place.location)}</p>
                <p>${safe(place.description)}</p>
                <p class="place-meta">Best for: ${safe(place.bestFor)}</p>
                <div class="card-actions">
                    <button class="small-button details" data-id="${place.id}" type="button">
                        View details
                    </button>
                    <button class="small-button save" data-id="${place.id}" type="button"
                        aria-pressed="${isSaved}">
                        ${isSaved ? "♥ Saved" : "♡ Save"}
                    </button>
                </div>
            </div>
        </article>
    `;
}

export async function initPlaces() {
    const grid = document.querySelector("#places-grid");

    if (!grid) {
        return;
    }

    const status = document.querySelector("#results-status");
    const errorBox = document.querySelector("#places-error");
    const search = document.querySelector("#search-places");
    const filter = document.querySelector("#category-filter");
    const savedOnly = document.querySelector("#saved-only");
    const dialog = document.querySelector("#place-dialog");
    let places = [];

    function render() {
        const term = search.value.trim().toLowerCase();
        const category = filter.value;
        const saved = readSaved();

        // A place is shown only when it matches every active filter.
        const shown = places.filter((place) => {
            const searchableText = [
                place.name,
                place.location,
                place.description
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(term);
            const matchesCategory = category === "all" || place.category === category;
            const matchesSaved = !savedOnly.checked || saved.includes(place.id);

            return matchesSearch && matchesCategory && matchesSaved;
        });

        grid.innerHTML = shown.map((place) => card(place, saved)).join("");
        status.textContent =
            `Showing ${shown.length} of ${places.length} places · ${saved.length} saved`;
    }

    try {
        // The place list comes from a local JSON file rather than a remote API.
        const response = await fetch("data/places.json");

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        places = await response.json();

        if (!Array.isArray(places)) {
            throw new Error("Invalid data");
        }

        const categories = [...new Set(places.map((place) => place.category))].sort();

        categories.forEach((category) => {
            const option = document.createElement("option");
            option.value = category;
            option.textContent = category;
            filter.append(option);
        });

        render();
    } catch (error) {
        console.error("Attraction data failed to load:", error);
        status.textContent = "Places could not be loaded.";
        errorBox.hidden = false;
    } finally {
        grid.setAttribute("aria-busy", "false");
    }

    [search, filter, savedOnly].forEach((element) => {
        element.addEventListener("input", render);
    });

    grid.addEventListener("click", (event) => {
        const button = event.target.closest("button");

        if (!button) {
            return;
        }

        const id = Number(button.dataset.id);
        const place = places.find((item) => item.id === id);

        if (!place) {
            return;
        }

        if (button.classList.contains("save")) {
            const saved = readSaved();
            // Save or remove the place using its ID, while keeping the rest intact.
            const updatedSaved = saved.includes(id)
                ? saved.filter((savedId) => savedId !== id)
                : [...saved, id];

            writeSaved(updatedSaved);
            render();
        }

        if (button.classList.contains("details")) {
            document.querySelector("#dialog-image").src = place.image;
            document.querySelector("#dialog-image").alt = place.imageAlt;
            document.querySelector("#dialog-category").textContent = place.category;
            document.querySelector("#dialog-title").textContent = place.name;
            document.querySelector("#dialog-location").textContent = `📍 ${place.location}`;
            document.querySelector("#dialog-description").textContent = place.description;
            document.querySelector("#dialog-note").textContent = place.note;
            dialog.showModal();
        }
    });

    dialog?.querySelector(".dialog-close")?.addEventListener("click", () => {
        dialog.close();
    });

    dialog?.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
}
