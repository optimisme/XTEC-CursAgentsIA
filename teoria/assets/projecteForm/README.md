# Function Calling Inventory

Node.js and Express server with a web UI on port 3001. It keeps the inventory of a networking lab: what material there is and where it is stored. The teacher writes it in free text and the model fills the form with OpenAI-compatible function calls.

It shows a use of function calling that the other examples do not cover: **extracting structured data from text**. The model never writes the form. It asks for `fill_item_form` with its arguments, and the server validates every one before accepting them. It can also read the data: `find_item` answers where something is.

The form also works the traditional way, without the model: write the material, choose the category, the quantity, the place and the condition, and press **Add to inventory**. Use it first to show what the application does, and then let the model fill the same form from a sentence.

## Development

```bash
cd projecteForm
cp server/settings.env.example server/settings.env   # Windows: Copy-Item server\settings.env.example server\settings.env
npm install
npm run dev
```

`server/settings.env` may hold your API key and is in `.gitignore`: never commit it.

Open `http://localhost:3001` and write the requests in English.

## Configuration

Edit `server/settings.env`. To change between the course proxy and local Ollama, comment the three lines of one block and uncomment the three lines of the other:

```env
PORT=3001
OPENAI_TIMEOUT_MS=900000
MAX_TOKENS=2500
TEMPERATURE=0
REASONING_EFFORT="low"

# IETI agents (course proxy)
# OPENAI_BASE_URL="https://agents.ieti.site/v1/chat/completions"
# OPENAI_MODEL="active-model"
# OPENAI_API_KEY="your-api-key-here"

# Local Ollama
OPENAI_BASE_URL="http://127.0.0.1:11434/v1/chat/completions"
OPENAI_MODEL="lfm3:1.7b-q4_K_M"
OPENAI_API_KEY=""
```

`OPENAI_BASE_URL` is the complete endpoint: it must end with `/v1/chat/completions`.

`REASONING_EFFORT="low"` keeps the reasoning of thinking models on; it is also the default when the line is missing. Use `"none"` to turn it off. `"medium"` and `"high"` are rejected by the course proxy.

With local Ollama the reasoning makes a request take up to two minutes. Use `REASONING_EFFORT="none"` for fast answers.

## Functions

| Function | What it does |
|---|---|
| `get_location_by_name({ name })` | Returns the storage location. The order of the words, accents and capital letters do not matter |
| `find_item({ query })` | Searches the saved inventory by a word of the name or the category. Returns each item with its id |
| `fill_item_form({ name, category, quantity, locationId, condition, notes })` | Fills the whole form if every field is valid |
| `update_form_field({ field, value })` | Changes one field of a form that is already filled |
| `clear_form()` | Empties the form |
| `add_to_inventory()` | Saves the filled form in the inventory, like the **Add to inventory** button |
| `update_item({ id, field, value })` | Changes one field of a saved item, with the same validation |
| `remove_item({ id })` | Deletes one saved item. It cannot be undone |

Validation rules, all in `server/tools.js`:

- `name`: a non-empty string of at most 80 characters.
- `category`: `switch`, `router`, `access_point`, `cable`, `tool`, `tester` or `other`.
- `quantity`: an integer of 1 or more.
- `locationId`: the integer id of a location in `server/data/locations.json`.
- `condition`: `new`, `good` or `damaged`.
- `notes`: optional, at most 200 characters.

The functions never throw. An invalid call returns `{ error, invalidFields, nextStep }` and goes back to the model as a `tool` message. `nextStep` tells the model whether it can fix the call itself or has to ask the teacher.

## Saved inventory

When the form is filled, by hand or by the model, the **Add to inventory** button saves it and empties the form for the next item. The inventory is shown under the form, newest first, and **Clear inventory** deletes it.

- It starts with the three items of `server/data/seed.json`. From the first change it is stored in `data/inventory.json`, which is in `.gitignore`.
- That file is outside `server/` on purpose: `npm run dev` restarts the server when a file in `server/` changes.
- The button and the `add_to_inventory` function do the same thing. The server validates the form again before it saves it, with the same rules, because it arrives from the browser.
- The model can fill and save in one request ("... and save it"): it calls `get_location_by_name`, `fill_item_form` and `add_to_inventory` one after the other.
- A saved item is changed or removed only from the conversation: the model calls `find_item` to get the id and then `update_item` or `remove_item`. The page has no button for it.
- Whether to save is the model's decision: the system message and the result of `fill_item_form` tell it to call `add_to_inventory` only when the teacher asks. A small local model does not always follow this.

## Stopping a request

While a request is running, the **Send** button becomes **Stop**. The page closes the connection, and the server then stops its loop and its request to the model. A function that had already run is not undone.

## What to look at

- **The page**: each function call appears in the conversation with its arguments and `Accepted` or `Rejected`. Rejected fields are marked in the form with the reason.
- **The terminal**: the same loop as the command-line tool of session 04 (`REQUEST SENT TO MODEL`, `TOOL CALL DETECTED`, `FUNCTION EXECUTED`, `TOOL RESULT SENT BACK TO MODEL`, `FINAL MODEL RESPONSE`).
- **Text to numbers and lists**: "a dozen", "drawer 2 of cabinet B" or "brand new" become an integer, a location id and a value of a closed list.
- **One text, one item**: "3 crimping tools, one of them damaged" does not fit the form. See what the model does with it.
- **The form is not server state**: the browser keeps the form and sends it back with each request, with the changes made by hand. Only the saved inventory lives in the server.
- **The same validation for both**: a form filled by hand is checked by the server when it is added to the inventory, with the rules the model has to pass. Try a quantity of 0.

## Test prompts

See [testPrompts.md](testPrompts.md).
