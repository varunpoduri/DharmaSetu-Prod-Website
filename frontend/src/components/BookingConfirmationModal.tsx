import React, { useMemo } from 'react';
import { I18nContent, Temple, DarshanBookingDetails, PoojaBookingDetails, YatraBookingDetails, Sloka, CustomYatraBookingDetails } from '../types';
import { Icon } from './Icon';
import { useToast } from '../contexts/ToastContext';
import { SLOKA_DATA } from '../constants';
import { useTTS } from '../hooks/useTTS';
import { SevaModalFrame, SummaryList, formatSlot } from './SevaModalFrame';
import { pluralize } from '../utils/pluralize';
import { useContentVersion } from '../contexts/ContentVersion';

type BookingDetails = DarshanBookingDetails | PoojaBookingDetails | YatraBookingDetails | CustomYatraBookingDetails;

interface BookingConfirmationModalProps {
    type: 'Darshan' | 'Pooja' | 'Yatra' | 'Custom Yatra';
    itemName: string;
    details: BookingDetails;
    temple?: Temple;
    t: I18nContent;
    onClose: () => void;
}

/** Pre-redesign QR (Old content only). It encodes a fixed text, not this booking. */
const QR_CODE_URL = 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&color=6B1717&bgcolor=FFFDF9&data=DivyaDarshanBookingConfirmed';

const longDate = (d: Date | string | undefined) =>
    d ? new Date(d).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';

export const BookingConfirmationModal = ({ type, itemName, details, temple, onClose }: BookingConfirmationModalProps) => {
    const { addToast } = useToast();
    const { speak } = useTTS();
    const { isOld } = useContentVersion();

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
            { label: isOld ? 'Type' : 'Booking', value: isOld ? `${type} Booking` : `${type}` },
            { label: 'For', value: itemName },
            { label: 'Pooja', value: d.pooja?.name },
            { label: isOld ? 'Tier' : 'Darshan', value: d.tier?.name },
            { label: 'Pandit', value: d.pandit?.name },
            { label: 'Date', value: longDate(d.date) },
            { label: isOld ? 'Time slot' : 'Time', value: formatSlot(d.timeSlot) },
            { label: isOld ? 'Group size' : 'Group', value: d.numberOfPersons ? pluralize(d.numberOfPersons, 'person', 'people') : undefined },
        ];
    }, [type, details, itemName, isOld]);

    const handleShare = () => {
        navigator.clipboard.writeText(`My divine journey for ${itemName} is booked via Dharma Setu! Plan your own spiritual adventure. #DharmaSetu`)
            .then(() => addToast('Itinerary link copied to clipboard!', 'success'))
            .catch(() => addToast('Copy did not work in this browser.', 'error'));
    };

    const handleCopy = () => {
        const summary = rows.filter(r => r.value).map(r => `${r.label}: ${r.value}`).join('\n');
        navigator.clipboard.writeText(`Dharma Setu booking\n${summary}`)
            .then(() => addToast('Booking details copied.', 'success'))
            .catch(() => addToast('Copy did not work in this browser.', 'error'));
    };

    const footer = (
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            {isOld && (
                <button type="button" onClick={handleShare} className="btn-secondary">
                    <Icon name="clipboard-list" className="h-4 w-4" /> Share Itinerary
                </button>
            )}
            <button type="button" onClick={handleCopy} className="btn-secondary">
                <Icon name="copy" className="h-4 w-4" /> Copy details
            </button>
            <button type="button" onClick={onClose} className="btn-primary">Done</button>
        </div>
    );

    return (
        <SevaModalFrame
            titleId="confirm-modal-title"
            eyebrow={isOld ? 'Booking Confirmed!' : 'Booking received'}
            title={itemName}
            subtitle={temple && temple.name !== itemName ? temple.name : undefined}
            icon="bell"
            onClose={onClose}
            footer={footer}
        >
            <div className="space-y-5">
                <p className="text-sm text-ds-text-muted">
                    {isOld ? 'Your spiritual journey awaits. Here are your details.' : 'Your booking has been saved. Please keep these details for the day.'}
                </p>
                {isOld ? (
                    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                        <img src={QR_CODE_URL} alt="Booking QR Code" className="h-28 w-28 shrink-0 rounded-md border-4 border-white shadow-sm ring-1 ring-ds-border" />
                        <div className="w-full min-w-0 flex-1"><SummaryList rows={rows} /></div>
                    </div>
                ) : (
                    <SummaryList rows={rows} />
                )}
                {deityChant && (
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-ds-border bg-ds-parchment px-4 py-3">
                        <p className="text-sm text-ds-text">{isOld ? 'A prayer for your journey:' : `A prayer before your ${type === 'Darshan' ? 'darshan' : type === 'Pooja' ? 'pooja' : 'journey'}`}</p>
                        <button type="button" onClick={playChant} className="btn-tertiary inline-flex items-center gap-1.5 text-sm font-semibold text-ds-maroon hover:underline">
                            <Icon name="speaker" className="h-4 w-4" /> {isOld ? 'Play Deity Chant' : 'Listen'}
                        </button>
                    </div>
                )}
            </div>
        </SevaModalFrame>
    );
};
