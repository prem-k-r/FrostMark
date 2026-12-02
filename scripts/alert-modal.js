/* Frostmark — Liquid Glass Alert & Confirm Modal */

(function setupCustomModal() {
  if (document.getElementById("prompt-modal-container")) return;

  const blurOverlay = document.createElement("div");
  blurOverlay.id = "prompt-modal-blur";

  const modalContainer = document.createElement("div");
  modalContainer.id = "prompt-modal-container";
  modalContainer.className = "glass-elevated";

  const modalBox = document.createElement("div");
  modalBox.id = "prompt-modal-box";

  const messageElement = document.createElement("p");
  messageElement.id = "prompt-modal-message";

  const buttonContainer = document.createElement("div");
  buttonContainer.id = "prompt-modal-buttons";

  modalBox.appendChild(messageElement);
  modalBox.appendChild(buttonContainer);
  modalContainer.appendChild(modalBox);
  document.body.appendChild(blurOverlay);
  document.body.appendChild(modalContainer);
})();

function alertPrompt(message, isAlert = true, okText, cancelText) {
  return new Promise((resolve) => {
    const modalContainer = document.getElementById("prompt-modal-container");
    const blurOverlay = document.getElementById("prompt-modal-blur");
    const messageElement = document.getElementById("prompt-modal-message");
    const buttonContainer = document.getElementById("prompt-modal-buttons");

    messageElement.innerHTML = "";
    String(message)
      .split("\n")
      .forEach((line, index) => {
        if (index > 0) messageElement.appendChild(document.createElement("br"));
        messageElement.appendChild(document.createTextNode(line));
      });

    buttonContainer.innerHTML = "";

    const resolvedOk = okText || (isAlert ? t("okText") : t("yesText"));
    const resolvedCancel = cancelText || t("noText");

    const okButton = document.createElement("button");
    okButton.type = "button";
    okButton.textContent = resolvedOk;
    okButton.classList.add("prompt-modal-button", "prompt-modal-ok");
    okButton.onclick = () => closeModal(true);
    buttonContainer.appendChild(okButton);

    let cancelButton = null;
    if (!isAlert) {
      cancelButton = document.createElement("button");
      cancelButton.type = "button";
      cancelButton.textContent = resolvedCancel;
      cancelButton.classList.add("prompt-modal-button", "prompt-modal-cancel");
      cancelButton.onclick = () => closeModal(false);
      buttonContainer.appendChild(cancelButton);
    }

    modalContainer.style.display = "flex";
    blurOverlay.style.display = "block";
    okButton.focus();

    function handleKeydown(event) {
      if (event.key === "Enter") {
        event.preventDefault();
        if (document.activeElement === cancelButton) closeModal(false);
        else closeModal(true);
      } else if (event.key === "Escape") {
        event.preventDefault();
        closeModal(isAlert ? undefined : false);
      } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        const buttons = buttonContainer.querySelectorAll("button");
        if (buttons.length > 1) {
          event.preventDefault();
          const idx = [...buttons].indexOf(document.activeElement);
          const next = (idx + 1) % buttons.length;
          buttons[next].focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeydown);

    function closeModal(result) {
      modalContainer.style.display = "none";
      blurOverlay.style.display = "none";
      document.removeEventListener("keydown", handleKeydown);
      resolve(result);
    }
  });
}

function confirmPrompt(message, okText, cancelText) {
  return alertPrompt(message, false, okText, cancelText);
}
