
import React, { useState, useEffect, useRef } from 'react';
import { Icon } from './Icon';
import { useToast } from '../contexts/ToastContext';
import { Book, I18nContent } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { ImageUpload } from './ImageUpload';
import { IconMedallion } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

export interface BookModalProps {
    onSubmit: (data: Partial<Book>) => Promise<void>;
    initialData?: Book | null;
    t: I18nContent;
    onClose: () => void;
}

const defaultFormState = {
    name: '',
    description: '',
    imageUrl: '',
    contentKey: ''
};

export const BookModal = ({ onClose, onSubmit, initialData, t }: BookModalProps) => {
    const { isOld } = useContentVersion();
    const [formData, setFormData] = useState(defaultFormState);
    const [isLoading, setIsLoading] = useState(false);
    const { addToast } = useToast();
    const modalRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef);

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name,
                description: initialData.description,
                imageUrl: initialData.imageUrl,
                contentKey: initialData.contentKey || ''
            });
        } else {
            setFormData(defaultFormState);
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageUpload = (base64: string) => {
        setFormData(prev => ({ ...prev, imageUrl: base64 }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.imageUrl) {
            addToast('Please upload an image for the book.', 'error');
            return;
        }
        setIsLoading(true);

        try {
            const bookPayload: Partial<Book> = {
                ...(initialData || {}),
                id: initialData?.id,
                name: formData.name,
                description: formData.description,
                imageUrl: formData.imageUrl,
                contentKey: formData.contentKey || undefined, // Send undefined if empty
            };

            await onSubmit(bookPayload);

        } catch (err) {
            if (err instanceof Error) addToast(err.message, 'error');
            else addToast('An unknown error occurred.', 'error');
        } finally {
            setIsLoading(false);
        }
    };
    
    const isEditMode = !!initialData;
    const title = isEditMode ? t.editBook : t.addBook;
    
    return (
        <div className="fixed inset-0 bg-ds-mocha/60 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
            <div 
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="book-modal-title"
                className="bg-white border border-ds-border rounded-2xl shadow-2xl w-full max-w-lg p-8 relative max-h-[90vh] overflow-y-auto" 
                onClick={(e) => e.stopPropagation()}
            >
                <button 
                    onClick={onClose} 
                    aria-label="Close"
                    className="absolute top-4 right-4 text-ds-text-muted hover:text-ds-maroon transition-colors text-2xl font-bold"
                >&times;</button>
                <div className="text-center mb-6">
                    <IconMedallion icon="palm-leaf-manuscript" size="md" className="mx-auto mb-3" />
                    <h2 id="book-modal-title" className="font-cormorant text-3xl font-semibold text-ds-text">{title}</h2>
                    <p className="text-sm text-ds-text-muted">{isOld ? 'Update the knowledge base.' : 'Details shown in Dharma Gurukul.'}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Book Name" className="w-full p-3 rounded-xl border border-ds-border bg-ds-parchment text-ds-text outline-none focus:border-ds-maroon" required />
                    <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Description" className="w-full p-3 rounded-xl border border-ds-border bg-ds-parchment text-ds-text outline-none focus:border-ds-maroon" rows={4} required></textarea>
                    <ImageUpload initialImage={formData.imageUrl} onImageUpload={handleImageUpload} />
                    <input type="text" name="contentKey" value={formData.contentKey} onChange={handleChange} placeholder="Content Key (e.g., bhagavad_gita) (optional)" className="w-full p-3 rounded-xl border border-ds-border bg-ds-parchment text-ds-text outline-none focus:border-ds-maroon" />
                    
                    <button type="submit" disabled={isLoading} className="btn-primary w-full py-3 px-8 disabled:opacity-60">
                        {isLoading ? 'Saving...' : t.saveChanges}
                    </button>
                </form>
            </div>
        </div>
    );
};
