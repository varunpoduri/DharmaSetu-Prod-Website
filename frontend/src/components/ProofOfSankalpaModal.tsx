import React, { useState } from 'react';
import { SevaModalFrame, SummaryList } from './SevaModalFrame';
import { Icon } from './Icon';
import { verifyProofOfSankalpa, VerificationResult } from '../services/proofOfSankalpaEngine';
import { useContentVersion } from '../contexts/ContentVersion';

interface ProofOfSankalpaModalProps {
  onClose: () => void;
  bookingDetails?: {
    bookingId: string;
    devoteeName: string;
    gotra: string;
    templeName: string;
    poojaName: string;
  };
}

/** Sample details the pre-redesign certificate showed when no booking was passed (Old content only). */
const OLD_SAMPLE_DETAILS = {
  bookingId: 'DS-88492',
  devoteeName: 'Venkat Sai',
  gotra: 'Kasyapa Gotra',
  templeName: 'Tirumala Venkateswara Temple',
  poojaName: 'Kalyanotsavam Seva',
};

/**
 * Sankalpa record: the details that were sent to the temple for a seva.
 * It states only what Dharma Setu holds; it makes no claim of verification.
 * With the Old content version, the pre-redesign "Proof-of-Sankalpa" certificate is shown
 * instead (simulated verification: trust score, GPS, phonetic match, hash, "patent pending").
 */
export const ProofOfSankalpaModal: React.FC<ProofOfSankalpaModalProps> = ({ onClose, bookingDetails }) => {
  const { isOld } = useContentVersion();
  if (isOld) return <OldProofCertificate onClose={onClose} bookingDetails={bookingDetails ?? OLD_SAMPLE_DETAILS} />;
  return (
  <SevaModalFrame
    titleId="sankalpa-record-title"
    eyebrow="Sankalpa record"
    title={bookingDetails?.poojaName || 'Your sankalpa'}
    subtitle={bookingDetails?.templeName}
    icon="sankalpa"
    onClose={onClose}
    footer={
      <div className="flex justify-end">
        <button type="button" onClick={onClose} className="btn-primary">Close</button>
      </div>
    }
  >
    {bookingDetails ? (
      <div className="space-y-4">
        <p className="text-sm text-ds-text-muted">These are the details sent to the temple for your sankalpa.</p>
        <SummaryList
          rows={[
            { label: 'Reference', value: bookingDetails.bookingId },
            { label: 'Name', value: bookingDetails.devoteeName },
            { label: 'Gotra', value: bookingDetails.gotra },
            { label: 'Temple', value: bookingDetails.templeName },
            { label: 'Seva', value: bookingDetails.poojaName },
          ]}
        />
      </div>
    ) : (
      <p className="text-sm text-ds-text-muted">No sankalpa details are available for this booking yet.</p>
    )}
  </SevaModalFrame>
  );
};

/** Pre-redesign certificate, restored in the new modal style (Old content only). */
const OldProofCertificate = ({ onClose, bookingDetails }: { onClose: () => void; bookingDetails: NonNullable<ProofOfSankalpaModalProps['bookingDetails']> }) => {
  const [verification] = useState<VerificationResult>(() =>
    verifyProofOfSankalpa({
      bookingId: bookingDetails.bookingId,
      devoteeName: bookingDetails.devoteeName,
      gotra: bookingDetails.gotra,
      nakshatra: 'Uttara Bhadrapada',
      templeId: 'tirumala',
      templeGarbhagrihaCoords: { lat: 13.6833, lng: 79.35 },
      scheduledMuhuratStart: new Date(Date.now() - 1800000).toISOString(),
      scheduledMuhuratEnd: new Date(Date.now() + 1800000).toISOString(),
      actualExecutionCoords: { lat: 13.68331, lng: 79.35002 },
    })
  );

  return (
    <SevaModalFrame
      titleId="sankalpa-record-title"
      eyebrow={<span className="inline-flex items-center gap-2">Cert ID: {verification.certificateId}</span>}
      title={
        <span className="inline-flex flex-wrap items-center gap-2">
          Proof-of-Sankalpa™ Certificate
          <span className="rounded-full border border-ds-gold/60 bg-ds-gold/15 px-2 py-0.5 font-sans text-[11px] font-bold uppercase tracking-wider text-ds-gold">Patent pending</span>
        </span>
      }
      icon="diya"
      onClose={onClose}
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          <button type="button" onClick={onClose} className="btn-secondary">Close</button>
          <button
            type="button"
            onClick={() => alert(`Certificate ${verification.certificateId} downloaded!`)}
            className="btn-primary"
          >
            <Icon name="download" className="h-4 w-4" /> Download PDF Receipt
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 rounded-xl border border-ds-border bg-ds-parchment px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ds-success text-white">
              <Icon name="check" className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ds-text">100% Verified Ritual Execution</p>
              <p className="text-xs text-ds-text-muted">Geofenced Garbhagriha &amp; Gotra Phonetic Match</p>
            </div>
          </div>
          <span className="font-cormorant text-2xl font-semibold text-ds-success">{verification.trustScore}%</span>
        </div>

        <SummaryList
          rows={[
            { label: 'Devotee Name', value: bookingDetails.devoteeName },
            { label: 'Sacred Gotra', value: bookingDetails.gotra },
            { label: 'Temple Sanctum', value: bookingDetails.templeName },
            { label: 'GPS Garbhagriha Accuracy', value: `${verification.spatialMatch.distanceMeters}m (Exact Sanctum)` },
            { label: 'Acoustic Gotra Recitation', value: `${Math.round(verification.acousticMatch.phoneticConfidence * 100)}% Phonetic Match` },
          ]}
        />

        <div className="rounded-xl border border-ds-border bg-ds-parchment p-3">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-ds-maroon">SHA-256 Tamper-Proof Cryptographic Hash:</p>
          <code className="block select-all break-all rounded-lg border border-ds-border bg-white p-2 font-mono text-xs text-ds-text">
            {verification.sankalpaHash}
          </code>
        </div>
      </div>
    </SevaModalFrame>
  );
};
