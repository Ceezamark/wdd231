const resultContainer = document.querySelector("#application-result");
const params = new URLSearchParams(window.location.search);

const fields = [
    ["First name", "first-name"],
    ["Last name", "last-name"],
    ["Email address", "email"],
    ["Mobile phone", "phone"],
    ["Business/organization", "organization"],
    ["Membership level", "membership"],
    ["Organizational title", "organization-title"],
    ["Description", "description"],
    ["Application submitted", "timestamp"]
];

const membershipNames = {
    np: "NP Membership",
    bronze: "Bronze Membership",
    silver: "Silver Membership",
    gold: "Gold Membership"
};

if (resultContainer) {
    resultContainer.replaceChildren();
    const list = document.createElement("dl");
    list.className = "application-summary";

    let hasApplicationData = false;
    fields.forEach(([label, key]) => {
        const value = params.get(key);
        if (!value) return;
        hasApplicationData = true;

        const term = document.createElement("dt");
        term.textContent = label;
        const detail = document.createElement("dd");
        detail.textContent = key === "membership" ? (membershipNames[value] || value)
            : key === "timestamp" ? formatTimestamp(value) : value;
        list.append(term, detail);
    });

    if (hasApplicationData) {
        resultContainer.append(list);
    } else {
        const message = document.createElement("p");
        message.textContent = "No application details were found in this page address. Please return to the Join page and submit the form.";
        resultContainer.append(message);
    }
}

function formatTimestamp(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

// Populate the footer details used across the site.
const year = document.querySelector("#current-year");
const modified = document.querySelector("#last-modified");
if (year) year.textContent = new Date().getFullYear();
if (modified) modified.textContent = document.lastModified;
