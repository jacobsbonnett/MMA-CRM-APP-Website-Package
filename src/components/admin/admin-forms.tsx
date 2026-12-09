"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { ChevronDown, ImagePlus, Plus, X } from "lucide-react";
import type { AdminActionState } from "@/app/admin/actions";
import {
  addLeadNote,
  adminLogin,
  beginMfaEnrollment,
  createAffiliation,
  createClass,
  createLead,
  createMember,
  createPartner,
  createStaffProfile,
  recordAttendance,
  scheduleTrial,
  updateCoach,
  verifyMfa,
} from "@/app/admin/actions";

type Action = (
  state: AdminActionState,
  form: FormData,
) => Promise<AdminActionState>;

export function ProfilePhotoPicker({
  label = "Profile photo",
  required = false,
}: {
  label?: string;
  required?: boolean;
}) {
  const [fileName, setFileName] = useState("");
  return (
    <label className="admin-photo-picker">
      <span className="admin-photo-picker-label">{label}</span>
      <input
        type="file"
        name="photo"
        accept="image/jpeg,image/png,image/webp"
        required={required}
        onChange={(event) => setFileName(event.target.files?.[0]?.name || "")}
      />
      <span className="admin-photo-picker-control">
        <ImagePlus aria-hidden="true" />
        <span>
          <strong>{fileName || "Choose photo"}</strong>
          <small>{fileName ? "Selected and ready to upload" : "Click to browse"}</small>
        </span>
      </span>
      <small className="admin-photo-picker-help">JPG, PNG, or WebP · Maximum 5 MB · Square or portrait works best</small>
    </label>
  );
}

export function ActionForm({
  action,
  children,
  submit = "Save",
  className = "admin-form",
}: {
  action: Action;
  children: React.ReactNode;
  submit?: string;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, { error: "" });
  return (
    <form action={formAction} className={className} aria-busy={pending}>
      {children}
      {state.error && (
        <p className="admin-form-message error" role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="admin-form-message success" role="status">
          {state.success}
        </p>
      )}
      <button className="admin-button primary" disabled={pending}>
        {pending ? "Saving…" : submit}
      </button>
    </form>
  );
}

export function AdminLoginForm({ available }: { available: boolean }) {
  const [state, action, pending] = useActionState(adminLogin, { error: "" });
  return (
    <form action={action} className="admin-login-form" aria-busy={pending}>
      {!available && (
        <div className="admin-form-message error">
          Supabase environment settings are required before staff sign-in can
          open.
        </div>
      )}
      <label>
        Email address
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
        />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={512}
        />
      </label>
      {state.error && (
        <p className="admin-form-message error" role="alert">
          {state.error}
        </p>
      )}
      <button className="admin-button primary" disabled={!available || pending}>
        {pending ? "Signing in…" : "Secure sign in"}
      </button>
    </form>
  );
}

export function MfaSetup() {
  const [setup, setupAction, settingUp] = useActionState(beginMfaEnrollment, {
    error: "",
  });
  const [verify, verifyAction, verifying] = useActionState(verifyMfa, {
    error: "",
  });
  return (
    <div className="admin-mfa">
      {!setup.factorId && (
        <form action={setupAction}>
          <p>
            Campo MMA requires an authenticator code for administrative
            accounts.
          </p>
          {setup.error && (
            <p className="admin-form-message error">{setup.error}</p>
          )}
          <button className="admin-button primary" disabled={settingUp}>
            {settingUp ? "Preparing…" : "Set up authenticator"}
          </button>
        </form>
      )}
      {setup.factorId && (
        <form action={verifyAction} className="admin-login-form">
          {setup.qrCode && (
            <Image
              className="admin-qr"
              src={setup.qrCode}
              alt="Authenticator enrollment QR code"
              width={210}
              height={210}
              unoptimized
            />
          )}
          <p>{setup.success}</p>
          <input type="hidden" name="factorId" value={setup.factorId} />
          <label>
            Six-digit code
            <input
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
            />
          </label>
          {verify.error && (
            <p className="admin-form-message error">{verify.error}</p>
          )}
          <button className="admin-button primary" disabled={verifying}>
            {verifying ? "Verifying…" : "Verify and continue"}
          </button>
        </form>
      )}
    </div>
  );
}

