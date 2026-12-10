import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LOCATIONS_PATH = fileURLToPath(new URL("./data/locations.json", import.meta.url));
// The inventory the lab starts with, used until something is saved.
const SEED_PATH = fileURLToPath(new URL("./data/seed.json", import.meta.url));
// Outside server/ on purpose: "npm run dev" restarts the server when a file in server/ changes.
const INVENTORY_PATH = fileURLToPath(new URL("../data/inventory.json", import.meta.url));

export const CATEGORIES = ["switch", "router", "access_point", "cable", "tool", "tester", "other"];
export const CONDITIONS = ["new", "good", "damaged"];
export const FORM_FIELDS = ["name", "category", "quantity", "locationId", "condition", "notes"];
const REQUIRED_FIELDS = ["name", "category", "quantity", "locationId", "condition"];
const MAX_NAME_LENGTH = 80;
const MAX_NOTES_LENGTH = 200;

// The places where material can be stored, from server/data/locations.json.
export function loadLocations() {
  return JSON.parse(readFileSync(LOCATIONS_PATH, "utf-8")).locations;
}

// "Cabinet B, drawer 2" becomes ["cabinet", "b", "drawer", "2"].
function toWords(text) {
  return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
}

// Each validator returns an error message, or null when the value is valid.
const VALIDATORS = {
  name(value) {
    if (typeof value !== "string" || value.trim() === "") return "name must be a non-empty string";
    if (value.length > MAX_NAME_LENGTH) return `name must have at most ${MAX_NAME_LENGTH} characters`;
    return null;
  },
  category(value) {
    return CATEGORIES.includes(value) ? null : `category must be one of: ${CATEGORIES.join(", ")}`;
  },
  quantity(value) {
    return Number.isInteger(value) && value >= 1 ? null : "quantity must be an integer of 1 or more";
  },
  locationId(value) {
    if (!Number.isInteger(value)) return "locationId must be an integer obtained with get_location_by_name";
    if (!loadLocations().some((location) => location.id === value)) return `no location has id ${value}`;
    return null;
  },
  condition(value) {
    return CONDITIONS.includes(value) ? null : `condition must be one of: ${CONDITIONS.join(", ")}`;
  },
  notes(value) {
    if (typeof value !== "string") return "notes must be a string";
    if (value.length > MAX_NOTES_LENGTH) return `notes must have at most ${MAX_NOTES_LENGTH} characters`;
    return null;
  },
};

// Small models often send numbers as text ("12"): accept them as numbers. Notes are optional.
function cleanValue(field, value) {
  if (["quantity", "locationId"].includes(field) && typeof value === "string" && /^\d+$/.test(value.trim())) {
    return Number(value);
  }
  if (field === "notes" && (value === undefined || value === null)) return "";
  return typeof value === "string" ? value.trim() : value;
}

function cleanForm(values) {
  return Object.fromEntries(FORM_FIELDS.map((field) => [field, cleanValue(field, values[field])]));
}

// Validates every field and returns the list of invalid ones.
function validateFields(form) {
  const invalidFields = [];
  for (const field of FORM_FIELDS) {
    const message = VALIDATORS[field](form[field]);
    if (message) invalidFields.push({ field, message });
  }
  return invalidFields;
}

// Adds the location's name to the form, to show it.
function withLocation(form) {
  const location = loadLocations().find((item) => item.id === form.locationId);
  return { ...form, locationName: location?.name ?? "" };
}

