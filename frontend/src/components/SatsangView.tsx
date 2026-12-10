/**
 * Satsang Community — circle list (R8).
 * Real circles only: names, member counts and "here now" counts come from the server.
 * Logged-out visitors can browse public circles; starting or joining needs an account.
 */
import React, { useCallback, useEffect, useId, useMemo, useState } from 'react';
import type { I18nContent } from '../types';
import {
    getSatsangCircles,
    createSatsangCircle,
    joinSatsangCircleWithCode,
    type SatsangCircle,
} from '../services/apiService';
import { useAuth } from '../contexts/AuthContext';
import { useModal } from '../contexts/ModalContext';
import { useToast } from '../contexts/ToastContext';
import { navigate, routeToPath } from '../routes';
import { SacredIcon, Badge } from './sacred';
import { AssemblyRing, CARD, EYEBROW, StateNote, plural, timeAgo } from './satsang/SatsangParts';

interface SatsangViewProps {
    t: I18nContent;
}

type Filter = 'all' | 'mine';

const errorText = (err: unknown, fallback: string) => (err instanceof Error && err.message ? err.message : fallback);

const CircleCard: React.FC<{ circle: SatsangCircle }> = ({ circle }) => {
    const href = routeToPath('satsang', circle.id);
    return (
        <li>
            <a
                href={href}
                onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                    e.preventDefault();
                    navigate('satsang', circle.id);
                }}
                className={`${CARD} group flex h-full flex-col gap-4 p-5 no-underline transition-[border-color,box-shadow] duration-300 hover:border-[#D9C48E] hover:shadow-[0_2px_4px_rgba(66,43,28,0.05),0_18px_36px_-18px_rgba(66,43,28,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon sm:p-6`}
            >
                <div className="flex items-start gap-4">
                    <AssemblyRing members={circle.memberCount} online={circle.onlineCount} size={68} />
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {circle.visibility === 'private' ? <Badge tone="gold">Private</Badge> : null}
                            {circle.isMember ? <Badge tone="darkpink">{circle.role === 'owner' ? 'You started this' : 'Member'}</Badge> : null}
                        </div>
                        <h3 className="mt-1.5 break-words font-cormorant text-2xl font-semibold leading-tight text-ds-text [overflow-wrap:anywhere] group-hover:text-ds-maroon">{circle.name}</h3>
                    </div>
                </div>
                <p className="line-clamp-3 text-[15px] leading-relaxed text-ds-text-muted">{circle.description}</p>
                <dl className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-ds-border pt-3 text-sm text-ds-text-muted">
                    <div className="flex items-center gap-1">
                        <dt className="sr-only">Members</dt>
                        <dd className="font-semibold text-ds-text">{plural(circle.memberCount, 'member')}</dd>
                    </div>
                    <div className="flex items-center gap-1">
                        <dt className="sr-only">Discussions</dt>
                        <dd>{plural(circle.postCount, 'discussion')}</dd>
                    </div>
                    {circle.onlineCount > 0 ? (
                        <div className="flex items-center gap-1.5 text-ds-gold-ink">
                            <dt className="sr-only">Here now</dt>
                            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ds-gold ring-1 ring-ds-gold-ink" />
                            <dd className="font-semibold">{circle.onlineCount} here now</dd>
                        </div>
                    ) : null}
                    <div className="ml-auto">
                        <dt className="sr-only">Last activity</dt>
                        <dd className="text-xs">Active {timeAgo(circle.lastActivityAt)}</dd>
                    </div>
                </dl>
            </a>
        </li>
    );
};

const CardSkeleton = () => (
    <li className={`${CARD} flex h-56 flex-col gap-4 p-6`} aria-hidden="true">
        <div className="flex items-center gap-4">
            <span className="h-[68px] w-[68px] rounded-full bg-ds-parchment" />
            <span className="h-6 w-2/3 rounded bg-ds-parchment" />
        </div>
        <span className="h-4 w-full rounded bg-ds-parchment" />
        <span className="h-4 w-4/5 rounded bg-ds-parchment" />
    </li>
);

