import Link from "next/link";

const evidence = [
  { label: "Your evidence", detail: "Projects, skills, education, and constraints" },
  { label: "Role fit", detail: "A transparent match with gaps called out" },
  { label: "Your decision", detail: "Review every draft before anything leaves" },
];

export default function HomePage() {
  return (
    <main className="shell">
      <nav className="topbar" aria-label="Primary navigation">
        <Link className="wordmark" href="/" aria-label="HireQuilt home">
          hire<span>quilt</span>
        </Link>
        <div className="topbar-meta">
          <span className="status-dot" aria-hidden="true" />
          <span>private beta foundation</span>
        </div>
      </nav>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="kicker">Job search, with receipts.</p>
          <h1 id="hero-title">
            Find the roles that fit <em>your</em> actual story.
          </h1>
          <p className="hero-intro">
            HireQuilt connects your resume evidence to credible opportunities, explains the fit,
            and keeps you in control of every application decision.
          </p>
          <Link className="primary-action" href="/profile">
            Start with your resume <span aria-hidden="true">↗</span>
          </Link>
          <p className="action-note">No auto-submit. No invented experience. No hidden browser activity.</p>
        </div>

        <div className="evidence-panel" aria-label="HireQuilt workflow preview">
          <div className="panel-heading">
            <span>Candidate workspace</span>
            <span className="panel-state">draft</span>
          </div>
          <div className="panel-body">
            <div className="candidate-line">
              <div className="avatar" aria-hidden="true">AR</div>
              <div>
                <strong>Your profile, in context</strong>
                <span>Evidence stays editable and yours.</span>
              </div>
            </div>
            <div className="role-match">
              <div>
                <span className="small-label">Recommended role</span>
                <strong>Product engineer · Northstar Labs</strong>
              </div>
              <span className="fit-score">82 <small>fit</small></span>
            </div>
            <div className="match-lines">
              <div><span className="check">✓</span> TypeScript project evidence</div>
              <div><span className="check">✓</span> Early-career level matches</div>
              <div><span className="review">!</span> Work-mode needs your review</div>
            </div>
            <div className="panel-footer">Source captured 2 min ago <span>↗</span></div>
          </div>
        </div>
      </section>

      <section className="workflow" id="workflow" aria-labelledby="workflow-title">
        <div className="section-heading">
          <p className="kicker">The operating loop</p>
          <h2 id="workflow-title">A shorter path to a better yes.</h2>
        </div>
        <div className="evidence-grid">
          {evidence.map((item, index) => (
            <article className="evidence-item" key={item.label}>
              <span className="item-index">0{index + 1}</span>
              <h3>{item.label}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer">
        <span>HireQuilt / foundation 0.1</span>
        <span>Built for candidates, not volume.</span>
      </footer>
    </main>
  );
}
