import {
  MODEL_ID,
  callModel,
  deleteModel,
  getServerModel,
  isModelStored,
  isWebGpuAvailable,
  loadModel,
  setModelSource,
  stopModel,
} from "./llm.js";
import { executeTool } from "./tools.js";

const canvas = document.querySelector("#drawing-canvas");
const ctx = canvas.getContext("2d");
const messagesEl = document.querySelector("#messages");
const form = document.querySelector("#chat-form");
const input = document.querySelector("#prompt-input");
const sendButton = document.querySelector("#send-button");
const clearButton = document.querySelector("#clear-button");
const modelStatus = document.querySelector("#model-status");
const loadButton = document.querySelector("#load-button");
const deleteButton = document.querySelector("#delete-button");
const deleteConfirm = document.querySelector("#delete-confirm");
const deleteYesButton = document.querySelector("#delete-yes-button");
const deleteNoButton = document.querySelector("#delete-no-button");
const modelProgress = document.querySelector("#model-progress");
const modelProgressText = document.querySelector("#model-progress-text");
const sourceInputs = document.querySelectorAll('input[name="model-source"]');

// System message: the model's role and the rules shared by all functions.
const SYSTEM_MESSAGE = `You are a drawing assistant. Draw on the canvas by calling the functions.
The canvas is 700x400 pixels. The origin (0,0) is the top-left corner and the center is x=350, y=200.
Numeric arguments are numbers. Omit every argument the user does not give: the page picks a random valid value.
Colors are CSS color names in English or hexadecimal values.
"Border", "outline" and "stroke" of N pixels mean strokeWidth=N.
If the request is not about drawing, answer briefly without calling functions.`;

// Text sent with the result of every drawing function (see runConversation).
const AFTER_DRAW = "This shape is on the canvas now. Do not call the function again for it. If the request asks for more shapes, draw them; otherwise answer with one short sentence.";

const EXAMPLE_REQUEST = "draw a green line from 50,75 to 200,300";
const READY_MESSAGE = "Write a drawing request in English and I will convert it into function calls.";

// What is missing before a request can be written, or null when a model is ready.
function missingModelHint() {
  if (isModelReady()) return null;
  if (modelSource === "server") return "The server has no model: copy settings.env.example to settings.env, add your key and start the server again.";
  if (loadProgress) return "The model is loading. To draw now, choose \"Through the server\".";
  return "Press \"Load model\" in the Model panel, or choose \"Through the server\".";
}
const MAX_CHAT_ITEMS = 25;
// Earlier requests that are sent again, each with its calls and results.
const MAX_HISTORY_TURNS = 4;
// A model that keeps adding shapes must not keep the request open forever.
const MAX_MODEL_CALLS = 8;
const history = [];
let canvasBackground = "#ffffff";
// Where callModel sends the request: "browser" (the model in this page) or "server" (the relay).
let modelSource = "browser";
let isBrowserModelReady = false;
// Name of the remote model behind the server, or null when the server has no settings.env.
let serverModel = null;
// True while a request is running: the Send button then works as Stop.
let isBusy = false;
// While the browser model is loading: { percent, text }. Otherwise null.
let loadProgress = null;
// "Delete model" only works when there is something to delete.
let hasStoredModel = false;

setupCanvas();
// The first message of the conversation follows the state of the model (see setBusy).
const introMessage = addMessage("assistant", READY_MESSAGE);

serverModel = await getServerModel().catch(() => null);
// Without WebGPU the model cannot run in this page: start with the server.
if (!isWebGpuAvailable()) modelSource = "server";
for (const sourceInput of sourceInputs) {
  sourceInput.checked = sourceInput.value === modelSource;
  sourceInput.addEventListener("change", () => {
    modelSource = sourceInput.value;
    showModelSource();
  });
}
showModelSource();
refreshStoredModel();

function isModelReady() {
  return modelSource === "browser" ? isBrowserModelReady : Boolean(serverModel);
}

// Shows the panel for the chosen source. The loop and the functions are the same for both.
function showModelSource() {
  setModelSource(modelSource);
  modelProgress.hidden = true;
  loadButton.disabled = !isWebGpuAvailable() || Boolean(loadProgress);
  loadButton.hidden = modelSource === "server" || isBrowserModelReady;

  if (modelSource === "server") {
    modelStatus.textContent = serverModel ? `${serverModel} - through the server` : "Server not configured";
    if (serverModel) showModelText("Model available", true);
    else showModelText("Copy settings.env.example to settings.env, add your key and start the server again.");
  } else if (loadProgress) {
    showLoadProgress();
  } else if (isBrowserModelReady) {
    modelStatus.textContent = `${MODEL_ID} - in this browser`;
    showModelText("Model available", true);
  } else if (isWebGpuAvailable()) {
    modelStatus.textContent = "Model not loaded";
    modelProgressText.hidden = true;
  } else {
    modelStatus.textContent = "WebGPU not available";
    showModelText('This browser has no WebGPU. Use a recent Chrome or Edge, or choose "Through the server".');
  }

  setBusy(false);
}

