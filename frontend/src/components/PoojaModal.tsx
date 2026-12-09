import React, { useState, useEffect, useMemo } from 'react';
import { useToast } from '../contexts/ToastContext';
import { I18nContent, Pooja, Temple, Language } from '../types';
import { SevaModalFrame, FIELD_CLASS, LABEL_CLASS, HINT_CLASS } from './SevaModalFrame';
import { ImageUpload } from './ImageUpload';
import * as api from '../services/apiService';
import { useContentVersion } from '../contexts/ContentVersion';

export interface PoojaModalProps {
    onSubmit: (data: Partial<Pooja>) => Promise<void>;
    initialData?: Pooja | null;
    t: I18nContent;
    onClose: () => void;
    preselectedTempleId?: number;
}

const defaultFormState = {
    name: '',
    description: '',
    cost: '',
    duration: '',
    imageUrl: '',
    deity: '',
    benefits: '',
    samagri: '',
    procedure: ''
};

export const PoojaModal = ({ onClose, onSubmit, initialData, t, preselectedTempleId }: PoojaModalProps) => {
    const [formData, setFormData] = useState(defaultFormState);
    const [isLoading, setIsLoading] = useState(false);
    const { addToast } = useToast();
    const { isOld } = useContentVersion();
    /** Old version copy (pre-redesign) when Old is selected, otherwise the redesign copy. */
    const v = (oldText: string, newText: string) => (isOld ? oldText : newText);

    const [allTemples, setAllTemples] = useState<Temple[]>([]);
    const [isLoadingTemples, setIsLoadingTemples] = useState(true);
    const [selectedTempleIds, setSelectedTempleIds] = useState<number[]>([]);
    const [templeFilter, setTempleFilter] = useState('');

    useEffect(() => {
        if (preselectedTempleId) return; // Don't fetch if a temple is pre-selected

        let isCancelled = false;
        setIsLoadingTemples(true);
        api.getTemples(Language.EN)
            .then(temples => {
                if (!isCancelled) {
                    setAllTemples(temples.sort((a, b) => a.name.localeCompare(b.name)));
                }
            })
            .catch(() => {
                if (!isCancelled) {
                    addToast('Could not load temples for selection.', 'error');
                }
            })
            .finally(() => {
                if (!isCancelled) {
                    setIsLoadingTemples(false);
                }
            });
        return () => { isCancelled = true; };
    }, [addToast, preselectedTempleId]);


    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name,
                description: initialData.description,
                cost: String(initialData.cost),
                duration: initialData.duration,
                imageUrl: initialData.imageUrl,
                deity: initialData.deity || '',
                benefits: initialData.benefits || '',
                samagri: initialData.samagri || '',
                procedure: initialData.procedure || '',
            });
            setSelectedTempleIds(initialData.templeIds || []);
        } else {
            setFormData(defaultFormState);
            if (preselectedTempleId) {
                setSelectedTempleIds([preselectedTempleId]);
            } else {
                setSelectedTempleIds([]);
            }
        }
    }, [initialData, preselectedTempleId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleTempleSelectionChange = (templeId: number) => {
        setSelectedTempleIds(prev =>
            prev.includes(templeId)
                ? prev.filter(id => id !== templeId)
                : [...prev, templeId]
        );
    };

    const handleImageUpload = (base64: string) => {
        setFormData(prev => ({ ...prev, imageUrl: base64 }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.imageUrl) {
            addToast('Please upload an image for the pooja.', 'error');
            return;
        }
        setIsLoading(true);

        try {
            const poojaPayload: Partial<Pooja> = {
                id: initialData?.id,
                name: formData.name,
                description: formData.description,
                cost: Number(formData.cost) || 0,
                duration: formData.duration,
                imageUrl: formData.imageUrl,
                deity: formData.deity,
                benefits: formData.benefits,
                samagri: formData.samagri,
                procedure: formData.procedure,
                templeIds: selectedTempleIds,
                serviceType: selectedTempleIds.length > 0 ? 'Temple' : 'General'
            };

            await onSubmit(poojaPayload);

        } catch (err) {
            if (err instanceof Error) addToast(err.message, 'error');
            else addToast('An unknown error occurred.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const filteredTemples = useMemo(() => {
        if (!templeFilter) return allTemples;
        return allTemples.filter(temple =>
            temple.name.toLowerCase().includes(templeFilter.toLowerCase()) ||
            temple.location.toLowerCase().includes(templeFilter.toLowerCase())
        );
    }, [allTemples, templeFilter]);
    
    const isEditMode = !!initialData;
    const title = isEditMode ? t.editPooja : t.addPooja;
    
    const field = (id: string, label: string, control: React.ReactNode, hint?: string) => (
        <div>
            <label htmlFor={id} className={LABEL_CLASS}>{label}</label>
            {control}
            {hint ? <p className={HINT_CLASS}>{hint}</p> : null}
        </div>
    );

    return (
        <SevaModalFrame
            titleId="pooja-modal-title"
            eyebrow="Admin"
            title={title || (isEditMode ? 'Edit pooja' : 'Add a pooja')}
            icon="kalash"
            subtitle={isOld ? 'Manage divine poojas.' : undefined}
            onClose={onClose}
            size="lg"
            footer={
                <div className="flex items-center justify-end gap-3">
                    <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
                    <button type="submit" form="pooja-admin-form" disabled={isLoading} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
                        {isLoading ? 'Saving…' : (t.saveChanges || 'Save')}
                    </button>
                </div>
            }
        >
            <form id="pooja-admin-form" onSubmit={handleSubmit} className="space-y-5">
                {field('pm-name', v('Pooja Name', 'Name'), <input id="pm-name" type="text" name="name" value={formData.name} onChange={handleChange} placeholder={isOld ? 'Pooja Name' : undefined} className={FIELD_CLASS} required />)}
                {field('pm-description', v('Short Description', 'Short description'), <textarea id="pm-description" name="description" value={formData.description} onChange={handleChange} placeholder={isOld ? 'Short Description' : undefined} className={FIELD_CLASS} rows={isOld ? 5 : 4} required />, isOld ? undefined : 'Plain, factual sentences. No promises of results.')}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {field('pm-cost', 'Cost (₹)', <input id="pm-cost" type="number" min={0} name="cost" value={formData.cost} onChange={handleChange} className={FIELD_CLASS} required />)}
                    {field('pm-duration', 'Duration', <input id="pm-duration" type="text" name="duration" value={formData.duration} onChange={handleChange} placeholder={v('Duration (e.g., Approx 1.5 hours)', 'For example, about 1.5 hours')} className={FIELD_CLASS} required />)}
                </div>
                {field('pm-deity', v('Primary Deity', 'Deity'), <input id="pm-deity" type="text" name="deity" value={formData.deity} onChange={handleChange} className={FIELD_CLASS} />)}
                {field('pm-benefits', v('Benefits of the Pooja', 'Why it is performed'), <textarea id="pm-benefits" name="benefits" value={formData.benefits} onChange={handleChange} className={FIELD_CLASS} rows={3} />)}
                {field('pm-samagri', v('Materials Required (Samagri)', 'Samagri'), <textarea id="pm-samagri" name="samagri" value={formData.samagri} onChange={handleChange} className={FIELD_CLASS} rows={3} />)}
                {field('pm-procedure', v('Brief Procedure (Vidhi)', 'Vidhi (procedure)'), <textarea id="pm-procedure" name="procedure" value={formData.procedure} onChange={handleChange} className={FIELD_CLASS} rows={4} />)}

                {!preselectedTempleId && (
                    <fieldset>
                        <legend className={LABEL_CLASS}>{v('Available at Temples (optional)', 'Temples (optional)')}</legend>
                        <p className={`${HINT_CLASS} mb-2 mt-0`}>{v('If no temples are selected, this will be a general pooja service.', 'Leave empty for a pooja that can be performed anywhere.')}</p>
                        <label htmlFor="pm-temple-filter" className="sr-only">Search temples</label>
                        <input
                            id="pm-temple-filter"
                            type="text"
                            value={templeFilter}
                            onChange={(e) => setTempleFilter(e.target.value)}
                            placeholder={v('Search temples...', 'Search temples')}
                            className={`${FIELD_CLASS} mb-2`}
                        />
                        <div className="max-h-44 space-y-2 overflow-y-auto rounded-xl border border-ds-border bg-white p-3">
                            {isLoadingTemples ? (
                                <p className="text-sm text-ds-text-muted">Loading temples…</p>
                            ) : filteredTemples.length > 0 ? (
                                filteredTemples.map(temple => (
                                    <div key={temple.id} className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id={`temple-${temple.id}`}
                                            checked={selectedTempleIds.includes(temple.id)}
                                            onChange={() => handleTempleSelectionChange(temple.id)}
                                            className="h-4 w-4 rounded accent-[#6B1717]"
                                        />
                                        <label htmlFor={`temple-${temple.id}`} className="ml-3 cursor-pointer text-sm text-ds-text">{temple.name}</label>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-ds-text-muted">{v('No temples found.', 'No temples match.')}</p>
                            )}
                        </div>
                    </fieldset>
                )}

                <ImageUpload initialImage={formData.imageUrl} onImageUpload={handleImageUpload} />
            </form>
        </SevaModalFrame>
    );
};
