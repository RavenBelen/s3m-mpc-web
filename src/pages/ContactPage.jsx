import { useState } from "react";
import PageHero from "../components/PageHero";

function ContactPage() {
  const [status, setStatus] = useState({ type: "idle", message: "" });

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus({ type: "sending", message: "Sending your message…" });

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        headers: { "Content-Type": "application/json" },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to send your message.");

      setStatus({
        type: "success",
        message: result.emailSent
          ? `Message received. Your ticket number is ${result.ticketNumber}.`
          : `Your message is saved locally as ticket ${result.ticketNumber}. Email delivery is not configured or failed.`,
      });
      form.reset();
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }
  }

  return (
    <>
      <PageHero title="Contact Us">
        Visit Sandigan ng Maligayang Mamamayan ng Makina Multi-Purpose
        Cooperative at its office in Brgy. Makina, Balete, Batangas.
      </PageHero>
      <section className="section container contact-layout">
        <div className="contact-details">
          <span className="eyebrow">Get in touch</span>
          <h2>We’re ready to listen.</h2>
          <p>
            Contact the cooperative about membership, services, or programs.
          </p>
          <div>
            <span>Office</span>

            <p>Brgy. Makina, Balete, Batangas</p>
          </div>

          <div>
            <span>Coverage area</span>
            <p>CALABARZON</p>
          </div>
          <div>
            <span>Email & phone</span>
            <p>Contact details to be added</p>
          </div>
        </div>
        <form className="contact-form" onSubmit={handleSubmit}>
          <h3>Send us a message</h3>
          <label htmlFor="contact-name">Your name</label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            required
            placeholder="Full name"
          />
          <label htmlFor="contact-email">Email address</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
          />
          <label htmlFor="contact-topic">What can we help with?</label>
          <select id="contact-topic" name="topic" defaultValue="" required>
            <option value="" disabled>Choose a topic</option>
            <option>Membership</option>
            <option>Services</option>
            <option>Programs</option>
            <option>General question</option>
          </select>
          <label htmlFor="contact-message">Message</label>
          <textarea
            id="contact-message"
            name="message"
            required
            placeholder="Write your message..."
            rows="5"
          ></textarea>
          <div className="contact-honeypot" aria-hidden="true">
            <label htmlFor="contact-website">Leave this field empty</label>
            <input id="contact-website" name="website" tabIndex="-1" autoComplete="off" />
          </div>
          <button className="button button-yellow" type="submit" disabled={status.type === "sending"}>
            {status.type === "sending" ? "Sending…" : "Submit message"} <span>→</span>
          </button>
          {status.message && (
            <p className={`form-note form-note-${status.type}`} role="status">
              {status.message}
            </p>
          )}
          <small>Your message will be recorded as a support ticket.</small>
        </form>
      </section>
    </>
  );
}

export default ContactPage;
