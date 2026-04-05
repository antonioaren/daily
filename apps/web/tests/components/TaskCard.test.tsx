import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { TaskCard } from "@/components/TaskCard";
import type { Task } from "@daily/shared";

// Mock @dnd-kit/core
jest.mock("@dnd-kit/core", () => ({
  useDraggable: () => ({
    attributes: {},
    listeners: {},
    setNodeRef: jest.fn(),
    transform: null,
    isDragging: false,
  }),
}));

// Mock the useTasks hook
const mockUpdateTask = jest.fn();
const mockDeleteTask = jest.fn();

jest.mock("@/hooks/useTasks", () => ({
  useTasks: () => ({
    updateTask: mockUpdateTask,
    deleteTask: mockDeleteTask,
  }),
}));

function createMockTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "task-1",
    title: "Test Task",
    date: "2026-04-05",
    time: null,
    duration: null,
    isImportant: false,
    isCompleted: false,
    dueDate: null,
    calendarEventId: null,
    userId: "user-1",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe("TaskCard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders task title", () => {
    render(<TaskCard task={createMockTask({ title: "Buy groceries" })} />);
    expect(screen.getByText("Buy groceries")).toBeInTheDocument();
  });

  it("shows filled star when task is important", () => {
    render(<TaskCard task={createMockTask({ isImportant: true })} />);
    const starButton = screen.getByLabelText("Unmark as important");
    expect(starButton).toBeInTheDocument();
  });

  it("shows empty star when task is not important", () => {
    render(<TaskCard task={createMockTask({ isImportant: false })} />);
    const starButton = screen.getByLabelText("Mark as important");
    expect(starButton).toBeInTheDocument();
  });

  it("shows checkbox", () => {
    render(<TaskCard task={createMockTask()} />);
    const checkbox = screen.getByLabelText("Mark as complete");
    expect(checkbox).toBeInTheDocument();
  });

  it("shows strikethrough when completed", () => {
    render(<TaskCard task={createMockTask({ isCompleted: true, title: "Done task" })} />);
    const title = screen.getByText("Done task");
    expect(title).toHaveClass("line-through");
  });

  it("does not show strikethrough when not completed", () => {
    render(<TaskCard task={createMockTask({ isCompleted: false, title: "Active task" })} />);
    const title = screen.getByText("Active task");
    expect(title).not.toHaveClass("line-through");
  });

  it("shows duration badge when duration is set", () => {
    render(<TaskCard task={createMockTask({ duration: 30 })} />);
    expect(screen.getByText("30min")).toBeInTheDocument();
  });

  it("does not show duration badge when duration is null", () => {
    render(<TaskCard task={createMockTask({ duration: null })} />);
    expect(screen.queryByText(/min|h/)).not.toBeInTheDocument();
  });

  it("shows formatted duration for longer durations", () => {
    render(<TaskCard task={createMockTask({ duration: 90 })} />);
    expect(screen.getByText("1h 30min")).toBeInTheDocument();
  });

  it("toggles completed when checkbox is clicked", () => {
    render(<TaskCard task={createMockTask({ isCompleted: false })} />);
    fireEvent.click(screen.getByLabelText("Mark as complete"));
    expect(mockUpdateTask).toHaveBeenCalledWith("task-1", { isCompleted: true });
  });

  it("toggles important when star is clicked", () => {
    render(<TaskCard task={createMockTask({ isImportant: false })} />);
    fireEvent.click(screen.getByLabelText("Mark as important"));
    expect(mockUpdateTask).toHaveBeenCalledWith("task-1", { isImportant: true });
  });
});
