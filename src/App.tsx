import { useMemo, useState } from "react";


import scholarshipData from "../data/scholarships.json";
import type { StudentProfile, Scholarship } from "./types";
import { findEligibleScholarships } from "./engine";

const scholarships = scholarshipData as unknown as Scholarship[];

const districts = [
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore",
  "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kancheepuram",
  "Kanniyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai",
  "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai",
  "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi",
  "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli",
  "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai",
  "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar",
];

const educationLevels = [
  "Primary", "Middle School", "Secondary", "Higher Secondary",
  "ITI", "Diploma", "Undergraduate", "Postgraduate", "PhD", "Research",
];

const schoolOptions = [
  "Government Classes 6-12",
  "Government Aided Tamil Medium Classes 6-12",
  "Private School",
  "Other",
];

const circumstanceOptions = [
  "Orphan",
  "Single parent",
  "First-generation learner",
  "Child of an unorganised worker",
  "None of these",
];

const initialProfile: StudentProfile = {
  gender: "Girl/Woman",
  dateOfBirth: "",
  nationality: "Indian",
  domicile: "Tamil Nadu",
  district: "",
  educationLevel: "Undergraduate",
  classYear: "",
  course: "",
  institutionType: "Government",
  institutionLocation: "Tamil Nadu",
  schoolHistory: [],
  community: "General",
  annualIncome: 0,
  marksPercentage: 0,
  disability: false,
  disabilityPercentage: 0,
  disabilityCategory: "",
  hostelStatus: "Day Scholar",
  applicationType: "Fresh",
  parentOccupation: "Other",
  specialCircumstances: [],
  religion: "",
};

