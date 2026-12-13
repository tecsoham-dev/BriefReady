
import { useState, type FormEvent } from "react";
import "./Dashboard.css";
import "./NewProject.css";
import AnalysisResults, { type AnalysisResult } from "../AnalysisResults";

type NewProjectProps = {
  onBack: () => void;
  onSave: (project: {
    title: string;
    client: string;
    request: string;
    analysis: AnalysisResult;
  }) => void;
};

function createDemoAnalysis(request: string): AnalysisResult {
  const text = request.toLowerCase();

  const confirmed: AnalysisResult["confirmed"] = [];
  const unclear: AnalysisResult["unclear"] = [];
  const missing: AnalysisResult["missing"] = [];
  const deliverables: string[] = [];
  const clarification_questions: AnalysisResult["clarification_questions"] = [];

  const addConfirmed = (requirement: string, evidence: string) => {
    confirmed.push({ requirement, evidence });
    deliverables.push(requirement);
  };

  if (text.includes("website") || text.includes("web app")) {
    addConfirmed("Website development", "The client requested a website.");
  }

  if (text.includes("mobile") || text.includes("responsive")) {
    addConfirmed("Responsive design", "The client mentioned mobile compatibility.");
  }

  if (text.includes("login") || text.includes("account")) {
    addConfirmed("User authentication", "The client mentioned user accounts or login.");
  }

  if (text.includes("payment") || text.includes("razorpay")) {
    addConfirmed("Online payment integration", "The client mentioned online payments.");
  }

  if (text.includes("cart")) {
    addConfirmed("Shopping cart functionality", "The client mentioned a shopping cart.");
  }

  if (text.includes("admin")) {
    addConfirmed("Admin panel", "The client mentioned an admin panel.");
  }

  if (text.includes("search")) {
    addConfirmed("Search functionality", "The client mentioned a search option.");
  }

  if (text.includes("dashboard")) {
    addConfirmed("Dashboard", "The client mentioned a dashboard.");
  }

  const uncertainTopics = [
    {
      keywords: ["budget", "cost", "price"],
      requirement: "Project budget",
      question: "What is the expected budget for this project?",
      why: "A budget is needed to decide the project scope and suitable technologies."
    },
    {
      keywords: ["deadline", "timeline", "launch"],
      requirement: "Project timeline",
      question: "What is your expected project deadline or launch date?",
      why: "A timeline helps plan development and delivery milestones."
    },
    {
      keywords: ["delivery", "shipping", "tracking"],
      requirement: "Delivery and tracking process",
      question: "Which delivery partner or tracking system would you prefer?",
      why: "The delivery workflow and tracking requirements have not been fully specified."
    },
    {
      keywords: ["return", "refund"],
      requirement: "Return and refund policy",
      question: "What return and refund policy should the platform follow?",
      why: "The policy needs to be defined before the relevant functionality is built."
    },
    {
      keywords: ["review", "rating"],
      requirement: "Customer reviews and ratings",
      question: "Should customers be able to submit product reviews and ratings?",
      why: "The client has not clearly confirmed this feature."
    },
  ];

  uncertainTopics.forEach((topic) => {
    if (topic.keywords.some((keyword) => text.includes(keyword))) {
      unclear.push({
        requirement: topic.requirement,
        evidence: "This topic appears in the client request but needs further detail.",
        why_unclear: topic.why,
      });

      clarification_questions.push({
        question: topic.question,
        priority: "Medium",
      });
    }
  });

  missing.push(
    {
      item: "Project budget",
      why_needed: "Helps determine the project scope, resources and technical approach.",
    },
    {
      item: "Expected timeline",
      why_needed: "Helps establish milestones and a realistic delivery schedule.",
    },
    {
      item: "Design references or brand assets",
      why_needed: "Helps the team understand the client's preferred visual direction.",
    }
  );

  if (clarification_questions.length === 0) {
    clarification_questions.push(
      {
        question: "What is your expected project budget?",
        priority: "High",
      },
      {
        question: "What is your preferred project delivery date?",
        priority: "High",
      },
      {
        question: "Do you have any design references or examples?",
        priority: "Medium",
      }
    );
  }

  if (confirmed.length === 0) {
    confirmed.push({
      requirement: "Initial project request received",
      evidence: "The client has provided a project description.",
    });
  }

  if (deliverables.length === 0) {
    deliverables.push("Review and confirm the project requirements.");
  }

  return {
    project_overview:
      "This is a demonstration analysis generated locally from the submitted client request. Review the identified requirements and confirm all details with the client before development.",
    confirmed,
    unclear,
    missing,
    deliverables,
    clarification_questions,
  };
}

