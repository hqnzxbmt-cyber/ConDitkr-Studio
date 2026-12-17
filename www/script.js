
"use strict";

/* =================================
   CONDITKR STUDIO - JAVASCRIPT
================================= */

let currentFile = null;
let currentType = "";
let imageElement = null;
let videoElement = null;
let audioElement = null;

let imageSettings = {
  rotation: 0,
  flip: false,
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  blur: 0,
  sepia: 0,
  invert: 0
};

const $ = id => document.getElementById(id);

function notify(message) {
  alert("ConDitkr Studio\n\n" + message);
}

/* =================================
   IMPORT MEDIA
================================= */

function loadMedia(input, type) {
  const file = input.files && input.files[0];
  if (!file) return;

  currentFile = file;
  currentType = type;

  const url = URL.createObjectURL(file);
  const preview = $("preview");

  if (!preview) return;

  preview.innerHTML = "";

  if (type === "image") {
    imageElement = document.createElement("img");
    imageElement.src = url;
    imageElement.alt = "Image preview";

    imageElement.onload = () => {
      applyImageSettings();
    };

    preview.appendChild(imageElement);
  }

  if (type === "video") {
    videoElement = document.createElement("video");
    videoElement.src = url;
    videoElement.controls = true;
    videoElement.playsInline = true;
    preview.appendChild(videoElement);
  }

  if (type === "audio") {
    audioElement = document.createElement("audio");
    audioElement.src = url;
    audioElement.controls = true;
    preview.appendChild(audioElement);
  }
}

$("photoInput")?.addEventListener("change", function () {
  loadMedia(this, "image");
});

$("videoInput")?.addEventListener("change", function () {
  loadMedia(this, "video");
});

$("audioInput")?.addEventListener("change", function () {
  loadMedia(this, "audio");
});

/* =================================
   IMAGE FILTERS
================================= */

function applyImageSettings() {
  if (!imageElement) return;

  const s = imageSettings;

  imageElement.style.filter = `
    brightness(${s.brightness}%)
    contrast(${s.contrast}%)
    saturate(${s.saturate}%)
    grayscale(${s.grayscale}%)
    blur(${s.blur}px)
    sepia(${s.sepia}%)
    invert(${s.invert}%)
  `;

  imageElement.style.transform =
    `rotate(${s.rotation}deg) scaleX(${s.flip ? -1 : 1})`;
}

function resetImage() {
  imageSettings = {
    rotation: 0,
    flip: false,
    brightness: 100,
    contrast: 100,
    saturate: 100,
    grayscale: 0,
    blur: 0,
    sepia: 0,
    invert: 0
  };

  applyImageSettings();
}

/* =================================
   PHOTO TOOLS
================================= */

function tool(action) {
  if (action === "info") {
    notify("ConDitkr Studio v1.0");
    return;
  }

  if (action === "help") {
    notify("Import media terlebih dahulu untuk menggunakan editor.");
    return;
  }

  if (action === "clear") {
    clearMedia();
    return;
  }

  if (action === "save" || action === "download") {
    exportImage();
    return;
  }

  if (action === "reset" || action === "videoReset") {
    resetImage();
    return;
  }

  if (action === "fullscreen") {
    $("preview")?.requestFullscreen?.();
    return;
  }

  if (action === "videoFullscreen") {
    videoElement?.requestFullscreen?.();
    return;
  }

  if (action.startsWith("video")) {
    videoTool(action);
    return;
  }

  if (!imageElement) {
    notify("Import foto terlebih dahulu!");
    return;
  }

  switch (action) {
    case "rotate":
      imageSettings.rotation += 90;
      break;

    case "flip":
    case "mirror":
      imageSettings.flip = !imageSettings.flip;
      break;

    case "brightness":
      imageSettings.brightness =
        imageSettings.brightness >= 150
          ? 50
          : imageSettings.brightness + 25;
      break;

    case "contrast":
      imageSettings.contrast =
        imageSettings.contrast >= 175
          ? 50
          : imageSettings.contrast + 25;
      break;

    case "saturate":
      imageSettings.saturate =
        imageSettings.saturate >= 200
          ? 0
          : imageSettings.saturate + 50;
      break;

    case "grayscale":
      imageSettings.grayscale =
        imageSettings.grayscale === 100 ? 0 : 100;
      break;

    case "blur":
      imageSettings.blur =
        imageSettings.blur >= 5 ? 0 : imageSettings.blur + 1;
      break;

    case "sepia":
    case "vintage":
      imageSettings.sepia =
        imageSettings.sepia === 100 ? 0 : 100;
      break;

    case "invert":
      imageSettings.invert =
        imageSettings.invert === 100 ? 0 : 100;
      break;

    case "crop":
      notify("Crop bebas belum tersedia. Gunakan editor gambar lanjutan.");
      return;

    case "resize":
      notify("Resize belum diimplementasikan.");
      return;

    case "watermark":
      notify("Gunakan fitur Add Text untuk menambahkan watermark.");
      return;

    case "border":
      imageElement.style.border = "8px solid #bd42ff";
      return;

    case "sharpen":
    case "posterize":
      notify("Filter ini belum tersedia pada versi dasar.");
      return;

    default:
      notify("Tools belum tersedia.");
      return;
  }

  applyImageSettings();
}

