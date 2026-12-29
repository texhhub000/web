"use client";

import { type FormEvent, type ReactNode, useEffect, useMemo, useState } from "react";
import { Job, seedJobs } from "@/lib/jobs";

type Portal = "jobs" | "employer" | "admin";
type Application = {
  id: string;
  jobId: string;
  candidate: string;
  jobTitle: string;
  company: string;
  status: string;
  createdAt: string;
  email?: string;
  interviewAt?: string;
};
type ReviewItem = {
  id: string;
  name: string;
  task: string;
  time: string;
  status: "Pending" | "Approved" | "Changes requested";
};

const categories = [
  { icon: "✦", name: "Customer support", count: "2.4k jobs", color: "lavender" },
  { icon: "↗", name: "Sales & marketing", count: "1.8k jobs", color: "peach" },
  { icon: "⌘", name: "IT & software", count: "1.2k jobs", color: "blue" },
  { icon: "◷", name: "Data entry", count: "960 jobs", color: "mint" },
  { icon: "♡", name: "Human resources", count: "640 jobs", color: "pink" },
  { icon: "＋", name: "View all categories", count: "50+ categories", color: "butter" },
];
const popularLocations = ["Mumbai", "Bengaluru", "Delhi NCR", "Pune", "Hyderabad"];
const initialReviews: ReviewItem[] = [
  { id: "review-aster", name: "Aster Labs", task: "Company verification", time: "2 hours ago", status: "Pending" },
  { id: "review-bright", name: "Bright Path Retail", task: "Company verification", time: "5 hours ago", status: "Pending" },
  { id: "review-marketing", name: "Marketing Associate", task: "Job listing review", time: "Yesterday", status: "Pending" },
  { id: "review-data", name: "Remote Data Entry", task: "Job listing review", time: "Yesterday", status: "Pending" },
];
const careerGuides = [
  { category: "RESUME", title: "Make your resume work harder", read: "5 min read", body: "Lead with the experience most relevant to the role. Keep your summary specific, use clear action words, and quantify your impact wherever you can. A clean one-page resume is often easier for busy recruiters to scan." },
  { category: "INTERVIEWS", title: "Walk into your next interview with confidence", read: "7 min read", body: "Read about the company, prepare a few thoughtful questions, and practise concise examples of your work. For experience questions, explain the situation, your action, and the result. Remember: an interview is a conversation, not an exam." },
  { category: "JOB SEARCH", title: "A smarter, calmer job search", read: "4 min read", body: "Set a realistic weekly routine, save roles that genuinely fit, and tailor your application to the job description. Track where you applied and follow up politely. Small, consistent steps beat sending the same application everywhere." },
];

