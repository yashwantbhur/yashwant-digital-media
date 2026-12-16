// One place for business details and service content.

export const site = {
  name: 'Yashwant Digital Media',
  short: 'YDM',
  tagline: 'Digital growth, built for business.',
  phone: '+918239187927',
  phoneDisplay: '+91 82391 87927',
  whatsapp: '918239187927',
  email: 'yashwantbhura444555@gmail.com',
  instagram: 'https://www.instagram.com/yashwantdigitalmedia/',
  facebook: 'https://www.facebook.com/profile.php?id=61589556998464',
};

export const waLink = (text = 'Hi Yashwant Digital Media, I want to discuss a project.') =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export type Service = {
  slug: string;
  title: string;
  blurb: string;
  tags: string[];
  icon: string; // key into the Icon component
};

export const services: Service[] = [
  {
    slug: 'website-app-development',
    title: 'Websites & Apps',
    blurb: 'Fast business websites, landing pages, e-commerce stores and web apps, built with modern AI-assisted workflows.',
    tags: ['Business sites', 'Landing pages', 'Dashboards'],
    icon: 'code',
  },
  {
    slug: 'meta-ads',
    title: 'Meta Ads',
    blurb: 'Facebook & Instagram campaigns with CAPI tracking, creative testing and lead or sales objectives.',
    tags: ['Advantage+', 'Retargeting', 'WhatsApp leads'],
    icon: 'target',
  },
  {
    slug: 'google-ads',
    title: 'Google Ads & Analytics',
    blurb: 'Search, Performance Max and YouTube ads, with GA4 and GTM set up so every rupee is measured.',
    tags: ['Search', 'PMax', 'GA4 / GTM'],
    icon: 'chart',
  },
  {
    slug: 'seo',
    title: 'SEO & AI Search',
    blurb: 'Technical, local and content SEO, plus optimisation for AI answers (GEO) so customers find you first.',
    tags: ['Local SEO', 'Core Web Vitals', 'GEO'],
    icon: 'search',
  },
  {
    slug: 'social-media-marketing',
    title: 'Social Media',
    blurb: 'Content planning, reels, carousels and community management across Instagram, Facebook and YouTube.',
    tags: ['Reels', 'Content calendar', 'Growth'],
    icon: 'spark',
  },
  {
    slug: 'ecommerce-marketing',
    title: 'E-commerce Growth',
    blurb: 'Shopify and WooCommerce setup, product page CRO, Google Shopping and automated cart recovery.',
    tags: ['Shopify', 'CRO', 'Retention'],
    icon: 'bag',
  },
  {
    slug: 'linkedin-marketing',
    title: 'LinkedIn B2B',
    blurb: 'Founder branding, thought leadership and B2B lead generation with Sales Navigator and LinkedIn Ads.',
    tags: ['Founder brand', 'B2B leads'],
    icon: 'users',
  },
  {
    slug: 'ai-automation',
    title: 'AI & Automation',
    blurb: 'AI content pipelines, chat assistants and workflow automations that save hours every week.',
    tags: ['AI workflows', 'Chatbots', 'Content AI'],
    icon: 'bolt',
  },
];

export const process = [
  { step: '01', title: 'Audit', text: 'We study your business, competitors and current numbers to find the real bottleneck.' },
  { step: '02', title: 'Strategy', text: 'Channel mix, messaging and clear KPI targets, agreed before anything is spent.' },
  { step: '03', title: 'Build & Launch', text: 'Website, creatives, tracking and campaigns go live, set up properly from day one.' },
  { step: '04', title: 'Optimise & Scale', text: 'Weekly testing and plain-language reports. Double down on what works.' },
];

export const principles = [
  { title: 'One growth partner', text: 'Marketing, technology and AI under one roof. No juggling five freelancers.' },
  { title: 'You own everything', text: 'Ad accounts, pixel data, creatives and code stay in your name.' },
  { title: 'No fake promises', text: 'No guaranteed-overnight claims. Growth comes from data-backed iteration.' },
  { title: 'Talk to the doer', text: 'You speak directly with the people running your project.' },
];

