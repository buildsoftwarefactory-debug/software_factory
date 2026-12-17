# Software Factory: Todo App

A personal todo web app built with **Next.js**. The code is written by a Warp software factory: an agent turns issues into pull requests, and a person reviews and merges them.

> **Status:** Planning. No app code yet. The first version is tracked in [issue #3](https://github.com/buildsoftwarefactory-debug/software_factory/issues/3).

## What the first version will do

- **Add** a task from a text input. Empty or whitespace-only input is ignored.
- **Complete** a task by toggling it. Completed tasks look different, for example with strikethrough.
- **Delete** a task from the list.
- **Persist** tasks and their completed state across page refreshes, using browser storage.
- **Look polished**, with a clean layout, readable text, and clear hover and checked states.

Accounts, shared lists, and a database are out of scope for now.

## How work flows

```text
Feature idea → GitHub issue → Pull request → Review → Merge
   (Warp drafts it, you approve)  (Warp implements)  (a person merges)
```

1. A feature idea goes to the factory, which drafts an issue with testable acceptance criteria.
2. After approval, the issue is published here.
3. The factory implements the issue on its own branch and opens a pull request against `main`.
4. A person reviews the PR, checks it against the acceptance criteria, and merges it.

## Run locally (once the app exists)

```bash
npm install
npm run dev
```

Then open http://localhost:3000.
