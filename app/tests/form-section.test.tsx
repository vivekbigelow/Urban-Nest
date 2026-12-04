import { render, screen } from "@testing-library/react";
import FormSection from "@/app/components/FormSection";

describe("FormSection", () => {
  it("renders children", () => {
    render(
      <FormSection>
        <div>Test Content</div>
      </FormSection>,
    );

    expect(screen.getByText("Test Content")).toBeInTheDocument();
  });

  it("renders the title when provided", () => {
    render(
      <FormSection title="Personal Information">
        <div>Test Content</div>
      </FormSection>,
    );

    expect(
      screen.getByRole("heading", { name: "Personal Information" }),
    ).toBeInTheDocument();
  });

  it("renders the description when provided", () => {
    render(
      <FormSection description="Enter your personal information below.">
        <div>Test Content</div>
      </FormSection>,
    );

    expect(
      screen.getByText("Enter your personal information below."),
    ).toBeInTheDocument();
  });

  it("renders both title and description when provided", () => {
    render(
      <FormSection
        title="Personal Information"
        description="Enter your personal information below."
      >
        <div>Test Content</div>
      </FormSection>,
    );

    expect(
      screen.getByRole("heading", { name: "Personal Information" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Enter your personal information below."),
    ).toBeInTheDocument();

    expect(screen.getByText("Test Content")).toBeInTheDocument();
  });

  it("does not render the header when title and description are not provided", () => {
    const { container } = render(
      <FormSection>
        <div>Test Content</div>
      </FormSection>,
    );

    expect(
      container.querySelector(".form-section-header"),
    ).not.toBeInTheDocument();

    expect(screen.getByText("Test Content")).toBeInTheDocument();
  });

  it("renders the header when only the title is provided", () => {
    const { container } = render(
      <FormSection title="Personal Information">
        <div>Test Content</div>
      </FormSection>,
    );

    expect(container.querySelector(".form-section-header")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Personal Information" }),
    ).toBeInTheDocument();

    expect(
      container.querySelector(".form-section-description"),
    ).not.toBeInTheDocument();
  });

  it("renders the header when only the description is provided", () => {
    const { container } = render(
      <FormSection description="Enter your information.">
        <div>Test Content</div>
      </FormSection>,
    );

    expect(container.querySelector(".form-section-header")).toBeInTheDocument();

    expect(screen.getByText("Enter your information.")).toBeInTheDocument();

    expect(
      container.querySelector(".form-section-title"),
    ).not.toBeInTheDocument();
  });
});
