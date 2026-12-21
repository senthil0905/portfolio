document.addEventListener("DOMContentLoaded", () => {
    const form = document.forms["contact-form"];
    const msg = document.getElementById("msg");
    const submitButton = form.querySelector('button[type="submit"]');
    const buttonText = submitButton.querySelector(".button-text");
    const dotSpinner = submitButton.querySelector(".dot-spinner");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        submitButton.classList.add("loading");
        buttonText.style.opacity = "0";
        dotSpinner.style.opacity = "1";
        msg.innerHTML = "";

        const formData = new FormData(form);
        const name = formData.get("Name");
        const email = formData.get("Email");
        const message = formData.get("Message");

        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, message }),
            });
            const result = await response.json();

            if (result.success) {
                msg.innerHTML = "Message sent successfully! I'll get back to you soon.";
                msg.style.color = "#64ffda";
                form.reset();
            } else {
                msg.innerHTML = "Error: " + (result.error || "Failed to send. Please try again.");
                msg.style.color = "#ff6b6b";
            }
        } catch (error) {
            console.error("Contact Error:", error);
            msg.innerHTML = "Failed to send. Please try again later.";
            msg.style.color = "#ff6b6b";
        } finally {
            submitButton.classList.remove("loading");
            buttonText.style.opacity = "1";
            dotSpinner.style.opacity = "0";
            setTimeout(() => {
                msg.innerHTML = "";
            }, 5000);
        }
    });
});