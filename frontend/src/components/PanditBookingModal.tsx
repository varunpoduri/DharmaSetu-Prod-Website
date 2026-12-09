import React, { useState, useMemo } from 'react';
import { MajorEvent, Pandit, I18nContent } from '../types';
import { Icon } from './Icon';
import { useContentVersion } from '../contexts/ContentVersion';
import { SevaModalFrame, SevaCalendar, SummaryList, formatINR, formatSlot, choiceClass, BACK_LINK_CLASS } from './SevaModalFrame';

type Step = 'date' | 'time' | 'confirm';
const STEPS: Step[] = ['date', 'time', 'confirm'];
const STEP_LABELS = ['Date', 'Time', 'Confirm'];

export interface PanditBookingModalProps {
    event: MajorEvent;
    pandit: Pandit;
    t: I18nContent;
    onClose: () => void;
    onConfirm: (details: { date: Date, timeSlot: string }) => Promise<void>;
}

export const PanditBookingModal = ({ event, pandit, t, onClose, onConfirm }: PanditBookingModalProps) => {
    const [step, setStep] = useState<Step>('date');
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { isOld } = useContentVersion();

    const isDateAvailable = (date: Date) => {
        if (!pandit.availability) return false;
        const dayOfWeek = date.getDay();
        const dateString = date.toISOString().split('T')[0];
        const isWorkingDay = pandit.availability.days.includes(dayOfWeek);
        const isOffDate = pandit.availability.offDates?.includes(dateString);
        return isWorkingDay && !isOffDate;
    };

    const timeSlots = useMemo(() => {
        if (!pandit.availability || pandit.availability.hours.length === 0) return [];
        // This event-based modal uses the first working period only.
        const { start, end } = pandit.availability.hours[0];
        const slots: string[] = [];
        const currentTime = new Date(`1970-01-01T${start}:00`);
        const endTime = new Date(`1970-01-01T${end}:00`);
        while (currentTime < endTime) {
            const slotStart = currentTime.toTimeString().substring(0, 5);
            currentTime.setHours(currentTime.getHours() + 1);
            const slotEnd = currentTime.toTimeString().substring(0, 5);
            slots.push(`${slotStart} - ${slotEnd}`);
        }
        return slots;
    }, [pandit.availability]);

    const handleSubmit = async () => {
        if (selectedDate && selectedTime) {
            setIsLoading(true);
            try {
                await onConfirm({ date: selectedDate, timeSlot: selectedTime });
            } finally {
                setIsLoading(false);
            }
        }
    };

    const stepIndex = STEPS.indexOf(step);
    const back = stepIndex > 0 ? (
        <button type="button" onClick={() => setStep(STEPS[stepIndex - 1])} className={BACK_LINK_CLASS}>
            <Icon name="chevron-left" className="h-4 w-4" /> {isOld ? (step === 'time' ? 'Back to Calendar' : 'Change Time') : 'Back'}
        </button>
    ) : null;

    const footer = step === 'confirm' ? (
        <div className="flex items-center justify-between gap-4">
            {back}
            <button type="button" onClick={handleSubmit} disabled={isLoading} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
                {isLoading ? 'Booking…' : isOld ? (t.confirmBooking || 'Confirm booking') : `${t.confirmBooking || 'Confirm booking'} · ${formatINR(pandit.cost)}`}
            </button>
        </div>
    ) : back ? <div className="flex items-center">{back}</div> : (
        <p className="text-xs text-ds-text-muted">
            {isOld ? (
                <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-ds-success" /> Green indicates an available day.</span>
            ) : 'Days on which the pandit is not available cannot be selected.'}
        </p>
    );

    return (
        <SevaModalFrame
            titleId="pandit-booking-title"
            eyebrow={t.panditBookingTitle || 'Book a pandit'}
            title={pandit.name}
            subtitle={isOld ? `for ${pandit.name} · ${event.name}` : event.name}
            icon="pandit"
            onClose={onClose}
            steps={STEP_LABELS}
            currentStep={stepIndex}
            footer={footer}
        >
            {step === 'date' && (
                <SevaCalendar
                    month={currentDate}
                    onMonthChange={setCurrentDate}
                    selected={selectedDate}
                    isDisabled={(d) => !isDateAvailable(d)}
                    onSelect={(d) => { setSelectedDate(d); setStep('time'); }}
                    renderMarker={isOld ? () => <span aria-hidden="true" className="block h-1 w-1 rounded-full bg-ds-success" /> : undefined}
                />
            )}
            {step === 'time' && (
                <fieldset>
                    <legend className="mb-3 text-sm text-ds-text-muted">
                        {isOld ? 'Select Time for ' : 'Time on '}<span className="font-semibold text-ds-text">{selectedDate?.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                    </legend>
                    {timeSlots.length > 0 ? (
                        <div className="grid grid-cols-2 gap-2">
                            {timeSlots.map(slot => (
                                <button key={slot} type="button" onClick={() => { setSelectedTime(slot); setStep('confirm'); }} aria-pressed={selectedTime === slot} className={choiceClass(selectedTime === slot)}>
                                    {formatSlot(slot)}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <p className="rounded-xl border border-ds-border bg-ds-parchment p-4 text-sm text-ds-text-muted">This pandit has not shared working hours yet.</p>
                    )}
                </fieldset>
            )}
            {step === 'confirm' && (
                <div className="space-y-4">
                    {isOld && <h3 className="text-center font-cormorant text-xl font-semibold text-ds-text">Confirm Your Booking</h3>}
                    <p className="text-sm text-ds-text-muted">Please check the details before you confirm.</p>
                    <SummaryList
                        rows={[
                            { label: 'Pandit', value: pandit.name },
                            { label: isOld ? 'Event' : 'Occasion', value: event.name },
                            { label: 'Date', value: selectedDate?.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) },
                            { label: 'Time', value: formatSlot(selectedTime) },
                        ]}
                        total={{ label: isOld ? 'Fee' : 'Dakshina', value: formatINR(pandit.cost) }}
                    />
                </div>
            )}
        </SevaModalFrame>
    );
};