/* =================================
   EXPORT IMAGE
================================= */

function createEditedCanvas() {
  if (!imageElement || !imageElement.complete) {
    notify("Import foto terlebih dahulu!");
    return null;
  }

  const w = imageElement.naturalWidth;
  const h = imageElement.naturalHeight;

  if (!w || !h) return null;

  const rotated = Math.abs(imageSettings.rotation % 180) === 90;

  const canvas = document.createElement("canvas");
  canvas.width = rotated ? h : w;
  canvas.height = rotated ? w : h;

  const ctx = canvas.getContext("2d");

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(imageSettings.rotation * Math.PI / 180);

  ctx.scale(imageSettings.flip ? -1 : 1, 1);

  const s = imageSettings;

  ctx.filter = `
    brightness(${s.brightness}%)
    contrast(${s.contrast}%)
    saturate(${s.saturate}%)
    grayscale(${s.grayscale}%)
    blur(${s.blur}px)
    sepia(${s.sepia}%)
    invert(${s.invert}%)
  `;

  ctx.drawImage(imageElement, -w / 2, -h / 2, w, h);

  ctx.filter = "none";

  return canvas;
}

function exportImage() {
  const canvas = createEditedCanvas();
  if (!canvas) {
    notify("Tidak ada foto untuk diekspor.");
    return;
  }

  canvas.toBlob(blob => {
    if (!blob) {
      notify("Gagal membuat gambar.");
      return;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ConDitkr-Edited.png";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }, "image/png");
}

/* =================================
   ADD TEXT
================================= */

function addText() {
  const text = $("overlayText")?.value?.trim();

  if (!text) {
    notify("Masukkan teks terlebih dahulu!");
    return;
  }

  const canvas = createEditedCanvas();
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const size = Math.max(24, canvas.width * 0.045);

  ctx.font = `bold ${size}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.lineWidth = Math.max(2, size / 12);
  ctx.strokeStyle = "#000000";
  ctx.fillStyle = "#ffffff";

  ctx.strokeText(text, canvas.width / 2, canvas.height / 2);
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const result = new Image();
  result.src = canvas.toDataURL("image/png");

  result.onload = () => {
    imageElement = result;
    imageSettings = {
      rotation: 0,
      flip: false,
      brightness: 100,
      contrast: 100,
      saturate: 100,
      grayscale: 0,
      blur: 0,
      sepia: 0,
      invert: 0
    };

    $("preview").innerHTML = "";
    $("preview").appendChild(result);
  };
}

/* =================================
   VIDEO TOOLS
================================= */

function videoTool(action) {
  if (!videoElement) {
    notify("Import video terlebih dahulu!");
    return;
  }

  switch (action) {
    case "videoPlay":
      videoElement.play().catch(() =>
        notify("Video tidak dapat diputar.")
      );
      break;

    case "videoPause":
      videoElement.pause();
      break;

    case "videoMute":
      videoElement.muted = !videoElement.muted;
      break;

    case "videoDownload": {
      const link = document.createElement("a");
      link.href = videoElement.src;
      link.download = "ConDitkr-Video";
      link.click();
      break;
    }

    case "videoSpeed":
      videoElement.playbackRate =
        videoElement.playbackRate >= 2
          ? 0.5
          : videoElement.playbackRate + 0.5;
      break;

    case "videoLoop":
      videoElement.loop = !videoElement.loop;
      break;

    case "videoVolume":
      videoElement.volume =
        videoElement.volume >= 1
          ? 0
          : Math.min(1, videoElement.volume + 0.25);
      break;

    case "videoSnapshot": {
      const canvas = document.createElement("canvas");
      canvas.width = videoElement.videoWidth;
      canvas.height = videoElement.videoHeight;

      if (!canvas.width || !canvas.height) {
        notify("Tunggu sampai video siap.");
        return;
      }

      canvas.getContext("2d").drawImage(
        videoElement, 0, 0, canvas.width, canvas.height
      );

      canvas.toBlob(blob => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "ConDitkr-Snapshot.png";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 3000);
      });

      break;
    }

    default:
      notify("Fitur video belum tersedia.");
  }
}

/* =================================
   TEXT TO VOICE
================================= */

let availableVoices = [];

function loadVoices() {
  if (!("speechSynthesis" in window)) {
    $("voiceStatus").textContent =
      "Browser atau perangkat tidak mendukung Text to Voice.";
    return;
  }

  availableVoices = speechSynthesis.getVoices();

  const select = $("voiceSelect");
  if (!select) return;

  select.innerHTML = "";

  availableVoices.forEach((voice, index) => {
    const option = document.createElement("option");

    option.value = index;
    option.textContent =
      `${voice.name} (${voice.lang})`;

    select.appendChild(option);
  });

  $("voiceStatus").textContent =
    availableVoices.length + " suara tersedia di perangkat.";
}

if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

function speakText() {
  const text = $("voiceText")?.value || "";

  if (!text.trim()) {
    notify("Masukkan teks terlebih dahulu!");
    return;
  }

  if (!("speechSynthesis" in window)) {
    notify("Text to Voice tidak didukung perangkat ini.");
    return;
  }

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  const voiceIndex = Number($("voiceSelect")?.value);
  if (availableVoices[voiceIndex]) {
    utterance.voice = availableVoices[voiceIndex];
  }

  utterance.rate = Number($("voiceRate")?.value || 1);
  utterance.pitch = Number($("voicePitch")?.value || 1);

  utterance.onstart = () => {
    $("voiceStatus").textContent = "Sedang berbicara...";
  };

  utterance.onend = () => {
    $("voiceStatus").textContent = "Selesai berbicara.";
  };

  utterance.onerror = event => {
    $("voiceStatus").textContent =
      "Terjadi kesalahan suara: " + event.error;
  };

  speechSynthesis.speak(utterance);
}

function pauseSpeech() {
  if ("speechSynthesis" in window) speechSynthesis.pause();
}

function resumeSpeech() {
  if ("speechSynthesis" in window) speechSynthesis.resume();
}

function stopSpeech() {
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  $("voiceStatus").textContent = "Suara dihentikan.";
}

/* =================================
   SHARE MEDIA
================================= */

async function shareMedia() {
  const canvas = createEditedCanvas();

  if (!canvas) {
    notify("Import foto terlebih dahulu!");
    return;
  }

  canvas.toBlob(async blob => {
    if (!blob) return;

    const file = new File(
      [blob],
      "ConDitkr-Edited.png",
      { type: "image/png" }
    );

    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "ConDitkr Studio"
        });
      } else {
        exportImage();
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        notify("Berbagi tidak berhasil.");
      }
    }
  }, "image/png");
}

/* =================================
   WALLPAPER / IMPORT
================================= */

function setWallpaper() {
  notify(
    "Gambar akan diekspor. Setelah tersimpan, buka galeri Android dan pilih Jadikan Wallpaper."
  );
  exportImage();
}

function importToApp() {
  $("photoInput")?.click();
}

/* =================================
   CLEAR MEDIA
================================= */

function clearMedia() {
  $("preview").innerHTML =
    "<p>Preview media akan muncul di sini</p>";

  imageElement = null;
  videoElement = null;
  audioElement = null;
  currentFile = null;
  currentType = "";

  $("photoInput").value = "";
  $("videoInput").value = "";
  $("audioInput").value = "";

  resetImage();
}

/* =================================
   THEME
================================= */

function toggleTheme() {
  document.body.classList.toggle("light-mode");

  const btn = $("themeBtn");
  if (btn) {
    btn.textContent =
      document.body.classList.contains("light-mode")
        ? "☀️"
        : "🌙";
  }
}

console.log("ConDitkr Studio berhasil dimuat.");
