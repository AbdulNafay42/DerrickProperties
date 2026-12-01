"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Info } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useConfigurator } from "@/hooks/useConfigurator";
import type { EnquiryPrefill } from "@/types";

type CategoryValue = "" | "phenolic-sheets" | "flooring" | "lab-furniture" | "general";

interface Values {
  name: string;
  company: string;
  email: string;
  phone: string;
  category: CategoryValue;
  product: string;
  configuration: string;
  details: string;
}
type Errors = Partial<Record<keyof Values, string>>;

const MAX_DETAILS = 1000;
const MIN_DETAILS = 10;

const categoryOptions: { value: Exclude<CategoryValue, "">; label: string }[] = [
  { value: "phenolic-sheets", label: "Phenolic sheets" },
  { value: "flooring", label: "Vinyl flooring" },
  { value: "lab-furniture", label: "Laboratory furniture" },
  { value: "general", label: "General / project enquiry" },
];

const empty: Values = { name: "", company: "", email: "", phone: "", category: "", product: "", configuration: "", details: "" };

export function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Enter your full name.";
  if (!v.email.trim()) e.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Enter a valid email address, for example name@company.com.";
  if (v.phone.trim() && (!/^[+()\d\s-]{7,20}$/.test(v.phone.trim()) || v.phone.replace(/\D/g, "").length < 7)) e.phone = "Enter a valid phone number, for example +92 300 1234567.";
  if (!v.category) e.category = "Choose a product category.";
  const d = v.details.trim().length;
  if (d < MIN_DETAILS) e.details = `Describe your project in at least ${MIN_DETAILS} characters.`;
  else if (v.details.length > MAX_DETAILS) e.details = `Keep project details under ${MAX_DETAILS} characters.`;
  return e;
}

/** Legacy query params used by derrick.industries: ?product=phenolic-sheets and ?category=flooring|lab-furniture. */
function prefillFromUrl(): EnquiryPrefill {
  const q = new URLSearchParams(window.location.search);
  const cat = q.get("category") ?? q.get("product");
  if (cat === "phenolic-sheets") return { category: "phenolic-sheets", product: "Phenolic sheets", source: "other" };
  if (cat === "flooring") return { category: "flooring", product: "Vinyl flooring", source: "other" };
  if (cat === "lab-furniture") return { category: "lab-furniture", product: "Laboratory furniture", source: "other" };
  return {};
}

const sourceLabel: Record<NonNullable<EnquiryPrefill["source"]>, string> = {
  configurator: "the 3D configurator",
  category: "the product lines section",
  featured: "a product you selected",
  header: "the header",
  other: "the link you followed",
};

