/**
 * Dharma Setu — Sacred icon set.
 *
 * Hand-drawn line icons on a 24px grid (2px safe padding), 1.5px stroke,
 * round caps and joins, drawn in currentColor. Small accent fills use
 * currentColor at low opacity, so an icon always takes the colour of its text.
 *
 * Use these instead of emoji:
 *   <SacredIcon name="diya" />                      decorative (aria-hidden)
 *   <SacredIcon name="trishul" size={32} title="Shiva" />   announced to screen readers
 *
 * SACRED_ICON_PATHS holds the raw inner SVG markup so the set can also be
 * rendered outside React (contact sheets, emails, OG images).
 * This file is generated from the icon source; edit with care and keep the grid rules.
 */
import React, { useId } from 'react';

export const SACRED_ICON_PATHS = {
  trishul: "<path d=\"M12 7.2V21.5\"/><path d=\"M12 2.3l1.5 2.8L12 7.2l-1.5-2.1z\"/><path d=\"M12 11.3c-3.7 0-5.9-2.3-5.6-6.6\"/><path d=\"M5.2 6.1l1.2-1.9 1.3 1.8\"/><path d=\"M12 11.3c3.7 0 5.9-2.3 5.6-6.6\"/><path d=\"M16.3 6l1.3-1.8 1.2 1.9\"/><path d=\"M10.6 14.2h2.8M10.6 15.9h2.8\"/>",
  damaru: "<path d=\"M6.8 4.5L11 12l-4.2 7.5M17.2 4.5L13 12l4.2 7.5\"/><ellipse cx=\"12\" cy=\"4.5\" rx=\"5.2\" ry=\"1.5\" fill=\"currentColor\" fill-opacity=\".16\"/><ellipse cx=\"12\" cy=\"19.5\" rx=\"5.2\" ry=\"1.5\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M10.8 11.2h2.4M10.8 12.8h2.4\"/><path d=\"M13.2 12c2.4.4 3.9 1.5 5 3.2\"/><circle cx=\"19\" cy=\"16.3\" r=\"1.05\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M10.8 12c-2.4-.4-3.9-1.5-5-3.2\"/><circle cx=\"5\" cy=\"7.7\" r=\"1.05\" fill=\"currentColor\" stroke=\"none\"/>",
  "crescent-moon": "<path d=\"M2.8 8.8a9.2 9.2 0 0 0 18.4 0c-2.3 2.8-5.5 4.3-9.2 4.3s-6.9-1.5-9.2-4.3z\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"12\" cy=\"4.4\" r=\"1.4\" fill=\"currentColor\" stroke=\"none\"/>",
  shivling: "<path d=\"M8.8 14.6V9.4a3.2 3.2 0 0 1 6.4 0v5.2\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"12\" cy=\"10.4\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M3.4 14.6h12.4c1.8 0 3.4-.4 4.8-1.2-.7 2.3-2.4 3.6-4.6 3.6H4.5a1.1 1.1 0 0 1-1.1-1.1z\"/><path d=\"M7 17v3.8M17 17v3.8\"/><path d=\"M5.4 20.8h13.2\"/>",
  flute: "<g transform=\"rotate(-42 12 12)\"><rect x=\"1.4\" y=\"10.2\" width=\"21.2\" height=\"3.6\" rx=\"1.8\"/><circle cx=\"5.6\" cy=\"12\" r=\".66\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"7.3\" cy=\"12\" r=\".66\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"12\" r=\".66\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"10.7\" cy=\"12\" r=\".66\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12.4\" cy=\"12\" r=\".66\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"14.1\" cy=\"12\" r=\".66\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"17.8\" cy=\"12\" r=\".8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M3.8 10.2v3.6M20.2 10.2v3.6\"/></g>",
  "peacock-feather": "<path d=\"M12 2.4C14.53 5.64 16.6 6.84 16.6 9.6A4.6 4.6 0 0 1 7.4 9.6C7.4 6.84 9.47 5.64 12 2.4Z\"/><path d=\"M12 5.2C13.43 7.54 14.6 8.84 14.6 10.4A2.6 2.6 0 0 1 9.4 10.4C9.4 8.84 10.57 7.54 12 5.2Z\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"12\" cy=\"10.9\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M12 14.2v7.4\"/><path d=\"M12 16.6c-1.2-.2-2.3-.8-3-1.6M12 16.6c1.2-.2 2.3-.8 3-1.6M12 19.2c-1-.2-1.8-.6-2.4-1.3M12 19.2c1-.2 1.8-.6 2.4-1.3\"/>",
  "bow-arrow": "<path d=\"M8.6 2.6c4.2 2.5 6.6 5.8 6.6 9.4s-2.4 6.9-6.6 9.4\"/><path d=\"M8.6 2.6v18.8\"/><path d=\"M3.4 12h17.2\"/><path d=\"M18.2 9.6l2.4 2.4-2.4 2.4\"/><path d=\"M6.4 12L4.9 10.4M6.4 12l-1.5 1.6M4.6 12L3.1 10.4M4.6 12l-1.5 1.6\"/>",
  gada: "<g transform=\"rotate(40 12 12)\"><path d=\"M12 1.6v1.6\"/><ellipse cx=\"12\" cy=\"7.6\" rx=\"4.3\" ry=\"4.6\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 3v9.2M9.8 3.7c-.9 2.4-.9 5.4 0 7.8M14.2 3.7c.9 2.4.9 5.4 0 7.8\"/><path d=\"M10.2 13.2h3.6\"/><path d=\"M12 13.2v8\"/><circle cx=\"12\" cy=\"22\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/></g>",
  dhwaja: "<path d=\"M6 21.5V2.8\"/><circle cx=\"6\" cy=\"2.6\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M6 4.2c3.5-.6 6.3 1.4 12.6 1.6L13.6 9l5 3.2C12.4 12.4 9.5 10.6 6 11.2\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M4 21.5h4\"/>",
  "trident-lotus": "<path d=\"M12 6.2v5.8\"/><path d=\"M12 2.4l1.1 2.2L12 6.2l-1.1-1.6z\"/><path d=\"M12 8.8c-2.7 0-4.3-1.6-4.1-4.6M12 8.8c2.7 0 4.3-1.6 4.1-4.6\"/><path d=\"M6.9 5.3l1.1-1.6 1 1.6M15 5.3l1-1.6 1.1 1.6\"/><path d=\"M12 21c-1.9-1.5-2.8-3.3-2.8-5S10.3 12.9 12 11.9c1.7 1 2.8 2.4 2.8 4.1s-.9 3.5-2.8 5z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 21c-4.2 0-7.2-2-8.3-5.2 3.1 0 5.6 1.5 7.1 3.9M12 21c4.2 0 7.2-2 8.3-5.2-3.1 0-5.6 1.5-7.1 3.9\"/>",
  khadga: "<path d=\"M12 2.6c1.4 1.6 2.1 3.4 2.1 5.6v7.2H9.9V8.2c0-2.2.7-4 2.1-5.6z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 5.6v7.6\"/><path d=\"M7.6 15.4h8.8\"/><path d=\"M7.6 15.4c-.8 0-1.2-.7-.9-1.4M16.4 15.4c.8 0 1.2-.7.9-1.4\"/><path d=\"M12 15.4v3.8\"/><circle cx=\"12\" cy=\"20.4\" r=\"1.2\"/>",
  shakti: "<path d=\"M12 2Q14.53 5.9 19.07 4.93Q18.1 9.47 22 12Q18.1 14.53 19.07 19.07Q14.53 18.1 12 22Q9.47 18.1 4.93 19.07Q5.9 14.53 2 12Q5.9 9.47 4.93 4.93Q9.47 5.9 12 2Z\"/><circle cx=\"12\" cy=\"12\" r=\"6.2\"/><path d=\"M7 9.3h10L12 17.6z\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"12\" cy=\"11.9\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/>",
  ganesha: "<path d=\"M9.4 7l.2-1.8 1.2.6L12 3.2l1.2 2.6 1.2-.6.2 1.8\"/><path d=\"M8.4 9.4c0-1.6 1.6-2.6 3.6-2.6s3.6 1 3.6 2.6\"/><path d=\"M8.4 9.4C7 8 3 7.8 3 11.2c0 2.6 2 4.4 5.4 4.2\"/><path d=\"M15.6 9.4C17 8 21 7.8 21 11.2c0 2.6-2 4.4-5.4 4.2\"/><path d=\"M8.4 9.4c-.2 2.6.6 4.6 2 5.8M15.6 9.4c.2 2.6-.6 4.6-2 5.8\"/><path d=\"M10.4 15.2c0 2.8.9 5.2 3 5.8 1.5.4 2.8-.4 2.8-1.6 0-.9-.8-1.4-1.5-1\"/><path d=\"M13.6 15.2c0 1.2.2 2.2.6 2.8\"/><circle cx=\"10.4\" cy=\"11\" r=\".7\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"13.6\" cy=\"11\" r=\".7\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M10.1 16.4c-.4.8-1 1.3-1.8 1.5\"/>",
  modak: "<path d=\"M12 3.2c.4 1.8 2.3 3.3 4.2 5s3.2 3.5 3.2 6a7.4 7.4 0 0 1-14.8 0c0-2.5 1.3-4.3 3.2-6S11.6 5 12 3.2z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 3.6c-2 3-3.6 7.3-3.4 13.6M12 3.6c2 3 3.6 7.3 3.4 13.6M12 3.6v14.4\"/><path d=\"M3 21.6h18\"/>",
  shankha: "<path d=\"M12.4 2.4C10.6 4.3 8 7.8 7.4 11.7c-.6 3.9 1.1 7.3 3.9 9.8\"/><path d=\"M12.4 2.4c1.1 1.6 2.3 3.6 3 5.8\"/><path d=\"M15.4 8.2c3 1.4 4.3 4.4 3.3 7.4-1 2.9-3.8 4.9-7.4 5.9\"/><path d=\"M15.4 8.2c-2.1 2.4-2.9 6.2-2 10.2\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M10.9 4.9c.9.4 1.9.4 2.7 0M9.6 7.2c1.7.6 3.6.6 5.3-.1\"/>",
  "sudarshana-chakra": "<path d=\"M12 2L13.6 3.96L15.83 2.76L16.56 5.18L19.07 4.93L18.82 7.44L21.24 8.17L20.04 10.4L22 12L20.04 13.6L21.24 15.83L18.82 16.56L19.07 19.07L16.56 18.82L15.83 21.24L13.6 20.04L12 22L10.4 20.04L8.17 21.24L7.44 18.82L4.93 19.07L5.18 16.56L2.76 15.83L3.96 13.6L2 12L3.96 10.4L2.76 8.17L5.18 7.44L4.93 4.93L7.44 5.18L8.17 2.76L10.4 3.96Z\"/><circle cx=\"12\" cy=\"12\" r=\"6\"/><path d=\"M12 9.8Q12.8 7.47 15.86 7.4M13.56 10.44Q15.77 9.36 17.98 11.48M14.2 12Q16.53 12.8 16.6 15.86M13.56 13.56Q14.64 15.77 12.52 17.98M12 14.2Q11.2 16.53 8.14 16.6M10.44 13.56Q8.23 14.64 6.02 12.52M9.8 12Q7.47 11.2 7.4 8.14M10.44 10.44Q9.36 8.23 11.48 6.02\"/><circle cx=\"12\" cy=\"12\" r=\"2.2\" fill=\"currentColor\" fill-opacity=\".16\"/>",
  veena: "<g transform=\"translate(16.4 16.6) rotate(42)\"><circle cx=\"0\" cy=\"0\" r=\"4.2\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M-4.05 -1.1H-15M-4.05 1.1H-15v-2.2\"/><path d=\"M-6.4 -1.1v2.2M-8.6 -1.1v2.2M-10.8 -1.1v2.2M-13 -1.1v2.2\"/><path d=\"M-4.2 0H2.2M2.2 -1.4v2.8\"/><path d=\"M-12.2 1.1v1.4\"/><circle cx=\"-12.2\" cy=\"4.3\" r=\"1.8\"/><path d=\"M-15 -1.1c-1.3-.1-2.2-1-2-2.1.1-.8 1-1.2 1.7-.8.5.3.5 1 .1 1.3\"/></g>",
  kamal: "<path d=\"M12 3.6c2 2.2 3.1 4.8 3.1 7.4S14.1 16.2 12 18c-2.1-1.8-3.1-4.4-3.1-7S10 5.8 12 3.6z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M9.2 9.2C7 9.6 5.4 11 4.8 13.4c1 2.7 3.4 4.6 7.2 4.6M14.8 9.2c2.2.4 3.8 1.8 4.4 4.2-1 2.7-3.4 4.6-7.2 4.6\"/><path d=\"M4.8 13.4c-1.2.2-2 .8-2.3 1.7 1.7 2 5 2.9 9.5 2.9M19.2 13.4c1.2.2 2 .8 2.3 1.7-1.7 2-5 2.9-9.5 2.9\"/><path d=\"M7.5 20.8h9\"/>",
  "heart-lotus": "<path d=\"M12 20.6s-8.2-4.7-8.2-10.6A4.5 4.5 0 0 1 12 7.4a4.5 4.5 0 0 1 8.2 2.6c0 5.9-8.2 10.6-8.2 10.6z\"/><path d=\"M12 10.6c1 1 1.5 2.1 1.5 3.2s-.5 2.3-1.5 3.1c-1-.8-1.5-2-1.5-3.1s.5-2.2 1.5-3.2z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M10.3 12.8c-1 .2-1.7.8-2 1.7.6 1.3 2 2.2 3.7 2.4M13.7 12.8c1 .2 1.7.8 2 1.7-.6 1.3-2 2.2-3.7 2.4\"/>",
  kalash: "<g transform=\"translate(0 -.9)\"><path d=\"M9.6 12.2c0 .8-.4 1.3-1.2 2a5 5 0 1 0 7.2 0c-.8-.7-1.2-1.2-1.2-2\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M8.6 12.2h6.8\"/><path d=\"M7.6 16.6h8.8\"/><ellipse cx=\"12\" cy=\"7.8\" rx=\"2.2\" ry=\"2.9\"/><path d=\"M12 4.9V3.5\"/><path d=\"M9.9 10.6C8 9.4 5.8 9.4 4.2 10.4c1.3 1.5 3.4 1.9 5.7 1.6M14.1 10.6c1.9-1.2 4.1-1.2 5.7-.2-1.3 1.5-3.4 1.9-5.7 1.6\"/></g>",
  diya: "<path d=\"M12 3.2C13.54 5.95 14.8 7.62 14.8 9.3A2.8 2.8 0 0 1 9.2 9.3C9.2 7.62 10.46 5.95 12 3.2Z\"/><path d=\"M12 7C12.63 8.26 13.15 9.11 13.15 9.8A1.15 1.15 0 0 1 10.85 9.8C10.85 9.11 11.37 8.26 12 7Z\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><path d=\"M12 12.1v1\"/><path d=\"M3.8 13.1h16.4c0 3.6-3.7 6.3-8.2 6.3s-8.2-2.7-8.2-6.3z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M9.4 19.1L8.6 21h6.8l-.8-1.9\"/>",
  agni: "<path d=\"M12 2.6c3.3 3 5.6 6.3 5.6 10.2a5.6 5.6 0 0 1-11.2 0c0-2 .7-3.6 1.8-5 .3 1.4 1 2.4 2 3 0-3 .6-5.6 1.8-8.2z\"/><path d=\"M12 12C13.16 13.98 14.1 15.14 14.1 16.4A2.1 2.1 0 0 1 9.9 16.4C9.9 15.14 10.85 13.98 12 12Z\" fill=\"currentColor\" fill-opacity=\".16\"/>",
  om: "<path d=\"M4.4 7.1c1.1-1.3 2.5-1.8 3.8-1.6 1.6.3 2.6 1.6 2.4 3-.2 1.4-1.4 2.3-3.4 2.4\"/><path d=\"M7.2 10.9c2.8-.1 4.9 1.6 4.9 4.2 0 2.7-2.1 4.7-4.8 4.7-1.6 0-3-.7-3.9-1.9\"/><path d=\"M12.1 14.4c.6-2 2-3.3 3.6-3.3 2.1 0 3.6 1.9 3.6 4.4 0 3-1.7 5.1-3.9 5.9\"/><path d=\"M13.2 6.4c1 1.3 2.6 1.9 4.1 1.7 1.2-.2 2.2-.9 2.7-1.9\"/><circle cx=\"16.9\" cy=\"3.2\" r=\"1.05\" fill=\"currentColor\" stroke=\"none\"/>",
  swastik: "<path d=\"M12 4v16M4 12h16M12 4h7M20 12v7M12 20H5M4 12V5\"/><circle cx=\"8.2\" cy=\"8.2\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15.8\" cy=\"8.2\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"8.2\" cy=\"15.8\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15.8\" cy=\"15.8\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/>",
  bell: "<circle cx=\"12\" cy=\"3.2\" r=\"1\"/><path d=\"M12 4.2v2\"/><path d=\"M5.4 17.6h13.2\"/><path d=\"M7 17.6c.8-.9 1-2 1-3.5v-3.2a4 4 0 0 1 8 0v3.2c0 1.5.2 2.6 1 3.5\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M8 12.2h8\"/><path d=\"M12 17.6v1.4\"/><circle cx=\"12\" cy=\"20.2\" r=\"1.2\" fill=\"currentColor\" stroke=\"none\"/>",
  "temple-bell-arch": "<path d=\"M4 21.5V10a8 8 0 0 1 16 0v11.5\"/><path d=\"M2.5 21.5h19\"/><path d=\"M12 2v4.8\"/><path d=\"M9.3 14.2c.6-.6.8-1.3.8-2.2v-1.2a1.9 1.9 0 0 1 3.8 0V12c0 .9.2 1.6.8 2.2z\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"12\" cy=\"15.9\" r=\".85\" fill=\"currentColor\" stroke=\"none\"/>",
  havan: "<path d=\"M12 3.4C13.65 6.64 15 8.8 15 10.6A3 3 0 0 1 9 10.6C9 8.8 10.35 6.64 12 3.4Z\"/><path d=\"M12 8.4C12.77 9.84 13.4 10.76 13.4 11.6A1.4 1.4 0 0 1 10.6 11.6C10.6 10.76 11.23 9.84 12 8.4Z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M6.8 8C7.57 9.89 8.2 11.36 8.2 12.2A1.4 1.4 0 0 1 5.4 12.2C5.4 11.36 6.03 9.89 6.8 8Z\"/><path d=\"M17.2 8C17.97 9.89 18.6 11.36 18.6 12.2A1.4 1.4 0 0 1 15.8 12.2C15.8 11.36 16.43 9.89 17.2 8Z\"/><path d=\"M3 14.8h18\"/><path d=\"M4.6 14.8l.9 2.6h13l.9-2.6\"/><path d=\"M6.8 17.4l.9 2.9h8.6l.9-2.9\"/>",
  mala: "<circle cx=\"7.89\" cy=\"13.7\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"6.46\" cy=\"12\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"5.7\" cy=\"9.91\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"5.7\" cy=\"7.69\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"6.46\" cy=\"5.6\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"7.89\" cy=\"3.9\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9.81\" cy=\"2.79\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"2.4\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"14.19\" cy=\"2.79\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"16.11\" cy=\"3.9\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"17.54\" cy=\"5.6\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"18.3\" cy=\"7.69\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"18.3\" cy=\"9.91\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"17.54\" cy=\"12\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"16.11\" cy=\"13.7\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"16.4\" r=\"1.5\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 17.9v1\"/><path d=\"M12 18.9l-1.5 2.6h3z\"/>",
  rudraksha: "<circle cx=\"12\" cy=\"12\" r=\"7.2\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 4.8c-1.6 2-2.4 4.4-2.4 7.2s.8 5.2 2.4 7.2M12 4.8c1.6 2 2.4 4.4 2.4 7.2s-.8 5.2-2.4 7.2\"/><path d=\"M7.4 6.5C6.3 8 5.8 9.9 5.8 12s.5 4 1.6 5.5M16.6 6.5c1.1 1.5 1.6 3.4 1.6 5.5s-.5 4-1.6 5.5\"/><path d=\"M12 2v2.8M12 19.2V22\"/>",
  tilak: "<path d=\"M6.8 4.2c0 5.8 1.8 11.2 5.2 13.8 3.4-2.6 5.2-8 5.2-13.8a1.3 1.3 0 0 0-2.6 0c0 4.8-1 8.2-2.6 10.2-1.6-2-2.6-5.4-2.6-10.2a1.3 1.3 0 0 0-2.6 0z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 5.2c.5 0 .9.4.9 1v5.4c0 .5-.4.9-.9.9s-.9-.4-.9-.9V6.2c0-.6.4-1 .9-1z\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M2.8 20.4c2-1.4 4.4-1.8 6.6-1.4M21.2 20.4c-2-1.4-4.4-1.8-6.6-1.4\"/>",
  tulsi: "<path d=\"M12 13V4.2\"/><path d=\"M12 11.2c-1.9 0-3.2-1-3.7-2.6 1.9-.2 3.2.6 3.7 2.2M12 9.4c1.9 0 3.2-1 3.7-2.6-1.9-.2-3.2.6-3.7 2.2M12 7c-1.4-.1-2.4-.9-2.7-2.1 1.4-.1 2.4.5 2.7 1.7\"/><circle cx=\"12\" cy=\"3.4\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M5.8 13h12.4\"/><path d=\"M7 13v8.5h10V13\"/><path d=\"M10.5 21.5v-2.7a1.5 1.5 0 0 1 3 0v2.7\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M5.5 21.5h13\"/>",
  banyan: "<path d=\"M5.6 13.6a3.6 3.6 0 0 1-.4-7.1 4.8 4.8 0 0 1 9-2.1 4 4 0 0 1 4.9 3.8 3.1 3.1 0 0 1-.7 5.4z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 13.6v7.9\"/><path d=\"M12 16.4c-1.5-.6-2.6-1.6-3.2-2.8M12 15.4c1.4-.5 2.5-1.3 3.2-1.8\"/><path d=\"M7.6 13.6v4.6M16.4 13.6v4.6\"/><path d=\"M5 21.5h14\"/>",
  gopuram: "<path d=\"M5.4 21.5L8 7h8l2.6 14.5\"/><path d=\"M6.4 16h11.2M7.3 11.2h9.4\"/><path d=\"M8 7c0-1.8 1.8-3 4-3s4 1.2 4 3\"/><path d=\"M12 4V2\"/><path d=\"M10.2 21.5v-2.7a1.8 1.8 0 0 1 3.6 0v2.7\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M3.6 21.5h16.8\"/>",
  temple: "<path d=\"M12 2.2v3\"/><path d=\"M12 2.4l4 1.2-4 1.3\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M9.7 6.3c.4-.8 1.2-1.2 2.3-1.2s1.9.4 2.3 1.2\"/><path d=\"M6.8 14.2c.4-3.6 1.3-6.4 2.9-7.9h4.6c1.6 1.5 2.5 4.3 2.9 7.9\"/><path d=\"M9.2 10.2h5.6\"/><path d=\"M4.6 14.2h14.8\"/><path d=\"M5.8 14.2v7.3M18.2 14.2v7.3\"/><path d=\"M10.2 21.5v-3.2a1.8 1.8 0 0 1 3.6 0v3.2\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M3.6 21.5h16.8\"/>",
  "palm-leaf-manuscript": "<path d=\"M2.9 13A2.5 2.5 0 0 0 5.3 16.2H18.7A2.5 2.5 0 0 0 21.1 13\"/><path d=\"M3.52 12.06A2.5 2.5 0 0 0 5.9 13.8H18.1A2.5 2.5 0 0 0 20.48 12.06\"/><rect x=\"2.4\" y=\"6.4\" width=\"19.2\" height=\"5\" rx=\"2.5\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"5.4\" cy=\"8.9\" r=\".8\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"18.6\" cy=\"8.9\" r=\".8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M8.4 8.9h7.2\"/><path d=\"M4 16.2c-.5 1.4-.3 2.8.6 3.8\"/><circle cx=\"5.2\" cy=\"20.5\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/>",
  scroll: "<rect x=\"3.6\" y=\"3\" width=\"16.8\" height=\"3.2\" rx=\"1.6\"/><rect x=\"3.6\" y=\"17.8\" width=\"16.8\" height=\"3.2\" rx=\"1.6\"/><path d=\"M5.6 6.2v11.6M18.4 6.2v11.6\"/><path d=\"M8.6 9.6h6.8M8.6 12h6.8M8.6 14.4h4.4\"/>",
  "book-open-ornate": "<path d=\"M12 7.4C10 6 7.3 5.3 4 5.3v9.4c3.3 0 6 .7 8 2.1 2-1.4 4.7-2.1 8-2.1V5.3c-3.3 0-6 .7-8 2.1z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 7.4v9.4\"/><path d=\"M8 16.6l8 5.2M16 16.6l-8 5.2\"/><path d=\"M12 2.2c.6.5.9 1.1.9 1.7s-.3 1.1-.9 1.5c-.6-.4-.9-.9-.9-1.5s.3-1.2.9-1.7z\" fill=\"currentColor\" stroke=\"none\"/>",
  guru: "<circle cx=\"10.6\" cy=\"6\" r=\"2\"/><circle cx=\"10.6\" cy=\"2.9\" r=\".95\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M8.4 16v-5.2c0-1.1 1-1.9 2.2-1.9s2.2.8 2.2 1.9V16\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M8.6 9.9l-3.6 4.6\"/><circle cx=\"4.5\" cy=\"15\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M12.6 10.2l3.6 3.4 1-4.2\"/><rect x=\"16.2\" y=\"5.6\" width=\"2\" height=\"3.6\" rx=\"1\"/><path d=\"M3.6 17.6C7.5 15.2 15.3 15.2 19.2 17.6C15.3 20 7.5 20 3.6 17.6Z\"/><path d=\"M3 21h18\"/>",
  meditation: "<circle cx=\"12\" cy=\"4.8\" r=\"2.1\"/><path d=\"M9.6 16V10.6c0-1.1 1.1-1.9 2.4-1.9s2.4.8 2.4 1.9V16\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M9.8 9.9L5.6 14.8M14.2 9.9l4.2 4.9\"/><path d=\"M3.2 17.8C7.6 15.2 16.4 15.2 20.8 17.8C16.4 20.4 7.6 20.4 3.2 17.8Z\"/><circle cx=\"5\" cy=\"15.2\" r=\"1.15\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"19\" cy=\"15.2\" r=\"1.15\" fill=\"currentColor\" stroke=\"none\"/>",
  pranayama: "<path d=\"M3 8.2h9.6a2.6 2.6 0 1 0-2.6-2.6\"/><path d=\"M3 12.2h13.8a3 3 0 1 1-3 3\"/><path d=\"M3 16.2h5.6\"/><circle cx=\"20\" cy=\"7.8\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"21\" cy=\"11.4\" r=\".6\" fill=\"currentColor\" stroke=\"none\"/>",
  mudra: "<path d=\"M11.3 12.3V4.3a1.2 1.2 0 0 1 2.4 0v7.7\"/><path d=\"M13.7 12V5.8a1.2 1.2 0 0 1 2.4 0v6.6\"/><path d=\"M16.1 12.4V8.3a1.1 1.1 0 0 1 2.2 0v6.2c0 3-1.3 5-3.3 6.2v1.3\"/><path d=\"M11.3 11.8c-1.1-1.7-2.7-2.6-4.2-2.3-1.2.3-1.9 1.4-1.6 2.5\"/><path d=\"M6.6 16.9c-.9-1.6-1.3-3.3-1.1-4.9\"/><path d=\"M6.6 16.9c.8 1.6 2 2.7 3.4 3.6v1.5\"/><circle cx=\"7.9\" cy=\"12.8\" r=\"1.15\" fill=\"currentColor\" fill-opacity=\".16\"/>",
  river: "<path d=\"M2.5 8.5c1.6 0 2.4-1.4 4-1.4s2.4 1.4 4 1.4 2.4-1.4 4-1.4 2.4 1.4 4 1.4 2.4-1.4 3-1.4\"/><path d=\"M2.5 13c1.6 0 2.4-1.4 4-1.4s2.4 1.4 4 1.4 2.4-1.4 4-1.4 2.4 1.4 4 1.4 2.4-1.4 3-1.4\"/><path d=\"M2.5 17.5c1.6 0 2.4-1.4 4-1.4s2.4 1.4 4 1.4 2.4-1.4 4-1.4 2.4 1.4 4 1.4 2.4-1.4 3-1.4\"/>",
  mountain: "<path d=\"M2.4 20.4L12 4l9.6 16.4z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M8.6 9.5l1.8 1.5 1.6-1.9 1.6 1.9 1.8-1.5\"/><path d=\"M6.2 20.4l3.4-5M17.8 20.4l-3.4-5\"/>",
  "moon-sleep": "<path d=\"M18.8 14.6A7.6 7.6 0 1 1 9.8 5.2a6 6 0 0 0 9 9.4z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M16.4 2.6c.3 1.3.7 1.7 2 2-1.3.3-1.7.7-2 2-.3-1.3-.7-1.7-2-2 1.3-.3 1.7-.7 2-2z\"/><circle cx=\"20.6\" cy=\"9\" r=\".8\" fill=\"currentColor\" stroke=\"none\"/>",
  sun: "<circle cx=\"12\" cy=\"12\" r=\"4\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M10.75 6.13L12 2.4L13.25 6.13M15.27 6.97L18.79 5.21L17.03 8.73M17.87 10.75L21.6 12L17.87 13.25M17.03 15.27L18.79 18.79L15.27 17.03M13.25 17.87L12 21.6L10.75 17.87M8.73 17.03L5.21 18.79L6.97 15.27M6.13 13.25L2.4 12L6.13 10.75M6.97 8.73L5.21 5.21L8.73 6.97\"/>",
  sunrise: "<path d=\"M2.5 17.6h19\"/><path d=\"M6.8 17.6a5.2 5.2 0 0 1 10.4 0\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 9.6V6.6M6.6 12.2l-2-2M17.4 12.2l2-2M4.6 15.2h-2M21.4 15.2h-2\"/><path d=\"M7 20.8h10\"/>",
  shani: "<circle cx=\"12\" cy=\"12\" r=\"4.6\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M21.27 8.25L21.32 8.4L21.34 8.57L21.33 8.74L21.3 8.91L21.25 9.1L21.17 9.3L21.06 9.5L20.93 9.71L20.77 9.93L20.59 10.15L20.39 10.37L20.16 10.6L19.91 10.84L19.64 11.08L19.35 11.32L19.04 11.56L18.71 11.8L18.36 12.05L17.99 12.29L17.61 12.54L17.21 12.78L16.8 13.02L16.37 13.25L15.93 13.49L15.49 13.72L15.03 13.94L14.56 14.16L14.09 14.37L13.61 14.58L13.12 14.78L12.64 14.97L12.15 15.16L11.66 15.33L11.17 15.5L10.69 15.66L10.2 15.8L9.73 15.94L9.26 16.06L8.79 16.18L8.34 16.28L7.89 16.37L7.46 16.45L7.04 16.52L6.63 16.57L6.24 16.62L5.86 16.65L5.5 16.66L5.16 16.67L4.84 16.66L4.53 16.63L4.25 16.6L3.99 16.55L3.75 16.49L3.53 16.42L3.33 16.34L3.16 16.24L3.02 16.14L2.9 16.02L2.8 15.89L2.73 15.75L2.68 15.6L2.66 15.43L2.67 15.26L2.7 15.09L2.75 14.9L2.83 14.7L2.94 14.5L3.07 14.29L3.23 14.07L3.41 13.85L3.61 13.63L3.84 13.4L4.09 13.16L4.36 12.92L4.65 12.68L4.96 12.44L5.29 12.2L5.64 11.95L6.01 11.71M16.11 7.63L16.54 7.55L16.96 7.48L17.37 7.43L17.76 7.38L18.14 7.35L18.5 7.34L18.84 7.33L19.16 7.34L19.47 7.37L19.75 7.4L20.01 7.45L20.25 7.51L20.47 7.58L20.67 7.66L20.84 7.76L20.98 7.86L21.1 7.98L21.2 8.11L21.27 8.25\"/><circle cx=\"20\" cy=\"4\" r=\".8\" fill=\"currentColor\" stroke=\"none\"/>",
  navagraha: "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2.2\"/><path d=\"M9 3v18M15 3v18M3 9h18M3 15h18\"/><circle cx=\"12\" cy=\"12\" r=\"1.7\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"6\" cy=\"6\" r=\".95\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"6\" r=\".95\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"18\" cy=\"6\" r=\".95\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"6\" cy=\"12\" r=\".95\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"18\" cy=\"12\" r=\".95\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"6\" cy=\"18\" r=\".95\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"18\" r=\".95\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"18\" cy=\"18\" r=\".95\" fill=\"currentColor\" stroke=\"none\"/>",
  "full-moon": "<circle cx=\"12\" cy=\"12\" r=\"6.8\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"12\" cy=\"2.6\" r=\".75\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"18.65\" cy=\"5.35\" r=\".75\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"21.4\" cy=\"12\" r=\".75\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"18.65\" cy=\"18.65\" r=\".75\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"21.4\" r=\".75\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"5.35\" cy=\"18.65\" r=\".75\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"2.6\" cy=\"12\" r=\".75\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"5.35\" cy=\"5.35\" r=\".75\" fill=\"currentColor\" stroke=\"none\"/>",
  "new-moon": "<circle cx=\"12\" cy=\"12\" r=\"6.8\" fill=\"currentColor\" fill-opacity=\".4\"/><circle cx=\"12\" cy=\"2.6\" r=\".75\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><circle cx=\"18.65\" cy=\"5.35\" r=\".75\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><circle cx=\"21.4\" cy=\"12\" r=\".75\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><circle cx=\"18.65\" cy=\"18.65\" r=\".75\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><circle cx=\"12\" cy=\"21.4\" r=\".75\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><circle cx=\"5.35\" cy=\"18.65\" r=\".75\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><circle cx=\"2.6\" cy=\"12\" r=\".75\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><circle cx=\"5.35\" cy=\"5.35\" r=\".75\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/>",
  mandala: "<path d=\"M10.52 7.64Q9.98 3.23 12 2Q14.02 3.23 13.48 7.64M14.03 7.87Q16.77 4.37 19.07 4.93Q19.63 7.23 16.13 9.97M16.36 10.52Q20.77 9.98 22 12Q20.77 14.02 16.36 13.48M16.13 14.03Q19.63 16.77 19.07 19.07Q16.77 19.63 14.03 16.13M13.48 16.36Q14.02 20.77 12 22Q9.98 20.77 10.52 16.36M9.97 16.13Q7.23 19.63 4.93 19.07Q4.37 16.77 7.87 14.03M7.64 13.48Q3.23 14.02 2 12Q3.23 9.98 7.64 10.52M7.87 9.97Q4.37 7.23 4.93 4.93Q7.23 4.37 9.97 7.87\"/><circle cx=\"12\" cy=\"12\" r=\"4.4\"/><circle cx=\"12\" cy=\"12\" r=\"2\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"12\" cy=\"12\" r=\".8\" fill=\"currentColor\" stroke=\"none\"/>",
  yantra: "<circle cx=\"12\" cy=\"12\" r=\"9.6\"/><path d=\"M12 4.4l6.6 11.4H5.4z\"/><path d=\"M12 19.6L5.4 8.2h13.2z\"/><path d=\"M12 15.4l-2.9-5h5.8z\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"12\" cy=\"12\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/>",
  focus: "<circle cx=\"12\" cy=\"12\" r=\"9.2\"/><circle cx=\"12\" cy=\"12\" r=\"5.4\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"12\" cy=\"12\" r=\"1.8\" fill=\"currentColor\" stroke=\"none\"/>",
  shanti: "<path d=\"M12 6.4c1.2 1.2 1.8 2.6 1.8 4s-.6 2.8-1.8 3.8c-1.2-1-1.8-2.4-1.8-3.8s.6-2.8 1.8-4z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M10.1 9.4c-1.5.2-2.6 1-3.1 2.3.9 1.6 2.7 2.5 5 2.5M13.9 9.4c1.5.2 2.6 1 3.1 2.3-.9 1.6-2.7 2.5-5 2.5\"/><path d=\"M5 15.4c1.6 1.3 4.1 2 7 2s5.4-.7 7-2\"/><path d=\"M2.6 18.4c2.3 1.6 5.6 2.5 9.4 2.5s7.1-.9 9.4-2.5\"/>",
  sangha: "<circle cx=\"12\" cy=\"5.8\" r=\"2\"/><path d=\"M8.9 14.2c0-3 1.4-5 3.1-5s3.1 2 3.1 5\"/><path d=\"M6.6 16.6C9.3 14.8 14.7 14.8 17.4 16.6C14.7 18.4 9.3 18.4 6.6 16.6Z\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"4.9\" cy=\"9.8\" r=\"1.6\"/><path d=\"M2.4 17.4c0-2.8 1.1-4.6 2.5-4.6s2.5 1.8 2.5 3.6\"/><circle cx=\"19.1\" cy=\"9.8\" r=\"1.6\"/><path d=\"M21.6 17.4c0-2.8-1.1-4.6-2.5-4.6s-2.5 1.8-2.5 3.6\"/><path d=\"M2.4 20.6h19.2\"/>",
  "compass-mandala": "<circle cx=\"12\" cy=\"12\" r=\"9.8\"/><path d=\"M12 3.8L13.56 10.44L20.2 12L13.56 13.56L12 20.2L10.44 13.56L3.8 12L10.44 10.44Z\"/><path d=\"M12 3.8L14.2 12H9.8z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M15.82 8.18L16.95 7.05M15.82 15.82L16.95 16.95M8.18 15.82L7.05 16.95M8.18 8.18L7.05 7.05\"/><circle cx=\"12\" cy=\"12\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/>",
  sprout: "<path d=\"M12 20.6V10.4\"/><path d=\"M12 14.4c-3.9 0-6.6-2.3-7.2-6.2 3.9-.2 6.6 1.9 7.2 6.2z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 11.4c.2-4.1 2.7-6.8 7.2-7.4.2 4.4-2.6 7.2-7.2 7.4z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M5.6 20.6h12.8\"/>",
  "leaf-eco": "<path d=\"M12 2.2c1.6 3 8 5.4 8 10.2 0 3-2.3 5-4.8 5-1.5 0-2.6-.6-3.2-1.6-.6 1-1.7 1.6-3.2 1.6-2.5 0-4.8-2-4.8-5 0-4.8 6.4-7.2 8-10.2z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 5.2v16.6\"/><path d=\"M12 9.6L9 8M12 9.6L15 8M12 13l-3.6-1.8M12 13l3.6-1.8\"/>",
  dhanya: "<path d=\"M12 21.6V8\"/><path d=\"M12 5.6c-.9-.9-1.2-1.9-1-3 1 .3 1.6 1 1.9 1.9M12 5.6c.9-.9 1.2-1.9 1-3-1 .3-1.6 1-1.9 1.9\"/><path d=\"M12 9c-1.9 0-3.3-1-3.8-2.6 1.9-.2 3.3.8 3.8 2.6zM12 9c1.9 0 3.3-1 3.8-2.6-1.9-.2-3.3.8-3.8 2.6z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 12.6c-1.9 0-3.3-1-3.8-2.6 1.9-.2 3.3.8 3.8 2.6zM12 12.6c1.9 0 3.3-1 3.8-2.6-1.9-.2-3.3.8-3.8 2.6z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 16.2c-1.9 0-3.3-1-3.8-2.6 1.9-.2 3.3.8 3.8 2.6zM12 16.2c1.9 0 3.3-1 3.8-2.6-1.9-.2-3.3.8-3.8 2.6z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 18.6c-2 .6-3.4 1.8-4 3M12 18.6c2 .6 3.4 1.8 4 3\"/>",
  pushpa: "<path d=\"M10.8 9.92Q7.4 4.03 12 2.4Q16.6 4.03 13.2 9.92M13.61 10.22Q18.16 5.16 21.13 9.03Q21 13.91 14.35 12.5M14.19 12.98Q20.4 15.74 17.64 19.77Q12.96 21.15 12.25 14.39M11.75 14.39Q11.04 21.15 6.36 19.77Q3.6 15.74 9.81 12.98M9.65 12.5Q3 13.91 2.87 9.03Q5.84 5.16 10.39 10.22\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"12\" cy=\"12\" r=\"2.2\"/><circle cx=\"12\" cy=\"12\" r=\".7\" fill=\"currentColor\" stroke=\"none\"/>",
  cow: "<path d=\"M8.2 7.6h7.6l-1 7.3M8.2 7.6l1 7.3\"/><ellipse cx=\"12\" cy=\"17.2\" rx=\"3.7\" ry=\"2.7\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"10.6\" cy=\"17.5\" r=\".6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"13.4\" cy=\"17.5\" r=\".6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9.9\" cy=\"10.6\" r=\".7\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"14.1\" cy=\"10.6\" r=\".7\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M12 8.9v1.8\"/><path d=\"M8.2 7.6C6.7 6.9 6 5.3 6.4 3.4M15.8 7.6c1.5-.7 2.2-2.3 1.8-4.2\"/><path d=\"M8.3 9.1c-1.6-.7-3.6-.6-5.3.5 1.2 1.4 3.3 1.8 5.6 1.2M15.7 9.1c1.6-.7 3.6-.6 5.3.5-1.2 1.4-3.3 1.8-5.6 1.2\"/>",
  pranam: "<path d=\"M12 3.2c-.9 0-1.5.6-1.7 1.5L8.6 12 5.2 16.6l3 3.6 3.8-3.4 3.8 3.4 3-3.6L15.4 12l-1.7-7.3c-.2-.9-.8-1.5-1.7-1.5z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 3.2v13.6\"/><path d=\"M8.2 20.2l-1.4 1.6M15.8 20.2l1.4 1.6\"/>",
  pandit: "<circle cx=\"12\" cy=\"7.4\" r=\"3.4\"/><path d=\"M12.9 4.1c.5-.8 1.3-1.2 2.1-1\"/><path d=\"M12 5.8v1.6\"/><path d=\"M5 21.4c0-4.2 3.1-7.2 7-7.2s7 3 7 7.2\"/><path d=\"M8.6 15.1c1.9 2.5 4.2 4.7 6.7 6.3\"/>",
  "donation-hands": "<path d=\"M2.6 14.4h2.8l3.4-1.3c.8-.3 1.7.1 2 .9.3.8-.1 1.6-.9 1.9L8.2 17h5.4l5.4-3.1c.8-.4 1.7-.2 2.1.6.4.7.2 1.6-.5 2L14.8 20c-.8.5-1.7.8-2.6.8H2.6\"/><path d=\"M14 2.8c1.2 1.2 1.8 2.6 1.8 4s-.6 2.6-1.8 3.6c-1.2-1-1.8-2.2-1.8-3.6s.6-2.8 1.8-4z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12.1 6c-1.4.2-2.5 1-3 2.2.9 1.4 2.7 2.2 4.9 2.2M15.9 6c1.4.2 2.5 1 3 2.2-.9 1.4-2.7 2.2-4.9 2.2\"/>",
  sankalpa: "<path d=\"M2.6 14.4h2.8l3.4-1.3c.8-.3 1.7.1 2 .9.3.8-.1 1.6-.9 1.9L8.2 17h5.4l5.4-3.1c.8-.4 1.7-.2 2.1.6.4.7.2 1.6-.5 2L14.8 20c-.8.5-1.7.8-2.6.8H2.6\"/><path d=\"M14.6 2.6C15.87 5.03 16.9 6.62 16.9 8A2.3 2.3 0 0 1 12.3 8C12.3 6.62 13.34 5.03 14.6 2.6Z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12.4 12.2c.6.3 1.4.5 2.2.5s1.6-.2 2.2-.5\"/>",
  prasad: "<circle cx=\"9.4\" cy=\"10.8\" r=\"2.1\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"14.6\" cy=\"10.8\" r=\"2.1\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"12\" cy=\"7.4\" r=\"2.1\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M3.6 13h16.8c0 3.7-3.8 6.5-8.4 6.5S3.6 16.7 3.6 13z\"/><path d=\"M9.4 19.2L8.6 21h6.8l-.8-1.8\"/>",
  "cart-thali": "<ellipse cx=\"12\" cy=\"15.6\" rx=\"9.2\" ry=\"3.4\"/><path d=\"M12 6.6C12.83 8.27 13.5 9.4 13.5 10.3A1.5 1.5 0 0 1 10.5 10.3C10.5 9.4 11.18 8.27 12 6.6Z\"/><path d=\"M9.9 13.2h4.2c0 1-.9 1.7-2.1 1.7s-2.1-.7-2.1-1.7z\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"6.8\" cy=\"14.8\" r=\"1.2\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"17.2\" cy=\"14.8\" r=\"1.2\" fill=\"currentColor\" fill-opacity=\".16\"/>",
  "gift-box": "<rect x=\"4.2\" y=\"10.6\" width=\"15.6\" height=\"10.6\" rx=\"1.4\" fill=\"currentColor\" fill-opacity=\".16\"/><rect x=\"3\" y=\"7.4\" width=\"18\" height=\"3.2\" rx=\"1\"/><path d=\"M12 7.4v13.8\"/><path d=\"M12 7.4c-1.4-2.6-4.4-3.6-5.1-1.9-.5 1.4 2.4 2.2 5.1 1.9zM12 7.4c1.4-2.6 4.4-3.6 5.1-1.9.5 1.4-2.4 2.2-5.1 1.9z\"/>",
  "calendar-panchang": "<rect x=\"3.4\" y=\"4.8\" width=\"17.2\" height=\"16\" rx=\"2.2\"/><path d=\"M8 2.8v4M16 2.8v4M3.4 9.6h17.2\"/><circle cx=\"12\" cy=\"15.2\" r=\"3.2\"/><path d=\"M12 12a3.2 3.2 0 0 1 0 6.4z\" fill=\"currentColor\" fill-opacity=\".45\" stroke=\"none\"/>",
  "hourglass-muhurat": "<path d=\"M5.6 2.8h12.8M5.6 21.2h12.8\"/><path d=\"M7.4 2.8c0 4 4.6 5.6 4.6 9.2s-4.6 5.2-4.6 9.2M16.6 2.8c0 4-4.6 5.6-4.6 9.2s4.6 5.2 4.6 9.2\"/><path d=\"M8.6 20.2c.7-1.8 1.9-2.7 3.4-2.7s2.7.9 3.4 2.7z\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".35\"/><path d=\"M9.8 6.8h4.4\"/><path d=\"M12 13.4v2.2\"/>",
  sparkle: "<path d=\"M12 2.6c.8 4.6 2.2 6 6.6 6.8-4.4.8-5.8 2.2-6.6 6.8-.8-4.6-2.2-6-6.6-6.8 4.4-.8 5.8-2.2 6.6-6.8z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M18.4 15.4c.3 1.6.8 2.1 2.4 2.4-1.6.3-2.1.8-2.4 2.4-.3-1.6-.8-2.1-2.4-2.4 1.6-.3 2.1-.8 2.4-2.4z\"/><circle cx=\"5.4\" cy=\"18.4\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/>",
  nada: "<circle cx=\"7\" cy=\"12\" r=\"1.8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M10.4 8.4a5 5 0 0 1 0 7.2M13.4 5.6a9 9 0 0 1 0 12.8M16.6 3a12.6 12.6 0 0 1 0 18\"/>",
  // Samaveda: a seated udgatr marking svaras with the raised hand, the chant rising and falling over three notes.
  "sama-gana": "<circle cx=\"7.6\" cy=\"7\" r=\"2\"/><path d=\"M5.4 16.6v-5.2c0-1.1 1-1.9 2.2-1.9s2.2.8 2.2 1.9v5.2\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M5.6 10.9l-2.8 4.4\"/><circle cx=\"2.6\" cy=\"15.9\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M9.6 11.2l3.4 2.6\"/><rect x=\"13.2\" y=\"9.6\" width=\"2\" height=\"3.8\" rx=\"1\"/><path d=\"M2.6 18.8C6 16.6 10.8 16.6 14.2 18.8C10.8 21 6 21 2.6 18.8Z\"/><path d=\"M10.6 6C11.53 5.13 11.27 2.93 13.4 3.4C15.53 3.87 14.57 7.2 17 7.4C19.43 7.6 19.47 5.13 20.7 4\"/><circle cx=\"13.4\" cy=\"3.4\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"17\" cy=\"7.4\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"20.7\" cy=\"4\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/>",
  vajra: "<circle cx=\"12\" cy=\"12\" r=\"1.8\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M9.8 9.4h4.4M9.8 14.6h4.4\"/><path d=\"M12 9.4V2.6M12 14.6v6.8\"/><path d=\"M12 2.6C8.9 3.9 7.8 6.3 8.6 8.6c.2.4.5.7.9.8M12 2.6c3.1 1.3 4.2 3.7 3.4 6-.2.4-.5.7-.9.8M12 21.4c-3.1-1.3-4.2-3.7-3.4-6 .2-.4.5-.7.9-.8M12 21.4c3.1-1.3 4.2-3.7 3.4-6-.2-.4-.5-.7-.9-.8\"/>",
  kharal: "<path d=\"M3.8 11.6h16.4c0 4.2-3.7 7.4-8.2 7.4s-8.2-3.2-8.2-7.4z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M8.2 18.2l-.8 2.8h9.2l-.8-2.8\"/><path d=\"M13.2 11.2l5-6.8\"/><circle cx=\"18.9\" cy=\"3.6\" r=\"1.2\"/>",
  tula: "<path d=\"M12 3.6v17\"/><circle cx=\"12\" cy=\"3\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M4.4 6.6c2.4.8 5 1.2 7.6 1.2s5.2-.4 7.6-1.2\"/><path d=\"M4.4 6.6L2 12.6M4.4 6.6l2.4 6M19.6 6.6l-2.4 6M19.6 6.6l2.4 6\"/><path d=\"M2 12.6h4.8c0 1.4-1.1 2.4-2.4 2.4S2 14 2 12.6zM17.2 12.6H22c0 1.4-1.1 2.4-2.4 2.4s-2.4-1-2.4-2.4z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M8.4 20.6h7.2\"/>",
  mukuta: "<path d=\"M4 18.6h16\"/><path d=\"M4.6 18.6L3.4 8.4l4.4 4L12 4l4.2 8.4 4.4-4-1.2 10.2\" fill=\"currentColor\" fill-opacity=\".16\"/><circle cx=\"12\" cy=\"2.9\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"3.2\" cy=\"7.4\" r=\".8\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"20.8\" cy=\"7.4\" r=\".8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M4.4 21.2h15.2\"/><circle cx=\"12\" cy=\"14.6\" r=\"1.2\"/>",
  griha: "<path d=\"M2.8 11.2L12 3.8l9.2 7.4\"/><path d=\"M5 9.6v10.8h14V9.6\"/><path d=\"M10 20.4v-3.8a2 2 0 0 1 4 0v3.8\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M7.8 11.4h8.4\"/><circle cx=\"9.4\" cy=\"12.9\" r=\".7\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"13.1\" r=\".7\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"14.6\" cy=\"12.9\" r=\".7\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M3.6 20.4h16.8\"/>",
  kalpavriksha: "<path d=\"M5.6 13.6a3.6 3.6 0 0 1-.4-7.1 4.8 4.8 0 0 1 9-2.1 4 4 0 0 1 4.9 3.8 3.1 3.1 0 0 1-.7 5.4z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 13.6v7.9\"/><path d=\"M12 16.4c-1.5-.6-2.6-1.6-3.2-2.8M12 15.4c1.4-.5 2.5-1.3 3.2-1.8\"/><path d=\"M7.6 13.6v4.6M16.4 13.6v4.6\"/><path d=\"M5 21.5h14\"/>",
  peepal: "<path d=\"M12 2.2c1.6 3 8 5.4 8 10.2 0 3-2.3 5-4.8 5-1.5 0-2.6-.6-3.2-1.6-.6 1-1.7 1.6-3.2 1.6-2.5 0-4.8-2-4.8-5 0-4.8 6.4-7.2 8-10.2z\" fill=\"currentColor\" fill-opacity=\".16\"/><path d=\"M12 5.2v16.6\"/><path d=\"M12 9.6L9 8M12 9.6L15 8M12 13l-3.6-1.8M12 13l3.6-1.8\"/>",
} as const;

