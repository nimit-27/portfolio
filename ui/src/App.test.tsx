import { render, screen } from '@testing-library/react';
import App, { portfolioPages } from './App';

test('renders creative homepage navigation', () => {
  render(<App />);
  expect(screen.getByAltText("Nimit in a black kurta")).toHaveAttribute("src", "/self/nimz_black_kurta.png");
  expect(screen.getByText(/creative developer/i)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /timeline/i })).toBeInTheDocument();
});

afterEach(() => window.history.replaceState(null, '', '/'));

test.each(portfolioPages)('renders the configured hexagons at $path', ({ path, title, description }) => {
  window.history.replaceState(null, '', path);
  render(<App />);
  expect(screen.getByText(title)).toBeInTheDocument();
  expect(screen.getByText(description)).toBeInTheDocument();
});
