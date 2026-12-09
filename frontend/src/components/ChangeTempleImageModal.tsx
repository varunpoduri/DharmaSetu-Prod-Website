import React, { useState, useRef, useEffect } from 'react';
import { Temple, Pooja, Yatra } from '../types';
import { Icon } from './Icon';
import { useToast } from '../contexts/ToastContext';
import * as api from '../services/apiService';
import { SevaModalFrame, FIELD_CLASS, LABEL_CLASS, HINT_CLASS } from './SevaModalFrame';
import { useContentVersion } from '../contexts/ContentVersion';

interface ChangeTempleImageModalProps {
    temple?: Temple;
    pooja?: Pooja;
    yatra?: Yatra;
    itemType?: 'temple' | 'pooja' | 'yatra';
    onClose: () => void;
    onSuccess?: (updated: any) => void;
}

const PRESET_TEMPLE_IMAGES = [
    {
        title: 'Meenakshi Temple Gopuram',
        tag: 'Dravidian Splendor',
        url: '/images/temples/temples__temple-card__meenakshi-amman-temple__16x9.webp'
    },
    {
        title: 'Kedarnath Himalayan Temple',
        tag: 'Uttarakhand Peaks',
        url: '/images/temples/temples__temple-card__kedarnath-temple__16x9.webp'
    },
    {
        title: 'Holy Deepam & Aarti',
        tag: 'Divine Radiance',
        url: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Himalayan Mountain Shrine',
        tag: 'Uttarakhand Peaks',
        url: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Ancient Stone Carvings',
        tag: 'Vedic Architecture',
        url: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Sacred Ganga Ghat Twilight',
        tag: 'Varanasi Sanctum',
        url: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Ornate Rajagopuram Towers',
        tag: 'South Indian Heritage',
        url: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Golden Lotus Pond',
        tag: 'Purity & Calm',
        url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=1200&auto=format&fit=crop'
    }
];

const PRESET_POOJA_IMAGES = [
    {
        title: 'Sacred Homa Fire',
        tag: 'Agni Kunda',
        url: 'https://images.unsplash.com/photo-1608889825205-eebdb9fc5806?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Maha Aarti & Deepam',
        tag: 'Evening Offering',
        url: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Rudrabhishekam Sanctum',
        tag: 'Holy Libations',
        url: '/images/deities/deity_shiva.png'
    },
    {
        title: 'Pushpa Archana Flowers',
        tag: 'Devotional Garlands',
        url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Vedic Kalash & Coconut',
        tag: 'Mangala Sthapana',
        url: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Temple Bell Resonance',
        tag: 'Sacred Sound',
        url: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop'
    }
];

const PRESET_YATRA_IMAGES = [
    {
        title: 'Kedarnath Himalayas',
        tag: 'Devbhoomi Trail',
        url: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Ganga Ghat Varanasi',
        tag: 'Holy Ghats',
        url: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Rameswaram Corridor',
        tag: 'Pillar Sanctuary',
        url: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?q=80&w=1200&auto=format&fit=crop'
    },
    {
        title: 'Sacred Holy Teertham',
        tag: 'Pilgrimage Waters',
        url: '/images/temples/temples__temple-card__jagannath-temple-puri__1x1.webp'
    },
    {
        title: 'Kailash Peak Radiance',
        tag: 'Divine Mountain',
        url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=1200&auto=format&fit=crop'
    }
];

