import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ErrorBoundary from './ErrorBoundary.jsx';

function Broken() {
  throw new Error('boom');
}

describe('ErrorBoundary', () => {
  it('shows a message instead of a blank page when a child crashes', () => {
    // React and our componentDidCatch log the crash; keep the test output quiet.
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );

    expect(screen.getByText(/Something went wrong/)).toBeTruthy();
  });
});
