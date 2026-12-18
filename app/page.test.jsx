import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import Home from "./page";

afterEach(() => {
  window.localStorage.clear();
});

async function addTask(user, text) {
  await user.type(screen.getByLabelText("New task"), text);
  await user.click(screen.getByRole("button", { name: "Add" }));
}

describe("Todo app", () => {
  it("adds a task", async () => {
    const user = userEvent.setup();
    render(<Home />);

    await addTask(user, "Buy milk");

    expect(screen.getByText("Buy milk")).toBeInTheDocument();
    expect(screen.getByText("1 of 1 remaining")).toBeInTheDocument();
  });

  it("trims surrounding whitespace from added tasks", async () => {
    const user = userEvent.setup();
    render(<Home />);

    await addTask(user, "  Buy milk  ");

    expect(screen.getByText("Buy milk")).toBeInTheDocument();
  });

  it("toggles a task complete and back to incomplete", async () => {
    const user = userEvent.setup();
    render(<Home />);

    await addTask(user, "Buy milk");
    const checkbox = screen.getByRole("checkbox");
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(screen.getByText("0 of 1 remaining")).toBeInTheDocument();

    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
    expect(screen.getByText("1 of 1 remaining")).toBeInTheDocument();
  });

  it("deletes a task", async () => {
    const user = userEvent.setup();
    render(<Home />);

    await addTask(user, "Buy milk");
    await user.click(screen.getByRole("button", { name: 'Delete "Buy milk"' }));

    expect(screen.queryByText("Buy milk")).not.toBeInTheDocument();
    expect(
      screen.getByText("No tasks yet. Add one above to get started."),
    ).toBeInTheDocument();
  });

  it("keeps tasks across a reload via localStorage", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Home />);

    await addTask(user, "Buy milk");
    unmount(); // Leave the page...

    render(<Home />); // ...and reload it: the task comes back from storage.
    expect(screen.getByText("Buy milk")).toBeInTheDocument();
  });

  it("ignores empty and whitespace-only input", async () => {
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getByRole("button", { name: "Add" }));
    await user.type(screen.getByLabelText("New task"), "   ");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(
      screen.getByText("No tasks yet. Add one above to get started."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});

describe("Todo app editing", () => {
  async function beginEdit(user, text) {
    await user.click(screen.getByRole("button", { name: `Edit "${text}"` }));
    return screen.getByLabelText("Edited task");
  }

  it("saves an edited task text with Enter", async () => {
    const user = userEvent.setup();
    render(<Home />);
    await addTask(user, "Buy milk");
    await addTask(user, "Walk dog");

    const editInput = await beginEdit(user, "Buy milk");
    expect(editInput).toHaveFocus();
    await user.clear(editInput);
    await user.type(editInput, "Buy oat milk");
    await user.keyboard("{Enter}");

    expect(screen.getByText("Buy oat milk")).toBeInTheDocument();
    expect(screen.getByText("Walk dog")).toBeInTheDocument();
    expect(screen.queryByText("Buy milk")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Edited task")).not.toBeInTheDocument();
  });

  it("saves an edited task text with the Save button", async () => {
    const user = userEvent.setup();
    render(<Home />);
    await addTask(user, "Buy milk");

    const editInput = await beginEdit(user, "Buy milk");
    await user.clear(editInput);
    await user.type(editInput, "Buy oat milk");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(screen.getByText("Buy oat milk")).toBeInTheDocument();
    expect(screen.queryByText("Buy milk")).not.toBeInTheDocument();
  });

  it("keeps an edited text across a reload", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Home />);
    await addTask(user, "Buy milk");

    const editInput = await beginEdit(user, "Buy milk");
    await user.clear(editInput);
    await user.type(editInput, "Buy oat milk");
    await user.click(screen.getByRole("button", { name: "Save" }));
    unmount(); // Leave the page...

    render(<Home />); // ...and reload it: the edit comes back from storage.
    expect(screen.getByText("Buy oat milk")).toBeInTheDocument();
  });

  it("cancels an edit with Escape and restores the original text", async () => {
    const user = userEvent.setup();
    render(<Home />);
    await addTask(user, "Buy milk");

    const editInput = await beginEdit(user, "Buy milk");
    await user.clear(editInput);
    await user.type(editInput, "Something else");
    await user.keyboard("{Escape}");

    expect(screen.getByText("Buy milk")).toBeInTheDocument();
    expect(screen.queryByText("Something else")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Edited task")).not.toBeInTheDocument();
  });

  it("cancels an edit with the Cancel button", async () => {
    const user = userEvent.setup();
    render(<Home />);
    await addTask(user, "Buy milk");

    const editInput = await beginEdit(user, "Buy milk");
    await user.clear(editInput);
    await user.type(editInput, "Something else");
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.getByText("Buy milk")).toBeInTheDocument();
    expect(screen.queryByLabelText("Edited task")).not.toBeInTheDocument();
  });

  it("keeps the task text when saving an empty or whitespace-only edit", async () => {
    const user = userEvent.setup();
    render(<Home />);
    await addTask(user, "Buy milk");

    const editInput = await beginEdit(user, "Buy milk");
    await user.clear(editInput);
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(screen.getByLabelText("Edited task")).toHaveValue("");

    await user.type(editInput, "   ");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(screen.getByLabelText("Edited task")).toHaveValue("   ");
    expect(screen.queryByText("Buy milk")).not.toBeInTheDocument();
  });

  it("restores the original text when cancelling after clearing the edit", async () => {
    const user = userEvent.setup();
    render(<Home />);
    await addTask(user, "Buy milk");

    const editInput = await beginEdit(user, "Buy milk");
    await user.clear(editInput);
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.getByText("Buy milk")).toBeInTheDocument();
  });
});
