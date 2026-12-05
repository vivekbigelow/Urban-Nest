import { render, screen, fireEvent } from "@testing-library/react";
import ProposalModal from "@/app/components/ProposalModal";

function setup() {
  const onSubmit = jest.fn();
  const onClose = jest.fn();
  const utils = render(<ProposalModal listingTitle="Private Room Near Campus" onClose={onClose} onSubmit={onSubmit} />);
  const fill = (amount: string, moveIn: string, moveOut: string) => {
    fireEvent.change(screen.getByLabelText(/Proposal amount/), { target: { value: amount } });
    fireEvent.change(screen.getByLabelText(/Move-in date/), { target: { value: moveIn } });
    fireEvent.change(screen.getByLabelText(/Move-out date/), { target: { value: moveOut } });
  };
  const submit = () => fireEvent.click(screen.getByText("SUBMIT"));
  return { ...utils, onSubmit, onClose, fill, submit };
}

test("empty submit shows 3 errors and sends nothing", () => {
  const { submit, onSubmit } = setup();
  submit();
  expect(screen.getByText("Enter a positive amount (up to 2 decimals).")).toBeInTheDocument();
  expect(screen.getByText("Move-in date is required.")).toBeInTheDocument();
  expect(screen.getByText("Move-out date is required.")).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("rejects amount 0 and amount with 3 decimals", () => {
  const { fill, submit, onSubmit } = setup();
  fill("0", "2026-12-01", "2027-05-31");
  submit();
  expect(screen.getByText("Enter a positive amount (up to 2 decimals).")).toBeInTheDocument();
  fill("10.555", "2026-12-01", "2027-05-31");
  submit();
  expect(screen.getByText("Enter a positive amount (up to 2 decimals).")).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("rejects move-out on the same day as move-in", () => {
  const { fill, submit, onSubmit } = setup();
  fill("900", "2026-12-01", "2026-12-01");
  submit();
  expect(screen.getByText("Move-out must be after move-in.")).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("valid proposal sends amount and both dates", () => {
  const { fill, submit, onSubmit } = setup();
  fill("900", "2026-12-01", "2027-05-31");
  submit();
  expect(onSubmit).toHaveBeenCalledWith({ amount: 900, moveInDate: "2026-12-01", moveOutDate: "2027-05-31" });
});

test("closes on CLOSE and outside click, not on inside click; locks page scroll", () => {
  const { container, onClose, unmount } = setup();
  expect(document.body.style.overflow).toBe("hidden");
  fireEvent.click(screen.getByText("Submit a Proposal")); // inside the white box
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.click(container.firstChild as Element); // dark area
  fireEvent.click(screen.getByText("CLOSE"));
  expect(onClose).toHaveBeenCalledTimes(2);
  unmount();
  expect(document.body.style.overflow).toBe("");
});
