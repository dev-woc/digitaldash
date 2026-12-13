// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, cleanup, screen } from "@testing-library/react";

const { mockUseFormStatus } = vi.hoisted(() => ({
  mockUseFormStatus: vi.fn().mockReturnValue({
    pending: false,
    data: null,
    method: null,
    action: null,
  }),
}));

vi.mock("react-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-dom")>();
  return {
    ...actual,
    useFormStatus: mockUseFormStatus,
  };
});

import { DeletePostForm } from "@/components/DeletePostForm";

afterEach(cleanup);

describe("DeletePostForm", () => {
  it("does not call action when confirm is cancelled", () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const action = vi.fn();

    render(<DeletePostForm action={action} id="p1" title="Test Post" />);

    screen.getByRole("button").click();
    expect(action).not.toHaveBeenCalled();
  });

  it("calls action when confirm is accepted", () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const action = vi.fn();

    render(<DeletePostForm action={action} id="p1" title="Test Post" />);

    screen.getByRole("button").click();
    expect(action).toHaveBeenCalledTimes(1);
  });

  it("button has correct aria-label", () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const action = vi.fn();

    render(<DeletePostForm action={action} id="p1" title="My Post" />);

    const button = screen.getByRole("button");
    expect(button.getAttribute("aria-label")).toBe("Delete My Post");
  });

  it("shows Deleting… and disabled state when pending", () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const action = vi.fn();

    mockUseFormStatus.mockReturnValue({
      pending: true,
      data: null,
      method: null,
      action: null,
    });

    render(<DeletePostForm action={action} id="p1" title="Test" />);

    const pendingBtn = screen.getByRole("button");
    expect((pendingBtn as HTMLButtonElement).disabled).toBe(true);
    expect(pendingBtn.textContent).toBe("Deleting…");
  });
});
