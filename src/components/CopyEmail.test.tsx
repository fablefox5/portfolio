import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CopyEmail } from "./CopyEmail";

describe("CopyEmail", () => {
  it("copies the address and announces it politely", async () => {
    const user = userEvent.setup();
    render(<CopyEmail email="me@example.com" />);
    await act(() => user.click(screen.getByRole("button", { name: /copy email/i })));
    await expect(navigator.clipboard.readText()).resolves.toBe("me@example.com");
    expect(screen.getByRole("button", { name: /copied/i })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Email address copied to clipboard");
  });
});
