
import { useEffect, useState } from "react";
import "./App.css";

import AnalysisResults, {
  type AnalysisResult,
} from "./AnalysisResults";

import Login from "./auth/Login";
import Register from "./auth/Register";
import Dashboard from "./dashboard/Dashboard";
import PublicClientReview from "./auth/PublicClientReview";

import {
  getToken,
  getCurrentUser,
  loginUser,
  registerUser,
  logoutUser,
  analyzeDemoRequest,
  warmUpBackend,
  type AuthUser,
} from "./api";

const team = [
  { initials: "SS", name: "Swati Sah", role: "Testing & Integration" },
  { initials: "LG", name: "Lipika Goswami", role: "Frontend Development" },
  { initials: "SK", name: "Shruti Kumari Shaw", role: "Database Development" },
  { initials: "SB", name: "Soham Baidya", role: "Backend Development" },
];

const faqs = [
  {
    question: "What is BriefReady?",
    answer:
      "BriefReady is an AI-powered project brief and scope intelligence tool. It helps transform vague client requests into structured project information, making it easier for development teams to understand expectations before starting work.",
  },
  {
    question: "How does BriefReady work?",
    answer:
      "Simply paste a client's project description into BriefReady. The system analyses the request and organises the information into confirmed requirements, unclear requirements, missing details, deliverables and clarification questions.",
  },
  {
    question: "How is AI implemented in BriefReady?",
    answer:
      "BriefReady uses Google's Gemini AI to analyse client project descriptions. It identifies confirmed requirements, unclear statements and missing information, then generates deliverables and relevant clarification questions. The AI processes the request through our backend and returns a structured analysis. The Gemini API key stays securely on the backend and is never exposed in the frontend.",
  },
  {
    question: "Can I edit the generated results?",
    answer:
      "Yes. The generated analysis is intended to be reviewed and refined. Users can correct requirements, update details and adjust the clarification questions to match the actual project.",
  },
  {
    question: "Does BriefReady automatically contact clients?",
    answer:
      "No. BriefReady prepares clarification questions and structured project information. Users can copy the questions and share them with clients manually.",
  },
  {
    question: "Do I need technical knowledge?",
    answer:
      "No. BriefReady is designed to be simple to use. You only need to paste the client's project request and review the organised results.",
  },
];

const sampleRequest =
  "I need an e-commerce website where customers can create accounts, browse products by category, search for items, add products to their shopping cart, and place orders. The website should include an admin dashboard where I can manage products, update prices, view customer orders, and track deliveries. I want the design to look modern and work well on mobile phones. Customers should be able to pay online, but I have not decided which payment gateway to use yet.";

