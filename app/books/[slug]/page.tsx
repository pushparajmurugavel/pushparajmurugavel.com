import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookImageGallery from "../../components/BookImageGallery";
import BuyNowButton from "../../components/BuyNowButton";
import StickyBookBuyBar from "../../components/StickyBookBuyBar";
import SharedMoments from "../../components/SharedMoments";
import StoryPreviewButton from "../../components/StoryPreviewButton";
import { getCatalog } from "../../../lib/catalog";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

async function findBook(slug: string) {
  const books = await getCatalog();
  return books.find((book) => book.slug === slug && book.status === "available") ?? null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const book = await findBook(slug);
  if (!book) return { title: "Book not found" };
  return {
    title: book.title,
    description: book.description,
    alternates: { canonical: `/books/${book.slug}` },
    openGraph: {
      title: `${book.title} | Pushparaj Murugavel`,
      description: book.description,
      images: book.cover_image_url ? [book.cover_image_url] : undefined,
    },
  };
}

export default async function BookDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const book = await findBook(slug);
  if (!book || book.price == null) notFound();

  const isMilesBook = book.slug === "where-the-miles-melt-away";
  const front = book.cover_image_url;
  const images = [
    ...(isMilesBook ? [
      { src: "/images/book-covers/where-the-miles-book-set.webp", alt: `${book.title} book set with bookmark and note` },
      { src: "/images/book-covers/whats-inside-journey.webp", alt: `Themes inside ${book.title}` },
      { src: "/images/book-covers/where-the-miles-melt-away-display.webp", alt: `${book.title} displayed against a mountain sunset` },
      { src: "/images/book-covers/where-the-miles-melt-away-mockup.webp", alt: `${book.title} paperback mockup` },
      { src: "/images/book-covers/journey-between-pages-and-mountains.webp", alt: `A reader holding ${book.title} outdoors` },
    ] : []),
    ...(!isMilesBook && front ? [{ src: front, alt: `Front cover of ${book.title}` }] : []),
  ];

  return (
    <main className="product-page bookmax-page">
      <div className="product-breadcrumbs">
        <Link href="/">Home</Link><span>/</span><Link href="/books">Books</Link><span>/</span><span>{book.title}</span>
      </div>

      <section className="product-detail-layout">
        <BookImageGallery images={images} title={book.title} />

        <div className="product-buy-panel" id="product-buy-panel">
          <p className="product-kicker"><span /> Official spotlight</p>
          <h1>{book.title}</h1>
          <p className="product-subtitle">A journey of love, distance and destiny.</p>
          <div className="product-divider" />
          <div className="product-price-row">
            <strong>₹{book.price.toLocaleString("en-IN")}</strong>
            <span>Paperback</span>
          </div>
          <p className="product-description">{book.description}</p>
          <ul className="product-highlights">
            <li><span aria-hidden="true">✦</span> Love, life and friendship</li>
            <li><span aria-hidden="true">✦</span> Distance, memories and the roads between us</li>
            <li><span aria-hidden="true">✦</span> A story of connection and self-discovery</li>
          </ul>
          <div className="product-actions">
            <BuyNowButton id={book.id} title={book.title} price={book.price} image={front || undefined} label="Buy Now" />
          </div>
          <p className="product-shipping-note">Enter your delivery details at checkout. Shipping information is confirmed before payment.</p>
          {isMilesBook && <div className="product-preview"><StoryPreviewButton /></div>}
        </div>
      </section>

      {isMilesBook && (
        <section className="product-story-section">
          <div className="product-story-copy">
            <p className="product-kicker"><span /> About the story</p>
            <h2>Some distances are measured in miles. Others stay with us.</h2>
            <p>Sai is an English teacher and traveller who loves exploring new places. A wrong train, a rainy evening and an unexpected encounter bring Aadhirai into his life.</p>
            <p>What begins as an ordinary meeting becomes a journey of friendship, love and self-discovery. Through beautiful places and shared experiences, Sai and Aadhirai discover what it means to have someone by their side.</p>
            <Link href="/about" className="product-text-link">Meet the author <span aria-hidden="true">→</span></Link>
          </div>
          <div className="product-story-themes">
            <span>Travel</span><span>Friendship</span><span>Love</span><span>Self-discovery</span>
          </div>
        </section>
      )}

      {isMilesBook && <SharedMoments />}

      <section className="product-bottom-cta">
        <p className="product-kicker"><span /> Pushparaj Murugavel</p>
        <h2>Bring this story home.</h2>
        <BuyNowButton id={book.id} title={book.title} price={book.price} image={front || undefined} label="Buy Now" />
      </section>

      <StickyBookBuyBar id={book.id} title={book.title} price={book.price} image={front || undefined} />
    </main>
  );
}