// Downloads the model into the browser, then loads it into memory.
// The source can be changed meanwhile: the download goes on and "Through the server" works at once.
loadButton.addEventListener("click", async () => {
  deleteConfirm.hidden = true;
  loadProgress = { percent: 0, text: "Starting the download..." };
  showModelSource();

  try {
    await loadModel(({ loaded, total, isDownloaded }) => {
      // After the download the weights still go to the GPU. That step reports no
      // progress, so the bar moves without a percentage (percent: null).
      loadProgress = isDownloaded
        ? { percent: null, text: "Step 2 of 2 - Loading the model into memory..." }
        : { percent: Math.round((loaded / total) * 100), text: `Step 1 of 2 - Downloading: ${toMegabytes(loaded)} of ${toMegabytes(total)} MB` };
      if (modelSource === "browser") showLoadProgress();
    });

    isBrowserModelReady = true;
  } catch (error) {
    console.error(error);
    addMessage("error", `The model could not be loaded: ${error.message}`);
  } finally {
    loadProgress = null;
    // Keep the state of a request that may be running through the server.
    const wasBusy = isBusy;
    showModelSource();
    setBusy(wasBusy);
    await refreshStoredModel();
  }
});

function showLoadProgress() {
  modelProgress.hidden = false;
  if (loadProgress.percent === null) modelProgress.removeAttribute("value");
  else modelProgress.value = loadProgress.percent;
  showModelText(loadProgress.text);
  modelStatus.textContent = "Loading the model...";
}

async function refreshStoredModel() {
  hasStoredModel = isBrowserModelReady || (await isModelStored());
  deleteButton.disabled = isBusy || Boolean(loadProgress) || !hasStoredModel;
}

function showModelText(text, isReady = false) {
  modelProgressText.hidden = false;
  modelProgressText.textContent = text;
  modelProgressText.classList.toggle("ready", isReady);
}

// "Delete model" only asks; the model is deleted after the confirmation.
deleteButton.addEventListener("click", () => {
  deleteConfirm.hidden = false;
});

deleteNoButton.addEventListener("click", () => {
  deleteConfirm.hidden = true;
});

// Removes the model from the GPU and from the browser cache; the next load downloads it again.
deleteYesButton.addEventListener("click", async () => {
  deleteConfirm.hidden = true;
  deleteButton.disabled = true;

  try {
    await deleteModel();
    isBrowserModelReady = false;
    showModelSource();
    if (modelSource === "browser") showModelText("Model deleted from this browser.");
  } catch (error) {
    console.error(error);
    addMessage("error", `The model could not be deleted: ${error.message}`);
  } finally {
    await refreshStoredModel();
  }
});

function toMegabytes(bytes) {
  return Math.round(bytes / 1024 / 1024).toLocaleString("en-US");
}

// Runs the loop with the request, draws the commands it returns and shows each call.
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isBusy) {
    stopModel();
    return;
  }

  const message = input.value.trim();
  if (!message) return;

  input.value = "";
  addMessage("user", message);
  setBusy(true);
  const waitingIndicator = addWaitingIndicator();

  try {
    // This request's messages: the user's text, then every call, result and answer.
    const turn = [{ role: "user", content: message }];
    const { reply, commands } = await runConversation(turn);
    waitingIndicator.remove();

    if (commands.length > 0) {
      addToolCallTrace(commands.map(commandToToolCallTrace));
    } else {
      addMessage("assistant", reply);
    }

    // The whole turn is kept, calls included: a history with only the answers
    // teaches a small model to say "done" without calling any function.
    history.push(turn);
    if (history.length > MAX_HISTORY_TURNS) history.shift();
  } catch (error) {
    if (error.name === "AbortError") {
      // The stopped request is not added to the history.
      addMessage("assistant", "Stopped. What was already drawn stays on the canvas.");
    } else {
      console.error(error);
      addMessage("error", error.message);
    }
  } finally {
    waitingIndicator.remove();
    setBusy(false);
    input.focus();
  }
});

