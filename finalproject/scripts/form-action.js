export function initFormAction() {
    const target = document.querySelector("#submission-details");

    if (!target) {
        return;
    }

    // Form values arrive in the page URL because this demo does not use a server.
    const params = new URLSearchParams(location.search);
    const fields = [
        ["Name", "name"],
        ["Email", "email"],
        ["Recommended place", "place"],
        ["Message", "message"]
    ];

    fields.forEach(([label, key]) => {
        const row = document.createElement("div");
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");

        dt.textContent = label;
        dd.textContent = params.get(key) || "Not provided";

        row.append(dt, dd);
        target.append(row);
    });
}
