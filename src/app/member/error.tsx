"use client";
export default function MemberError({ reset }: { reset: () => void }) {
  return <section className="wrap page-content"><h1>Your training space needs attention.</h1><p>Ask academy staff to link your login to an active CRM member and activate the fighter card database. Your records have not been changed.</p><button className="button" onClick={reset}>Try again</button></section>;
}
