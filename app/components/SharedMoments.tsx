import Image from "next/image";
import Link from "next/link";

const moments = [
  {
    image: "/images/book-covers/where-the-miles-book-set.webp",
    alt: "Where the Miles Melt Away book set with bookmark and note",
    label: "A complete reading keepsake",
  },
  {
    image: "/images/book-covers/whats-inside-journey.webp",
    alt: "The themes inside Where the Miles Melt Away",
    label: "A journey of love and discovery",
  },
  {
    image: "/images/book-covers/where-the-miles-melt-away-display.webp",
    alt: "Where the Miles Melt Away displayed against mountain scenery",
    label: "A story for the open road",
  },
  {
    image: "/images/book-covers/where-the-miles-melt-away-mockup.webp",
    alt: "Where the Miles Melt Away paperback mockup",
    label: "Bring the story home",
  },
  {
    image: "/images/book-covers/journey-between-pages-and-mountains.webp",
    alt: "A reader holding Where the Miles Melt Away outdoors",
    label: "Between pages and mountains",
  },
];

function MomentCards({ hidden = false }: { hidden?: boolean }) {
  return moments.map((moment) => (
    <article className="shared-moments-card" key={`${hidden ? "copy-" : ""}${moment.image}`}>
      <div className="shared-moments-image">
        <Image src={moment.image} alt={hidden ? "" : moment.alt} fill sizes="(max-width: 700px) 72vw, 290px" unoptimized />
      </div>
      <p>{moment.label}</p>
    </article>
  ));
}

export default function SharedMoments() {
  return (
    <section className="shared-moments" aria-labelledby="shared-moments-title">
      <div className="shared-moments-heading">
        <p className="product-kicker"><span /> The reader collective</p>
        <h2 id="shared-moments-title">Shared Moments</h2>
        <p>Stories, journeys and the moments that stay with us.</p>
      </div>
      <div className="shared-moments-viewport">
        <div className="shared-moments-track">
          <div className="shared-moments-group"><MomentCards /></div>
          <div className="shared-moments-group" aria-hidden="true"><MomentCards hidden /></div>
        </div>
      </div>
      <Link href="https://www.instagram.com/pushparajmurugavel/" className="shared-moments-link" target="_blank" rel="noreferrer">
        Follow the journey on Instagram <span aria-hidden="true">↗</span>
      </Link>
    </section>
  );
}
