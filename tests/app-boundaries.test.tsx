// @vitest-environment jsdom
import { Component, type ErrorInfo, type ReactNode } from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, cleanup, screen } from "@testing-library/react";

import NotFound, { metadata as notFoundMetadata } from "@/app/not-found";
import ErrorBoundaryUI from "@/app/error";
import FeedLoading from "@/app/loading";
import ProjectsLoading from "@/app/projects/loading";

afterEach(cleanup);

describe("NotFound", () => {
  it("renders an h1 and links back to the feed and to projects", () => {
    const { container } = render(<NotFound />);

    expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
    expect(container.querySelector('a[href="/"]')).not.toBeNull();
    expect(container.querySelector('a[href="/projects"]')).not.toBeNull();
  });

  it("sets the page title", () => {
    expect(notFoundMetadata.title).toBe("Not found · DigitalDash");
  });
});

describe("app/error.tsx boundary UI", () => {
  it("renders an alert with a Try again button that calls reset", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = Object.assign(new Error("boom"), { digest: "abc123" });
    const reset = vi.fn();

    render(<ErrorBoundaryUI error={error} reset={reset} />);

    expect(screen.getByRole("alert")).toBeTruthy();
    const button = screen.getByRole("button", { name: "Try again" });
    button.click();
    expect(reset).toHaveBeenCalledTimes(1);

    spy.mockRestore();
  });

  it("renders as the fallback of a real React error boundary", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    interface BoundaryState {
      error: (Error & { digest?: string }) | null;
    }

    class TestErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
      state: BoundaryState = { error: null };

      static getDerivedStateFromError(error: Error): BoundaryState {
        return { error };
      }

      componentDidCatch(error: Error, info: ErrorInfo) {
        console.error(error, info);
      }

      render() {
        if (this.state.error) {
          return <ErrorBoundaryUI error={this.state.error} reset={() => this.setState({ error: null })} />;
        }
        return this.props.children;
      }
    }

    function Throws(): ReactNode {
      throw new Error("kaboom");
    }

    render(
      <TestErrorBoundary>
        <Throws />
      </TestErrorBoundary>,
    );

    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();

    spy.mockRestore();
  });
});

describe("loading skeletons", () => {
  it("app/loading.tsx renders a status region", () => {
    render(<FeedLoading />);
    expect(screen.getByRole("status")).toBeTruthy();
  });

  it("app/projects/loading.tsx renders a status region", () => {
    render(<ProjectsLoading />);
    expect(screen.getByRole("status")).toBeTruthy();
  });
});
