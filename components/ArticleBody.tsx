import { normalizeSteps } from "@/lib/steps";
import type { Post } from "@/lib/types";
import type { CrossSiteLink } from "@/lib/related";

// Renders the article body in the exact section order the CRM + pipeline use:
// quick answer → intro → sections → pull quote → steps → tips → closing → FAQs.
// Shared by the public article page and the admin live preview so they never
// drift apart. Styling lives in globals.css under `.article-body`.
//
// `crossLink`, when supplied, renders a contextual link to a related article on
// another site in the network, placed mid-body between sections.

export default function ArticleBody({
  post,
  crossLink,
}: {
  post: Post;
  crossLink?: CrossSiteLink | null;
}) {
  const intro = post.intro_paragraphs || [];
  const sections = post.sections || [];
  const steps = normalizeSteps(post.steps);
  const tips = post.tip_list || [];
  const faqs = post.faqs || [];
  const closing = post.closing_paragraphs || [];

  return (
    <div className="article-body">
      {post.quick_answer ? (
        <div className="quick-answer">
          <strong>Quick answer</strong>
          <p>{post.quick_answer}</p>
        </div>
      ) : null}

      {intro.map((p, i) => (
        <p key={`intro-${i}`} dangerouslySetInnerHTML={{ __html: p }} />
      ))}

      {sections.map((s, i) => (
        <section key={`sec-${i}`}>
          {s.h2 ? (
            s.link ? (
              <h2><a href={s.link} target="_blank" rel="noopener noreferrer">{s.h2}</a></h2>
            ) : (
              <h2>{s.h2}</h2>
            )
          ) : null}
          {(s.paragraphs || []).map((p, j) => (
            <p key={`sec-${i}-p-${j}`} dangerouslySetInnerHTML={{ __html: p }} />
          ))}
          {s.cta_text && s.cta_url ? (
            <a href={s.cta_url} target="_blank" rel="noopener noreferrer" className="inline-download-btn">
              {s.cta_text}
            </a>
          ) : null}
          {crossLink && crossLink.afterSection === i ? (
            <p className="cross-link">
              <span>Related:</span>{" "}
              <a href={crossLink.href}>{crossLink.title}</a>
            </p>
          ) : null}
        </section>
      ))}

      {post.pull_quote ? (
        <div className="pull-quote">
          <p>&ldquo;{post.pull_quote}&rdquo;</p>
        </div>
      ) : null}

      {steps.length ? (
        <>
          <h2>Step-by-step</h2>
          <ol className="steps-list">
            {steps.map((s, i) => (
              <li key={`step-${i}`}>
                {s.heading ? <strong>{s.heading}</strong> : null}
                {s.body ? <p>{s.body}</p> : null}
              </li>
            ))}
          </ol>
        </>
      ) : null}

      {post.tip_list_heading ? <h2>{post.tip_list_heading}</h2> : null}
      {tips.length ? (
        <ul>
          {tips.map((t, i) => (
            <li key={`tip-${i}`}>{t}</li>
          ))}
        </ul>
      ) : null}

      {closing.map((p, i) => (
        <p key={`closing-${i}`} dangerouslySetInnerHTML={{ __html: p }} />
      ))}

      {faqs.length ? (
        <>
          <h2>Frequently asked questions</h2>
          <div className="faqs">
            {faqs.map((f, i) => (
              <div className="faq" key={`faq-${i}`}>
                <strong>{f.question}</strong>
                <p>{f.answer}</p>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
