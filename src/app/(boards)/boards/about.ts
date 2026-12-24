// The words on the Intro board that are about Nidhi and not about a project.
//
// DRAFT by Claude, for Nidhi to rewrite in her own words. Every line is taken
// from NIDHI_MASTER.md (sections 2 and 3): nothing here is new. Past employers
// are named in one place only, the journey (`at`), as Nidhi asked on 2026-12-24.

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
// `at` is the employer and `where` the city and country, both as on the
// résumé; they show when a row is pointed at.
export const JOURNEY: { years: string; what: string; at?: string; where?: string; from: number; to?: number; now?: boolean; study?: boolean }[] = [
  { years: '2024 – now', what: 'Independent AI engineer', where: 'Duluth, Georgia, USA', from: 2024.75, now: true },
  { years: '2023 – 24', what: 'AI/ML engineer', at: 'Escarda Technologies', where: 'Berlin, Germany', from: 2023, to: 2024 },
  { years: '2020 – 22', what: 'Software engineer, computer vision', at: 'Harman International', where: 'Stuttgart, Germany', from: 2020, to: 2022 },
  { years: '2019 – 22', what: 'M.Sc. in InfoTech', at: 'University of Stuttgart', where: 'Stuttgart, Germany', from: 2019, to: 2022, study: true },
  { years: '2017 – 19', what: 'Application engineer, industrial robots', at: 'DMG Mori India Pvt. Ltd.', where: 'Bangalore, India', from: 2017, to: 2019 },
];
