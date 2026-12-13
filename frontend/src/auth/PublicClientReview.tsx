
import { useEffect, useState, type FormEvent } from "react";
import {
  getPublicClientReview,
  submitPublicClientReview,
  type PublicReviewRecord,
} from "../api";
import "./Auth.css";
import "../App.css";

type Props = { token: string };

function PublicClientReview({ token }: Props) {
  const [review, setReview] = useState<PublicReviewRecord | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [clientName, setClientName] = useState("");
  const [corrections, setCorrections] = useState("");
  const [comments, setComments] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    getPublicClientReview(token)
      .then((data) => {
        if (active) {
          setReview(data);
          setClientName(data.client_name || "");
        }
      })
      .catch((reason) => {
        if (active) {
          setError(reason instanceof Error ? reason.message : "Unable to load this review.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const questions = review?.clarification_questions ?? [];

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const correction = corrections.trim();
      await submitPublicClientReview(token, {
        client_name: clientName.trim() || "Client",
        answers: questions
          .map((item, index) => ({
            question: item.question,
            answer: (answers[index] || "").trim(),
          }))
          .filter((item) => item.answer.length > 0),
        corrections: correction
          ? [{
              requirement: "Project requirements",
              corrected_requirement: correction,
              reason: "Client-provided correction through the review link.",
            }]
          : [],
        comments: comments.trim(),
      });
      setSuccess(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to submit your review.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <main className="auth-page"><section className="auth-form-panel"><div className="auth-form-wrap"><h2>Loading client review…</h2></div></section></main>;
  }

  if (error && !review) {
    return (
      <main className="auth-page">
        <section className="auth-form-panel">
          <div className="auth-form-wrap">
            <span className="auth-eyebrow">BRIEFREADY CLIENT REVIEW</span>
            <h2>Review link unavailable</h2>
            <p className="auth-message">{error}</p>
            <p>This link may have expired, already been used, or may be invalid.</p>
          </div>
        </section>
      </main>
    );
  }

  if (review?.status === "submitted" || success) {
    return (
      <main className="auth-page">
        <section className="auth-form-panel">
          <div className="auth-form-wrap">
            <span className="auth-eyebrow">BRIEFREADY CLIENT REVIEW</span>
            <h2>Thank you for your feedback.</h2>
            <p>Your response has been securely submitted to the project team.</p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <a href="/" className="auth-logo">
          <span className="auth-logo-mark">B</span>
          <span>BriefReady.</span>
        </a>
        <div className="auth-brand-content">
          <span className="auth-eyebrow">CLIENT COLLABORATION</span>
          <h1>Let's make sure we're aligned.</h1>
          <p>Review the proposed project scope and share any clarifications before work begins.</p>
        </div>
        <p className="auth-panel-footer">Clarity before commitment.</p>
      </section>
      <section className="auth-form-panel">
        <div className="auth-form-wrap">
          <span className="auth-eyebrow">PROJECT REVIEW</span>
          <h2>{review?.project_title}</h2>
          <p>Prepared for {review?.client_name || "Client"}</p>
          <div className="analysis-result-card overview-card">
            <h3>Project overview</h3>
            <p>{review?.project_overview}</p>
          </div>
          <div className="analysis-result-card">
            <h3>Confirmed requirements</h3>
            {(review?.confirmed || []).length === 0 ? <p>No confirmed items were provided.</p> :
              review?.confirmed?.map((item, index) => <div className="analysis-item" key={index}><strong>{item.requirement}</strong><p>{item.evidence}</p></div>)}
          </div>
          <div className="analysis-result-card">
            <h3>Items needing clarification</h3>
            {(review?.unclear || []).length === 0 ? <p>No unclear items were provided.</p> :
              review?.unclear?.map((item, index) => <div className="analysis-item" key={index}><strong>{item.requirement}</strong><p>{item.why_unclear}</p></div>)}
          </div>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="review-client-name">Your name</label>
            <input id="review-client-name" value={clientName} onChange={(event) => setClientName(event.target.value)} required />
            <h3>Clarification questions</h3>
            {questions.map((item, index) => (
              <div className="analysis-item" key={index}>
                <label htmlFor={"review-answer-" + index}>{item.question}</label>
                <textarea id={"review-answer-" + index} rows={3} value={answers[index] || ""} onChange={(event) => setAnswers((current) => ({ ...current, [index]: event.target.value }))} placeholder="Your answer (optional)" />
              </div>
            ))}
            <label htmlFor="review-corrections">Corrections to the proposed requirements</label>
            <textarea id="review-corrections" rows={4} value={corrections} onChange={(event) => setCorrections(event.target.value)} placeholder="Tell us what should be changed or corrected…" />
            <label htmlFor="review-comments">Additional comments</label>
            <textarea id="review-comments" rows={4} value={comments} onChange={(event) => setComments(event.target.value)} placeholder="Anything else the team should know…" />
            {error && <p className="auth-message" role="alert">{error}</p>}
            <button className="auth-submit" type="submit" disabled={submitting}>
              {submitting ? "Submitting…" : "Submit project feedback"}<span>→</span>
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default PublicClientReview;
