import Link from "next/link";
import { ROUTES } from "../../app/routes";
import type { RouteKey } from "../../app/routes";
import "./NotFound.css";

const SUGGEST: RouteKey[] = ["membership", "services", "invest", "doing", "contact"];

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="wrap">
        <p className="eyebrow">Error 404</p>
        <h1>Page not found</h1>
        <p>If you typed the web address, check it is correct. If you pasted it, make sure you copied the entire address.</p>
        <h2>You may be looking for</h2>
        <ul>
          {SUGGEST.map((k) => (
            <li key={k}>
              <Link href={ROUTES[k].path}>{ROUTES[k].label}</Link>
            </li>
          ))}
        </ul>
        <Link href="/" className="btn btn--primary">Go to the home page</Link>
      </div>
    </section>
  );
}
