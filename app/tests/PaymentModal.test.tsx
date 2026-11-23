import { render, screen, fireEvent } from "@testing-library/react";
import PaymentModal from "@/app/components/PaymentModal";

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2026, 10, 17, 12)); // Nov 17, 2026
});
afterEach(() => jest.useRealTimers());

function setup() {
  const onSubmit = jest.fn();
  render(<PaymentModal listingTitle="Private Room Near Campus" amount={900} onClose={jest.fn()} onSubmit={onSubmit} />);
  const fill = (card: string, expiry: string, cvc: string) => {
    fireEvent.change(screen.getByLabelText(/Demo card number/), { target: { value: card } });
    fireEvent.change(screen.getByLabelText(/Expiry/), { target: { value: expiry } });
    fireEvent.change(screen.getByLabelText(/CVC/), { target: { value: cvc } });
  };
  const submit = () => fireEvent.click(screen.getByText("SUBMIT"));
  return { onSubmit, fill, submit };
}

test("empty submit shows 3 errors, the hint line, and sends nothing", () => {
  const { submit, onSubmit } = setup();
  submit();
  expect(screen.getByText("Enter exactly 16 digits.")).toBeInTheDocument();
  expect(screen.getByText("Enter a valid future expiry (MM/YY).")).toBeInTheDocument();
  expect(screen.getByText("Enter a 3-digit CVC.")).toBeInTheDocument();
  expect(screen.getByText("After Submit: correct the highlighted formats to continue.")).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("LD-06-V: bad formats show the 3 field errors", () => {
  const { fill, submit, onSubmit } = setup();
  fill("0000 0000 0000", "13/20", "12");
  submit();
  expect(screen.getByText("Enter exactly 16 digits.")).toBeInTheDocument();
  expect(screen.getByText("Enter a valid future expiry (MM/YY).")).toBeInTheDocument();
  expect(screen.getByText("Enter a 3-digit CVC.")).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("expiry: last month is rejected, this month is accepted", () => {
  const { fill, submit, onSubmit } = setup();
  fill("4242 4242 4242 4242", "10/26", "123");
  submit();
  expect(screen.getByText("Enter a valid future expiry (MM/YY).")).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
  fill("4242 4242 4242 4242", "11/26", "123");
  submit();
  expect(onSubmit).toHaveBeenCalledTimes(1);
});

test("valid card + Failure sends only 'failure' (no card details, no network)", () => {
  const fetchSpy = jest.fn();
  globalThis.fetch = fetchSpy as unknown as typeof fetch;
  const { fill, submit, onSubmit } = setup();
  fill("4242 4242 4242 4242", "12/28", "123");
  fireEvent.click(screen.getByText("Failure"));
  submit();
  expect(onSubmit.mock.calls).toEqual([["failure"]]);
  expect(fetchSpy).not.toHaveBeenCalled();
});

test("card without spaces + Success sends only 'success'", () => {
  const { fill, submit, onSubmit } = setup();
  fill("4242424242424242", "12/28", "123");
  submit(); // Success is selected by default
  expect(onSubmit.mock.calls).toEqual([["success"]]);
});
