import { achievements, education, recognition } from '../content/education.js';

// "Recognition & education": the award photo is the one large image on the page.
export default function EducationSection() {
  const certificates = achievements.filter((a) => a.type !== 'award');
  const { image } = recognition;

  return (
    <section id="recognition" aria-labelledby="recognition-title">
      <div className="wrap">
        <div className="head rv">
          <h2 id="recognition-title">Recognition &amp; education</h2>
        </div>
        <div className="rec">
          <figure className="photo glass spot rv">
            <img
              src={image.src}
              srcSet={image.srcSet}
              sizes="(min-width: 900px) 60vw, 100vw"
              width={image.width}
              height={image.height}
              alt={image.alt}
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              <span className="badge">
                {recognition.product} · {recognition.year}
              </span>
              <h3>{recognition.title}</h3>
              <p>{recognition.summary}</p>
            </figcaption>
          </figure>
          <div className="col">
            {education.map((e) => (
              <div key={e.short} className="edu glass spot rv">
                <div className="t">Education</div>
                <h3>{e.degree}</h3>
                <p>
                  {e.school} · {e.period}
                </p>
                <div className="g">CGPA {e.cgpa}</div>
              </div>
            ))}
            {certificates.map((c) => (
              <div key={c.title} className="edu glass spot rv">
                <div className="t">Certificate</div>
                <h3>{c.title}</h3>
                <p>
                  {c.issuer} · {c.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
