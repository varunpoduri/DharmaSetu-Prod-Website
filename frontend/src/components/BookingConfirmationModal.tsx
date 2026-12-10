import React, { useMemo } from 'react';
import { I18nContent, Temple, DarshanBookingDetails, PoojaBookingDetails, YatraBookingDetails, Sloka, CustomYatraBookingDetails } from '../types';
import { Icon } from './Icon';
import { useToast } from '../contexts/ToastContext';
import { SLOKA_DATA } from '../constants';
import { useTTS } from '../hooks/useTTS';
import { SevaModalFrame, SummaryList, formatSlot } from './SevaModalFrame';
import { pluralize } from '../utils/pluralize';

type BookingDetails = DarshanBookingDetails | PoojaBookingDetails | YatraBookingDetails | CustomYatraBookingDetails;

interface BookingConfirmationModalProps {
    type: 'Darshan' | 'Pooja' | 'Yatra' | 'Custom Yatra';
    itemName: string;
    details: BookingDetails;
    temple?: Temple;
    t: I18nContent;
    onClose: () => void;
}

const longDate = (d: Date | string | undefined) =>
    d ? new Date(d).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';

export const BookingConfirmationModal = ({ type, itemName, details, temple, onClose }: BookingConfirmationModalProps) => {
    const { addToast } = useToast();
    const { speak } = useTTS();

    const deityChant = useMemo<Sloka | null>(() => {
        const deityName = temple?.deity?.toLowerCase();
        const find = (needle: string) => SLOKA_DATA.en.find(s => s.translation.includes(needle)) || null;
        if (deityName?.includes('shiva')) return find('GururBrahma');
        if (deityName?.includes('vishnu') || deityName?.includes('krishna') || deityName?.includes('rama')) return find('Karmanye');
        if (deityName?.includes('ganesha')) return find('Vakratunda');
        return SLOKA_DATA.en[1] || null; // Gayatri Mantra
    }, [temple]);

    const playChant = () => {
        if (!deityChant) return;
        speak(deityChant.text, { lang: 'hi-IN', rate: 0.8 });
    };

    const rows = useMemo(() => {
        if (type === 'Custom Yatra') {
            const d = details as CustomYatraBookingDetails;
            return [
                { label: 'Booking', value: 'Custom yatra' },
                { label: 'Itinerary', value: pluralize(d.itinerary.length, 'temple') },
                { label: 'Travellers', value: pluralize(d.numberOfPersons, 'person', 'people') },
                { label: 'Starts', value: longDate(d.startDate) },
                { label: 'Transport', value: d.transportMode },
            ];
        }
        const d = details as any;
        return [
            { label: 'Booking', value: `${type}` },
            { label: 'For', value: itemName },
            { label: 'Pooja', value: d.pooja?.name },
            { label: 'Darshan', value: d.tier?.name },
            { label: 'Pandit', value: d.pandit?.name },
            { label: 'Date', value: longDate(d.date) },
            { label: 'Time', value: formatSlot(d.timeSlot) },
            { label: 'Group', value: d.numberOfPersons ? pluralize(d.numberOfPersons, 'person', 'people') : undefined },
        ];
    }, [type, details, itemName]);

    const handleCopy = () => {
        const summary = rows.filter(r => r.value).map(r => `${r.label}: ${r.value}`).join('\n');
        navigator.clipboard.writeText(`Dharma Setu booking\n${summary}`)
            .then(() => addToast('Booking details copied.', 'success'))
            .catch(() => addToast('Copy did not work in this browser.', 'error'));
    };

    const footer = (
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">

            <button type="button" onClick={handleCopy} className="btn-secondary">
                <Icon name="copy" className="h-4 w-4" /> Copy details
            </button>
            <button type="button" onClick={onClose} className="btn-primary">Done</button>
        </div>
    );

    return (
        <SevaModalFrame
            titleId="confirm-modal-title"
            eyebrow="Booking received"
            title={itemName}
            subtitle={temple && temple.name !== itemName ? temple.name : undefined}
            icon="bell"
            onClose={onClose}
            footer={footer}
        >
            <div className="space-y-5">
                <p className="text-sm text-ds-text-muted">
                    Your booking has been saved. Please keep these details for the day.
                </p>
                <SummaryList rows={rows} />
                {deityChant && (
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-ds-border bg-ds-parchment px-4 py-3">
                        <p className="text-sm text-ds-text">{`A prayer before your ${type === 'Darshan' ? 'darshan' : type === 'Pooja' ? 'pooja' : 'journey'}`}</p>
                        <button type="button" onClick={playChant} className="btn-tertiary inline-flex items-center gap-1.5 text-sm font-semibold text-ds-maroon hover:underline">
                            <Icon name="speaker" className="h-4 w-4" /> Listen
                        </button>
                    </div>
                )}
            </div>
        </SevaModalFrame>
    );
};
