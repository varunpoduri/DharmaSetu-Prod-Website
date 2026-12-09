import React, { useState, useMemo } from 'react';
import { User, I18nContent, Language, Category } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Icon } from './Icon';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useModal } from '../contexts/ModalContext';
import { ImageUpload } from './ImageUpload';
import { useSpiritualJourney } from '../contexts/SpiritualJourneyContext';
import { IconMedallion, OrnamentDivider, SacredIcon, type SacredIconName } from './sacred';
import { routeToPath, navigate } from '../routes';
import { useContentVersion } from '../contexts/ContentVersion';
import { useTheme, type SiteThemeName } from '../contexts/ThemeContext';
import { CHAKRA_DATA } from '../constants';

interface SettingsViewProps {
    user: User;
    t: I18nContent;
    currentLang: Language;
    setLang: (lang: Language) => void;
}

const SettingsCard = ({
    title,
    icon,
    children,
    actionButton,
    tone = 'default',
}: {
    title: string;
    icon: SacredIconName;
    children: React.ReactNode;
    actionButton?: React.ReactNode;
    tone?: 'default' | 'caution';
}) => (
    <section className={`rounded-2xl border bg-white p-6 shadow-ds-1 ${tone === 'caution' ? 'border-ds-error/25' : 'border-ds-border'}`}>
        <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-3 font-cormorant text-2xl font-semibold text-ds-text">
                <SacredIcon name={icon} size={22} className={tone === 'caution' ? 'text-ds-error' : 'text-ds-gold-ink'} />
                {title}
            </h2>
            {actionButton}
        </div>
        <div className="space-y-4">{children}</div>
    </section>
);

const LABEL = 'mb-1.5 block text-sm font-semibold text-ds-text';

/** Shown at /settings when nobody is signed in. */
export const SettingsSignInPrompt = ({ onLoginClick }: { onLoginClick: () => void }) => (
    <section className="flex min-h-[60vh] items-center justify-center bg-ds-parchment px-4 py-16">
        <div className="max-w-md text-center">
            <IconMedallion icon="griha" size="lg" className="mx-auto" />
            <h1 className="mt-6 font-cormorant text-4xl font-semibold text-ds-text">Sign in to see your profile</h1>
            <div className="mt-4 flex justify-center"><OrnamentDivider width={160} /></div>
            <p className="mt-4 leading-relaxed text-ds-text-muted">
                Your profile keeps your name, language, bookings and reminders in one place.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={onLoginClick} className="btn-primary">Sign in</button>
                <a
                    href="/"
                    onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); navigate('home'); }}
                    className="btn-secondary"
                >
                    Back to home
                </a>
            </div>
        </div>
    </section>
);

