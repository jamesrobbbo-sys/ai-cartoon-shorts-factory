const canvas = document.getElementById("sceneCanvas");
const ctx = canvas.getContext("2d");
const backgroundInput = document.getElementById("backgroundInput");
const characterInput = document.getElementById("characterInput");
const audioInput = document.getElementById("audioInput");
const audioPlayer = document.getElementById("audioPlayer");
const characterSelect = document.getElementById("characterSelect");
const xInput = document.getElementById("xInput");
const yInput = document.getElementById("yInput");
const scaleInput = document.getElementById("scaleInput");
const presetSelect = document.getElementById("presetSelect");
const removeCharacterBtn = document.getElementById("removeCharacterBtn");
const cameraZoomInput = document.getElementById("cameraZoomInput");
const captionStart = document.getElementById("captionStart");
const captionEnd = document.getElementById("captionEnd");
const captionText = document.getElementById("captionText");
const addCaptionBtn = document.getElementById("addCaptionBtn");
const captionList = document.getElementById("captionList");
const previewBtn = document.getElementById("previewBtn");
const stopBtn = document.getElementById("stopBtn");
const timeReadout = document.getElementById("timeReadout");

function makeId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const state = {
  background: null,
  characters: [],
  selectedId: null,
  captions: [
    { id: makeId(), start: 0, end: 2.8, text: "Twinkle, twinkle, little star" },
    { id: makeId(), start: 3, end: 5.8, text: "Cartoon friends sing from afar" }
  ],
  playing: false,
  startTime: 0,
  previewTime: 0,
  drag: null
};

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

function selectedCharacter() {
  return state.characters.find((character) => character.id === state.selectedId) || null;
}

function syncCharacterControls() {
  characterSelect.innerHTML = "";
  if (state.characters.length === 0) {
    const emptyOption = document.createElement("option");
    emptyOption.textContent = "No characters yet";
    characterSelect.append(emptyOption);
  } else {
    state.characters.forEach((character) => {
      const option = document.createElement("option");
      option.value = character.id;
      option.textContent = character.name;
      characterSelect.append(option);
    });
  }

  const character = selectedCharacter();
  characterSelect.value = character?.id || "";
  xInput.value = character ? Math.round(character.x) : "";
  yInput.value = character ? Math.round(character.y) : "";
  scaleInput.value = character?.scale || 1;
  presetSelect.value = character?.preset || "none";

  const disabled = !character;
  [characterSelect, xInput, yInput, scaleInput, presetSelect, removeCharacterBtn].forEach((control) => {
    control.disabled = disabled;
  });
}

function drawPlaceholderBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, "#a7dcff");
  sky.addColorStop(0.62, "#fff3b0");
  sky.addColorStop(1, "#9de2b5");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#ffffff";
  ctx.globalAlpha = 0.8;
  [{ x: 160, y: 270 }, { x: 760, y: 410 }, { x: 430, y: 760 }].forEach((cloud) => {
    ctx.beginPath();
    ctx.arc(cloud.x, cloud.y, 74, 0, Math.PI * 2);
    ctx.arc(cloud.x + 76, cloud.y + 14, 58, 0, Math.PI * 2);
    ctx.arc(cloud.x - 82, cloud.y + 18, 52, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  ctx.fillStyle = "#39404f";
  ctx.font = "700 48px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Upload a cartoon background", canvas.width / 2, 980);
}

function drawCoverImage(img) {
  const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
  const width = img.width * scale;
  const height = img.height * scale;
  ctx.drawImage(img, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
}

function animationValues(character, time) {
  const values = { x: character.x, y: character.y, rotation: 0, scaleX: 1, scaleY: 1, alpha: 1, mouthOpen: false };
  const beat = Math.sin(time * Math.PI * 2);

  if (character.preset === "bounce") {
    values.y -= Math.abs(beat) * 48;
    values.scaleY = 1 - Math.abs(beat) * 0.05;
  }

  if (character.preset === "clap") {
    values.rotation = beat * 0.09;
    values.scaleX = 1 + Math.abs(beat) * 0.05;
  }

  if (character.preset === "dance") {
    values.x += beat * 48;
    values.rotation = beat * 0.08;
  }

  if (character.preset === "blink") {
    values.alpha = Math.sin(time * 7) > 0.92 ? 0.35 : 1;
  }

  if (character.preset === "mouth") {
    values.mouthOpen = Math.sin(time * 12) > 0;
  }

  return values;
}

function drawCharacter(character, time) {
  const values = animationValues(character, time);
  const width = character.image.width * character.scale;
  const height = character.image.height * character.scale;

  ctx.save();
  ctx.globalAlpha = values.alpha;
  ctx.translate(values.x, values.y);
  ctx.rotate(values.rotation);
  ctx.scale(values.scaleX, values.scaleY);
  ctx.drawImage(character.image, -width / 2, -height / 2, width, height);

  if (character.preset === "clap") {
    drawToyArms(width, height, time);
  }

  if (values.mouthOpen) {
    drawMouth(width, height);
  }

  if (state.selectedId === character.id && !state.playing) {
    ctx.strokeStyle = "#f7b32b";
    ctx.lineWidth = 6;
    ctx.setLineDash([18, 12]);
    ctx.strokeRect(-width / 2, -height / 2, width, height);
  }
  ctx.restore();
}

function drawToyArms(width, height, time) {
  const clap = Math.abs(Math.sin(time * Math.PI * 4));
  ctx.strokeStyle = "#f7b32b";
  ctx.lineWidth = Math.max(16, width * 0.05);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-width * 0.32, -height * 0.03);
  ctx.lineTo(-width * (0.62 - clap * 0.22), -height * 0.23);
  ctx.moveTo(width * 0.32, -height * 0.03);
  ctx.lineTo(width * (0.62 - clap * 0.22), -height * 0.23);
  ctx.stroke();
}

function drawMouth(width, height) {
  ctx.fillStyle = "rgba(40, 24, 32, 0.82)";
  ctx.beginPath();
  ctx.ellipse(0, height * 0.16, Math.max(18, width * 0.09), Math.max(12, height * 0.045), 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCaptions(time) {
  const activeCaption = state.captions.find((caption) => time >= caption.start && time <= caption.end);
  if (!activeCaption) return;

  const maxWidth = canvas.width - 130;
  const lines = wrapText(activeCaption.text, maxWidth);
  const lineHeight = 58;
  const boxHeight = lines.length * lineHeight + 48;
  const boxY = canvas.height - boxHeight - 86;

  ctx.fillStyle = "rgba(16, 21, 32, 0.68)";
  roundRect(70, boxY, canvas.width - 140, boxHeight, 28);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 48px system-ui, sans-serif";
  ctx.textAlign = "center";
  lines.forEach((line, index) => {
    ctx.fillText(line, canvas.width / 2, boxY + 66 + index * lineHeight);
  });
}

function wrapText(text, maxWidth) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  words.forEach((word) => {
    const nextLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(nextLine).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = nextLine;
    }
  });
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function roundRect(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function render() {
  const time = state.playing ? (performance.now() - state.startTime) / 1000 : state.previewTime;
  timeReadout.textContent = formatTime(time);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  if (cameraZoomInput.checked) {
    const zoom = 1 + Math.min(time / 20, 1) * 0.1;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);
  }

  if (state.background) {
    drawCoverImage(state.background);
  } else {
    drawPlaceholderBackground();
  }

  state.characters.forEach((character) => drawCharacter(character, time));
  ctx.restore();

  drawCaptions(time);

  if (state.playing) {
    requestAnimationFrame(render);
  }
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toFixed(1).padStart(4, "0");
  return `${minutes}:${secs}`;
}

function renderCaptionList() {
  captionList.innerHTML = "";
  state.captions
    .sort((a, b) => a.start - b.start)
    .forEach((caption) => {
      const row = document.createElement("div");
      row.className = "caption-row";
      row.innerHTML = `
        <input type="number" min="0" step="0.1" value="${caption.start}" aria-label="Caption start">
        <input type="number" min="0" step="0.1" value="${caption.end}" aria-label="Caption end">
        <input type="text" maxlength="90" value="${escapeAttribute(caption.text)}" aria-label="Caption text">
        <button type="button" aria-label="Delete caption">x</button>
      `;

      const [startInput, endInput, textInput] = row.querySelectorAll("input");
      const deleteButton = row.querySelector("button");
      startInput.addEventListener("input", () => {
        caption.start = Number(startInput.value);
        render();
      });
      endInput.addEventListener("input", () => {
        caption.end = Number(endInput.value);
        render();
      });
      textInput.addEventListener("input", () => {
        caption.text = textInput.value;
        render();
      });
      deleteButton.addEventListener("click", () => {
        state.captions = state.captions.filter((item) => item.id !== caption.id);
        renderCaptionList();
        render();
      });
      captionList.append(row);
    });
}

function escapeAttribute(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

backgroundInput.addEventListener("change", async () => {
  const file = backgroundInput.files[0];
  if (!file) return;
  state.background = await loadImageFromFile(file);
  render();
});

characterInput.addEventListener("change", async () => {
  const files = Array.from(characterInput.files);
  for (const file of files) {
    const image = await loadImageFromFile(file);
    const character = {
      id: makeId(),
      name: file.name.replace(/\.[^.]+$/, ""),
      image,
      x: canvas.width / 2,
      y: canvas.height * 0.62,
      scale: Math.min(1.5, 360 / image.width),
      preset: "bounce"
    };
    state.characters.push(character);
    state.selectedId = character.id;
  }
  syncCharacterControls();
  render();
});

audioInput.addEventListener("change", () => {
  const file = audioInput.files[0];
  if (!file) return;
  audioPlayer.src = URL.createObjectURL(file);
});

characterSelect.addEventListener("change", () => {
  state.selectedId = characterSelect.value;
  syncCharacterControls();
  render();
});

[xInput, yInput].forEach((input) => {
  input.addEventListener("input", () => {
    const character = selectedCharacter();
    if (!character) return;
    character.x = Number(xInput.value);
    character.y = Number(yInput.value);
    render();
  });
});

scaleInput.addEventListener("input", () => {
  const character = selectedCharacter();
  if (!character) return;
  character.scale = Number(scaleInput.value);
  render();
});

presetSelect.addEventListener("change", () => {
  const character = selectedCharacter();
  if (!character) return;
  character.preset = presetSelect.value;
  render();
});

removeCharacterBtn.addEventListener("click", () => {
  const character = selectedCharacter();
  if (!character) return;
  state.characters = state.characters.filter((item) => item.id !== character.id);
  state.selectedId = state.characters.at(-1)?.id || null;
  syncCharacterControls();
  render();
});

cameraZoomInput.addEventListener("change", render);

addCaptionBtn.addEventListener("click", () => {
  const text = captionText.value.trim();
  if (!text) return;
  state.captions.push({
    id: makeId(),
    start: Number(captionStart.value),
    end: Number(captionEnd.value),
    text
  });
  captionText.value = "";
  renderCaptionList();
  render();
});

previewBtn.addEventListener("click", async () => {
  state.playing = true;
  state.startTime = performance.now();
  state.previewTime = 0;
  if (audioPlayer.src) {
    audioPlayer.currentTime = 0;
    await audioPlayer.play().catch(() => {});
  }
  render();
});

stopBtn.addEventListener("click", () => {
  state.playing = false;
  state.previewTime = 0;
  audioPlayer.pause();
  audioPlayer.currentTime = 0;
  render();
});

canvas.addEventListener("pointerdown", (event) => {
  const point = canvasPoint(event);
  const hit = [...state.characters].reverse().find((character) => {
    const width = character.image.width * character.scale;
    const height = character.image.height * character.scale;
    return point.x >= character.x - width / 2 &&
      point.x <= character.x + width / 2 &&
      point.y >= character.y - height / 2 &&
      point.y <= character.y + height / 2;
  });

  if (!hit) return;
  state.selectedId = hit.id;
  state.drag = { id: hit.id, offsetX: point.x - hit.x, offsetY: point.y - hit.y };
  canvas.setPointerCapture(event.pointerId);
  syncCharacterControls();
  render();
});

canvas.addEventListener("pointermove", (event) => {
  if (!state.drag) return;
  const character = selectedCharacter();
  if (!character) return;
  const point = canvasPoint(event);
  character.x = point.x - state.drag.offsetX;
  character.y = point.y - state.drag.offsetY;
  syncCharacterControls();
  render();
});

canvas.addEventListener("pointerup", () => {
  state.drag = null;
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height
  };
}

syncCharacterControls();
renderCaptionList();
render();
