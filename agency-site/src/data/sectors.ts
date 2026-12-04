/**
 * Sector landing pages. Each becomes /sectors/[slug].
 * Keep intros genuinely different per sector; search engines and readers both punish templated pages.
 */
export type Sector = {
  slug: string; name: string; blurb: string;
  /** Sectors where we have published, named client work. Shown first on the hub and the home page. */
  featured?: boolean; proof?: string;
  seoTitle: string; seoDescription: string;
  headline: string; intro: string;
  pressures: string[];
  useCases: { title: string; body: string; service: string }[];
  example: { title: string; body: string };
  faq: { q: string; a: string }[];
  keywords: string[];
};

export const sectors: Sector[] = [
  {
    slug: 'financial-services', name: 'Financial Services',
    blurb: 'Automation, document intelligence and customer portals built for regulated environments.',
    seoTitle: 'AI for Financial Services Firms, Surrey',
    seoDescription: 'AI automation, document intelligence and secure client portals for advisers, brokers and lenders, built in Guildford with compliance designed in.',
    headline: 'AI systems for financial services firms that take compliance seriously.',
    intro: 'Advisers, brokers, lenders and wealth managers run on documents, deadlines and trust. The work that eats the week is rarely the advice itself: it is fact-finds, suitability reports, KYC checks, chasing signatures and re-keying data between systems. From our studio in Guildford we build AI systems that take on that load inside the controls your compliance team already expects, so the firm can take on more clients without taking on more admin.',
    pressures: ['Consumer Duty and FCA record-keeping mean every automated step needs an audit trail.', 'Client data cannot leave approved systems or be used to train anyone’s model.', 'Small teams carry heavy reporting obligations that scale badly with headcount.', 'Clients expect the responsiveness of a fintech app from a firm of thirty people.'],
    useCases: [
      { title: 'Document intelligence for onboarding', body: 'Read bank statements, payslips, ID documents and existing policies, extract what the fact-find needs, and flag anything missing or inconsistent for a human to resolve. Onboarding drops from days to the same afternoon.', service: 'process-automation' },
      { title: 'Suitability and report drafting', body: 'Draft suitability letters and annual review reports from your templates, the client file and the adviser’s notes, with every figure traceable to its source. The adviser edits and signs; the firm keeps the hours.', service: 'ai-product-development' },
      { title: 'Compliance-aware knowledge base', body: 'A private assistant over your policies, provider documents and past advice, answering with citations so staff get the right answer and compliance can see why.', service: 'ai-product-development' },
      { title: 'Secure client portal', body: 'A portal where clients upload documents, sign, and see progress, replacing email attachments and the risk that comes with them.', service: 'web-platforms' },
      { title: 'AI governance your compliance consultant will sign off', body: 'An inventory of every AI tool in use, an acceptable-use policy, a risk register and testing of anything that touches client data, written for a board and an auditor.', service: 'ai-governance-security' },
    ],
    example: { title: 'What a first project looks like', body: 'A ten-person advice firm in Surrey spends an estimated 20 hours a week preparing annual review packs. In a 10-Day AI Sprint we build a drafting assistant on 30 of their past reviews, test it against the compliance checklist, and hand over a working tool with an approval step. Fixed price, on their data, inside their systems.' },
    faq: [
      { q: 'Can AI be used in a regulated advice firm?', a: 'Yes, provided a person remains accountable for every client-facing output and the system keeps a record of what it did and why. We design for that from the start, and we do not use your data to train models.' },
      { q: 'Where is client data processed?', a: 'In your own cloud accounts, with providers whose terms prohibit training on your data. We document exactly which services touch which data as part of every project.' },
      { q: 'Do you work with firms outside Guildford?', a: 'Yes. Our studio is in Guildford and most clients are across Surrey and the South East, close enough for us to be in your office for the parts that matter.' },
    ],
    keywords: ['AI for financial advisers', 'document automation', 'client portal', 'compliance'],
  },
  {
    slug: 'healthcare-life-sciences', name: 'Healthcare & Life Sciences',
    blurb: 'Patient-facing apps and clinical knowledge tools with privacy designed in.',
    seoTitle: 'AI for Healthcare & Care Providers, Surrey',
    seoDescription: 'AI knowledge bases, patient apps and admin automation for clinics and care providers, built in Guildford with privacy and clinical safety designed in.',
    headline: 'AI for healthcare and care providers, built with privacy first.',
    intro: 'Private clinics, care providers, dental and physio groups and health-tech companies share a problem: skilled people spending hours on admin, policy lookups and paperwork that a well-built system could handle. We build AI tools for health organisations from our Guildford studio, with patient data handled under UK GDPR, clear human oversight, and nothing shipped that has not been tested against real cases.',
    pressures: ['Special category data demands the strictest handling and a clear lawful basis.', 'Staff need instant, correct answers to policy and procedure questions, often on a phone, on shift.', 'CQC and professional bodies expect evidence, not assurances.', 'Patients now compare every provider to the best app they have used.'],
    useCases: [
      { title: 'Policy and procedure assistant for frontline staff', body: 'A private assistant over your policies, training material and care plans that answers with a citation, refuses what it cannot source, and works on any device. Fewer calls to head office, more consistent care.', service: 'ai-product-development' },
      { title: 'Admin automation', body: 'Referral triage, appointment correspondence, discharge summaries and insurer paperwork drafted from your templates and records, with a clinician or administrator approving each one.', service: 'process-automation' },
      { title: 'Patient-facing apps and portals', body: 'Booking, pre-appointment forms, results and follow-up in one place, designed to accessibility standards and built to integrate with your practice management system.', service: 'mobile-apps' },
      { title: 'Data readiness for research and reporting', body: 'Clean, well-governed data pipelines so audits, outcomes reporting and research questions can be answered without a week of spreadsheet work.', service: 'data-readiness' },
      { title: 'Governance for special category data', body: 'Policies, a risk register and leak testing for any AI that touches patient or service-user data, in a form the CQC and your data protection officer can read.', service: 'ai-governance-security' },
    ],
    example: { title: 'What a first project looks like', body: 'A domiciliary care provider with 40 carers wants to cut calls to the office. We audit the policy library, build a cited assistant in a 10-Day Sprint, test it against 200 real questions from carers, and roll it out with a short training session. Head office measures the drop in calls from week one.' },
    faq: [
      { q: 'How do you handle patient data?', a: 'As a processor under a written agreement, in your own accounts, with providers whose terms prohibit training on your data. We minimise what any AI system sees and we document the data flow for your records.' },
      { q: 'Is AI safe to use with clinical information?', a: 'For administrative and knowledge tasks with a human in the loop, yes. We do not build systems that make clinical decisions, and every assistant we build cites its source and declines when it cannot.' },
      { q: 'Are you near us?', a: 'We are based in Guildford, Surrey, close to the Royal Surrey and within easy reach of providers across Surrey, Hampshire and West Sussex.' },
    ],
    keywords: ['AI for care providers', 'healthcare automation', 'patient app', 'clinical knowledge base'],
  },
  {
    slug: 'retail-consumer', name: 'Retail & Consumer',
    blurb: 'Loyalty, personalisation and e-commerce platforms that lift lifetime value.',
    seoTitle: 'AI & E-commerce for Retail Businesses, Surrey',
    seoDescription: 'AI product data engines, e-commerce platforms, loyalty and customer service automation for retailers, built in Guildford, Surrey by real developers.',
    headline: 'AI and e-commerce systems that help retailers sell more with the same team.',
    intro: 'Retailers and consumer brands live or die on product data, stock accuracy and how quickly a customer gets an answer. We build the systems behind the storefront: catalogue engines that keep thousands of listings correct across channels, assistants that answer stock and compatibility questions, and stores that load fast and convert. We are a Guildford studio, and our retail clients range from specialist suppliers to multi-channel brands across the South East.',
    pressures: ['Thousands of products with thin or inconsistent data, sold across several marketplaces.', 'Customer service teams answering the same questions by hand.', 'Margins that cannot absorb another head in operations.', 'Platforms that were fine at launch and now slow down every change.'],
    useCases: [
      { title: 'AI product data engine', body: 'Draft titles, descriptions, attributes and specifications from supplier documents and images, in your house style, with a review queue. Keep marketplace listings in sync so a price or spec changes once.', service: 'ai-product-development' },
      { title: 'Customer enquiry assistant', body: 'Answer stock, compatibility, delivery and returns questions from your catalogue and policies, hand anything uncertain to a person with the context attached, and log every answer.', service: 'process-automation' },
      { title: 'Storefront rebuild', body: 'A fast, accessible e-commerce site on a headless platform, with search that understands how your customers actually describe products and trade features for repeat buyers.', service: 'web-platforms' },
      { title: 'Loyalty and retention', body: 'Points, tiers and personalised offers built into your own site and app, driven by real purchase data rather than a bolt-on plugin.', service: 'web-platforms' },
      { title: 'A brand that works on a 6-inch screen', body: 'Identity, tone of voice and motion designed for the places customers actually meet you: the product page, the app, the order email.', service: 'digital-branding' },
    ],
    example: { title: 'A real one', body: 'WBK, a catering equipment supplier with an unusually broad catalogue, asked us for a faster store and an end to product data being a full-time job. We built a product data engine that enriched nearly five thousand listings in six weeks, a new storefront, and an enquiry assistant. Online conversion rose by more than a quarter. The full case study is below.' },
    faq: [
      { q: 'Which e-commerce platforms do you work with?', a: 'Shopify, headless commerce platforms, and bespoke builds where the catalogue or trade requirements justify it. We recommend based on your range, margins and team, not on what we sold last time.' },
      { q: 'Can AI write product descriptions that sound like us?', a: 'Yes. The engine is trained on your existing best listings and house style, and nothing is published without a person approving it. Quality is measured against your own examples before launch.' },
      { q: 'Do you need to be on site?', a: 'For the scoping workshop and launch, ideally. We are in Guildford and work with retailers across Surrey, Hampshire and the wider South East.' },
    ],
    keywords: ['AI for retailers', 'product data automation', 'e-commerce development Surrey', 'customer service AI'],
  },
  {
    slug: 'media-entertainment', name: 'Media & Entertainment',
    featured: true, proof: 'Thunderbolt Digital and our sister agency 1minus1',
    blurb: 'Searchable archives, automated campaign reporting and AI search visibility for agencies, games studios and media companies.',
    seoTitle: 'AI for Media, Games & Creative Agencies, Surrey',
    seoDescription: 'AI knowledge bases, reporting automation, content tagging and design systems for media companies, games studios and agencies. Guildford, Surrey.',
    headline: 'AI systems for media companies, games studios and the agencies that serve them.',
    intro: 'Media and entertainment businesses produce more content, data and campaign output than any team can keep track of by hand. We build systems that make the archive searchable, the reporting automatic and the launch repeatable: for games studios and publishers, broadcasters, production companies and the creative agencies around them. Our studio is in Guildford, in the heart of a county with one of the UK’s densest clusters of games and creative businesses.',
    pressures: ['Decades of pitches, assets and campaign data in folders nobody can search.', 'Weekly reporting across paid, organic and creator channels that eats account managers’ time.', 'Launch windows that leave no room for manual processes.', 'Design consistency across platforms, products and partner studios.'],
    useCases: [
      { title: 'Searchable agency or studio knowledge base', body: 'Every past project, pitch, post-mortem and campaign indexed into a private assistant that answers with citations to the actual files. Institutional memory that survives staff changes.', service: 'ai-product-development' },
      { title: 'Campaign and performance reporting', body: 'Data from ad platforms, Steam, YouTube, social and creator tracking in one place every morning, with the first draft of the client report written for an account manager to finish.', service: 'process-automation' },
      { title: 'Content tagging and asset management', body: 'AI tagging of images, video and copy against your taxonomy so assets are findable and rights are tracked, at a scale no team could tag by hand.', service: 'ai-product-development' },
      { title: 'Design systems and multi-brand platforms', body: 'Tokens, components and documentation that keep dozens of squads or titles on one visual system, and website platforms that run many brands from one codebase.', service: 'design-systems' },
      { title: 'Getting the whole studio using AI well', body: 'Role-based workshops on your own briefs and assets, a prompt library per discipline, and champions who keep it alive, with usage measured before and after.', service: 'ai-adoption-programme' },
    ],
    example: { title: 'A real one, in-house', body: '1minus1, our sister agency in the games industry, had twenty years of work in folders and reporting that took most of a day per client each week. We built a cited knowledge base, automated weekly reporting and a store page audit tool on their own playbook. Reporting time fell by 92% and audits went from a day to fifteen minutes. The full case study is below.' },
    faq: [
      { q: 'Do you understand the games industry?', a: 'Yes. We have built systems for a specialist games agency, including store page audit tooling and campaign reporting across Steam and creator channels, and we are in Guildford, home to a large share of the UK games industry.' },
      { q: 'Will AI tools see our confidential client work?', a: 'Only inside your own accounts, with providers whose terms prohibit training on your data. Access follows your existing permissions, so an assistant never surfaces a file to someone who could not open it anyway.' },
      { q: 'Can you work with our existing design team?', a: 'That is the normal arrangement. We build the system and the tooling; your designers own the output.' },
    ],
    keywords: ['AI for games studios', 'agency knowledge base', 'campaign reporting automation', 'design systems'],
  },
  {
    slug: 'professional-services', name: 'Professional Services',
    featured: true, proof: 'Twenty years of running professional service firms ourselves',
    blurb: 'Knowledge bases, proposal generation and workflow automation for fee-earning teams.',
    seoTitle: 'AI for Professional Services Firms, Surrey',
    seoDescription: 'AI proposal drafting, knowledge bases, reporting and workflow automation for consultancies, agencies, accountants and law firms. Guildford, Surrey.',
    headline: 'AI that gives fee-earning teams their billable hours back.',
    intro: 'Consultancies, agencies, accountants, architects and law firms sell expertise by the hour, and lose that expertise to admin: proposals, research, reporting, and finding the document someone wrote three years ago. We build AI systems for professional services firms from our Guildford studio that draft the first version, find the precedent and assemble the report, so senior people spend their time on judgement rather than assembly.',
    pressures: ['Proposals and pitches that take senior time and reuse the same material every time.', 'Knowledge locked in people’s heads and inboxes.', 'Client reporting that consumes a day a week per account.', 'Clients asking what you are doing with AI, and competitors answering first.'],
    useCases: [
      { title: 'Proposal and pitch drafting', body: 'Draft proposals from your past winners, your case studies and the brief, in your tone of voice, with a partner editing rather than writing from scratch.', service: 'process-automation' },
      { title: 'Firm knowledge base', body: 'A private assistant over past work, precedents and internal guidance that answers with citations and respects your matter-level permissions.', service: 'ai-product-development' },
      { title: 'Client reporting automation', body: 'Pull data from the tools you already use into one place and draft the monthly report for an account lead to finish. Six hours a week back per manager is typical.', service: 'process-automation' },
      { title: 'AI search visibility as a service', body: 'For agencies: a white-labelled audit of how your clients show up in ChatGPT, Gemini and Perplexity, which you can sell as a new line.', service: 'ai-search-visibility' },
      { title: 'Firm-wide AI adoption', body: 'Workshops built on your own matters and proposals, playbooks per role, and a champion in each team, so the licences you have bought actually get used.', service: 'ai-adoption-programme' },
    ],
    example: { title: 'A real one', body: 'Thunderbolt, a digital agency in Farnham, wanted an answer when clients asked why ChatGPT recommended a competitor, and wanted reporting off its account managers’ plates. We built a white-labelled AI search visibility service and automated monthly reporting. Fourteen clients bought the new service in the first quarter. The full case study is below.' },
    faq: [
      { q: 'Will AI-drafted proposals sound generic?', a: 'Not if they are built on your own past proposals and tone of voice, which is how we do it. The draft is a starting point for a senior person, not a finished document.' },
      { q: 'How do you handle client confidentiality?', a: 'Systems run inside your own accounts, follow your existing permissions, and use providers whose terms prohibit training on your data. We sign NDAs as standard.' },
      { q: 'Where are you based?', a: 'Guildford, Surrey, with a real studio you are welcome to visit. Most of our professional services clients are within an hour of it.' },
    ],
    keywords: ['AI for consultancies', 'proposal automation', 'firm knowledge base', 'agency reporting'],
  },
  {
    slug: 'property-construction', name: 'Property & Construction',
    featured: true, proof: 'Homeconcepts, Central London design and build',
    blurb: 'Field apps, asset data and reporting that cut admin on site and in the office.',
    seoTitle: 'AI for Construction & Property Firms, Surrey',
    seoDescription: 'AI estimating, quoting, client updates and field apps for builders, contractors, developers and property managers. Built in Guildford, Surrey.',
    headline: 'AI systems for builders, contractors and property firms that cut the admin between site and office.',
    intro: 'Construction and property businesses run on quotes, variations, site notes, photos and chasing. The directors who win the work are usually the ones pricing it at night. From our Guildford studio we build AI systems for contractors, developers, architects and property managers that turn survey notes into priced quotes, keep clients updated without a Friday afternoon of emails, and match invoices to orders automatically, with a person approving every step.',
    pressures: ['Quotes that take a week while good leads go cold.', 'Senior people pricing jobs in the evening because nobody else can.', 'Clients asking for updates that the project log already contains.', 'Supplier invoices, purchase orders and variations that never quite reconcile.'],
    useCases: [
      { title: 'AI estimating assistant', body: 'Read survey notes and photos, draft a priced schedule of works against your own rate book, and flag anything unusual for a human to check. Quotes in hours, not days.', service: 'process-automation' },
      { title: 'Automated client updates', body: 'Weekly progress updates drafted from the project log and site photos, approved and sent in minutes. Fewer "any news?" calls.', service: 'process-automation' },
      { title: 'Invoice and order matching', body: 'Match supplier invoices to purchase orders and variations, chase the gaps, and give the office a clean list of what actually needs a decision.', service: 'process-automation' },
      { title: 'Field apps and asset data', body: 'Mobile tools for site teams that work offline, and asset and compliance data for property managers that is finally in one place.', service: 'mobile-apps' },
    ],
    example: { title: 'A real one', body: 'Homeconcepts, a Central London design and build firm, was taking a week to quote. We built an estimating assistant on 60 of their past quotes, tested it against the real figures, and put it inside the tools their surveyors already use. Quotes now go out in under a day and the firm issues a third more each month. The full case study is below.' },
    faq: [
      { q: 'Our rate book is in a spreadsheet. Is that a problem?', a: 'No. That is where most of them live. We connect to it, keep it as the source of truth, and improve it over time from the jobs the assistant gets wrong.' },
      { q: 'Does the AI send quotes to clients?', a: 'Never on its own. A director approves every quote before it goes out. The AI does the assembly; you keep the judgement.' },
      { q: 'Do you come to site?', a: 'For the discovery work, yes. We are in Guildford and most of our construction clients are across Surrey, Hampshire and south London.' },
    ],
    keywords: ['AI estimating software', 'construction quoting automation', 'contractor admin automation', 'property management AI'],
  },
  {
    slug: 'charities-public-sector', name: 'Charities & Public Sector',
    blurb: 'Accessible services and back-office automation for organisations answerable to the public.',
    seoTitle: 'AI for Charities & Public Sector Bodies, Surrey',
    seoDescription: 'AI knowledge bases, case handling automation and accessible digital services for charities, membership bodies and public sector teams. Guildford.',
    headline: 'AI for charities and public bodies: more mission, less admin, full accountability.',
    intro: 'Charities, membership organisations, housing providers and public sector teams carry heavy reporting duties on tight budgets, and they are answerable to the public for how they use technology. We build AI systems for them from our Guildford studio that take on case handling, enquiries and reporting with a clear audit trail and a person accountable for every decision, and we build digital services to accessibility standards as a matter of course.',
    pressures: ['Funders and regulators expect evidence of impact, which means reporting.', 'Frontline staff and volunteers need fast answers to policy questions.', 'Accessibility is a legal duty, not a nice-to-have.', 'Any use of AI must be explainable to trustees, members and the public.'],
    useCases: [
      { title: 'Case and enquiry handling', body: 'Triage incoming enquiries, draft responses from your guidance and previous cases, and route anything sensitive to a person with the context attached. Every step logged.', service: 'process-automation' },
      { title: 'Knowledge base for staff and volunteers', body: 'A cited assistant over policies, procedures and guidance that works on a phone and refuses what it cannot source.', service: 'ai-product-development' },
      { title: 'Impact and funder reporting', body: 'Pull case data, outcomes and finance into one place and draft reports to each funder’s template, leaving the team to add the story.', service: 'data-readiness' },
      { title: 'Accessible digital services', body: 'Websites, portals and apps built to WCAG standards from the start, tested with real users, and easy for a small team to maintain.', service: 'marketing-websites' },
      { title: 'AI governance trustees can read', body: 'A plain-English description of what each system does, what data it sees, where a person decides and how it is monitored, plus the policy and register behind it.', service: 'ai-governance-security' },
    ],
    example: { title: 'What a first project looks like', body: 'A regional charity with 35 staff spends weeks each quarter assembling funder reports from case notes and spreadsheets. We run a two-week Opportunity Audit, then build a reporting assistant that drafts each funder’s report from the data, with the team reviewing and adding context. The time saved goes back to service delivery.' },
    faq: [
      { q: 'Can a charity afford this?', a: 'Our packages are fixed price and sized for organisations of 20 to 250 people. A two-week Opportunity Audit tells you precisely where AI would pay back before you commit to anything larger.' },
      { q: 'How do we explain AI use to trustees?', a: 'We give you a plain-English description of what the system does, what data it sees, where a person decides, and how it is monitored. It is designed to be read by a board, not an engineer.' },
      { q: 'Are you local?', a: 'Yes, Guildford, Surrey. We work with organisations across Surrey, Hampshire and the South East and are happy to present to a board in person.' },
    ],
    keywords: ['AI for charities', 'public sector automation', 'accessible website development', 'funder reporting'],
  },
];

export const sectorBySlug = (slug: string) => sectors.find((s) => s.slug === slug);
