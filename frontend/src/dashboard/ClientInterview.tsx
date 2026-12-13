
import { useState } from "react";
import "./ClientInterview.css";

type InterviewProject = {
  title: string;
  client: string;
  request: string;
  key: string;
};

type Message = {
  id: number;
  type: "client" | "answer";
  text: string;
  question?: string;
  date: string;
};

type InterviewThread = {
  messages: Message[];
  resolvedTopics: string[];
};

type Topic = {
  id: string;
  title: string;
  question: string;
  keywords: RegExp;
};

const topics: Topic[] = [
  {
    id: "scope",
    title: "Essential features",
    question:
      "What are the most important features this project must include in its first version?",
    keywords:
      /feature|must.have|essential|functionality|browse|search|upload|chat|booking|dashboard|cart|profile|feed/i,
  },
  {
    id: "platform",
    title: "Target platform",
    question:
      "Which platforms should this project support: web, Android, iOS, or a combination?",
    keywords:
      /website|web app|browser|android|ios|iphone|ipad|mobile app|desktop|cross.platform/i,
  },
  {
    id: "audience",
    title: "Target audience",
    question:
      "Who will use this product, and who is your primary target audience?",
    keywords:
      /target audience|customers|users|students|businesses|employees|children|young adults|shop owners|clients/i,
  },
  {
    id: "design",
    title: "Design direction",
    question:
      "Do you have a preferred design style, brand colours, logo or reference websites?",
    keywords:
      /design|colour|color|brand|logo|figma|reference|mockup|modern|minimal|theme/i,
  },
  {
    id: "budget",
    title: "Project budget",
    question:
      "What is your approximate budget or budget range for this project?",
    keywords:
      /budget|₹|rs\.?|inr|\$|usd|rupees|cost limit/i,
  },
  {
    id: "timeline",
    title: "Expected timeline",
    question:
      "When would you like the first version of the project to be ready?",
    keywords:
      /deadline|timeline|within \d+|weeks|months|by \w+|launch date|delivery date/i,
  },
];

type Props = {
  projects: InterviewProject[];
};

