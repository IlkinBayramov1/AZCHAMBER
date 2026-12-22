"use client";

import { useEffect, useMemo, useState } from "react";
import { SITE } from "../../app/site";
import { getPublicContactSettings } from "../../api/public.api";
import type { PublicContactSettings } from "../../api/public.api";
import BlockView, { Form } from "../../components/Blocks/Blocks";
import Icon from "../../components/ui/Icon";
import type { IconName } from "../../components/ui/Icon";
import PageMeta from "../../components/ui/PageMeta";
import { s, TBA } from "../../utils";
import { buildGoogleMapsUrls } from "../../utils/maps";
import "./Contact.css";

const FALLBACK_CONTACT: PublicContactSettings = {
  leadText:
    "Write to the secretariat in Budapest about membership, services, investment, trade, events or partnerships. We reply on working days, in English, Hungarian or Azerbaijani.",
  address: SITE.contact.address,
  phone: SITE.contact.phone,
  email: SITE.contact.email,
  workingHours: SITE.contact.hours,
  languages: SITE.contact.languages,
  mapQuery: SITE.contact.mapQuery || "Törökvész út 12/B, 1022 Budapest, Hungary",
  latitude: null,
  longitude: null,
  mapZoom: 16,
  updatedAt: "",
};

export default function Contact() {
  const [contact, setContact] = useState<PublicContactSettings>(FALLBACK_CONTACT);

  useEffect(() => {
    let active = true;
    getPublicContactSettings()
      .then((res) => {
        if (active && res.contact) setContact(res.contact);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const details: { icon: IconName; label: string; value: string; href?: string }[] = useMemo(() => {
    const phoneVal = contact.phone?.trim() || "";
    const emailVal = contact.email?.trim() || "";
    return [
      { icon: "pin", label: "Address", value: contact.address ? contact.address : `Budapest, Hungary, ${TBA.toLowerCase()}` },
      { icon: "phone", label: "Phone", value: phoneVal || TBA, href: phoneVal ? `tel:${phoneVal.replace(/\s+/g, "")}` : undefined },
      { icon: "mail", label: "Email", value: emailVal || TBA, href: emailVal ? `mailto:${emailVal}` : undefined },
      { icon: "clock", label: "Working hours", value: contact.workingHours || TBA },
      { icon: "globe", label: "Languages", value: contact.languages || TBA },
    ];
  }, [contact]);

  const map = useMemo(
    () =>
      buildGoogleMapsUrls({
        address: contact.address,
        mapQuery: contact.mapQuery,
        latitude: contact.latitude,
        longitude: contact.longitude,
        zoom: contact.mapZoom,
      }),
    [contact]
  );

  return (
    <div className="page page--contact">
      <PageMeta title="Contact" description="Contact the AZCHAM secretariat in Budapest." />
      <div className="wrap contact">
        <div className="contact__info">
          <h1>Contact us</h1>
          <p className="contact__lead">{contact.leadText}</p>
          <dl className="contact__details">
            {details.map((d) => (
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
              title={`Map showing ${map.displayPlace}`}
              src={map.embedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <figcaption>
              <a href={map.searchUrl} target="_blank" rel="noopener noreferrer">
                <span>Open in Google Maps</span>
                <Icon name="arrow" size={16} />
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              <a href={map.directionsUrl} target="_blank" rel="noopener noreferrer">
                <span>Get directions</span>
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
      <BlockView b={{ t: "accordion", tone: "grey", h: "Contact questions", faqPage: "contact", items: [] }} />
    </div>
  );
}
