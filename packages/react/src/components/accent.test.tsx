import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccentPicker } from "./accent-picker/accent-picker";
import { ACCENT_PRESETS, ThemeProvider, accentVariables, applyAccent, contrastWithWhite, startThemeTransition, useTheme } from "../foundations/theme";

const root = document.documentElement;
const accent600 = () => root.style.getPropertyValue("--ds-color-accent-600");

afterEach(() => {
  applyAccent("cobalt");
  localStorage.clear();
  delete (document as { startViewTransition?: unknown }).startViewTransition;
});

describe("accent helpers", () => {
  it("maps presets onto their ramp, shifted where text needs it", () => {
    expect(accentVariables("cobalt")).toBeNull();
    // The teal Windesign used to wear stays a preset too.
    expect(accentVariables("lagoon")!["--ds-color-accent-600"]).toBe("var(--ds-color-lagoon-600)");
    // The old default stays a preset, so a stored "terracotta" still resolves.
    expect(accentVariables("terracotta")!["--ds-color-accent-600"]).toBe("var(--ds-color-terracotta-600)");
    expect(accentVariables("blue")!["--ds-color-accent-600"]).toBe("var(--ds-color-blue-600)");
    expect(accentVariables("orange")!["--ds-color-accent-600"]).toBe("var(--ds-color-orange-700)");
    expect(accentVariables("orange")!["--ds-color-accent-950"]).toBe("var(--ds-color-orange-950)");
  });

  it("offers the seven presets, and still resolves the ones it no longer offers", () => {
    expect(ACCENT_PRESETS.filter((p) => !p.hidden).map((p) => p.id)).toEqual(["cobalt", "azure", "teal", "jade", "orange", "magenta", "iris"]);
    // The four brand colours sit on 600 of their own ramp, exactly as given.
    for (const id of ["azure", "jade", "magenta", "iris"]) expect(accentVariables(id)!["--ds-color-accent-600"]).toBe(`var(--ds-color-${id}-600)`);
    // A stored choice from before still gets its colour.
    expect(accentVariables("emerald")!["--ds-color-accent-600"]).toBe("var(--ds-color-emerald-700)");
    expect(accentVariables("purple")!["--ds-color-accent-600"]).toBe("var(--ds-color-purple-600)");
    expect(accentVariables("pink")!["--ds-color-accent-600"]).toBe("var(--ds-color-pink-700)");
    expect(accentVariables("sky")!["--ds-color-accent-600"]).toBe("var(--ds-color-sky-700)");
  });

  it("builds a custom ramp around the colour", () => {
    const vars = accentVariables("#2f6f4f")!;
    expect(vars["--ds-color-accent-600"]).toBe("#2f6f4f");
    expect(vars["--ds-color-accent-50"]).toBe("color-mix(in oklab, #2f6f4f, white 92%)");
    expect(vars["--ds-color-accent-900"]).toBe("color-mix(in oklab, #2f6f4f, black 48%)");
  });

  it("measures white text on a colour", () => {
    expect(contrastWithWhite("#000000")).toBeCloseTo(21, 0);
    expect(contrastWithWhite("#ffff00")).toBeLessThan(1.1);
    expect(contrastWithWhite("not a colour")).toBe(21);
  });
});

describe("startThemeTransition", () => {
  it("applies at once without the View Transitions API", () => {
    const update = vi.fn();
    startThemeTransition(update, { x: 10, y: 20 });
    expect(update).toHaveBeenCalledOnce();
    expect(root.dataset.themeTransition).toBeUndefined();
  });

  it("reveals from the origin when the API is there", async () => {
    let finish!: () => void;
    const finished = new Promise<void>((resolve) => (finish = resolve));
    const start = vi.fn((update: () => void) => {
      update();
      return { finished };
    });
    (document as { startViewTransition?: unknown }).startViewTransition = start;
    const update = vi.fn();
    startThemeTransition(update, { x: 10, y: 20 });
    expect(start).toHaveBeenCalledWith(update);
    expect(root.style.getPropertyValue("--ds-reveal-x")).toBe("10px");
    expect(root.style.getPropertyValue("--ds-reveal-y")).toBe("20px");
    expect(root.dataset.themeTransition).toBe("");
    finish();
    await finished;
    await Promise.resolve();
    expect(root.dataset.themeTransition).toBeUndefined();
  });
});

describe("AccentPicker", () => {
  function Current() {
    return <output>{useTheme().accent}</output>;
  }

  it("re-tints the page from a swatch and remembers it", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider storageKey={null} accentStorageKey="test-accent">
        <AccentPicker />
        <Current />
      </ThemeProvider>,
    );
    expect(screen.getByRole("radio", { name: "Cobalt" })).toBeChecked();
    expect(screen.getByRole("button", { name: /Reset/ })).toBeDisabled();

    await user.click(screen.getByRole("radio", { name: "Iris" }));
    expect(screen.getByRole("radio", { name: "Iris" })).toBeChecked();
    expect(accent600()).toBe("var(--ds-color-iris-600)");
    expect(localStorage.getItem("test-accent")).toBe("iris");
    expect(screen.getByText("Accent: Iris")).toHaveAttribute("role", "status");

    await user.click(screen.getByRole("button", { name: /Reset/ }));
    expect(screen.getByText("cobalt")).toBeInTheDocument();
    expect(accent600()).toBe("");
    expect(localStorage.getItem("test-accent")).toBeNull();
  });

  it("keeps a typed custom colour in the hex field", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider storageKey={null} accentStorageKey={null}>
        <AccentPicker />
        <Current />
      </ThemeProvider>,
    );
    await user.click(screen.getByRole("button", { name: /Custom/ }));
    const hex = screen.getByRole("textbox", { name: "Hex" });
    await user.clear(hex);
    await user.type(hex, "#0f766e{Enter}");
    expect(accent600()).toBe("#0F766E");
    // The field shows the colour that was typed, not the one before it.
    expect(hex).toHaveValue("#0F766E");
  });

  it("restores a stored accent and warns about a pale custom one", () => {
    localStorage.setItem("test-accent", "#f5d76e");
    render(
      <ThemeProvider storageKey={null} accentStorageKey="test-accent">
        <AccentPicker />
      </ThemeProvider>,
    );
    expect(accent600()).toBe("#f5d76e");
    expect(screen.getAllByRole("radio").every((radio) => !(radio as HTMLInputElement).checked)).toBe(true);
    // Announced once, and shown under the swatches for people who see the page.
    expect(screen.getByRole("status")).toHaveTextContent(/hard to read/);
    expect(screen.getAllByText(/hard to read/)).toHaveLength(2);
  });
});