// The function calling loop: while the model asks for functions, run them and call it again.
// It runs in the page with both sources: the functions draw on the canvas, which is here.
async function runConversation(turn) {
  const commands = [];

  for (let call = 1; call <= MAX_MODEL_CALLS; call += 1) {
    const message = await callModel([{ role: "system", content: SYSTEM_MESSAGE }, ...history.flat(), ...turn]);
    turn.push(message);

    if (!message.tool_calls) {
      const fallbackReply = commands.length > 0 ? `Done: ${commands.map((command) => command.type).join(", ")}.` : "The model did not call any drawing function.";
      return { reply: message.content || fallbackReply, commands };
    }

    // One tool message per call, with the matching tool_call_id.
    for (const toolCall of message.tool_calls) {
      let result = executeTool(toolCall);

      if (result.command) {
        commands.push(result.command);
        // Draw at once, so each shape appears while the model keeps working.
        applyCommand(result.command);
        // Tell the model the work is done; a bare result makes some models call again.
        result = { ok: true, drawn: result.command, nextStep: AFTER_DRAW };
      }

      console.log("FUNCTION EXECUTED", toolCall.function.name, result);
      turn.push({ role: "tool", tool_call_id: toolCall.id, content: JSON.stringify(result) });
    }
  }

  return { reply: `Stopped after ${MAX_MODEL_CALLS} model calls. This is what was drawn so far.`, commands };
}

clearButton.addEventListener("click", () => {
  clearCanvas();
  addMessage("assistant", "Canvas cleared.");
});

function setupCanvas() {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  canvas.style.backgroundColor = canvasBackground;
  clearCanvas();
}

function addMessage(role, content) {
  const item = document.createElement("div");
  item.className = `message ${role}`;
  item.textContent = content;
  messagesEl.appendChild(item);
  pruneChatItems();
  scrollMessagesToBottom();
  return item;
}

// Shown while the request is at the model; the caller removes it when the answer arrives.
function addWaitingIndicator() {
  const item = document.createElement("div");
  item.className = "message assistant waiting";
  item.setAttribute("role", "status");

  const label = document.createElement("span");
  label.textContent = "The model is working in this page";

  const dots = document.createElement("span");
  dots.className = "waiting-dots";
  dots.setAttribute("aria-hidden", "true");
  dots.append(document.createElement("i"), document.createElement("i"), document.createElement("i"));

  item.append(label, dots);
  messagesEl.appendChild(item);
  scrollMessagesToBottom();
  return item;
}

// One block per call: function name and arguments.
function addToolCallTrace(toolCalls) {
  if (!toolCalls.length) return;

  const panel = document.createElement("div");
  panel.className = "tool-trace";

  for (const toolCall of toolCalls) {
    const block = document.createElement("div");
    block.className = "tool-trace-block";

    const title = document.createElement("div");
    title.className = "tool-trace-title";
    title.textContent = `Function: ${toolCall.name}`;

    const code = document.createElement("pre");
    code.textContent = JSON.stringify(toolCall.arguments ?? {}, null, 2);

    block.append(title, code);
    panel.appendChild(block);
  }

  messagesEl.appendChild(panel);
  pruneChatItems();
  scrollMessagesToBottom();
}

function commandToToolCallTrace(command) {
  return {
    name: commandToFunctionName(command),
    arguments: commandToFunctionArguments(command)
  };
}

// The function name that matches each command type.
function commandToFunctionName(command) {
  const names = {
    line: "draw_line",
    circle: "draw_circle",
    rectangle: "draw_rectangle",
    square: "draw_square",
    oval: "draw_oval",
    triangle: "draw_triangle",
    star: "draw_star",
    background: "set_canvas_background",
    clear: "clear_canvas"
  };

  return names[command.type] || command.type || "unknown_function";
}

// A command is the function's arguments plus "type", so the arguments are everything else.
function commandToFunctionArguments(command) {
  const { type, ...args } = command;
  return args;
}

function pruneChatItems() {
  while (messagesEl.children.length > MAX_CHAT_ITEMS) {
    messagesEl.firstElementChild.remove();
  }
}

function scrollMessagesToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function setBusy(busy) {
  isBusy = busy;
  input.disabled = isBusy || !isModelReady();
  // While busy the button stays enabled: it stops the request.
  sendButton.disabled = !isBusy && !isModelReady();
  sendButton.textContent = isBusy ? "Stop" : "Send";
  sendButton.classList.toggle("stop", isBusy);
  form.classList.toggle("busy", isBusy);
  // Without a model the box is disabled: say why, in the box itself.
  const hint = missingModelHint();
  input.placeholder = hint ?? EXAMPLE_REQUEST;
  introMessage.textContent = hint ?? READY_MESSAGE;
  for (const sourceInput of sourceInputs) sourceInput.disabled = isBusy;
  deleteButton.disabled = isBusy || Boolean(loadProgress) || !hasStoredModel;
  if (isBusy) deleteConfirm.hidden = true;
}

