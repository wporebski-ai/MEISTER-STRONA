export type WorkshopLampId = 'mode' | 'project' | 'gps' | 'reminders' | 'saved';

export interface PercentageRect {
  left: string;
  top: string;
  width: string;
  height: string;
}

export interface WorkshopLampSlotGeometry {
  id: WorkshopLampId;
  clipInset: string;
  iconRect: PercentageRect;
  hitRect: PercentageRect;
  glowRgb: string;
}

/** Exact pixel-calibrated coordinates measured on the 2048x2048 (1:1) workshop control panel. */
export const WORKSHOP_HUD_SLOTS: Record<WorkshopLampId, WorkshopLampSlotGeometry> = {
  mode: {
    id: 'mode',
    clipInset: 'inset(7.8% 88.2% 86.0% 5.5% round 0.8%)',
    iconRect: { left: '5.5%', top: '7.8%', width: '6.3%', height: '6.2%' },
    hitRect: { left: '5.2%', top: '7.5%', width: '24.4%', height: '6.4%' },
    glowRgb: '56, 189, 248',
  },
  project: {
    id: 'project',
    clipInset: 'inset(14.7% 88.2% 79.1% 5.5% round 0.8%)',
    iconRect: { left: '5.5%', top: '14.7%', width: '6.3%', height: '6.2%' },
    hitRect: { left: '5.2%', top: '14.4%', width: '24.4%', height: '6.4%' },
    glowRgb: '34, 211, 238',
  },
  gps: {
    id: 'gps',
    clipInset: 'inset(21.6% 88.1% 72.3% 5.5% round 0.8%)',
    iconRect: { left: '5.5%', top: '21.6%', width: '6.3%', height: '6.1%' },
    hitRect: { left: '5.2%', top: '21.4%', width: '24.4%', height: '6.3%' },
    glowRgb: '74, 222, 128',
  },
  reminders: {
    id: 'reminders',
    clipInset: 'inset(28.3% 88.2% 65.5% 5.5% round 0.8%)',
    iconRect: { left: '5.5%', top: '28.3%', width: '6.3%', height: '6.2%' },
    hitRect: { left: '5.2%', top: '28.1%', width: '12.1%', height: '6.3%' },
    glowRgb: '251, 191, 36',
  },
  saved: {
    id: 'saved',
    clipInset: 'inset(28.3% 75.8% 65.4% 17.9% round 0.8%)',
    iconRect: { left: '17.9%', top: '28.3%', width: '6.3%', height: '6.3%' },
    hitRect: { left: '17.6%', top: '28.1%', width: '12.0%', height: '6.3%' },
    glowRgb: '74, 222, 128',
  },
};

export const WORKSHOP_PANEL_FRAME_CLIP = 'inset(4.4% 67.2% 62.9% 2.2% round 0.8%)';

/** Auxiliary slot directly below the left iron panel (SOP overlay when active, else DZIŚ). */
export const WORKSHOP_DAILY_PLAN_PLAQUE_RECT: PercentageRect = {
  left: '4.8%',
  top: '38.2%',
  width: '25.2%',
  height: '5.8%',
};

/** Second auxiliary slot shown below SOP plaque when both SOP and DZIŚ are active. */
export const WORKSHOP_SECOND_AUX_PLAQUE_RECT: PercentageRect = {
  left: '4.8%',
  top: '44.8%',
  width: '25.2%',
  height: '5.8%',
};

export const WORKSHOP_GEAR_RECT: PercentageRect = {
  left: '75.5%',
  top: '5.1%',
  width: '20.1%',
  height: '20.2%',
};

export const WORKSHOP_TIMER_BAR_IMAGE_URL = '/assets/meister/tlo-zegar.webp';
export const WORKSHOP_TIMER_BAR_ASPECT = '1251 / 247';

export const WORKSHOP_TIMER_SLOTS = {
  iconRect: { left: '4.9%', top: '26.5%', width: '9.6%', height: '48.5%' },
  timeRect: { left: '16.4%', top: '29.0%', width: '21.7%', height: '42.6%' },
  nameRect: { left: '40.4%', top: '29.0%', width: '32.6%', height: '42.6%' },
  pauseRect: { left: '74.3%', top: '26.3%', width: '10.1%', height: '47.4%' },
  stopRect: { left: '85.7%', top: '26.3%', width: '9.6%', height: '47.4%' },
} as const;
