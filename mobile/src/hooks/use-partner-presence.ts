import { createContext, useContext } from 'react';

// Pairing belongs to onboarding. Replace this preview with the linked account's
// presence when available. A saved partner name says nothing about activity.
export const PartnerPresenceContext = createContext<{
  online: boolean | null;
  setPreviewOnline: (online: boolean) => void;
}>({ online: null, setPreviewOnline: () => {} });

export function usePartnerPresence() {
  return useContext(PartnerPresenceContext);
}
