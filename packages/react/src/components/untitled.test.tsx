import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CheckIcon } from "../icons/generated/check";
import { BadgeGroup } from "./badge-group/badge-group";
import { FeaturedIcon } from "./featured-icon/featured-icon";
import { PaginationDots } from "./pagination-dots/pagination-dots";

describe("FeaturedIcon", () => {
  it("renders a decorative icon in every theme", () => {
    const { container } = render(
      <>
        <FeaturedIcon icon={CheckIcon} />
        <FeaturedIcon icon={CheckIcon} theme="modern" />
        <FeaturedIcon icon={CheckIcon} theme="outline" color="success" />
      </>,
    );
    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(3);
    svgs.forEach((svg) => expect(svg).toHaveAttribute("aria-hidden"));
  });
});

describe("BadgeGroup", () => {
  it("is plain text without a destination", () => {
    render(<BadgeGroup badge="New">Dark mode is here</BadgeGroup>);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("Dark mode is here")).toBeInTheDocument();
  });

  it("becomes one link with an href", () => {
    render(
      <BadgeGroup badge="New" href="/changelog">
        Dark mode is here
      </BadgeGroup>,
    );
    expect(screen.getByRole("link")).toHaveTextContent("NewDark mode is here");
  });
});

describe("PaginationDots", () => {
  it("labels each dot, marks the current one and changes page", async () => {
    const onPageChange = vi.fn();
    render(<PaginationDots total={4} page={2} onPageChange={onPageChange} />);
    expect(screen.getByRole("button", { name: "Page 2 of 4" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Page 1 of 4" })).not.toHaveAttribute("aria-current");
    await userEvent.click(screen.getByRole("button", { name: "Page 4 of 4" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });
});

describe("TableCard", () => {
  it("shows the header, selects rows and sorts by a column", async () => {
    const user = userEvent.setup();
    const { TableCardExample } = await import("../blocks/table-card/table-card-example");
    render(<TableCardExample />);
    expect(screen.getByRole("heading", { name: "Team members" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 selected");

    const rows = () => screen.getAllByRole("row").slice(1);
    expect(rows()[0]).toHaveTextContent("Andi Lane");
    await user.click(screen.getByRole("columnheader", { name: /Name/ }));
    expect(rows()[0]).toHaveTextContent("Phoenix Baker");

    await user.click(screen.getAllByRole("checkbox")[0]!);
    expect(screen.getByRole("status")).toHaveTextContent("12 selected");
  });
});

describe("Framed cards", () => {
  it("puts the header in the shell and the rest in the inset panel", async () => {
    const { TableCardExample } = await import("../blocks/table-card/table-card-example");
    const { container } = render(<TableCardExample variant="framed" />);
    const shell = container.querySelector(".bui-card-framed")!;
    const panel = shell.querySelector(":scope > .bui-card-panel")!;
    expect(shell.querySelector(":scope > div h2")).toHaveTextContent("Team members");
    expect(panel.querySelector("table")).toBeInTheDocument();
    expect(panel.querySelector("table h2")).toBeNull();
  });
});
