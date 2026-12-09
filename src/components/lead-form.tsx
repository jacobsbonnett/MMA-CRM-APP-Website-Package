"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle, LoaderCircle } from "lucide-react";
import {
  programInterests,
  experienceLevels,
  contactMethods,
  validateLead,
  type LeadErrors,
} from "@/lib/leads";
export function LeadForm({
  mode,
  initialInterest = "",
}: {
  mode: "local" | "supabase" | "unconfigured";
  initialInterest?: string;
}) {
  const [errors, setErrors] = useState<LeadErrors>({});
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");
  const [savedMode, setSavedMode] = useState(mode);
  const form = useRef<HTMLFormElement>(null);
  const status = useRef<HTMLDivElement>(null);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "loading") return;
    const { data, errors: issues } = validateLead(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    setErrors(issues);
    if (Object.keys(issues).length) {
      setState("error");
      setMessage("Please check the highlighted fields.");
      requestAnimationFrame(() => {
        (
          form.current?.elements.namedItem(
            Object.keys(issues)[0],
          ) as HTMLElement
        )?.focus();
      });
      return;
    }
    setState("loading");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok) {
        setErrors(result.errors || {});
        throw new Error(
          result.message || "Your inquiry could not be sent. Please try again.",
        );
      }
      setSavedMode(result.mode);
      setMessage(result.message);
      setState("success");
      form.current?.reset();
    } catch (error) {
      setState("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Your inquiry could not be sent. Please try again.",
      );
    }
    requestAnimationFrame(() => status.current?.focus());
  }
  function field(
    name: "firstName" | "lastName" | "email" | "phone",
    label: string,
    type = "text",
    required = true,
  ) {
    return (
      <div className="field">
        <label htmlFor={name}>
          {label}
          {required ? " *" : " (optional)"}
        </label>
        <input
          name={name}
          id={name}
          type={type}
          required={required}
          autoComplete={
            {
              firstName: "given-name",
              lastName: "family-name",
              email: "email",
              phone: "tel",
            }[name]
          }
          maxLength={name === "email" ? 254 : name === "phone" ? 30 : 80}
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? `${name}-error` : undefined}
        />
        {errors[name] && (
          <span className="field-error" id={`${name}-error`}>
            {errors[name]}
          </span>
        )}
      </div>
    );
  }
  function select(
    name: "programInterest" | "experienceLevel" | "preferredContactMethod",
    label: string,
    options: readonly string[],
    required = true,
  ) {
    return (
      <div className="field">
        <label htmlFor={name}>
          {label}
          {required ? " *" : " (optional)"}
        </label>
        <select
          name={name}
          id={name}
          required={required}
          defaultValue={
            name === "preferredContactMethod"
              ? "Email"
              : name === "programInterest"
                ? initialInterest
                : ""
          }
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? `${name}-error` : undefined}
        >
          {name !== "preferredContactMethod" && (
            <option value="">Select an option</option>
          )}
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        {errors[name] && (
          <span className="field-error" id={`${name}-error`}>
            {errors[name]}
          </span>
        )}
      </div>
    );
  }
  return (
    <>
      {mode === "local" && (
        <div className="notice">
          <strong>Local preview</strong>
          <span>
            Submissions are saved on this computer for review. They are not
            emailed or sent to the academy.
          </span>
        </div>
      )}
      {mode === "unconfigured" && (
        <div className="notice">
          <strong>Online inquiries are opening soon.</strong>
          <span>
            Contact delivery must be connected before this form can send your
            details.
          </span>
        </div>
      )}
      {state === "success" ? (
        <div className="form-status" ref={status} tabIndex={-1} role="status">
          <CheckCircle size={30} aria-hidden />
          <h2 style={{ marginTop: 20 }}>
            {savedMode === "local"
              ? "Saved for review."
              : "You’re on your way."}
          </h2>
          <p>{message}</p>
          <button
            className="button secondary"
            onClick={() => {
              setState("idle");
              setErrors({});
            }}
          >
            Start another inquiry
          </button>
        </div>
      ) : (
        <form
          noValidate
          ref={form}
          onSubmit={submit}
          aria-busy={state === "loading"}
        >
          <div className="form-grid">
            {field("firstName", "First name")}
            {field("lastName", "Last name")}
            {field("email", "Email", "email")}
            {field("phone", "Phone", "tel", false)}
            {select("programInterest", "Training interest", programInterests)}
            {select("experienceLevel", "Experience level", experienceLevels)}
            {select(
              "preferredContactMethod",
              "Preferred contact method",
              contactMethods,
              false,
            )}
            <div className="field full">
              <label htmlFor="message">Message (optional)</label>
              <textarea
                id="message"
                name="message"
                maxLength={3000}
                aria-invalid={!!errors.message}
              />
              {errors.message && (
                <span className="field-error">{errors.message}</span>
              )}
            </div>
            <div className="honeypot" aria-hidden>
              <label htmlFor="website">Leave blank</label>
              <input
                name="website"
                id="website"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>
            <div className="full">
              <label className="consent">
                <input
                  type="checkbox"
                  name="consent"
                  required
                  aria-invalid={!!errors.consent}
                  aria-describedby={
                    errors.consent ? "consent-error" : undefined
                  }
                />
                <span>
                  I agree to be contacted regarding Campo MMA training.
                </span>
              </label>
              {errors.consent && (
                <span className="field-error" id="consent-error">
                  {errors.consent}
                </span>
              )}
            </div>
            <p className="form-note full">
              An inquiry is not a booking or membership purchase. We’ll use your
              information only to respond to this request.{" "}
              <Link href="/legal/privacy">Privacy notice</Link>.
            </p>
          </div>
          {state === "error" && (
            <div
              ref={status}
              tabIndex={-1}
              className="form-status error"
              role="alert"
            >
              {message}
            </div>
          )}
          <button
            type="submit"
            className="button"
            style={{ marginTop: 25 }}
            disabled={state === "loading" || mode === "unconfigured"}
          >
            {state === "loading" ? (
              <>
                <LoaderCircle size={17} aria-hidden /> Saving inquiry…
              </>
            ) : (
              <>
                Start training <ArrowUpRight size={18} aria-hidden />
              </>
            )}
          </button>
        </form>
      )}
    </>
  );
}
