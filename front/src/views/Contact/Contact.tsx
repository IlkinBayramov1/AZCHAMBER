"use client";

import { SITE } from "../../app/site";
import { Form } from "../../components/Blocks/Blocks";
import Icon from "../../components/ui/Icon";
import type { IconName } from "../../components/ui/Icon";
import PageMeta from "../../components/ui/PageMeta";
import { s, TBA } from "../../utils";
import "./Contact.css";

const { address, mapQuery, phone, email, hours, languages }: Record<keyof typeof SITE.contact, string> = SITE.contact;

// Google Maps embed (no API key needed). It shows the address, or Budapest until the address is set.
const MAP_PLACE = mapQuery || address || "Budapest, Hungary";
const MAP_EMBED = `https://www.google.com/maps?q=${encodeURIComponent(MAP_PLACE)}&z=${address || mapQuery ? 16 : 12}&output=embed`;
const MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_PLACE)}`;

const DETAILS: { icon: IconName; label: string; value: string; href?: string }[] = [
  { icon: "pin", label: "Address", value: address ? address : `Budapest, Hungary, ${TBA.toLowerCase()}` },
  { icon: "phone", label: "Phone", value: phone || TBA, href: phone ? `tel:${phone.replace(/\s+/g, "")}` : undefined },
  { icon: "mail", label: "Email", value: email || TBA, href: email ? `mailto:${email}` : undefined },
  { icon: "clock", label: "Working hours", value: hours },
  { icon: "globe", label: "Languages", value: languages },
];

export default function Contact() {
  return (
    <div className="page page--contact">
      <PageMeta title="Contact" description="Contact the AZCHAM secretariat in Budapest." />
      <div className="wrap contact">
        <div className="contact__info">
          <h1>Contact us</h1>
          <p className="contact__lead">
            Write to the secretariat in Budapest about membership, services, investment, trade, events or
            partnerships. We reply on working days, in English, Hungarian or Azerbaijani.
          </p>
          <dl className="contact__details">
            {DETAILS.map((d) => (
              <div key={d.label}>
                <dt>
                  <span className="contact__icon" aria-hidden="true"><Icon name={d.icon} size={20} /></span>
                  {d.label}
                </dt>
                <dd>{d.href ? <a href={d.href}>{d.value}</a> : d.value}</dd>
              </div>
            ))}
          </dl>

          <figure className="contact__map">
            <iframe
              title={`Map showing ${MAP_PLACE}`}
              src={MAP_EMBED}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <figcaption>
              <a href={MAP_LINK} target="_blank" rel="noopener noreferrer">
                <span>Open in Google Maps</span>
                <Icon name="arrow" size={16} />
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </figcaption>
          </figure>
        </div>

        <div id="contact-form" className="contact__form">
          <h2 className="visually-hidden">Contact form</h2>
          <Form
            fields={s("Name|Company|Email|Phone|Country|Inquiry type|Message")}
            required={s("Name|Email|Inquiry type|Message")}
            options={{ "Inquiry type": s("General inquiry|Membership|Business services|Investment|Trade & export|Partnership|Events & sponsorship|Media") }}
            cta="Send message"
          />
        </div>
      </div>
    </div>
  );
}
