const BACKEND = (
  typeof CONFIG !== "undefined" &&
  typeof CONFIG.BACKEND_URL === "string"
) ? CONFIG.BACKEND_URL.replace(/\/$/, "") : "";

const form = document.querySelector("#inquiry-form");
const statusElement = document.querySelector("#form-status");
const submitButton = form.querySelector("button[type='submit']");

function mailtoFallback(payload) {
  const subject = encodeURIComponent(`${payload.topic} teaching inquiry`);
  const body = encodeURIComponent(
    `Name: ${payload.name}\n` +
    `Email: ${payload.email}\n` +
    `Organization: ${payload.organization || "Not provided"}\n\n` +
    payload.message
  );
  return `mailto:mhendricks1290@gmail.com?subject=${subject}&body=${body}`;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = Object.fromEntries(new FormData(form).entries());
  submitButton.disabled = true;
  statusElement.textContent = "Sending...";

  if (!BACKEND) {
    statusElement.textContent = "Opening your email client instead.";
    window.location.href = mailtoFallback(payload);
    submitButton.disabled = false;
    return;
  }

  try {
    const response = await fetch(`${BACKEND}/api/inquiries`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(7000),
    });

    if (!response.ok) {
      throw new Error(`Inquiry service returned ${response.status}`);
    }

    form.reset();
    statusElement.textContent = "Received. I’ll reply soon.";
  } catch (error) {
    console.warn(error);
    statusElement.innerHTML =
      `The private form service is unavailable. ` +
      `<a href="${mailtoFallback(payload)}">Send this inquiry by email.</a>`;
  } finally {
    submitButton.disabled = false;
  }
});

window.addEventListener("DOMContentLoaded", () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }
});
