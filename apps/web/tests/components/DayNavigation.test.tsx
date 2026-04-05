import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { DayNavigation } from "@/components/DayNavigation";

const mockNavigateDay = jest.fn();
const mockSetSelectedDate = jest.fn();

jest.mock("@/hooks/useTasks", () => ({
  useTasks: () => ({
    selectedDate: "2026-04-05",
    navigateDay: mockNavigateDay,
    setSelectedDate: mockSetSelectedDate,
  }),
}));

jest.mock("@daily/shared", () => ({
  today: () => "2026-04-06",
}));

describe("DayNavigation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("shows the formatted date", () => {
    render(<DayNavigation />);
    // April 5, 2026 is a Sunday
    expect(screen.getByText(/Sunday/)).toBeInTheDocument();
    expect(screen.getByText(/Apr 5, 2026/)).toBeInTheDocument();
  });

  it("calls navigateDay with 'prev' when left arrow is clicked", () => {
    render(<DayNavigation />);
    const prevButton = screen.getByLabelText("Previous day");
    fireEvent.click(prevButton);
    expect(mockNavigateDay).toHaveBeenCalledWith("prev");
  });

  it("calls navigateDay with 'next' when right arrow is clicked", () => {
    render(<DayNavigation />);
    const nextButton = screen.getByLabelText("Next day");
    fireEvent.click(nextButton);
    expect(mockNavigateDay).toHaveBeenCalledWith("next");
  });

  it("shows Today button when selected date is not today", () => {
    render(<DayNavigation />);
    const todayButton = screen.getByText("Today");
    expect(todayButton).toBeInTheDocument();
  });

  it("calls setSelectedDate with today when Today button is clicked", () => {
    render(<DayNavigation />);
    const todayButton = screen.getByText("Today");
    fireEvent.click(todayButton);
    expect(mockSetSelectedDate).toHaveBeenCalledWith("2026-04-06");
  });
});