function NewProject({ onBack, onSave }: NewProjectProps) {
  const [title, setTitle] = useState("");
  const [client, setClient] = useState("");
  const [request, setRequest] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyse = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setAnalysis(null);

    if (!request.trim()) {
      setError("Please enter the client's project request.");
      return;
    }

    setLoading(true);

    // Local demo analysis. No backend connection is needed.
    window.setTimeout(() => {
      try {
        const result = createDemoAnalysis(request.trim());
        setAnalysis(result);
      } catch {
        setError("Something went wrong. Please try again.");
      } finally {
        setLoading(false);
      }
    }, 700);
  };

  const handleSave = () => {
    if (!analysis) return;

    onSave({
      title: title.trim(),
      client: client.trim(),
      request: request.trim(),
      analysis,
    });
  };

  return (
    <main className="new-project-page">
      <header className="new-project-header">
        <button type="button" className="new-project-back" onClick={onBack}>
          ← Back to dashboard
        </button>
        <span className="dashboard-eyebrow">BRIEFREADY WORKSPACE</span>
      </header>

      <section className="new-project-intro">
        <span className="dashboard-eyebrow">✳ START WITH CLARITY</span>
        <h1>Create a New Project</h1>
        <p>
          Add your client's request and let BriefReady turn it into
          structured project intelligence.
        </p>
      </section>

      <form className="new-project-form" onSubmit={handleAnalyse}>
        <div className="new-project-form-heading">
          <span>01</span>
          <div>
            <h2>Project details</h2>
            <p>Start by giving your project a name and client details.</p>
          </div>
        </div>

        <div className="new-project-fields">
          <div className="new-project-field">
            <label htmlFor="project-title">Project name</label>
            <input
              id="project-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. E-commerce Website"
              required
            />
          </div>

          <div className="new-project-field">
            <label htmlFor="client-name">Client name</label>
            <input
              id="client-name"
              value={client}
              onChange={(e) => setClient(e.target.value)}
              placeholder="e.g. Olivia Sharma"
              required
            />
          </div>
        </div>

        <div className="new-project-form-heading request-heading">
          <span>02</span>
          <div>
            <h2>Client's original request</h2>
            <p>Paste the client's message without changing its meaning.</p>
          </div>
        </div>

        <div className="new-project-field">
          <label htmlFor="client-request">Project request</label>
          <textarea
            id="client-request"
            value={request}
            onChange={(e) => {
              setRequest(e.target.value);
              setAnalysis(null);
              setError("");
            }}
            placeholder="Paste your client's project requirements here..."
            rows={9}
            required
          />
          <span className="new-project-hint">
            Tip: Include the complete client message for better analysis.
          </span>
        </div>

        {error && <p className="new-project-error">{error}</p>}

        <button
          type="submit"
          className="new-project-analyse"
          disabled={loading || !request.trim()}
        >
          {loading ? "Preparing your demo analysis..." : "✳ Analyse Request →"}
        </button>
      </form>

      {analysis && (
        <section className="new-project-results">
          <div className="new-project-form-heading">
            <span>03</span>
            <div>
              <h2>Your project intelligence</h2>
              <p>
                Demo analysis generated locally. Review it before saving.
              </p>
            </div>
          </div>

          <AnalysisResults analysis={analysis} />

          <button
            type="button"
            className="new-project-save"
            onClick={handleSave}
          >
            Save Project →
          </button>
        </section>
      )}
    </main>
  );
}

export default NewProject;
