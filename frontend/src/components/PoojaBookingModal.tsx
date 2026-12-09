import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { I18nContent, Pooja, Temple, PoojaBookingDetails, Language, Pandit, Booking } from '../types';
import { Icon } from './Icon';
import { DARSHAN_TIME_SLOTS } from '../constants';
import * as api from '../services/apiService';
import { IconMedallion } from './sacred';
import { SevaModalFrame, SevaCalendar, SummaryList, formatINR, formatSlot, formatDuration, choiceClass, FIELD_CLASS, LABEL_CLASS, HINT_CLASS, BACK_LINK_CLASS } from './SevaModalFrame';
import { useToast } from '../contexts/ToastContext';
import { useContentVersion } from '../contexts/ContentVersion';
import { useAuth } from '../contexts/AuthContext';
import { isPanditAvailable, parseDurationToMinutes, AvailabilityStatus } from '../utils/bookingUtils';

type Step = 'serviceType' | 'location' | 'date' | 'time' | 'pandit' | 'address' | 'confirm';

const STEP_ORDER: Step[] = ['serviceType', 'location', 'date', 'time', 'pandit', 'address', 'confirm'];

const STEP_LABELS: Record<Step, string> = {
    serviceType: 'Service',
    location: 'Location',
    date: 'Date',
    time: 'Time',
    pandit: 'Pandit',
    address: 'Address',
    confirm: 'Confirm',
};

export interface PoojaBookingModalProps {
    pooja: Pooja;
    temple?: Temple;
    t: I18nContent;
    onClose: () => void;
    onConfirm: (details: PoojaBookingDetails) => Promise<void>;
}

