import { useState } from "react";

const requestStatuses = ["Pending", "In Progress", "Resolved"];
const emptyRequest = { title: "", location: "", description: "" };
const requestDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

function HelpRequestForm({ onCreate }) {
  const [form, setForm] = useState(emptyRequest);

  async function submit(event) {
    event.preventDefault();
    if (await onCreate(form)) setForm(emptyRequest);
  }

  return (
    <form className="form-card" onSubmit={submit}>
      <div className="form-card-heading">
        <span className="form-icon form-icon--gold" aria-hidden="true">＋</span>
        <div>
          <h2>Ask for help</h2>
          <p>Describe the problem and where help is needed.</p>
        </div>
      </div>
      <div className="form-grid">
        <label className="field">
          <span>Request title <b aria-hidden="true">*</b></span>
          <input
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            required
            minLength={3}
            maxLength={100}
            placeholder="e.g. Need help moving supplies"
          />
        </label>
        <label className="field">
          <span>Location <b aria-hidden="true">*</b></span>
          <input
            value={form.location}
            onChange={(event) => setForm({ ...form, location: event.target.value })}
            required
            minLength={2}
            maxLength={120}
            placeholder="Street, neighborhood, or landmark"
          />
        </label>
        <label className="field field--wide">
          <span>What help do you need? <b aria-hidden="true">*</b></span>
          <textarea
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            required
            minLength={8}
            maxLength={1000}
            rows="3"
            placeholder="Share the details the response team needs."
          />
          <small className="field-hint">Do not include sensitive personal information.</small>
        </label>
      </div>
      <div className="form-actions">
        <button className="button" type="submit">Submit help request</button>
      </div>
    </form>
  );
}

export default function ResidentTasks({
  residentTasks,
  user,
  onCreateResidentTask,
  onUpdateResidentTask,
}) {
  const isManager = user.role === "Manager";
  const pendingCount = residentTasks.filter((task) => task.status !== "Resolved").length;

  return (
    <section>
      <div className="page-intro">
        <div>
          <p className="eyebrow">Resident support</p>
          <h1>Resident tasks</h1>
          <p className="intro-copy">
            {isManager
              ? "Review resident help requests and update their status."
              : "Report a problem, ask for help, and track your requests."}
          </p>
        </div>
        <span className="count-badge">
          {isManager ? `${pendingCount} open requests` : `${residentTasks.length} requests`}
        </span>
      </div>

      {!isManager && <HelpRequestForm onCreate={onCreateResidentTask} />}

      <section className="panel records-panel">
        <div className="records-heading">
          <div>
            <h2>{isManager ? "Resident help requests" : "Your requests"}</h2>
            <p>
              {isManager
                ? "Requests submitted by residents."
                : "Only you and the response managers can see your requests."}
            </p>
          </div>
        </div>
        {residentTasks.length === 0 ? (
          <div className="empty-state empty-state--inline">
            <span className="empty-symbol" aria-hidden="true">＋</span>
            <strong>No help requests yet</strong>
            <span>
              {isManager
                ? "Resident requests will appear here."
                : "Submit a request above when you need help."}
            </span>
          </div>
        ) : (
          <div className="task-list">
            {residentTasks.map((task) => (
              <article className="task-card" key={task._id}>
                <div className="task-card-top">
                  <div className="task-card-title">
                    <span className="task-checkbox" aria-hidden="true"> </span>
                    <div>
                      <h3>{task.title}</h3>
                      <span className={`status-tag status-tag--${task.status.toLowerCase().replace(" ", "-")}`}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                  {isManager && (
                    <label className="task-progress">
                      <span className="sr-only">Update status for {task.title}</span>
                      <select
                        value={task.status}
                        onChange={(event) => onUpdateResidentTask(task._id, { status: event.target.value })}
                      >
                        {requestStatuses.map((status) => <option key={status}>{status}</option>)}
                      </select>
                    </label>
                  )}
                </div>
                <p className="task-description">{task.description}</p>
                <div className="task-card-footer">
                  <span>{task.location}</span>
                  {isManager && <span>From: {task.createdBy?.name || "Resident"}</span>}
                  <time dateTime={task.createdAt}>
                    Submitted {requestDate.format(new Date(task.createdAt))}
                  </time>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
