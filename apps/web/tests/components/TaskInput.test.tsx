import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { TaskInput } from "@/components/TaskInput";

const mockCreateTask = jest.fn().mockResolvedValue(undefined);

jest.mock("@/hooks/useTasks", () => ({
  useTasks: () => ({
    createTask: mockCreateTask,
  }),
}));

describe("TaskInput", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders input field with placeholder", () => {
    render(<TaskInput />);
    const input = screen.getByPlaceholderText("Add a task...");
    expect(input).toBeInTheDocument();
  });

  it("calls createTask when Enter is pressed with text", () => {
    render(<TaskInput />);
    const input = screen.getByPlaceholderText("Add a task...");

    fireEvent.change(input, { target: { value: "New task" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(mockCreateTask).toHaveBeenCalledWith({ title: "New task" });
  });

  it("does not call createTask when Enter is pressed with empty text", () => {
    render(<TaskInput />);
    const input = screen.getByPlaceholderText("Add a task...");

    fireEvent.keyDown(input, { key: "Enter" });

    expect(mockCreateTask).not.toHaveBeenCalled();
  });

  it("does not call createTask on other key presses", () => {
    render(<TaskInput />);
    const input = screen.getByPlaceholderText("Add a task...");

    fireEvent.change(input, { target: { value: "New task" } });
    fireEvent.keyDown(input, { key: "a" });

    expect(mockCreateTask).not.toHaveBeenCalled();
  });
});
