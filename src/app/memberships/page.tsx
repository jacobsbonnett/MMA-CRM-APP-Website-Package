import { Button, PageIntro } from "@/components/ui";
import { additionalPrices, membershipPrices } from "@/data/memberships";
import { metadata as meta } from "@/lib/seo";

export const metadata = meta(
  "Memberships & Pricing",
  "View transparent Campo MMA membership pricing, Punch Card and drop-in rates, and free first-trial information.",
  "/memberships",
);

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
    maximumFractionDigits: Number.isInteger(price) ? 0 : 2,
  }).format(price);
}

export default function Memberships() {
  return (
    <>
      <PageIntro eyebrow="Clear from the start" title="Transparent pricing.">
        <p>
          Know the cost before you step on the mats. Your first trial class and
          enrollment are free.
        </p>
      </PageIntro>

      <div className="wrap page-content pricing-page">
        <div className="pricing-assurance" aria-label="Pricing highlights">
          <span>No enrollment fee</span>
          <span>First trial class free</span>
          <span>Prices shown in USD</span>
        </div>

        <section className="founding-offer" aria-labelledby="founding-20-title">
          <div className="founding-offer-copy">
            <span className="pricing-badge">Only 20 spots available</span>
            <p className="eyebrow">The Founding 20</p>
            <h2 id="founding-20-title">
              20 members. Exclusive benefits. One opportunity.
            </h2>
            <p>
              Become one of Campo MMA’s first 20 founding members and help build
              the legacy from day one.
            </p>
            <ul>
              <li>
                <strong>20% off</strong> your monthly membership
              </li>
              <li>Exclusive Founding Member status</li>
              <li>Recognition as one of our original 20 members</li>
              <li>Early access to gym updates and opening announcements</li>
            </ul>
          </div>

          <aside
            className="founding-offer-terms"
            aria-label="Founding 20 terms"
          >
            <strong>20% OFF</strong>
            <span>Monthly membership</span>
            <div className="founding-rate-examples">
              <div>
                <span>Adult unlimited</span>
                <strong>$119 / month</strong>
              </div>
              <div>
                <span>Children / Youth</span>
                <strong>$79.20 / month</strong>
              </div>
            </div>
            <p>
              Your Founding 20 benefit is lifetime while your membership remains
              continuous. If the membership lapses, the founding rate ends.
            </p>
            <p className="founding-eligibility">
              Available for adult and children’s memberships.
            </p>
            <Button href="/start">Become a founding member</Button>
          </aside>

          <p className="founding-signoff">
            Build the legacy. <strong>Achieve Total Dominion.</strong>
          </p>
        </section>

        <section className="pricing-section" aria-labelledby="monthly-pricing">
          <header className="pricing-section-heading">
            <div>
              <p className="eyebrow">Monthly memberships</p>
              <h2 id="monthly-pricing">Choose how you train.</h2>
            </div>
            <p>
              Compare every current monthly option in one place. No price
              requests and no hidden enrollment fee.
            </p>
          </header>

          <div
            className="pricing-table"
            role="table"
            aria-label="Monthly membership pricing"
          >
            <div className="pricing-table-head" role="row">
              <span role="columnheader">Membership</span>
              <span role="columnheader">Monthly price</span>
            </div>
            {membershipPrices.map((option) => (
              <div
                className={`pricing-row ${option.featured ? "featured" : ""}`}
                role="row"
                key={option.id}
              >
                <div role="cell">
                  {option.featured && (
                    <span className="pricing-badge">Founding rate</span>
                  )}
                  <strong>{option.name}</strong>
                  {option.note && <small>{option.note}</small>}
                </div>
                <div className="pricing-amount" role="cell">
                  <strong>{formatPrice(option.price)}</strong>
                  <small>/ month</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          className="pricing-section"
          aria-labelledby="additional-pricing"
        >
          <header className="pricing-section-heading compact">
            <div>
              <p className="eyebrow">Flexible options</p>
              <h2 id="additional-pricing">Additional pricing.</h2>
            </div>
            <p>
              Train without a monthly membership or start with a free class.
            </p>
          </header>

          <div className="additional-price-grid">
            {additionalPrices.map((option) => (
              <article
                className={option.price === 0 ? "free" : ""}
                key={option.id}
              >
                <div>
                  <h3>{option.name}</h3>
                  {option.note && <p>{option.note}</p>}
                </div>
                <strong>
                  {option.price === 0 ? "FREE" : formatPrice(option.price)}
                </strong>
              </article>
            ))}
          </div>
        </section>

        <section className="training-banner pricing-cta">
          <h2>Find your starting point.</h2>
          <div>
            <p>
              Tell us what you want from training. We’ll help you choose the
              membership or flexible option that fits.
            </p>
            <Button href="/start">Start with a free class</Button>
          </div>
        </section>
      </div>
    </>
  );
}
