import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AuthForm } from '@/components/auth/auth-form';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock('@/hooks/use-session', () => ({
  useSession: () => ({ startSession: vi.fn(), notice: null, dismissNotice: vi.fn() }),
}));

describe('AuthForm validation', () => {
  it('shows inline errors and does not submit invalid registration data', async () => {
    const user = userEvent.setup();
    render(<AuthForm mode="register" nextPath="/events" />);

    await user.type(screen.getByLabelText(/email/i), 'not-an-email');
    await user.type(screen.getByLabelText(/^password$/i), 'short');
    await user.type(screen.getByLabelText(/confirm password/i), 'different');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/enter an email address/i)).toBeTruthy();
    expect(screen.getByText(/at least 8 characters/i)).toBeTruthy();
    expect(screen.getByText(/passwords do not match/i)).toBeTruthy();
  });

  it('requires a password on login', async () => {
    const user = userEvent.setup();
    render(<AuthForm mode="login" nextPath="/events" />);

    await user.type(screen.getByLabelText(/email/i), 'fan@example.com');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    expect(await screen.findByText(/enter your password/i)).toBeTruthy();
  });
});
