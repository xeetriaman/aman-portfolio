export const profile = {
  name: "Aman Chhetri",
  role: "Data analyst and developer",
  headline: "Junior Data Analyst | SQL, Python, R | Master of Data Science student",
  lede:
    "Master of Data Science student at Macquarie University. I clean, analyse and explain data with Python, SQL and R, and I build the web apps that put it in front of people.",
  about:
    "I came to data science from software development. During my Bachelor of Computer Science and Information Technology in Nepal I built full-stack web applications, then moved into data work as a Python and Data Science intern, automating data preparation and checking data quality with Pandas, NumPy and SQL. Now in my Master of Data Science at Macquarie University, I'm building on that with statistics, databases and machine learning, and I'm looking for internships and entry-level roles in data analysis or development.",
  email: "amanchhetri.aus@gmail.com",
  linkedin: "https://www.linkedin.com/in/amanchhetri7",
  github: "https://github.com/xeetriaman",
  resume: "/Aman_Chhetri_Resume.pdf",
  location: "Hurstville, Sydney",
  resumeSummary:
    "Master of Data Science student at Macquarie University with three internships across data and web development. I build tested SQL and Python pipelines on large Australian public datasets and turn the results into clear findings and interactive dashboards. Looking for a junior data analyst, BI or data internship role in Sydney.",
  availability: "International student, available 24 hours a week in semester and full-time in university breaks. 1 week's notice.",
};

export const skills: { group: string; items: string[] }[] = [
  { group: "Data analysis", items: ["Python", "Pandas", "NumPy", "R", "R Markdown", "Matplotlib", "Excel", "Data cleaning", "Dashboards"] },
  { group: "Statistics and modelling", items: ["scikit-learn", "statsmodels", "Forecasting", "Regression", "Model validation"] },
  { group: "SQL and data engineering", items: ["SQL", "PySpark", "Spark SQL", "ETL pipelines", "Data quality checks", "MySQL", "PostgreSQL", "SQLite"] },
  { group: "Web development", items: ["React", "Next.js", "TypeScript", "Node.js", "Express", "REST APIs", "MongoDB"] },
  { group: "Tools", items: ["Git", "GitHub", "pytest", "Jupyter"] },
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
  /** Kept in full at the top of the resume, ahead of newer projects. */
  featured?: true;
  /** Resume bullets, two lines each at most. Without them the resume uses the summary, so a new project always appears. */
  resume?: string[];
};

