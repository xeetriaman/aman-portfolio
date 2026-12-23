export const profile = {
  name: "Aman Chhetri",
  role: "Data analyst and developer",
  headline: "Data Analyst | Python, SQL, R | Master of Data Science",
  lede:
    "Master of Data Science student at Macquarie University. I clean, analyse and explain data with Python, SQL and R, and I build the web apps that put it in front of people.",
  about:
    "I came to data science from software development. During my Bachelor of Computer Science and Information Technology in Nepal I built full-stack web applications, then moved into data work as a Python and Data Science intern, automating data preparation and checking data quality with Pandas, NumPy and SQL. Now in my Master of Data Science at Macquarie University, I'm building on that with statistics, databases and machine learning, and I'm looking for internships and entry-level roles in data analysis or development.",
  email: "amanchhetri.aus@gmail.com",
  linkedin: "https://www.linkedin.com/in/amanchhetri7",
  github: "https://github.com/xeetriaman",
  resume: "/Aman_Chhetri_Resume.pdf",
  location: "Hurstville, Sydney",
};

export const skills: { group: string; items: string[] }[] = [
  { group: "Data analysis", items: ["Python", "Pandas", "NumPy", "scikit-learn", "Matplotlib", "R", "R Markdown", "Data cleaning", "EDA", "Statistics", "Excel"] },
  { group: "Databases", items: ["SQL", "MySQL", "PostgreSQL", "MongoDB", "Relational design"] },
  { group: "Web development", items: ["React", "Next.js", "TypeScript", "Node.js", "Express", "REST APIs", "HTML/SCSS", "Tailwind"] },
  { group: "Tools", items: ["Git", "GitHub", "Jupyter", "VS Code", "Figma", "C"] },
];

/** What I can do for a team, each backed by a project that shows it. */
export const strengths: { title: string; text: string; proof: { label: string; href: string } }[] = [
  {
    title: "Clean, join and check messy data",
    text: "I turn raw exports into tidy tables with Python and SQL, and test the cleaning rules so mistakes are caught before they reach a report.",
    proof: { label: "210,551 sale records cleaned to 37,910 Sydney house sales", href: "/projects/sydney-house-prices" },
  },
  {
    title: "Answer questions fairly",
    text: "I compare like with like and say how sure a number is, so a result holds up when someone asks how it was worked out.",
    proof: { label: "A promotion gap traced to where women work, checked in a second year", href: "/projects/women-promotion-gap" },
  },
  {
    title: "Forecast and model against a baseline",
    text: "Every model is tested on data it has not seen and has to beat a simple baseline before I report it.",
    proof: { label: "NSW retail forecast a year ahead at 3.73% error, against 6.41%", href: "/projects/nsw-retail-forecast" },
  },
  {
    title: "Put results in front of people",
    text: "I build dashboards and web apps in React and Next.js, so a team can open the numbers and explore them for themselves.",
    proof: { label: "A live IPL win-probability calculator", href: "/projects/ipl" },
  },
];

export type Job = { when: string; title: string; org: string; points: string[] };

export const experience: Job[] = [
  {
    when: "Jul – Sep 2025",
    title: "Python & Data Science Intern",
    org: "Panacea Solutions",
    points: [
      "Built Python scripts that automated repetitive data cleaning and formatting work.",
      "Improved data accuracy by validating, cleaning and transforming datasets with Pandas and NumPy.",
      "Wrote SQL queries to extract, filter and join data from relational databases for analysis.",
    ],
  },
  {
    when: "Apr – Jun 2025",
    title: "React Developer Intern",
    org: "Ripplebytes, Kathmandu",
    points: [
      "Helped deliver an e-commerce website, building product, detail and cart pages in Next.js, React and TypeScript.",
      "Created reusable UI components and connected pages to backend APIs for live product data.",
    ],
  },
  {
    when: "Dec 2024 – Feb 2025",
    title: "Frontend Web Developer Intern",
    org: "Laxmi Soft Pvt. Ltd., Kathmandu",
    points: [
      "Turned Figma designs into responsive HTML and SCSS for hotel, evaluation and municipality management systems.",
      "Built dashboards, forms and navigation components and tested them across devices.",
    ],
  },
];

