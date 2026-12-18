"use client";

import { useEffect, useRef, useState } from "react";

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
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState("");
  const editInputRef = useRef(null);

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
    if (editingId !== null) editInputRef.current?.focus();
  }, [editingId]);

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

  function clearCompleted() {
    setTasks(tasks.filter((task) => !task.completed));
  }

  function startEdit(task) {
    setEditingId(task.id);
    setEditDraft(task.text);
  }

  function saveEdit(event) {
    event.preventDefault();
    const text = editDraft.trim();
    if (!text) return;
    setTasks(tasks.map((task) => (task.id === editingId ? { ...task, text } : task)));
    setEditingId(null);
  }

  function cancelEdit() {
    setEditingId(null);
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
                {task.id === editingId ? (
                  <form className="edit-form" onSubmit={saveEdit}>
                    <input
                      ref={editInputRef}
                      type="text"
                      value={editDraft}
                      onChange={(event) => setEditDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") cancelEdit();
                      }}
                      aria-label="Edited task"
                    />
                    <button type="submit">Save</button>
                    <button type="button" onClick={cancelEdit}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <label className="task-main">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTask(task.id)}
                      />
                      <span className="task-text">{task.text}</span>
                    </label>
                    <div className="task-actions">
                      <button
                        type="button"
                        className="edit-btn"
                        onClick={() => startEdit(task)}
                        aria-label={`Edit "${task.text}"`}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => deleteTask(task.id)}
                        aria-label={`Delete "${task.text}"`}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}

        {tasks.length > 0 && (
          <footer className="status">
            <span>
              {remaining} of {tasks.length} remaining
            </span>
            {tasks.some((task) => task.completed) && (
              <button type="button" className="clear-completed-btn" onClick={clearCompleted}>
                Clear completed
              </button>
            )}
          </footer>
        )}
      </section>
    </main>
  );
}
