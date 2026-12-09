
import React from 'react';
import type { Book, I18nContent } from '../types';
import { Icon } from './Icon';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { SacredImage } from './SacredImage';

interface BookCardProps {
    book: Book;
    t: I18nContent;
    onSelectBook: () => void;
    isAdmin?: boolean;
    onEdit?: () => void;
    onDelete?: () => void;
    onViewImage: () => void;
}

export const BookCard = ({ book, t, onSelectBook, isAdmin, onEdit, onDelete, onViewImage }: BookCardProps) => {

    const handleEdit = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onEdit?.();
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onDelete?.();
    };

    const handleImageClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onViewImage();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectBook();
        }
    }

    return (
        <div
            onClick={onSelectBook}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={0}
            aria-label={`Read ${book.name}`}
            className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-ds-border bg-white shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)] transition-[border-color,box-shadow] duration-300 hover:border-[#D9C48E] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
        >

            {isAdmin && (
                <div className="absolute top-3 right-3 flex gap-2 z-10">
                    <button
                        onClick={handleEdit}
                        className="btn-unstyled ignore-theme-hover bg-white text-ds-text p-2 rounded-full border border-ds-border hover:text-ds-maroon transition-colors"
                        aria-label={`Edit ${book.name}`}
                    >
                        <Icon name="edit" className="w-4 h-4" />
                    </button>
                    <button
                        onClick={handleDelete}
                        className="btn-unstyled ignore-theme-hover bg-white text-[#8B1E1E] p-2 rounded-full border border-ds-border hover:bg-ds-parchment transition-colors"
                        aria-label={`Delete ${book.name}`}
                    >
                        <Icon name="trash" className="w-4 h-4" />
                    </button>
                </div>
            )}

            <div className="relative h-56 overflow-hidden border-b border-ds-border bg-ds-parchment">
                <SacredImage
                    src={book.imageUrl}
                    fallbackSrc={PLACEHOLDER_IMAGE_URL}
                    alt={book.name}
                    itemName={book.name}
                    itemType="book"
                    onClick={handleImageClick}
                    className="cursor-pointer"
                    containerClassName="w-full h-full"
                >
                    <button
                        onClick={handleImageClick}
                        aria-label={`View image of ${book.name}`}
                        className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-ds-mocha/40 cursor-pointer">
                        <Icon name="zoom-in" className="w-10 h-10 text-white" />
                    </button>
                </SacredImage>
            </div>
            <div className="p-6 flex flex-col flex-grow">
                <h3 className="font-cormorant text-2xl font-semibold leading-tight text-ds-text mb-2">{book.name}</h3>
                <p className="text-ds-text-muted text-sm leading-relaxed mb-4 line-clamp-4 flex-grow">{book.description}</p>
                <div className="mt-auto pt-4">
                    <span className="text-sm font-semibold text-ds-maroon underline-offset-4 group-hover:underline">
                        {t.readBook} <span aria-hidden="true">&rarr;</span>
                    </span>
                </div>
            </div>
        </div>
    );
};
