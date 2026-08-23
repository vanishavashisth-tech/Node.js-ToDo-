const fs = require("fs");
const path = require("path");

const dbPath = path.join(__dirname, "db.txt");

// Ensure db.txt exists
if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, "");
}

// Tracks the last generated id so rapid, back-to-back calls
// (common in test suites) never collide even within the same millisecond.
let lastGeneratedId = 0;

function generateUniqueId() {
  let id = Date.now();
  if (id <= lastGeneratedId) {
    id = lastGeneratedId + 1;
  }
  lastGeneratedId = id;
  return id;
}

/**
 * 1. createTodoSync
 * Creates a new todo and appends it synchronously to db.txt
 */
function createTodoSync(title) {
  const now = new Date().toISOString();

  const todo = {
    id: generateUniqueId(),
    title: title,
    isCompleted: false,
    createdAt: now,
    updatedAt: now,
  };

  const todoString = JSON.stringify(todo, null, 2);

  // Append with a newline so each todo is separated by "\n"
  fs.appendFileSync(dbPath, todoString + "\n");

  return todo;
}

/**
 * 2. getTodosSync
 * Returns the raw content of db.txt WITHOUT formatting
 */
function getTodosSync() {
  const data = fs.readFileSync(dbPath, "utf-8");
  return data;
}

/**
 * Helper: parses db.txt content into an array of todo objects.
 * db.txt contains multiple pretty-printed JSON objects back-to-back,
 * separated by "\n" after each closing brace, e.g.:
 * {
 *   ...
 * }
 * {
 *   ...
 * }
 * This helper safely extracts each JSON object.
 */
function parseTodosFromFile() {
  const raw = fs.readFileSync(dbPath, "utf-8").trim();
  if (!raw) return [];

  const todos = [];
  let depth = 0;
  let start = -1;

  for (let i = 0; i < raw.length; i++) {
    const char = raw[i];
    if (char === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (char === "}") {
      depth--;
      if (depth === 0 && start !== -1) {
        const objStr = raw.slice(start, i + 1);
        try {
          todos.push(JSON.parse(objStr));
        } catch (e) {
          // skip malformed entry
        }
        start = -1;
      }
    }
  }

  return todos;
}

/**
 * Helper: writes an array of todo objects back to db.txt
 * in the same pretty-printed, newline-separated format.
 */
function writeTodosToFile(todos) {
  const content = todos
    .map((todo) => JSON.stringify(todo, null, 2))
    .join("\n");

  fs.writeFileSync(dbPath, todos.length ? content + "\n" : "");
}

/**
 * 3. getTodoSync
 * Retrieves a specific todo item by its ID.
 * Returns the data in stringified JSON format.
 */
function getTodoSync(id) {
  const todos = parseTodosFromFile();
  const todo = todos.find((t) => t.id === Number(id));

  if (!todo) {
    return null;
  }

  return JSON.stringify(todo);
}

/**
 * 4. updateTodoSync
 * Updates an existing todo item by ID and writes the full list back.
 */
function updateTodoSync(id, updates) {
  const todos = parseTodosFromFile();
  const index = todos.findIndex((t) => t.id === Number(id));

  if (index === -1) {
    return null;
  }

  const updatedTodo = {
    ...todos[index],
    ...updates,
    id: todos[index].id, // keep original id intact
    updatedAt: new Date().toISOString(),
  };

  todos[index] = updatedTodo;
  writeTodosToFile(todos);

  return updatedTodo;
}

/**
 * 5. deleteTodoSync
 * Deletes a specific todo item by ID and writes the remaining list back.
 */
function deleteTodoSync(id) {
  const todos = parseTodosFromFile();
  const filteredTodos = todos.filter((t) => t.id !== Number(id));

  const wasDeleted = filteredTodos.length !== todos.length;

  writeTodosToFile(filteredTodos);

  return wasDeleted;
}

module.exports = {
  createTodoSync,
  getTodosSync,
  getTodoSync,
  updateTodoSync,
  deleteTodoSync,
};
