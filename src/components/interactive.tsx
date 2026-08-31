"use client";

import { FormEvent, useState } from "react";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  return <>
    <button className="menu-button" type="button" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpen(!open)}><span/><span/><span/></button>
    {open && <nav className="mobile-menu" id="mobile-navigation" aria-label="Mobile navigation">
      <a href="#problem" onClick={() => setOpen(false)}>The problem</a><a href="#solution" onClick={() => setOpen(false)}>The solution</a><a href="#process" onClick={() => setOpen(false)}>How it works</a><a href="#about" onClick={() => setOpen(false)}>About</a><a className="btn" href="#audit" onClick={() => setOpen(false)}>Get my free audit</a>
    </nav>}
  </>;
}

type Status = { kind: "idle" | "sending" | "success" | "error"; message?: string };

export function AuditForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/audit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message || "Your request could not be submitted.");
      form.reset();
      setStatus({ kind: "success", message: result.message || "Your audit request has been received." });
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "Something went wrong. Please try again." });
    }
  }

  return <form className="audit-form" onSubmit={submit} aria-describedby="audit-guidance">
    <div className="form-intro"><p className="eyebrow"><span/> Free conversion audit</p><h2>Show me where leads are getting stuck.</h2><p id="audit-guidance">Share business and workflow details only. Never include patient names, medical details or protected health information.</p></div>
    <div className="form-fields">
      <label>Full name<input name="name" autoComplete="name" required maxLength={80}/></label>
      <label>Work email<input name="email" type="email" autoComplete="email" required maxLength={120}/></label>
      <label>Phone number <small>(optional)</small><input name="phone" type="tel" autoComplete="tel" maxLength={30}/></label>
      <label>Practice name<input name="practiceName" autoComplete="organization" required maxLength={100}/></label>
      <label>Practice website<input name="website" type="url" inputMode="url" placeholder="https://" required maxLength={200}/></label>
      <label>Location<input name="location" autoComplete="address-level2" placeholder="City, state / region" required maxLength={100}/></label>
      <label>Number of locations<select name="locations" required defaultValue=""><option value="" disabled>Select one</option><option>1</option><option>2–3</option><option>4–10</option><option>11+</option></select></label>
      <label>Monthly new inquiries<select name="monthlyLeads" required defaultValue=""><option value="" disabled>Select a range</option><option>Under 25</option><option>25–99</option><option>100–249</option><option>250+</option><option>Not sure</option></select></label>
      <label>Current response time<select name="responseTime" required defaultValue=""><option value="" disabled>Select one</option><option>Under 5 minutes</option><option>5–30 minutes</option><option>30 minutes–2 hours</option><option>More than 2 hours</option><option>Not tracked</option></select></label>
      <label>Primary lead source<select name="leadSource" required defaultValue=""><option value="" disabled>Select one</option><option>Instagram / Facebook</option><option>Google Ads</option><option>Organic search</option><option>Referrals</option><option>Multiple sources</option><option>Other</option></select></label>
      <label className="field-wide">Current CRM or booking tools<input name="tools" placeholder="For example: GoHighLevel, Zenoti, Boulevard" required maxLength={160}/></label>
      <label className="field-wide">Biggest conversion challenge<textarea name="challenge" rows={4} required minLength={20} maxLength={1000} placeholder="Where do prospects usually wait, drop off or go cold? Do not include patient information."/></label>
      <label className="field-wide">Your goal for the next 90 days<textarea name="goal" rows={3} required minLength={15} maxLength={600}/></label>
      <label className="field-wide">Preferred timeline<select name="timeline" required defaultValue=""><option value="" disabled>Select one</option><option>As soon as possible</option><option>Within 30 days</option><option>1–3 months</option><option>Just researching</option></select></label>
      <label className="honeypot" aria-hidden="true">Leave this empty<input name="companyUrl" tabIndex={-1} autoComplete="off"/></label>
      <label className="checkbox field-wide"><input name="consent" type="checkbox" value="yes" required/><span>I confirm this contains no patient or medical information and agree that Kelvin Ace may contact me about this audit request.</span></label>
      <button className="button button-primary form-submit" type="submit" disabled={status.kind === "sending"}>{status.kind === "sending" ? "Sending…" : "Request my free audit"}<span aria-hidden="true">↗</span></button>
      <p className={`form-status ${status.kind}`} role="status" aria-live="polite">{status.message}</p>
    </div>
  </form>;
}