export const ChangeTempleImageModal: React.FC<ChangeTempleImageModalProps> = ({
    temple,
    pooja,
    yatra,
    itemType,
    onClose,
    onSuccess
}) => {
    const { isOld } = useContentVersion();
    const activeType = itemType || (pooja ? 'pooja' : yatra ? 'yatra' : 'temple');
    const targetItem = (temple || pooja || yatra) as (Temple | Pooja | Yatra | undefined);
    const initialUrl = targetItem?.imageUrl || '';

    const itemName = targetItem?.name || (isOld
        ? (activeType === 'pooja' ? 'Sacred Pooja' : activeType === 'yatra' ? 'Sacred Pilgrimage' : 'Sacred Temple')
        : (activeType === 'pooja' ? 'Pooja' : activeType === 'yatra' ? 'Yatra' : 'Temple'));
    const headerTitle = isOld
        ? (activeType === 'pooja' ? 'Change Pooja Photo' : activeType === 'yatra' ? 'Change Pilgrimage Photo' : 'Change Temple Photo')
        : (activeType === 'pooja' ? 'Change pooja photo' : activeType === 'yatra' ? 'Change yatra photo' : 'Change temple photo');
    const subtitle = temple ? `${temple.location || 'Bharat'}`
        : pooja ? `Duration: ${pooja.duration || 'Daily'} • ₹${(pooja.cost || 0).toLocaleString()}`
        : yatra ? `Duration: ${yatra.durationDays ? `${yatra.durationDays} Days` : 'Sacred Pilgrimage'}`
        : 'Sanatana Dharma Sanctuary';
    const presetsList = activeType === 'pooja' ? PRESET_POOJA_IMAGES : activeType === 'yatra' ? PRESET_YATRA_IMAGES : PRESET_TEMPLE_IMAGES;

    const [activeTab, setActiveTab] = useState<'upload' | 'url' | 'presets'>('upload');
    const [imageUrlInput, setImageUrlInput] = useState(initialUrl);
    const [selectedImage, setSelectedImage] = useState(initialUrl);
    const [isSaving, setIsSaving] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { addToast } = useToast();

    // Close on Escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    // Handle File Compression & Reading
    const processFile = async (file: File) => {
        if (!file.type.startsWith('image/')) {
            addToast('Please select a valid image file (JPG, PNG, WebP).', 'error');
            return;
        }

        try {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                if (!result) return;

                // Create image element to compress if needed
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const maxDim = 1200;
                    let width = img.width;
                    let height = img.height;

                    if (width > maxDim || height > maxDim) {
                        if (width > height) {
                            height = Math.round((height * maxDim) / width);
                            width = maxDim;
                        } else {
                            width = Math.round((width * maxDim) / height);
                            height = maxDim;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    if (ctx) {
                        ctx.drawImage(img, 0, 0, width, height);
                        const compressed = canvas.toDataURL('image/jpeg', 0.85);
                        setSelectedImage(compressed);
                        addToast(isOld ? 'Image uploaded and optimized successfully!' : 'Photo ready to save.', 'success');
                    } else {
                        setSelectedImage(result);
                    }
                };
                img.src = result;
            };
            reader.readAsDataURL(file);
        } catch {
            addToast(isOld ? 'Failed to process image file.' : 'The photo could not be read. Try another file.', 'error');
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            processFile(file);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            processFile(file);
        }
    };

    const handleUrlApply = () => {
        const trimmed = imageUrlInput.trim();
        if (!trimmed) {
            addToast('Please enter an image URL.', 'error');
            return;
        }
        if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('data:image')) {
            addToast('Please enter a valid HTTP or HTTPS image URL.', 'error');
            return;
        }
        setSelectedImage(trimmed);
        addToast(isOld ? 'Preview updated with your image URL!' : 'Preview updated.', 'info');
    };

    const handleSave = async () => {
        if (!selectedImage) {
            addToast('Please choose or upload an image first.', 'error');
            return;
        }

        setIsSaving(true);
        try {
            if (pooja) {
                const updated = await api.updatePoojaImage(pooja.id, selectedImage);
                addToast(isOld ? `Photo updated successfully for ${pooja.name}!` : `Photo updated for ${pooja.name}.`, 'success');
                onSuccess?.(updated);
            } else if (yatra) {
                const updated = await api.updateYatraImage(yatra.id, selectedImage);
                addToast(isOld ? `Photo updated successfully for ${yatra.name}!` : `Photo updated for ${yatra.name}.`, 'success');
                onSuccess?.(updated);
            } else if (temple) {
                const updated = await api.updateTempleImage(temple.id, selectedImage);
                addToast(isOld ? `Photo updated successfully for ${temple.name}!` : `Photo updated for ${temple.name}.`, 'success');
                onSuccess?.(updated);
            }
            onClose();
        } catch (err: any) {
            addToast(err.message || (isOld ? 'Failed to update photo.' : 'The photo could not be saved.'), 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const tabClass = (active: boolean) =>
        `flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40 ${
            active ? 'bg-white text-ds-maroon shadow-sm ring-1 ring-ds-border' : 'text-ds-text-muted hover:text-ds-text'
        }`;

    return (
        <SevaModalFrame
            titleId="change-image-title"
            eyebrow="Admin"
            title={headerTitle}
            subtitle={isOld ? `Customize image for ${itemName} (${subtitle})` : `${itemName}${subtitle ? ` · ${subtitle}` : ''}`}
            icon="gopuram"
            onClose={onClose}
            size="lg"
            footer={
                <div className="flex items-center justify-end gap-3">
                    <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
                    <button type="button" onClick={handleSave} disabled={isSaving || !selectedImage} className="btn-primary disabled:cursor-not-allowed disabled:opacity-50">
                        {isSaving ? (isOld ? 'Saving to Website...' : 'Saving…') : (isOld ? 'Save & Apply Image' : 'Save photo')}
                    </button>
                </div>
            }
        >
            <div className="space-y-6">
                <div role="tablist" aria-label="Photo source" className="flex items-center gap-1 rounded-xl border border-ds-border bg-ds-parchment p-1">
                    <button type="button" role="tab" aria-selected={activeTab === 'upload'} onClick={() => setActiveTab('upload')} className={tabClass(activeTab === 'upload')}>
                        <Icon name="upload" className="h-4 w-4" /> {isOld ? 'Upload from Computer' : 'Upload'}
                    </button>
                    <button type="button" role="tab" aria-selected={activeTab === 'url'} onClick={() => setActiveTab('url')} className={tabClass(activeTab === 'url')}>
                        <Icon name="globe" className="h-4 w-4" /> {isOld ? 'Image Web Link (URL)' : 'Web link'}
                    </button>
                    <button type="button" role="tab" aria-selected={activeTab === 'presets'} onClick={() => setActiveTab('presets')} className={tabClass(activeTab === 'presets')}>
                        <Icon name="image" className="h-4 w-4" /> {isOld ? 'Sacred Presets Gallery' : 'Library'}
                    </button>
                </div>

                {activeTab === 'upload' && (
                    <div
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInputRef.current?.click(); } }}
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40 ${
                            isDragging ? 'border-ds-maroon bg-ds-parchment' : 'border-ds-border bg-white hover:border-[#CDBB8E] hover:bg-ds-parchment'
                        }`}
                    >
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/jpeg,image/png,image/webp" className="hidden" />
                        <Icon name="upload" className="mx-auto mb-3 h-7 w-7 text-ds-gold-ink" />
                        <p className="text-sm font-semibold text-ds-text">{isOld ? 'Click to browse or drag & drop photo here' : 'Choose a photo or drop it here'}</p>
                        <p className="mt-1 text-xs text-ds-text-muted">{isOld ? 'Supports high-resolution JPG, PNG, or WebP. Automatically optimized.' : 'JPG, PNG or WebP. Large photos are resized automatically.'}</p>
                    </div>
                )}

                {activeTab === 'url' && (
                    <div className="space-y-2">
                        <label htmlFor="change-image-url" className={LABEL_CLASS}>{isOld ? 'Paste Photo Web Link' : 'Image link'}</label>
                        <div className="flex gap-2">
                            <input
                                id="change-image-url"
                                type="url"
                                value={imageUrlInput}
                                onChange={(e) => setImageUrlInput(e.target.value)}
                                placeholder={isOld ? 'https://images.unsplash.com/photo-... or any image link' : 'https://'}
                                className={`${FIELD_CLASS} flex-1`}
                            />
                            <button type="button" onClick={handleUrlApply} className="btn-secondary shrink-0">{isOld ? 'Apply Preview' : 'Preview'}</button>
                        </div>
                        <p className={HINT_CLASS}>{isOld ? 'Tip: You can paste direct links from Unsplash, Wikimedia Commons, or any HTTPS image source.' : 'Use a photograph of this temple that you have the right to publish.'}</p>
                    </div>
                )}

                {activeTab === 'presets' && (
                    <fieldset>
                        <legend className={LABEL_CLASS}>{isOld ? 'Pick from Sacred Curated Presets' : 'Photo library'}</legend>
                        <div className="grid max-h-56 grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-4">
                            {presetsList.map((preset, idx) => {
                                const isSelected = selectedImage === preset.url;
                                return (
                                    <button
                                        key={idx}
                                        type="button"
                                        aria-pressed={isSelected}
                                        onClick={() => { setSelectedImage(preset.url); setImageUrlInput(preset.url); }}
                                        className={`relative aspect-video overflow-hidden rounded-xl border-2 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/50 ${
                                            isSelected ? 'border-ds-maroon' : 'border-transparent hover:border-ds-gold'
                                        }`}
                                    >
                                        <img src={preset.url} alt={preset.title} className="h-full w-full object-cover" />
                                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1E0711]/80 to-transparent p-1.5">
                                            <span className="block truncate text-xs font-semibold text-white">{preset.title}</span>
                                            <span className="block truncate text-[11px] text-[#EADFCB]">{preset.tag}</span>
                                        </span>
                                        {isSelected && (
                                            <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ds-maroon text-white">
                                                <Icon name="check" className="h-3 w-3" />
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>
                )}

                <div className="flex flex-col items-center gap-4 rounded-2xl border border-ds-border bg-ds-parchment p-4 sm:flex-row">
                    <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-ds-border bg-ds-mocha sm:w-44">
                        {selectedImage ? (
                            <img
                                src={selectedImage}
                                alt="Preview of the selected photo"
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.onerror = null;
                                    target.src = initialUrl || '/images/temple-placeholder.webp';
                                }}
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-[#EADFCB]">{isOld ? 'No Image Selected' : 'No photo selected'}</div>
                        )}
                        {isOld && (
                            <div className="absolute left-1.5 top-1.5 rounded-md bg-[#1E0711]/75 px-2 py-0.5 text-xs font-semibold uppercase text-ds-gold">Live Preview</div>
                        )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1 text-center sm:text-left">
                        <p className="text-sm font-semibold text-ds-text">{isOld ? `Selected Image for ${itemName}` : 'Preview'}</p>
                        {isOld && <p className="truncate text-xs font-semibold text-ds-text">{subtitle}</p>}
                        <p className="text-xs text-ds-text-muted">{isOld ? 'Changes will be saved to the database and will update throughout the website immediately.' : `Saving replaces the photo everywhere this ${activeType === 'pooja' ? 'pooja' : activeType === 'yatra' ? 'yatra' : 'temple'} appears.`}</p>
                    </div>
                </div>
            </div>
        </SevaModalFrame>
    );
};
