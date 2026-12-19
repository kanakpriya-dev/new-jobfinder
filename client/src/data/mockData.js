// Author: Kanak

export const CATEGORIES = [
  { id: 'tech', label: 'IT & Software Development', icon: 'code-2', count: '1,420 jobs', bg: 'bg-blue-50 text-blue-600 border-blue-100' },
  { id: 'finance', label: 'Financial Services & Banking', icon: 'landmark', count: '890 jobs', bg: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
  { id: 'design', label: 'UI/UX & Product Design', icon: 'palette', count: '650 jobs', bg: 'bg-sky-50 text-sky-600 border-sky-100' },
  { id: 'marketing', label: 'Digital Marketing & Sales', icon: 'trending-up', count: '510 jobs', bg: 'bg-blue-50 text-blue-500 border-blue-100' },
  { id: 'product', label: 'Product Management', icon: 'layers', count: '380 jobs', bg: 'bg-purple-50 text-purple-600 border-purple-100' },
];

export const TOP_COMPANIES = [
  { id: 1, name: 'TechFlow Solutions', logoBg: 'bg-blue-600', logoText: 'TF', jobs: '18 Openings', location: 'San Francisco, CA', rating: '4.9' },
  { id: 2, name: 'Horizon Capital', logoBg: 'bg-emerald-600', logoText: 'HC', jobs: '12 Openings', location: 'New York, NY', rating: '4.8' },
  { id: 3, name: 'VitaLife Tech', logoBg: 'bg-teal-600', logoText: 'VT', jobs: '24 Openings', location: 'Austin, TX', rating: '4.7' },
  { id: 4, name: 'Aura Cloud Infrastructure', logoBg: 'bg-indigo-600', logoText: 'AC', jobs: '9 Openings', location: 'Remote', rating: '4.9' },
];

export const INITIAL_JOBS = [
  {
    _id: 'job_101',
    id: 'job_101',
    title: 'Senior Frontend Developer (React)',
    company: 'TechFlow Solutions',
    location: 'San Francisco, CA (Remote)',
    category: 'tech',
    type: 'Full-time',
    workplace: 'Remote',
    salary: '$120k - $150k',
    skill: 'React / Next.js',
    badge: 'HOT',
    description: 'We are seeking an experienced Senior Frontend Developer to lead front-end architecture and user experience improvements across our core SaaS web applications.',
    requirements: ['4+ years experience with React.js & TypeScript', 'State management (Redux/Zustand)', 'Clean CSS & TailwindCSS mastery'],
    createdAt: new Date().toISOString()
  },
  {
    _id: 'job_102',
    id: 'job_102',
    title: 'Backend Node.js Engineer',
    company: 'Aura Cloud Infrastructure',
    location: 'Austin, TX (Hybrid)',
    category: 'tech',
    type: 'Full-time',
    workplace: 'Hybrid',
    salary: '$110k - $145k',
    skill: 'Node.js / Express',
    badge: 'NEW',
    description: 'Looking for a skilled Node.js engineer to design resilient microservices, optimized MongoDB queries, and high-throughput RESTful APIs.',
    requirements: ['3+ years Node.js API development', 'Proficiency in MongoDB & Mongoose', 'Experience with Docker & AWS'],
    createdAt: new Date().toISOString()
  },
  {
    _id: 'job_103',
    id: 'job_103',
    title: 'UI/UX Product Designer',
    company: 'VitaLife Tech',
    location: 'New York, NY',
    category: 'design',
    type: 'Full-time',
    workplace: 'On-site',
    salary: '$95k - $130k',
    skill: 'Figma / UI Design',
    badge: 'FEATURED',
    description: 'Join our product team to craft intuitive customer experiences, wireframes, and polished design systems for healthtech products.',
    requirements: ['Portfolio showcasing web and mobile apps', 'Expertise in Figma & prototyping', 'User research and usability testing experience'],
    createdAt: new Date().toISOString()
  },
  {
    _id: 'job_104',
    id: 'job_104',
    title: 'Financial Risk Analyst',
    company: 'Horizon Capital',
    location: 'Chicago, IL',
    category: 'finance',
    type: 'Full-time',
    workplace: 'On-site',
    salary: '$100k - $135k',
    skill: 'Financial Modeling',
    badge: 'NEW',
    description: 'Perform quantitative risk assessment, financial data modeling, and reporting for enterprise investment portfolios.',
    requirements: ['Degree in Finance/Economics/Math', 'Strong SQL and Excel modeling skills', 'CFA or FRM certification is a plus'],
    createdAt: new Date().toISOString()
  },
  {
    _id: 'job_105',
    id: 'job_105',
    title: 'Digital Marketing Specialist',
    company: 'GrowthScale Media',
    location: 'Remote',
    category: 'marketing',
    type: 'Contract',
    workplace: 'Remote',
    salary: '$70k - $90k',
    skill: 'SEO & PPC',
    badge: 'URGENT',
    description: 'Drive acquisition campaigns across Google Ads, Meta Ads, and organic search channels to scale lead generation.',
    requirements: ['Hands-on performance marketing background', 'Google Analytics 4 & Tag Manager expertise', 'A/B testing and copywriting skills'],
    createdAt: new Date().toISOString()
  }
];
