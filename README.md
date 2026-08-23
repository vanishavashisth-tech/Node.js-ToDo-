# Node.js Todo Application (FS Module - Synchronous Operations)

A simple Todo application that demonstrates CRUD (Create, Read, Update, Delete)
operations using Node.js's built-in `fs` module, performed **synchronously**.
Todos are persisted as newline-separated, pretty-printed JSON objects in `db.txt`.

## Project Structure

```
Node.js-ToDo-
├── package.json
├── index.js
├── db.txt
└── README.md
```

## Todo Object Shape

```json
{
  "id": 1717849741506,
  "title": "get apple",
  "isCompleted": false,
  "createdAt": "2024-06-12T09:24:29.530Z",
  "updatedAt": "2024-06-12T09:24:29.530Z"
}
```

## Functions

| Function | Description |
|---|---|
| `createTodoSync(title)` | Creates a new todo and appends it synchronously to `db.txt`. |
| `getTodosSync()` | Returns the raw, unformatted contents of `db.txt`. |
| `getTodoSync(id)` | Returns a single todo (by id) as a stringified JSON object. |
| `updateTodoSync(id, updates)` | Updates a todo's fields and refreshes `updatedAt`. |
| `deleteTodoSync(id)` | Removes a todo from `db.txt` by id. |

## Usage

```js
const {
  createTodoSync,
  getTodosSync,
  getTodoSync,
  updateTodoSync,
  deleteTodoSync,
} = require("./index.js");

createTodoSync("get apple");
createTodoSync("get bananas");

console.log(getTodosSync());
```

## Running

```bash
npm start
```

## Notes

- Unique ids are generated with `Date.now()`.
- `createdAt` / `updatedAt` timestamps use `new Date().toISOString()`.
- Each todo is stored via `JSON.stringify(todo, null, 2)`, separated by `"\n"`.
