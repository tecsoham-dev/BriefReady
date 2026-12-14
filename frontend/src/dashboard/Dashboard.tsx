
import { useCallback, useEffect, useMemo, useState } from "react";
import "./Dashboard.css";
import NewProject from "./NewProject";
import ClientInterview from "./ClientInterview";
import type { AnalysisResult } from "../AnalysisResults";
import type { AuthUser, BackendProjectStatus, ClientReviewRecord, ProjectRecord } from "../api";
import {
  createClientReviewLink,
  getClientReviews,
  getProjectById,
  getProjects,
  updateProjectStatus,
} from "../api";

type ProjectStatus = "Draft" | "In Progress" | "In Review" | "Changes Requested" | "Completed";

type SavedProject = {
  id: string;
  title: string;
  client: string;
  request: string;
  analysis: AnalysisResult;
  date: string;
  status: ProjectStatus;
  backendStatus: BackendProjectStatus;
  progress: number;
};

type DashboardProps = {
  user: AuthUser;
  onLogout: () => void;
};

const statusProgress: Record<ProjectStatus, number> = {
  Draft: 30,
  "In Progress": 45,
  "In Review": 60,
  "Changes Requested": 80,
  Completed: 100,
};

const toUiStatus = (status: BackendProjectStatus): ProjectStatus => {
  switch (status) {
    case "in_progress": return "In Progress";
    case "pending_client_review": return "In Review";
    case "changes_requested": return "Changes Requested";
    case "completed": return "Completed";
    default: return "Draft";
  }
};

const toBackendStatus = (status: ProjectStatus): BackendProjectStatus => {
  switch (status) {
    case "In Progress": return "in_progress";
    case "In Review": return "pending_client_review";
    case "Changes Requested": return "changes_requested";
    case "Completed": return "completed";
    default: return "draft";
  }
};

const fromRecord = (record: ProjectRecord): SavedProject => {
  const status = toUiStatus(record.status);
  return {
    id: record.id,
    title: record.project_title,
    client: record.client_name,
    request: record.original_request,
    analysis: {
      project_overview: record.project_overview,
      confirmed: record.confirmed || [],
      unclear: record.unclear || [],
      missing: record.missing || [],
      deliverables: record.deliverables || [],
      clarification_questions: record.clarification_questions || [],
    },
    date: new Date(record.updated_at || record.created_at).toLocaleDateString(),
    status,
    backendStatus: record.status,
    progress: statusProgress[status],
  };
};

