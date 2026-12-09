import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Icon } from './Icon';
import { IconMedallion } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

/** Picks the original (Content: Old) or redesigned copy; hooks cannot run in the class below. */
const VersionText: React.FC<{ old: ReactNode; next: ReactNode }> = ({ old, next }) => {
    const { isOld } = useContentVersion();
    return <>{isOld ? old : next}</>;
};

interface Props {
    children: ReactNode;
    fallbackView?: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
    errorCount: number;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        errorCount: 0,
    };

    public static getDerivedStateFromError(error: Error): Partial<State> {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error);
        if (!import.meta.env.PROD) {
            console.error('Component stack:', errorInfo.componentStack);
        }
    }

    private handleRetry = () => {
        this.setState(prev => ({ hasError: false, error: undefined, errorCount: prev.errorCount + 1 }));
    };

    public render() {
        if (this.state.hasError) {
            return this.props.fallbackView || (
                <div role="alert" className="flex min-h-[60vh] flex-col items-center justify-center bg-ds-parchment px-4 py-16 text-center">
                    <IconMedallion icon="diya" size="lg" />
                    <h2 className="mt-6 font-cormorant text-3xl font-semibold text-ds-text"><VersionText old="Something went wrong" next="This page did not load" /></h2>
                    <p className="mx-auto mt-3 max-w-md leading-relaxed text-ds-text-muted">
                        <VersionText
                            old="This part of Dharma Setu didn't load properly. Please try again, or go back to the home page."
                            next="Something went wrong while opening this section. Try again, or return to the home page."
                        />
                    </p>
                    {/* Raw error details are for developers only; never shown in production builds. */}
                    {!import.meta.env.PROD && this.state.error && (
                        <pre className="mx-auto mt-4 max-h-48 max-w-xl overflow-auto rounded-xl border border-ds-border bg-ds-error-bg p-3 text-left text-xs text-ds-error">
                            {this.state.error.message}
                        </pre>
                    )}
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        {this.state.errorCount < 3 && (
                            <button type="button" onClick={this.handleRetry} className="btn-secondary">
                                <Icon name="refresh-cw" className="h-4 w-4" />
                                Try again
                            </button>
                        )}
                        <button type="button" onClick={() => { window.location.assign('/'); }} className="btn-primary">
                            <VersionText old="Go home" next="Go to home" />
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
