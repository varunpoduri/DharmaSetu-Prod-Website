/**
 * Feature switches for things that are built but held back for a later release.
 * The code stays in place; flip a switch to true to bring the feature back.
 *
 * - aiGuru:     "Ask AI Guru" / Deva-GPT entry points (floating button, hero button,
 *               bottom-bar item, temple card and temple page buttons, menu items).
 * - vrDarshan:  VR / 360° darshan entry points (Home live-darshan VR card, temple
 *               card "virtual darshan" button, VR modal triggers).
 *
 * Tracked on the Launch Control dashboard as "Nice to have (later release)".
 */
export const FEATURES = {
  aiGuru: false,
  vrDarshan: false,
} as const;
