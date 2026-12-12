import { Link } from "react-router-dom";
import { href } from "../../app/routes";
import "./CtaBand.css";

export default function CtaBand() {
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <div className="wrap cta-band__inner">
        <div>
          <p className="eyebrow eyebrow--light">Join the network</p>
          <h2 id="cta-title">Be part of a growing business network</h2>
          <p>Join AZ Chamber, partner with us, or speak to our team about your plans in Azerbaijan and beyond.</p>
        </div>
        <div className="btn-row">
          <Link to={href("membership", "membership-application")} className="btn btn--accent">Join AZ Chamber</Link>
          <Link to={href("partners", "become-a-partner")} className="btn btn--outline-light">Partner With Us</Link>
          <Link to={href("contact")} className="btn btn--outline-light">Contact Our Team</Link>
        </div>
      </div>
    </section>
  );
}
