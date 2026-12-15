import { useState } from "react";
import { Link } from "react-router";
import PageHero from "../components/PageHero";
import SectionHeading from "../components/SectionHeading";

const updates = [
  [
    "SCHOOL SUPPORT",
    "Brigada Eskwela",
    "A cooperative outreach activity that supports school communities.",
    "announcements",
    "/NEWS/brigada.jpg",
  ],
  [
    "ENVIRONMENT",
    "Tree planting & coastal cleanup",
    "Community activities that encourage care for the local environment.",
    "events",
    "/NEWS/treeplanting.jpg",
  ],
  [
    "EDUCATION",
    "Educational assistance",
    "The cooperative lists more than five assistance slots for students.",
    "updates",
    "/NEWS/educassist.jpg",
  ],
  [
    "FOUNDATION",
    "Villar Foundation",
    "The cooperative receives support from the Villar Foundation.",
    "awards",
    "/NEWS/villar-foundation.jpg",
  ],
];

function NewsImage({ src, title }) {
  const [imageMissing, setImageMissing] = useState(false);

  return (
    <div className="news-card-image">
      {imageMissing ? (
        <span className="placeholder-label">ADD IMAGE: {src}</span>
      ) : (
        <img src={src} alt={title} onError={() => setImageMissing(true)} />
      )}
    </div>
  );
}

function NewsPage() {
  return (
    <>
      <PageHero title="News & Events">
        Keep up with cooperative announcements, upcoming activities, and stories
        from the community.
      </PageHero>
      <section className="section container">
        <SectionHeading
          eyebrow="Community & events"
          title="Activities that bring people together."
        >
          Learn about S3M MPC’s outreach activities and member programs.
        </SectionHeading>
        <div className="news-grid">
          {updates.map(([type, title, text, id, image], index) => (
            <article className="news-card" id={id} key={title}>
              <NewsImage src={image} title={title} />
              <div className="news-card-copy">
                <span className="service-index">
                  {type} · 0{index + 1}
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
                <Link to={index === 2 ? "/programs" : "/contact"}>
                  Learn more <span>→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="section soft-section">
        <div className="container">
          <span className="eyebrow">Latest updates</span>
          <h2>Announcements from S3M MPC</h2>
          <p className="muted-copy">
            Contact the cooperative office for current schedules and
            announcements.
          </p>
        </div>
      </section>
    </>
  );
}

export default NewsPage;