function ClientInterview({ projects }: Props) {
  const [selectedProjectKey, setSelectedProjectKey] = useState(
    projects[0]?.key ?? ""
  );
  const [threads, setThreads] = useState<Record<string, InterviewThread>>({});
  const [clientMessage, setClientMessage] = useState("");
  const [answer, setAnswer] = useState("");

  const selectedProject =
    projects.find((project) => project.key === selectedProjectKey) ??
    projects[0];

  const thread = selectedProject
    ? threads[selectedProject.key] ?? {
        messages: [],
        resolvedTopics: [],
      }
    : { messages: [], resolvedTopics: [] };

  const fullConversation = [
    selectedProject?.request ?? "",
    ...thread.messages.map((message) => message.text),
  ].join("\n");

  const completedTopics = topics.filter(
    (topic) =>
      thread.resolvedTopics.includes(topic.id) ||
      topic.keywords.test(fullConversation)
  );

  const nextTopic = topics.find(
    (topic) =>
      !thread.resolvedTopics.includes(topic.id) &&
      !topic.keywords.test(fullConversation)
  );

  const updateThread = (updatedThread: InterviewThread) => {
    if (!selectedProject) return;

    setThreads((current) => ({
      ...current,
      [selectedProject.key]: updatedThread,
    }));
  };

  const addClientMessage = () => {
    if (!clientMessage.trim() || !selectedProject) return;

    const newMessage: Message = {
      id: Date.now(),
      type: "client",
      text: clientMessage.trim(),
      date: new Date().toLocaleString(),
    };

    updateThread({
      ...thread,
      messages: [...thread.messages, newMessage],
    });

    setClientMessage("");
  };

  const saveAnswer = () => {
    if (!answer.trim() || !selectedProject || !nextTopic) return;

    const newMessage: Message = {
      id: Date.now(),
      type: "answer",
      text: answer.trim(),
      question: nextTopic.question,
      date: new Date().toLocaleString(),
    };

    updateThread({
      messages: [...thread.messages, newMessage],
      resolvedTopics: [...thread.resolvedTopics, nextTopic.id],
    });

    setAnswer("");
  };

  if (projects.length === 0) {
    return (
      <div className="interview-empty">
        <span className="interview-eyebrow">SMART CLIENT INTERVIEWER</span>
        <h1>Start with a project</h1>
        <p>
          Create and save a project first. You can then collect client
          messages and clarify its requirements here.
        </p>
      </div>
    );
  }

  return (
    <div className="interview-page">
      <div className="interview-heading">
        <div>
          <span className="interview-eyebrow">
            ✦ CONVERSATION INTELLIGENCE
          </span>
          <h1>Smart Client Interviewer</h1>
          <p>
            Understand the client one important question at a time.
            Every new message becomes part of the conversation context.
          </p>
        </div>
        <div className="interview-ai-label">
          <span className="interview-status-dot" />
          Adaptive interview demo
        </div>
      </div>

      <div className="interview-project-select">
        <label htmlFor="interview-project">Choose a project</label>
        <select
          id="interview-project"
          value={selectedProject?.key ?? ""}
          onChange={(event) => {
            setSelectedProjectKey(event.target.value);
            setAnswer("");
            setClientMessage("");
          }}
        >
          {projects.map((project) => (
            <option key={project.key} value={project.key}>
              {project.title} — {project.client}
            </option>
          ))}
        </select>
      </div>

      {selectedProject && (
        <div className="interview-layout">
          <div className="interview-main-column">
            <div className="interview-card conversation-card">
              <div className="interview-card-heading">
                <div>
                  <span className="interview-eyebrow">PROJECT CONVERSATION</span>
                  <h2>{selectedProject.title}</h2>
                  <p>Client: {selectedProject.client}</p>
                </div>
                <span className="conversation-count">
                  {thread.messages.length} new messages
                </span>
              </div>

              {selectedProject.request && (
                <div className="original-message">
                  <span>ORIGINAL CLIENT REQUEST</span>
                  <p>{selectedProject.request}</p>
                </div>
              )}

              <div className="conversation-history">
                {thread.messages.length === 0 ? (
                  <div className="conversation-placeholder">
                    <span>✧</span>
                    <strong>Your conversation starts here.</strong>
                    <p>
                      Add another client message or answer the first
                      clarification question.
                    </p>
                  </div>
                ) : (
                  thread.messages.map((message) => (
                    <div
                      key={message.id}
                      className={`conversation-message ${
                        message.type === "answer"
                          ? "answer-message"
                          : "client-message"
                      }`}
                    >
                      <span>
                        {message.type === "answer"
                          ? "CLIENT ANSWER"
                          : "ADDITIONAL CLIENT MESSAGE"}
                      </span>
                      {message.question && (
                        <strong className="answered-question">
                          {message.question}
                        </strong>
                      )}
                      <p>{message.text}</p>
                      <small>{message.date}</small>
                    </div>
                  ))
                )}
              </div>

              <div className="add-message-area">
                <label htmlFor="additional-client-message">
                  Add another client message
                </label>
                <textarea
                  id="additional-client-message"
                  value={clientMessage}
                  onChange={(event) => setClientMessage(event.target.value)}
                  placeholder="Paste another WhatsApp message, email or meeting note from your client..."
                  rows={4}
                />
                <button
                  className="interview-secondary-button"
                  onClick={addClientMessage}
                  disabled={!clientMessage.trim()}
                >
                  + Add to conversation memory
                </button>
              </div>
            </div>

            <div className="interview-card question-card">
              <span className="interview-eyebrow">NEXT CLARIFICATION</span>

              {nextTopic ? (
                <>
                  <div className="question-number">
                    QUESTION {completedTopics.length + 1} OF {topics.length}
                  </div>
                  <h2>{nextTopic.question}</h2>
                  <p>
                    This is the next unresolved topic based on the
                    information currently available.
                  </p>

                  <label htmlFor="interview-answer">
                    Client's answer
                  </label>
                  <textarea
                    id="interview-answer"
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    placeholder="Enter the client's answer here..."
                    rows={4}
                  />

                  <button
                    className="interview-primary-button"
                    onClick={saveAnswer}
                    disabled={!answer.trim()}
                  >
                    Save answer & ask next question →
                  </button>
                </>
              ) : (
                <div className="interview-complete">
                  <span>✓</span>
                  <h2>Interview topics covered!</h2>
                  <p>
                    All six topic areas have information or recorded
                    answers. Review the conversation before finalising
                    the project scope.
                  </p>
                </div>
              )}
            </div>
          </div>

          <aside className="interview-side-column">
            <div className="interview-card memory-card">
              <span className="interview-eyebrow">CONVERSATION MEMORY</span>
              <h2>What BriefReady knows</h2>
              <p>
                Project context is combined from the original request
                and all messages added to this interview.
              </p>

              <div className="memory-stat">
                <strong>{thread.messages.length + (selectedProject.request ? 1 : 0)}</strong>
                <span>Conversation entries</span>
              </div>

              <div className="memory-stat">
                <strong>{completedTopics.length}/{topics.length}</strong>
                <span>Topic areas covered</span>
              </div>

              <div className="memory-progress">
                <div
                  style={{
                    width: `${(completedTopics.length / topics.length) * 100}%`,
                  }}
                />
              </div>

              <div className="topic-list">
                {topics.map((topic) => {
                  const covered =
                    thread.resolvedTopics.includes(topic.id) ||
                    topic.keywords.test(fullConversation);

                  return (
                    <div className="topic-row" key={topic.id}>
                      <span className={covered ? "topic-check covered" : "topic-check"}>
                        {covered ? "✓" : "○"}
                      </span>
                      <span>{topic.title}</span>
                      <small>{covered ? "Covered" : "Open"}</small>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="insufficient-info-card">
              <span>⚠</span>
              <div>
                <strong>
                  {completedTopics.length === topics.length
                    ? "Review before finalising"
                    : "Insufficient information to finalise scope"}
                </strong>
                <p>
                  {completedTopics.length === topics.length
                    ? "Topic coverage is complete, but the developer should still verify every requirement and client decision."
                    : `${topics.length - completedTopics.length} topic area(s) still need clarification. Do not treat the scope as final.`}
                </p>
              </div>
            </div>

            <div className="interview-memory-note">
              <strong>Memory note</strong>
              <p>
                Messages added here stay available while this dashboard
                session remains open. Permanent storage will require
                backend integration.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default ClientInterview;
