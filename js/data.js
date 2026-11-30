// ==================== APP STATE ====================
    const ACCOUNTS_KEY = 'kbu_copilot_accounts_v1';
    const ACTIVE_ACCT_KEY = 'kbu_copilot_active_account_v1';

    const state = {
      activeView: 'overview',
      accounts: [],
      currentUser: null,
      lang: 'EN',
      quoteIndex: 0,
      internFilter: 'all',
      internSort: 'match',
      courseTopic: 'All',
      courseHours: 48,
      isPremium: false,
      testimonials: [
        { initials: 'PP', quote: '“Matches my skills with a 3-credit internship instantly! Best AI campus buddy.”', author: '— Phrom, CS Student · Kasem Bundit University' },
        { initials: 'TZ', quote: '“Our team audited INT-302 credits and generated bilingual cover letters in under 2 minutes.”', author: '— Phone Tay Za, International Program · KBU' },
        { initials: 'NA', quote: '“The CV optimizer bumped my ATS score from 68% to 94% before my Agoda interview.”', author: '— Nattapong, Software Engineering · KBU' },
        { initials: 'SR', quote: '“Having registrar rules, courses, and saved textbooks in one portal saves hours every week.”', author: '— Siriporn, Digital Media · KBU' },
        { initials: 'AS', quote: '“PromptPay semester billing and instant official receipts make everything effortless.”', author: '— Abdulaziz, Product Track · KBU' }
      ],
      internships: [
        { id: 'tc', code: 'TC', title: 'Frontend & AI Intern', company: 'TechCorp TH', location: 'Bangkok, Sathorn (Hybrid)', match: 95, stipend: 18000, credit: true, hybrid: true, perks: ['฿18,000 / month', '3-Credit Certified', 'M3 MacBook Provided'], tags: ['React', 'TypeScript', 'Tailwind', 'Python'], desc: 'Collaborate with senior software architects building responsive enterprise generative interfaces and React dashboards.' },
        { id: 'bf', code: 'BF', title: 'Data Analytics Intern', company: 'Bangkok FinTech', location: 'BTS Asok Concourse (Hybrid)', match: 94, stipend: 14000, credit: true, hybrid: true, perks: ['฿14,000 / month', 'Faculty Fast-Track', 'Kasem Partner'], tags: ['Python', 'SQL', 'Tableau', 'PostgreSQL'], desc: 'Work with financial transactional data lakes and transform raw customer telemetry using SQL warehouse pipelines.' },
        { id: 'ds', code: 'DS', title: 'Full-Stack Web Intern', company: 'Digital Studio TH', location: 'Silom, Bangkok (On-site)', match: 92, stipend: 12000, credit: false, hybrid: false, perks: ['฿12,000 / month', 'Flexible Studio Hours', 'Mentor Assigned'], tags: ['React', 'Node.js', 'MongoDB', 'Figma'], desc: 'Develop interactive microsites and headless commerce solutions for regional consumer brands.' },
        { id: 'cl', code: 'CL', title: 'AI Prompt & QA Engineer Intern', company: 'Cloud AI Labs', location: 'Fully Remote / TH Timezone', match: 91, stipend: 16000, credit: true, hybrid: true, perks: ['฿16,000 / month', 'Faculty Capstone Ready', 'AI Credits Included'], tags: ['Python', 'LLM API', 'React', 'CI/CD'], desc: 'Execute automated benchmarking suites on bilingual Thai/English LLMs and evaluate reasoning accuracy.' }
      ],
      courses: [
        { id: 'cs101', code: 'KBU · CS101', title: 'Python for Beginners', topic: 'Programming', level: 'Beginner', hours: '8 Hours', lessons: '24 Lessons', progress: 75, bookmarked: true, desc: 'Master fundamental syntax, control flows, data structures, and automation scripts.' },
        { id: 'sec204', code: 'KBU · SEC204', title: 'Introduction to Cybersecurity', topic: 'Cybersecurity', level: 'Beginner', hours: '12 Hours', lessons: '30 Lessons', progress: 25, bookmarked: false, desc: 'Understand threat modeling, modern cryptography, digital defenses, and OWASP security.' },
        { id: 'dev308', code: 'KBU · DEV308', title: 'Full Stack Web Development', topic: 'Web Development', level: 'Intermediate', hours: '20 Hours', lessons: '40 Lessons', progress: 0, bookmarked: false, desc: 'Build resilient cloud architecture, reactive frontends, REST APIs, and production deployments.' },
        { id: 'net210', code: 'KBU · NET210', title: 'Networking Fundamentals', topic: 'Networking', level: 'Intermediate', hours: '10 Hours', lessons: '18 Lessons', progress: 40, bookmarked: false, desc: 'Deep dive into TCP/IP, routing protocols, DNS, and enterprise campus network security.' },
        { id: 'dat302', code: 'KBU · DAT302', title: 'SQL & Database Management', topic: 'Data Analytics', level: 'Beginner', hours: '6 Hours', lessons: '16 Lessons', progress: 60, bookmarked: true, desc: 'Design normalized relational schemas, indexing strategies, and analytical SQL queries.' },
        { id: 'ai401', code: 'KBU · AI401', title: 'Applied Generative AI & Agents', topic: 'Programming', level: 'Intermediate', hours: '14 Hours', lessons: '22 Lessons', progress: 15, bookmarked: true, desc: 'Build tool-using AI assistants, RAG pipelines, and structured evaluation harnesses.' }
      ],
      books: [
        { id: 'b1', category: 'Programming', title: 'Python Crash Course', author: 'Eric Matthes', progress: 65, chapter: 'Chapter 14: Scoring & Testing', color: 'bg-gold' },
        { id: 'b2', category: 'Cybersecurity', title: 'Cybersecurity Essentials', author: 'Charles J. Brooks', progress: 30, chapter: 'Module 5: Applied Cryptography', color: 'bg-espresso text-gold' },
        { id: 'b3', category: 'Networking', title: 'Computer Networking', author: 'James Kurose', progress: 0, chapter: 'New Addition · Ready to start', color: 'bg-cream2' },
        { id: 'b4', category: 'Linux', title: 'The Linux Command Line', author: 'William Shotts', progress: 85, chapter: 'Chapter 28: Shell Scripting', color: 'bg-goldSoft' },
        { id: 'b5', category: 'Data Analytics', title: 'Data Analytics Fundamentals', author: 'KBU Academic Press', progress: 45, chapter: 'Part III: Descriptive Statistics', color: 'bg-cream2' },
        { id: 'b6', category: 'Web Dev', title: 'Eloquent JavaScript', author: 'Marijn Haverbeke', progress: 20, chapter: 'Chapter 5: Higher-Order Functions', color: 'bg-gold' }
      ],
      invoices: [
        { id: 'TXN-991', desc: 'Premium AI Plan · Fall Term', date: 'Nov 20, 2026', amount: '฿199.00', status: 'PAID' },
        { id: 'TXN-992', desc: 'Express CV Review Service', date: 'Nov 15, 2026', amount: '฿49.00', status: 'PAID' },
        { id: 'TXN-984', desc: 'Student Base Enrollment Allotment', date: 'Nov 01, 2026', amount: '฿0.00', status: 'FREE' }
      ]
    };