export const faqs = [
  {
    q: 'What services do you provide?',
    a: 'Websites and apps, Meta Ads, Google Ads, SEO, social media, e-commerce growth, LinkedIn B2B marketing and AI automation, all from one team.',
  },
  {
    q: 'How much does it cost?',
    a: 'It depends on scope. Project budgets start from ₹15,000. Share your goal and we will send a clear quote.',
  },
  {
    q: 'Can you manage Shopify stores?',
    a: 'Yes. From store setup and product page CRO to Google Shopping, catalog ads and automated WhatsApp/email cart recovery.',
  },
  {
    q: 'Do you run Meta and Google Ads?',
    a: 'Yes. Complete ad setup, audience research, Meta Pixel & CAPI tracking, Google Search, Performance Max, WhatsApp lead ads and continuous A/B testing.',
  },
  {
    q: 'Will I own my website and ad accounts?',
    a: 'Yes. Everything is built and run in your accounts. You keep full ownership of code, data and creatives.',
  },
  {
    q: 'How do we get started?',
    a: 'Fill the form below or message us on WhatsApp. We get back to you with a clear plan and next steps.',
  },
];

export const budgets = ['₹15,000 - ₹35,000', '₹35,000 - ₹75,000', '₹75,000 - ₹1,50,000', '₹1,50,000+', 'Not sure yet'];

// ---------------------------------------------------------------------------
// Service detail pages: long-form content comes from service-details.json
// (extracted from the old site); a few pages get an extra visual strip here.
// ---------------------------------------------------------------------------
export const serviceExtras: Record<string, { title: string; text: string; steps: { label: string; text: string }[] }> = {
  'meta-ads': {
    title: 'The Meta performance funnel',
    text: 'How we turn attention into tracked revenue.',
    steps: [
      { label: 'Reach', text: 'Targeted demographic & interest pools' },
      { label: 'Impressions', text: 'High-frequency creative exposure' },
      { label: 'Clicks', text: 'Thumb-stopping hooks' },
      { label: 'Leads', text: 'Instant forms & WhatsApp chats' },
      { label: 'Conversions', text: 'Purchases & booked appointments' },
      { label: 'Revenue', text: 'ROAS-focused scaling' },
    ],
  },
  'google-ads': {
    title: 'The metrics we optimise continuously',
    text: 'Measured across every campaign stage.',
    steps: [
      { label: 'CTR', text: 'Click-through rate: ad relevance & hooks' },
      { label: 'CPC', text: 'Cost per click: Quality Score' },
      { label: 'CPL', text: 'Cost per qualified lead' },
      { label: 'CPA', text: 'Cost per acquisition' },
      { label: 'ROAS', text: 'Return on ad spend' },
      { label: 'Impr. share', text: 'Top & absolute-top presence' },
    ],
  },
};

// About page
export const pillars = [
  { title: 'Marketing', text: 'Meta Ads, Google Ads, SEO and LinkedIn campaigns built for measurable ROI.', icon: 'target' },
  { title: 'Technology', text: 'Modern web apps, fast landing pages and Shopify stores on clean code.', icon: 'code' },
  { title: 'AI workflows', text: 'Prompt engineering, LLM integrations and automations that speed up execution.', icon: 'bolt' },
  { title: 'Creative', text: 'Reel scripts, scroll-stopping visual hooks and persuasive copy.', icon: 'spark' },
  { title: 'Analytics', text: 'GA4 attribution, server-side CAPI tracking and clear reporting.', icon: 'chart' },
];

