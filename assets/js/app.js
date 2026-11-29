const form = document.querySelector("#preview-form");
const input = document.querySelector("#website-url");
const error = document.querySelector("#url-error");
const previewAreas = document.querySelectorAll(".preview-area");
const deviceButtons = document.querySelectorAll(".device-select");
const deviceToggles = document.querySelectorAll(".device-toggle");
const devices = document.querySelectorAll(".device");
const stage = document.querySelector(".device-stage");
const downloadButton = document.querySelector("#download-preview");
const downloadError = document.querySelector("#download-error");
const zoomOut = document.querySelector("#zoom-out");
const zoomIn = document.querySelector("#zoom-in");
const zoomReset = document.querySelector("#zoom-reset");
const zoomValue = document.querySelector("#zoom-value");
let zoom = 100;

function setZoom(value) {
  zoom = Math.max(50, Math.min(200, value));
  stage.style.setProperty("--stage-width", `max(${zoom}%, ${zoom * 7.6}px)`);
  zoomValue.textContent = `${zoom}%`;
  zoomOut.disabled = zoom === 50;
  zoomIn.disabled = zoom === 200;
  zoomReset.disabled = zoom === 100;
}

zoomOut.addEventListener("click", () => setZoom(zoom - 10));
zoomIn.addEventListener("click", () => setZoom(zoom + 10));
zoomReset.addEventListener("click", () => setZoom(100));
setZoom(zoom);

function resizePreview(area) {
  const width = Number(area.dataset.width);
  const scale = Math.min(1, area.clientWidth / width);
  const frame = area.querySelector("iframe");

  frame.style.transform = `scale(${scale})`;
}

const resizeObserver = new ResizeObserver((entries) => {
  for (const entry of entries) {
    resizePreview(entry.target);
  }
});

for (const area of previewAreas) {
  const frame = area.querySelector("iframe");
  frame.style.width = `${area.dataset.width}px`;
  frame.style.height = `${area.dataset.height}px`;
  resizeObserver.observe(area);
}

for (const button of deviceButtons) {
  button.addEventListener("click", () => {
    for (const device of devices) {
      device.classList.toggle("is-front", device.dataset.device === button.dataset.device);
    }
    for (const control of deviceButtons) {
      control.setAttribute("aria-pressed", String(control === button));
    }
  });
}

for (const toggle of deviceToggles) {
  toggle.addEventListener("click", () => {
    const deviceName = toggle.dataset.device;
    const device = [...devices].find((item) => item.dataset.device === deviceName);
    const select = [...deviceButtons].find((button) => button.dataset.device === deviceName);
    const isVisible = !device.hidden;

    device.hidden = isVisible;
    select.disabled = isVisible;
    toggle.textContent = isVisible ? "+" : "\u00d7";
    toggle.setAttribute("aria-label", `${isVisible ? "Restore" : "Remove"} ${deviceName} preview`);
    toggle.title = `${isVisible ? "Restore" : "Remove"} ${deviceName} preview`;
    stage.classList.toggle(`${deviceName}-hidden`, isVisible);

    if (isVisible && device.classList.contains("is-front")) {
      const next = [...deviceButtons].find((button) => !button.disabled);
      if (next) next.click();
      else {
        device.classList.remove("is-front");
        select.setAttribute("aria-pressed", "false");
      }
    }
  });
}

function showUrlError(message) {
  error.textContent = message;
  error.hidden = false;
  input.setAttribute("aria-invalid", "true");
  input.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = input.value.trim();
  let url;

  try {
    if (/\s/.test(value)) throw new TypeError("Whitespace is not allowed in a URL.");
    url = new URL(value.includes("://") ? value : `https://${value}`);
  } catch (exception) {
    if (!(exception instanceof TypeError)) throw exception;
    showUrlError("Enter a valid website address, such as example.com.");
    return;
  }

  if (url.protocol !== "https:" || url.username || url.password) {
    showUrlError("Enter a valid HTTPS address without a username or password.");
    return;
  }

  error.hidden = true;
  input.removeAttribute("aria-invalid");
  input.value = url.href;
  downloadButton.disabled = false;

  for (const area of previewAreas) {
    area.querySelector("iframe").src = url.href;
    area.classList.add("has-preview");
  }
});

