// Store the submission time in the hidden form field.
const membershipForm = document.querySelector(".membership-form");
const timestampField = document.querySelector("#timestamp");

if (membershipForm && timestampField) {
    timestampField.value = new Date().toISOString();
    membershipForm.addEventListener("submit", () => {
        timestampField.value = new Date().toISOString();
    });
}

// Open and close the native membership-benefit dialogs.
document.querySelectorAll("[data-dialog]").forEach((button) => {
    button.addEventListener("click", () => {
        const dialog = document.getElementById(button.dataset.dialog);
        if (dialog) dialog.showModal();
    });
});

document.querySelectorAll(".benefits-dialog").forEach((dialog) => {
    const closeButton = dialog.querySelector(".dialog-close");
    closeButton?.addEventListener("click", () => dialog.close());

    // Also close when the user clicks the shaded backdrop.
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });
});
