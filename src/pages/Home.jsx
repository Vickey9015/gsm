import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { useBlogs } from '../context/BlogContext'
import '../styles/gsm-site.css'

const SCRIPTS = ['/js/settings.js', '/js/logo-dots.js', '/js/scene.js', '/js/city.js', '/js/main.js']

function stopDesign() {
  if (window.__gsmMainAbort) window.__gsmMainAbort.abort()
  document.querySelectorAll('script[data-gsm]').forEach((el) => el.remove())
  window.GSM_READY = false
  window.__gsmDesignBooted = false
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.async = false
    script.dataset.gsm = src
    script.onload = () => resolve()
    script.onerror = () => reject(new Error(`Failed to load ${src}`))
    document.body.appendChild(script)
  })
}

export default function Home() {
  const { publishedPosts } = useBlogs()
  const posts = publishedPosts.slice(0, 3)

  useEffect(() => {
    let cancelled = false
    const root = document.documentElement
    root.classList.add('js')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('calm')
    else if (!window.location.hash) root.classList.add('loading')
    const timer = window.setTimeout(() => root.classList.remove('loading'), 9000)

    stopDesign()
    ;(async () => {
      try {
        for (const src of SCRIPTS) {
          if (cancelled) return
          await loadScript(src)
        }
        if (!cancelled) window.__gsmDesignBooted = true
      } catch (err) {
        console.error(err)
        root.classList.remove('js', 'loading', 'calm')
      }
    })()

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      stopDesign()
      root.classList.remove('loading')
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <>
      <Seo
        title="360° Digital Marketing & Growth Consulting"
        description="GSM is a 360° digital marketing and growth consulting agency: Meta and Google Ads, SEO, AEO and GEO, social media, websites, brand creatives, and B2B lead generation."
        canonical="https://www.consultgsm.com/"
      />

<a className="skip" href="#main">Skip to content</a>

<header className="nav" id="nav">
  <a className="nav-logo" href="#home" aria-label="GSM home">
    <img className="on-light" src="/images/gsm-mark-dark.svg" alt="GSM" width="60" height="60" />
    <img className="on-dark" src="/images/gsm-mark-light.svg" alt="" width="60" height="60" />
  </a>
  <nav className="nav-links" id="menu" aria-label="Main">
    <a href="#services">Services</a>
    <a href="#work">Work</a>
    <a href="#process">Process</a>
    <a href="#why-gsm">Why GSM</a>
    <a href="#consulting">Consulting</a>
    <a href="#insights">Insights</a>
    <Link to="/blog">Blog</Link>
    <a href="#contact">Contact</a>
  </nav>
  <a className="btn btn-wa nav-wa" data-link="whatsapp" aria-label="Message GSM on WhatsApp" href="https://wa.me/918604293115?text=Hello%20GSM%20Team%2C%20I%20would%20like%20to%20discuss%20a%20360%C2%B0%20growth%20plan%20for%20my%20business." target="_blank" rel="noopener"><svg className="wa" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg><span className="lbl">WhatsApp</span></a>
  <a className="btn btn-main nav-cta" data-link="booking" href="https://calendly.com/gsm08898/30min" target="_blank" rel="noopener"><span className="long">Book a free growth call</span><span className="short">Book a call</span></a>
  <button className="nav-toggle" type="button" aria-expanded="false" aria-controls="menu"><span className="sr">Menu</span><i></i><i></i></button>
</header>

<div className="loader" aria-hidden="true">
  <img src="/images/gsm-word-dark.svg" alt="" width="104" height="38" />
  <div className="count"><span></span><span></span><span></span></div>
</div>

<main id="main">

{/* 1. Opening: arch of client work, globe, clouds, street, phone */}
<section className="journey" id="home" aria-label="Introduction">
  <div className="stage" id="stage">
    <div className="scene" id="scene"><canvas id="gl" aria-hidden="true"></canvas></div>
    <div className="shade" id="shade" aria-hidden="true"></div>
    <div className="arch" id="arch" aria-hidden="true"></div>
    <div className="pins" id="pins" aria-hidden="true"></div>
    <p className="sr">Where we work: Dar es Salaam in Tanzania, Rwanda, Burundi, and Kenya in Africa; Doha in Qatar; Mumbai, Lucknow, Delhi, and Varanasi in India; and a client in Moscow, Russia.</p>

    <div className="hero" id="hero">
      <h1 className="lines">
        <span className="ln"><span>Turn visibility into</span></span>
        <span className="ln"><span className="grad">predictable revenue</span></span>
        <span className="ln"><span>&amp; real business growth.</span></span>
      </h1>
      <div className="hero-side">
        <p className="tag">360° digital marketing &amp; growth consulting agency</p>
        <p>From high-converting Meta &amp; Google Ads to SEO, AEO, social media management, and custom websites, we build complete digital growth systems for ambitious brands across Dar es Salaam, East Africa, India, and Qatar.</p>
        <div className="row hero-row">
          <a className="btn btn-main" data-link="booking" href="https://calendly.com/gsm08898/30min" target="_blank" rel="noopener">Book a free growth call <span className="arr" aria-hidden="true">→</span></a>
          <a className="btn btn-line" href="#services">Explore our services</a>
          <a className="btn btn-wa " data-link="whatsapp" href="https://wa.me/918604293115?text=Hello%20GSM%20Team%2C%20I%20would%20like%20to%20discuss%20a%20360%C2%B0%20growth%20plan%20for%20my%20business." target="_blank" rel="noopener"><svg className="wa" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>WhatsApp us</a>
        </div>
      </div>
    </div>

    <div className="beat left ink" data-beat>
      <h2>Why most businesses stall</h2>
      <p>Competitors capture buyer attention first because their positioning and search visibility are stronger.</p>
    </div>
    <div className="beat right" data-beat>
      <h2>One unified 360° growth&nbsp;system</h2>
      <p>Ads, search visibility, creative content, and lead capture work together toward one goal.</p>
    </div>
    <div className="beat left" data-beat>
      <h2>Sharp positioning in your market</h2>
      <p>Clear messaging tailored to buyers in Tanzania, Dar es Salaam, and cross-border markets.</p>
    </div>
    <div className="beat right" data-beat>
      <h2>Then real inquiries come&nbsp;in</h2>
      <p>Every campaign is structured around qualified leads, visibility, and commercial growth.</p>
    </div>
    <div className="ticks" id="ticks" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  </div>
</section>

{/* 2. Services: stacking cards */}
<section className="services pad" id="services">
  <div className="wrap">
    <h2 className="big lines" data-lines>
      <span className="ln"><span>Complete 360° marketing</span></span>
      <span className="ln"><span className="grad">&amp; growth solutions.</span></span>
    </h2>
    <p className="lede">Everything your business needs to attract high-intent buyers, build authority, and scale across Tanzania, East Africa, and beyond.</p>

    <div className="stack" id="stack">
      <article className="svc navy">
        <div className="svc-text">
          <p className="tag">01 / Paid acquisition</p>
          <h3>Performance marketing <small>Meta &amp; Google Ads</small></h3>
          <p>Targeted ad campaigns designed to drive qualified leads, inquiries, and measurable ROI.</p>
          <ul className="ticked"><li>Search and social ads in one funnel</li><li>Direct inquiries and WhatsApp leads</li></ul>
        </div>
        <div className="svc-art v-funnel" aria-hidden="true">
          <div className="ad ad-1"><em>Search ad</em><b></b><i></i><i></i></div>
          <div className="ad ad-2"><em>Social ad</em><u></u><i></i></div>
          <svg viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M150 82C240 82 200 150 268 150"/><path d="M150 218C240 218 200 150 268 150"/></svg>
          <div className="lead"><em>WhatsApp lead</em><p id="leadText">Hi, I saw your ad. Can we talk?</p></div>
        </div>
      </article>

      <article className="svc paper">
        <div className="svc-text">
          <p className="tag">02 / Search &amp; AI visibility</p>
          <h3>SEO, AEO &amp; GEO optimization</h3>
          <p>Rank on Google search and get recommended inside AI answer engines so buyers find you first.</p>
          <ul className="ticked"><li>Traditional Google search</li><li>ChatGPT, Gemini, and Google AI ready</li></ul>
        </div>
        <div className="svc-art v-chat">
          <div className="log" id="chatLog" aria-live="polite">
            <p className="msg me">What is the difference between AEO and GEO?</p>
            <p className="msg bot">AEO wins the single, direct answer. GEO gets your brand cited when AI writes a longer comparison. <span>From the GSM blog</span></p>
          </div>
          <div className="asks" id="asks"><button type="button">What does AEO do?</button><button type="button">What does GEO do?</button><button type="button">Do I need both?</button><button type="button">Where do I start?</button></div>
        </div>
      </article>

      <article className="svc flame">
        <div className="svc-text">
          <p className="tag">03 / Brand &amp; content engine</p>
          <h3>Social media management &amp; reels</h3>
          <p>Consistent content calendars, short-form videos, motion graphics, and community growth that build trust.</p>
          <ul className="ticked"><li>Structured short-form storytelling</li><li>Hook, value, then call to action</li></ul>
        </div>
        <div className="svc-art v-reel" aria-hidden="true">
          <div className="phone"><div className="bars"><i></i><i></i><i></i></div><div className="fr f1"><strong>Hook</strong></div><div className="fr f2"><strong>Value</strong></div><div className="fr f3"><strong>Call to action</strong></div></div>
          <div className="cal"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
      </article>

      <article className="svc navy">
        <div className="svc-text">
          <p className="tag">04 / Conversion architecture</p>
          <h3>Website &amp; landing page design</h3>
          <p>Fast, mobile-friendly, conversion-focused websites built to turn visitors into customers.</p>
          <ul className="ticked"><li>Clear positioning on every page</li><li>Content laid out for SEO and AEO</li></ul>
        </div>
        <div className="svc-art v-grid" aria-hidden="true"><div className="tilt" id="tiltgrid"></div></div>
      </article>

      <article className="svc paper">
        <div className="svc-text">
          <p className="tag">05 / Visual identity &amp; ad creative</p>
          <h3>Graphic design &amp; brand creatives</h3>
          <p>Clean, high-impact visuals, ads, and brand assets tailored to your market.</p>
          <ul className="ticked"><li>One idea carried across every format</li><li>Shown here: our own GSM campaign</li></ul>
        </div>
        <div className="svc-art v-studio" id="studio">
          <img className="on" src="/images/studio-campaign.jpg" alt="Three GSM campaign posters on a sunlit wall: Real inquiries, not vanity likes. Be found first. Growth is engineered." width="1400" height="1100" loading="lazy" />
          <img src="/images/studio-stationery.jpg" alt="GSM stationery set: letterhead, envelope, business cards, notebook, pencil, and coffee cup in navy and orange" width="1400" height="1100" loading="lazy" />
          <img src="/images/studio-social.jpg" alt="The same three designs as Instagram posts on three phones" width="1400" height="1100" loading="lazy" />
          <div className="shots" role="group" aria-label="Choose a design set"><button type="button" aria-pressed="true">Campaign</button><button type="button" aria-pressed="false">Stationery</button><button type="button" aria-pressed="false">Social</button></div>
        </div>
      </article>

      <article className="svc deep">
        <div className="svc-text">
          <p className="tag">06 / Outbound sales systems</p>
          <h3>B2B lead generation &amp; outreach</h3>
          <p>Researched business prospects and structured outreach systems to fill your sales pipeline.</p>
          <ul className="ticked"><li>Prospects researched before contact</li><li>Every conversation tracked by stage</li></ul>
        </div>
        <div className="svc-art v-sheet" aria-hidden="true">
          <div className="sheet"><div className="sh"><span>Company</span><span>Contact</span><span>Stage</span></div>
            <div><i style={{width:'72%'}}></i><i style={{width:'58%'}}></i><em className="s4">Qualified</em></div><div><i style={{width:'54%'}}></i><i style={{width:'66%'}}></i><em className="s3">Replied</em></div><div><i style={{width:'80%'}}></i><i style={{width:'48%'}}></i><em className="s3">Replied</em></div><div><i style={{width:'62%'}}></i><i style={{width:'70%'}}></i><em className="s2">Contacted</em></div><div><i style={{width:'70%'}}></i><i style={{width:'52%'}}></i><em className="s2">Contacted</em></div><div><i style={{width:'48%'}}></i><i style={{width:'60%'}}></i><em className="s1">Researched</em></div><div><i style={{width:'66%'}}></i><i style={{width:'44%'}}></i><em className="s1">Researched</em></div></div>
        </div>
      </article>
    </div>
  </div>
</section>

{/* 3. Work: sideways gallery */}
<section className="work" id="work" data-nav="dark">
  <div className="work-pin">
    <div className="wrap work-head">
      <div>
        <h2 className="big lines" data-lines><span className="ln"><span>Selected work.</span></span></h2>
        <p className="lede">Driving measurable leads and ROI for brands across India, Africa, and Qatar.</p>
      </div>
      <p className="work-count" aria-hidden="true"><span id="workNow">01</span> / 06</p>
    </div>
    <div className="gallery">
    <button className="arrow prev" id="prev" type="button" aria-label="Previous project"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M15 5l-7 7 7 7"/></svg></button>
    <button className="arrow next" id="next" type="button" aria-label="Next project"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg></button>
    <div className="track-view" id="trackView" tabIndex="-1">
      <ul className="track" id="track">
        <li className="job">
          <a className="shot" href="https://avconexpo.com/" target="_blank" rel="noopener"><img src="/images/work/avcon-0.jpg" alt="AVCONEXPO website home page" width="1200" height="750" /></a>
          <div className="job-info"><h3>AVCONEXPO</h3><p>Engineering, EPC, and sourcing</p><p className="place">India and Africa</p>
          <p className="job-links"><a href="https://avconexpo.com/" target="_blank" rel="noopener">Website <span aria-hidden="true">↗</span></a></p></div>
        </li>
        <li className="job">
          <a className="shot" href="https://kalawatigreens.in/" target="_blank" rel="noopener"><img src="/images/work/kala-0.jpg" alt="Kalawati Greens website home page" width="1200" height="750" /></a>
          <div className="job-info"><h3>Kalawati Greens</h3><p>Forest resort and event venue</p><p className="place">India</p>
          <p className="job-links"><a href="https://kalawatigreens.in/" target="_blank" rel="noopener">Website <span aria-hidden="true">↗</span></a><a href="https://www.instagram.com/kalawati.greens_" target="_blank" rel="noopener">Instagram <span aria-hidden="true">↗</span></a></p></div>
        </li>
        <li className="job">
          <a className="shot" href="https://invaraarchitects.com/" target="_blank" rel="noopener"><img src="/images/work/invara-0.jpg" alt="Invara Architects website home page" width="1200" height="750" /></a>
          <div className="job-info"><h3>Invara Architects</h3><p>Architecture and interiors</p><p className="place">India</p>
          <p className="job-links"><a href="https://invaraarchitects.com/" target="_blank" rel="noopener">Website <span aria-hidden="true">↗</span></a><a href="https://www.instagram.com/invara_architects/" target="_blank" rel="noopener">Instagram <span aria-hidden="true">↗</span></a></p></div>
        </li>
        <li className="job">
          <a className="shot name-card kk" href="https://www.instagram.com/_kartikkapoor._/" target="_blank" rel="noopener"><span>Kartik<br />Kapoor</span></a>
          <div className="job-info"><h3>Kartik Kapoor</h3><p>Airbnb mentor and creator</p><p className="place">India</p>
          <p className="job-links"><a href="https://www.instagram.com/_kartikkapoor._/" target="_blank" rel="noopener">Instagram <span aria-hidden="true">↗</span></a></p></div>
        </li>
        <li className="job">
          <a className="shot" href="https://www.nhfarabia.com/" target="_blank" rel="noopener"><img src="/images/work/nhf-0.jpg" alt="NHF Arabia website home page" width="1200" height="750" /></a>
          <div className="job-info"><h3>NHF Arabia</h3><p>Pest control and disinfection</p><p className="place">Qatar</p>
          <p className="job-links"><a href="https://www.nhfarabia.com/" target="_blank" rel="noopener">Website <span aria-hidden="true">↗</span></a></p></div>
        </li>
        <li className="job">
          <a className="shot name-card pp" href="https://www.instagram.com/prem.prakash.ladies.corner" target="_blank" rel="noopener"><span>Prem Prakash<br />Ladies Corner</span></a>
          <div className="job-info"><h3>Prem Prakash Ladies Corner</h3><p>Jewellery, bags, and makeup</p><p className="place">India</p>
          <p className="job-links"><a href="https://www.instagram.com/prem.prakash.ladies.corner" target="_blank" rel="noopener">Instagram <span aria-hidden="true">↗</span></a></p></div>
        </li>
        <li className="job more">
          <a className="shot name-card" data-link="booking" href="https://calendly.com/gsm08898/30min" target="_blank" rel="noopener"><img src="/images/gsm-mark-flame.svg" alt="" width="200" height="200" /><span>And more</span></a>
          <div className="job-info"><h3>And more</h3><p>Want your brand here next?</p><p className="job-links"><a data-link="booking" href="https://calendly.com/gsm08898/30min" target="_blank" rel="noopener">Book a call <span aria-hidden="true">↗</span></a></p></div>
        </li>
      </ul>
    </div>
    </div>
    <div className="wrap"><div className="rail" aria-hidden="true"><i id="rail"></i></div></div>
  </div>
</section>

{/* 4. What we measure, then the fragmented-to-connected switch */}
<section className="measure pad" id="measure">
  <div className="wrap">
    <h2 className="big lines" data-lines>
      <span className="ln"><span>We chase real inquiries,</span></span>
      <span className="ln"><span className="grad">not vanity likes.</span></span>
    </h2>
    <p className="lede">Practical execution, clear communication, and growth systems built for real business outcomes.</p>
    <dl className="nums" id="nums">
      <div><dt>Core services</dt><dd data-n="6">6</dd></div>
      <div><dt>Target sectors</dt><dd data-n="8" data-after="+">8+</dd></div>
      <div><dt>Regions: India, Africa, Qatar, Russia</dt><dd data-n="4">4</dd></div>
      <div><dt>Steps from audit to scale</dt><dd data-n="4">4</dd></div>
    </dl>
  </div>
  <div className="shift" id="shift">
    <div className="shift-pin">
      <div className="wrap">
        <div className="swap">
          <h3 className="swap-a">Fragmented tactics without a revenue system</h3>
          <h3 className="swap-b">Connected 360° growth built for real pipeline</h3>
        </div>
        <div className="notes" id="notes">
          <div className="note"><div className="face front"><span className="x" aria-hidden="true">✕</span><p>Businesses spend money on disconnected ads and irregular posts without a clear lead-generation system.</p></div><div className="face back"><h4>Unified 360° growth system</h4><p>Ads, search visibility (SEO/AEO/GEO), creative content, and lead capture work together toward one goal.</p></div></div>
          <div className="note"><div className="face front"><span className="x" aria-hidden="true">✕</span><p>Competitors capture buyer attention first because their positioning and search visibility are stronger.</p></div><div className="face back"><h4>Sharp market positioning</h4><p>Clear messaging tailored to buyers in Tanzania, Dar es Salaam, and cross-border markets.</p></div></div>
          <div className="note"><div className="face front"><span className="x" aria-hidden="true">✕</span><p>Campaigns chase vanity likes instead of real inquiries, appointments, or sales conversations.</p></div><div className="face back"><h4>Measurable pipeline focus</h4><p>Every campaign is structured around qualified leads, visibility, and commercial growth.</p></div></div>
        </div>
      </div>
    </div>
  </div>
</section>

{/* 5. Process: the logo swirl fills as you scroll */}
<section className="process pad" id="process">
  <div className="wrap proc-grid">
    <div className="proc-ring"><canvas id="ring" aria-hidden="true"></canvas><div className="ring-num" id="ringNum" aria-hidden="true"><div><b>1</b><b>2</b><b>3</b><b>4</b></div></div></div>
    <div>
      <h2 className="big lines" data-lines><span className="ln"><span>Our 4-step</span></span><span className="ln"><span className="grad">process.</span></span></h2>
      <p className="lede">We understand the business first, then build structured growth systems.</p>
      <ol className="steps" id="steps">
        <li><p className="tag">Step 1 / Diagnose</p><h3>Audit &amp; discovery</h3><p>We review your current website, social presence, competitors, and target audience in your market.</p></li>
        <li><p className="tag">Step 2 / Strategize</p><h3>Growth blueprint</h3><p>We map out the right mix of channels, messaging, keywords, and lead-generation steps.</p></li>
        <li><p className="tag">Step 3 / Execute</p><h3>Launch &amp; create</h3><p>We build landing pages, creatives, ad campaigns, and search content ready to convert.</p></li>
        <li><p className="tag">Step 4 / Scale</p><h3>Track, refine &amp; scale</h3><p>We monitor performance data, cut waste, and scale what drives real business results.</p></li>
      </ol>
    </div>
  </div>
</section>

{/* 6. Why GSM */}
<section className="why pad" id="why-gsm" data-nav="dark">
  <canvas className="field" id="field" aria-hidden="true"></canvas>
  <div className="wrap">
    <h2 className="big lines" data-lines><span className="ln"><span>Why choose Growth</span></span><span className="ln"><span className="grad">Strategy Management.</span></span></h2>
    <ul className="pillars">
      <li><h3>360° execution under one roof</h3><p>Strategy, creative production, paid ads, web presence, and lead generation stay aligned.</p></li>
      <li><h3>Sector-aware strategy</h3><p>Campaigns adapted to specific industries like hospitality, real estate, clinics, education, retail, and B2B services.</p></li>
      <li><h3>Modern search readiness</h3><p>Built for both traditional Google search and AI-driven discovery (AEO &amp; GEO).</p></li>
      <li><h3>Cross-market perspective</h3><p>Experience supporting growth initiatives across India, Africa, Qatar, and Russia.</p></li>
    </ul>
    <p className="creed" id="creed">Businesses grow when strategy aligns with execution, positioning aligns with perception, systems align with scale, and vision aligns with discipline.</p>
    <div className="principles">
      <article><h3>Growth is engineered</h3><p>Sustainable growth, not short-term hype.</p><ul><li>Strategy is clear</li><li>Positioning is strong</li><li>Systems are scalable</li><li>Execution is disciplined</li></ul></article>
      <article><h3>We think like business operators</h3><p>Measurable outcomes, not vendor deliverables.</p><ul><li>Strategic thinking</li><li>Operational understanding</li><li>Commercial awareness</li><li>Growth-focused execution</li></ul></article>
      <article><h3>Relationships over transactions</h3><p>Long-term partnerships built on trust.</p><ul><li>Trust &amp; professionalism</li><li>Clear communication</li><li>Consistent delivery</li><li>Strategic growth partnership</li></ul></article>
    </div>
  </div>
  <div className="sectors" aria-label="Sectors we work with">
    <ul id="sectors"><li>Manufacturing</li><li>Hospitality</li><li>Healthcare</li><li>Real estate</li><li>Professional services</li><li>Trade &amp; export companies</li><li>Industrial businesses</li><li>SMEs expanding digitally</li></ul>
  </div>
</section>

{/* 7. Consulting services from consultgsm.com */}
<section className="consult pad" id="consulting">
  <div className="wrap consult-grid">
    <div>
      <h2 className="big lines" data-lines><span className="ln"><span>High-value consulting,</span></span><span className="ln"><span className="grad">focused execution.</span></span></h2>
      <p className="lede">Most partnerships begin with our Growth &amp; Market Positioning Audit, a structured entry point that reveals bottlenecks and opens the door to ongoing strategy work.</p>
      <a className="btn btn-main" data-link="booking" href="https://calendly.com/gsm08898/30min" target="_blank" rel="noopener">Book a consultation <span className="arr" aria-hidden="true">→</span></a>
    </div>
    <div className="acc">
      <details name="consult" open><summary><h3>Growth &amp; market positioning audit</h3><span className="chip">Recommended start</span></summary><div><p>Identify growth bottlenecks, positioning weaknesses, and acquisition gaps.</p><ul><li>Brand positioning review</li><li>Digital presence audit</li><li>Competitor benchmarking</li><li>Lead generation analysis</li><li>Customer acquisition review</li><li>Strategic recommendations</li></ul><p className="out"><strong>Outcome:</strong> a structured roadmap for growth improvement.</p></div></details>
      <details name="consult"><summary><h3>Business growth strategy</h3></summary><div><p>Help businesses create structured, scalable growth systems.</p><ul><li>Growth roadmap</li><li>Customer acquisition strategy</li><li>Market positioning strategy</li><li>Expansion planning</li><li>Business development recommendations</li><li>Digital growth systems</li></ul><p className="out"><strong>Outcome:</strong> clarity on how to scale sustainably with aligned strategy and execution.</p></div></details>
      <details name="consult"><summary><h3>Market entry &amp; feasibility studies</h3></summary><div><p>Evaluate market opportunities before entry or expansion.</p><ul><li>Market research</li><li>Competitor analysis</li><li>Demand analysis</li><li>Financial viability review</li><li>Go-to-market recommendations</li><li>Risk analysis</li></ul><p className="out"><strong>Outcome:</strong> strategic clarity for investors and businesses entering new markets.</p></div></details>
      <details name="consult"><summary><h3>Strategic brand positioning</h3></summary><div><p>Improve perception, authority, and competitive positioning.</p><ul><li>Brand messaging</li><li>Positioning frameworks</li><li>Communication strategy</li><li>Digital identity direction</li><li>Executive positioning</li></ul><p className="out"><strong>Outcome:</strong> a differentiated, trusted market presence with stronger pricing power.</p></div></details>
    </div>
  </div>
</section>

{/* 8. Insights: the real articles on consultgsm.com */}
<section className="insights pad" id="insights">
  <div className="wrap">
    <h2 className="big lines" data-lines><span className="ln"><span>Latest insights</span></span><span className="ln"><span className="grad">&amp; growth guides.</span></span></h2>
    <ul className="posts">
      {(posts.length ? posts : []).map((post) => (
        <li key={post.id}>
          <Link to={`/blog/${post.slug}`}>
            <time dateTime={post.publishedAt || ''}>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</time>
            <div>
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
            </div>
            <span className="go" aria-hidden="true">→</span>
          </Link>
        </li>
      ))}
      {!posts.length ? (
        <li><Link to="/blog"><div><h3>Read the GSM blog</h3><p>Growth guides on SEO, AEO, GEO, and structured market leadership.</p></div><span className="go" aria-hidden="true">→</span></Link></li>
      ) : null}
    </ul>
  </div>
</section>

{/* 9. Contact */}
<section className="contact pad" id="contact">
  <div className="contact-sky" id="contactSky" aria-hidden="true"></div>
  <div className="wrap contact-grid">
    <div>
      <h2 className="big lines" data-lines><span className="ln"><span>Ready to build a</span></span><span className="ln"><span className="grad">predictable growth</span></span><span className="ln"><span className="grad">engine?</span></span></h2>
      <p className="lede">Let’s discuss your business goals, target audience, and the fastest way to turn digital visibility into real inquiries.</p>
      <ul className="ways" id="ways">
        <li><a data-link="booking" href="https://calendly.com/gsm08898/30min" target="_blank" rel="noopener">Book a 30-minute call</a></li>
        <li><a href="https://www.instagram.com/growth_strategy_management/" target="_blank" rel="noopener">Instagram @growth_strategy_management</a></li>
      </ul>
    </div>
    <div className="card">
      <div className="tabs" role="tablist" aria-label="Ways to get in touch">
        <button role="tab" type="button" id="tab-msg" aria-controls="pane-msg" aria-selected="true">Send a message</button>
        <button role="tab" type="button" id="tab-call" aria-controls="pane-call" aria-selected="false" tabIndex="-1">Book a call</button>
      </div>
      <div className="pane" id="pane-msg" role="tabpanel" aria-labelledby="tab-msg">
        <form id="form">
          <label>Your name<input name="name" autoComplete="name" required /></label>
          <label>Company or brand<input name="company" autoComplete="organization" required /></label>
          <label>WhatsApp or phone<input name="phone" type="tel" autoComplete="tel" inputMode="tel" required /></label>
          <label>Email <span>(optional)</span><input name="email" type="email" autoComplete="email" /></label>
          <label className="wide">Primary focus<select name="focus" defaultValue="Complete 360° digital growth system">
            <option>Complete 360° digital growth system</option><option>Meta &amp; Google Ads (lead generation)</option><option>SEO, AEO &amp; GEO search visibility</option><option>Social media management &amp; reels</option><option>Website &amp; landing page design</option><option>Graphic design &amp; brand creatives</option><option>B2B lead generation &amp; outreach</option><option>Growth &amp; market positioning audit</option><option>Business growth strategy</option><option>Market entry &amp; feasibility study</option><option>Strategic brand positioning</option>
          </select></label>
          <label className="wide">Tell us about your business <span>(optional)</span><textarea name="message" rows="3" placeholder="Industry, growth goals, markets you serve"></textarea></label>
          <button className="btn btn-main wide" type="submit" id="send">Prepare my message</button>
          <p className="fine wide" id="formNote">Your message is written for you, ready to send to GSM on Instagram.</p>
        </form>
        <div className="ready" id="ready" hidden tabIndex="-1">
          <h3>Your message is ready</h3>
          <p id="readyHow"></p>
          <textarea id="readyText" rows="8" readOnly aria-label="Your message"></textarea>
          <div className="row"><button className="btn btn-main" type="button" id="copy">Copy message</button><a className="btn btn-line" id="readyGo" href="https://www.instagram.com/growth_strategy_management/" target="_blank" rel="noopener">Open Instagram</a></div>
          <button className="textlink" type="button" id="again">Edit my details</button>
        </div>
      </div>
      <div className="pane" id="pane-call" role="tabpanel" aria-labelledby="tab-call" hidden>
        <h3>Book a free growth call</h3>
        <p>Pick a time that suits you in our online calendar. The call takes 30 minutes and covers your goals, your market, and where to start.</p>
        <div className="row"><a className="btn btn-main" data-link="booking" href="https://calendly.com/gsm08898/30min" target="_blank" rel="noopener">Choose a time <span className="arr" aria-hidden="true">→</span></a><a className="btn btn-wa " data-link="whatsapp" href="https://wa.me/918604293115?text=Hello%20GSM%20Team%2C%20I%20would%20like%20to%20discuss%20a%20360%C2%B0%20growth%20plan%20for%20my%20business." target="_blank" rel="noopener"><svg className="wa" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>Ask on WhatsApp</a></div>
      </div>
    </div>
  </div>
</section>
</main>

<footer className="foot" data-nav="dark">
  <div className="wrap foot-grid">
    <div><img src="/images/gsm-logo-light.svg" alt="GSM: Growth, Strategy, Management" width="190" height="201" loading="lazy" />
      <p>Helping businesses grow with 360° digital marketing, search visibility, creative systems, and lead generation across Tanzania, East Africa, India, and Qatar.</p></div>
    <div><h2>Quick links</h2><ul><li><a href="#home">Home</a></li><li><a href="#services">Services</a></li><li><a href="#work">Work</a></li><li><a href="#why-gsm">Why GSM</a></li><li><a href="#insights">Insights</a></li><li><Link to="/blog">Blog</Link></li><li><a href="#contact">Contact</a></li></ul></div>
    <div><h2>Core services</h2><ul><li><a href="#services">Meta &amp; Google Ads</a></li><li><a href="#services">SEO, AEO &amp; GEO</a></li><li><a href="#services">Social media &amp; reels</a></li><li><a href="#services">Website design</a></li><li><a href="#services">Brand creatives</a></li><li><a href="#services">B2B lead generation</a></li></ul></div>
    <div><h2>Connect</h2><ul id="footWays"><li><a data-link="booking" href="https://calendly.com/gsm08898/30min" target="_blank" rel="noopener">Book a call</a></li><li><a href="https://www.instagram.com/growth_strategy_management/" target="_blank" rel="noopener">Instagram</a></li><li><a href="https://www.consultgsm.com/" target="_blank" rel="noopener">consultgsm.com</a></li></ul></div>
  </div>
  <div className="wrap foot-end"><p>© 2026 Growth Strategy Management. All rights reserved.</p></div>
</footer>

<div className="dock" id="dock">
  <a className="btn btn-wa " data-link="whatsapp" id="dockMsg" href="https://wa.me/918604293115?text=Hello%20GSM%20Team%2C%20I%20would%20like%20to%20discuss%20a%20360%C2%B0%20growth%20plan%20for%20my%20business." target="_blank" rel="noopener"><svg className="wa" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>WhatsApp</a>
  <a className="btn btn-main" data-link="booking" href="https://calendly.com/gsm08898/30min" target="_blank" rel="noopener">Book a free growth call</a>
</div>
<div className="wipe" id="wipe" aria-hidden="true"></div>


    </>
  )
}