function maskDevices(context, bounds) {
  context.beginPath();

  for (const device of devices) {
    if (device.hidden) continue;
    const rect = device.getBoundingClientRect();
    const x = rect.left - bounds.left;
    const y = rect.top - bounds.top;
    const radius = parseFloat(getComputedStyle(device).borderTopLeftRadius);
    context.roundRect(x, y, rect.width, rect.height, radius);

    if (device.classList.contains("desktop")) {
      const left = x + rect.width * 0.4;
      const width = rect.width * 0.2;
      const height = bounds.width * 0.07;
      context.moveTo(left + width * 0.36, y + rect.height);
      context.lineTo(left + width * 0.64, y + rect.height);
      context.lineTo(left + width * 0.72, y + rect.height + height * 0.8);
      context.lineTo(left + width, y + rect.height + height * 0.9);
      context.lineTo(left + width, y + rect.height + height);
      context.lineTo(left, y + rect.height + height);
      context.lineTo(left, y + rect.height + height * 0.9);
      context.lineTo(left + width * 0.28, y + rect.height + height * 0.8);
      context.closePath();
    }

    if (device.classList.contains("laptop")) {
      context.roundRect(x - rect.width * 0.04, y + rect.height, rect.width * 1.08, bounds.width * 0.015, [0, 0, bounds.width * 0.015, bounds.width * 0.015]);
    }
  }

  context.fill();
}

downloadButton.addEventListener("click", async () => {
  downloadError.hidden = true;

  if (!navigator.mediaDevices?.getDisplayMedia || !window.CropTarget) {
    downloadError.textContent = "Tab capture is not supported in this browser. Try a current version of Chrome or Edge.";
    downloadError.hidden = false;
    return;
  }

  downloadButton.disabled = true;
  let stream;
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;

  try {
    stream = await navigator.mediaDevices.getDisplayMedia({
      video: { cursor: "never" },
      audio: false,
      preferCurrentTab: true,
      selfBrowserSurface: "include",
      surfaceSwitching: "exclude",
    });

    const track = stream.getVideoTracks()[0];
    if (!track || typeof track.cropTo !== "function") {
      throw new Error("This browser does not support capturing a tab region.");
    }

    document.body.classList.add("is-capturing");
    for (const area of previewAreas) resizePreview(area);
    const cropTarget = await CropTarget.fromElement(stage);
    await track.cropTo(cropTarget);
    video.srcObject = stream;
    let timeout;
    try {
      await Promise.race([
        video.play(),
        new Promise((resolve, reject) => {
          timeout = setTimeout(() => reject(new Error("Timed out waiting for the shared tab.")), 8000);
        }),
      ]);
    } finally {
      clearTimeout(timeout);
    }

    const bounds = stage.getBoundingClientRect();
    if (!video.videoWidth || !video.videoHeight || Math.abs(video.videoWidth / video.videoHeight - bounds.width / bounds.height) > 0.02) {
      throw new Error("Could not capture the complete device lineup. Try again with this tab selected.");
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not create the download image.");

    context.drawImage(video, 0, 0);
    context.globalCompositeOperation = "destination-in";
    context.scale(canvas.width / bounds.width, canvas.height / bounds.height);
    maskDevices(context, bounds);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.95));
    if (!blob || blob.type !== "image/webp") throw new Error("This browser could not create a WebP image.");

    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = "responsive-preview.webp";
    link.click();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  } catch (exception) {
    if (exception.name === "NotAllowedError") {
      downloadError.textContent = "Tab sharing was cancelled or denied. Select this tab to download the image.";
    } else {
      downloadError.textContent = `Could not download the preview: ${exception.message} Make sure you select this tab.`;
    }
    downloadError.hidden = false;
  } finally {
    if (stream) {
      for (const track of stream.getTracks()) track.stop();
    }
    video.srcObject = null;
    document.body.classList.remove("is-capturing");
    downloadButton.disabled = false;
  }
});
