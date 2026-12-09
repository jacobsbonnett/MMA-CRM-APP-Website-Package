import { PageIntro } from "@/components/ui";
import { LoginForm } from "@/components/login-form";
import { authConfigured } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Member Login",
  robots: { index: false, follow: false },
};
export default function Login() {
  return (
    <>
      <PageIntro eyebrow="Campo member portal" title="Back to the work.">
        <p>
          Your academy schedule, announcements, and training progress—in one
          place.
        </p>
      </PageIntro>
      <div className="wrap">
        <div className="login-panel content-panel">
          <h2>Member sign in.</h2>
          <LoginForm available={authConfigured()} />
        </div>
      </div>
    </>
  );
}