function App() {
  const [openFaq, setOpenFaq] = useState<number | null>(2);
  const [request, setRequest] = useState("");
  const [demoMessage, setDemoMessage] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const [authPage, setAuthPage] = useState<
    "landing" | "login" | "register"
  >("landing");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const publicReviewToken = window.location.pathname.match(/^\/client-review\/([^/]+)\/?$/)?.[1];

  // Restore the login session when the page is refreshed.
  useEffect(() => {
    const restoreSession = async () => {
      if (!getToken()) {
        setCheckingSession(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        console.error("Session restoration failed:", error);
        logoutUser();
        setUser(null);
      } finally {
        setCheckingSession(false);
      }
    };

    restoreSession();
  }, []);

  // Wake a sleeping backend when someone opens an authentication screen.
  useEffect(() => {
    if (authPage === "login" || authPage === "register") {
      void warmUpBackend();
    }
  }, [authPage]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  // REAL BACKEND API INTEGRATION FOR THE LANDING PAGE DEMO
  const handleDemo = async () => {
    if (!request.trim()) {
      setDemoMessage("Please enter a project request to get started.");
      return;
    }

    setLoading(true);
    setAnalysis(null);
    setDemoMessage("");

    try {
      const data = (await analyzeDemoRequest(
        request.trim()
      )) as AnalysisResult;

      setAnalysis(data);
      setDemoMessage("Analysis completed successfully!");
    } catch (error) {
      console.error("Backend connection error:", error);

      setDemoMessage(
        error instanceof Error
          ? error.message
          : "Unable to connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  // Public client-review links are token-authorised and do not require login.
  if (publicReviewToken) {
    return <PublicClientReview token={decodeURIComponent(publicReviewToken)} />;
  }

  // Show a loading screen while checking an existing login session.
  if (checkingSession) {
    return (
      <div className="auth-page">
        <div className="auth-form-wrap">
          <h2>BriefReady</h2>
          <p>Preparing your workspace...</p>
        </div>
      </div>
    );
  }

  // Show the authenticated developer workspace.
  if (user) {
    return (
      <Dashboard
        user={user}
        onLogout={() => {
          logoutUser();
          setUser(null);
          setAuthPage("landing");
        }}
      />
    );
  }

  // LOGIN PAGE
  if (authPage === "login") {
    return (
      <Login
        onSwitch={() => setAuthPage("register")}
        onSubmit={async (data) => {
          const authenticatedUser = await loginUser(data);
          setUser(authenticatedUser);
        }}
      />
    );
  }

  // REGISTER PAGE
  if (authPage === "register") {
    return (
      <Register
        onSwitch={() => setAuthPage("login")}
        onSubmit={async (data) => {
          const authenticatedUser = await registerUser(data);
          setUser(authenticatedUser);
        }}
      />
    );
  }

  return (
    <div className="app">
      {/* ANNOUNCEMENT BAR */}
      <div className="announcement">
        <span className="announcement-dot"></span>
        <span>Clarity before code. Confidence before creation.</span>
        <span className="announcement-arrow">↗</span>
      </div>

      {/* NAVIGATION */}
      <header className="navbar">
        <div className="nav-inner">
          <a className="brand" href="#home" aria-label="BriefReady home">
            <span className="brand-name">
              <span className="brand-cap">𝓑</span>
              <span className="brand-small">𝓻𝓲𝓮𝓯</span>
              <span className="brand-cap">𝓡</span>
              <span className="brand-small">𝓮𝓪𝓭𝔂</span>
            </span>
          </a>

          <nav
            className={`nav-links ${mobileMenuOpen ? "is-open" : ""}`}
            id="mobile-navigation"
            aria-label="Main navigation"
          >
            <a href="#home" onClick={() => setMobileMenuOpen(false)}>Home</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How it works</a>
            <a href="#team" onClick={() => setMobileMenuOpen(false)}>Our team</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)}>FAQs</a>

            <div className="mobile-nav-actions">
              <button
                type="button"
                className="mobile-nav-login"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthPage("login");
                }}
              >
                Developer Login
              </button>
              <button
                type="button"
                className="mobile-nav-cta"
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollTo("try-brief");
                }}
              >
                Try BriefReady <span>↗</span>
              </button>
            </div>
          </nav>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          <button
            className="nav-auth-button"
            onClick={() => setAuthPage("login")}
          >
            Developer Login
          </button>

          <button
            className="nav-cta"
            onClick={() => scrollTo("try-brief")}
          >
            Try BriefReady <span>↗</span>
          </button>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-icon">✳</span>
              AI-POWERED SCOPE INTELLIGENCE
            </div>

            <h1 className="hero-title">
              From unclear requests
              <span> to confident project plans.</span>
            </h1>

            <p className="hero-description">
              Every successful project starts with a clear understanding.
              BriefReady transforms unstructured client requests into
              actionable project briefs, helping teams know what to build
              before they begin.
            </p>

            <div className="hero-actions">
              <button
                className="button-primary"
                onClick={() => scrollTo("try-brief")}
              >
                Explore BriefReady <span>→</span>
              </button>

              <button
                className="button-secondary"
                onClick={() => scrollTo("how-it-works")}
              >
                See how it works
              </button>
            </div>

            <div className="hero-note">
              <span className="hero-note-icon">✓</span>
              No login required · Simple and structured
            </div>
          </div>

          {/* SCROLLABLE PRODUCT DEMO */}
          <div className="hero-visual">
            <div className="visual-glow" />

            <div className="preview-window">
              <div className="preview-topbar">
                <div className="window-dots">
                  <i />
                  <i />
                  <i />
                </div>

                <span>BriefReady / Workspace</span>

                <span className="preview-topbar-status">
                  Live Preview
                </span>
              </div>

              <div className="preview-body">
                <div className="preview-heading">
                  <div>
                    <span className="mini-label">
                      PROJECT ANALYSIS / 01
                    </span>

                    <h3>Clothing Store Website</h3>
                    <p>AI-generated project brief</p>
                  </div>

                  <span className="status-pill">Needs review</span>
                </div>

                <div className="preview-summary">
                  <div className="summary-icon">✳</div>

                  <div>
                    <strong>Project overview</strong>
                    <p>
                      An online clothing store where customers can browse
                      products and place orders. Several important
                      decisions still need confirmation before development
                      begins.
                    </p>
                  </div>
                </div>

                <div className="demo-section-label">
                  <span>01</span>
                  REQUIREMENTS ANALYSIS
                </div>

                <div className="preview-columns">
                  <div className="preview-result confirmed-card">
                    <div className="result-heading">
                      <span className="result-symbol">✓</span>
                      <strong>Confirmed</strong>
                    </div>

                    <ul>
                      <li>Online clothing store</li>
                      <li>Product browsing</li>
                      <li>Customer ordering</li>
                    </ul>

                    <span className="demo-evidence">
                      Explicitly mentioned
                    </span>
                  </div>

                  <div className="preview-result unclear-card">
                    <div className="result-heading">
                      <span className="result-symbol">?</span>
                      <strong>Unclear</strong>
                    </div>

                    <ul>
                      <li>Visual design style</li>
                      <li>Ordering experience</li>
                      <li>Account requirements</li>
                    </ul>

                    <span className="demo-evidence">
                      Needs clarification
                    </span>
                  </div>
                </div>

                <div className="demo-section-label">
                  <span>02</span>
                  MISSING INFORMATION
                </div>

                <div className="preview-missing">
                  <div className="result-heading">
                    <span className="result-symbol">＋</span>
                    <strong>Details to confirm</strong>
                  </div>

                  <div className="missing-tags">
                    <span>Payment methods</span>
                    <span>Delivery details</span>
                    <span>Product categories</span>
                    <span>Return policy</span>
                  </div>

                  <p className="demo-small-note">
                    These details were not specified in the original
                    request. They should be confirmed before implementation.
                  </p>
                </div>

                <div className="demo-section-label">
                  <span>03</span>
                  EXPECTED DELIVERABLES
                </div>

                <div className="demo-deliverables">
                  <div className="deliverable-row">
                    <span className="deliverable-check">✓</span>
                    <span>Product listing interface</span>
                    <span className="deliverable-tag">Identified</span>
                  </div>

                  <div className="deliverable-row">
                    <span className="deliverable-check">✓</span>
                    <span>Product detail pages</span>
                    <span className="deliverable-tag">To define</span>
                  </div>

                  <div className="deliverable-row">
                    <span className="deliverable-check">✓</span>
                    <span>Order placement flow</span>
                    <span className="deliverable-tag">To define</span>
                  </div>
                </div>

                <div className="demo-section-label">
                  <span>04</span>
                  CLIENT CLARIFICATION
                </div>

                <div className="preview-question">
                  <div className="question-icon">↗</div>

                  <div>
                    <strong>Priority question 01</strong>
                    <p>
                      Which payment methods should customers be able to use
                      when placing an order?
                    </p>
                    <span className="question-priority">
                      HIGH PRIORITY
                    </span>
                  </div>
                </div>

                <div className="preview-question">
                  <div className="question-icon">↗</div>

                  <div>
                    <strong>Priority question 02</strong>
                    <p>
                      Should customers be able to order as guests, or must
                      they create an account?
                    </p>
                    <span className="question-priority">
                      HIGH PRIORITY
                    </span>
                  </div>
                </div>

                <div className="demo-ai-insight">
                  <span className="insight-sparkle">✳</span>

                  <div>
                    <strong>BRIEFREADY INSIGHT</strong>
                    <p>
                      "Order easily" describes an intended outcome, not a
                      defined checkout process. The team should confirm the
                      ordering flow instead of assuming how it works.
                    </p>
                  </div>
                </div>

                <div className="demo-footer">
                  <span>✳ BriefReady Project Intelligence</span>
                  <span>End of analysis ↓</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TRUST STRIP */}
        <section className="trust-strip">
          <div className="trust-inner">
            <span>LESS GUESSWORK</span>
            <i />
            <strong>More clarity</strong>
            <i />
            <span>BETTER COMMUNICATION</span>
            <i />
            <strong>Stronger project foundations</strong>
          </div>
        </section>

        {/* PROBLEM + SCOPE CLARITY SCANNER */}
        <section className="intro-section section-wrap">
          <div className="section-kicker">
            WHY PROJECT CLARITY MATTERS
          </div>

          <div className="intro-grid">
            <div>
              <h2>
                Good projects shouldn't start with
                <span> guesswork.</span>
              </h2>

              <div className="clarity-highlight">
                <span className="highlight-icon">✳</span>
                Understand first. Build better.
              </div>
            </div>

            <p>
              A client may know what they want, but their first description
              doesn't always explain everything a development team needs.
              Unclear expectations, missing decisions and assumptions can
              turn into delays, rework and scope confusion.
            </p>
          </div>

          <div className="clarity-content">
            <article className="clarity-request-card">
              <div className="clarity-card-top">
                <div>
                  <span className="mini-label">
                    A TYPICAL CLIENT REQUEST
                  </span>
                  <h3>What the client says</h3>
                </div>

                <span className="request-badge">Unstructured</span>
              </div>

              <div className="client-message">
                "I need a <mark>modern</mark> website for my business. It
                should look <mark>attractive</mark>, be
                <mark> easy to use</mark>, and customers should be able to
                buy products <mark>easily</mark>. I want it to have all the
                important features."
              </div>

              <div className="request-divider" />

              <div className="phrase-legend">
                <div>
                  <span className="legend-dot vague-dot" />
                  Vague descriptions
                </div>

                <div>
                  <span className="legend-dot missing-dot" />
                  Missing decisions
                </div>
              </div>

              <div className="client-message-note">
                The challenge isn't the client's idea. It's the details
                that haven't been discussed yet.
              </div>
            </article>

            {/* SCOPE SCANNER */}
            <div className="scope-scanner">
              <div className="scanner-header">
                <div>
                  <span className="mini-label">
                    ✳ BRIEFREADY INTELLIGENCE
                  </span>
                  <h3>Scope clarity scanner</h3>
                </div>

                <span className="scanner-live">
                  <i /> CONCEPT
                </span>
              </div>

              <div className="scanner-main">
                <div className="scanner-score">
                  <div className="score-ring">
                    <svg
                      viewBox="0 0 120 120"
                      aria-label="Illustrative clarity score"
                    >
                      <circle
                        className="score-track"
                        cx="60"
                        cy="60"
                        r="49"
                        fill="none"
                      />

                      <circle
                        className="score-progress"
                        cx="60"
                        cy="60"
                        r="49"
                        fill="none"
                      />
                    </svg>

                    <div className="score-content">
                      <strong>68%</strong>
                      <span>CLARITY</span>
                    </div>
                  </div>

                  <div className="score-description">
                    <span className="mini-label">SCOPE STATUS</span>
                    <h4>Needs clarity</h4>

                    <p>
                      Some project details need further discussion before
                      development begins.
                    </p>

                    <span className="score-status">
                      ↗ Review suggested
                    </span>
                  </div>
                </div>

                <div className="scanner-divider" />

                <div className="scanner-stats">
                  <div className="scanner-stat">
                    <div className="stat-icon stat-confirmed">✓</div>
                    <div>
                      <strong>04</strong>
                      <span>Confirmed</span>
                    </div>
                  </div>

                  <div className="scanner-stat">
                    <div className="stat-icon stat-unclear">?</div>
                    <div>
                      <strong>03</strong>
                      <span>Unclear</span>
                    </div>
                  </div>

                  <div className="scanner-stat">
                    <div className="stat-icon stat-missing">＋</div>
                    <div>
                      <strong>02</strong>
                      <span>Missing</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="scanner-insight">
                <div className="insight-top">
                  <span className="insight-sparkle">✳</span>
                  <strong>AI-GENERATED INSIGHT</strong>
                  <span className="insight-tag">EXAMPLE</span>
                </div>

                <div className="insight-phrase">
                  <span className="insight-quote">"</span>
                  Easy to use
                  <span className="insight-flag">
                    Needs clarification
                  </span>
                </div>

                <p>
                  Does the client expect guest checkout, account
                  registration, or both?
                </p>

                <div className="insight-footer">
                  <span>Suggested clarification question</span>
                  <span>↗</span>
                </div>
              </div>

              <div className="scanner-bottom">
                <span className="scanner-bottom-icon">✧</span>
                Turning uncertainty into direction.
              </div>
            </div>
          </div>

          <div className="clarity-takeaway">
            <div className="takeaway-icon">✳</div>

            <div>
              <strong>That's where BriefReady comes in.</strong>
              <p>
                It helps identify what's clear, what's uncertain and what
                needs to be asked — before development begins.
              </p>
            </div>

            <button onClick={() => scrollTo("features")}>
              Discover the solution <span>→</span>
            </button>
          </div>

          <p className="scanner-disclaimer">
            Illustrative interface concept. The score and counts are sample
            values, not actual AI-generated results.
          </p>
        </section>

        {/* FEATURES */}
        <section className="features-section" id="features">
          <div className="section-wrap">
            <div className="section-heading-row">
              <div>
                <div className="section-kicker">WHAT BRIEFREADY DOES</div>
                <h2>
                  Clarity in every
                  <span> detail.</span>
                </h2>
              </div>

              <p>
                One structured analysis that helps turn a client's words
                into a practical starting point for the project.
              </p>
            </div>

            <div className="features-grid">
              <article className="feature-card feature-large">
                <div className="feature-symbol">✓</div>
                <span className="feature-number">01 / REQUIREMENTS</span>
                <h3>Know what's confirmed.</h3>

                <p>
                  Identify the requirements clearly stated in the original
                  client request, with evidence to support each finding.
                </p>

                <div className="feature-example">
                  <span className="example-check">✓</span>
                  <span>Build an online clothing store</span>
                  <span className="example-tag">Explicit</span>
                </div>
              </article>

              <article className="feature-card">
                <div className="feature-symbol">?</div>
                <span className="feature-number">02 / UNCERTAINTY</span>
                <h3>Spot what's unclear.</h3>

                <p>
                  Highlight vague statements and identify where more
                  specific information is needed.
                </p>

                <div className="feature-tag">"Make it attractive"</div>
              </article>

              <article className="feature-card">
                <div className="feature-symbol">＋</div>
                <span className="feature-number">03 / GAPS</span>
                <h3>Find what's missing.</h3>

                <p>
                  Surface important decisions that haven't been addressed
                  in the original request.
                </p>

                <div className="feature-tag">
                  Payment · Delivery · Login
                </div>
              </article>

              <article className="feature-card feature-wide">
                <div className="feature-symbol">↗</div>
                <span className="feature-number">04 / NEXT STEPS</span>
                <h3>Ask better questions.</h3>

                <p>
                  Generate relevant clarification questions and organise
                  the expected deliverables so the team has a clearer path
                  forward.
                </p>

                <div className="question-example">
                  "Which payment methods should customers be able to use?"
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* BEFORE AND AFTER */}
        <section className="section-wrap before-after-section">
          <div className="section-kicker">SEE THE DIFFERENCE</div>

          <div className="before-after-heading">
            <h2>
              From a vague request
              <br />
              <span>to a clearer brief.</span>
            </h2>

            <p>
              See how BriefReady helps turn everyday client language into
              structured information a team can actually work with.
            </p>
          </div>

          <div className="comparison-grid">
            <article className="comparison-card original-card">
              <div className="comparison-label">
                <span className="comparison-dot original-dot" />
                ORIGINAL CLIENT REQUEST
              </div>

              <div className="quote-mark">“</div>

              <blockquote>
                I want an attractive online store for my clothing business.
                Customers should be able to see products and order easily.
                It should be modern and simple.
              </blockquote>

              <div className="request-meta">
                A typical high-level project description
              </div>
            </article>

            <div className="comparison-arrow">→</div>

            <article className="comparison-card structured-card">
              <div className="comparison-label">
                <span className="comparison-dot structured-dot" />
                BRIEFREADY ANALYSIS
              </div>

              <div className="structured-row">
                <span className="structured-icon confirmed-icon">✓</span>
                <div>
                  <strong>Confirmed requirements</strong>
                  <p>Online clothing store · Product browsing</p>
                </div>
              </div>

              <div className="structured-row">
                <span className="structured-icon unclear-icon">?</span>
                <div>
                  <strong>Needs clarification</strong>
                  <p>Meaning of "attractive" · Ordering experience</p>
                </div>
              </div>

              <div className="structured-row">
                <span className="structured-icon missing-icon">＋</span>
                <div>
                  <strong>Missing information</strong>
                  <p>Payment methods · Delivery details</p>
                </div>
              </div>

              <div className="structured-row">
                <span className="structured-icon question-icon">↗</span>
                <div>
                  <strong>Next question</strong>
                  <p>
                    Which payment methods should the store support?
                  </p>
                </div>
              </div>
            </article>
          </div>

          <p className="comparison-disclaimer">
            Illustrative example of how a project request can be organised.
          </p>
        </section>

        {/* HOW IT WORKS */}
        <section className="process-section" id="how-it-works">
          <div className="section-wrap">
            <div className="process-heading">
              <div className="section-kicker">A SIMPLE WORKFLOW</div>

              <h2>
                Three steps.
                <span> More clarity.</span>
              </h2>

              <p>
                No complicated setup. Just a straightforward way to
                understand a project before development begins.
              </p>
            </div>

            <div className="steps-grid">
              <article className="step-card">
                <div className="step-top">
                  <span className="step-number">01</span>
                  <span className="step-icon">▤</span>
                </div>

                <h3>Paste the request</h3>
                <p>
                  Add the client's original project description into
                  BriefReady.
                </p>
              </article>

              <div className="step-line" />

              <article className="step-card">
                <div className="step-top">
                  <span className="step-number">02</span>
                  <span className="step-icon">✳</span>
                </div>

                <h3>Analyse with AI</h3>
                <p>
                  The AI organises requirements, uncertainties, missing
                  details and deliverables.
                </p>
              </article>

              <div className="step-line" />

              <article className="step-card">
                <div className="step-top">
                  <span className="step-number">03</span>
                  <span className="step-icon">✓</span>
                </div>

                <h3>Review your brief</h3>
                <p>
                  Refine the results and use the clarification questions to
                  align expectations.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* TRY BRIEFREADY */}
        <section className="try-section" id="try-brief">
          <div className="section-wrap try-layout">
            {/* LEFT CONTENT */}
            <div className="try-content">
              <span className="eyebrow">TRY BRIEFREADY</span>

              <h2>
                Turn a project idea into a
                <span className="highlight-text"> clearer plan.</span>
              </h2>

              <p className="try-description">
                See how BriefReady transforms an unstructured client request
                into organised requirements, identified gaps, and the right
                questions to ask — before development begins.
              </p>

              <div className="try-benefits">
                <div className="try-benefit">
                  <span className="benefit-check">✓</span>
                  <span>Structured project information</span>
                </div>

                <div className="try-benefit">
                  <span className="benefit-check">✓</span>
                  <span>Requirements and missing details identified</span>
                </div>

                <div className="try-benefit">
                  <span className="benefit-check">✓</span>
                  <span>Useful questions for client clarification</span>
                </div>
              </div>

              <div className="try-note">
                <span>✳</span>
                <p>
                  Better project understanding starts with asking the right
                  questions.
                </p>
              </div>
            </div>

            {/* RIGHT INTERACTIVE WORKSPACE */}
            <div className="try-workspace">
              <div className="workspace-header">
                <div>
                  <span className="workspace-label">
                    BRIEFREADY WORKSPACE
                  </span>
                  <h3>Let's clarify your next project.</h3>
                </div>

                <span className="workspace-status">
                  <span className="status-dot"></span>
                  Interactive demo
                </span>
              </div>

              <div className="workspace-body">
                <p className="workspace-instruction">
                  Paste a client's project description below. BriefReady
                  will help you see what is clear, what needs attention,
                  and what to ask next.
                </p>

                <div className="textarea-heading">
                  <label htmlFor="project-request">
                    CLIENT PROJECT DESCRIPTION
                  </label>

                  <span className="input-required">Required</span>
                </div>

                <textarea
                  id="project-request"
                  className="project-textarea"
                  placeholder="Example: I need an e-commerce website where customers can browse products, add items to a cart, and place orders..."
                  value={request}
                  onChange={(event) => {
                    setRequest(event.target.value);
                    setDemoMessage("");
                    setAnalysis(null);
                  }}
                  maxLength={3000}
                  rows={6}
                />

                <div className="textarea-footer">
                  <span>
                    Be as descriptive as possible for better results.
                  </span>

                  <span className="character-count">
                    {request.length} / 3000 characters
                  </span>
                </div>

                <button
                  className="analyse-button"
                  onClick={handleDemo}
                  disabled={!request.trim() || loading}
                >
                  {loading ? "Analysing..." : "Analyse project request"}
                  <span>{loading ? "⏳" : "→"}</span>
                </button>

                {demoMessage && (
                  <div className="demo-message" role="status">
                    {demoMessage}
                  </div>
                )}

                {analysis && (
                  <AnalysisResults analysis={analysis} />
                )}

                {!request.trim() && (
                  <p className="empty-state-hint">
                    Enter a project request to get started.
                  </p>
                )}

                <div className="example-divider">
                  <span></span>
                  <p>OR</p>
                  <span></span>
                </div>

                <button
                  className="example-request-button"
                  onClick={() => {
                    setRequest(sampleRequest);
                    setDemoMessage("");
                    setAnalysis(null);
                  }}
                >
                  <span>✳</span>
                  Try an example request
                  <span className="example-arrow">↗</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* TEAM */}
        <section className="team-section section-wrap" id="team">
          <div className="team-heading">
            <div className="section-kicker">
              THE PEOPLE BEHIND BRIEFREADY
            </div>

            <h2>
              Built with purpose.
              <span> Built by Catalyst64.</span>
            </h2>

            <p>
              A team bringing together frontend, backend, database and
              testing skills to build a smarter approach to project
              understanding.
            </p>
          </div>

          <div className="team-grid">
            {team.map((member) => (
              <article
                className="team-card"
                key={member.initials}
              >
                <div className="avatar">{member.initials}</div>
                <h3>{member.name}</h3>
                <p>{member.role}</p>
                <span className="team-member-line" />
              </article>
            ))}
          </div>
        </section>

        {/* TEAM NOTE */}
        <section className="note-section">
          <div className="section-wrap note-content">
            <div className="note-mark">“</div>

            <div>
              <div className="section-kicker">
                A NOTE FROM TEAM CATALYST64
              </div>

              <h2>
                Better understanding today.
                <span> Better projects tomorrow.</span>
              </h2>

              <p>
                We're Catalyst64, and we believe that a successful project
                begins long before the first line of code is written. With
                BriefReady, we're working to make project expectations
                clearer, communication easier and development more focused.
              </p>

              <strong>— Team Catalyst64</strong>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="faq-section section-wrap" id="faq">
          <div className="faq-layout">
            <div className="faq-intro">
              <div className="section-kicker">NEED MORE CLARITY?</div>

              <h2>
                Frequently asked
                <span> questions.</span>
              </h2>

              <p>
                A few things you might want to know about BriefReady and how
                it works.
              </p>
            </div>

            <div className="faq-list">
              {faqs.map((faq, index) => (
                <article
                  className={`faq-item ${
                    openFaq === index ? "faq-open" : ""
                  }`}
                  key={faq.question}
                >
                  <button
                    className="faq-question"
                    onClick={() =>
                      setOpenFaq(openFaq === index ? null : index)
                    }
                    aria-expanded={openFaq === index}
                  >
                    <span>{faq.question}</span>
                    <span className="faq-toggle">
                      {openFaq === index ? "−" : "+"}
                    </span>
                  </button>

                  {openFaq === index && (
                    <div className="faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="final-cta">
          <div className="section-wrap final-cta-content">
            <div className="final-cta-kicker">START WITH CLARITY</div>

            <h2>
              Make every project
              <br />
              <span>BriefReady.</span>
            </h2>

            <p>
              Bring structure to client requests and give your team a
              clearer place to begin.
            </p>

            <button
              className="button-light"
              onClick={() => scrollTo("try-brief")}
            >
              Explore BriefReady <span>→</span>
            </button>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="section-wrap footer-inner">
          <div className="footer-brand">
            <a className="brand" href="#home">
              <span className="brand-mark">B</span>
              <span>
                Brief<span className="brand-period">Ready.</span>
              </span>
            </a>

            <p>Clarity before complexity.</p>
          </div>

          <div className="footer-right">
            <span>Built by Team Catalyst64</span>
            <span>CodeAstra India 2026 · Round 2</span>
          </div>
        </div>

        <div className="section-wrap footer-bottom">
          <span>© 2026 BriefReady. All rights reserved.</span>

          <button onClick={() => scrollTo("home")}>
            Back to top ↑
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
