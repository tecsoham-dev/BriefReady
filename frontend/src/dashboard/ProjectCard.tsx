
type ProjectCardProps = {
  title: string;
  client: string;
  date: string;
  status: "Draft" | "In Review" | "Completed";
  progress: number;
};

function ProjectCard({
  title,
  client,
  date,
  status,
  progress,
}: ProjectCardProps) {
  return (
    <article className="project-card">
      <div className="project-card-top">
        <div className="project-icon">✳</div>
        <span className={`project-status ${status.toLowerCase().replace(" ", "-")}`}>
          {status}
        </span>
      </div>

      <h3>{title}</h3>
      <p className="project-client">Client: {client}</p>

      <div className="project-progress-label">
        <span>Project progress</span>
        <strong>{progress}%</strong>
      </div>

      <div className="project-progress-track">
        <div style={{ width: `${progress}%` }} />
      </div>

      <div className="project-card-footer">
        <span>Updated {date}</span>
        <span>View project →</span>
      </div>
    </article>
  );
}

export default ProjectCard;
