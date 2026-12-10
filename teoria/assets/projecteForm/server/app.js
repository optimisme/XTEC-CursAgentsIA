import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { callModel, getMissingEnvVars, getModelSettings, loadEnvSettings } from "./llm.js";
import { CATEGORIES, CONDITIONS, TOOLS, addItem, clearInventory, loadInventory, loadLocations } from "./tools.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

loadEnvSettings();

const settings = getModelSettings();
const app = express();

const MAX_MODEL_CALLS = 6;
const MAX_HISTORY = 10;

// The model's role and the rules shared by all functions.
const SYSTEM_MESSAGE = `You keep the inventory of a school networking lab from the teacher's free text. The teacher writes in English.
You cannot write the form or the inventory directly: you can only request the available functions.
To register material: call get_location_by_name with the place named in the text, then call fill_item_form once with every field.
One text is one item. Quantity is 1 and condition is good when the text does not say. Put any other detail in notes.
A text that describes material ("we have", "put", "store", "add 3 tools to drawer 2") only fills the form: the teacher checks it first.
Call add_to_inventory only when the text says "save" or "add it to the inventory". If the form is not filled yet, fill it first and then call add_to_inventory.
When the teacher asks where something is or how many there are, call find_item and answer with what it returns.
To change or remove material that is already saved: call find_item to get its id, then update_item or remove_item. If find_item returns more than one item and the text does not say which, ask the teacher.
Categories: ${CATEGORIES.join(", ")}. Conditions: ${CONDITIONS.join(", ")}.
Never invent a location, a quantity or any other value.
If a function returns an error that you can fix with the teacher's text, call it again with the right arguments.
If you cannot fix it (unknown location, quantity below 1), stop calling functions and tell the teacher what is wrong.
If the text names no material, do not call any function: say what is missing.
Your final answer is one short sentence for the teacher, with no reasoning.`;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Settings and allowed values, which the page uses to fill the selects.
app.get("/api/settings", (_req, res) => {
  const missing = getMissingEnvVars();
  res.json({
    model: settings.model,
    baseUrl: settings.baseUrl,
    configured: missing.length === 0,
    missing,
    categories: CATEGORIES,
    conditions: CONDITIONS,
    // The page lists them so the teacher knows which places can be used.
    locations: loadLocations(),
  });
});

// The saved inventory. The page adds to it with a button, not through the model.
app.get("/api/inventory", (_req, res) => {
  res.json({ items: loadInventory() });
});

app.post("/api/inventory", (req, res) => {
  const result = addItem(req.body?.form || {});
  res.status(result.error ? 400 : 201).json(result);
});

app.delete("/api/inventory", (_req, res) => {
  res.json(clearInventory());
});

// One chat request: builds messages with the current state, runs the loop and returns the form.
app.post("/api/chat", async (req, res, next) => {
  // If the page stops the request, the connection closes: stop the loop and the model request.
  const stop = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) stop.abort();
  });

  try {
    const userMessage = String(req.body?.message || "").trim();
    if (!userMessage) {
      return res.status(400).json({ error: "The message cannot be empty." });
    }

    const history = (Array.isArray(req.body?.history) ? req.body.history : [])
      .filter((item) => ["user", "assistant"].includes(item?.role) && typeof item.content === "string")
      .slice(-MAX_HISTORY);

    // The browser keeps the form and sends it back, so the server stays stateless.
    const state = { form: req.body?.form || null, invalidFields: [] };
    const messages = [{ role: "system", content: SYSTEM_MESSAGE }, ...history];
    // The model only knows what it is told: without this it guesses the state from the conversation.
    messages.push({
      role: "system",
      content: `Current state. Form: ${state.form ? JSON.stringify(state.form) : "empty"}. Items saved in the inventory: ${loadInventory().length}. The teacher can also save or clear with the page buttons, so trust this state over the conversation.`,
    });
    messages.push({ role: "user", content: userMessage });

    const result = await runConversation(messages, state, stop.signal);
    res.json({
      reply: result.reply,
      form: state.form,
      invalidFields: state.invalidFields,
      // Shown in the page so the teacher sees which values were refused.
      rejectedValues: state.invalidFields.length > 0 ? state.rejectedValues : null,
      // Sent only when the model saved the form, so the page refreshes the list.
      items: state.listChanged ? loadInventory() : null,
      toolCalls: result.toolCalls,
    });
  } catch (error) {
    if (stop.signal.aborted) {
      console.log("REQUEST STOPPED BY THE PAGE\n");
      return;
    }
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.message?.startsWith("Missing required environment variables:")) {
    return res.status(503).json({ error: error.message });
  }
  if (error.message?.startsWith("API error:")) {
    return res.status(502).json({ error: error.message });
  }
  res.status(500).json({ error: error.message || "Internal server error." });
});

app.listen(settings.port, () => {
  console.log(`Server available at http://localhost:${settings.port}`);
  console.log(`Configured model: ${settings.model} (${settings.baseUrl})`);
});

// The function calling loop: while the model asks for functions, run them and call it again.
async function runConversation(messages, state, stopSignal) {
  const toolCalls = [];

  for (let call = 1; call <= MAX_MODEL_CALLS; call += 1) {
    const message = await callModel(messages, stopSignal);

    if (!message?.tool_calls || message.tool_calls.length === 0) {
      console.log("FINAL MODEL RESPONSE");
      console.log(message?.content || "", "\n");
      return { reply: message?.content || fallbackReply(state), toolCalls };
    }

    // Only these fields go back to the model: a local model also returns its reasoning,
    // and sending it again would fill the context.
    messages.push({ role: "assistant", content: message.content, tool_calls: message.tool_calls });

    // One tool message per call, with the matching tool_call_id.
    for (const toolCall of message.tool_calls) {
      const name = toolCall.function?.name;
      const { args, result } = executeTool(toolCall, state);
      toolCalls.push({ name, arguments: args, result });

      console.log("TOOL CALL DETECTED");
      console.log(`  ${name} ${JSON.stringify(args)}`);
      console.log("FUNCTION EXECUTED");
      console.log(`  ${JSON.stringify(result)}\n`);

      messages.push({ role: "tool", tool_call_id: toolCall.id, content: JSON.stringify(result) });
    }

    console.log("TOOL RESULT SENT BACK TO MODEL\n");
  }

  return { reply: `Stopped after ${MAX_MODEL_CALLS} model calls without a final answer.`, toolCalls };
}

// Some models end with an empty message, for example when they run out of tokens.
function fallbackReply(state) {
  if (state.invalidFields.length > 0) {
    return `The form was not filled: ${state.invalidFields.map((item) => item.message).join("; ")}.`;
  }
  return "The model returned an empty answer. Try again or raise MAX_TOKENS in server/settings.env.";
}

// Parses the arguments and runs the function from TOOLS. An error comes back as a result, not as an exception.
function executeTool(toolCall, state) {
  const name = toolCall.function?.name;
  const rawArgs = toolCall.function?.arguments || "{}";
  let args;

  try {
    args = typeof rawArgs === "string" ? JSON.parse(rawArgs) : rawArgs;
  } catch {
    return { args: rawArgs, result: { error: "invalid JSON arguments" } };
  }

  if (!TOOLS[name]) {
    return { args, result: { error: "unknown function" } };
  }

  return { args, result: TOOLS[name](args ?? {}, state) };
}