const StartCircleForm: React.FC<{ token: string; onCreated: (c: SatsangCircle) => void }> = ({ token, onCreated }) => {
    const base = useId();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [visibility, setVisibility] = useState<'public' | 'private'>('public');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const nameOk = name.trim().length >= 3 && name.trim().length <= 60;
    const descOk = description.trim().length >= 10 && description.trim().length <= 280;

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!nameOk || !descOk) {
            setError('Give the circle a name (3–60 characters) and a short description (10–280 characters).');
            return;
        }
        setBusy(true);
        setError(null);
        try {
            onCreated(await createSatsangCircle({ name: name.trim(), description: description.trim(), visibility }, token));
        } catch (err) {
            setError(errorText(err, 'The circle could not be started. Try again.'));
        } finally {
            setBusy(false);
        }
    };

    return (
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1">
                <label htmlFor={`${base}-name`} className="text-sm font-semibold text-ds-text">Circle name</label>
                <input
                    id={`${base}-name`}
                    className="ds-input w-full"
                    value={name}
                    maxLength={60}
                    required
                    aria-describedby={`${base}-name-hint`}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="For example: Bhagavad Gita weekly reading"
                />
                <p id={`${base}-name-hint`} className="text-xs text-ds-text-muted">3 to 60 characters. Names must be unique.</p>
            </div>
            <div className="flex flex-col gap-1">
                <label htmlFor={`${base}-desc`} className="text-sm font-semibold text-ds-text">What is this circle for?</label>
                <textarea
                    id={`${base}-desc`}
                    className="ds-input w-full min-h-[96px] resize-y"
                    value={description}
                    maxLength={280}
                    required
                    aria-describedby={`${base}-desc-hint`}
                    onChange={(e) => setDescription(e.target.value)}
                />
                <p id={`${base}-desc-hint`} className="text-xs text-ds-text-muted tabular-nums">{280 - description.length} characters left (at least 10)</p>
            </div>
            <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 text-sm font-semibold text-ds-text">Who can see it?</legend>
                {([
                    ['public', 'Public', 'Anyone can read it. Members post and chat.'],
                    ['private', 'Private', 'Hidden. People join with an invite code you share.'],
                ] as const).map(([value, label, hint]) => (
                    <label key={value} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${visibility === value ? 'border-ds-maroon bg-ds-ivory' : 'border-ds-border bg-white hover:bg-ds-parchment'}`}>
                        <input
                            type="radio"
                            name={`${base}-visibility`}
                            value={value}
                            checked={visibility === value}
                            onChange={() => setVisibility(value)}
                            className="mt-1 accent-[#6B1717]"
                        />
                        <span>
                            <span className="block text-sm font-semibold text-ds-text">{label}</span>
                            <span className="block text-sm text-ds-text-muted">{hint}</span>
                        </span>
                    </label>
                ))}
            </fieldset>
            {error ? <p role="alert" className="rounded-xl bg-ds-error-bg px-3 py-2 text-sm text-ds-error">{error}</p> : null}
            <button type="submit" className="btn-primary self-start" disabled={busy}>{busy ? 'Starting…' : 'Start circle'}</button>
        </form>
    );
};

const JoinWithCodeForm: React.FC<{ token: string; onJoined: (c: SatsangCircle) => void }> = ({ token, onJoined }) => {
    const id = useId();
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (code.trim().length < 4) {
            setError('Enter the invite code you were given.');
            return;
        }
        setBusy(true);
        setError(null);
        try {
            onJoined(await joinSatsangCircleWithCode(code.trim(), token));
        } catch (err) {
            setError(errorText(err, 'That code did not work. Check it and try again.'));
        } finally {
            setBusy(false);
        }
    };
    return (
        <form onSubmit={submit} className="flex flex-col gap-2" noValidate>
            <label htmlFor={id} className="text-sm font-semibold text-ds-text">Invite code</label>
            <div className="flex flex-col gap-2 sm:flex-row">
                <input
                    id={id}
                    className="ds-input w-full font-mono tracking-wider"
                    value={code}
                    maxLength={64}
                    autoComplete="off"
                    spellCheck={false}
                    onChange={(e) => setCode(e.target.value)}
                />
                <button type="submit" className="btn-secondary shrink-0" disabled={busy}>{busy ? 'Joining…' : 'Join circle'}</button>
            </div>
            {error ? <p role="alert" className="text-sm text-ds-error">{error}</p> : null}
        </form>
    );
};

const GUIDELINES: { icon: React.ComponentProps<typeof SacredIcon>['name']; title: string; text: string }[] = [
    { icon: 'pranam', title: 'Speak with respect', text: 'Disagree with ideas, never with people. No insults, mockery or hate.' },
    { icon: 'book-open-ornate', title: 'Stay on the circle’s topic', text: 'Each circle has a purpose. Start a new circle for a new subject.' },
    { icon: 'shanti', title: 'No selling or spam', text: 'Do not promote products, services or donations, and do not repeat messages.' },
    { icon: 'tilak', title: 'Report what is harmful', text: 'Use Report on any post, reply or message. The Dharma Setu team reviews every report.' },
];

export const SatsangView: React.FC<SatsangViewProps> = () => {
    const { currentUser } = useAuth();
    const { openModal } = useModal();
    const { addToast } = useToast();
    const token = currentUser?.token;
    const [circles, setCircles] = useState<SatsangCircle[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<Filter>('all');

    const load = useCallback(async () => {
        setError(null);
        try {
            setCircles(await getSatsangCircles(token));
        } catch (err) {
            setError(errorText(err, 'Circles could not be loaded.'));
        }
    }, [token]);

    useEffect(() => {
        setCircles(null);
        void load();
    }, [load]);

    const shown = useMemo(() => {
        if (!circles) return [];
        return filter === 'mine' ? circles.filter((c) => c.isMember) : circles;
    }, [circles, filter]);
    const mineCount = circles?.filter((c) => c.isMember).length ?? 0;

    const openCircle = (circle: SatsangCircle, message: string) => {
        addToast(message, 'success');
        navigate('satsang', circle.id);
    };
    const signIn = () => openModal('login');
    const goToStart = () => {
        document.getElementById('start-a-circle')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <div className="min-h-full bg-ds-parchment px-4 pb-32 pt-8 text-ds-text md:px-8 md:py-12">
            <div className="mx-auto max-w-6xl">
                <header className="mb-10 grid gap-6 border-b border-ds-border pb-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
                    <div>
                        <p className={EYEBROW}>Satsang Community</p>
                        <h1 className="mt-1 font-cormorant text-4xl font-semibold leading-[1.05] text-ds-text md:text-[3.25rem]">
                            Sit in a circle. Talk with each other.
                        </h1>
                        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ds-text-muted md:text-lg">
                            Circles are small groups of devotees. Each has discussions that stay, replies to them, and a live chat for whoever is here now.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2 md:justify-end">
                        {token ? (
                            <button type="button" className="btn-primary" onClick={goToStart}>Start a circle</button>
                        ) : (
                            <button type="button" className="btn-primary" onClick={signIn}>Sign in to take part</button>
                        )}
                    </div>
                </header>

                <section id="circles" aria-labelledby="circles-heading" className="scroll-mt-6" aria-busy={circles === null && !error}>
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 id="circles-heading" className="font-cormorant text-3xl font-semibold text-ds-text">Circles</h2>
                            {circles && circles.length > 0 ? (
                                <p className="text-sm text-ds-text-muted">{plural(circles.length, 'circle')} open to you</p>
                            ) : null}
                        </div>
                        {token && circles && circles.length > 0 ? (
                            <div role="group" aria-label="Show circles" className="inline-flex rounded-full border border-ds-border bg-white p-1">
                                {([['all', 'All circles'], ['mine', `Yours (${mineCount})`]] as const).map(([value, label]) => (
                                    <button
                                        key={value}
                                        type="button"
                                        aria-pressed={filter === value}
                                        onClick={() => setFilter(value)}
                                        className={`min-h-[36px] rounded-full px-4 text-sm font-semibold transition-colors ${filter === value ? 'bg-ds-maroon text-ds-ivory' : 'text-ds-text-muted hover:text-ds-maroon'}`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        ) : null}
                    </div>

                    {error ? (
                        <div className={CARD}>
                            <StateNote
                                tone="error"
                                icon="shanti"
                                title="Circles could not be loaded"
                                body={<>{error} Check your connection and try again.</>}
                                action={<button type="button" className="btn-secondary" onClick={() => { setCircles(null); void load(); }}>Try again</button>}
                            />
                        </div>
                    ) : circles === null ? (
                        <>
                            <p className="sr-only" role="status">Loading circles</p>
                            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                <CardSkeleton /><CardSkeleton /><CardSkeleton />
                            </ul>
                        </>
                    ) : shown.length === 0 ? (
                        <div className={CARD}>
                            {filter === 'mine' ? (
                                <StateNote
                                    title="You have not joined a circle yet"
                                    body="Open any circle and choose Join circle, or start your own."
                                    action={<button type="button" className="btn-secondary" onClick={() => setFilter('all')}>See all circles</button>}
                                />
                            ) : (
                                <StateNote
                                    title="No conversations yet — start the first one"
                                    body="Start a circle around a text, a practice or a place, and invite others to talk."
                                    action={token
                                        ? <button type="button" className="btn-primary" onClick={goToStart}>Start a circle</button>
                                        : <button type="button" className="btn-primary" onClick={signIn}>Sign in to start a circle</button>}
                                />
                            )}
                        </div>
                    ) : (
                        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {shown.map((circle) => <CircleCard key={circle.id} circle={circle} />)}
                        </ul>
                    )}
                </section>

                <section id="start-a-circle" aria-labelledby="start-heading" className="mt-14 scroll-mt-6">
                    <h2 id="start-heading" className="font-cormorant text-3xl font-semibold text-ds-text">Start or join a circle</h2>
                    {token ? (
                        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                            <div className={`${CARD} p-5 sm:p-7`}>
                                <p className={EYEBROW}>New circle</p>
                                <p className="mb-5 mt-1 text-sm text-ds-text-muted">You will be its first member and can invite others.</p>
                                <StartCircleForm token={token} onCreated={(c) => openCircle(c, 'Circle started')} />
                            </div>
                            <div className={`${CARD} self-start p-5 sm:p-7`}>
                                <p className={EYEBROW}>Private circle</p>
                                <p className="mb-4 mt-1 text-sm text-ds-text-muted">Private circles are not listed. If someone gave you an invite code, enter it here.</p>
                                <JoinWithCodeForm token={token} onJoined={(c) => openCircle(c, 'You joined the circle')} />
                            </div>
                        </div>
                    ) : (
                        <div className={`${CARD} mt-5`}>
                            <StateNote
                                icon="pranam"
                                title="Sign in to start or join a circle"
                                body="You can read public circles without an account. To post, reply or chat, sign in."
                                action={<button type="button" className="btn-primary" onClick={signIn}>Sign in</button>}
                            />
                        </div>
                    )}
                </section>

                <section id="guidelines" aria-labelledby="guidelines-heading" className="mt-14 scroll-mt-6">
                    <h2 id="guidelines-heading" className="font-cormorant text-3xl font-semibold text-ds-text">How we talk here</h2>
                    <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                        {GUIDELINES.map((g) => (
                            <li key={g.title} className="flex items-start gap-4 rounded-2xl border border-ds-border bg-ds-ivory p-5">
                                <SacredIcon name={g.icon} size={26} className="mt-0.5 shrink-0 text-ds-gold-ink" />
                                <div>
                                    <h3 className="font-cormorant text-xl font-semibold text-ds-text">{g.title}</h3>
                                    <p className="mt-0.5 text-sm leading-relaxed text-ds-text-muted">{g.text}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </div>
    );
};

export default SatsangView;