// New data projects get added to the top of this list as they ship.
// The resume PDF is rebuilt from this list on every build (scripts/build-resumes.mjs).
export const projects: Project[] = [
  {
    title: "NSW Council Finances: Deficits and Financial Health, 2019-20 to 2025-26",
    result: { value: "73.0%", label: "of NSW councils ran an operating deficit in 2024-25; nine did in all seven years" },
    summary:
      "Financial ratio analysis of all 128 NSW councils over seven years of Office of Local Government data, with operating margins, grant dependence and asset renewal measured against OLG benchmarks in SQL. Large rural councils run deficits most often, in 2025-26 only 23.6% renewed assets as fast as they wore out, and a backtested model of next year's deficit did not beat \"same as last year\".",
    resume: [
      "Analysed seven years of financial data for all 128 NSW councils in SQL and Python, finding 73.0% ran an operating deficit in 2024-25 and nine were in deficit every year.",
      "Backtested a logistic regression for next year's deficit against a \"same as last year\" baseline over three years (66.1% vs 66.5% correct) and reported that it did not beat it.",
    ],
    stack: ["Python", "SQL", "Financial analysis", "Financial ratios", "scikit-learn"],
    links: [
      { label: "Open dashboard", href: "/projects/nsw-council-finances" },
      { label: "Code and SQL", href: "https://github.com/xeetriaman/data-projects/tree/main/nsw-council-finances" },
    ],
  },
  {
    title: "What Stops NSW Parents Using Childcare? A Choice Survey Analysis, 2023",
    result: { value: "34.9%", label: "of the time parents picked high out-of-pocket costs as the biggest of nine barriers" },
    summary:
      "Market research on NSW Treasury's 2023 survey of 2,015 parents of young children: best-worst scaling in SQL ranks 28 barriers to formal childcare, and a conditional logit choice model weighs the features of competing government plans, tested on parents it never saw. Cost is the biggest barrier by far, any daily subsidy lifts a plan about as much at $5 as at $40, and care outside normal hours matters as much as money.",
    resume: [
      "Analysed a NSW Treasury survey of 2,015 parents in SQL and Python, ranking 28 barriers to childcare; out-of-pocket cost came out as the biggest.",
      "Built a choice model that beat the best simple rule on unseen parents (40.4% vs 37.5%) and found a $5 daily subsidy worked about as well as $40.",
    ],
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
    resume: [
      "Audited all 17,229 datasets in the NSW Government open data catalogue against six metadata rules in SQL; only 1.0% passed them all.",
      "Built a tested Python pipeline that flagged 101 of 106 regularly updated datasets as overdue and found 467 that one fix would make compliant.",
    ],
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
    featured: true,
    resume: [
      "Built a PySpark and Spark SQL pipeline that cleans 143,956 Transport for NSW trip records into bronze, silver and gold Parquet layers, with automated data quality checks and unit tests.",
      "Found that trips are back to 99.1% of pre-COVID levels only because metro and light rail grew; trains sit at 87.2% and buses at 80.7%.",
    ],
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
    featured: true,
    resume: [
      "Built a Python and SQL ETL pipeline that loads 1.38 million price changes from 12 mixed CSV and Excel files into a star schema, with 6 data quality checks that stop a bad load.",
      "Showed that choosing the cheapest station in a postcode saves a median 6.5c a litre (about $169 a year), while timing the fill-up saves almost nothing.",
    ],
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
    resume: [
      "Analysed 2024–25 WGEA data for 8,115 Australian employers (5.24M staff) in SQL and Python, showing women were promoted into management at 0.91x the rate of men pooled but 0.975x (95% CI 0.94–1.01) against men at the same employer, using Mantel-Haenszel ratios with employer-level bootstrap intervals.",
      "Validated the findings on a second year of WGEA data (2023–24, 7,201 employers): the same-employer resignation ratio held at 1.03 (vs 1.02), and the pooled promotion gap (0.96 and 0.90) disappeared at the same employer (1.08 and 1.03) in both years.",
    ],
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
    featured: true,
    resume: [
      "Forecast NSW retail turnover a year ahead from 15 years of ABS data with Holt-Winters; backtested over three years, it averaged 3.73% error against 6.41% for the baseline.",
      "Analysed sales by store type with SQL window functions, showing a 70.9% December lift for department stores.",
    ],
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
    resume: [
      "Cleaned 210,551 NSW Valuer General sale records down to 37,910 Sydney house sales with Python and pandas.",
      "Built a gradient boosting price model that beat the suburb-median baseline on later sales (13.1% vs 14.7% typical error).",
    ],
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
    resume: [
      "Turned 1,243 ball-by-ball match files into a clean dataset with Python and analysed it in SQL: the toss winner wins only 51% of matches.",
      "Built a live win-probability model that calls 80% of chases correctly after 10 overs on unseen seasons, and published an interactive dashboard.",
    ],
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
  { degree: "Master of Data Science", school: "Macquarie University, Sydney", when: "2026 – expected Jun 2028", units: "Database Systems, Statistical Methods for Data Science, Foundations of Computer Programming (Python)" },
  {
    degree: "BSc Computer Science & Information Technology",
    school: "Himalaya College of Engineering (Tribhuvan University), Nepal",
    when: "2024",
  },
];

export const certifications = [
  "Python and Data Science Training",
  "MERN Stack Development Training",
];
