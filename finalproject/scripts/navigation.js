const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-nav");

// Keep the mobile menu button and navigation state in sync for accessibility.
if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    });
}

const currentPage = location.pathname.split("/").pop() || "index.html";

// Mark the link for the page currently open in the browser.
document.querySelectorAll("#primary-nav a").forEach((link) => {
    if (link.getAttribute("href") === currentPage) {
        link.setAttribute("aria-current", "page");
    }
});

const currentYear = document.querySelector("#year");
const lastModified = document.querySelector("#last-modified");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

if (lastModified) {
    lastModified.textContent = new Date(document.lastModified).toLocaleString();
}
