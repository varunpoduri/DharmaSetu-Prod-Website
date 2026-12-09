import React, { useState, useEffect } from 'react';
import { I18nContent, Temple, DarshanTier, CrowdLevel, DarshanBookingDetails } from '../types';
import { Icon } from './Icon';
import { DARSHAN_TIERS, DARSHAN_TIME_SLOTS } from '../constants';
import * as api from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { useContentVersion } from '../contexts/ContentVersion';
import { SevaModalFrame, SevaCalendar, SummaryList, formatINR, formatSlot, choiceClass, BACK_LINK_CLASS } from './SevaModalFrame';
import { CROWD_SCALE } from './CrowdLevelIndicator';

type Step = 'date' | 'time' | 'confirm';
const STEPS: Step[] = ['date', 'time', 'confirm'];
const STEP_LABELS = ['Date', 'Time and darshan', 'Confirm'];

export interface DarshanBookingModalProps {
    temple: Temple;
    t: I18nContent;
    onClose: () => void;
    onConfirm: (details: DarshanBookingDetails) => Promise<void>;
}

/** One maroon dot whose strength follows the typical crowd for that day. */
const CrowdDot = ({ level }: { level: CrowdLevel }) => (
    <span aria-hidden="true" className="block h-1 w-1 rounded-full bg-ds-maroon" style={{ opacity: CROWD_SCALE[level]?.opacity ?? 0.3 }} />
);

const tierPrice = (cost: number) => (cost > 0 ? formatINR(cost) : 'Free');

