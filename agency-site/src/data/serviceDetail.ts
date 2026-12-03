/** Long-form content for each service page: a plain-English "how it works" narrative, a worked example and FAQs. */
export type ServiceDetail = { how: string[]; example: string; faq: { q: string; a: string }[] };

export const serviceDetail: Record<string, ServiceDetail> = {
  'ai-opportunity-audit': {
    how: [
      'We start with two days in your business, not a questionnaire. We sit with the people who run quoting, sales admin, customer service, finance and operations, and we watch what actually happens between one system and the next.',
      'Every candidate process is scored on three things: hours it consumes, what those hours cost, and how ready the data is. Readiness matters because a brilliant idea on data nobody can reach is a two-year project, not a two-month one.',
      'You get a ranked list, each item with an estimate of saving, a confidence rating and a recommended first step. The top one or two usually become a 10-Day Sprint. Some of the list will be "buy a tool, don’t build", and we say so.',
    ],
    example: 'A 35-person accountancy practice in Surrey asked where AI would help. The audit found that engagement letters, onboarding checks and monthly client queries consumed roughly 60 hours a week across the team. Onboarding ranked first on saving and readiness; a client query assistant second. Both were scoped as fixed-price sprints with a predicted payback inside four months.',
    faq: [
      { q: 'How much does an AI opportunity audit cost?', a: 'It is a fixed price for two weeks, agreed before we start and shown on the Approach & Pricing page. Nothing is added afterwards.' },
      { q: 'What do we get at the end?', a: 'A ranked backlog of AI opportunities with estimated savings and readiness scores, a 90-day plan your board can approve, and a recommended first step for the top items.' },
      { q: 'What do we need to prepare?', a: 'Nothing formal. Access to the people who do the work, and an honest view of what frustrates them. We bring the method.' },
      { q: 'Is the audit biased towards selling us a build?', a: 'It would be a short-lived business if it were. Roughly a third of what we find is best solved with an off-the-shelf tool or a process change, and the report says so.' },
      { q: 'Can the audit be done remotely?', a: 'The interviews can. We find the two days on site are where the real findings come from, and most clients are within an hour of Guildford.' },
    ],
  },
  'ten-day-ai-sprint': {
    how: [
      'Days 1 and 2 are scope and design: a workshop with the people who own the problem, agreeing the one outcome the sprint will prove and the number that will prove it. Design and project management time is in the price.',
      'Days 3 to 8 are the build, on your data, inside your accounts. Senior developers only. You see progress every day, not a reveal at the end.',
      'Day 9 is testing against real cases: accuracy, security, data leakage, the awkward inputs. Day 10 is the demo and a written go or no-go recommendation with the cost of taking it to production.',
    ],
    example: 'Homeconcepts, a London design and build firm, brought us a week-long quoting process. In ten days we built an estimating assistant on 60 of their past quotes, scored it against the real figures, and demonstrated it to the directors. They went to production the following month. Quotes now go out in under a day.',
    faq: [
      { q: 'Who is on the sprint team?', a: 'Senior developers only, with design and project management time built in: ten developer days, two design days and two PM days.' },
      { q: 'Does the sprint work for non-technical businesses?', a: 'Yes. Most of our sprint clients are businesses of 20 to 250 people with no in-house developers. We handle the technical side and keep you involved in the decisions.' },
      { q: 'What can realistically be built in ten days?', a: 'One working AI feature or workflow, properly tested, on your data. Not a whole platform. The point is a real decision based on a real thing, for a fixed price.' },
      { q: 'What happens after the sprint?', a: 'Three outcomes: you take it to production with us, you take it in-house, or you stop. All three are fine. You keep the code and the findings whichever you choose.' },
      { q: 'Does the price include VAT?', a: 'No. £8,995 plus VAT, invoiced at the start, with no extras.' },
    ],
  },
  'fractional-ai-lead': {
    how: [
      'A named founder joins your leadership meetings one or two days a week, owning the AI strategy the way a full-time head of AI would, without the salary or the recruitment risk.',
      'The work is practical: writing the policy your board has asked for, reviewing the vendor pitches landing in your inbox, deciding what to pilot and what to ignore, and making sure every pilot has a number attached.',
      'It is designed to end. The goal is a strategy your own people can run, a governance pack that stands up to scrutiny, and either an in-house hire we help you find or a smaller retainer.',
    ],
    example: 'A 120-person professional services firm had three AI pilots running, none of them measured, and a board asking for a policy. Over six months the fractional lead killed one pilot, took one to production with a measured saving, wrote the acceptable-use policy, and set up the governance the board needed.',
    faq: [
      { q: 'How much does a fractional AI lead cost?', a: 'Priced monthly by the number of days a week, agreed before we start. It is a fraction of a full-time head of AI salary with none of the recruitment risk.' },
      { q: 'What does a fractional AI lead actually do each week?', a: 'Sits in your leadership meetings, reviews vendor pitches and pilots, writes the policies your board needs, and makes sure every AI initiative has a number attached.' },
      { q: 'How is this different from a consultant?', a: 'Accountability. A consultant produces a report. A fractional lead owns the outcome inside your business and is in the room when decisions are made.' },
      { q: 'What is the minimum commitment?', a: 'Three months, rolling monthly after that. Most engagements run six to twelve.' },
      { q: 'Can you work alongside our IT provider?', a: 'Yes, and we usually do. We own the AI strategy; they keep owning infrastructure and support.' },
    ],
  },
  'ai-product-development': {
    how: [
      'We write the evaluation set before the feature: a few dozen to a few hundred real inputs with the answers a domain expert would accept. That gives every build a score, so model and prompt choices are decisions, not opinions.',
      'We build inside your cloud accounts with a governed AI layer between your systems and any model, so vendors can be swapped without rebuilding. Guardrails, logging and a human approval step are part of the architecture, not add-ons.',
      'Before launch the system is tested for accuracy, prompt injection and data leakage. After launch, evaluations re-run automatically when a provider updates a model, so quality never silently drops.',
    ],
    example: 'A regional care provider needed carers to get instant, correct answers from policy documents on a phone. We built a cited assistant that refuses what it cannot source, tested it against 200 real questions, and shipped with a governance pack. Calls to head office fell by two thirds.',
    faq: [
      { q: 'How much does custom AI development cost?', a: 'It is scoped and quoted as a fixed price after a short discovery or a 10-Day Sprint. Typical production features run six to sixteen weeks.' },
      { q: 'What is an evaluation set and why does it matter?', a: 'A set of real inputs paired with expert-approved answers. It gives every build a score, so quality is measured rather than assumed, and it re-runs automatically when a provider updates a model.' },
      { q: 'Which AI models do you use?', a: 'Whichever scores best on your evaluation set. We work across Anthropic, OpenAI, Google and open-weight models, and we only use providers whose terms prohibit training on your data.' },
      { q: 'Will the AI make decisions on its own?', a: 'Only where you decide it should, and never for anything consequential without a person approving. Every automated step is logged.' },
      { q: 'How long does a typical build take?', a: 'Six to sixteen weeks for a production feature, after a sprint has proved it. Larger products run longer and are usually phased.' },
    ],
  },
  'process-automation': {
    how: [
      'We map the process as it really runs, including the email chasing and the spreadsheet nobody admits to. Then we identify the steps a system can take and the decisions a person must keep.',
      'The build connects the systems you already own: CRM, accounts, email, documents. AI handles reading, drafting, matching and routing; people approve. Nothing is sent, paid or signed without a human unless you explicitly decide otherwise.',
      'Every run is logged, so you can see what the system did and why. The first month includes tuning on the cases it gets wrong, which is where most of the value is.',
    ],
    example: 'WBK, a catering equipment supplier, had thousands of product listings maintained by hand. We built an engine that drafts titles, specifications and attributes from supplier documents into a review queue, then keeps marketplace listings in sync. Nearly five thousand listings were enriched in six weeks.',
    faq: [
      { q: 'Which business processes are best to automate with AI first?', a: 'Quoting, enquiry handling, document extraction, report drafting and invoice matching. They are frequent, measurable and usually sit between two systems that do not talk to each other.' },
      { q: 'How long does business process automation take?', a: 'Four to ten weeks for a single process, including a month of tuning on real cases after launch.' },
      { q: 'Our systems are old and have no API. Is that a problem?', a: 'Usually not. Most have export routes, email integration or a database we can read. We have automated around decade-old software more than once.' },
      { q: 'What does a typical automation save?', a: 'For a 20-to-250-person firm, four to twenty hours a week per process is normal. We agree the number before we build and report against it after.' },
      { q: 'Is it one fixed price?', a: 'Yes. We scope first, quote a fixed price for that scope, and bill against milestones tied to demos.' },
    ],
  },
  'data-readiness': {
    how: [
      'We audit where the data AI would need actually lives, who owns it, how clean it is and who can access it. The findings are usually sobering and always useful.',
      'Then we build the pipeline and the single trusted source: moving, cleaning and connecting data so an assistant or an automation sees one version of the truth, with access controls and a retention policy in place.',
      'Quality dashboards tell you when something has gone wrong before an AI system acts on it.',
    ],
    example: 'A property management company wanted an assistant that could answer tenant and compliance questions. Their data lived in four systems and a shared drive. Eight weeks of readiness work produced one governed source, and the assistant that followed was built in a fortnight because the hard part was done.',
    faq: [
      { q: 'What does data readiness mean for AI?', a: 'That the data an AI system needs is in one trusted place, clean enough to rely on, with clear ownership and access controls. Without it, AI projects stall or give wrong answers.' },
      { q: 'Do we need a data warehouse?', a: 'Sometimes. More often the answer is a pragmatic set of pipelines and one governed source, sized to the next AI use case rather than a two-year programme.' },
      { q: 'Is this just a data warehouse project?', a: 'Sometimes it includes one. More often it is pragmatic: connect, clean, govern, and only build what the next AI use case needs.' },
      { q: 'Who owns the result?', a: 'You do, in your own cloud accounts, with documentation your IT provider can maintain.' },
      { q: 'How long does it take?', a: 'Four to twelve weeks depending on how many systems are involved.' },
    ],
  },
  'ai-adoption-programme': {
    how: [
      'Tools get licensed and not used. The programme fixes that with role-based workshops that use your own documents and tasks, not generic demos.',
      'Each team gets a playbook and a prompt library for its actual work, a champion who keeps it alive, and guardrails everyone understands.',
      'We measure usage and output before and after, so you know what changed rather than hoping it did.',
    ],
    example: 'A 60-person agency had bought AI licences for everyone and found that eight people used them. Twelve weeks later, after role-specific workshops and a champion network, usage was above 80% and the account team reported four hours a week back each.',
    faq: [
      { q: 'Why do AI tools go unused after they are bought?', a: 'Because training is generic, nobody owns adoption, and people are unsure what is allowed. The programme fixes all three with role-specific workshops, champions and a clear policy.' },
      { q: 'How do you measure adoption?', a: 'Usage and output are measured before and after, per team, so you can see what changed rather than hoping it did.' },
      { q: 'Which tools does the programme cover?', a: 'The ones you have, or the ones we recommend after a short review. We are not tied to any vendor.' },
      { q: 'How do you stop people pasting confidential data into public tools?', a: 'With an acceptable-use policy people have actually read, approved tools configured correctly, and training that explains why rather than just saying no.' },
      { q: 'Can this run alongside a build?', a: 'It should. Adoption is where most AI projects fail, and we fold it into every production engagement.' },
    ],
  },
  'ai-governance-security': {
    how: [
      'We write the policies your board and your clients will ask for: acceptable use, data handling, vendor assessment, and what happens when something goes wrong.',
      'We build a risk register for every AI system you run, mapped to controls you can evidence, and we test your AI-exposed surfaces for prompt injection and data leakage.',
      'The output is a board briefing in plain English and a pack an auditor or a client’s procurement team can read.',
    ],
    example: 'A financial advice firm was asked by its compliance consultant to evidence how AI was being used. In four weeks we inventoried every tool in use, wrote the policy, tested the two systems that touched client data, and produced the register. The consultant signed it off at the next review.',
    faq: [
      { q: 'What should an AI policy for a small business include?', a: 'What tools are approved, what data may and may not be used, who is accountable for each system, how outputs are checked, and what happens when something goes wrong.' },
      { q: 'How do you test AI systems for security?', a: 'We test for prompt injection, data leakage between users, and unsafe outputs, against a set of adversarial cases, before every launch and after model updates.' },
      { q: 'Do you certify against ISO 42001?', a: 'We do not issue certifications. We put in place the controls and documentation a certification body would expect, and we can work with your auditor if you pursue one.' },
      { q: 'Is this needed for a small firm?', a: 'If you handle client data and use AI, yes, in proportion. For a 30-person firm it is a short policy, a register and one test, not a bureaucracy.' },
      { q: 'How often should it be reviewed?', a: 'Quarterly, or whenever you add a tool. A support retainer covers that.' },
    ],
  },
  'ai-search-visibility': {
    how: [
      'We benchmark how your brand shows up when buyers ask ChatGPT, Claude, Gemini and Perplexity the questions they actually ask, against your named competitors.',
      'We fix the technical basics those engines rely on: crawlability, structured data, an llms.txt file, and clear statements of who you are and what you do. Then a content plan targets the gaps.',
      'The benchmark re-runs monthly so you can see movement, and the same method can be white-labelled for agencies to sell to their own clients.',
    ],
    example: 'Thunderbolt, a Farnham digital agency, wanted an answer when clients asked why ChatGPT recommended a competitor. We built the audit as a white-labelled service they could sell. Fourteen clients bought it in the first quarter, and across those clients the share cited in AI answers rose from roughly one in eight to more than four in ten.',
    faq: [
      { q: 'What is generative engine optimisation?', a: 'Making sure answer engines such as ChatGPT, Gemini and Perplexity understand who you are, trust the facts on your site and cite you when buyers ask. It overlaps with SEO but needs structured facts and answer-shaped content.' },
      { q: 'How much does AI search visibility cost?', a: 'A fixed-price four-week audit and fix, then a monthly benchmark. Agencies can license the method under their own brand.' },
      { q: 'Is this the same as SEO?', a: 'It overlaps. Good SEO is necessary but not sufficient; answer engines also need structured facts, clear entity information and content written to be quoted.' },
      { q: 'How quickly does it work?', a: 'Technical fixes show in weeks. Citation share typically moves over two to four months as content is published and indexed.' },
      { q: 'Can we sell this to our own clients?', a: 'Yes. Agencies license the method and tooling under their own brand.' },
    ],
  },
  'product-strategy': {
    how: [
      'Discovery workshops with your team and research with your customers establish what the product must do and for whom, before any screen is drawn.',
      'We map the opportunity, the competitors and the constraints, then produce a roadmap tied to business outcomes with clear success metrics.',
      'The output is a business case your board can fund and a scope engineers can estimate, which is why bespoke projects that start here come in on budget.',
    ],
    example: 'A membership organisation wanted an app. Four weeks of strategy showed members mainly wanted two things, neither of which needed an app. The result was a lighter web product, built for a third of the original estimate, that members actually use.',
    faq: [
      { q: 'How much does product strategy cost?', a: 'Fixed price for three to six weeks, agreed up front. The output is a roadmap and business case you own whether or not you build with us.' },
      { q: 'What is the difference between product strategy and a proof of concept?', a: 'Strategy decides what to build and why. A proof of concept tests whether the hardest part can be built at all. Many projects need both, in that order.' },
      { q: 'Do we have to build with you afterwards?', a: 'No. The roadmap and business case are yours. Many clients do continue with us because the scoping removes the risk, but there is no obligation.' },
      { q: 'How long does it take?', a: 'Three to six weeks, depending on how much customer research is needed.' },
      { q: 'Is it fixed price?', a: 'Yes.' },
    ],
  },
  'proof-of-concept': {
    how: [
      'We identify the one thing that would make the whole product fail if it did not work: an integration, a data source, a piece of AI, a performance target. The proof of concept builds exactly that and nothing else.',
      'It is time-boxed, usually two to four weeks, and ends with working software you can show investors or a board, plus a written account of what we learned.',
      'Because the hard part is proven, the estimate for the full build is accurate rather than hopeful.',
    ],
    example: 'A founder wanted a platform that depended on reading data from an older accounting system with no public API. A three-week proof of concept established a reliable route, measured its limits, and gave the investor meeting a live demo instead of a slide.',
    faq: [
      { q: 'How long does a proof of concept take?', a: 'Two to four weeks, time-boxed and fixed price, ending with working software and a written account of what we learned.' },
      { q: 'When is a proof of concept worth doing?', a: 'Whenever one unknown could sink the whole product: a tricky integration, an unproven data source, an AI accuracy target, or a performance requirement.' },
      { q: 'What is the difference between this and the 10-Day AI Sprint?', a: 'The sprint is a packaged, priced product for AI features. A proof of concept is scoped to whatever your riskiest unknown is, which may not involve AI at all.' },
      { q: 'Will the code be thrown away?', a: 'Often some of it is, deliberately. The point is to answer a question cheaply. What survives is documented so it can be reused.' },
      { q: 'How is it priced?', a: 'Fixed price for the agreed scope and duration.' },
    ],
  },
  'mobile-apps': {
    how: [
      'We decide native or cross-platform on what the product needs, not what we built last time. Both routes get proper UX and UI design before engineering starts.',
      'The app, its back end and the analytics are built together, with a release pipeline your team can run. Testing covers real devices, not just simulators.',
      'We handle store submission and launch, then hand over documentation and, if you want it, a support retainer.',
    ],
    example: 'A professional sports body needed a coaching app for thousands of grassroots coaches. We ran discovery with coaches at every level, built a cross-platform app with offline support, and handed the release pipeline to their in-house team at launch.',
    faq: [
      { q: 'How much does it cost to build an app?', a: 'It depends on scope, which is why we scope first and then quote a fixed price. A well-scoped first release is typically twelve to twenty weeks of work.' },
      { q: 'Native or cross-platform?', a: 'We decide on what the product needs. Cross-platform suits most business apps; native is right where performance or device features demand it.' },
      { q: 'iOS and Android?', a: 'Both, from one codebase where that serves the product, native where it does not.' },
      { q: 'Who owns the app store accounts?', a: 'You do. We publish under your developer accounts so nothing is tied to us.' },
      { q: 'How long does an app take?', a: 'Twelve to twenty weeks for a well-scoped first release.' },
    ],
  },
  'web-platforms': {
    how: [
      'Architecture first: we design for the load, security and change you will face in three years, not just launch day. Then front end and back end are built together with the integrations your business depends on.',
      'Security is designed in: least-privilege access, encryption, audit trails, and testing before every release.',
      'We host, monitor and support the platform, or hand it to your team with documentation. Either way the code and accounts are yours.',
    ],
    example: 'WBK needed a storefront that could handle an unusually broad catalogue and trade customers. We rebuilt it on a headless platform with search that understands how customers actually describe products. Online conversion rose by more than a quarter after launch.',
    faq: [
      { q: 'How much does a custom web platform cost?', a: 'Scoped and quoted as a fixed price with milestone billing. Ten to twenty-four weeks is typical for a first release, with ongoing support available under a retainer.' },
      { q: 'Can you integrate with our existing systems?', a: 'Yes. Integrations with CRMs, accounts packages, ERPs and legacy systems are part of most platform builds we do.' },
      { q: 'Which technologies do you use?', a: 'The right ones for the job. For the web we favour Astro, Nuxt and Next with a headless CMS; for back ends, whatever your integrations and team can support long term.' },
      { q: 'Can you take over an existing platform?', a: 'Yes. We start with an audit and are honest about whether to improve or replace.' },
      { q: 'What about ongoing costs?', a: 'We design for low running costs and tell you what they will be before you commit.' },
    ],
  },
  'marketing-websites': {
    how: [
      'We model your content first so the CMS fits how your marketing team actually works, then design a system of components rather than a set of pages.',
      'The site is built to be fast, accessible and findable by search engines and AI engines alike: structured data, clean markup, an llms.txt file and Core Web Vitals in the green.',
      'Editors publish without a developer. We provide training and a support retainer if you want one.',
    ],
    example: 'A food brand wanted a marketing site and a loyalty platform that felt like one thing. We delivered a headless-CMS site with a 98 Lighthouse performance score and a loyalty account area, and repeat purchases rose by two fifths.',
    faq: [
      { q: 'How much does a headless CMS website cost?', a: 'Fixed price after a short scoping conversation. Eight to fourteen weeks is typical, including content modelling, design system and CMS training.' },
      { q: 'Will the site be fast and accessible?', a: 'Yes. We build to Core Web Vitals and WCAG standards as a matter of course, and we test against them before launch. Our own site scores 100 on Google’s accessibility and SEO audits.' },
      { q: 'Which CMS do you recommend?', a: 'It depends on your team. We work with several headless options and will recommend based on how you publish, not on a partner deal.' },
      { q: 'Will it rank?', a: 'It will be technically ahead of almost everything in your sector. Rankings also depend on authority and content, which we can help with.' },
      { q: 'How long does a site take?', a: 'Eight to fourteen weeks.' },
    ],
  },
  'design-systems': {
    how: [
      'We audit what exists across your products and agree the foundations: colour, type, spacing, accessibility rules.',
      'The system is built twice, in Figma for designers and in code for engineers, and kept in sync, with documentation that explains how to use each component and why.',
      'Governance keeps it alive: who can add a component, how changes are reviewed, and how teams adopt it.',
    ],
    example: 'A streaming service with a dozen squads shipping UI independently had drift on every platform. A design system with tokens, a Figma library and a coded component library cut duplicated UI work by more than half.',
    faq: [
      { q: 'What is a design system?', a: 'A shared set of design tokens, components and rules, built in Figma and in code, that keeps every product consistent and lets teams build faster without reinventing UI.' },
      { q: 'How much does a design system cost?', a: 'Fixed price for foundations and a first component library, typically six to twelve weeks, then optional support as it grows.' },
      { q: 'We are not a big company. Do we need one?', a: 'If you have more than one product or more than one team touching the UI, yes, in proportion. A small system saves more than it costs within a year.' },
      { q: 'Do you work with our designers?', a: 'That is the normal arrangement. We build the system; your designers own the output.' },
      { q: 'How long does it take?', a: 'Six to twelve weeks for foundations and a first component library.' },
    ],
  },
  'digital-branding': {
    how: [
      'Brand strategy comes first: who you are for, what you stand for, how you sound. Then identity and motion are designed for screens first, because that is where most people will meet you.',
      'Everything is delivered as a system: guidelines, templates and assets your team can apply without us.',
      'Where a product exists, the brand and the product are designed together so they feel like one thing.',
    ],
    example: 'A business services firm with a strong reputation and a dated identity needed to look like the firm it had become. Eight weeks produced a new identity, tone of voice, motion language and a launch toolkit, applied first to its website and proposals.',
    faq: [
      { q: 'How much does digital branding cost?', a: 'Fixed price for a six-to-ten-week engagement covering strategy, identity, motion and guidelines, agreed before we start.' },
      { q: 'Can you evolve our existing brand rather than replace it?', a: 'Yes. Where the name and logo carry equity we usually evolve the identity and modernise the system around it.' },
      { q: 'Can you work with our existing brand?', a: 'Yes. Many engagements evolve rather than replace, especially where the name and logo carry equity.' },
      { q: 'Do you do print?', a: 'We design screen-first and provide print-ready assets where needed. Large print campaigns are better handled by a specialist.' },
      { q: 'How long does it take?', a: 'Six to ten weeks.' },
    ],
  },
};