function App() {
  const [profile, setProfile] = useState<StudentProfile>(initialProfile);
  const [submitted, setSubmitted] = useState(false);

  const results = useMemo(
    () => (submitted ? findEligibleScholarships(scholarships, profile) : []),
    [submitted, profile],
  );

  const update = (field: keyof StudentProfile, value: unknown) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const toggleArrayValue = (
    field: "schoolHistory" | "specialCircumstances",
    value: string,
  ) => {
    const current = profile[field];
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current.filter((item) => item !== "None of these"), value];

    update(field, next);
  };

  const verifiedEligible = results.filter((item) => item.eligible);

  const preliminaryMatches = results.filter(
    (item) =>
      item.scholarship.verificationStatus !== "Verified" &&
      item.reasons.length === 1 &&
      item.reasons[0].startsWith("Preliminary match only"),
  );

  const otherUnverified = results.filter(
    (item) =>
      item.scholarship.verificationStatus !== "Verified" &&
      !preliminaryMatches.includes(item),
  );

  const verifiedNotEligible = results.filter(
    (item) =>
      !item.eligible &&
      item.scholarship.verificationStatus === "Verified",
  );

  const submitForm = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!profile.dateOfBirth || !profile.district || !profile.course.trim()) {
      alert("Please complete your date of birth, district, and course.");
      return;
    }

    setSubmitted(true);
    window.setTimeout(() => {
      document.getElementById("results")?.scrollIntoView({
        behavior: "smooth",
      });
    }, 100);
  };

  const resetForm = () => {
    setProfile(initialProfile);
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">S</span>
          <span>Scholar Lens</span>
        </a>
        <span className="topbar-note">Government scholarship finder</span>
      </header>

      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">YOUR EDUCATION. YOUR OPPORTUNITIES.</span>
          <h1>Find scholarships that fit your journey.</h1>
          <p>
            Answer a few questions about your education and background.
            Scholar Lens will compare your details with the scholarship
            records currently available in its database.
          </p>
          <a className="hero-link" href="#student-form">
            Check my eligibility <span>↓</span>
          </a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-circle">✦</div>
          <div className="art-card">
            <span>EDUCATION</span>
            <strong>Opens doors.</strong>
            <div className="art-line" />
            <div className="art-line short" />
            <div className="art-book">▤</div>
          </div>
        </div>
      </section>

      <section className="notice">
        <strong>Important:</strong> Results depend on the accuracy and
        verification status of the scheme records. A preliminary match is
        not an official approval. Always read the official notification
        before applying.
      </section>

      <section className="form-section" id="student-form">
        <div className="section-heading">
          <span className="eyebrow">STUDENT PROFILE</span>
          <h2>Tell us about yourself</h2>
          <p>Fields marked with * are required for this initial check.</p>
        </div>

        <form onSubmit={submitForm}>
          <div className="form-grid">
            <label>
              Gender *
              <select
                value={profile.gender}
                onChange={(e) => update("gender", e.target.value)}
              >
                <option>Girl/Woman</option>
                <option>Boy/Man</option>
                <option>Transgender</option>
              </select>
            </label>

            <label>
              Date of birth *
              <input
                type="date"
                value={profile.dateOfBirth}
                onChange={(e) => update("dateOfBirth", e.target.value)}
                required
              />
            </label>

            <label>
              Nationality
              <select
                value={profile.nationality}
                onChange={(e) => update("nationality", e.target.value)}
              >
                <option>Indian</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              State domicile
              <select
                value={profile.domicile}
                onChange={(e) => update("domicile", e.target.value)}
              >
                <option>Tamil Nadu</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              District *
              <select
                value={profile.district}
                onChange={(e) => update("district", e.target.value)}
                required
              >
                <option value="">Choose district</option>
                {districts.map((district) => (
                  <option key={district}>{district}</option>
                ))}
                <option>Other</option>
              </select>
            </label>

            <label>
              Current education level
              <select
                value={profile.educationLevel}
                onChange={(e) => update("educationLevel", e.target.value)}
              >
                {educationLevels.map((level) => (
                  <option key={level}>{level}</option>
                ))}
              </select>
            </label>

            <label>
              Class / year of study
              <input
                value={profile.classYear}
                onChange={(e) => update("classYear", e.target.value)}
                placeholder="Example: First year"
              />
            </label>

            <label>
              Course / stream *
              <input
                value={profile.course}
                onChange={(e) => update("course", e.target.value)}
                placeholder="Example: B.Sc Computer Science"
                required
              />
            </label>

            <label>
              Institution type
              <select
                value={profile.institutionType}
                onChange={(e) => update("institutionType", e.target.value)}
              >
                <option>Government</option>
                <option>Government Aided</option>
                <option>Private</option>
                <option>Central Government Institution</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              Institution location
              <select
                value={profile.institutionLocation}
                onChange={(e) => update("institutionLocation", e.target.value)}
              >
                <option>Tamil Nadu</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              Community
              <select
                value={profile.community}
                onChange={(e) => update("community", e.target.value)}
              >
                {["General", "BC", "MBC", "DNC", "SC", "ST", "OBC", "EBC", "DNT", "Other"].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label>
              Annual family income (₹)
              <input
                type="number"
                min="0"
                value={profile.annualIncome}
                onChange={(e) => update("annualIncome", Number(e.target.value))}
              />
            </label>

            <label>
              Previous examination marks (%)
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={profile.marksPercentage}
                onChange={(e) => update("marksPercentage", Number(e.target.value))}
              />
            </label>

            <label>
              Parent / guardian occupation
              <select
                value={profile.parentOccupation}
                onChange={(e) => update("parentOccupation", e.target.value)}
              >
                {["Other", "Farmer", "Agricultural labourer", "Daily wage worker", "Government employee", "Private employee", "Self-employed", "Unorganised worker", "Not applicable"].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label>
              Hostel status
              <select
                value={profile.hostelStatus}
                onChange={(e) => update("hostelStatus", e.target.value)}
              >
                <option>Day Scholar</option>
                <option>Hosteller</option>
              </select>
            </label>

            <label>
              Application type
              <select
                value={profile.applicationType}
                onChange={(e) => update("applicationType", e.target.value)}
              >
                <option>Fresh</option>
                <option>Renewal</option>
              </select>
            </label>
          </div>

          <div className="choice-group">
            <h3>School history</h3>
            <p>Select all that apply to your Classes 6–12 schooling.</p>
            {schoolOptions.map((option) => (
              <label className="check-option" key={option}>
                <input
                  type="checkbox"
                  checked={profile.schoolHistory.includes(option)}
                  onChange={() => toggleArrayValue("schoolHistory", option)}
                />
                {option}
              </label>
            ))}
          </div>

          <div className="choice-group">
            <h3>Do you have a disability?</h3>
            <div className="inline-options">
              <label className="check-option">
                <input
                  type="radio"
                  name="disability"
                  checked={profile.disability}
                  onChange={() => update("disability", true)}
                />
                Yes
              </label>
              <label className="check-option">
                <input
                  type="radio"
                  name="disability"
                  checked={!profile.disability}
                  onChange={() => {
                    update("disability", false);
                    update("disabilityPercentage", 0);
                    update("disabilityCategory", "");
                  }}
                />
                No
              </label>
            </div>

            {profile.disability && (
              <div className="form-grid conditional-fields">
                <label>
                  Disability percentage
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={profile.disabilityPercentage ?? 0}
                    onChange={(e) =>
                      update("disabilityPercentage", Number(e.target.value))
                    }
                  />
                </label>
                <label>
                  Disability category
                  <input
                    value={profile.disabilityCategory ?? ""}
                    onChange={(e) => update("disabilityCategory", e.target.value)}
                    placeholder="Enter category"
                  />
                </label>
              </div>
            )}
          </div>

          <div className="choice-group">
            <h3>Special circumstances</h3>
            <p>Select any that apply.</p>
            {circumstanceOptions.map((option) => (
              <label className="check-option" key={option}>
                <input
                  type="checkbox"
                  checked={profile.specialCircumstances.includes(option)}
                  onChange={() =>
                    toggleArrayValue("specialCircumstances", option)
                  }
                />
                {option}
              </label>
            ))}
          </div>

          <div className="form-actions">
            <button className="primary-button" type="submit">
              Check scholarship matches <span>→</span>
            </button>
            <button className="text-button" type="button" onClick={resetForm}>
              Clear form
            </button>
          </div>
        </form>
      </section>

      {submitted && (
        <section className="results-section" id="results">
          <div className="section-heading">
            <span className="eyebrow">YOUR RESULTS</span>
            <h2>Scholarship screening report</h2>
            <p>
              This is an initial database comparison, not a government
              eligibility certificate or application approval.
            </p>
          </div>

          <div className="summary-grid">
            <div className="summary-card">
              <strong>{verifiedEligible.length}</strong>
              <span>Verified matches</span>
            </div>
            <div className="summary-card">
              <strong>{preliminaryMatches.length}</strong>
              <span>Preliminary matches</span>
            </div>
            <div className="summary-card">
              <strong>{otherUnverified.length}</strong>
              <span>Need more checking</span>
            </div>
          </div>

          {verifiedEligible.length > 0 && (
            <ResultGroup
              title="Verified eligible schemes"
              description="These records are marked verified and match the criteria stored in the database."
              items={verifiedEligible}
              kind="eligible"
            />
          )}

          {preliminaryMatches.length > 0 && (
            <ResultGroup
              title="Potential matches — verification pending"
              description="Your entered details match the currently recorded conditions, but the official rules have not yet been fully verified. Do not treat these as confirmed eligibility."
              items={preliminaryMatches}
              kind="pending"
            />
          )}

          {otherUnverified.length > 0 && (
            <ResultGroup
              title="Schemes needing further checking"
              description="These schemes are not yet verified, or one or more recorded conditions did not match. Review the reasons and the official notification."
              items={otherUnverified}
              kind="pending"
            />
          )}

          {verifiedNotEligible.length > 0 && (
            <ResultGroup
              title="Verified schemes that do not match"
              description="The following recorded conditions did not match your answers."
              items={verifiedNotEligible}
              kind="not-eligible"
            />
          )}

          <div className="disclaimer">
            <strong>Before you apply</strong>
            <p>
              Check the latest official notification for the current academic
              year, application dates, income limits, required documents and
              institution rules. Scheme availability can change.
            </p>
          </div>
        </section>
      )}

      <footer>
        <strong>Scholar Lens</strong>
        <span>Independent scholarship information tool · Not a government website</span>
      </footer>
    </main>
  );
}

function ResultGroup({
  title,
  description,
  items,
  kind,
}: {
  title: string;
  description: string;
  items: ReturnType<typeof findEligibleScholarships>;
  kind: "eligible" | "pending" | "not-eligible";
}) {
  return (
    <div className="result-group">
      <div className="result-heading">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>

      {items.map((item) => (
        <article className="scheme-card" key={item.scholarship.id}>
          <div className="scheme-topline">
            <span className={`status-pill ${kind}`}>
              {kind === "eligible"
                ? "Verified match"
                : kind === "pending"
                  ? "Verification pending"
                  : "Does not match"}
            </span>
            <span className="provider">{item.scholarship.provider}</span>
          </div>

          <h4>{item.scholarship.name}</h4>
          <p>{item.scholarship.description}</p>

          

{(Array.isArray(item.scholarship.benefits)
  ? item.scholarship.benefits
  : item.scholarship.benefits
    ? [item.scholarship.benefits]
    : []
).length > 0 && (
  <div className="scheme-detail">
    <strong>Benefits recorded</strong>
    <ul>
      {(Array.isArray(item.scholarship.benefits)
        ? item.scholarship.benefits
        : item.scholarship.benefits
          ? [item.scholarship.benefits]
          : []
      ).map((benefit) => (
        <li key={benefit}>{benefit}</li>
      ))}
    </ul>
  </div>
)}



          {item.reasons.length > 0 && (
            <div className="reason-box">
              <strong>Screening notes</strong>
              <ul>
                {item.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </div>
          )}

          {item.scholarship.documents?.length > 0 && (
            <div className="scheme-detail">
              <strong>Documents to prepare — confirm official list</strong>
              <ul>
                {item.scholarship.documents.map((document) => (
                  <li key={document}>{document}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="scheme-meta">
            <span>Status: {item.scholarship.status}</span>
            {item.scholarship.deadline && (
              <span>Deadline: {item.scholarship.deadline}</span>
            )}
            {item.scholarship.expectedPeriod && (
              <span>Expected: {item.scholarship.expectedPeriod}</span>
            )}
          </div>

          <div className="scheme-links">
            <a href={item.scholarship.officialUrl} target="_blank" rel="noreferrer">
              Official information ↗
            </a>
            {item.scholarship.applicationUrl && (
              <a
                href={item.scholarship.applicationUrl}
                target="_blank"
                rel="noreferrer"
              >
                Application portal ↗
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

export default App;
