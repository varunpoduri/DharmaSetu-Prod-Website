import React, { useState, useMemo, useEffect } from 'react';
import { Temple, I18nContent, DonationOption } from '../types';
import { DONATION_OPTIONS } from '../constants';
import { useToast } from '../contexts/ToastContext';
import { useContentVersion } from '../contexts/ContentVersion';
import { SevaModalFrame, formatINR, choiceClass, FIELD_CLASS, LABEL_CLASS, HINT_CLASS } from './SevaModalFrame';

export interface DonationModalProps {
    temple?: Temple | null;
    t: I18nContent;
    onClose: () => void;
    onConfirm: (amount: number, purpose: DonationOption) => Promise<void>;
}

const MIN_AMOUNT = 11;
const PRESET_AMOUNTS = [101, 251, 501, 1001, 2501, 5001];

export const DonationModal = ({ temple, onClose, onConfirm, t }: DonationModalProps) => {
    const [amount, setAmount] = useState<number | ''>(501);
    const [customAmount, setCustomAmount] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const { addToast } = useToast();
    const { isOld } = useContentVersion();

    const purposeOptions = useMemo(() => DONATION_OPTIONS, []);
    const [selectedPurpose, setSelectedPurpose] = useState<DonationOption>(purposeOptions[0]);

    // Reset the purpose if the available options change.
    useEffect(() => {
        if (purposeOptions.length > 0 && !purposeOptions.some(p => p.id === selectedPurpose.id)) {
            setSelectedPurpose(purposeOptions[0]);
        }
    }, [purposeOptions, selectedPurpose]);

    const handleAmountSelect = (selectedAmount: number) => {
        setAmount(selectedAmount);
        setCustomAmount('');
    };

    const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/[^0-9]/g, '');
        setCustomAmount(value);
        setAmount(value ? parseInt(value, 10) : '');
    };

    const handleSubmit = async () => {
        if (!amount || amount < MIN_AMOUNT) {
            addToast(isOld ? 'Minimum donation amount is ₹11.' : `The minimum donation is ${formatINR(MIN_AMOUNT)}.`, 'info');
            return;
        }
        if (!selectedPurpose) {
            addToast(isOld ? 'Please select a purpose for your donation.' : 'Please choose what your donation is for.', 'info');
            return;
        }

        setIsLoading(true);
        try {
            await onConfirm(amount, selectedPurpose);
        } finally {
            setIsLoading(false);
        }
    };

    const purposeTitle = (option: DonationOption) => {
        const label = t[option.title as keyof typeof t];
        return typeof label === 'string' ? label : option.title;
    };

    const footer = (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ds-text-muted">
                {selectedPurpose ? purposeTitle(selectedPurpose) : ''}
            </p>
            <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading || !amount}
                className="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
                {isLoading
                    ? (isOld ? 'Processing Donation...' : 'Processing…')
                    : isOld ? `${t.donateNow || 'Donate'} (${formatINR(amount || 0)})` : `${t.donateNow || 'Donate'} · ${formatINR(amount || 0)}`}
            </button>
        </div>
    );

    return (
        <SevaModalFrame
            titleId="donation-modal-title"
            eyebrow="Donation"
            title={isOld ? (t.makeDonation || 'Make a donation') : temple ? temple.name : (t.makeDonation || 'Make a donation')}
            subtitle={isOld ? (temple ? `to ${temple.name}` : undefined) : temple?.location}
            icon="donation-hands"
            onClose={onClose}
            footer={footer}
        >
            <div className="space-y-7">
                <fieldset>
                    <legend className={LABEL_CLASS}>{t.donationAmount || 'Amount'}{isOld ? ' (INR)' : ''}</legend>
                    <div className="grid grid-cols-3 gap-2">
                        {PRESET_AMOUNTS.map(preset => (
                            <button
                                key={preset}
                                type="button"
                                onClick={() => handleAmountSelect(preset)}
                                aria-pressed={amount === preset && !customAmount}
                                className={choiceClass(amount === preset && !customAmount)}
                            >
                                {formatINR(preset)}
                            </button>
                        ))}
                    </div>
                    <label htmlFor="donation-custom-amount" className="mt-4 block text-sm text-ds-text-muted">Or enter another amount</label>
                    <div className="relative mt-1.5">
                        <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ds-text-muted">₹</span>
                        <input
                            id="donation-custom-amount"
                            type="text"
                            inputMode="numeric"
                            value={customAmount}
                            onChange={handleCustomAmountChange}
                            placeholder={isOld ? 'Or enter custom amount' : 'Amount in rupees'}
                            className={`${FIELD_CLASS} pl-8`}
                        />
                    </div>
                    <p className={HINT_CLASS}>Minimum {formatINR(MIN_AMOUNT)}.</p>
                </fieldset>

                <fieldset>
                    <legend className={LABEL_CLASS}>{t.donationPurpose || 'Purpose'}</legend>
                    <div className="space-y-2">
                        {purposeOptions.map(option => {
                            const checked = selectedPurpose.id === option.id;
                            return (
                                <label
                                    key={option.id}
                                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors focus-within:ring-2 focus-within:ring-ds-maroon/40 ${checked ? 'border-ds-maroon bg-ds-parchment' : 'border-ds-border bg-white hover:bg-ds-parchment'}`}
                                >
                                    <input
                                        type="radio"
                                        name="donation-purpose"
                                        value={option.id}
                                        checked={checked}
                                        onChange={() => setSelectedPurpose(option)}
                                        className="mt-1 h-4 w-4 accent-[#6B1717]"
                                    />
                                    <span className="min-w-0">
                                        <span className="block font-semibold text-ds-text">{purposeTitle(option)}</span>
                                        {option.description && <span className="block text-xs leading-relaxed text-ds-text-muted">{option.description}</span>}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                </fieldset>
            </div>
        </SevaModalFrame>
    );
};
