// The words on the Intro board that are about Nidhi and not about a project.
//
// DRAFT by Claude, for Nidhi to rewrite in her own words. Every line is taken
// from NIDHI_MASTER.md (sections 2 and 3): nothing here is new. Past employers
// are not named: roles and years only.

export const ABOUT: string[] = [
  'I started on factory floors, setting up industrial robots. From there I moved to computer vision and embedded software, and then to AI. Since late 2024 I have worked independently, building AI agents and automations for clients.',
  'I like work where the result can be checked: an answer that shows its source, a draft that a person approves before it goes out.',
  'I speak English, Hindi and Kannada, and some German. Away from the keyboard I draw, take photographs and write.',
];

// Expertise: what a client comes looking for, and the words they would
// search for. Only skills graded A or B in NIDHI_MASTER.md section 3.
export const SKILLS: { group: string; items: string[] }[] = [
  { group: 'Agents', items: ['RAG', 'LangGraph', 'LLM evaluation'] },
  { group: 'Automation', items: ['n8n', 'Supabase', 'web scraping'] },
  { group: 'Web apps', items: ['FastAPI', 'PostgreSQL', 'Next.js', 'React'] },
  { group: 'Vision', items: ['YOLOv8', 'OpenCV', 'PyTorch', 'ROS 2'] },
];

// Newest first. `now` is the present role, the only row in dark ink.
// `from` and `to` place a row on the scale drawn on the Intro board: whole
// calendar years, both included, because the months are not written down
// anywhere. A row without `to` runs to today. The present role starts at
// 2024.75: "since late 2024", as ABOUT says. `study` is drawn under the scale.
export const JOURNEY: { years: string; what: string; from: number; to?: number; now?: boolean; study?: boolean }[] = [
  { years: '2024 – now', what: 'Independent AI engineer', from: 2024.75, now: true },
  { years: '2023 – 24', what: 'AI/ML engineer', from: 2023, to: 2024 },
  { years: '2020 – 22', what: 'Software engineer, computer vision', from: 2020, to: 2022 },
  { years: '2019 – 22', what: 'M.Sc. IT, University of Stuttgart', from: 2019, to: 2022, study: true },
  { years: '2017 – 19', what: 'Application engineer, industrial robots', from: 2017, to: 2019 },
];