function readStored<T>(key: string, fallback: T): T {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

function Icon({
  name,
  size = 18,
}: {
  name: "search" | "pin" | "bookmark" | "briefcase" | "arrow" | "close" | "plus" | "spark" | "menu" | "check" | "bell" | "users" | "chart" | "clock" | "external" | "filter";
  size?: number;
}) {
  const paths: Record<typeof name, ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    bookmark: <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z" />,
    briefcase: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    plus: <><path d="M12 5v14m-7-7h14" /></>,
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6-7.9a4 4 0 0 1 0 7.8M20 15a4 4 0 0 1 2 3.5V21" /></>,
    chart: <><path d="M3 3v18h18M18 17V9m-5 8V5m-5 12v-5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    external: <><path d="M14 3h7v7m-1-6-9 9" /><path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6" /></>,
    filter: <><path d="M4 7h16M7 12h10m-7 5h4" /></>,
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

type ChartRange = "7D" | "30D" | "90D";

const chartRanges: Record<ChartRange, {
  labels: string[];
  current: number[];
  previous: number[];
  total: string;
  growth: string;
}> = {
  "7D": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    current: [26, 42, 34, 57, 48, 73, 89],
    previous: [17, 29, 25, 38, 42, 48, 58],
    total: "438",
    growth: "+24.8%",
  },
  "30D": {
    labels: ["1", "4", "7", "10", "13", "16", "19", "22", "25", "28", "31"],
    current: [22, 30, 25, 43, 38, 51, 47, 65, 58, 76, 88],
    previous: [15, 23, 20, 32, 30, 42, 39, 48, 52, 60, 67],
    total: "1,842",
    growth: "+18.2%",
  },
  "90D": {
    labels: ["Oct", "Oct", "Nov", "Nov", "Nov", "Dec", "Dec", "Dec", "Dec", "Jan", "Jan", "Jan"],
    current: [18, 24, 22, 34, 31, 44, 41, 58, 54, 72, 67, 91],
    previous: [12, 19, 17, 25, 29, 35, 33, 42, 46, 53, 56, 64],
    total: "4,926",
    growth: "+31.6%",
  },
};

function ActivityChart({ portal }: { portal: "employer" | "admin" }) {
  const [range, setRange] = useState<ChartRange>("7D");
  const data = chartRanges[range];
  const left = 48;
  const right = 714;
  const top = 14;
  const bottom = 148;
  const pointsFor = (values: number[]) =>
    values.map((value, index) => ({
      x: left + (index * (right - left)) / (values.length - 1),
      y: bottom - (value / 100) * (bottom - top),
      value,
      label: data.labels[index],
    }));
  const currentPoints = pointsFor(data.current);
  const previousPoints = pointsFor(data.previous);
  const lineFor = (points: { x: number; y: number }[]) =>
    points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`).join(" ");
  const currentLine = lineFor(currentPoints);
  const previousLine = lineFor(previousPoints);
  const areaPath = `${currentLine} L${right},${bottom} L${left},${bottom} Z`;
  const labelIndexes = new Set([0, Math.round((data.labels.length - 1) / 2), data.labels.length - 1]);
  const metric = portal === "employer" ? "applications" : "new members";

  return (
    <section className="activity-chart dashboard-panel" aria-labelledby="activity-chart-title">
      <div className="chart-header">
        <div>
          <div className="eyebrow"><span className="eyebrow-dot" /> PLATFORM PULSE</div>
          <h2 id="activity-chart-title">{portal === "employer" ? "Applications over time" : "Marketplace growth"}</h2>
          <p>{portal === "employer" ? "See when candidates are finding your roles." : "A snapshot of activity across the community."}</p>
        </div>
        <div className="chart-periods" role="group" aria-label="Select chart period">
          {(["7D", "30D", "90D"] as const).map((period) => (
            <button
              aria-pressed={range === period}
              className={range === period ? "chart-period active" : "chart-period"}
              key={period}
              onClick={() => setRange(period)}
            >
              {period}
            </button>
          ))}
        </div>
      </div>
      <div className="chart-summary">
        <strong>{data.total}</strong>
        <span>{metric} in the last {range === "7D" ? "7 days" : range === "30D" ? "30 days" : "90 days"}</span>
        <b><Icon name="arrow" size={13} /> {data.growth}</b>
      </div>
      <div className="chart-plot">
        <svg
          aria-label={`${data.total} ${metric}, ${data.growth} compared with the previous period`}
          className="activity-svg"
          preserveAspectRatio="none"
          role="img"
          viewBox="0 0 740 190"
        >
          <defs>
            <linearGradient id={`chart-line-${portal}`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#8076f3" />
              <stop offset="100%" stopColor="#38a8ae" />
            </linearGradient>
            <linearGradient id={`chart-fill-${portal}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#7268ed" stopOpacity=".2" />
              <stop offset="100%" stopColor="#7268ed" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 25, 50, 75, 100].map((tick) => {
            const y = bottom - (tick / 100) * (bottom - top);
            return <g key={tick}><line className="chart-gridline" x1={left} x2={right} y1={y} y2={y} /><text className="chart-axis-label" textAnchor="end" x={left - 10} y={y + 3}>{tick}</text></g>;
          })}
          <path className="chart-area" d={areaPath} fill={`url(#chart-fill-${portal})`} />
          <path className="chart-previous-line" d={previousLine} />
          <path className="chart-current-line" d={currentLine} stroke={`url(#chart-line-${portal})`} />
          {currentPoints.map((point, index) => (
            <g key={`${point.label}-${index}`}>
              <circle className="chart-point-halo" cx={point.x} cy={point.y} r="7" />
              <circle className="chart-point" cx={point.x} cy={point.y} r="3.5">
                <title>{point.label}: {point.value} {metric}</title>
              </circle>
              {labelIndexes.has(index) && <text className="chart-axis-label chart-x-label" textAnchor={index === 0 ? "start" : index === data.labels.length - 1 ? "end" : "middle"} x={point.x} y="177">{point.label}</text>}
            </g>
          ))}
        </svg>
      </div>
      <div className="chart-legend">
        <span><i className="legend-current" /> This period</span>
        <span><i className="legend-previous" /> Previous period</span>
        <small>Demo analytics</small>
      </div>
    </section>
  );
}