export type Project = {
  title: string;
  summary: string;
  stack: string[];
  status?: "in-progress";
  /** Headline number for data projects, copied from the project's outputs. */
  result?: { value: string; label: string };
  links?: { label: string; href: string }[];
};

// New data projects get added to the top of this list as they ship.
export const projects: Project[] = [
  {
    title: "What Stops NSW Parents Using Childcare? A Choice Survey Analysis, 2023",
    result: { value: "34.9%", label: "of the time parents picked high out-of-pocket costs as the biggest of nine barriers" },
    summary:
      "Market research on NSW Treasury's 2023 survey of 2,015 parents of young children: best-worst scaling in SQL ranks 28 barriers to formal childcare, and a conditional logit choice model weighs the features of competing government plans, tested on parents it never saw. Cost is the biggest barrier by far, any daily subsidy lifts a plan about as much at $5 as at $40, and care outside normal hours matters as much as money.",
    stack: ["Python", "SQL", "Market research", "Best-worst scaling", "Choice modelling"],
    links: [
      { label: "Open dashboard", href: "/projects/nsw-childcare-barriers" },
      { label: "Code and SQL", href: "https://github.com/xeetriaman/data-projects/tree/main/nsw-childcare-barriers" },
    ],
  },
  {
    title: "NSW Open Data Governance Audit, 2026",
    result: { value: "1.0%", label: "of 17,229 NSW datasets pass all six governance rules; 9.5% are machine-readable" },
    summary:
      "A data governance audit of every dataset in the data.nsw.gov.au catalogue, with six metadata rules and a freshness check written in SQL and scored by agency. Half the catalogue is PDF publications, licences are mostly unstated, and 101 of 106 file datasets promising daily to monthly updates were overdue.",
    stack: ["Python", "SQL", "Data governance", "Metadata", "Data quality"],
    links: [
      { label: "Open dashboard", href: "/projects/nsw-open-data-governance" },
      { label: "Code and SQL", href: "https://github.com/xeetriaman/data-projects/tree/main/nsw-open-data-governance" },
    ],
  },
  {
    title: "Opal Patronage Recovery: A PySpark Pipeline, 2016–2026",
    result: { value: "99.1%", label: "of pre-COVID trips across the network, but trains 87.2% and buses 80.7%" },
    summary:
      "A PySpark pipeline that cleans ten years of Opal trip counts for train, metro, bus, ferry and light rail into bronze, silver and gold Parquet layers, with data quality checks in Spark SQL. The network is back to 99.1% of its pre-COVID trips only because metro and light rail grew; school student trips are at 59.2%.",
    stack: ["Python", "PySpark", "Spark SQL", "Parquet", "Data engineering"],
    links: [
      { label: "Open dashboard", href: "/projects/opal-patronage-recovery" },
      { label: "Code and SQL", href: "https://github.com/xeetriaman/data-projects/tree/main/opal-patronage-recovery" },
    ],
  },
  {
    title: "Sydney Fuel Prices: ETL Pipeline and Warehouse, 2026",
    result: { value: "0.36¢", label: "a litre between the cheapest and dearest weekday, against 9.9¢ between brands" },
    summary:
      "An ETL pipeline that loads 1,376,013 NSW FuelCheck price changes from twelve mixed CSV and Excel files into a SQLite star schema, with six data quality checks on every load. The day of the week moved Sydney U91 prices by only 0.36 cents a litre and no timing rule beat a fixed weekly fill, while the cheapest station in a postcode was a median 6.5 cents below average.",
    stack: ["Python", "SQL", "ETL", "Data warehousing", "Data quality"],
    links: [
      { label: "Open dashboard", href: "/projects/sydney-fuel-prices" },
      { label: "Code and SQL", href: "https://github.com/xeetriaman/data-projects/tree/main/sydney-fuel-prices" },
    ],
  },
  {
    title: "Women's Promotion Gap in Australian Workplaces, 2024–25",
    result: { value: "0.975", label: "women promoted per man at the same employer (pooled: 0.91)" },
    summary:
      "WGEA data for 8,115 employers and 5.24 million staff, analysed in SQL and Python. Pooled, women were promoted into management at 0.91 times the rate of men, but against men at the same employer the ratio is 0.975, so most of the gap comes from where women work; finance still shows a clear same-employer gap (0.79).",
    stack: ["Python", "SQL", "pandas", "Statistics", "Workforce analytics"],
    links: [
      { label: "Open dashboard", href: "/projects/women-promotion-gap" },
      { label: "Code and SQL", href: "https://github.com/xeetriaman/data-projects/tree/main/women-promotion-gap" },
    ],
  },
  {
    title: "NSW Retail Sales Forecast, 2010–2025",
    result: { value: "3.73%", label: "average forecast error a year ahead, against 6.41% for the baseline" },
    summary:
      "Fifteen years of ABS monthly retail turnover for NSW by store type, analysed in SQL and forecast a year ahead with Holt-Winters. Backtested over three years, it averaged 3.73% error against 6.41% for a same-month-last-year baseline, and 1.41% for total retail.",
    stack: ["Python", "SQL", "pandas", "statsmodels", "Forecasting"],
    links: [
      { label: "Open dashboard", href: "/projects/nsw-retail-forecast" },
      { label: "Code and SQL", href: "https://github.com/xeetriaman/data-projects/tree/main/nsw-retail-forecast" },
    ],
  },
  {
    title: "Sydney House Price Model, 2018",
    result: { value: "13.1%", label: "typical price error on later sales, against 14.7% for the baseline" },
    summary:
      "Cleaned 210,551 NSW Valuer General sale records to 37,910 Sydney house sales, tracked a 12% price fall through 2018 in SQL, and tested price models on later sales: gradient boosting beat the suburb-median baseline (13.1% vs 14.7% typical error).",
    stack: ["Python", "SQL", "pandas", "scikit-learn", "Machine learning"],
    links: [
      { label: "Open dashboard", href: "/projects/sydney-house-prices" },
      { label: "Code and SQL", href: "https://github.com/xeetriaman/data-projects/tree/main/sydney-house-prices" },
    ],
  },
  {
    title: "IPL Match Analytics, 2008–2026",
    result: { value: "80%", label: "of chases called correctly after 10 overs" },
    summary:
      "What decides a T20 match? Analysed all 1,243 IPL matches ball by ball with Python and SQL, found the toss barely matters, and built a live win-probability model that calls 80% of chases correctly after 10 overs.",
    stack: ["Python", "SQL", "pandas", "scikit-learn", "Data visualisation"],
    links: [
      { label: "Open dashboard", href: "/projects/ipl" },
      { label: "Code and SQL", href: "https://github.com/xeetriaman/data-projects/tree/main/ipl-match-analytics" },
    ],
  },
  {
    title: "Doctor Appointment Booking Platform",
    summary: "Full-stack booking app with patient and doctor dashboards, appointments, reviews and secure JWT login.",
    stack: ["React", "Node.js", "Express", "MongoDB"],
    links: [
      { label: "Live demo", href: "https://doctor-appointment-xi-kohl.vercel.app" },
      { label: "Frontend code", href: "https://github.com/xeetriaman/Doctor-Appointment-Project-Frontend" },
      { label: "Backend code", href: "https://github.com/xeetriaman/Doctor-Appointment-Project-Backend" },
    ],
  },
  {
    title: "Tour Booking Web App",
    summary: "Tour listings, bookings, reviews and user accounts in a React front end with an Express and MongoDB back end.",
    stack: ["React", "Express", "MongoDB"],
    links: [
      { label: "Live demo", href: "https://merntour.vercel.app" },
      { label: "Frontend code", href: "https://github.com/xeetriaman/Tour-Booking-Project-Frontend" },
      { label: "Backend code", href: "https://github.com/xeetriaman/Tour-Booking-Project-Backend" },
    ],
  },
];

export const education = [
  { degree: "Master of Data Science", school: "Macquarie University, Sydney", when: "2026 – expected Jun 2028" },
  {
    degree: "BSc Computer Science & Information Technology",
    school: "Himalaya College of Engineering (Tribhuvan University), Nepal",
    when: "Completed 2024",
  },
];

export const certifications = [
  "IBM Data Science Professional Certificate (in progress)",
  "Python and Data Science Training",
  "MERN Stack Development Training",
];
