export type Composition =
  | 'hero'
  | 'bilateral'
  | 'reading-room'
  | 'offset-title'
  | 'video-center'
  | 'metric-lead'
  | 'about'
  | 'blog'
  | 'cta';

export type PanelBg = 'cream' | 'black' | 'navy';

export interface Stat        { value: string; label: string }
export interface Link        { label: string; href: string }
export interface BlogArticle { title: string; thumbnail: string; href: string }

export interface Chapter {
  id:          string;
  number:      string;   // '01'
  name:        string;   // used in spine + topbar
  composition: Composition;
  bg:          PanelBg;
  label?:      string;   // small mono label  e.g. '02 · RAG · 2026'
  title:       string;
  role:        string;
  tagline?:    string;
  tech?:       string;
  body?:       string;
  metric?:     string;   // for metric-lead
  stats?:      Stat[];
  links?:      Link[];
  demo?:       boolean;  // show demo zone
  video?:      string;  // path to video in public/ e.g. '/lumen-demo.webm'
  demoUrl?:    string;  // live demo link shown in VideoCenter
  github?:     string;  // GitHub repo link shown in VideoCenter
  experience?: { role: string; company: string; period: string; location: string };
  education?:  { degree: string; school: string; years: string }[];
  cover?:      string;
  articles?:   BlogArticle[];
}
