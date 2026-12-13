
import { useState } from "react";
import "./Dashboard.css";
import NewProject from "./NewProject";
import type { AnalysisResult } from "../AnalysisResults";
import ClientInterview from "./ClientInterview";

type ProjectStatus =
  | "Draft"
  | "In Review"
  | "Changes Requested"
  | "Completed";

type SavedProject = {
  title: string;
  client: string;
  request: string;
  analysis: AnalysisResult;
  date: string;
  status: ProjectStatus;
  progress: number;
};

type DashboardProps = {
  onLogout: () => void;
  onSaveProject?: (project: {
    title: string;
    client: string;
    request: string;
    analysis: AnalysisResult;
  }) => void;
};

type ClientFeedback = {
  projectTitle: string;
  client: string;
  response: string;
  date: string;
};

const statusProgress: Record<ProjectStatus, number> = {
  Draft: 30,
  "In Review": 60,
  "Changes Requested": 80,
  Completed: 100,
};

const projectKey = (project: SavedProject) =>
  `${project.title}::${project.client}`;

function Dashboard({ onLogout, onSaveProject }: DashboardProps) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [showNewProject, setShowNewProject] = useState(false);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);
  const [successMessage, setSuccessMessage] = useState("");

  const [reviewingProjectKey, setReviewingProjectKey] = useState<string | null>(null);
  const [detailsProjectKey, setDetailsProjectKey] = useState<string | null>(null);
  const [clientResponse, setClientResponse] = useState("");
  const [feedbackList, setFeedbackList] = useState<ClientFeedback[]>([]);
  const [sampleStatusOverrides, setSampleStatusOverrides] = useState<
    Record<string, ProjectStatus>
  >({});

  const sampleProjects: SavedProject[] = [
    {
      title: "E-commerce Website",
      client: "Olivia Sharma",
      date: "Today",
      status: "In Review",
      progress: 60,
      request: "",
      analysis: {
        project_overview: "",
        confirmed: [],
        unclear: [],
        missing: [],
        deliverables: [],
        clarification_questions: [],
      },
    },
    {
      title: "Portfolio Website",
      client: "Arjun Mehta",
      date: "Yesterday",
      status: "Completed",
      progress: 100,
      request: "",
      analysis: {
        project_overview: "",
        confirmed: [],
        unclear: [],
        missing: [],
        deliverables: [],
        clarification_questions: [],
      },
    },
    {
      title: "Mobile App Design",
      client: "Riya Kapoor",
      date: "2 days ago",
      status: "Draft",
      progress: 30,
      request: "",
      analysis: {
        project_overview: "",
        confirmed: [],
        unclear: [],
        missing: [],
        deliverables: [],
        clarification_questions: [],
      },
    },
  ];

  const allProjects = [
    ...savedProjects,
    ...sampleProjects.map((project) => {
      const status =
        sampleStatusOverrides[projectKey(project)] ?? project.status;

      return {
        ...project,
        status,
        progress: statusProgress[status],
      };
    }),
  ];

  const selectedProject =
    allProjects.find(
      (project) => projectKey(project) === detailsProjectKey
    ) ?? null;

  const reviewingProject =
    allProjects.find(
      (project) => projectKey(project) === reviewingProjectKey
    ) ?? null;

  const navigation = [
    { name: "Overview", icon: "⌂" },
    { name: "My Projects", icon: "▤" },
    { name: "Client Reviews", icon: "☷" },
    { name: "Client Interview", icon: "✧" },
  ];

  const handleSaveProject = (project: {
    title: string;
    client: string;
    request: string;
    analysis: AnalysisResult;
  }) => {
    const newProject: SavedProject = {
      ...project,
      date: "Just now",
      status: "Draft",
      progress: 30,
    };

    setSavedProjects((current) => [newProject, ...current]);
    onSaveProject?.(project);
    setShowNewProject(false);
    setActiveTab("My Projects");
    setSuccessMessage("Your project has been saved successfully!");
  };

  const handleStatusChange = (
    project: SavedProject,
    newStatus: ProjectStatus
  ) => {
    const key = projectKey(project);
    const isSaved = savedProjects.some(
      (item) => projectKey(item) === key
    );

    if (isSaved) {
      setSavedProjects((current) =>
        current.map((item) =>
          projectKey(item) === key
            ? {
                ...item,
                status: newStatus,
                progress: statusProgress[newStatus],
              }
            : item
        )
      );
    } else {
      setSampleStatusOverrides((current) => ({
        ...current,
        [key]: newStatus,
      }));
    }

    setSuccessMessage(`Project status updated to "${newStatus}".`);
  };

  const handleSubmitFeedback = () => {
    if (!reviewingProject || !clientResponse.trim()) return;

    const feedback: ClientFeedback = {
      projectTitle: reviewingProject.title,
      client: reviewingProject.client,
      response: clientResponse.trim(),
      date: "Just now",
    };

    setFeedbackList((current) => [feedback, ...current]);
    handleStatusChange(reviewingProject, "Changes Requested");
    setClientResponse("");
    setReviewingProjectKey(null);
    setActiveTab("Client Reviews");
    setSuccessMessage("Client feedback submitted successfully!");
  };

  const openClientPreview = (project: SavedProject) => {
    setReviewingProjectKey(projectKey(project));
    setDetailsProjectKey(null);
    setClientResponse("");
  };

  const openProjectDetails = (project: SavedProject) => {
    setDetailsProjectKey(projectKey(project));
    setReviewingProjectKey(null);
  };

  const renderProject = (project: SavedProject, index: number) => (
    <div
      key={`${projectKey(project)}-${index}`}
      style={{
        background: "#fff",
        padding: "20px",
        borderRadius: "16px",
        border: "1px solid #eee8f3",
        boxShadow: "0 5px 18px rgba(60,45,80,0.04)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <h3 style={{ margin: "0 0 7px", color: "#39304f" }}>
            {project.title}
          </h3>
          <p style={{ margin: 0, color: "#777", fontSize: "13px" }}>
            Client: {project.client} · {project.date}
          </p>
        </div>

        <span
          style={{
            padding: "7px 12px",
            borderRadius: "20px",
            background:
              project.status === "Completed"
                ? "#e4efe7"
                : project.status === "Changes Requested"
                  ? "#faeae2"
                  : project.status === "In Review"
                    ? "#eee7f8"
                    : "#f2f0f5",
            color: "#514568",
            fontSize: "12px",
            fontWeight: 700,
          }}
        >
          {project.status}
        </span>
      </div>

      <div style={{ marginTop: "18px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "12px",
            color: "#777",
            marginBottom: "7px",
          }}
        >
          <span>Project progress</span>
          <strong>{project.progress}%</strong>
        </div>

        <div
          style={{
            height: "8px",
            background: "#eeeaf3",
            borderRadius: "10px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${project.progress}%`,
              height: "100%",
              background: "#7963ad",
              borderRadius: "10px",
              transition: "width 0.3s ease",
            }}
          />
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          marginTop: "18px",
          alignItems: "center",
        }}
      >
        <label
          htmlFor={`status-${index}`}
          style={{ fontSize: "13px", fontWeight: 600, color: "#514568" }}
        >
          Update status:
        </label>

        <select
          id={`status-${index}`}
          value={project.status}
          onChange={(event) =>
            handleStatusChange(
              project,
              event.target.value as ProjectStatus
            )
          }
          style={{
            padding: "9px 12px",
            border: "1px solid #ddd4e9",
            borderRadius: "9px",
            background: "#faf7fc",
            color: "#39304f",
            font: "inherit",
            fontSize: "13px",
          }}
        >
          <option value="Draft">Draft</option>
          <option value="In Review">In Review</option>
          <option value="Changes Requested">Changes Requested</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          marginTop: "16px",
        }}
      >
        <button
          className="view-all-button"
          onClick={() => openProjectDetails(project)}
        >
          View Project Details →
        </button>

        {savedProjects.some(
          (item) => projectKey(item) === projectKey(project)
        ) && (
          <button
            className="view-all-button"
            onClick={() => openClientPreview(project)}
          >
            Client Preview →
          </button>
        )}
      </div>
    </div>
  );

  const renderProjectDetails = (project: SavedProject) => {
    const projectFeedback = feedbackList.filter(
      (feedback) =>
        feedback.projectTitle === project.title &&
        feedback.client === project.client
    );

    return (
      <div
        style={{
          maxWidth: "1000px",
          margin: "0 auto",
          background: "#fff",
          padding: "28px",
          borderRadius: "20px",
          border: "1px solid #eee8f3",
          boxShadow: "0 12px 35px rgba(60,45,80,0.06)",
        }}
      >
        <button
          className="view-all-button"
          onClick={() => setDetailsProjectKey(null)}
          style={{ marginBottom: "24px" }}
        >
          ← Back to Projects
        </button>

        <span className="dashboard-eyebrow">PROJECT WORKSPACE</span>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "18px",
            flexWrap: "wrap",
            marginTop: "10px",
          }}
        >
          <div>
            <h1 style={{ color: "#39304f", margin: "0 0 8px" }}>
              {project.title}
            </h1>
            <p style={{ color: "#777", margin: 0 }}>
              Client: {project.client} · Created: {project.date}
            </p>
          </div>

          <span
            style={{
              background: "#eee7f8",
              color: "#514568",
              padding: "9px 15px",
              borderRadius: "20px",
              fontSize: "13px",
              fontWeight: 700,
            }}
          >
            {project.status}
          </span>
        </div>

        <div
          style={{
            marginTop: "24px",
            padding: "20px",
            background: "#f0ebf8",
            borderRadius: "15px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "10px",
            }}
          >
            <strong style={{ color: "#39304f" }}>Project Progress</strong>
            <strong style={{ color: "#7963ad" }}>{project.progress}%</strong>
          </div>
          <div
            style={{
              height: "10px",
              background: "#ddd5eb",
              borderRadius: "20px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${project.progress}%`,
                height: "100%",
                background: "#7963ad",
                borderRadius: "20px",
              }}
            />
          </div>
        </div>

        <div style={{ marginTop: "30px" }}>
          <h2 style={{ color: "#39304f" }}>Original Client Request</h2>
          <div
            style={{
              padding: "18px",
              background: "#faf7fc",
              borderRadius: "13px",
              lineHeight: 1.8,
              color: "#514568",
              whiteSpace: "pre-wrap",
            }}
          >
            {project.request ||
              "No original client request is available for this sample project."}
          </div>
        </div>

        <div style={{ marginTop: "30px" }}>
          <span className="dashboard-eyebrow">AI PROJECT INTELLIGENCE</span>
          <h2 style={{ color: "#39304f" }}>Project Analysis</h2>

          <div
            style={{
              padding: "20px",
              background: "#f0ebf8",
              borderRadius: "14px",
              marginBottom: "20px",
            }}
          >
            <h3 style={{ marginTop: 0 }}>✳ Project Overview</h3>
            <p style={{ lineHeight: 1.8, marginBottom: 0 }}>
              {project.analysis.project_overview ||
                "No project overview is available for this sample project."}
            </p>
          </div>

          <h3 style={{ color: "#39304f" }}>✓ Confirmed Requirements</h3>
          {project.analysis.confirmed.length ? (
            project.analysis.confirmed.map((item, index) => (
              <div
                key={index}
                style={{
                  padding: "15px",
                  background: "#f3f8f3",
                  borderRadius: "12px",
                  marginBottom: "10px",
                }}
              >
                <strong>{item.requirement}</strong>
                <p style={{ marginBottom: 0, color: "#777", lineHeight: 1.6 }}>
                  Evidence: {item.evidence}
                </p>
              </div>
            ))
          ) : (
            <p style={{ color: "#888" }}>No confirmed requirements available.</p>
          )}

          <h3 style={{ color: "#39304f", marginTop: "26px" }}>
            ? Unclear Requirements
          </h3>
          {project.analysis.unclear.length ? (
            project.analysis.unclear.map((item, index) => (
              <div
                key={index}
                style={{
                  padding: "15px",
                  background: "#fff7ed",
                  borderRadius: "12px",
                  marginBottom: "10px",
                }}
              >
                <strong>{item.requirement}</strong>
                <p style={{ color: "#777", marginBottom: "5px" }}>
                  Evidence: {item.evidence}
                </p>
                <p style={{ color: "#777", marginBottom: 0 }}>
                  Why unclear: {item.why_unclear}
                </p>
              </div>
            ))
          ) : (
            <p style={{ color: "#888" }}>No unclear requirements available.</p>
          )}

          <h3 style={{ color: "#39304f", marginTop: "26px" }}>
            + Missing Information
          </h3>
          {project.analysis.missing.length ? (
            project.analysis.missing.map((item, index) => (
              <div
                key={index}
                style={{
                  padding: "15px",
                  background: "#faf7fc",
                  borderRadius: "12px",
                  marginBottom: "10px",
                }}
              >
                <strong>{item.item}</strong>
                <p style={{ color: "#777", marginBottom: 0 }}>
                  {item.why_needed}
                </p>
              </div>
            ))
          ) : (
            <p style={{ color: "#888" }}>No missing information available.</p>
          )}

          <h3 style={{ color: "#39304f", marginTop: "26px" }}>
            ▤ Expected Deliverables
          </h3>
          {project.analysis.deliverables.length ? (
            <ul style={{ lineHeight: 2, color: "#514568" }}>
              {project.analysis.deliverables.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : (
            <p style={{ color: "#888" }}>No deliverables available.</p>
          )}

          <h3 style={{ color: "#39304f", marginTop: "26px" }}>
            ↗ Client Clarification Questions
          </h3>
          {project.analysis.clarification_questions.length ? (
            project.analysis.clarification_questions.map((item, index) => (
              <div
                key={index}
                style={{
                  padding: "15px",
                  background: "#f7f5fa",
                  borderRadius: "12px",
                  marginBottom: "10px",
                }}
              >
                <strong>
                  {index + 1}. {item.question}
                </strong>
                <p
                  style={{
                    color: "#7963ad",
                    marginBottom: 0,
                    fontSize: "13px",
                  }}
                >
                  {item.priority} priority
                </p>
              </div>
            ))
          ) : (
            <p style={{ color: "#888" }}>
              No clarification questions available.
            </p>
          )}
        </div>

        <div style={{ marginTop: "32px" }}>
          <h2 style={{ color: "#39304f" }}>Client Feedback & Corrections</h2>
          {projectFeedback.length ? (
            projectFeedback.map((feedback, index) => (
              <div
                key={index}
                style={{
                  padding: "18px",
                  background: "#f3f8f3",
                  borderRadius: "12px",
                  marginBottom: "12px",
                }}
              >
                <strong>{feedback.client}</strong>
                <span
                  style={{
                    color: "#888",
                    fontSize: "12px",
                    marginLeft: "10px",
                  }}
                >
                  {feedback.date}
                </span>
                <p style={{ lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
                  {feedback.response}
                </p>
              </div>
            ))
          ) : (
            <p style={{ color: "#888" }}>
              No client feedback has been submitted for this project yet.
            </p>
          )}
        </div>

        <div style={{ marginTop: "30px" }}>
          <label
            htmlFor="details-status"
            style={{
              display: "block",
              fontWeight: 700,
              color: "#39304f",
              marginBottom: "10px",
            }}
          >
            Update Project Status
          </label>
          <select
            id="details-status"
            value={project.status}
            onChange={(event) =>
              handleStatusChange(
                project,
                event.target.value as ProjectStatus
              )
            }
            style={{
              padding: "12px 15px",
              border: "1px solid #ddd4e9",
              borderRadius: "10px",
              background: "#faf7fc",
              color: "#39304f",
              font: "inherit",
            }}
          >
            <option value="Draft">Draft</option>
            <option value="In Review">In Review</option>
            <option value="Changes Requested">Changes Requested</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div
          style={{
            marginTop: "26px",
            padding: "20px",
            background: "#f0ebf8",
            borderRadius: "14px",
          }}
        >
          <h3 style={{ color: "#39304f", marginTop: 0 }}>
            Need an updated analysis?
          </h3>
          <p style={{ color: "#665d75", lineHeight: 1.7 }}>
            Re-analysis will use the latest client corrections once the
            backend analysis workflow is connected.
          </p>
          <button
            className="new-project-button"
            onClick={() =>
              setSuccessMessage(
                "Re-analysis will be available when the backend integration is ready."
              )
            }
          >
            Re-analyse Project →
          </button>
        </div>
      </div>
    );
  };

  if (showNewProject) {
    return (
      <NewProject
        onBack={() => setShowNewProject(false)}
        onSave={handleSaveProject}
      />
    );
  }

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <a href="/" className="dashboard-logo">
          <span className="dashboard-logo-mark">B</span>
          <span>
            BriefReady<span className="dashboard-logo-period">.</span>
          </span>
        </a>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="dashboard-nav">
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`dashboard-nav-item ${
                activeTab === item.name ? "active" : ""
              }`}
              onClick={() => {
                setActiveTab(item.name);
                setReviewingProjectKey(null);
                setDetailsProjectKey(null);
              }}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <span>✦</span>
            <strong>Need a little help?</strong>
            <p>Make every project clearer with BriefReady.</p>
            <button onClick={() => setActiveTab("Overview")}>
              Explore workspace →
            </button>
          </div>

          <button className="sidebar-logout" onClick={onLogout}>
            ↪ Log out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="dashboard-breadcrumb">
              Workspace / {activeTab}
              {selectedProject ? ` / ${selectedProject.title}` : ""}
            </span>
            <p>YOUR PROJECT INTELLIGENCE SPACE</p>
          </div>

          <div className="dashboard-profile">
            <div className="dashboard-avatar">D</div>
            <div>
              <strong>Developer</strong>
              <span>My workspace</span>
            </div>
          </div>
        </header>

        <section className="dashboard-content">
          {successMessage && (
            <div
              style={{
                marginBottom: "22px",
                padding: "14px 18px",
                borderRadius: "12px",
                background: "#e8f3e9",
                color: "#416b4a",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              ✓ {successMessage}
              <button
                onClick={() => setSuccessMessage("")}
                style={{
                  float: "right",
                  border: "none",
                  background: "transparent",
                  color: "#416b4a",
                  cursor: "pointer",
                }}
                aria-label="Dismiss success message"
              >
                ✕
              </button>
            </div>
          )}

          {activeTab === "Overview" && (
            <>
              <div className="dashboard-welcome">
                <div>
                  <span className="dashboard-eyebrow">✳ YOUR WORKSPACE</span>
                  <h1>Good to see you again!</h1>
                  <p>
                    Keep your projects organised and turn unclear requests
                    into confident plans.
                  </p>
                </div>
                <button
                  className="new-project-button"
                  onClick={() => setShowNewProject(true)}
                >
                  + New Project
                </button>
              </div>

              <div className="dashboard-stats">
                <div className="stat-card lavender-stat">
                  <span>Total Projects</span>
                  <strong>{allProjects.length}</strong>
                  <small>Across your workspace</small>
                  <div className="stat-decoration">▤</div>
                </div>

                <div className="stat-card peach-stat">
                  <span>Pending Reviews</span>
                  <strong>
                    {
                      allProjects.filter(
                        (project) =>
                          project.status === "In Review" ||
                          project.status === "Changes Requested"
                      ).length
                    }
                  </strong>
                  <small>Awaiting review or changes</small>
                  <div className="stat-decoration">◷</div>
                </div>

                <div className="stat-card sage-stat">
                  <span>Completed</span>
                  <strong>
                    {
                      allProjects.filter(
                        (project) => project.status === "Completed"
                      ).length
                    }
                  </strong>
                  <small>Projects successfully finished</small>
                  <div className="stat-decoration">✓</div>
                </div>
              </div>

              <div className="dashboard-section-heading">
                <div>
                  <span className="dashboard-eyebrow">
                    YOUR WORK, IN ONE PLACE
                  </span>
                  <h2>Recent Projects</h2>
                  <p>Pick up where you left off.</p>
                </div>
                <button
                  className="view-all-button"
                  onClick={() => setActiveTab("My Projects")}
                >
                  View all projects →
                </button>
              </div>

              <div className="dashboard-project-grid">
                {allProjects.slice(0, 3).map(renderProject)}
              </div>

              <div className="dashboard-bottom-banner">
                <div>
                  <span>✦ A clearer start makes a better finish.</span>
                  <h2>Have a new client request?</h2>
                  <p>
                    Let AI help you understand the scope before you begin.
                  </p>
                </div>
                <button onClick={() => setShowNewProject(true)}>
                  Analyse a request →
                </button>
              </div>
            </>
          )}

          {activeTab === "My Projects" && (
            <>
              {selectedProject ? (
                renderProjectDetails(selectedProject)
              ) : (
                <>
                  <div className="dashboard-welcome">
                    <div>
                      <span className="dashboard-eyebrow">PROJECT LIBRARY</span>
                      <h1>My Projects</h1>
                      <p>Manage your projects and track their progress.</p>
                    </div>
                    <button
                      className="new-project-button"
                      onClick={() => setShowNewProject(true)}
                    >
                      + New Project
                    </button>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(260px, 1fr))",
                      gap: "18px",
                    }}
                  >
                    {allProjects.map(renderProject)}
                  </div>
                </>
              )}
            </>
          )}

          {activeTab === "Client Reviews" && (
            <>
              {reviewingProject ? (
                <div
                  style={{
                    maxWidth: "850px",
                    margin: "0 auto",
                    padding: "28px",
                    borderRadius: "20px",
                    background: "#fff",
                    border: "1px solid #eee8f3",
                    boxShadow: "0 12px 35px rgba(60,45,80,0.06)",
                  }}
                >
                  <button
                    className="view-all-button"
                    onClick={() => setReviewingProjectKey(null)}
                    style={{ marginBottom: "25px" }}
                  >
                    ← Back to Client Reviews
                  </button>

                  <span className="dashboard-eyebrow">
                    BRIEFREADY · CLIENT REVIEW
                  </span>
                  <h1 style={{ marginBottom: "8px" }}>Review your project</h1>
                  <p style={{ color: "#777", lineHeight: 1.7 }}>
                    Hello {reviewingProject.client}, please review the project
                    details below and share any corrections or additional
                    information.
                  </p>

                  <div
                    style={{
                      background: "#f0ebf8",
                      padding: "22px",
                      borderRadius: "15px",
                      margin: "24px 0",
                    }}
                  >
                    <h2 style={{ marginTop: 0 }}>{reviewingProject.title}</h2>
                    <p style={{ lineHeight: 1.7 }}>
                      {reviewingProject.analysis.project_overview ||
                        "Please review the project requirements and share your feedback."}
                    </p>
                  </div>

                  <h2>Confirmed Requirements</h2>
                  {reviewingProject.analysis.confirmed.length ? (
                    reviewingProject.analysis.confirmed.map((item, index) => (
                      <div
                        key={index}
                        style={{
                          padding: "14px",
                          marginBottom: "10px",
                          background: "#f3f8f3",
                          borderRadius: "12px",
                        }}
                      >
                        <strong>✓ {item.requirement}</strong>
                        <p style={{ marginBottom: 0, color: "#777" }}>
                          {item.evidence}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p style={{ color: "#888" }}>
                      No confirmed requirements available.
                    </p>
                  )}

                  <h2 style={{ marginTop: "28px" }}>
                    Requirements Needing Clarification
                  </h2>
                  {reviewingProject.analysis.unclear.length ? (
                    reviewingProject.analysis.unclear.map((item, index) => (
                      <div
                        key={index}
                        style={{
                          padding: "14px",
                          marginBottom: "10px",
                          background: "#fff7ed",
                          borderRadius: "12px",
                        }}
                      >
                        <strong>{item.requirement}</strong>
                        <p style={{ marginBottom: "5px", color: "#777" }}>
                          {item.why_unclear}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p style={{ color: "#888" }}>
                      No unclear requirements available.
                    </p>
                  )}

                  <h2 style={{ marginTop: "28px" }}>
                    Questions for the Client
                  </h2>
                  {reviewingProject.analysis.clarification_questions.length ? (
                    reviewingProject.analysis.clarification_questions.map(
                      (item, index) => (
                        <div
                          key={index}
                          style={{
                            padding: "14px",
                            marginBottom: "10px",
                            background: "#f7f5fa",
                            borderRadius: "12px",
                          }}
                        >
                          <strong>
                            {index + 1}. {item.question}
                          </strong>
                          <p
                            style={{
                              marginBottom: 0,
                              color: "#7963ad",
                              fontSize: "13px",
                            }}
                          >
                            {item.priority} priority
                          </p>
                        </div>
                      )
                    )
                  ) : (
                    <p style={{ color: "#888" }}>
                      No clarification questions available.
                    </p>
                  )}

                  <div style={{ marginTop: "30px" }}>
                    <label
                      htmlFor="client-feedback"
                      style={{
                        display: "block",
                        fontWeight: 700,
                        marginBottom: "10px",
                      }}
                    >
                      Your answers, corrections and additional comments
                    </label>
                    <textarea
                      id="client-feedback"
                      value={clientResponse}
                      onChange={(event) =>
                        setClientResponse(event.target.value)
                      }
                      placeholder="Write your answers or corrections here..."
                      rows={7}
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: "16px",
                        border: "1px solid #ddd4e9",
                        borderRadius: "12px",
                        font: "inherit",
                        resize: "vertical",
                      }}
                    />
                    <button
                      className="new-project-button"
                      style={{ marginTop: "18px" }}
                      disabled={!clientResponse.trim()}
                      onClick={handleSubmitFeedback}
                    >
                      Submit Client Feedback →
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="dashboard-welcome">
                    <div>
                      <span className="dashboard-eyebrow">
                        CLIENT COLLABORATION
                      </span>
                      <h1>Client Reviews</h1>
                      <p>
                        Preview project requirements and collect client
                        clarifications.
                      </p>
                    </div>
                  </div>

                  <div
                    style={{
                      background: "#fff",
                      padding: "24px",
                      borderRadius: "18px",
                      marginBottom: "28px",
                      border: "1px solid #eee8f3",
                    }}
                  >
                    <h2 style={{ marginTop: 0 }}>Projects ready for review</h2>
                    <p style={{ color: "#777", lineHeight: 1.7 }}>
                      Open a saved project to preview what your client will
                      review.
                    </p>

                    {savedProjects.length === 0 ? (
                      <div className="dashboard-empty-state">
                        <div>✉</div>
                        <h2>No saved projects yet</h2>
                        <p>
                          Create and save a project before preparing a client
                          review.
                        </p>
                        <button onClick={() => setShowNewProject(true)}>
                          Create a project →
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: "grid", gap: "14px" }}>
                        {savedProjects.map((project, index) => (
                          <div
                            key={`${projectKey(project)}-${index}`}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "16px",
                              flexWrap: "wrap",
                              padding: "18px",
                              borderRadius: "14px",
                              background: "#faf7fc",
                              border: "1px solid #eee8f3",
                            }}
                          >
                            <div>
                              <strong>{project.title}</strong>
                              <p
                                style={{
                                  margin: "6px 0 0",
                                  color: "#777",
                                  fontSize: "13px",
                                }}
                              >
                                Client: {project.client}
                              </p>
                            </div>
                            <button
                              className="new-project-button"
                              onClick={() => openClientPreview(project)}
                            >
                              Open Client Preview →
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      background: "#f0ebf8",
                      padding: "24px",
                      borderRadius: "18px",
                    }}
                  >
                    <h2 style={{ marginTop: 0 }}>Submitted feedback</h2>
                    {feedbackList.length === 0 ? (
                      <p style={{ color: "#777", lineHeight: 1.7 }}>
                        Client responses will appear here after a review is
                        submitted.
                      </p>
                    ) : (
                      <div style={{ display: "grid", gap: "14px" }}>
                        {feedbackList.map((feedback, index) => (
                          <div
                            key={`${feedback.projectTitle}-${index}`}
                            style={{
                              padding: "18px",
                              background: "#fff",
                              borderRadius: "12px",
                            }}
                          >
                            <strong>{feedback.projectTitle}</strong>
                            <p style={{ color: "#777", fontSize: "13px" }}>
                              Client: {feedback.client} · {feedback.date}
                            </p>
                            <p
                              style={{
                                lineHeight: 1.7,
                                whiteSpace: "pre-wrap",
                              }}
                            >
                              {feedback.response}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          )}

          {/* Client Interview stays mounted so its local conversation state
              remains available when switching dashboard tabs. */}
          <div
            style={{
              display: activeTab === "Client Interview" ? "block" : "none",
            }}
          >
            <ClientInterview
              projects={allProjects.map((project) => ({
                key: projectKey(project),
                title: project.title,
                client: project.client,
                request: project.request,
              }))}
            />
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