export type SacredIconName = keyof typeof SACRED_ICON_PATHS;

/** Alternate names that render the same drawing. */
export const SACRED_ICON_ALIASES: Partial<Record<SacredIconName, SacredIconName>> = {"kalpavriksha":"banyan","peepal":"leaf-eco"};

/** Every canonical icon name (aliases excluded), grouped for galleries and pickers. */
export const SACRED_ICON_GROUPS: Record<string, SacredIconName[]> = {
  "Deities & sacred symbols": [
    "om",
    "swastik",
    "trishul",
    "damaru",
    "crescent-moon",
    "shivling",
    "flute",
    "peacock-feather",
    "bow-arrow",
    "gada",
    "dhwaja",
    "trident-lotus",
    "khadga",
    "shakti",
    "ganesha",
    "modak",
    "shankha",
    "sudarshana-chakra",
    "veena",
    "kamal",
    "vajra",
    "mukuta"
  ],
  "Worship & ritual": [
    "diya",
    "agni",
    "havan",
    "kalash",
    "bell",
    "temple-bell-arch",
    "mala",
    "rudraksha",
    "tilak",
    "pushpa",
    "prasad",
    "pranam",
    "sankalpa",
    "tulsi",
    "pandit"
  ],
  "Practice & wellbeing": [
    "meditation",
    "guru",
    "pranayama",
    "mudra",
    "focus",
    "shanti",
    "heart-lotus",
    "moon-sleep",
    "sunrise",
    "nada",
    "sparkle",
    "sangha"
  ],
  "Scripture & learning": [
    "palm-leaf-manuscript",
    "scroll",
    "book-open-ornate",
    "tula",
    "sama-gana"
  ],
  "Cosmos & time": [
    "sun",
    "shani",
    "navagraha",
    "full-moon",
    "new-moon",
    "mandala",
    "yantra",
    "compass-mandala",
    "calendar-panchang",
    "hourglass-muhurat"
  ],
  "Nature & places": [
    "river",
    "mountain",
    "banyan",
    "leaf-eco",
    "sprout",
    "dhanya",
    "cow",
    "gopuram",
    "temple",
    "griha"
  ],
  "Seva & Dharma Mart": [
    "donation-hands",
    "cart-thali",
    "gift-box",
    "kharal"
  ]
};

export const SACRED_ICON_NAMES = Object.keys(SACRED_ICON_PATHS) as SacredIconName[];

export interface SacredIconProps extends Omit<React.SVGProps<SVGSVGElement>, 'name' | 'title' | 'ref'> {
  name: SacredIconName;
  /** Pixel size (number) or any CSS length. Default 24. */
  size?: number | string;
  className?: string;
  /** Accessible label. Without it the icon is decorative and hidden from screen readers. */
  title?: string;
}

export const SacredIcon: React.FC<SacredIconProps> = React.memo(({ name, size = 24, className, title, ...rest }) => {
  const titleId = useId();
  const markup = SACRED_ICON_PATHS[name];
  if (!markup) return null;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      className={className}
      {...(title ? { role: 'img', 'aria-labelledby': titleId } : { 'aria-hidden': true })}
      {...rest}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <g dangerouslySetInnerHTML={{ __html: markup }} />
    </svg>
  );
});
SacredIcon.displayName = 'SacredIcon';

export default SacredIcon;
