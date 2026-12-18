import Image from "next/image";
import Link from "next/link";
import ScrollReveal from "./components/ScrollReveal";
import StoryPreviewButton from "./components/StoryPreviewButton";
import { getCatalog } from "../lib/catalog";

export const dynamic = "force-dynamic";

export default async function Home() {
  const books = await getCatalog();
  const featuredBook = books.find((book) => book.featured && book.status === "available" && book.price != null) ?? {
    id: "the-miles-between-us",
    title: "Where the Miles Melt Away",
    price: 399,
    cover_image_url: "/images/book-covers/where-the-miles-melt-away-front.png",
  };
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Pushparaj Murugavel",
    alternateName: "Pushparaj Murugavel Official Website",
    url: "https://www.pushparajmurugavel.com/",
  };
  return (
    <main className="bookmax-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema).replace(/</g, "\\u003c") }}
      />
      <section
        id="home"
        className="bookmax-hero literature-hero"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 62% 47%, rgba(29, 73, 101, .42) 0%, rgba(14, 34, 49, .18) 31%, transparent 57%), radial-gradient(ellipse at 94% 88%, rgba(166, 124, 57, .13), transparent 29%), linear-gradient(112deg, #080b0e 0%, #0b1117 54%, #080b0e 100%)",
        }}
      >
        <div className="hero-grain" aria-hidden="true" />
        <div className="literature-hero-orbit" aria-hidden="true" />
        <div className="literature-hero-edition" aria-hidden="true">
          <span>01</span>
          <span>THE FEATURED NOVEL</span>
        </div>
        <ScrollReveal className="hero-copy">
          <p className="eyebrow">The world of Pushparaj Murugavel</p>
          <h1>
            Some journeys
            <br />
            <span>stay with you.</span>
          </h1>
          <p className="hero-description">
            Stories of love, friendship and the roads that lead us back to ourselves.
          </p>
          <div className="hero-actions">
            <a href="#books" className="theme-button theme-button-dark">
              Explore My Books <span aria-hidden="true">→</span>
            </a>
            <a href="/books" className="theme-button theme-button-outline">
              Browse all books
            </a>
          </div>
        </ScrollReveal>
        <div className="hero-book-art" aria-hidden="true">
          <Image
            src={featuredBook.cover_image_url || "/images/book-covers/where-the-miles-melt-away-front.png"}
            alt="Where the Miles Melt Away book cover"
            fill
            priority
            sizes="(max-width: 767px) 62vw, 22vw"
            className="hero-book-cover-image"
            unoptimized
          />
        </div>
        <aside className="literature-feature-card">
          <p className="eyebrow">A story to carry with you</p>
          <h2>{featuredBook.title}</h2>
          <p>A journey of love, distance and destiny.</p>
          <div className="literature-feature-tags" aria-label="Book themes">
            <span>Love</span><span>Travel</span><span>Friendship</span>
          </div>
          <Link href={`/books/${"slug" in featuredBook ? featuredBook.slug : "where-the-miles-melt-away"}`}>
            Discover the book <span aria-hidden="true">↗</span>
          </Link>
        </aside>
        <nav className="literature-hero-discover" aria-label="Explore the website">
          <span>Explore my world</span>
          <Link href="/books">Books</Link>
          <Link href="/travel">Travel stories</Link>
          <Link href="/about">About the author</Link>
        </nav>
        <div className="literature-hero-footer" aria-hidden="true">
          <span>Stories worth carrying</span>
          <i />
          <span>Books · Writing · Journeys</span>
        </div>
        <span className="hero-side-note" aria-hidden="true">Featured Book</span>
        <a className="hero-scroll-cue" href="#about" aria-label="Scroll to About the Author">
          <span />
        </a>
      </section>

      <section id="about" className="author-section theme-section theme-section-light">
        <div className="theme-container author-layout">
          <ScrollReveal className="author-visual">
            <div className="author-photo-stack">
              <div className="author-photo-layer author-photo-layer-back" aria-hidden="true" />
              <div className="author-photo-layer author-photo-layer-mid" aria-hidden="true" />
              <Image
                src="/images/pushparaj-author.jpg"
                alt="Pushparaj Murugavel"
                width={1023}
                height={1538}
                className="author-photo"
                priority
              />
              <span className="author-photo-label">The Author</span>
            </div>
          </ScrollReveal>

          <ScrollReveal className="author-copy" delay={120}>
            <p className="eyebrow eyebrow-blue">About The Author</p>
            <h2>
              Words.
              <br />
              Roads.
              <br />
              <span>Real Life.</span>
            </h2>
            <div className="theme-rule" />
            <p className="body-copy">
              I am Pushparaj Murugavel — a writer, traveller, and storyteller.
              My stories are born from real conversations, quiet moments,
              meaningful places, relationships, memories, and the beautiful
              chaos of everyday life.
            </p>
            <p className="body-copy">
              When I am not writing, I am often on the road, collecting
              experiences, photographs, and stories that eventually find
              their way onto a page.
            </p>
            <p className="author-signature">Pushparaj Murugavel</p>
            <a href="#contact" className="theme-button theme-button-black">
              Know More About Me <span aria-hidden="true">→</span>
            </a>
          </ScrollReveal>
        </div>
      </section>

      <section id="books" className="books-section theme-section theme-section-paper">
        <div className="theme-container">
          <ScrollReveal className="section-heading books-heading">
            <div>
              <p className="eyebrow eyebrow-blue">My Books</p>
              <h2>Stories worth carrying with you.</h2>
            </div>
            <a href="#books" className="text-link">
              View All Books <span aria-hidden="true">→</span>
            </a>
          </ScrollReveal>

          <div className="books-grid">
            {books.slice(0, 3).map((book, index) => <ScrollReveal key={book.id} className={`book-card${book.featured ? " book-card-featured" : ""}`} delay={index * 90}>
              <article>
                {book.cover_image_url ? <div className="book-cover" style={{ backgroundImage: `url("${book.cover_image_url}")`, backgroundSize: "cover", backgroundPosition: "center" }} /> : <div className={`book-cover ${book.status === "available" ? "book-cover-main" : "book-cover-coming"}`}><div className="book-cover-frame"><p className="book-cover-kicker">{book.category}</p><h3>{book.title}</h3><p className="book-cover-author">Pushparaj Murugavel</p></div></div>}
                <div className="book-card-details"><h3>{book.status === "available" ? <Link href={`/books/${book.slug}`}>{book.title}</Link> : book.title}</h3><p>{book.description}</p><div className="book-card-bottom">{book.status === "available" && book.price != null ? <><span className="book-price">&#8377;{book.price.toLocaleString("en-IN")}</span><Link className="book-card-buy-link" href={`/books/${book.slug}`}>Buy Now <span aria-hidden="true">→</span></Link></> : <span className="coming-label">Coming Soon</span>}</div></div>
              </article>
            </ScrollReveal>)}
          </div>
        </div>
      </section>
      <section className="featured-book-section theme-section theme-section-dark">
        <div className="theme-container featured-book-layout">
          <ScrollReveal className="featured-book-copy">
            <p className="eyebrow">Featured Book</p>
            <h2>{featuredBook.title}</h2>
            <p className="featured-book-subtitle">A journey of love, distance and destiny.</p>
            <div className="theme-rule" />
            <p className="body-copy body-copy-muted">
              Some distances are measured in miles. Others are measured in
              memories, silence, waiting, and the moments we never forget.
            </p>
            <p className="body-copy body-copy-muted">
              Where the Miles Melt Away is a story about relationships, roads,
              choices, emotions, and the people who remain with us even when
              life takes us far apart.
            </p>
            <div className="hero-actions">
              <Link className="theme-button theme-button-blue" href={`/books/${"slug" in featuredBook ? featuredBook.slug : "where-the-miles-melt-away"}`}>
                Buy Paperback <span aria-hidden="true">→</span>
              </Link>
              <StoryPreviewButton />
            </div>
          </ScrollReveal>
          <ScrollReveal className="featured-book-art" delay={120}>
            <div className="featured-book-shadow featured-book-shadow-one" aria-hidden="true" />
            <div className="featured-book-shadow featured-book-shadow-two" aria-hidden="true" />
            <div className="featured-book-cover">
              <Image
                src={featuredBook.cover_image_url || "/images/book-covers/where-the-miles-melt-away-front.png"}
                alt="Where the Miles Melt Away book cover"
                fill
                sizes="(max-width: 767px) 72vw, 310px"
                className="featured-book-cover-image"
                unoptimized
              />
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="stories-section theme-section theme-section-paper">
        <div className="theme-container stories-grid">
          <ScrollReveal className="topic-card topic-card-writing" id="writing">
            <div className="topic-card-front">
              <p className="eyebrow">From My Notebook</p>
              <h2>Stories that begin with a thought.</h2>
              <span className="topic-card-arrow" aria-hidden="true">↗</span>
            </div>
            <div className="topic-card-back">
              <p className="eyebrow">From My Notebook</p>
              <h2>Stories that begin with a thought.</h2>
              <p className="body-copy body-copy-muted">
                Ideas, reflections, observations, poems, and stories shaped by
                everyday life.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal className="topic-card topic-card-travel" id="travel" delay={100}>
            <div className="topic-card-front">
              <p className="eyebrow">Travel</p>
              <h2>The road is part of the story.</h2>
              <span className="topic-card-arrow" aria-hidden="true">↗</span>
            </div>
            <div className="topic-card-back">
              <p className="eyebrow">Travel</p>
              <h2>The road is part of the story.</h2>
              <p className="body-copy body-copy-muted">
                I travel not to escape, but to understand life better.
                Every road leaves behind a memory, a photograph, and sometimes
                a story waiting to be written.
              </p>
              <a href="#contact" className="theme-button theme-button-blue">
                Explore My Travel Stories <span aria-hidden="true">→</span>
              </a>
            </div>
          </ScrollReveal>

          <ScrollReveal className="topic-card topic-card-media" id="media" delay={200}>
            <div className="topic-card-front">
              <p className="eyebrow">Media &amp; Events</p>
              <h2>Let&apos;s share a story together.</h2>
              <span className="topic-card-arrow" aria-hidden="true">↗</span>
            </div>
            <div className="topic-card-back">
              <p className="eyebrow">Media &amp; Events</p>
              <h2>Let&apos;s share a story together.</h2>
              <p className="body-copy body-copy-muted">
                For literary events, speaking opportunities, interviews,
                workshops, collaborations, or author appearances, get in touch.
              </p>
              <a href="#contact" className="theme-button theme-button-blue">
                Invite the Author <span aria-hidden="true">→</span>
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section id="contact" className="contact-banner theme-section">
        <div className="contact-banner-overlay" aria-hidden="true" />
        <ScrollReveal className="contact-banner-content">
          <p className="eyebrow">Contact</p>
          <h2>Let&apos;s stay connected.</h2>
          <p className="body-copy body-copy-muted">
            For books, collaborations, media enquiries, speaking events,
            or simply to say hello, I would love to hear from you.
          </p>
          <a
            href="mailto:hello@pushparajmurugavel.com"
            className="theme-button theme-button-outline"
          >
            Get In Touch <span aria-hidden="true">→</span>
          </a>
        </ScrollReveal>
      </section>
    </main>
  );
}
