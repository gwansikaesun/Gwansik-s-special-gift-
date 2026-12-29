import { personalConfig } from './personal';

/* EDITABLE: Those Little Steps — atmosphere, quiet lines and the little
   handwritten notes hidden on objects in the scene. No dates or invented
   events; keep the wording natural and personal. */

export type StepAtmosphere = 'afternoon' | 'sunset' | 'evening';
export type StepObjectId = 'tree' | 'window' | 'noticeboard' | 'stairs' | 'beside';

export interface StepObjectNote {
  id: StepObjectId;
  label: string;
  note: string;
}

export const STEP_ATMOSPHERES: { id: StepAtmosphere; label: string; icon: string }[] = [
  { id: 'afternoon', label: 'Afternoon', icon: '🌤️' },
  { id: 'sunset', label: 'Sunset', icon: '🌇' },
  { id: 'evening', label: 'Evening', icon: '🌙' },
];

export const STEP_OBJECT_NOTES: StepObjectNote[] = personalConfig.steps.objects ?? [
  { id: 'tree', label: 'The tree', note: 'Thinna maram, konjam veyil. Unna paakumbodhu naan epdi irundhen theriyuma?' },
  { id: 'window', label: 'The classroom window', note: 'Class la irundhu unna paatha, class verum boring ah illa.' },
  { id: 'noticeboard', label: 'The noticeboard', note: 'Notice board la enna irukunu enakku theriyadhu, aana unna paakuravai antha side than.' },
  { id: 'stairs', label: 'The stairs', note: 'Steps mela oru afternoon. Summa ukandhirundhom, athuve pothum.' },
  { id: 'beside', label: 'The space beside Gwan-sik', note: 'Indha pakkam eppovume unakaga than. Eppo vanthaalum occupy pannalam. 🤍' },
];

export const STEP_QUIET_LINES: string[] = personalConfig.steps.quietLines ?? [
  'Inga oru countdown illa. Oru score illa. Summa iru. 🤍',
  'Kavidhai ya villai, just naan un kooda oru second ukkanthirukiren.',
];
