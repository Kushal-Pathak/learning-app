import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { StudyCodeRunner, type RunCode, type RunResult } from "..";

// TEST-ONLY mock adapter. It never executes code: each call returns a promise
// that the test settles by hand. It must not be used as a real runner.
function createMockRunner() {
  const calls: {
    request: Parameters<RunCode>[0];
    signal: AbortSignal;
    resolve: (result: RunResult) => void;
    reject: (error: Error) => void;
  }[] = [];

  const runCode: RunCode = (request, signal) =>
    new Promise<RunResult>((resolve, reject) => {
      calls.push({ request, signal, resolve, reject });

      signal.addEventListener("abort", () =>
        reject(new DOMException("Aborted", "AbortError")),
      );
    });

  return { runCode: vi.fn(runCode), calls };
}

const source = "int main(void) { return 0; }";
const ok = (stdout: string): RunResult => ({ status: "success", stdout, stderr: "", exitCode: 0 });

const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const editor = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: /source code editor/i });
const stdinField = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: /input \(stdin\)/i });

describe("StudyCodeRunner without an adapter", () => {
  it("keeps Run disabled, explains why, and never shows output", async () => {
    const user = userEvent.setup();

    render(<StudyCodeRunner language="c" initialCode={source} stdin="1 2" />);

    const run = button("Run");

    expect(run.disabled).toBe(true);

    const noticeId = run.getAttribute("aria-describedby");

    expect(noticeId && document.getElementById(noticeId)?.textContent).toMatch(
      /running code is not available here/i,
    );
    expect(screen.queryByRole("region", { name: "Program output" })).toBeNull();

    // Editing and Reset still work.
    await user.type(editor(), " // edited");
    await user.clear(stdinField());

    expect(editor().value).toContain("// edited");

    await user.click(button("Reset"));

    expect(editor().value).toBe(source);
    expect(stdinField().value).toBe("1 2");
  });
});

describe("StudyCodeRunner with a mock adapter", () => {
  it("does not run on mount and sends the edited code and input", async () => {
    const user = userEvent.setup();
    const { runCode, calls } = createMockRunner();

    render(<StudyCodeRunner language="c" initialCode={source} stdin="5" runCode={runCode} />);

    expect(runCode).not.toHaveBeenCalled();

    await user.type(editor(), "X");
    await user.click(button("Run"));

    expect(calls).toHaveLength(1);
    expect(calls[0].request).toEqual({ language: "c", source: `${source}X`, stdin: "5" });
    expect(screen.getByRole("status").textContent).toBe("Running…");
    expect(button("Stop")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Run" })).toBeNull();

    await act(async () => calls[0].resolve(ok("Sum = 30\n")));

    expect(screen.getByRole("status").textContent).toBe("Program finished (exit code 0).");
    expect(screen.getByRole("region", { name: "Program output" }).textContent).toBe("Sum = 30\n");
    expect(button("Run").disabled).toBe(false);
  });

  it("shows compiler errors separately from output", async () => {
    const user = userEvent.setup();
    const { runCode, calls } = createMockRunner();

    render(<StudyCodeRunner language="c" initialCode={source} runCode={runCode} />);

    await user.click(button("Run"));
    await act(async () =>
      calls[0].resolve({
        status: "compile-error",
        stdout: "",
        stderr: "main.c:1: error: expected ';'",
        exitCode: 1,
      }),
    );

    expect(screen.getByRole("status").textContent).toBe("Compilation failed (exit code 1).");
    expect(screen.getByRole("region", { name: "Program errors" }).textContent).toContain("expected ';'");
    expect(screen.queryByRole("region", { name: "Program output" })).toBeNull();
  });

  it("reports adapter failures without inventing output", async () => {
    const user = userEvent.setup();
    const { runCode, calls } = createMockRunner();

    render(<StudyCodeRunner language="c" initialCode={source} runCode={runCode} />);

    await user.click(button("Run"));
    await act(async () => calls[0].reject(new Error("Service unreachable")));

    expect(screen.getByRole("status").textContent).toBe("Run failed: Service unreachable");
    expect(screen.queryByRole("region", { name: "Program output" })).toBeNull();
  });

  it("handles an adapter that throws synchronously", async () => {
    const user = userEvent.setup();
    const runCode: RunCode = () => {
      throw new Error("Bad configuration");
    };

    render(<StudyCodeRunner language="c" initialCode={source} runCode={runCode} />);

    await user.click(button("Run"));

    expect((await screen.findByText("Run failed: Bad configuration")).getAttribute("role")).toBe("status");
  });

  it("cancels through the AbortSignal and ignores the late result", async () => {
    const user = userEvent.setup();
    const { runCode, calls } = createMockRunner();

    render(<StudyCodeRunner language="c" initialCode={source} runCode={runCode} />);

    await user.click(button("Run"));
    await user.click(button("Stop"));

    expect(calls[0].signal.aborted).toBe(true);
    expect(screen.getByRole("status").textContent).toBe("Run stopped.");

    await act(async () => calls[0].resolve(ok("too late")));

    expect(screen.getByRole("status").textContent).toBe("Run stopped.");
    expect(screen.queryByText("too late")).toBeNull();
  });

  it("ignores a stale result after a newer run started", async () => {
    const user = userEvent.setup();
    const { runCode, calls } = createMockRunner();

    render(<StudyCodeRunner language="c" initialCode={source} runCode={runCode} />);

    await user.click(button("Run"));
    await user.click(button("Stop"));
    await user.click(button("Run"));

    expect(calls).toHaveLength(2);

    await act(async () => calls[1].resolve(ok("second")));
    await act(async () => calls[0].resolve(ok("first")));

    expect(screen.getByRole("region", { name: "Program output" }).textContent).toBe("second");
  });

  it("clears output and aborts on Reset, and aborts on unmount", async () => {
    const user = userEvent.setup();
    const { runCode, calls } = createMockRunner();

    const { unmount } = render(
      <StudyCodeRunner language="c" initialCode={source} runCode={runCode} />,
    );

    await user.click(button("Run"));
    await act(async () => calls[0].resolve(ok("done")));
    await user.click(button("Reset"));

    expect(screen.queryByText("done")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("");

    await user.click(button("Run"));
    await user.click(button("Reset"));

    expect(calls[1].signal.aborted).toBe(true);
    expect(button("Run")).toBeTruthy();

    await user.click(button("Run"));
    unmount();

    expect(calls[2].signal.aborted).toBe(true);
  });

  it("does not start a second run while one is in progress", async () => {
    const user = userEvent.setup();
    const { runCode, calls } = createMockRunner();

    render(<StudyCodeRunner language="c" initialCode={source} runCode={runCode} />);

    await user.click(button("Run"));

    // Run is replaced by Stop while running, so it cannot be pressed twice.
    expect(screen.queryByRole("button", { name: "Run" })).toBeNull();
    expect(calls).toHaveLength(1);
  });

  it("shows program text as text, never as markup", async () => {
    const user = userEvent.setup();
    const { runCode, calls } = createMockRunner();

    const { container } = render(
      <StudyCodeRunner language="c" initialCode={source} runCode={runCode} />,
    );

    await user.click(button("Run"));
    await act(async () => calls[0].resolve(ok('<img src=x onerror="alert(1)">')));

    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("region", { name: "Program output" }).textContent).toBe(
      '<img src=x onerror="alert(1)">',
    );
  });
});