export const SettingsView = ({ user, t, currentLang, setLang }: SettingsViewProps) => {
    const {
        tasks, deleteTask, categories, addCategory, updateCategory, deleteCategory,
        notificationPermission, requestNotificationPermission,
    } = useSpiritualJourney();
    const { updateUser, deleteAccount, isLoading } = useAuth();
    const { addToast } = useToast();
    const { openModal, closeModal } = useModal();
    const { isOld } = useContentVersion();
    const { siteTheme, setSiteTheme } = useTheme();
    const [name, setName] = useState(user.name);
    const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || '');
    const [activeCategoryFilter, setActiveCategoryFilter] = useState<number | 'all' | 'uncategorized'>('all');

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        const hasNameChanged = name !== user.name;
        const hasAvatarChanged = avatarUrl !== (user.avatarUrl || '');
        if (!hasNameChanged && !hasAvatarChanged) return;

        try {
            const updates: { name?: string; avatarUrl?: string } = {};
            if (hasNameChanged) updates.name = name;
            if (hasAvatarChanged) updates.avatarUrl = avatarUrl;

            await updateUser(updates);
            addToast(isOld ? 'Profile updated successfully!' : 'Profile saved.', 'success');
        } catch (error) {
            if (error instanceof Error) addToast(error.message, 'error');
        }
    };

    const handleDeleteAccount = () => {
        openModal('confirmation', {
            title: t.deleteAccount,
            message: t.confirmDeleteAccountMessage,
            onConfirm: async () => {
                try {
                    await deleteAccount();
                    addToast(isOld ? 'Account deleted successfully.' : 'Account deleted.', 'success');
                } catch (error) {
                    if (error instanceof Error) addToast(error.message, 'error');
                }
            },
        });
    };

    const handleCategorySubmit = (categoryData: Omit<Category, 'id'> | Category) => {
        if ('id' in categoryData) {
            updateCategory(categoryData as Category);
        } else {
            addCategory(categoryData);
        }
    };

    const handleDeleteCategory = (category: Category) => {
        openModal('confirmation', {
            title: t.deleteCategory,
            message: t.confirmDeleteCategoryMessage.replace('{categoryName}', category.name),
            onConfirm: () => {
                deleteCategory(category.id);
                closeModal();
            },
        });
    };

    const handleExport = () => {
        const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify({
            profile: { id: user.id, name: user.name, email: user.email, role: user.role },
            language: currentLang,
            ...(isOld ? { theme: siteTheme } : {}),
            categories,
            tasks,
            exportedAt: new Date().toISOString(),
        }, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute('href', dataStr);
        downloadAnchor.setAttribute('download', `dharmasetu_user_data_${user.id || 'export'}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
        addToast(isOld ? 'Personal data archive downloaded.' : 'Your data file has been downloaded.', 'success');
    };

    const hasChanges = name !== user.name || avatarUrl !== (user.avatarUrl || '');

    const filteredTasks = useMemo(() => {
        if (activeCategoryFilter === 'all') return tasks;
        if (activeCategoryFilter === 'uncategorized') return tasks.filter(task => !task.categoryId);
        return tasks.filter(task => task.categoryId === activeCategoryFilter);
    }, [tasks, activeCategoryFilter]);

    const getCategoryById = (id: number) => categories.find(c => c.id === id);

    const chip = (active: boolean) =>
        `min-h-9 rounded-full border px-3 text-sm font-medium transition-colors ${
            active ? 'border-ds-maroon bg-ds-maroon text-ds-ivory' : 'border-ds-border bg-white text-ds-text-muted hover:border-ds-gold hover:text-ds-text'
        }`;

    return (
        <div className="animate-fade-in bg-ds-parchment py-10 md:py-14">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                <header className="mb-10">
                    <p className="ds-eyebrow">Your account</p>
                    <h1 className="mt-2 font-cormorant text-4xl font-semibold text-ds-text md:text-5xl">{t.settingsTitle}</h1>
                    <p className="mt-2 text-ds-text-muted">{isOld ? 'Manage your profile and preferences' : 'Manage your profile, language and reminders.'}</p>
                </header>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {/* Column 1 */}
                    <div className="space-y-6">
                        <SettingsCard title={t.profileSettings} icon="griha">
                            <form onSubmit={handleProfileUpdate} className="space-y-4">
                                <div>
                                    <span className={LABEL}>{t.updateProfilePicture}</span>
                                    <ImageUpload initialImage={avatarUrl} onImageUpload={setAvatarUrl} />
                                </div>
                                <div>
                                    <label htmlFor="settings-name" className={LABEL}>{isOld ? 'Full Name' : 'Full name'}</label>
                                    <input id="settings-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="ds-input" autoComplete="name" />
                                </div>
                                <div>
                                    <span className={LABEL}>Email</span>
                                    <p className="rounded-xl border border-ds-border bg-ds-parchment px-4 py-2.5 text-sm text-ds-text-muted">{user.email}</p>
                                </div>
                                <button type="submit" disabled={isLoading || !hasChanges} className="btn-primary w-full">
                                    {isLoading ? (isOld ? 'Saving...' : 'Saving') : t.saveChanges}
                                </button>
                            </form>
                        </SettingsCard>

                        <SettingsCard title={t.languageSettings} icon="scroll">
                            <p className="text-sm text-ds-text-muted">Choose the language for menus and pages.</p>
                            <LanguageSwitcher currentLang={currentLang} setLang={setLang} />
                        </SettingsCard>

                        {isOld && (
                            <SettingsCard title="Brand Assets" icon="kamal">
                                <p className="text-sm text-ds-text-muted">The official Dharma Setu primary logo, from the brand book.</p>
                                <div className="overflow-hidden rounded-xl border border-ds-border">
                                    <img src="/brand/dharmasetu-primary-logo.png" alt="Dharma Setu primary logo" className="h-40 w-full bg-ds-darkpink object-contain" />
                                </div>
                                <a
                                    href="/brand/dharmasetu-primary-logo.png"
                                    download="DharmaSetu_Primary_Logo.png"
                                    className="btn-primary w-full"
                                >
                                    <Icon name="download" className="h-4 w-4" />
                                    Download Logo
                                </a>
                            </SettingsCard>
                        )}
                    </div>

                    {/* Column 2 */}
                    <div className="space-y-6">
                        {isOld && (
                            <SettingsCard title={t.appearanceSettings} icon="mandala">
                                <p className="text-sm text-ds-text-muted">The brand theme is the default. A chakra theme changes the accent colour.</p>
                                <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label={t.appearanceSettings}>
                                    {([{ name: 'brand' as SiteThemeName, label: 'Brand', color: '#6B1717' }, ...CHAKRA_DATA.map(c => ({ name: c.name as SiteThemeName, label: c.name, color: c.color }))]).map(option => {
                                        const selected = siteTheme === option.name;
                                        return (
                                            <button
                                                key={option.name}
                                                type="button"
                                                role="radio"
                                                aria-checked={selected}
                                                onClick={() => setSiteTheme(option.name)}
                                                className={`rounded-xl border p-3 text-center transition-colors ${selected ? 'border-ds-maroon bg-ds-parchment' : 'border-ds-border bg-white hover:border-ds-gold'}`}
                                            >
                                                <span className="mx-auto mb-1 block h-10 w-10 rounded-full border border-ds-border" style={{ backgroundColor: option.color }} aria-hidden="true" />
                                                <span className="text-xs font-semibold text-ds-text">{option.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </SettingsCard>
                        )}

                        <SettingsCard
                            title={t.manageCategories}
                            icon="sankalpa"
                            actionButton={
                                <button
                                    type="button"
                                    onClick={() => openModal('category', { onSubmit: handleCategorySubmit, t })}
                                    className="btn-secondary btn-sm"
                                    aria-label="Add a category"
                                >
                                    <Icon name="plus" className="h-4 w-4" /> Add
                                </button>
                            }
                        >
                            <ul className="max-h-48 space-y-2 overflow-y-auto pr-1">
                                {categories.length > 0 ? categories.map(cat => (
                                    <li key={cat.id} className="flex items-center justify-between rounded-xl border border-ds-border bg-ds-parchment px-3 py-2">
                                        <span className="flex items-center gap-2 text-sm font-medium text-ds-text">
                                            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.color }} aria-hidden="true" />
                                            {cat.name}
                                        </span>
                                        <span className="flex gap-1">
                                            <button type="button" onClick={() => openModal('category', { initialData: cat, onSubmit: handleCategorySubmit, t })} className="flex h-9 w-9 items-center justify-center rounded-full text-ds-text-muted hover:bg-white hover:text-ds-maroon" aria-label={`Edit ${cat.name}`}>
                                                <Icon name="edit" className="h-4 w-4" />
                                            </button>
                                            <button type="button" onClick={() => handleDeleteCategory(cat)} className="flex h-9 w-9 items-center justify-center rounded-full text-ds-text-muted hover:bg-white hover:text-ds-error" aria-label={`Delete ${cat.name}`}>
                                                <Icon name="trash" className="h-4 w-4" />
                                            </button>
                                        </span>
                                    </li>
                                )) : <li className="py-2 text-center text-sm text-ds-text-muted">{t.noCategories}</li>}
                            </ul>
                        </SettingsCard>

                        <SettingsCard title={isOld ? 'Privacy & Data Ethics' : 'Privacy and your data'} icon="shanti">
                            <p className="text-sm leading-relaxed text-ds-text-muted">
                                {isOld
                                    ? 'Your spiritual profile, gotra, and ritual history are strictly confidential under DPDP Act 2023 guidelines.'
                                    : 'You can download a copy of your profile, reminders and categories at any time.'}
                            </p>
                            <div className="flex flex-col gap-2 pt-1">
                                <button type="button" onClick={handleExport} className="btn-secondary w-full">
                                    <Icon name="download" className="h-4 w-4" />
                                    {isOld ? 'Export My Data (JSON)' : 'Download my data'}
                                </button>
                                <a
                                    href={routeToPath('privacy')}
                                    onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); navigate('privacy'); }}
                                    className="btn-tertiary self-center"
                                >
                                    {isOld ? 'Read Full Privacy Policy' : 'Read the privacy policy'}
                                </a>
                            </div>
                        </SettingsCard>

                        <SettingsCard title={isOld ? 'Danger Zone' : 'Delete account'} icon="diya" tone="caution">
                            <p className="text-sm leading-relaxed text-ds-text-muted">
                                {isOld
                                    ? 'Once you delete your account, there is no going back. Please be certain.'
                                    : 'Deleting your account removes your Dharma Setu profile. This cannot be undone.'}
                            </p>
                            <button
                                type="button"
                                onClick={handleDeleteAccount}
                                className="btn-secondary w-full border-ds-error/40 text-ds-error hover:border-ds-error"
                            >
                                {t.deleteAccount}
                            </button>
                        </SettingsCard>
                    </div>

                    {/* Column 3 */}
                    <div className="md:col-span-2 lg:col-span-1">
                        <SettingsCard title={t.myTasks} icon="bell">
                            {notificationPermission !== 'granted' && (
                                <div className={`rounded-xl border px-4 py-3 text-sm ${notificationPermission === 'denied' ? 'border-ds-error/25 bg-ds-error-bg text-ds-error' : 'border-ds-border bg-ds-parchment text-ds-text'}`}>
                                    <p>{notificationPermission === 'denied' ? t.notificationsBlocked : t.notificationPermissionRequest}</p>
                                    {notificationPermission !== 'denied' && (
                                        <button type="button" onClick={requestNotificationPermission} className="btn-tertiary mt-1 min-h-0 px-0">
                                            {t.grantPermission}
                                        </button>
                                    )}
                                </div>
                            )}
                            <div className="flex flex-wrap gap-2">
                                <button type="button" onClick={() => setActiveCategoryFilter('all')} className={chip(activeCategoryFilter === 'all')}>{t.filterAll}</button>
                                {categories.map(cat => (
                                    <button key={cat.id} type="button" onClick={() => setActiveCategoryFilter(cat.id)} className={`${chip(activeCategoryFilter === cat.id)} inline-flex items-center gap-2`}>
                                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cat.color }} aria-hidden="true" />
                                        {cat.name}
                                    </button>
                                ))}
                                <button type="button" onClick={() => setActiveCategoryFilter('uncategorized')} className={chip(activeCategoryFilter === 'uncategorized')}>{t.uncategorized}</button>
                            </div>
                            <ul className="max-h-96 space-y-3 overflow-y-auto pr-1">
                                {filteredTasks.length > 0 ? [...filteredTasks].sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()).map(task => {
                                    const category = task.categoryId ? getCategoryById(task.categoryId) : null;
                                    return (
                                        <li key={task.id} className="rounded-xl border border-ds-border bg-ds-parchment p-3">
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <p className="font-semibold text-ds-text">{task.itemName}</p>
                                                    <p className="text-sm text-ds-text-muted">{new Date(task.dateTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                                                </div>
                                                <button type="button" onClick={() => deleteTask(task.id)} aria-label={t.deleteTask} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ds-text-muted hover:bg-white hover:text-ds-error">
                                                    <Icon name="trash" className="h-4 w-4" />
                                                </button>
                                            </div>
                                            {task.note && <p className="mt-1 text-sm italic text-ds-text-muted">{isOld ? `"${task.note}"` : task.note}</p>}
                                            {category && (
                                                <span className="mt-2 inline-flex items-center gap-2 rounded-full border border-ds-border bg-white px-2.5 py-0.5 text-xs font-medium text-ds-text-muted">
                                                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: category.color }} aria-hidden="true" />
                                                    {category.name}
                                                </span>
                                            )}
                                        </li>
                                    );
                                }) : (
                                    <li className="py-4 text-center text-sm text-ds-text-muted">{t.noTasksSet}</li>
                                )}
                            </ul>
                        </SettingsCard>
                    </div>
                </div>
            </div>
        </div>
    );
};