export const DarshanBookingModal = ({ temple, onClose, onConfirm, t }: DarshanBookingModalProps) => {
    const { addToast } = useToast();
    const { isOld } = useContentVersion();
    const [step, setStep] = useState<Step>('date');
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [selectedTier, setSelectedTier] = useState<DarshanTier>(DARSHAN_TIERS[0]);
    const [availability, setAvailability] = useState<Map<string, CrowdLevel>>(new Map());

    const [isLoading, setIsLoading] = useState(false);
    const [isAvailabilityLoading, setIsAvailabilityLoading] = useState(true);

    useEffect(() => {
        setIsAvailabilityLoading(true);
        api.getTempleAvailability(temple.id)
            .then(data => {
                setAvailability(data);
            })
            .catch(() => {
                addToast(isOld ? 'Could not load temple availability. You can still proceed.' : 'Typical crowd levels could not be loaded. You can still choose a date.', 'error');
            })
            .finally(() => {
                setIsAvailabilityLoading(false);
            });
    }, [temple.id, addToast]);

    const handleSubmit = async () => {
        if (selectedDate && selectedTime && selectedTier) {
            setIsLoading(true);
            try {
                await onConfirm({
                    date: selectedDate,
                    timeSlot: selectedTime,
                    tier: selectedTier
                });
                addToast(isOld ? 'Darshan booked successfully! May the deity bless you.' : 'Darshan booked.', 'success');
                onClose();
            } catch (err) {
                addToast(isOld ? 'Failed to book Darshan. Please try again.' : 'The darshan could not be booked. Please try again.', 'error');
            } finally {
                setIsLoading(false);
            }
        }
    };

    const crowdFor = (date: Date) => availability.get(date.toISOString().split('T')[0]);
    const stepIndex = STEPS.indexOf(step);

    const renderDateStep = () => (
        <div className="space-y-4">
            {isAvailabilityLoading ? (
                <p className="py-12 text-center text-sm text-ds-text-muted" role="status">{isOld ? 'Checking Darshan Slots...' : 'Loading dates…'}</p>
            ) : (
                <SevaCalendar
                    month={currentDate}
                    onMonthChange={setCurrentDate}
                    selected={selectedDate}
                    onSelect={(d) => { setSelectedDate(d); setStep('time'); }}
                    renderMarker={(d) => { const level = crowdFor(d); return level ? <CrowdDot level={level} /> : null; }}
                    describeDay={(d) => { const level = crowdFor(d); return level ? `typical crowd ${CROWD_SCALE[level].label.toLowerCase()}` : undefined; }}
                />
            )}
            {availability.size > 0 && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-ds-border bg-ds-parchment px-3 py-2 text-xs text-ds-text-muted">
                    <span className="font-semibold text-ds-text">Typical crowd</span>
                    {(Object.keys(CROWD_SCALE) as CrowdLevel[]).map(level => (
                        <span key={level} className="inline-flex items-center gap-1.5">
                            <CrowdDot level={level} />
                            {CROWD_SCALE[level].label}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );

    const renderTimeStep = () => (
        <div className="space-y-6">
            <fieldset>
                <legend className="mb-3 text-sm text-ds-text-muted">
                    {isOld ? 'Select Time Slot for ' : 'Time on '}<span className="font-semibold text-ds-text">{selectedDate?.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                </legend>
                <div className="grid grid-cols-2 gap-2">
                    {DARSHAN_TIME_SLOTS.map(slot => (
                        <button key={slot} type="button" onClick={() => setSelectedTime(slot)} aria-pressed={selectedTime === slot} className={choiceClass(selectedTime === slot)}>
                            {formatSlot(slot)}
                        </button>
                    ))}
                </div>
            </fieldset>
            <fieldset>
                <legend className="mb-3 text-sm font-semibold text-ds-text">{t.selectTier || 'Type of darshan'}</legend>
                <div className="space-y-2">
                    {DARSHAN_TIERS.map((tier) => {
                        const checked = selectedTier.name === tier.name;
                        return (
                            <label
                                key={tier.name}
                                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors focus-within:ring-2 focus-within:ring-ds-maroon/40 ${checked ? 'border-ds-maroon bg-ds-parchment' : 'border-ds-border bg-white hover:bg-ds-parchment'}`}
                            >
                                <input type="radio" name="darshan-tier" value={tier.name} checked={checked} onChange={() => setSelectedTier(tier)} className="mt-1 h-4 w-4 accent-[#6B1717]" />
                                <span className="min-w-0 flex-1">
                                    <span className="block font-semibold text-ds-text">{tier.name}</span>
                                    {tier.description && <span className="block text-xs text-ds-text-muted">{tier.description}</span>}
                                </span>
                                <span className="shrink-0 text-sm font-semibold text-ds-text">{tierPrice(tier.cost)}</span>
                            </label>
                        );
                    })}
                </div>
            </fieldset>
        </div>
    );

    const renderConfirmStep = () => (
        <div className="space-y-4">
            {isOld && <h3 className="text-center font-cormorant text-xl font-semibold text-ds-text">Confirm Your Booking</h3>}
            <p className="text-sm text-ds-text-muted">Please check the details before you confirm.</p>
            <SummaryList
                rows={[
                    { label: 'Temple', value: temple.name },
                    { label: 'Date', value: selectedDate?.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) },
                    { label: isOld ? 'Time slot' : 'Time', value: formatSlot(selectedTime) },
                    { label: isOld ? 'Tier' : 'Darshan', value: selectedTier.name },
                ]}
                total={{ label: 'Total', value: tierPrice(selectedTier.cost) }}
            />
        </div>
    );

    const back = stepIndex > 0 ? (
        <button type="button" onClick={() => setStep(STEPS[stepIndex - 1])} className={BACK_LINK_CLASS}>
            <Icon name="chevron-left" className="h-4 w-4" /> {isOld ? (step === 'time' ? 'Back to Calendar' : 'Change Time/Tier') : 'Back'}
        </button>
    ) : <span />;

    const footer = step === 'confirm' ? (
        <div className="flex items-center justify-between gap-4">
            {back}
            <button type="button" onClick={handleSubmit} disabled={isLoading} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
                {isLoading
                    ? (isOld ? 'Reserving Darshan...' : 'Booking…')
                    : isOld ? `${t.confirmBooking || 'Confirm booking'} (${formatINR(selectedTier.cost)})` : `${t.confirmBooking || 'Confirm booking'} · ${tierPrice(selectedTier.cost)}`}
            </button>
        </div>
    ) : step === 'time' ? (
        <div className="flex items-center justify-between gap-4">
            {back}
            <button type="button" onClick={() => setStep('confirm')} disabled={!selectedTime} className="btn-primary disabled:cursor-not-allowed disabled:opacity-50">
                Continue
            </button>
        </div>
    ) : (
        <p className="flex items-center gap-2 text-xs text-ds-text-muted">
            <Icon name="clock" className="h-4 w-4 text-ds-gold-ink" />
            Darshan timings: {temple.darshanTimings}
        </p>
    );

    return (
        <SevaModalFrame
            titleId="darshan-booking-title"
            eyebrow={t.darshanBookingTitle || 'Book darshan'}
            title={temple.name}
            subtitle={temple.location}
            icon="temple"
            onClose={onClose}
            steps={STEP_LABELS}
            currentStep={stepIndex}
            footer={footer}
        >
            {isOld && (
                <div className="mb-5 space-y-3">
                    {t.darshanBookingDesc && (
                        <p className="text-sm text-ds-text-muted">{t.darshanBookingDesc} for <span className="font-semibold text-ds-text">{temple.name}</span>.</p>
                    )}
                    {step !== 'date' && (
                        <p className="flex items-center justify-center gap-2 rounded-xl border border-ds-border bg-ds-parchment px-3 py-2 text-sm text-ds-text-muted">
                            <Icon name="clock" className="h-4 w-4 text-ds-gold-ink" />
                            Timings: {temple.darshanTimings}
                        </p>
                    )}
                </div>
            )}
            {step === 'date' && renderDateStep()}
            {step === 'time' && renderTimeStep()}
            {step === 'confirm' && renderConfirmStep()}
        </SevaModalFrame>
    );
};
