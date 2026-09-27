import Footer from "./footer"
import { render, screen } from "@testing-library/react"

test('renders LeaseLoop 2026', () => {
    render(<Footer />)

    expect(screen.getByText("LeaseLoop 2026")).toBeInTheDocument()

})