export function Drawer({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="admin-button primary" onClick={() => setOpen(true)}>
        <Plus size={16} />
        {label}
      </button>
      {open && (
        <div className="admin-drawer-layer">
          <button
            className="admin-drawer-backdrop"
            aria-label="Close form"
            onClick={() => setOpen(false)}
          />
          <section
            className="admin-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <header>
              <div>
                <small>Campo MMA operations</small>
                <h2>{title}</h2>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close">
                <X />
              </button>
            </header>
            <div className="admin-drawer-body">{children}</div>
          </section>
        </div>
      )}
    </>
  );
}

export const Field = ({
  label,
  name,
  type = "text",
  required,
  children,
  defaultValue,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  children?: React.ReactNode;
  defaultValue?: string;
  placeholder?: string;
}) => (
  <label className="admin-field">
    <span>
      {label}
      {required && " *"}
    </span>
    {children || (
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
      />
    )}
  </label>
);
export const SelectField = ({
  label,
  name,
  options,
  defaultValue,
  required,
}: {
  label: string;
  name: string;
  options: Array<[string, string]>;
  defaultValue?: string;
  required?: boolean;
}) => (
  <Field label={label} name={name} required={required}>
    <div className="admin-select">
      <select name={name} defaultValue={defaultValue} required={required}>
        {options.map(([value, text]) => (
          <option value={value} key={value}>
            {text}
          </option>
        ))}
      </select>
      <ChevronDown size={15} />
    </div>
  </Field>
);
export const TextAreaField = ({
  label,
  name,
  required,
  defaultValue,
  placeholder,
}: {
  label: string;
  name: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
}) => (
  <Field label={label} name={name} required={required}>
    <textarea
      name={name}
      required={required}
      defaultValue={defaultValue}
      placeholder={placeholder}
    />
  </Field>
);
export const CheckField = ({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
}) => (
  <label className="admin-check">
    <input name={name} type="checkbox" defaultChecked={defaultChecked} />
    <span>{label}</span>
  </label>
);