export const PoojaBookingModal = ({ pooja, temple, onClose, onConfirm, t }: PoojaBookingModalProps) => {

    const { currentUser } = useAuth();

    const getInitialState = useCallback(() => {
        if (pooja.isOnline && pooja.serviceType === 'General') {
            return { step: 'serviceType' as Step, type: null };
        }
        return { step: temple ? 'date' as Step : 'location' as Step, type: 'Offline' as 'Offline' | 'Online' };
    }, [pooja, temple]);

    const [step, setStep] = useState<Step>(() => getInitialState().step);
    const [serviceType, setServiceType] = useState<'Online' | 'Offline' | null>(() => getInitialState().type);

    const [city, setCity] = useState('');
    const [address, setAddress] = useState('');

    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);

    const [allPandits, setAllPandits] = useState<Pandit[]>([]);
    const [panditAvailability, setPanditAvailability] = useState<{ pandit: Pandit; status: AvailabilityStatus }[]>([]);
    const [selectedPandit, setSelectedPandit] = useState<Pandit | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [isPanditLoading, setIsPanditLoading] = useState(false);

    const [specialtyFilter, setSpecialtyFilter] = useState<string>('');
    const [availableSpecialties, setAvailableSpecialties] = useState<string[]>([]);

    const { addToast } = useToast();
    const { isOld } = useContentVersion();

    useEffect(() => {
        api.getPandits(Language.EN).then(setAllPandits);
    }, []);

    const totalCost = useMemo(() => pooja.cost + (selectedPandit?.cost || 0), [pooja, selectedPandit]);

    // Determine which steps are actually active for this booking (skip irrelevant ones)
    const activeSteps = useMemo<Step[]>(() => {
        if (serviceType === 'Online') return ['serviceType', 'date', 'time', 'pandit', 'confirm'];
        if (temple) return ['date', 'time', 'pandit', 'confirm'];
        if (pooja.isOnline && pooja.serviceType === 'General') return ['serviceType', 'location', 'date', 'time', 'pandit', 'address', 'confirm'];
        return ['location', 'date', 'time', 'pandit', 'address', 'confirm'];
    }, [serviceType, temple, pooja]);

    const currentStepIndex = activeSteps.indexOf(step);

    const findAvailablePandits = useCallback(async () => {
        if (!selectedDate || !selectedTime || !serviceType || (serviceType === 'Offline' && !city && !temple)) return;

        setIsPanditLoading(true);
        setSpecialtyFilter('');

        try {
            const allBookings = await api.getBookings(currentUser?.token || '');

            const poojaDuration = parseDurationToMinutes(pooja.duration);
            const [startHour, startMinute] = selectedTime.split(' - ')[0].split(':').map(Number);
            const requestedDateTime = new Date(selectedDate);
            requestedDateTime.setHours(startHour, startMinute, 0, 0);

            const panditsToShow = allPandits.filter(p => {
                const serviceMatch = p.services.includes(serviceType);
                const specialtyMatch = p.specialties.includes(pooja.name);
                const locationMatch = serviceType === 'Online' || (temple ? true : p.location.toLowerCase().includes(city.toLowerCase()));
                return serviceMatch && specialtyMatch && locationMatch;
            });

            const specialties = [...new Set(panditsToShow.flatMap(p => p.specialties))];
            setAvailableSpecialties(specialties);

            const availabilityResults = panditsToShow.map(p => ({
                pandit: p,
                status: isPanditAvailable(p, poojaDuration, requestedDateTime, allBookings)
            }));

            availabilityResults.sort((a, b) => {
                if (a.status.available && !b.status.available) return -1;
                if (!a.status.available && b.status.available) return 1;
                return a.pandit.name.localeCompare(b.pandit.name);
            });

            setPanditAvailability(availabilityResults);
        } catch (err) {
            addToast("Could not check pandit availability.", "error");
        } finally {
            setIsPanditLoading(false);
        }
    }, [selectedDate, selectedTime, serviceType, city, temple, allPandits, pooja.duration, pooja.name, addToast, currentUser?.token]);

    const filteredPandits = useMemo(() => {
        if (!specialtyFilter) return panditAvailability;
        return panditAvailability.filter(({ pandit }) => pandit.specialties.includes(specialtyFilter));
    }, [panditAvailability, specialtyFilter]);

    const handleServiceTypeSelect = (type: 'Online' | 'Offline') => {
        setServiceType(type);
        setStep(type === 'Online' ? 'date' : 'location');
    };

    const handleLocationSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (city.trim()) setStep('date');
        else addToast("Please enter your city.", "info");
    };

    const handleDateSelect = (day: number) => {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        setSelectedDate(date);
        setStep('time');
    };

    const handleTimeSelect = (time: string) => {
        setSelectedTime(time);
        setStep('pandit');
    };

    useEffect(() => {
        if (step === 'pandit') {
            findAvailablePandits();
        }
    }, [step, findAvailablePandits]);

    const handlePanditSelect = (pandit: Pandit) => {
        setSelectedPandit(pandit);
        setStep(serviceType === 'Offline' && !temple ? 'address' : 'confirm');
    };

    const handleAddressSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (address.trim()) setStep('confirm');
        else addToast("Please enter your full address.", "info");
    };

    const handleSubmit = async () => {
        if (!selectedDate || !selectedTime || !selectedPandit || !serviceType) {
            addToast("Please complete all steps.", 'error');
            return;
        }
        if (serviceType === 'Offline' && !temple && !address) {
            addToast("Please provide an address for the service.", 'error');
            return;
        }

        setIsLoading(true);
        try {
            const allBookings = await api.getBookings(currentUser?.token || '');
            const poojaDuration = parseDurationToMinutes(pooja.duration);
            const [startHour, startMinute] = selectedTime.split(' - ')[0].split(':').map(Number);
            const requestedDateTime = new Date(selectedDate);
            requestedDateTime.setHours(startHour, startMinute, 0, 0);

            const finalCheck = isPanditAvailable(selectedPandit, poojaDuration, requestedDateTime, allBookings);

            if (!finalCheck.available) {
                addToast(`Sorry, Pandit ${selectedPandit.name} is no longer available for this slot. Please select another.`, 'error');
                setStep('pandit');
                setIsLoading(false);
                return;
            }

            await onConfirm({
                pooja,
                temple: temple || undefined,
                date: selectedDate,
                timeSlot: selectedTime,
                pandit: selectedPandit,
                serviceType,
                address: temple ? undefined : address,
            });
        } finally {
            setIsLoading(false);
        }
    };


    const longDate = (d: Date | null) =>
        d ? d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';

    const goBack = () => {
        if (currentStepIndex > 0) setStep(activeSteps[currentStepIndex - 1]);
    };

    const renderStep = () => {
        switch (step) {
            case 'serviceType': return (
                <fieldset className="space-y-3">
                    <legend className="mb-3 text-sm text-ds-text-muted">{isOld ? "Choose how you'd like to perform this Pooja" : 'How should this pooja be performed?'}</legend>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {([
                            { type: 'Offline' as const, icon: 'pandit' as const, title: temple ? `At ${temple.name}` : (isOld ? 'At My Location' : 'In person'), note: temple ? 'Performed at the temple' : 'A pandit comes to your home' },
                            { type: 'Online' as const, icon: 'sankalpa' as const, title: isOld ? 'Online (Video Call)' : 'Online', note: 'Join the pandit on a video call' },
                        ]).map(opt => (
                            <button
                                key={opt.type}
                                type="button"
                                onClick={() => handleServiceTypeSelect(opt.type)}
                                aria-pressed={serviceType === opt.type}
                                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40 ${serviceType === opt.type ? 'border-ds-maroon bg-ds-parchment' : 'border-ds-border bg-white hover:border-[#CDBB8E] hover:bg-ds-parchment'}`}
                            >
                                <IconMedallion icon={opt.icon} size="sm" />
                                <span>
                                    <span className="block font-semibold text-ds-text">{opt.title}</span>
                                    <span className="block text-xs text-ds-text-muted">{opt.note}</span>
                                </span>
                            </button>
                        ))}
                    </div>
                </fieldset>
            );
            case 'location': return (
                <form id="pooja-location-form" onSubmit={handleLocationSubmit} className="space-y-2">
                    {isOld && <p className="pb-1 text-center text-sm text-ds-text-muted">Where will the Pooja be performed?</p>}
                    <label htmlFor="city-input" className={LABEL_CLASS}>Your city</label>
                    <input id="city-input" type="text" value={city} onChange={e => setCity(e.target.value)}
                        placeholder={isOld ? 'Enter your City (e.g. Bengaluru)' : 'For example, Bengaluru'} autoComplete="address-level2"
                        className={FIELD_CLASS} required />
                    <p className={HINT_CLASS}>We show pandits who serve your city.</p>
                </form>
            );
            case 'date': return (
                <SevaCalendar
                    month={currentDate}
                    onMonthChange={setCurrentDate}
                    selected={selectedDate}
                    onSelect={(d) => handleDateSelect(d.getDate())}
                />
            );
            case 'time': return (
                <fieldset>
                    <legend className="mb-3 text-sm text-ds-text-muted">
                        Choose a time on <span className="font-semibold text-ds-text">{selectedDate?.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                    </legend>
                    <div className="grid grid-cols-2 gap-2">
                        {DARSHAN_TIME_SLOTS.map(slot => (
                            <button key={slot} type="button" onClick={() => handleTimeSelect(slot)} aria-pressed={selectedTime === slot}
                                className={choiceClass(selectedTime === slot)}>
                                {formatSlot(slot)}
                            </button>
                        ))}
                    </div>
                </fieldset>
            );
            case 'pandit': return (
                <div className="space-y-3">
                    {availableSpecialties.length > 1 && (
                        <div>
                            <label htmlFor="pandit-specialty" className={LABEL_CLASS}>Specialty</label>
                            <select id="pandit-specialty" value={specialtyFilter} onChange={e => setSpecialtyFilter(e.target.value)} className={FIELD_CLASS}>
                                <option value="">All specialties</option>
                                {availableSpecialties.map(spec => <option key={spec} value={spec}>{spec}</option>)}
                            </select>
                        </div>
                    )}
                    {isPanditLoading ? (
                        <p className="py-10 text-center text-sm text-ds-text-muted" role="status">{isOld ? 'Finding Pandits…' : 'Checking which pandits are free…'}</p>
                    ) : filteredPandits.length > 0 ? (
                        <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
                            {filteredPandits.map(({ pandit, status }) => (
                                <li key={pandit.id}>
                                    <button type="button" onClick={() => status.available && handlePanditSelect(pandit)} disabled={!status.available}
                                        className={`w-full rounded-xl border p-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40 ${status.available ? 'border-ds-border bg-white hover:border-ds-maroon hover:bg-ds-parchment' : 'cursor-not-allowed border-ds-border bg-ds-parchment opacity-70'}`}>
                                        <span className="flex items-start justify-between gap-3">
                                            <span className="min-w-0">
                                                <span className="block font-semibold text-ds-text">{pandit.name}</span>
                                                <span className="mt-0.5 block text-xs text-ds-text-muted">{pandit.specialties.join(', ')}</span>
                                                {!status.available && (
                                                    <span className="mt-1 block text-xs font-semibold text-[#8B1E1E]">
                                                        {status.reason === 'BOOKING_CONFLICT' && 'Already booked at this time'}
                                                        {status.reason === 'OUTSIDE_HOURS' && 'Outside working hours'}
                                                        {status.reason === 'OFF_DAY' && (isOld ? 'Not working today' : 'Not available on this day')}
                                                    </span>
                                                )}
                                            </span>
                                            <span className="shrink-0 text-sm font-semibold text-ds-text">{formatINR(pandit.cost)}</span>
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="flex flex-col items-center gap-3 rounded-xl border border-ds-border bg-ds-parchment px-4 py-8 text-center">
                            <IconMedallion icon="pandit" size="md" />
                            <p className="text-sm text-ds-text-muted">{isOld ? <>No pandits found for this slot.<br />Try a different time or specialty.</> : 'No pandit is free for this slot. Try another time or date.'}</p>
                        </div>
                    )}
                </div>
            );
            case 'address': return (
                <form id="pooja-address-form" onSubmit={handleAddressSubmit} className="space-y-2">
                    {isOld && <p className="pb-1 text-center text-sm text-ds-text-muted">Your selected pandit will come to this address with all required Samagri.</p>}
                    <label htmlFor="address-input" className={LABEL_CLASS}>Address for the pooja</label>
                    <textarea id="address-input" value={address} onChange={e => setAddress(e.target.value)}
                        placeholder={isOld ? 'Full Address, Landmark, Pincode' : 'House, street, landmark, city and PIN code'} autoComplete="street-address"
                        rows={4} className={`${FIELD_CLASS} resize-none`} required />
                    <p className={HINT_CLASS}>The pandit will come to this address. Ask the pandit which samagri to keep ready.</p>
                </form>
            );
            case 'confirm': return (
                <div className="space-y-4">
                    {isOld && (
                        <div className="text-center">
                            <span className="inline-flex items-center gap-2 rounded-full border border-ds-border bg-ds-parchment px-4 py-1.5">
                                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ds-success" />
                                <span className="text-xs font-bold uppercase tracking-widest text-ds-gold-ink">Shubh Muhurat Selected</span>
                            </span>
                        </div>
                    )}
                    {isOld
                        ? <p className="text-xs font-bold uppercase tracking-widest text-ds-maroon">Booking Summary</p>
                        : <p className="text-sm text-ds-text-muted">Please check the details before you confirm.</p>}
                    <SummaryList
                        rows={[
                            { label: 'Pooja', value: pooja.name },
                            { label: isOld ? 'Location' : 'Where', value: serviceType === 'Online' ? (isOld ? 'Online (Video Call)' : 'Online video call') : temple?.name || address },
                            { label: 'Pandit', value: selectedPandit?.name || '' },
                            { label: 'Date', value: longDate(selectedDate) },
                            { label: 'Time', value: formatSlot(selectedTime) },
                        ]}
                        total={{ label: isOld ? 'Total Amount' : 'Total', value: formatINR(totalCost) }}
                    />
                    {selectedPandit && selectedPandit.cost > 0 && (
                        <p className="text-xs text-ds-text-muted">Includes the pooja ({formatINR(pooja.cost)}) and the pandit’s dakshina ({formatINR(selectedPandit.cost)}).</p>
                    )}
                </div>
            );
        }
    };

    const footer = (() => {
        const back = currentStepIndex > 0 ? (
            <button type="button" onClick={goBack} className={BACK_LINK_CLASS}>
                <Icon name="chevron-left" className="h-4 w-4" /> Back
            </button>
        ) : <span />;
        if (step === 'confirm') {
            return (
                <div className="flex items-center justify-between gap-4">
                    {back}
                    <button type="button" onClick={handleSubmit} disabled={isLoading} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
                        {isLoading
                            ? (isOld ? 'Consulting the Stars…' : 'Confirming…')
                            : isOld ? `${t.confirmBooking || 'Confirm booking'} (${formatINR(totalCost)})` : `${t.confirmBooking || 'Confirm booking'} · ${formatINR(totalCost)}`}
                    </button>
                </div>
            );
        }
        if (step === 'location' || step === 'address') {
            return (
                <div className="flex items-center justify-between gap-4">
                    {back}
                    <button type="submit" form={step === 'location' ? 'pooja-location-form' : 'pooja-address-form'} className="btn-primary">{isOld ? (step === 'location' ? 'Continue →' : 'Confirm Address →') : 'Continue'}</button>
                </div>
            );
        }
        return currentStepIndex > 0 ? <div className="flex items-center">{back}</div> : null;
    })();

    return (
        <SevaModalFrame
            titleId="pooja-booking-title"
            eyebrow={isOld ? (t.poojaBookingTitle || 'Book a pooja') : 'Book a pooja'}
            title={pooja.name}
            subtitle={[temple?.name, formatDuration(pooja.duration)].filter(Boolean).join(' · ')}
            icon="kalash"
            onClose={onClose}
            steps={activeSteps.map(s => STEP_LABELS[s])}
            currentStep={Math.max(0, currentStepIndex)}
            footer={footer}
        >
            <div key={step} className="motion-safe:animate-fade-in">
                {renderStep()}
            </div>
        </SevaModalFrame>
    );
};