function Dashboard({ user, onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [showNewProject, setShowNewProject] = useState(false);
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [reviews, setReviews] = useState<ClientReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSlowLoadingHint, setShowSlowLoadingHint] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [reviewLink, setReviewLink] = useState("");
  const [reviewLinkProjectId, setReviewLinkProjectId] = useState<string | null>(null);

  const isDemo = Boolean(user.is_demo);

  const refreshWorkspace = useCallback(async () => {
    setErrorMessage("");
    try {
      const [projectRecords, reviewRecords] = await Promise.all([
        getProjects(),
        getClientReviews(),
      ]);
      setProjects(projectRecords.map(fromRecord));
      setReviews(reviewRecords);
    } catch (reason) {
      setErrorMessage(reason instanceof Error ? reason.message : "Unable to load your workspace.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshWorkspace();
  }, [refreshWorkspace]);

  useEffect(() => {
    if (!loading) {
      setShowSlowLoadingHint(false);
      return;
    }

    const timer = window.setTimeout(() => setShowSlowLoadingHint(true), 7000);
    return () => window.clearTimeout(timer);
  }, [loading]);

  const navigation = [
    { name: "Overview", icon: "⌂" },
    { name: "My Projects", icon: "▤" },
    { name: "Client Reviews", icon: "☷" },
    { name: "Client Interview", icon: "✧" },
  ];

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId) ?? null,
    [projects, selectedProjectId]
  );

  const handleOpenProject = async (project: SavedProject) => {
    setSelectedProjectId(project.id);
    setActiveTab("My Projects");
    setReviewLink("");
    try {
      const latest = await getProjectById(project.id);
      setProjects((current) => current.map((item) => item.id === latest.id ? fromRecord(latest) : item));
    } catch (reason) {
      setErrorMessage(reason instanceof Error ? reason.message : "Unable to load project details.");
    }
  };

  const handleSaveProject = (record: ProjectRecord) => {
    const project = fromRecord(record);
    setProjects((current) => [project, ...current.filter((item) => item.id !== project.id)]);
    setSelectedProjectId(project.id);
    setShowNewProject(false);
    setActiveTab("My Projects");
    setSuccessMessage("Your project has been analysed and saved.");
  };

  const handleStatusChange = async (project: SavedProject, newStatus: ProjectStatus) => {
    if (isDemo) return;
    setActionLoading(true);
    setErrorMessage("");
    try {
      const updated = await updateProjectStatus(project.id, toBackendStatus(newStatus));
      setProjects((current) => current.map((item) => item.id === updated.id ? fromRecord(updated) : item));
      setSuccessMessage(`Project status updated to "${newStatus}".`);
    } catch (reason) {
      setErrorMessage(reason instanceof Error ? reason.message : "Unable to update project status.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateReviewLink = async (project: SavedProject) => {
    if (isDemo) return;
    setActionLoading(true);
    setErrorMessage("");
    setReviewLink("");
    try {
      const result = await createClientReviewLink(project.id);
      setReviewLink(result.review_url);
      setReviewLinkProjectId(project.id);
      setSuccessMessage("Client review link created. Share it with your client.");
      const latestReviews = await getClientReviews();
      setReviews(latestReviews);
    } catch (reason) {
      setErrorMessage(reason instanceof Error ? reason.message : "Unable to create a client review link.");
    } finally {
      setActionLoading(false);
    }
  };

  const copyReviewLink = async () => {
    try {
      await navigator.clipboard.writeText(reviewLink);
      setSuccessMessage("Review link copied to clipboard.");
    } catch {
      setErrorMessage("Clipboard access was blocked. Select and copy the review link manually.");
    }
  };

  const renderProject = (project: SavedProject) => (
    <article key={project.id} className="project-card" style={{ background: "#fff", padding: "20px", borderRadius: "16px", border: "1px solid #eee8f3", boxShadow: "0 5px 18px rgba(60,45,80,0.04)" }}>
      <div className="project-card-top">
        <div className="project-icon">✳</div>
        <span className={`project-status ${project.status.toLowerCase().replaceAll(" ", "-")}`}>{project.status}</span>
      </div>
      <h3>{project.title}</h3>
      <p className="project-client">Client: {project.client} · {project.date}</p>
      <div className="project-progress-label">
        <span>Project progress:</span>
        <strong>{project.progress}%</strong>
      </div>
      <div
        className="project-progress-track"
        role="progressbar"
        aria-label={`Project progress for ${project.title}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={project.progress}
      >
        <div style={{ width: `${project.progress}%` }} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 }}>
        <button className="view-all-button" onClick={() => void handleOpenProject(project)}>View Project Details →</button>
        {!isDemo && <button className="view-all-button" disabled={actionLoading} onClick={() => void handleCreateReviewLink(project)}>Create Review Link</button>}
      </div>
      {!isDemo && (
        <label style={{ display: "block", marginTop: 16, color: "#514568", fontSize: 12, fontWeight: 600 }}>
          Update status
          <select
            aria-label={`Update status for ${project.title}`}
            value={project.status}
            disabled={actionLoading}
            onChange={(event) => void handleStatusChange(project, event.target.value as ProjectStatus)}
            style={{ display: "block", marginTop: 7, padding: "9px 12px", border: "1px solid #ddd4e9", borderRadius: 9, background: "#faf7fc", color: "#39304f", font: "inherit", width: "100%" }}
          >
            <option value="Draft">Draft</option>
            <option value="In Progress">In Progress</option>
            <option value="In Review">In Review</option>
            <option value="Changes Requested">Changes Requested</option>
            <option value="Completed">Completed</option>
          </select>
        </label>
      )}
    </article>
  );

  const renderProjectDetails = (project: SavedProject) => (
    <div style={{ maxWidth: 1000, margin: "0 auto", background: "#fff", padding: 28, borderRadius: 20, border: "1px solid #eee8f3", boxShadow: "0 12px 35px rgba(60,45,80,0.06)" }}>
      <button className="view-all-button" onClick={() => setSelectedProjectId(null)} style={{ marginBottom: 24 }}>← Back to Projects</button>
      <span className="dashboard-eyebrow">PROJECT WORKSPACE</span>
      <h1 style={{ color: "#39304f", marginBottom: 8 }}>{project.title}</h1>
      <p style={{ color: "#777" }}>Client: {project.client} · Updated: {project.date}</p>
      <div style={{ marginTop: 24, padding: 20, background: "#f0ebf8", borderRadius: 15 }}>
        <div className="project-progress-label detail-progress-label">
          <span>Project progress:</span>
          <strong>{project.progress}%</strong>
        </div>
        <div
          className="project-progress-track"
          role="progressbar"
          aria-label={`Project progress for ${project.title}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={project.progress}
        >
          <div style={{ width: `${project.progress}%` }} />
        </div>
        <p style={{ marginBottom: 0 }}>Status: {project.status}</p>
      </div>
      <div style={{ marginTop: 28 }}>
        <h2>Original Client Request</h2>
        <p style={{ padding: 18, background: "#faf7fc", borderRadius: 13, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{project.request}</p>
      </div>
      <div style={{ marginTop: 28 }}>
        <span className="dashboard-eyebrow">AI PROJECT INTELLIGENCE</span>
        <h2>Project Analysis</h2>
        <div className="analysis-result-card overview-card"><h3>Project Overview</h3><p>{project.analysis.project_overview}</p></div>
        <h3>✓ Confirmed Requirements</h3>
        {project.analysis.confirmed.map((item, index) => <div className="analysis-item" key={index}><strong>{item.requirement}</strong><p>Evidence: {item.evidence}</p></div>)}
        <h3 style={{ marginTop: 24 }}>? Unclear Requirements</h3>
        {project.analysis.unclear.map((item, index) => <div className="analysis-item" key={index}><strong>{item.requirement}</strong><p>Evidence: {item.evidence}</p><p>{item.why_unclear}</p></div>)}
        <h3 style={{ marginTop: 24 }}>＋ Missing Information</h3>
        {project.analysis.missing.map((item, index) => <div className="analysis-item" key={index}><strong>{item.item}</strong><p>{item.why_needed}</p></div>)}
        <h3 style={{ marginTop: 24 }}>▤ Expected Deliverables</h3>
        <ul>{project.analysis.deliverables.map((item, index) => <li key={index}>{item}</li>)}</ul>
        <h3 style={{ marginTop: 24 }}>↗ Client Clarification Questions</h3>
        {project.analysis.clarification_questions.map((item, index) => <div className="analysis-item" key={index}><strong>{index + 1}. {item.question}</strong><p>{item.priority} priority</p></div>)}
      </div>
      {reviewLinkProjectId === project.id && reviewLink && (
        <div style={{ marginTop: 24, padding: 18, background: "#f0ebf8", borderRadius: 12 }}>
          <strong>Client review link created</strong>
          <input aria-label="Client review link" readOnly value={reviewLink} style={{ width: "100%", margin: "10px 0", padding: 10, border: "1px solid #ddd4e9", borderRadius: 8 }} />
          <button className="view-all-button" onClick={() => void copyReviewLink()}>Copy review link</button>
        </div>
      )}
      {!isDemo && (
        <div style={{ marginTop: 26 }}>
          <label htmlFor="details-status" style={{ display: "block", fontWeight: 700, marginBottom: 10 }}>Update Project Status</label>
          <select id="details-status" value={project.status} disabled={actionLoading} onChange={(event) => void handleStatusChange(project, event.target.value as ProjectStatus)} style={{ padding: 12, border: "1px solid #ddd4e9", borderRadius: 10, background: "#faf7fc", font: "inherit" }}>
            <option value="Draft">Draft</option><option value="In Progress">In Progress</option><option value="In Review">In Review</option><option value="Changes Requested">Changes Requested</option><option value="Completed">Completed</option>
          </select>
          <button className="new-project-button" style={{ marginLeft: 12 }} disabled={actionLoading} onClick={() => void handleCreateReviewLink(project)}>Create client review link</button>
        </div>
      )}
    </div>
  );

  const renderReviews = () => (
    <>
      <div className="dashboard-welcome"><div><span className="dashboard-eyebrow">CLIENT COLLABORATION</span><h1>Client Reviews</h1><p>Track review links, submissions and client corrections.</p></div></div>
      {reviews.length === 0 ? (
        <div className="dashboard-empty-state"><div>✉</div><h2>No client reviews yet</h2><p>Create a review link from a saved project. Clients can open it without logging in.</p></div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {reviews.map((review) => (
            <article key={review.id} style={{ padding: 20, background: "#fff", border: "1px solid #eee8f3", borderRadius: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div><strong>{review.project_title}</strong><p style={{ margin: "6px 0", color: "#777" }}>Client: {review.client_name}</p></div>
                <span className="project-status">{review.status}</span>
              </div>
              <p style={{ color: "#777", fontSize: 12 }}>Created: {new Date(review.created_at).toLocaleString()} · Expires: {new Date(review.expires_at).toLocaleString()}</p>
              {review.status === "submitted" && (
                <div style={{ marginTop: 12 }}>
                  {review.answers.map((item, index) => <div className="analysis-item" key={index}><strong>{item.question}</strong><p>{item.answer}</p></div>)}
                  {review.corrections.map((item, index) => <div className="analysis-item" key={index}><strong>{item.requirement}</strong><p>{item.corrected_requirement}</p>{item.reason && <p>{item.reason}</p>}</div>)}
                  {review.comments && <p style={{ whiteSpace: "pre-wrap" }}>{review.comments}</p>}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );

  if (showNewProject) {
    return <NewProject onBack={() => setShowNewProject(false)} onSave={handleSaveProject} />;
  }

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <a href="/" className="dashboard-logo"><span className="dashboard-logo-mark">B</span><span>BriefReady<span className="dashboard-logo-period">.</span></span></a>
        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="dashboard-nav">
          {navigation.map((item) => (
            <button key={item.name} className={`dashboard-nav-item ${activeTab === item.name ? "active" : ""}`} onClick={() => { setActiveTab(item.name); setSelectedProjectId(null); }}>
              <span>{item.icon}</span>{item.name}
            </button>
          ))}
          <button
            type="button"
            className="dashboard-nav-item mobile-dashboard-logout"
            onClick={onLogout}
            aria-label="Log out of BriefReady"
          >
            <span aria-hidden="true">↪</span>
            Log out
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><span>✦</span><strong>Need a little help?</strong><p>Make every project clearer with BriefReady.</p><button onClick={() => setActiveTab("Overview")}>Explore workspace →</button></div>
          <button className="sidebar-logout" onClick={onLogout}>↪ Log out</button>
        </div>
      </aside>
      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div><span className="dashboard-breadcrumb">Workspace / {activeTab}{selectedProject ? ` / ${selectedProject.title}` : ""}</span><p>YOUR PROJECT INTELLIGENCE SPACE</p></div>
          <div className="dashboard-profile"><div className="dashboard-avatar">{(user.name || "D").charAt(0).toUpperCase()}</div><div><strong>{user.name}</strong><span>{isDemo ? "Read-only demo workspace" : user.email}</span></div></div>
        </header>
        <section className="dashboard-content">
          {isDemo && <div style={{ marginBottom: 22, padding: 14, borderRadius: 12, background: "#f0ebf8", color: "#514568", fontSize: 13 }}>You are exploring the read-only judge demo. You can view projects and client feedback, but changes are disabled.</div>}
          {errorMessage && <div className="auth-message" role="alert" style={{ marginBottom: 18 }}>{errorMessage}<button onClick={() => setErrorMessage("")} style={{ float: "right", border: 0, background: "transparent", cursor: "pointer" }}>Dismiss</button></div>}
          {successMessage && <div style={{ marginBottom: 18, padding: 14, borderRadius: 12, background: "#e8f3e9", color: "#416b4a", fontSize: 13 }}>✓ {successMessage}<button onClick={() => setSuccessMessage("")} style={{ float: "right", border: 0, background: "transparent", cursor: "pointer" }}>Dismiss</button></div>}
          {reviewLink && reviewLinkProjectId && (
            <div style={{ marginBottom: 18, padding: 18, border: "1px solid #ddd4e9", borderRadius: 12, background: "#fff" }}>
              <strong>Client review link</strong>
              <input readOnly aria-label="Client review URL" value={reviewLink} style={{ width: "100%", margin: "10px 0", padding: 10, border: "1px solid #ddd4e9", borderRadius: 8 }} />
              <button className="view-all-button" onClick={() => void copyReviewLink()}>Copy link</button>
            </div>
          )}
          {loading ? (
            <div className="workspace-loading" role="status" aria-live="polite">
              <span className="workspace-loading-spinner" aria-hidden="true" />
              <div>
                <h2>Preparing your workspace…</h2>
                <p>We're securely loading your projects and client reviews.</p>
                {showSlowLoadingHint && (
                  <p className="workspace-loading-note">
                    This connection is taking a little longer than usual. Please keep this page open — your workspace is still loading.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <>
              {activeTab === "Overview" && (
                <>
                  <div className="dashboard-welcome"><div><span className="dashboard-eyebrow">✳ YOUR WORKSPACE</span><h1>Good to see you again, {user.name.split(" ")[0]}!</h1><p>Keep your projects organised and turn unclear requests into confident plans.</p></div>{!isDemo && <button className="new-project-button" onClick={() => setShowNewProject(true)}>+ New Project</button>}</div>
                  <div className="dashboard-stats">
                    <div className="stat-card lavender-stat"><span>Total Projects</span><strong>{projects.length}</strong><small>Across your workspace</small><div className="stat-decoration">▤</div></div>
                    <div className="stat-card peach-stat"><span>Pending Reviews</span><strong>{reviews.filter((item) => item.status === "pending").length}</strong><small>Awaiting client response</small><div className="stat-decoration">◷</div></div>
                    <div className="stat-card sage-stat"><span>Completed</span><strong>{projects.filter((item) => item.status === "Completed").length}</strong><small>Projects successfully finished</small><div className="stat-decoration">✓</div></div>
                  </div>
                  <div className="dashboard-section-heading"><div><span className="dashboard-eyebrow">YOUR WORK, IN ONE PLACE</span><h2>Recent Projects</h2><p>Pick up where you left off.</p></div><button className="view-all-button" onClick={() => setActiveTab("My Projects")}>View all projects →</button></div>
                  {projects.length ? <div className="dashboard-project-grid">{projects.slice(0, 3).map(renderProject)}</div> : <div className="dashboard-empty-state"><h2>No projects yet</h2><p>Create your first project to get started.</p>{!isDemo && <button onClick={() => setShowNewProject(true)}>+ New Project</button>}</div>}
                </>
              )}
              {activeTab === "My Projects" && (
                <>
                  {selectedProject ? renderProjectDetails(selectedProject) : (
                    <>
                      <div className="dashboard-welcome"><div><span className="dashboard-eyebrow">PROJECT LIBRARY</span><h1>My Projects</h1><p>Manage your projects and track their progress.</p></div>{!isDemo && <button className="new-project-button" onClick={() => setShowNewProject(true)}>+ New Project</button>}</div>
                      {projects.length ? <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 18 }}>{projects.map(renderProject)}</div> : <div className="dashboard-empty-state"><h2>No projects yet</h2><p>Your saved projects will appear here.</p></div>}
                    </>
                  )}
                </>
              )}
              {activeTab === "Client Reviews" && renderReviews()}
              {activeTab === "Client Interview" && (
                <>
                  <div style={{ marginBottom: 18, padding: 14, borderRadius: 12, background: "#f0ebf8", color: "#514568", fontSize: 13 }}>Interview notes are kept in this browser session only; permanent interview storage is not yet available in the backend.</div>
                  <ClientInterview projects={projects.map((project) => ({ key: project.id, title: project.title, client: project.client, request: project.request }))} />
                </>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