export function LeadCreateForm({coaches}: {
  coaches: Array<{ id: string; display_name: string }>;
}) {
  return (
    <ActionForm action={createLead} submit="Create lead">
      <div className="admin-form-grid">
        <Field label="First name" name="firstName" required />
        <Field label="Last name" name="lastName" />
        <Field label="Email" name="email" type="email" required />
        <Field label="Phone" name="phone" type="tel" />
        <SelectField
          label="Program interest"
          name="programInterest"
          options={[
            ["MMA", "MMA"],
            ["Brazilian Jiu-Jitsu", "Brazilian Jiu-Jitsu"],
            ["Muay Thai", "Muay Thai"],
            ["Kickboxing", "Kickboxing"],
            ["Conditioning", "Conditioning"],
            ["Private Training", "Private Training"],
            ["Not Sure", "Not sure yet"],
          ]}
        />
        <SelectField
          label="Experience"
          name="experienceLevel"
          options={[
            ["Never trained", "Never trained"],
            ["Beginner", "Beginner"],
            ["Intermediate", "Intermediate"],
            ["Advanced", "Advanced"],
            ["Competitor", "Competitor"],
          ]}
        />
        <SelectField
          label="Preferred contact"
          name="preferredContactMethod"
          options={[
            ["Email", "Email"],
            ["Phone", "Phone"],
            ["Text", "Text"],
          ]}
        />
        <Field label="Lead source" name="source" defaultValue="Staff entry" />
        <SelectField
          label="Assigned coach"
          name="assignedCoachId"
          options={[
            ["", "Unassigned"],
            ...coaches.map((c) => [c.id, c.display_name] as [string, string]),
          ]}
        />
        <Field
          label="Next follow-up"
          name="nextFollowUp"
          type="datetime-local"
        />
        <CheckField
          label="Consent to contact was received"
          name="contactConsent"
        />
      </div>
    </ActionForm>
  );
}
export function LeadNoteForm({ leadId }: { leadId: string }) {
  return (
    <ActionForm action={addLeadNote} submit="Add note">
      <input type="hidden" name="leadId" value={leadId} />
      <TextAreaField
        label="New staff note"
        name="body"
        required
        placeholder="Record the conversation, next step, or context…"
      />
    </ActionForm>
  );
}
export function ClassCreateForm({coaches,modalities}: {modalities?:string[];coaches:Array<{id:string;display_name:string}>;
}) {
  return (
    <ActionForm action={createClass} submit="Save class series">
      <div className="admin-form-grid">
        <Field label="Class or event name" name="title" required /><SelectField label="Entry type" name="entryKind" options={[["class","Class"],["event","Event"]]}/>
        <SelectField
          label="Discipline"
          name="discipline"
          required
          options={(modalities || [
            "MMA",
            "Brazilian Jiu-Jitsu",
            "Muay Thai",
            "Kickboxing",
            "Conditioning",
            "Private Training",
            "Special Events",
          ]).map((v) => [v, v])}
        />
        <SelectField
          label="Coach"
          name="coachId"
          options={[
            ["", "Unassigned"],
            ...coaches.map((c) => [c.id, c.display_name] as [string, string]),
          ]}
        />
        <Field label="First date" name="startsOn" type="date" required />
        <Field label="Start time" name="startTime" type="time" required />
        <Field label="End time" name="endTime" type="time" required />
        <SelectField
          label="Repeats"
          name="recurrence"
          options={[
            ["none", "Does not repeat"],
            ["daily", "Daily"],
            ["weekly", "Weekly"],
            ["selected_weekdays", "Selected weekdays"],
            ["monthly", "Monthly"],
          ]}
        />
        <Field label="Repeat until" name="recurrenceUntil" type="date" />
        <fieldset className="admin-weekdays">
          <legend>Selected weekdays</legend>
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
            (day, index) => (
              <label key={day}>
                <input type="checkbox" name="weekdays" value={index} />
                <span>{day}</span>
              </label>
            ),
          )}
        </fieldset>
        <Field label="Capacity" name="capacity" type="number" />
        <Field label="Location" name="location" />
        <Field
          label="Booking eligibility"
          name="bookingEligibility"
          defaultValue="Members and approved trials"
        />
        <TextAreaField label="Description" name="description" />
        <SelectField label="Publish to" name="channel" options={[["draft","Draft / staff only"],["website","Website"],["app","App"],["both","Both"]]}/>
        <CheckField label="Eligible for trial bookings" name="trialEligible" />
      </div>
    </ActionForm>
  );
}
export function MemberCreateForm() {
  return (
    <ActionForm action={createMember} submit="Create member">
      <div className="admin-form-grid">
        <Field label="First name" name="firstName" required />
        <Field label="Last name" name="lastName" required />
        <Field label="Email" name="email" type="email" required />
        <Field label="Phone" name="phone" type="tel" />
        <SelectField
          label="Status"
          name="status"
          options={[
            ["active", "Active"],
            ["paused", "Paused"],
            ["expired", "Expired"],
            ["cancelled", "Cancelled"],
          ]}
        />
        <Field label="Joined" name="joinedAt" type="date" />
        <Field label="Emergency contact" name="emergencyContact" />
        <TextAreaField label="Internal notes" name="notes" />
      </div>
    </ActionForm>
  );
}
export function PartnerCreateForm() {
  return (
    <ActionForm action={createPartner} submit="Save partner">
      <Field label="Name" name="name" required />
      <SelectField
        label="Type"
        name="partnerType"
        options={[
          ["Sponsor", "Sponsor"],
          ["Affiliate Partner", "Affiliate partner"],
        ]}
      />
      <Field label="Website URL" name="websiteUrl" type="url" />
      <Field label="Logo URL" name="logoUrl" />
      <TextAreaField label="Description" name="description" />
      <CheckField label="Show publicly" name="isPublic" defaultChecked />
    </ActionForm>
  );
}
export function AffiliationCreateForm() {
  return (
    <ActionForm action={createAffiliation} submit="Save affiliation">
      <Field label="Name" name="name" required />
      <Field
        label="Type"
        name="affiliationType"
        defaultValue="Professional Affiliation"
      />
      <Field label="Website URL" name="websiteUrl" type="url" />
      <Field label="Logo URL" name="logoUrl" />
      <Field label="Verified on" name="verifiedOn" type="date" />
      <TextAreaField label="Description" name="description" />
      <CheckField label="Show publicly" name="isPublic" defaultChecked />
    </ActionForm>
  );
}
export function CoachEditForm({ coach }: { coach: Record<string, unknown> }) {
  return (
    <ActionForm action={updateCoach} submit="Update profile">
      <input type="hidden" name="id" value={String(coach.id)} />
      <Field
        label="Display name"
        name="displayName"
        required
        defaultValue={String(coach.display_name || "")}
      />
      <Field
        label="Title"
        name="title"
        defaultValue={String(coach.title || "")}
      />
      <Field
        label="Disciplines (comma-separated)"
        name="disciplines"
        defaultValue={
          Array.isArray(coach.disciplines) ? coach.disciplines.join(", ") : ""
        }
      />
      <TextAreaField
        label="Credentials (one per line)"
        name="credentials"
        defaultValue={
          Array.isArray(coach.credentials) ? coach.credentials.join("\n") : ""
        }
      />
      <TextAreaField
        label="Biography"
        name="bio"
        defaultValue={String(coach.bio || "")}
      />
      <ProfilePhotoPicker label="Upload a new profile photo" />
      <Field
        label="Photo URL (optional)"
        name="photoUrl"
        defaultValue={String(coach.photo_url || "")}
      />
      <Field
        label="Instagram URL"
        name="instagramUrl"
        defaultValue={String(coach.instagram_url || "")}
      />
      <CheckField
        label="Show publicly"
        name="isPublic"
        defaultChecked={Boolean(coach.is_public)}
      />
    </ActionForm>
  );
}
export function StaffCreateForm({
  coaches,
}: {
  coaches: Array<{ id: string; display_name: string }>;
}) {
  return (
    <ActionForm action={createStaffProfile} submit="Grant staff access">
      <Field label="Supabase Auth user ID" name="userId" required />
      <Field label="Display name" name="displayName" required />
      <SelectField
        label="Role"
        name="role"
        options={[
          ["admin", "Admin"],
          ["coach", "Coach"],
          ["super_admin", "Super Admin"],
        ]}
      />
      <SelectField
        label="Linked coach profile"
        name="coachProfileId"
        options={[
          ["", "None"],
          ...coaches.map((c) => [c.id, c.display_name] as [string, string]),
        ]}
      />
      <p className="admin-form-help">
        Create the person in Supabase Authentication first, then paste their
        user ID here. MFA is required automatically.
      </p>
    </ActionForm>
  );
}
export function TrialBookingForm({
  leadId,
  occurrences,
}: {
  leadId: string;
  occurrences: Array<{ id: string; label: string }>;
}) {
  return (
    <ActionForm action={scheduleTrial} submit="Schedule trial">
      <input type="hidden" name="leadId" value={leadId} />
      <SelectField
        label="Trial-eligible class"
        name="occurrenceId"
        required
        options={[
          ["", "Choose a class"],
          ...occurrences.map(
            (item) => [item.id, item.label] as [string, string],
          ),
        ]}
      />
    </ActionForm>
  );
}
export function AttendanceForm({
  occurrences,
  members,
}: {
  occurrences: Array<{ id: string; label: string }>;
  members: Array<{ id: string; label: string }>;
}) {
  return (
    <ActionForm action={recordAttendance} submit="Record attendance">
      <SelectField
        label="Class occurrence"
        name="occurrenceId"
        required
        options={[
          ["", "Choose a class"],
          ...occurrences.map(
            (item) => [item.id, item.label] as [string, string],
          ),
        ]}
      />
      <SelectField
        label="Member"
        name="memberId"
        required
        options={[
          ["", "Choose a member"],
          ...members.map((item) => [item.id, item.label] as [string, string]),
        ]}
      />
      <SelectField
        label="Status"
        name="status"
        options={[
          ["present", "Present"],
          ["late", "Late"],
          ["excused", "Excused"],
          ["absent", "Absent"],
        ]}
      />
    </ActionForm>
  );
}
