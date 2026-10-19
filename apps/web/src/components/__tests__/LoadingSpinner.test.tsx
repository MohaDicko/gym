import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import LoadingSpinner from '../LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders spinner with correct role and aria-label', () => {
    render(<LoadingSpinner />);
    const spinner = screen.getByRole('status');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveAttribute('aria-label', 'Chargement...');
  });

  it('applies custom size when provided', () => {
    render(<LoadingSpinner size="4rem" />);
    const spinner = screen.getByRole('status');
    expect(spinner.style.width).toBe('4rem');
    expect(spinner.style.height).toBe('4rem');
  });
});
