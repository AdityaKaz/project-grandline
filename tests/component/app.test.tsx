import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '@/App';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App', () => {
  it('renders the parked home page with hero, features and disclaimer', () => {
    renderAt('/');

    expect(screen.getByRole('heading', { level: 1, name: 'GrandLineDLE' })).toBeInTheDocument();
    expect(
      screen.getByText('One daily character for every saga. Unlimited rounds. Unlimited guesses.'),
    ).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 2, name: 'What is coming aboard' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 3, name: 'Daily Challenge' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 3, name: 'Unlimited' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 3, name: 'Nine story ranges' })).toBeVisible();

    expect(
      screen.getByText(
        'Unofficial fan project. Not affiliated with Eiichiro Oda, Shueisha, or Toei Animation.',
      ),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
  });

  it('shows the friendly not-found page for unknown routes', () => {
    renderAt('/not-a-real-page');

    expect(
      screen.getByRole('heading', { level: 1, name: 'This page drifted off the Grand Line.' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });
});