// One drawing function per command type.
const DRAWERS = {
  clear: clearCanvas,
  line: drawLine,
  circle: drawCircle,
  rectangle: drawRectangle,
  square: drawSquare,
  oval: drawOval,
  triangle: drawTriangle,
  star: drawStar,
  background: (command) => setCanvasBackground(command.color),
};

function applyCommand(command) {
  DRAWERS[command.type]?.(command);
}

function clearCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function setCanvasBackground(color) {
  canvasBackground = color || "#ffffff";
  canvas.style.backgroundColor = canvasBackground;
}

function drawLine(command) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(command.x1, command.y1);
  ctx.lineTo(command.x2, command.y2);
  ctx.strokeStyle = command.color || "black";
  ctx.lineWidth = positiveNumber(command.width, 3);
  ctx.stroke();
  ctx.restore();
}

function drawCircle(command) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(command.x, command.y, positiveNumber(command.radius, 70), 0, Math.PI * 2);
  ctx.fillStyle = command.fillColor || "transparent";
  ctx.strokeStyle = command.strokeColor || "black";
  ctx.lineWidth = positiveNumber(command.strokeWidth, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawRectangle(command) {
  ctx.save();
  ctx.fillStyle = command.fillColor || "transparent";
  ctx.strokeStyle = command.strokeColor || "black";
  ctx.lineWidth = positiveNumber(command.strokeWidth, 2);
  ctx.fillRect(command.x, command.y, command.width, command.height);
  ctx.strokeRect(command.x, command.y, command.width, command.height);
  ctx.restore();
}

function drawSquare(command) {
  drawRectangle({
    ...command,
    width: command.size,
    height: command.size
  });
}

function drawOval(command) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(
    command.x,
    command.y,
    positiveNumber(command.radiusX, 90),
    positiveNumber(command.radiusY, 55),
    0,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = command.fillColor || "transparent";
  ctx.strokeStyle = command.strokeColor || "black";
  ctx.lineWidth = positiveNumber(command.strokeWidth, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTriangle(command) {
  const size = positiveNumber(command.size, 120);
  const rotation = degreesToRadians(Number(command.rotation || 0) - 90);
  const points = polygonPoints(command.x, command.y, size / 2, 3, rotation);
  drawClosedPath(points, command);
}

function drawStar(command) {
  const pointsCount = Math.max(4, Math.min(12, Math.round(Number(command.points || 5))));
  const outerRadius = positiveNumber(command.outerRadius, 80);
  const innerRadius = positiveNumber(command.innerRadius, outerRadius * 0.45);
  const rotation = degreesToRadians(Number(command.rotation || -90));
  const points = [];

  for (let i = 0; i < pointsCount * 2; i += 1) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = rotation + (i * Math.PI) / pointsCount;
    points.push({
      x: command.x + Math.cos(angle) * radius,
      y: command.y + Math.sin(angle) * radius
    });
  }

  drawClosedPath(points, command);
}

function polygonPoints(x, y, radius, sides, rotation) {
  const points = [];
  for (let i = 0; i < sides; i += 1) {
    const angle = rotation + (i * Math.PI * 2) / sides;
    points.push({
      x: x + Math.cos(angle) * radius,
      y: y + Math.sin(angle) * radius
    });
  }
  return points;
}

// Draws a closed polygon (triangle or star) from its points.
function drawClosedPath(points, command) {
  if (!points.length) return;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) {
    ctx.lineTo(point.x, point.y);
  }
  ctx.closePath();
  ctx.fillStyle = command.fillColor || "transparent";
  ctx.strokeStyle = command.strokeColor || "black";
  ctx.lineWidth = positiveNumber(command.strokeWidth, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function degreesToRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function positiveNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

// The "?" button opens the popup with the architecture diagram.
const helpDialog = document.querySelector("#help-dialog");
document.querySelector("#help-button").addEventListener("click", () => {
  // Mark the panel of the source that is selected now.
  for (const panel of helpDialog.querySelectorAll(".arch-panel")) {
    panel.classList.toggle("active", panel.dataset.source === modelSource);
  }
  helpDialog.showModal();
});
document.querySelector("#help-close").addEventListener("click", () => helpDialog.close());
// A click outside the popup closes it.
helpDialog.addEventListener("click", (event) => {
  if (event.target === helpDialog) helpDialog.close();
});
