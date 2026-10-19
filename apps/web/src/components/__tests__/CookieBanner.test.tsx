import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import CookieBanner from '../CookieBanner';

describe('CookieBanner', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  it('displays cookie banner after timer delay when consent not set', () => {
    render(<CookieBanner />);

    expect(screen.queryByText(/Ce site utilise des cookies/i)).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1600);
    });

    expect(screen.getByText(/Ce site utilise des cookies/i)).toBeInTheDocument();
  });

  it('stores accepted consent and hides banner when clicking Accepter', () => {
    render(<CookieBanner />);

    act(() => {
      vi.advanceTimersByTime(1600);
    });

    const acceptBtn = screen.getByRole('button', { name: /accepter/i });
    fireEvent.click(acceptBtn);

    expect(localStorage.getItem('cookie-consent')).toBe('accepted');
    expect(screen.queryByText(/Gestion des cookies/i)).not.toBeInTheDocument();
  });

  it('stores declined consent and hides banner when clicking Refuser', () => {
    render(<CookieBanner />);

    act(() => {
      vi.advanceTimersByTime(1600);
    });

    const declineBtn = screen.getByRole('button', { name: /refuser/i });
    fireEvent.click(declineBtn);

    expect(localStorage.getItem('cookie-consent')).toBe('declined');
    expect(screen.queryByText(/Gestion des cookies/i)).not.toBeInTheDocument();
  });
});
