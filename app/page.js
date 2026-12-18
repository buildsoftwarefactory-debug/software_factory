"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "todo-app.tasks";

// randomUUID is only available in secure contexts (HTTPS or localhost) and can
// throw; any failure falls back to a locally generated id.
function newTaskId(tasks) {
  try {
    return crypto.randomUUID();
  } catch {
    return fallbackTaskId(tasks);
  }
}

function fallbackTaskId(tasks) {
  const taken = new Set(tasks.map((task) => task.id));
  let id = `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  while (taken.has(id)) {
    id = `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  }
  return id;
}

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setTasks(JSON.parse(saved));
    } catch {
      // Corrupt or unavailable storage: start with an empty list.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Storage unavailable (e.g. private mode): tasks live for this visit only.
    }
  }, [tasks, loaded]);

  function addTask(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setTasks([...tasks, { id: newTaskId(tasks), text, completed: false }]);
    setDraft("");
  }

  function toggleTask(id) {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)));
  }

  function deleteTask(id) {
    setTasks(tasks.filter((task) => task.id !== id));
  }

  const remaining = tasks.filter((task) => !task.completed).length;

  return (
    <main className="container">
      <section className="app">
        <header className="header">
          <h1>Todo</h1>
          <p className="subtitle">A simple task list that stays with you.</p>
        </header>

        <form className="add-form" onSubmit={addTask}>
          <input
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="What needs doing?"
            aria-label="New task"
          />
          <button type="submit">Add</button>
        </form>

        {tasks.length === 0 ? (
          <p className="empty">No tasks yet. Add one above to get started.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className={task.completed ? "task completed" : "task"}>
                <label className="task-main">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                  />
                  <span className="task-text">{task.text}</span>
                </label>
                <button
                  type="button"
                  className="delete-btn"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Delete "${task.text}"`}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}

        {tasks.length > 0 && (
          <footer className="status">
            {remaining} of {tasks.length} remaining
          </footer>
        )}
      </section>
    </main>
  );
}