export const operatingPrinciples = [
  { title: 'Clear business alignment', text: 'Marketing is not a vanity exercise. Every campaign and build starts from your unit economics, acquisition targets and margins.' },
  { title: 'No over-promised shortcuts', text: 'We make no unrealistic claims or instant guarantees. Real authority and compounding returns come from testing and iteration.' },
  { title: 'Direct communication', text: 'You speak directly with the strategists and builders on your project. No account managers playing telephone with your brand.' },
  { title: 'Modern tech stack', text: 'Server-side tracking, AI acceleration and current tooling, so your business keeps an edge in its market.' },
];

// Work page: concept blueprints until real case studies are ready.
// Deliberately no "results" numbers: these are not real client projects.
export type Concept = { slug: string; name: string; category: string; filter: string; tags: string[]; summary: string; challenge: string; approach: string };
export const concepts: Concept[] = [
  {
    slug: 'zenith-fashion', name: 'Zenith Luxury Apparel', category: 'E-commerce & Ads', filter: 'ecommerce',
    tags: ['Shopify', 'Meta Ads', 'WhatsApp CRO'],
    summary: 'Shopify store speed-up paired with Meta Advantage+ shopping funnels and automated cart recovery.',
    challenge: 'High cost per purchase and abandoned checkouts on an unoptimised Shopify store.',
    approach: 'Store speed overhaul, simplified one-page checkout, Advantage+ Shopping campaigns and automated WhatsApp cart recovery.',
  },
  {
    slug: 'apex-fintech', name: 'Apex Financial Advisors', category: 'LinkedIn & B2B', filter: 'ads',
    tags: ['LinkedIn Ads', 'Lead gen', 'Founder brand'],
    summary: 'Founder branding framework and a high-ticket B2B consultation lead funnel.',
    challenge: 'Low organic reach and reliance on cold calling, with high acquisition friction.',
    approach: 'Founder profile rebrand, weekly thought-leadership pillars, Sales Navigator outreach and targeted lead-generation ads.',
  },
  {
    slug: 'lumina-dentistry', name: 'Lumina Laser Clinic', category: 'SEO & Google Ads', filter: 'seo',
    tags: ['Local SEO', 'Google Ads', 'Schema'],
    summary: 'Google Business Profile optimisation, local landing pages and call-focused search ads.',
    challenge: 'Invisible in the local Google 3-pack and spending on generic, non-converting keywords.',
    approach: 'Business Profile optimisation, localised landing pages, exact-match negative keyword lists and call-only ad extensions.',
  },
  {
    slug: 'nexus-ai-saas', name: 'Nexus Intelligence App', category: 'AI & Web App', filter: 'ai',
    tags: ['Web app', 'AI workflows', 'Automation'],
    summary: 'A web application built with AI-assisted tooling and an automated content pipeline.',
    challenge: 'Slow product iteration and manual content marketing workflows.',
    approach: 'Responsive web app built with AI-assisted workflows, an automated content pipeline and automated social distribution.',
  },
  {
    slug: 'solis-energy', name: 'Solis Renewable Tech', category: 'Branding & Meta Ads', filter: 'ads',
    tags: ['Video ads', 'Brand identity', 'CAPI'],
    summary: 'Tech-forward branding, short-form video creatives and local commercial solar lead generation.',
    challenge: 'Weak brand recall in a competitive clean-tech space and fast ad-creative fatigue.',
    approach: 'Visual brand guidelines, video ad creatives with dynamic hooks and localised lead forms.',
  },
  {
    slug: 'urban-nest', name: 'Urban Nest Living', category: 'Web & Technical SEO', filter: 'web',
    tags: ['Responsive web', 'Core Web Vitals', 'CRO'],
    summary: 'A fast business website with strong Core Web Vitals and structured topic clusters.',
    challenge: 'A slow legacy WordPress site failing Core Web Vitals on mobile.',
    approach: 'Re-engineered responsive website, modern schema markup and a content topic-cluster hierarchy.',
  },
];

export const workFilters = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Websites' },
  { id: 'ecommerce', label: 'E-commerce' },
  { id: 'ads', label: 'Ads' },
  { id: 'seo', label: 'SEO' },
  { id: 'ai', label: 'AI' },
];
