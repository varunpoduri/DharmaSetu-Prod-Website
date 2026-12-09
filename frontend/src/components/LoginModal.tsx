import React, { useState, useRef, useEffect } from 'react';
import type { I18nContent } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Icon } from './Icon';
import { IconMedallion, SacredIcon } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';
import { oldWording } from '../data/i18n';

interface LoginModalProps {
    onClose: () => void;
    t: I18nContent;
}

export const LoginModal = ({ onClose, t }: LoginModalProps) => {
    const [mode, setMode] = useState<'login' | 'signup'>('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const { login, signup, loginWithGoogle, loginWithProvider } = useAuth();
    const { addToast } = useToast();
    const { isOld } = useContentVersion();
    // Old content view: pre-redesign wording (e.g. "Login" / "Sign Up").
    const loginLabel = oldWording(t.login, isOld);
    const signupLabel = oldWording(t.signup, isOld);
    const signedInToast = isOld ? t.welcome + '!' : 'Signed in.';
    const modalRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef);

    // Close on Escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            if (mode === 'login') {
                await login(email, password, rememberMe);
                addToast(signedInToast, 'success');
            } else {
                if (!name.trim()) {
                    setError('Name is required');
                    setIsSubmitting(false);
                    return;
                }
                if (password.length < 8) {
                    setError('Password must be at least 8 characters');
                    setIsSubmitting(false);
                    return;
                }
                await signup(name, email, password);
                addToast(isOld ? 'Account created! ' + t.welcome + '!' : 'Your account is ready.', 'success');
            }
            onClose();
        } catch (err: any) {
            const message = err?.message || (mode === 'login' ? 'Invalid email or password' : 'Signup failed');
            setError(message);
            addToast(message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoogleLogin = async () => {
        setIsSubmitting(true);
        try {
            const googleCredential = (window as any).googleLastCredential;
            if (googleCredential) {
                await loginWithGoogle(googleCredential);
                addToast(signedInToast, 'success');
                onClose();
            } else {
                addToast(
                    isOld
                        ? 'Google Sign-In requires active OAuth credentials. Please register or sign in with your email.'
                        : 'Google sign-in is not available yet. Please sign in with your email.',
                    'info',
                );
            }
        } catch (err: any) {
            addToast(err?.message || 'Google login failed', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSocialLogin = async (provider: 'facebook') => {
        setIsSubmitting(true);
        try {
            await loginWithProvider(provider);
            addToast(signedInToast, 'success');
            onClose();
        } catch (err: any) {
            addToast(err?.message || `${provider} login failed`, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A0816]/55 p-4 animate-fade-in"
            onClick={onClose}
        >
            <div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="login-modal-title"
                className="relative flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-ds-border bg-ds-ivory shadow-ds-2"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header band */}
                <div className="relative flex flex-col items-center bg-ds-darkpink px-6 pb-6 pt-7 text-center">
                    <IconMedallion icon="kamal" size="md" tone="darkpink" />
                    <h2 id="login-modal-title" className="mt-4 font-cormorant text-3xl font-semibold text-ds-ivory">
                        {mode === 'login' ? loginLabel : signupLabel}
                    </h2>
                    {isOld && (
                        <div className="mt-1 flex items-center justify-center gap-2" aria-hidden="true">
                            <div className="h-px w-6 bg-ds-gold/50" />
                            <SacredIcon name="om" size={14} className="text-ds-gold" />
                            <div className="h-px w-6 bg-ds-gold/50" />
                        </div>
                    )}
                    <p className="mt-1 text-sm text-ds-parchment/80">
                        {isOld
                            ? mode === 'login' ? 'Welcome back, devotee · Enter the sacred portal' : 'Begin your divine spiritual journey on Dharma Setu'
                            : mode === 'login' ? 'Welcome back to Dharma Setu.' : 'Save your bookings, sankalpas and preferences.'}
                    </p>
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute right-3 top-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ds-parchment/75 transition-colors hover:bg-white/10 hover:text-ds-ivory focus-visible:outline-ds-gold"
                        aria-label="Close"
                    >
                        <Icon name="x" className="h-5 w-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5 overflow-y-auto px-6 py-7 sm:px-8">
                    {error && (
                        <div role="alert" className="flex items-start gap-2 rounded-xl border border-ds-error/25 bg-ds-error-bg px-4 py-3 text-sm text-ds-error">
                            <Icon name="alert-triangle" className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Name (signup only) */}
                    {mode === 'signup' && (
                        <div>
                            <label htmlFor="login-name" className="mb-1.5 block text-sm font-semibold text-ds-text">{isOld ? 'Full Name' : 'Full name'}</label>
                            <div className="relative">
                                <Icon name="user-circle" className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ds-gold-ink" />
                                <input
                                    id="login-name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="ds-input pl-11"
                                    placeholder={isOld ? 'Enter your name' : 'Your name'}
                                    required
                                    autoComplete="name"
                                />
                            </div>
                        </div>
                    )}

                    {/* Email */}
                    <div>
                        <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-ds-text">Email</label>
                        <div className="relative">
                            <Icon name="mail" className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ds-gold-ink" />
                            <input
                                id="login-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="ds-input pl-11"
                                placeholder="you@example.com"
                                required
                                autoComplete="email"
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold text-ds-text">Password</label>
                        <div className="relative">
                            <Icon name="lock" className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ds-gold-ink" />
                            <input
                                id="login-password"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="ds-input pl-11 pr-12"
                                placeholder={
                                    mode === 'signup'
                                        ? isOld ? 'Min. 8 characters' : 'At least 8 characters'
                                        : isOld ? 'Enter password' : 'Your password'
                                }
                                required
                                minLength={mode === 'signup' ? 8 : undefined}
                                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ds-text-muted transition-colors hover:text-ds-text"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                <Icon name={showPassword ? 'eye-off' : 'eye'} className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Remember me (login only) */}
                    {mode === 'login' && (
                        <label htmlFor="remember-me" className="flex cursor-pointer select-none items-center gap-2 text-sm text-ds-text-muted">
                            <input
                                id="remember-me"
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="h-4 w-4 cursor-pointer rounded border-ds-border accent-[#6B1717]"
                            />
                            {isOld ? 'Remember me' : 'Keep me signed in on this device'}
                        </label>
                    )}

                    {/* Submit */}
                    <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="btn-primary w-full">
                        {isSubmitting ? 'Please wait' : mode === 'login' ? loginLabel : signupLabel}
                    </button>

                    {/* Divider */}
                    <div className="flex items-center gap-4 py-1">
                        <div className="h-px flex-1 bg-ds-border" />
                        <span className="text-xs font-medium text-ds-text-muted">{oldWording(t.loginOrContinue, isOld)}</span>
                        <div className="h-px flex-1 bg-ds-border" />
                    </div>

                    {/* Social sign-in (provider marks keep their own colours) */}
                    <div className="grid grid-cols-2 gap-3">
                        <button type="button" onClick={handleGoogleLogin} disabled={isSubmitting} className="btn-secondary w-full border-ds-border text-ds-text">
                            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                            {isOld ? t.loginWithGoogle?.replace('Continue with ', '') || 'Google' : 'Google'}
                        </button>
                        <button type="button" onClick={() => handleSocialLogin('facebook')} disabled={isSubmitting} className="btn-secondary w-full border-ds-border text-ds-text">
                            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                                <path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                            </svg>
                            {isOld ? t.loginWithFacebook?.replace('Continue with ', '') || 'Facebook' : 'Facebook'}
                        </button>
                    </div>

                    {/* Mode toggle */}
                    <p className="text-center text-sm text-ds-text-muted">
                        {mode === 'login' ? (isOld ? "Don't have an account?" : 'New to Dharma Setu?') : 'Already have an account?'}{' '}
                        <button
                            type="button"
                            onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
                            className="ds-link cursor-pointer"
                        >
                            {mode === 'login' ? signupLabel : loginLabel}
                        </button>
                    </p>
                </form>
            </div>
        </div>
    );
};