function Field({ id, label, required, error, hint, children }: { id: string; label: string; required?: boolean; error?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label mb-2 flex items-baseline justify-between gap-3 text-fg">
        <span>
          {label}
          {required ? <span className="ml-1 text-accent-text" aria-hidden>*</span> : <span className="ml-2 text-fg-muted">Optional</span>}
        </span>
        {hint}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 flex items-start gap-1.5 text-sm text-danger">
          <Info size={15} className="mt-0.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

const control =
  "block w-full min-h-12 rounded-xl border bg-card px-4 py-3 text-fg placeholder:text-fg-muted transition-colors focus:border-accent focus:outline-none aria-[invalid=true]:border-danger";

export function QuoteForm() {
  const uid = useId();
  const { enquiry, setEnquiry } = useConfigurator();
  const [values, setValues] = useState<Values>(empty);
  // Always-current copy of the form values. Autofill and fast input can fire several change events before React re-renders;
  // building the next state from a stale closure would drop earlier fields.
  const valuesRef = useRef<Values>(empty);
  const commit = (next: Values) => {
    valuesRef.current = next;
    setValues(next);
    return next;
  };
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [state, setState] = useState<"editing" | "sending" | "done">("editing");
  const [prefilled, setPrefilled] = useState<EnquiryPrefill | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const prefilledOnce = useRef(false);
  // Fields stay disabled until React has hydrated the form: text typed earlier would be wiped by hydration of the controlled inputs.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  // preselect from the configurator / category CTAs (shared state) or from legacy URL params, once
  useEffect(() => {
    if (prefilledOnce.current) return;
    const p = enquiry.product || enquiry.category || enquiry.configuration ? enquiry : prefillFromUrl();
    if (!(p.product || p.category || p.configuration)) return;
    prefilledOnce.current = true;
    setPrefilled(p);
    const v = valuesRef.current;
    commit({ ...v, category: (p.category as CategoryValue) ?? v.category, product: p.product ?? v.product, configuration: p.configuration ?? v.configuration });
  }, [enquiry]);

  useEffect(() => {
    if (state === "done") doneRef.current?.focus();
  }, [state]);

  const id = (k: keyof Values) => `${uid}-${k}`;
  const set = (k: keyof Values) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const next = commit({ ...valuesRef.current, [k]: e.target.value } as Values);
    if (touched[k] || errors[k]) setErrors(validate(next));
  };
  const blur = (k: keyof Values) => () => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(valuesRef.current));
  };
  const show = (k: keyof Values) => (touched[k] ? errors[k] : undefined);
  const aria = (k: keyof Values, extra?: string) => ({
    "aria-invalid": show(k) ? true : undefined,
    "aria-describedby": [show(k) ? `${id(k)}-error` : null, extra].filter(Boolean).join(" ") || undefined,
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(valuesRef.current);
    setErrors(errs);
    setTouched({ name: true, email: true, phone: true, category: true, details: true });
    const first = (Object.keys(errs) as (keyof Values)[])[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(first))}`)?.focus();
      return;
    }
    setState("sending");
    // Demonstration only: no network request is made and nothing is stored.
    window.setTimeout(() => setState("done"), 700);
  };

  const reset = () => {
    commit(empty);
    setErrors({});
    setTouched({});
    setPrefilled(null);
    setEnquiry({});
    prefilledOnce.current = true;
    setState("editing");
  };

  const errorList = (Object.entries(errors) as [keyof Values, string][]).filter(([k]) => touched[k]);

  if (state === "done") {
    const cat = categoryOptions.find((c) => c.value === values.category)?.label;
    return (
      <div className="border border-line bg-surface-2/60 p-6 md:p-10" role="status">
        <CheckCircle2 size={36} strokeWidth={1.25} className="text-accent-text" aria-hidden />
        <h2 ref={doneRef} tabIndex={-1} className="mt-5 font-display text-4xl focus:outline-none md:text-5xl">
          Enquiry prepared.
        </h2>
        <p className="mt-3 max-w-xl text-fg-muted">
          This is a <strong className="text-fg">demonstration</strong>: nothing was sent, no email was generated and none of these details were stored. In the production site this step would deliver your enquiry to Derrick Industries.
        </p>
        <dl className="mt-8 grid gap-x-8 gap-y-4 border-t border-line pt-6 text-sm sm:grid-cols-2">
          {(
            [
              ["Name", values.name],
              ["Company", values.company || "—"],
              ["Email", values.email],
              ["Phone", values.phone || "—"],
              ["Category", cat ?? "—"],
              ["Selected product", values.product || "—"],
              ["Configuration", values.configuration || "—"],
            ] as const
          ).map(([k, v]) => (
            <div key={k}>
              <dt className="label text-fg-muted">{k}</dt>
              <dd className="mt-1 break-words">{v}</dd>
            </div>
          ))}
          <div className="sm:col-span-2">
            <dt className="label text-fg-muted">Project details</dt>
            <dd className="mt-1 whitespace-pre-wrap break-words">{values.details}</dd>
          </div>
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button type="button" variant="outline" onClick={() => setState("editing")}>Edit enquiry</Button>
          <ButtonLink href="/products" variant="ghost" arrow>Back to products</ButtonLink>
          <Button type="button" variant="ghost" onClick={reset}>Start a new enquiry</Button>
        </div>
      </div>
    );
  }

  const len = values.details.length;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate aria-describedby={`${uid}-demo`} className="space-y-6">
      <p id={`${uid}-demo`} className="flex items-start gap-3 border border-accent/50 bg-accent/10 p-4 text-sm">
        <Info size={18} className="mt-0.5 shrink-0 text-accent-text" aria-hidden />
        <span>
          <strong>Demonstration form.</strong> It validates in your browser and shows a confirmation. It does not send an email, store your details or contact the original website.
        </span>
      </p>

      {prefilled && (
        <div className="border border-line bg-surface-2/60 p-4 text-sm" data-testid="prefill-note">
          <p className="label text-accent-text">Preselected from {sourceLabel[prefilled.source ?? "other"]}</p>
          <p className="mt-2 text-fg">
            {prefilled.product}
            {prefilled.configuration ? <span className="text-fg-muted"> — {prefilled.configuration}</span> : null}
          </p>
          {prefilled.source === "configurator" && (
            <Link href="/#configurator" className="label mt-3 inline-block text-accent-text hover:text-fg">Change in the configurator →</Link>
          )}
        </div>
      )}

      {errorList.length > 0 && (
        <div role="alert" className="border border-danger bg-danger/10 p-4 text-sm">
          <p className="font-medium">Please fix {errorList.length === 1 ? "this field" : `these ${errorList.length} fields`}:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {errorList.map(([k, m]) => (
              <li key={k}>
                <a href={`#${id(k)}`} className="underline underline-offset-2" onClick={(e) => { e.preventDefault(); formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(k))}`)?.focus(); }}>
                  {m}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <fieldset disabled={!ready} aria-busy={!ready} className="m-0 min-w-0 space-y-6 border-0 p-0">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id={id("name")} label="Full name" required error={show("name")}>
          <input id={id("name")} name="name" autoComplete="name" required value={values.name} onChange={set("name")} onBlur={blur("name")} className={`${control} border-line`} {...aria("name")} />
        </Field>
        <Field id={id("company")} label="Company">
          <input id={id("company")} name="company" autoComplete="organization" value={values.company} onChange={set("company")} className={`${control} border-line`} />
        </Field>
        <Field id={id("email")} label="Email" required error={show("email")}>
          <input id={id("email")} name="email" type="email" inputMode="email" autoComplete="email" required value={values.email} onChange={set("email")} onBlur={blur("email")} className={`${control} border-line`} {...aria("email")} />
        </Field>
        <Field id={id("phone")} label="Phone" error={show("phone")}>
          <input id={id("phone")} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+92 …" value={values.phone} onChange={set("phone")} onBlur={blur("phone")} className={`${control} border-line`} {...aria("phone")} />
        </Field>
      </div>

      <Field id={id("category")} label="Product category" required error={show("category")}>
        <select id={id("category")} name="category" required value={values.category} onChange={set("category")} onBlur={blur("category")} className={`${control} border-line`} {...aria("category")}>
          <option value="">Select a category…</option>
          {categoryOptions.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id={id("product")} label="Selected product">
          <input id={id("product")} name="product" maxLength={160} value={values.product} onChange={set("product")} placeholder="e.g. Phenolic sheet — Teal" className={`${control} border-line`} />
        </Field>
        <Field id={id("configuration")} label="Selected configuration">
          <input id={id("configuration")} name="configuration" maxLength={240} value={values.configuration} onChange={set("configuration")} placeholder="Colour · thickness · finish · edge" className={`${control} border-line`} />
        </Field>
      </div>

      <Field
        id={id("details")}
        label="Project details"
        required
        error={show("details")}
        hint={<span className={`tabular-nums ${len > MAX_DETAILS ? "text-danger" : "text-fg-muted"}`} aria-live="off">{len}/{MAX_DETAILS}</span>}
      >
        <textarea
          id={id("details")}
          name="details"
          rows={6}
          required
          value={values.details}
          onChange={set("details")}
          onBlur={blur("details")}
          placeholder="Room list, quantities, chemicals in use, delivery location, timeline…"
          className={`${control} border-line`}
          {...aria("details", `${id("details")}-count`)}
        />
        <p id={`${id("details")}-count`} className="sr-only">
          {len} of {MAX_DETAILS} characters used
        </p>
      </Field>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" arrow disabled={state === "sending"} className="min-w-52">
          {state === "sending" ? "Preparing…" : "Submit enquiry (demo)"}
        </Button>
        <p className="text-sm text-fg-muted">* Required</p>
      </div>
      </fieldset>
    </form>
  );
}
