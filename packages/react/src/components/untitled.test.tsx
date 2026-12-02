import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RiCheckLine } from "@remixicon/react";
import { BadgeGroup } from "./badge-group/badge-group";
import { FeaturedIcon } from "./featured-icon/featured-icon";
import { PaginationDots } from "./pagination-dots/pagination-dots";

describe("FeaturedIcon", () => {
  it("renders a decorative icon in every theme", () => {
    const { container } = render(
      <>
        <FeaturedIcon icon={RiCheckLine} />
        <FeaturedIcon icon={RiCheckLine} theme="modern" />
        <FeaturedIcon icon={RiCheckLine} theme="outline" color="success" />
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
