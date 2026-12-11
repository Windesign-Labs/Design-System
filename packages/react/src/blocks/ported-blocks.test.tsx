import { render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "motion/react";
import { OrdersChartCard } from "../charts/revenue-chart/orders-chart-card";
import { RevenueChartCard } from "../charts/revenue-chart/revenue-chart-card";
import { AgentThinking } from "./agent-thinking/agent-thinking";
import { DashboardSidebar } from "./sidebar/dashboard-sidebar";

/**
 * Smoke tests for the blocks ported from BoardUI: each renders without
 * throwing and shows its key content. Behaviour is BoardUI's; these guard
 * the conversion (imports, patches, tokens) rather than re-test it.
 */

beforeAll(() => {
  MotionGlobalConfig.skipAnimations = true;
});
afterAll(() => {
  MotionGlobalConfig.skipAnimations = false;
});

describe("ported blocks", () => {
  it("AgentThinking shows its label", () => {
    render(<AgentThinking variant="wave" label="Thinking" showTimer={false} />);
    expect(screen.getByText("Thinking")).toBeInTheDocument();
  });

  it("DashboardSidebar shows the default navigation and a fictional user", () => {
    render(<DashboardSidebar showThemeToggle={false} />);
    expect(screen.getAllByRole("link", { name: "Home" }).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Alex Morgan").length).toBeGreaterThan(0);
  });

  it("Revenue and orders chart cards render their headlines", () => {
    render(
      <>
        <RevenueChartCard />
        <OrdersChartCard />
      </>,
    );
    expect(screen.getByText("Revenue")).toBeInTheDocument();
  });
});
