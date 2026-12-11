// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

const replace = vi.fn();
const sendOtp = vi.fn();
const loginWithPhone = vi.fn();

vi.mock('expo-router', () => ({ useRouter: () => ({ replace }) }));
vi.mock('../../src/auth/AuthContext', () => ({ useAuth: () => ({ sendOtp, loginWithPhone }) }));

const { default: LoginPage } = await import('../../app/(auth)/login.jsx');

async function submitPhone(number = '9876543210') {
  fireEvent.change(screen.getByLabelText('Mobile number'), { target: { value: number } });
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Continue' })));
}

describe('Admin login', () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it('shows the redesigned sign-in screen', () => {
    render(<LoginPage />);
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeTruthy();
    expect(screen.getByText('Internal workspace')).toBeTruthy();
    expect(screen.getByText('A verification code will be sent to your number.')).toBeTruthy();
    expect(screen.getByText('Authorized personnel only')).toBeTruthy();
  });

  it('keeps only digits and rejects an invalid number without calling the backend', async () => {
    render(<LoginPage />);
    const input = screen.getByLabelText('Mobile number');
    fireEvent.change(input, { target: { value: '98a7-6' } });
    expect(input.value).toBe('9876');
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Continue' })));
    expect(screen.getByRole('alert').textContent).toContain('Enter a valid 10-digit mobile number.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(sendOtp).not.toHaveBeenCalled();
  });

  it('requests a code, verifies it and opens the dashboard', async () => {
    sendOtp.mockResolvedValue({ success: true });
    loginWithPhone.mockResolvedValue({ success: true });
    render(<LoginPage />);
    await submitPhone();
    expect(sendOtp).toHaveBeenCalledWith('9876543210');

    expect(screen.getByRole('heading', { name: 'Verify your mobile number' })).toBeTruthy();
    expect(screen.getByText('+91 ••••••3210')).toBeTruthy();
    expect(screen.getByText(/Resend code in \d+s/)).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Verification code'), { target: { value: '12 34' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Verify & Sign In' })));
    expect(loginWithPhone).toHaveBeenCalledWith('9876543210', '1234');
    expect(replace).toHaveBeenCalledWith('/dashboard');
  });

  it('shows the backend message for a wrong code and stays signed out', async () => {
    sendOtp.mockResolvedValue({ success: true });
    loginWithPhone.mockRejectedValue(new Error('Invalid or expired code.'));
    render(<LoginPage />);
    await submitPhone();
    fireEvent.change(screen.getByLabelText('Verification code'), { target: { value: '0000' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Verify & Sign In' })));
    expect(screen.getByRole('alert').textContent).toContain('Invalid or expired code.');
    expect(replace).not.toHaveBeenCalled();
  });

  it('shows an unauthorized-number error from the backend on the first step', async () => {
    sendOtp.mockRejectedValue(new Error('This number is not registered for Macra Admin.'));
    render(<LoginPage />);
    await submitPhone();
    expect(screen.getByRole('alert').textContent).toContain('This number is not registered for Macra Admin.');
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeTruthy();
  });

  it('goes back to edit the number with it kept', async () => {
    sendOtp.mockResolvedValue({ success: true });
    render(<LoginPage />);
    await submitPhone();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Edit mobile number' })));
    expect(screen.getByLabelText('Mobile number').value).toBe('9876543210');
  });
});
