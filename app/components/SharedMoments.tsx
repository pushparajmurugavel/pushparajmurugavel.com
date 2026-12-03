import Image from "next/image";
import Link from "next/link";

const moments = [
  {
    image: "/images/book-covers/where-the-miles-melt-away-front.png",
    alt: "Where the Miles Melt Away front cover",
    label: "A story to carry with you",
  },
  {
    image: "/images/hero-travel.jpg",
    alt: "A winding road through the hills",
    label: "Every road leaves a story",
  },
  {
    image: "/images/book-covers/where-the-miles-melt-away-back.png",
    alt: "Where the Miles Melt Away back cover",
    label: "A journey of love and friendship",
  },
  {
    image: "/images/pushparaj-author.jpg",
    alt: "Author Pushparaj Murugavel",
    label: "Words inspired by the journey",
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
