"use client";
import { ActionForm } from "./admin-forms";
import { manageApp } from "@/app/admin/(panel)/app-management/actions";
import { publicationLabel, type Enrollment } from "@/lib/app-access";
export function EnrollmentForm({
  memberId,
  enrollment,
  modalities,
}: {
  memberId: string;
  enrollment: Enrollment | null;
  modalities: string[];
}) {
  return (
    <ActionForm action={manageApp} submit="Save enrollment">
      <input type="hidden" name="task" value="enrollment" />
      <input type="hidden" name="id" value={memberId} />
      <label className="admin-field">
        Package
        <select name="mode" defaultValue={enrollment?.mode || "single"}>
          <option value="unlimited">Unlimited — ALL modalities</option>
          <option value="single">Single modality</option>
        </select>
      </label>
      <label className="admin-field">
        Modality (single package only)
        <select name="discipline" defaultValue={enrollment?.discipline || ""}>
          <option value="">Choose modality</option>
          {modalities.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          name="active"
          defaultChecked={enrollment?.is_active ?? true}
        />{" "}
        Enrollment active
      </label>
      <p>
        Unlimited includes all active modalities. This does not create a charge,
        award rank, or enroll a member in private lessons automatically.
      </p>
    </ActionForm>
  );
}
export function ModalityForm({
  name,
  active = true,
}: {
  name?: string;
  active?: boolean;
}) {
  return (
    <ActionForm
      action={manageApp}
      submit={name ? "Save modality" : "Add modality"}
    >
      <input type="hidden" name="task" value="modality" />
      <label className="admin-field">
        Modality name
        <input
          name="name"
          required
          minLength={2}
          maxLength={80}
          defaultValue={name}
          readOnly={!!name}
        />
      </label>
      <label>
        <input type="checkbox" name="active" defaultChecked={active} /> Active
      </label>
    </ActionForm>
  );
}
export function PublicationForm({
  id,
  is_public,
  is_app,
  is_active,
  title,
  description,
  location,
}: {
  id: string;
  is_public: boolean;
  is_app?: boolean;
  is_active: boolean;
  title?: string;
  description?: string;
  location?: string;
}) {
  const channel = publicationLabel({ is_public, is_app }).toLowerCase();
  return (
    <ActionForm action={manageApp} submit="Save publishing">
      <input type="hidden" name="task" value="publication" />
      <input type="hidden" name="id" value={id} />
      {title !== undefined && (
        <>
          <label className="admin-field">
            Title
            <input name="title" required maxLength={160} defaultValue={title} />
          </label>
          <label className="admin-field">
            Location
            <input name="location" maxLength={300} defaultValue={location} />
          </label>
          <label className="admin-field">
            Description
            <textarea
              name="description"
              maxLength={3000}
              defaultValue={description}
            />
          </label>
        </>
      )}
      <label className="admin-field">
        Publish to
        <select name="channel" defaultValue={channel}>
          <option value="draft">Draft / staff only</option>
          <option value="website">Website</option>
          <option value="app">App</option>
          <option value="both">Both</option>
        </select>
      </label>
      <label>
        <input type="checkbox" name="active" defaultChecked={is_active} />{" "}
        Active calendar entry
      </label>
    </ActionForm>
  );
}

export function AnnouncementForm({
  row,
}: {
  row?: {
    id: string;
    title: string;
    body: string;
    is_public: boolean;
    is_app: boolean;
    is_active: boolean;
  };
}) {
  return (
    <ActionForm action={manageApp} submit="Save announcement">
      <input type="hidden" name="task" value="announcement" />
      <input type="hidden" name="id" value={row?.id || ""} />
      <label className="admin-field">
        Announcement title
        <input
          name="title"
          required
          maxLength={160}
          defaultValue={row?.title}
        />
      </label>
      <label className="admin-field">
        Message
        <textarea
          name="body"
          required
          maxLength={3000}
          defaultValue={row?.body}
        />
      </label>
      <label className="admin-field">
        Publish to
        <select
          name="channel"
          defaultValue={row ? publicationLabel(row).toLowerCase() : "draft"}
        >
          <option value="draft">Draft / staff only</option>
          <option value="website">Website</option>
          <option value="app">App</option>
          <option value="both">Both</option>
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          name="active"
          defaultChecked={row?.is_active ?? true}
        />{" "}
        Active announcement
      </label>
    </ActionForm>
  );
}
