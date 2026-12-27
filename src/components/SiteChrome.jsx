import { Link } from 'react-router-dom'
import '../styles/gsm-site.css'

export default function SiteChrome({ children }) {
  return (
    <div className="gsm-site">
      <header className="nav" id="nav">
        <Link className="nav-logo" to="/" aria-label="GSM home">
          <img className="on-light" src="/images/gsm-mark-dark.svg" alt="GSM" width="60" height="60" />
          <img className="on-dark" src="/images/gsm-mark-light.svg" alt="" width="60" height="60" />
        </Link>
        <nav className="nav-links" aria-label="Main">
          <a href="/#services">Services</a>
          <a href="/#work">Work</a>
          <a href="/#process">Process</a>
          <a href="/#why-gsm">Why GSM</a>
          <a href="/#consulting">Consulting</a>
          <Link to="/blog">Blog</Link>
          <a href="/#contact">Contact</a>
        </nav>
        <a
          className="btn btn-main nav-cta"
          href="https://calendly.com/gsm08898/30min"
          target="_blank"
          rel="noopener"
        >
          <span className="long">Book a free growth call</span>
          <span className="short">Book a call</span>
        </a>
      </header>
      <main id="main" className="site-page">
        {children}
      </main>
      <footer className="foot" data-nav="dark">
        <div className="wrap foot-grid">
          <div>
            <img src="/images/gsm-logo-light.svg" alt="GSM: Growth, Strategy, Management" width="190" height="201" />
            <p>
              Helping businesses grow with 360° digital marketing, search visibility, creative systems,
              and lead generation across Tanzania, East Africa, India, and Qatar.
            </p>
          </div>
          <div>
            <h2>Quick links</h2>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/blog">Blog</Link></li>
              <li><a href="/#contact">Contact</a></li>
            </ul>
          </div>
        </div>
        <div className="wrap foot-end">
          <p>© {new Date().getFullYear()} Growth Strategy Management. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
