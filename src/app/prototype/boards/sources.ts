// Every claim on the boards points at one of these. A quote is copied word for
// word from the place named in `from`; a mark is the part that backs the claim.

export type Quote = (string | { mark: string })[];

export interface Source {
  from: string;   // where the quote can be found
  quote?: Quote;  // missing means we do not have the wording, and the page says so
  link?: { label: string; href: string };
}

const RESEARCH = 'Research agent, code comment in critic.py';
export const secondModel: Source = {
  from: RESEARCH,
  quote: ['The critic therefore ', { mark: 'runs on a different model' }],
};
export const quoteExists: Source = {
  from: RESEARCH,
  quote: ['A "grounded" verdict ', { mark: 'needs a quote that really occurs in the source text' }],
};
export const researchRun: Source = {
  from: 'Research agent, report of a recorded live run',
  quote: [{ mark: '11 claims checked: 7 grounded, 4 partial' }, ', 0 unsupported'],
};

const CHECKIN = 'Check-in agent, comment in its schedule file';
export const onSchedule: Source = {
  from: CHECKIN,
  quote: [{ mark: 'Every 15 min' }, ', UTC'],
};
export const noDuplicates: Source = {
  from: CHECKIN,
  quote: ['a delayed or occasionally-dropped tick ', { mark: 'doesn\'t cause a missed or duplicate email' }],
};
export const selfHeals: Source = {
  from: 'Check-in agent, code comment in llm_client.py',
  quote: ['Free models on OpenRouter get added/retired regularly. ', { mark: 'This module self-heals' }],
};

export const lumenLive = { label: 'Open Lumen', href: 'https://lumen-frontend-topaz.vercel.app/' };

const AUTODOC = 'AutoDoc README, Features';
export const autodocCapture: Source = {
  from: AUTODOC,
  quote: [{ mark: 'Records DOM events + screenshots' }, ' on clicks, navigation, and DOM changes'],
};
export const autodocRedaction: Source = {
  from: AUTODOC,
  quote: ['OCR + ', { mark: 'PII detection with blur rectangles' }],
};
export const autodocExport: Source = {
  from: AUTODOC,
  quote: [{ mark: 'PDF and HTML export' }, ' capabilities'],
};

const PMAPPER = 'Projection Mapper README';
export const mapperWarp: Source = {
  from: PMAPPER,
  quote: ['lay out picture and video surfaces on a wall from your laptop, ', { mark: 'warp them onto the real geometry' }, ', and send a clean fullscreen output to a projector'],
};
export const mapperMesh: Source = {
  from: PMAPPER,
  quote: ['raise the mesh cols/rows (', { mark: 'up to 16×16' }, ') and drag the inner points; the bends stay smooth'],
};
export const mapperMask: Source = {
  from: PMAPPER,
  quote: [{ mark: 'Light hitting a switch, frame or window?' }, ' Select the surface, press M, click around the object, Enter'],
};

// ─── Lumen's recorded answer ─────────────────────────────────────────────────
// Transcribed from public/lumen-demo.webm. The recording shows which passages
// were cited but not their text, so each one still needs its `quote`, copied
// from Report.pdf or a fresh Lumen run. Do not fill these from memory.
export const reportPassages: Record<number, Source> = {
  2: { from: 'Report.pdf, passage 2' },
  3: { from: 'Report.pdf, passage 3' },
  4: { from: 'Report.pdf, passage 4' },
  5: { from: 'Report.pdf, passage 5' },
};

export interface AnswerPart { lead?: string; text: (string | number)[] } // a number is a citation

export const lumenAnswer: AnswerPart[] = [
  { text: ['The thesis, titled “Facial Emotion Recognition behind Facial Masks” by Nidhi Joshi, investigates how to recognize human emotions when a person is wearing a face mask', 2, '.'] },
  { lead: 'The problem', text: ['The COVID-19 pandemic made the widespread use of face masks necessary, which created new challenges for Facial Emotion Recognition (FER) because masks hide parts of the face', 2, 3, '. This leads to “information loss” that makes it harder for computer systems to identify emotions', 5, '.'] },
  { lead: 'The approach', text: ['To solve this, the author used a specific type of AI model called an Attention-based Convolutional Neural Network (ACNN)', 2, 3, '. Since there aren’t many existing datasets of people wearing masks, the author created “artificially synthesised masked datasets” by taking existing emotion datasets (specifically AffectNet, RAF-DB, and CK+) and adding masks to them', 3, 4, '.'] },
  { lead: 'The hypothesis', text: ['The author proposed that some emotions are easier to recognize through a mask than others', 3, '. Specifically, the study hypothesized that Neutral, Happy, Angry, and Surprise are better perceived than Sad, Fear, and Disgust', 3, 4, '.'] },
  { lead: 'The findings', text: ['The results of the training and testing confirmed that this hypothesis was correct', 4, 5, '. However, the author noted that the accuracy of the results could still be improved and suggested that creating more datasets collected in controlled laboratory settings could help solve the problem of information loss caused by masks', 5, '.'] },
];
