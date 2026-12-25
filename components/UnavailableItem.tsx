import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export function UnavailableItem({ href }: { href: string }) {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <section className="section keo-not-found">
          <span className="eyebrow">KEO HAIRVEN</span>
          <h1>Let’s try <em>again.</em></h1>
          <p>We couldn’t load this style just now. Try again in a minute or contact us for details.</p>
          <div>
            <a href={href} className="button button-primary">Try again ↗</a>
            <Link href="/contact" className="text-link">Contact KEO</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