// The saved inventory. It lives in a file, so it survives a server restart.
export function loadInventory() {
  const filePath = existsSync(INVENTORY_PATH) ? INVENTORY_PATH : SEED_PATH;
  try {
    const items = JSON.parse(readFileSync(filePath, "utf-8")).items;
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function saveInventory(items) {
  mkdirSync(path.dirname(INVENTORY_PATH), { recursive: true });
  writeFileSync(INVENTORY_PATH, `${JSON.stringify({ items }, null, 2)}\n`);
}

// The form comes from the browser, so it is validated again before it is saved.
export function addItem(values = {}) {
  const form = cleanForm(values);
  const invalidFields = validateFields(form);
  if (invalidFields.length > 0) return { error: "invalid form", invalidFields };

  const items = loadInventory();
  const item = {
    id: items.reduce((highest, saved) => Math.max(highest, saved.id), 0) + 1,
    ...withLocation(form),
    savedAt: new Date().toISOString(),
  };
  items.push(item);
  saveInventory(items);
  return { item, items };
}

export function clearInventory() {
  saveInventory([]);
  return { items: [] };
}

// Small models follow a tool result better when it also says what to do next.
const ASK_TEACHER = "Do not call more functions. Tell the teacher in one sentence what is wrong and ask for the right value.";
const FIX_AND_RETRY = "Fix these fields and call the function again.";
const TEACHER_ONLY_FIELDS = ["locationId", "quantity"];
const AFTER_FILL = "The form is filled but NOT saved. Call add_to_inventory only if the teacher's message says \"save\" or \"add it to the inventory\"; otherwise answer now.";

// Picks the advice for the model: fix the call or ask the teacher.
function nextStepFor(invalidFields) {
  return invalidFields.some((item) => TEACHER_ONLY_FIELDS.includes(item.field)) ? ASK_TEACHER : FIX_AND_RETRY;
}

// The functions never throw: an invalid call returns { error } so the model can fix it.
// "state" is the form of the current request: { form, invalidFields, rejectedValues, listChanged }.

// Finds the location whose words are all in the text: "drawer 2 of cabinet B" is "Cabinet B drawer 2".
export function get_location_by_name({ name } = {}) {
  if (typeof name !== "string" || name.trim() === "") {
    return { error: "name must be a non-empty string" };
  }
  const words = toWords(name);
  const locations = loadLocations();
  const matches = locations.filter((location) => toWords(location.name).every((word) => words.includes(word)));
  if (matches.length === 1) return matches[0];
  return { error: `location "${name.trim()}" not found`, knownLocations: locations.map((item) => item.name), nextStep: ASK_TEACHER };
}

// Reads the inventory: the items whose name or category has a word of the query.
export function find_item({ query } = {}) {
  if (typeof query !== "string" || query.trim() === "") {
    return { error: "query must be a non-empty string" };
  }
  // "testers" must find "tester".
  const words = toWords(query).map((word) => word.replace(/s$/, ""));
  const items = loadInventory()
    .filter((item) => {
      const itemWords = toWords(`${item.name} ${item.category}`).map((word) => word.replace(/s$/, ""));
      return words.some((word) => itemWords.includes(word));
    })
    // The id is what update_item and remove_item need.
    .map(({ id, name, category, quantity, locationName, condition, notes }) => ({ id, name, category, quantity, locationName, condition, notes }));
  return items.length > 0 ? { items } : { items: [], nextStep: "Tell the teacher that nothing in the inventory matches." };
}

// Fills the whole form when every field passes validation.
export function fill_item_form(args = {}, state) {
  const form = cleanForm(args);
  const invalidFields = validateFields(form);
  if (invalidFields.length > 0) {
    state.invalidFields = invalidFields;
    state.rejectedValues = args;
    return { error: "invalid form", invalidFields, nextStep: nextStepFor(invalidFields) };
  }
  state.form = withLocation(form);
  state.invalidFields = [];
  return { ok: true, form: state.form, nextStep: AFTER_FILL };
}

// Changes a single field of a form that is already filled.
export function update_form_field({ field, value } = {}, state) {
  if (!state.form) return { error: "the form is empty: use fill_item_form first" };
  if (!FORM_FIELDS.includes(field)) return { error: `field must be one of: ${FORM_FIELDS.join(", ")}` };
  const cleaned = cleanValue(field, value);
  const message = VALIDATORS[field](cleaned);
  if (message) {
    state.invalidFields = [{ field, message }];
    state.rejectedValues = { ...state.form, [field]: value };
    return { error: "invalid value", invalidFields: state.invalidFields, nextStep: nextStepFor(state.invalidFields) };
  }
  state.form = withLocation({ ...state.form, [field]: cleaned });
  state.invalidFields = [];
  return { ok: true, form: state.form };
}

export function clear_form(_args, state) {
  state.form = null;
  state.invalidFields = [];
  return { ok: true };
}

// Same effect as the "Add to inventory" button: saves the form and empties it for the next item.
export function add_to_inventory(_args, state) {
  if (!state.form) return { error: "the form is empty: call fill_item_form first, then add_to_inventory" };
  const result = addItem(state.form);
  if (result.error) return result;
  state.form = null;
  state.invalidFields = [];
  state.listChanged = true;
  return { ok: true, saved: result.item, itemsInInventory: result.items.length };
}

const FIND_FIRST = "Call find_item to get the id of the item, then call this function again.";

// Changes one field of an item that is already saved.
export function update_item({ id, field, value } = {}, state) {
  const items = loadInventory();
  const item = items.find((saved) => saved.id === cleanValue("quantity", id));
  if (!item) return { error: `no saved item has id ${id}`, nextStep: FIND_FIRST };
  if (!FORM_FIELDS.includes(field)) return { error: `field must be one of: ${FORM_FIELDS.join(", ")}` };
  const cleaned = cleanValue(field, value);
  const message = VALIDATORS[field](cleaned);
  if (message) return { error: "invalid value", invalidFields: [{ field, message }], nextStep: nextStepFor([{ field, message }]) };

  Object.assign(item, withLocation({ ...item, [field]: cleaned }));
  saveInventory(items);
  state.listChanged = true;
  return { ok: true, updated: item };
}

// Deletes one saved item. It cannot be undone.
export function remove_item({ id } = {}, state) {
  const items = loadInventory();
  const item = items.find((saved) => saved.id === cleanValue("quantity", id));
  if (!item) return { error: `no saved item has id ${id}`, nextStep: FIND_FIRST };

  saveInventory(items.filter((saved) => saved !== item));
  state.listChanged = true;
  return { ok: true, removed: item, itemsInInventory: items.length - 1 };
}

// Each function name and the code that runs it.
export const TOOLS = {
  get_location_by_name,
  find_item,
  fill_item_form,
  update_form_field,
  clear_form,
  add_to_inventory,
  update_item,
  remove_item,
};

// All the model sees of the functions: name, description and parameters.
export const TOOL_DEFINITIONS = [
  {
    type: "function",
    function: {
      name: "get_location_by_name",
      description: "Find a storage location by the words the teacher used. Call it before fill_item_form: the form needs the id it returns.",
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: { name: { type: "string", description: "The location as written in the text, for example \"cabinet B drawer 2\"" } },
        required: ["name"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "find_item",
      description: "Search the saved inventory. Use it when the teacher asks where something is or how many there are, and to get the id of an item before update_item or remove_item. It does not change the form.",
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: { query: { type: "string", description: "One or two words of the material, for example \"tester\"" } },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "fill_item_form",
      description: "Fill the whole inventory form with the data found in the teacher's text. Call it once: one text is one item.",
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string", description: "Short name of the material in English, without the quantity" },
          category: { type: "string", enum: CATEGORIES, description: "Kind of material" },
          quantity: { type: "integer", description: "How many units. Use 1 when the text does not say." },
          locationId: { type: "integer", description: "Location id returned by get_location_by_name" },
          condition: { type: "string", enum: CONDITIONS, description: "State of the material. Use good when the text does not say." },
          notes: { type: "string", description: "Any other detail from the text, or an empty string" },
        },
        required: REQUIRED_FIELDS,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "update_form_field",
      description: "Change a single field of the form that is already filled. Use it when the teacher corrects one value.",
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: {
          field: { type: "string", enum: FORM_FIELDS, description: "Field to change" },
          value: { description: "New value, with the same rules as fill_item_form" },
        },
        required: ["field", "value"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "clear_form",
      description: "Empty the form. Use it only when the teacher asks to clear or reset it.",
      parameters: { type: "object", additionalProperties: false, properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "add_to_inventory",
      description: "Save the filled form in the inventory and empty the form. Use it only when the teacher asks to add or save it. The form must be filled first.",
      parameters: { type: "object", additionalProperties: false, properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "update_item",
      description: "Change one field of an item that is already saved in the inventory, for example its quantity or its location. Get the id with find_item first.",
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: {
          id: { type: "integer", description: "Item id returned by find_item" },
          field: { type: "string", enum: FORM_FIELDS, description: "Field to change" },
          value: { description: "New value, with the same rules as fill_item_form. For locationId, the id returned by get_location_by_name." },
        },
        required: ["id", "field", "value"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "remove_item",
      description: "Delete one saved item from the inventory. Use it only when the teacher asks to remove or delete it. Get the id with find_item first.",
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: { id: { type: "integer", description: "Item id returned by find_item" } },
        required: ["id"],
      },
    },
  },
];