export default function Home() {
  const [portal, setPortal] = useState<Portal>("jobs");
  const [jobs, setJobs] = useState<Job[]>(seedJobs);
  const [saved, setSaved] = useState<string[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("All job types");
  const [salaryFloor, setSalaryFloor] = useState("Any salary");
  const [category, setCategory] = useState("All categories");
  const [view, setView] = useState<"discover" | "saved" | "applications">("discover");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showPostForm, setShowPostForm] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showGuides, setShowGuides] = useState(false);
  const [selectedGuide, setSelectedGuide] = useState<(typeof careerGuides)[number] | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [candidateName, setCandidateName] = useState("Aarav Sharma");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [storageReady, setStorageReady] = useState(false);
  const [reviewItems, setReviewItems] = useState<ReviewItem[]>(initialReviews);
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      setSaved(readStored("hirely-saved", []));
      setApplications(readStored("hirely-applications", []));
      setCandidateName(readStored("hirely-name", "Aarav Sharma"));
      setCandidateEmail(readStored("hirely-email", ""));
      setJobs(readStored("hirely-jobs", seedJobs));
      setReviewItems(readStored("hirely-reviews", initialReviews));
      setStorageReady(true);
    });
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    window.localStorage.setItem("hirely-saved", JSON.stringify(saved));
    window.localStorage.setItem("hirely-applications", JSON.stringify(applications));
    window.localStorage.setItem("hirely-jobs", JSON.stringify(jobs));
    window.localStorage.setItem("hirely-reviews", JSON.stringify(reviewItems));
  }, [saved, applications, jobs, reviewItems, storageReady]);
  useEffect(() => {
    if (!storageReady) return;
    window.localStorage.setItem("hirely-name", JSON.stringify(candidateName));
    window.localStorage.setItem("hirely-email", JSON.stringify(candidateEmail));
  }, [candidateName, candidateEmail, storageReady]);
  useEffect(() => {
    function closeDialogs(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setShowPostForm(false);
      setShowProfile(false);
      setShowGuides(false);
      setSelectedGuide(null);
      setSelectedApplicationId(null);
      setSelectedReviewId(null);
      setSelectedJob(null);
    }
    window.addEventListener("keydown", closeDialogs);
    return () => window.removeEventListener("keydown", closeDialogs);
  }, []);

  const filteredJobs = useMemo(() => {
    let result = jobs;
    if (view === "saved") result = result.filter((job) => saved.includes(job.id));
    if (view === "applications") result = result.filter((job) => applications.some((application) => application.jobId === job.id));
    return result.filter((job) => {
      const needle = query.trim().toLowerCase();
      const matchesQuery = !needle || [job.title, job.company, job.category, ...job.tags].join(" ").toLowerCase().includes(needle);
      const matchesLocation = !location || job.location.toLowerCase().includes(location.toLowerCase());
      const matchesType = jobType === "All job types" || job.type === jobType;
      const matchesSalary = salaryFloor === "Any salary" || job.minSalary >= Number(salaryFloor);
      const matchesCategory = category === "All categories" || job.category === category;
      return matchesQuery && matchesLocation && matchesType && matchesSalary && matchesCategory;
    });
  }, [jobs, saved, applications, view, query, location, jobType, salaryFloor, category]);

  function toggleSaved(id: string) {
    setSaved((current) => current.includes(id) ? current.filter((savedId) => savedId !== id) : [id, ...current]);
  }

  function applyToJob(job: Job) {
    if (applications.some((application) => application.jobId === job.id)) {
      setNotice("You’ve already applied to this role.");
      return;
    }
    const application: Application = {
      id: `application-${Date.now()}`,
      jobId: job.id,
      candidate: candidateName,
      email: candidateEmail,
      jobTitle: job.title,
      company: job.company,
      status: "Applied",
      createdAt: new Date().toISOString(),
    };
    setApplications((current) => [application, ...current]);
    setNotice(`Application saved on this device for ${job.company}. Good luck!`);
    setSelectedJob(null);
  }

  function changeApplicationStatus(applicationId: string, status: string) {
    setApplications((current) =>
      current.map((application) =>
        application.id === applicationId ? { ...application, status } : application,
      ),
    );
    setNotice("Application status updated on this device.");
  }

  function scheduleInterview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const interviewAt = String(form.get("interviewAt") || "");
    if (!selectedApplicationId || !interviewAt) return;
    setApplications((current) =>
      current.map((application) =>
        application.id === selectedApplicationId
          ? { ...application, status: "Interview", interviewAt }
          : application,
      ),
    );
    setSelectedApplicationId(null);
    setNotice("Interview time saved on this device.");
  }

  function reviewDecision(id: string, status: ReviewItem["status"]) {
    setReviewItems((current) =>
      current.map((item) => item.id === id ? { ...item, status } : item),
    );
    setSelectedReviewId(null);
    setNotice(status === "Approved" ? "Review approved." : "Changes requested.");
  }

  function exportReport() {
    const rows = [
      ["Report", "Hirely marketplace demo"],
      ["Generated", new Date().toLocaleString()],
      [],
      ["Jobs"],
      ["Title", "Company", "Location", "Type", "Salary", "Applicants"],
      ...jobs.map((job) => [job.title, job.company, job.location, job.type, job.salary, job.applicants]),
      [],
      ["Applications"],
      ["Candidate", "Email", "Job", "Company", "Status", "Interview"],
      ...applications.map((application) => [
        application.candidate,
        application.email || "",
        application.jobTitle,
        application.company,
        application.status,
        application.interviewAt || "",
      ]),
      [],
      ["Moderation reviews"],
      ["Name", "Review type", "Status"],
      ...reviewItems.map((item) => [item.name, item.task, item.status]),
    ];
    const csv = rows
      .map((row) => row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `hirely-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("Your marketplace report has been downloaded.");
  }

  function visitCareerTips() {
    setPortal("jobs");
    setMobileMenu(false);
    window.setTimeout(() => {
      document.getElementById("career-tips")?.scrollIntoView({ behavior: "smooth" });
    }, 0);
  }

  function createJob(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      title: String(form.get("title") || ""),
      company: String(form.get("company") || ""),
      location: String(form.get("location") || ""),
      type: String(form.get("type") || ""),
      salary: String(form.get("salary") || ""),
      experience: String(form.get("experience") || "Any experience"),
      category: String(form.get("category") || "Other"),
      description: String(form.get("description") || ""),
      tags: String(form.get("tags") || "").split(",").map((tag) => tag.trim()).filter(Boolean),
      minSalary: Number(form.get("minSalary")) || 0,
    };
    const job: Job = {
      ...payload,
      id: `job-${Date.now()}`,
      initials: payload.company.slice(0, 1).toUpperCase(),
      color: "#e9eaff",
      posted: "Just now",
      applicants: 0,
    };
    setJobs((current) => [job, ...current]);
    setShowPostForm(false);
    setNotice("Your job is live on this device and ready to receive applications.");
  }

  function choosePortal(next: Portal) {
    setPortal(next);
    setMobileMenu(false);
    setView("discover");
  }

  const activeJobCount = jobs.length;
  const applicantCount = applications.length + 1284;
  const pendingReviews = reviewItems.filter((item) => item.status === "Pending").length;
  const selectedApplication = applications.find((item) => item.id === selectedApplicationId);
  const selectedReview = reviewItems.find((item) => item.id === selectedReviewId);

  return (
    <main>
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand" onClick={() => choosePortal("jobs")} aria-label="Hirely home">
            <span className="brand-mark">h<span>.</span></span><span className="brand-name">hirely</span>
          </button>
          <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation" aria-expanded={mobileMenu}><Icon name="menu" /></button>
          <nav className={`main-nav ${mobileMenu ? "nav-open" : ""}`}>
            <button className={portal === "jobs" ? "nav-link nav-active" : "nav-link"} onClick={() => choosePortal("jobs")}>Find jobs</button>
            <button className={portal === "employer" ? "nav-link nav-active" : "nav-link"} onClick={() => choosePortal("employer")}>For employers</button>
            <button className="nav-link" onClick={visitCareerTips}>Career tips</button>
          </nav>
          <div className="nav-actions">
            <button className="signin-button" onClick={() => setShowProfile(true)}>Sign in</button>
            <button className="primary-button nav-post" onClick={() => { setPortal("employer"); setShowPostForm(true); }}>Post a job <Icon name="arrow" size={15} /></button>
          </div>
        </div>
      </header>

      <div className="portal-strip">
        <div className="portal-inner">
          <span className="portal-label">DEMO PORTAL</span>
          <span className="portal-caption">Explore the platform as</span>
          <div className="portal-switch" role="group" aria-label="Select demo portal">
            <button className={portal === "jobs" ? "portal-option selected" : "portal-option"} onClick={() => choosePortal("jobs")}>Job seeker</button>
            <button className={portal === "employer" ? "portal-option selected" : "portal-option"} onClick={() => choosePortal("employer")}>Employer</button>
            <button className={portal === "admin" ? "portal-option selected" : "portal-option"} onClick={() => choosePortal("admin")}>Admin</button>
          </div>
          <span className="demo-note">Demo data · no account needed</span>
        </div>
      </div>

      {portal === "jobs" && (
        <>
          <section className="hero">
            <div className="hero-inner">
              <div className="hero-copy">
                <div className="eyebrow"><span className="eyebrow-dot" /> INDIA’S JOBS, ALL IN ONE PLACE</div>
                <h1>Find work that<br /> <span>works for you.</span></h1>
                <p className="hero-subtitle">A better job is closer than you think. Explore trusted opportunities from companies that are hiring right now.</p>
                <div className="search-panel">
                  <label className="search-field">
                    <Icon name="search" size={19} />
                    <input aria-label="Search jobs, skills, or companies" placeholder="Job title, skill, or company" value={query} onChange={(event) => setQuery(event.target.value)} />
                  </label>
                  <span className="search-divider" />
                  <label className="search-field location-field">
                    <Icon name="pin" size={19} />
                    <input aria-label="Job location" placeholder="City or locality" value={location} onChange={(event) => setLocation(event.target.value)} />
                  </label>
                  <button className="primary-button search-button" onClick={() => { setView("discover"); document.getElementById("job-results")?.scrollIntoView({ behavior: "smooth" }); }}>Search jobs <Icon name="arrow" size={16} /></button>
                </div>
                <div className="popular-searches"><span>Popular:</span>{popularLocations.map((city) => <button key={city} onClick={() => setLocation(city === "Delhi NCR" ? "Delhi" : city)}>{city}</button>)}</div>
              </div>
              <div className="hero-visual" aria-hidden="true">
                <div className="hero-blob" />
                <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
                <div className="hero-person"><div className="person-hair" /><div className="person-face"><span /><i /></div><div className="person-body"><div className="person-shirt"><span>✦</span></div></div></div>
                <div className="floating-card card-match"><span className="match-icon"><Icon name="spark" size={17} /></span><span><b>Great match!</b><small>Your skills are in demand</small></span><span className="match-score">92%</span></div>
                <div className="floating-card card-hired"><span className="hired-icon">✓</span><span><b>New opportunity</b><small>Frontend Developer · Bengaluru</small></span></div>
                <div className="visual-caption"><span className="caption-dot" /> Good things happen here</div>
              </div>
              <div className="hero-stats"><div><strong>50k<span>+</span></strong><small>active jobs</small></div><i /><div><strong>12k<span>+</span></strong><small>companies hiring</small></div><i /><div><strong>4.8<span>/5</span></strong><small>job seeker rating</small></div></div>
            </div>
          </section>

          <section className="category-section content-width">
            <div className="section-heading"><div><div className="eyebrow">A LITTLE SOMETHING FOR EVERYONE</div><h2>Explore by category</h2></div><button className="text-link" onClick={() => { setCategory("All categories"); document.getElementById("job-results")?.scrollIntoView({ behavior: "smooth" }); }}>See all categories <Icon name="arrow" size={15} /></button></div>
            <div className="category-grid">{categories.map((item) => <button className="category-card" key={item.name} onClick={() => { setCategory(item.name === "View all categories" ? "All categories" : item.name); setView("discover"); document.getElementById("job-results")?.scrollIntoView({ behavior: "smooth" }); }}><span className={`category-icon ${item.color}`}>{item.icon}</span><span className="category-name">{item.name}</span><span className="category-count">{item.count}</span><span className="category-arrow">↗</span></button>)}</div>
          </section>

          <section className="jobs-section" id="job-results">
            <div className="content-width">
              <div className="section-heading jobs-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> HANDPICKED FOR YOU</div><h2>{view === "saved" ? "Your saved jobs" : view === "applications" ? "Your applications" : "Jobs worth a closer look"}</h2><p className="section-subtitle">Good roles, fair pay, and teams that care. Your next step could be right here.</p></div><button className="text-link desktop-link" onClick={() => setView("applications")}>Track applications <Icon name="arrow" size={15} /></button></div>
              <div className="job-toolbar">
                <div className="view-tabs"><button className={view === "discover" ? "view-tab active" : "view-tab"} onClick={() => setView("discover")}>All jobs <span>{jobs.length}</span></button><button className={view === "saved" ? "view-tab active" : "view-tab"} onClick={() => setView("saved")}>Saved <span>{saved.length}</span></button><button className={view === "applications" ? "view-tab active" : "view-tab"} onClick={() => setView("applications")}>Applied <span>{applications.length}</span></button></div>
                <div className="filter-row">
                  <label className="filter-select"><Icon name="filter" size={16} /><select aria-label="Filter by job type" value={jobType} onChange={(event) => setJobType(event.target.value)}><option>All job types</option><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Work from home</option></select></label>
                  <label className="filter-select"><select aria-label="Filter by minimum salary" value={salaryFloor} onChange={(event) => setSalaryFloor(event.target.value)}><option>Any salary</option><option value="2">₹2 LPA+</option><option value="4">₹4 LPA+</option><option value="8">₹8 LPA+</option></select></label>
                </div>
              </div>
              {(category !== "All categories" || query || location) && <div className="active-filters"><span>Showing: {category !== "All categories" ? category : "All categories"}{location ? ` · ${location}` : ""}{query ? ` · “${query}”` : ""}</span><button onClick={() => { setCategory("All categories"); setQuery(""); setLocation(""); setJobType("All job types"); setSalaryFloor("Any salary"); }}>Clear filters ×</button></div>}
              <div className="job-grid">
                {filteredJobs.map((job) => <article className="job-card" key={job.id}>
                  <div className="job-card-top"><div className="company-logo" style={{ backgroundColor: job.color }}>{job.initials}</div><button className={`save-button ${saved.includes(job.id) ? "is-saved" : ""}`} onClick={() => toggleSaved(job.id)} aria-label={saved.includes(job.id) ? "Remove saved job" : "Save job"}><Icon name="bookmark" size={18} /></button></div>
                  <div className="job-title-row">{job.featured && <span className="featured-pill"><span /> Featured</span>}<span className="job-posted">{job.posted}</span></div>
                  <button className="job-title" onClick={() => setSelectedJob(job)}>{job.title}</button><div className="job-company">{job.company}<span className="verified-mark">✓</span></div>
                  <div className="job-meta"><span><Icon name="pin" size={14} />{job.location}</span><span><Icon name="briefcase" size={14} />{job.experience}</span></div>
                  <div className="job-salary">{job.salary}</div>
                  <div className="job-tags">{job.tags.slice(0, 2).map((tag) => <span key={tag}>{tag}</span>)}</div>
                  <div className="job-card-footer"><span>{job.applicants} applied</span><button onClick={() => setSelectedJob(job)}>View job <Icon name="arrow" size={14} /></button></div>
                </article>)}
              </div>
              {filteredJobs.length === 0 && <div className="empty-state"><span className="empty-icon"><Icon name="search" size={22} /></span><h3>No jobs found just yet</h3><p>Try a different search or clear some filters to see more opportunities.</p><button className="secondary-button" onClick={() => { setQuery(""); setLocation(""); setCategory("All categories"); setJobType("All job types"); setSalaryFloor("Any salary"); setView("discover"); }}>Clear search</button></div>}
              {view === "discover" && <div className="load-more"><span>Showing {filteredJobs.length} of {activeJobCount} great opportunities</span><button className="secondary-button" onClick={() => { setQuery(""); setLocation(""); setJobType("All job types"); setSalaryFloor("Any salary"); setCategory("All categories"); }}>Browse all jobs <Icon name="arrow" size={15} /></button></div>}
            </div>
          </section>

          <section className="career-section" id="career-tips"><div className="content-width career-inner"><div className="career-icon"><Icon name="spark" size={25} /></div><div><div className="eyebrow">A LITTLE HELP GOES A LONG WAY</div><h2>Your career, with a side of good advice.</h2><p>Practical tips for your resume, interviews, and everything in between.</p></div><button className="secondary-button" onClick={() => setShowGuides(true)}>Explore career guides <Icon name="arrow" size={15} /></button></div></section>
          <footer className="footer"><div className="content-width footer-inner"><span className="footer-brand">hirely<span>.</span></span><span>Made for every kind of career in India.</span><span>© 2026 Hirely · Demo marketplace</span></div></footer>
        </>
      )}

      {portal === "employer" && <section className="dashboard-page"><div className="content-width">
        <div className="dashboard-welcome"><div><div className="eyebrow"><span className="eyebrow-dot" /> EMPLOYER WORKSPACE</div><h1>Good morning, <span>team.</span></h1><p>Your hiring journey, all in one place. Here&apos;s how things are looking.</p></div><button className="primary-button" onClick={() => setShowPostForm(true)}><Icon name="plus" size={17} /> Create a job</button></div>
        <div className="metric-grid"><div className="metric-card"><span className="metric-icon blue"><Icon name="briefcase" /></span><span className="metric-label">Active job posts</span><strong>{activeJobCount}</strong><small><b>+2</b> this month</small></div><div className="metric-card"><span className="metric-icon purple"><Icon name="users" /></span><span className="metric-label">Total applicants</span><strong>{applicantCount.toLocaleString("en-IN")}</strong><small><b>+18%</b> from last month</small></div><div className="metric-card"><span className="metric-icon green"><Icon name="chart" /></span><span className="metric-label">Profile views</span><strong>3,842</strong><small><b>+12%</b> from last month</small></div><div className="metric-card"><span className="metric-icon peach"><Icon name="clock" /></span><span className="metric-label">Shortlisted</span><strong>{applications.filter((application) => application.status === "Shortlisted").length + 24}</strong><small>Ready for next steps</small></div></div>
        <ActivityChart portal="employer" />
        <div className="dashboard-columns"><div className="dashboard-panel applicants-panel"><div className="panel-heading"><div><h2>Recent applicants</h2><p>Keep the conversation moving.</p></div><span className="panel-count">{applications.length} new</span></div>{applications.length ? <div className="applicant-list">{applications.map((application) => <div className="applicant-row" key={application.id}><div className="avatar">{application.candidate.slice(0, 1)}</div><div className="applicant-info"><strong>{application.candidate}</strong><span>{application.jobTitle} · {application.company}</span></div><select className="application-status-select" aria-label={`Update ${application.candidate}'s application status`} value={application.status} onChange={(event) => changeApplicationStatus(application.id, event.target.value)}><option>Applied</option><option>Shortlisted</option><option>Interview</option><option>Rejected</option></select><button className="icon-button" aria-label="View applicant" onClick={() => setSelectedApplicationId(application.id)}><Icon name="arrow" size={16} /></button></div>)}</div> : <div className="panel-empty"><span className="empty-icon"><Icon name="users" /></span><strong>Your next great hire starts here.</strong><p>Publish a role to meet qualified candidates.</p><button className="text-link" onClick={() => setShowPostForm(true)}>Post your first job <Icon name="arrow" size={14} /></button></div>}</div><div className="dashboard-panel quick-panel"><div className="panel-heading"><div><h2>Hiring snapshot</h2><p>A quick look at your workspace.</p></div><span className="snapshot-mark">✦</span></div><div className="snapshot-row"><span>Jobs accepting applications</span><b>{activeJobCount}</b></div><div className="snapshot-row"><span>Applications to review</span><b>{applications.filter((application) => application.status === "Applied").length}</b></div><div className="snapshot-row"><span>Interviews scheduled</span><b>{applications.filter((application) => application.status === "Interview").length}</b></div><div className="snapshot-tip"><span>✦</span><p><strong>A small tip</strong> Jobs with salary details get 2× more relevant applicants.</p></div></div></div>
        <div className="dashboard-panel manage-panel"><div className="panel-heading"><div><h2>Your job posts</h2><p>Manage your open roles and the people applying.</p></div><button className="secondary-button" onClick={() => setShowPostForm(true)}><Icon name="plus" size={15} /> New listing</button></div><div className="table-wrap"><table className="jobs-table"><thead><tr><th>JOB TITLE</th><th>LOCATION</th><th>APPLICANTS</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{jobs.slice(0, 7).map((job) => <tr key={job.id}><td><strong>{job.title}</strong><span>{job.company} · {job.type}</span></td><td>{job.location}</td><td>{job.applicants}</td><td><span className="status-pill status-live">● Live</span></td><td><button className="table-action" onClick={() => setSelectedJob(job)}>Manage <Icon name="arrow" size={14} /></button></td></tr>)}</tbody></table></div></div>
      </div></section>}

      {portal === "admin" && <section className="dashboard-page admin-page"><div className="content-width">
        <div className="dashboard-welcome"><div><div className="eyebrow"><span className="eyebrow-dot" /> PLATFORM ADMINISTRATION</div><h1>Good morning, <span>admin.</span></h1><p>Your marketplace at a glance. Keep the community safe and growing.</p></div><button className="secondary-button" onClick={exportReport}>Export report <Icon name="external" size={15} /></button></div>
        <div className="metric-grid"><div className="metric-card"><span className="metric-icon blue"><Icon name="users" /></span><span className="metric-label">Registered job seekers</span><strong>24,680</strong><small><b>+8.4%</b> this month</small></div><div className="metric-card"><span className="metric-icon purple"><Icon name="briefcase" /></span><span className="metric-label">Employer accounts</span><strong>3,240</strong><small><b>+5.2%</b> this month</small></div><div className="metric-card"><span className="metric-icon green"><Icon name="chart" /></span><span className="metric-label">Live job listings</span><strong>{activeJobCount}</strong><small><b>+12.1%</b> this month</small></div><div className="metric-card"><span className="metric-icon peach"><Icon name="clock" /></span><span className="metric-label">Need your attention</span><strong>{pendingReviews}</strong><small>Companies & job posts</small></div></div>
        <ActivityChart portal="admin" />
        <div className="dashboard-columns"><div className="dashboard-panel applicants-panel"><div className="panel-heading"><div><h2>Review queue</h2><p>Items waiting for a quick check.</p></div><span className="panel-count">{pendingReviews} pending</span></div>{reviewItems.length ? reviewItems.map((item) => <div className="review-row" key={item.id}><span className={`review-icon ${item.task.includes("Company") ? "review-company" : "review-job"}`}>{item.task.includes("Company") ? "C" : "J"}</span><span className="review-info"><strong>{item.name}</strong><small>{item.task} · {item.time}</small></span>{item.status === "Pending" ? <><button className="review-approve" onClick={() => reviewDecision(item.id, "Approved")}>Approve</button><button className="review-details" onClick={() => setSelectedReviewId(item.id)}>Review <Icon name="arrow" size={14} /></button></> : <span className={`status-pill ${item.status === "Approved" ? "status-live" : "status-rejected"}`}>{item.status}</span>}</div>) : <div className="panel-empty"><span className="empty-icon"><Icon name="check" /></span><strong>All caught up.</strong><p>There are no pending reviews right now.</p></div>}</div><div className="dashboard-panel quick-panel"><div className="panel-heading"><div><h2>Marketplace health</h2><p>Community and platform signals.</p></div><span className="snapshot-mark">✦</span></div><div className="health-score"><strong>98.6<span>%</span></strong><span>Trust & safety score</span><div className="health-bar"><i /></div></div><div className="snapshot-row"><span>Successful applications</span><b>6,842</b></div><div className="snapshot-row"><span>Candidate satisfaction</span><b>4.8 / 5</b></div><div className="snapshot-row"><span>Reports to resolve</span><b>3</b></div></div></div>
        <div className="dashboard-panel manage-panel"><div className="panel-heading"><div><h2>Latest job listings</h2><p>Monitor published roles across the marketplace.</p></div><button className="secondary-button" onClick={() => choosePortal("jobs")}>View job board <Icon name="arrow" size={15} /></button></div><div className="table-wrap"><table className="jobs-table"><thead><tr><th>JOB TITLE</th><th>COMPANY</th><th>LOCATION</th><th>APPLICANTS</th><th>STATUS</th></tr></thead><tbody>{jobs.slice(0, 6).map((job) => <tr key={job.id}><td><strong>{job.title}</strong><span>{job.type} · {job.posted}</span></td><td>{job.company}</td><td>{job.location}</td><td>{job.applicants}</td><td><span className="status-pill status-live">● Approved</span></td></tr>)}</tbody></table></div></div>
      </div></section>}

      {showPostForm && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowPostForm(false); }}><section className="modal post-modal" role="dialog" aria-modal="true" aria-labelledby="post-title"><button className="modal-close" onClick={() => setShowPostForm(false)} aria-label="Close"><Icon name="close" /></button><div className="modal-eyebrow">FIND YOUR NEXT GREAT HIRE</div><h2 id="post-title">Create a job listing</h2><p className="modal-intro">Share a few details to get your role in front of the right people.</p><form className="post-form" onSubmit={createJob}><label>Job title<input name="title" placeholder="e.g. Customer Support Executive" required /></label><div className="form-two-col"><label>Company name<input name="company" placeholder="Your company" required /></label><label>Location<input name="location" placeholder="City, state" required /></label></div><div className="form-two-col"><label>Job type<select name="type"><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Work from home</option></select></label><label>Salary range<input name="salary" placeholder="e.g. ₹4 – 6 LPA" required /></label></div><div className="form-two-col"><label>Experience<input name="experience" placeholder="e.g. 0–2 years" /></label><label>Category<select name="category">{categories.slice(0, 5).map((item) => <option key={item.name}>{item.name}</option>)}<option>Design</option><option>Accounting</option><option>Delivery</option><option>Other</option></select></label></div><label>What will they do?<textarea name="description" rows={3} placeholder="A short overview of the role and your team…" /></label><label>Skills <span className="optional-label">Optional · separate with commas</span><input name="tags" placeholder="Communication, Excel, customer care" /></label><button className="primary-button form-submit" type="submit">Publish job <Icon name="arrow" size={16} /></button><p className="demo-disclaimer">Demo listing · Visible in this preview session</p></form></section></div>}

      {selectedJob && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedJob(null); }}><section className="modal detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title"><button className="modal-close" onClick={() => setSelectedJob(null)} aria-label="Close"><Icon name="close" /></button><div className="detail-company-row"><div className="company-logo large-logo" style={{ backgroundColor: selectedJob.color }}>{selectedJob.initials}</div><div><span className="detail-company-name">{selectedJob.company}<span className="verified-mark">✓</span></span><span className="detail-posted">Posted {selectedJob.posted}</span></div><button className={`save-button detail-save ${saved.includes(selectedJob.id) ? "is-saved" : ""}`} onClick={() => toggleSaved(selectedJob.id)} aria-label="Save job"><Icon name="bookmark" /></button></div><h2 id="detail-title">{selectedJob.title}</h2><div className="detail-meta"><span><Icon name="pin" size={16} />{selectedJob.location}</span><span><Icon name="briefcase" size={16} />{selectedJob.experience}</span><span><Icon name="clock" size={16} />{selectedJob.type}</span></div><div className="detail-salary">{selectedJob.salary}<small>Salary</small></div><div className="detail-divider" /><h3>About the role</h3><p className="detail-description">{selectedJob.description}</p><h3>What you’ll bring</h3><div className="detail-tags">{selectedJob.tags.map((tag) => <span key={tag}>{tag}</span>)}</div><div className="detail-bottom"><span><Icon name="users" size={15} /> {selectedJob.applicants} people applied</span><button className="primary-button" onClick={() => applyToJob(selectedJob)}>{applications.some((application) => application.jobId === selectedJob.id) ? "Already applied" : "Apply now"} <Icon name="arrow" size={16} /></button></div><p className="demo-disclaimer">Your demo application is saved to this browser.</p></section></div>}

      {showGuides && !selectedGuide && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowGuides(false); }}><section className="modal guides-modal" role="dialog" aria-modal="true" aria-labelledby="guides-title"><button className="modal-close" onClick={() => setShowGuides(false)} aria-label="Close"><Icon name="close" /></button><div className="modal-eyebrow">SMALL STEPS, BIG CAREER ENERGY</div><h2 id="guides-title">A little help for your next step.</h2><p className="modal-intro">Quick, practical reads to make the job search feel more manageable.</p><div className="guide-list">{careerGuides.map((guide) => <button className="guide-card" key={guide.title} onClick={() => setSelectedGuide(guide)}><span className="guide-category">{guide.category}</span><strong>{guide.title}</strong><span className="guide-read">{guide.read} <Icon name="arrow" size={14} /></span></button>)}</div></section></div>}
      {selectedGuide && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedGuide(null); }}><article className="modal guide-article" role="dialog" aria-modal="true" aria-labelledby="guide-title"><button className="modal-close" onClick={() => setSelectedGuide(null)} aria-label="Close"><Icon name="close" /></button><button className="text-link guide-back" onClick={() => setSelectedGuide(null)}>← All career guides</button><div className="modal-eyebrow">{selectedGuide.category} · {selectedGuide.read}</div><h2 id="guide-title">{selectedGuide.title}</h2><p className="guide-body">{selectedGuide.body}</p><button className="primary-button" onClick={() => { setSelectedGuide(null); setShowGuides(false); setNotice("Thanks for reading. Good luck with your next step!"); }}>Got it <Icon name="check" size={16} /></button></article></div>}
      {selectedApplication && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedApplicationId(null); }}><section className="modal applicant-modal" role="dialog" aria-modal="true" aria-labelledby="applicant-title"><button className="modal-close" onClick={() => setSelectedApplicationId(null)} aria-label="Close"><Icon name="close" /></button><div className="modal-eyebrow">CANDIDATE APPLICATION</div><h2 id="applicant-title">{selectedApplication.candidate}</h2><p className="modal-intro">Applied for {selectedApplication.jobTitle} at {selectedApplication.company}.</p><div className="candidate-summary"><span>Current status</span><strong className={`status-pill status-${selectedApplication.status.toLowerCase()}`}>{selectedApplication.status}</strong><span>Email</span>{selectedApplication.email ? <a href={`mailto:${selectedApplication.email}`}>{selectedApplication.email}</a> : <strong>No contact email added</strong>}</div><form className="post-form schedule-form" onSubmit={scheduleInterview}><label>Schedule an interview<input name="interviewAt" type="datetime-local" required /></label><button className="primary-button form-submit" type="submit"><Icon name="clock" size={16} /> Save interview time</button></form>{selectedApplication.interviewAt && <p className="interview-saved">Interview scheduled for {new Date(selectedApplication.interviewAt).toLocaleString()}.</p>}<p className="demo-disclaimer">This demo stores candidate details in this browser only.</p></section></div>}
      {selectedReview && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedReviewId(null); }}><section className="modal review-modal" role="dialog" aria-modal="true" aria-labelledby="review-title"><button className="modal-close" onClick={() => setSelectedReviewId(null)} aria-label="Close"><Icon name="close" /></button><div className="modal-eyebrow">PLATFORM REVIEW</div><h2 id="review-title">{selectedReview.name}</h2><p className="modal-intro">{selectedReview.task} · Submitted {selectedReview.time.toLowerCase()}. Review this demo submission and choose an outcome.</p><div className="review-checklist"><span><Icon name="check" size={15} /> Business details provided</span><span><Icon name="check" size={15} /> Listing follows community guidelines</span><span><Icon name="check" size={15} /> No suspicious links detected</span></div><div className="review-actions"><button className="secondary-button" onClick={() => reviewDecision(selectedReview.id, "Changes requested")}>Request changes</button><button className="primary-button" onClick={() => reviewDecision(selectedReview.id, "Approved")}>Approve review <Icon name="check" size={15} /></button></div><p className="demo-disclaimer">Sample moderation item for preview only.</p></section></div>}

      {showProfile && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowProfile(false); }}><section className="modal profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title"><button className="modal-close" onClick={() => setShowProfile(false)} aria-label="Close"><Icon name="close" /></button><div className="profile-art"><span>h.</span></div><div className="modal-eyebrow">WELCOME TO HIRELY</div><h2 id="profile-title">Make yourself at home.</h2><p className="modal-intro">This preview works without an account. Set a name to personalize your demo applications.</p><form onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); const name = String(data.get("name") || "Aarav Sharma").trim(); const email = String(data.get("email") || "").trim(); setCandidateName(name); setCandidateEmail(email); setShowProfile(false); setNotice(`Welcome, ${name}! Your profile is ready.`); }} className="post-form"><label>Your name<input name="name" defaultValue={candidateName} required /></label><label>Email address<input name="email" type="email" defaultValue={candidateEmail} placeholder="you@example.com" /></label><button className="primary-button form-submit" type="submit">Continue <Icon name="arrow" size={16} /></button><p className="demo-disclaimer">Demo sign-in only · OTP, Google login, and account security need provider setup.</p></form></section></div>}

      {notice && <div className="toast" role="status"><span className="toast-check"><Icon name="check" size={16} /></span>{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notification"><Icon name="close" size={15} /></button></div>}
    </main>
  );
}
