import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "./page";

afterEach(() => {
  vi.restoreAllMocks();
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

  it("ignores empty and whitespace-only input without console noise", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getByRole("button", { name: "Add" }));
    await user.type(screen.getByLabelText("New task"), "   ");
    await user.click(screen.getByRole("button", { name: "Add" }));
    fireEvent.change(screen.getByLabelText("New task"), { target: { value: "\t" } });
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(
      screen.getByText("No tasks yet. Add one above to get started."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(consoleError).not.toHaveBeenCalled();
    expect(consoleWarn).not.toHaveBeenCalled();
  });
});
