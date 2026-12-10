import React from 'react';
import { SevaModalFrame, SummaryList } from './SevaModalFrame';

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

/**
 * Sankalpa record: the details that were sent to the temple for a seva.
 * It states only what Dharma Setu holds; it makes no claim of verification.
 */
export const ProofOfSankalpaModal: React.FC<ProofOfSankalpaModalProps> = ({ onClose, bookingDetails }) => {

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
