import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { useBlogs } from '../context/BlogContext'
import './Blog.css'

function formatDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function Blog() {
  const { publishedPosts, loading, error } = useBlogs()

  return (
    <>
      <Seo
        title="Insights & Growth Strategy Blog"
        description="GSM insights on growth strategy, market positioning, acquisition systems, and structured market leadership."
        keywords="GSM blog, growth strategy, market positioning, business consulting insights"
        canonical="https://www.consultgsm.com/blog"
      />

      <section className="blog-index">
        <div className="blog-index__intro">
          <p className="tag">Insights</p>
          <h1>Latest insights and growth guides.</h1>
          <p>Practical perspectives on positioning, acquisition, and scaling with discipline.</p>
        </div>

        {loading ? <p className="blog-index__status blog-index__intro">Loading articles…</p> : null}
        {error ? <p className="blog-index__status blog-index__intro">Articles could not be loaded right now. Please try again shortly.</p> : null}
        {!loading && !error && publishedPosts.length === 0 ? (
          <p className="blog-index__status blog-index__intro">No published articles yet. Check back soon.</p>
        ) : null}

        <div className="blog-index__grid">
          {publishedPosts.map((post) => (
            <article className="blog-card" key={post.id}>
              {post.coverImage ? (
                <Link to={`/blog/${post.slug}`} className="blog-card__media">
                  <img src={post.coverImage} alt="" loading="lazy" />
                </Link>
              ) : null}
              <div className="blog-card__body">
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                <h2>
                  <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p>{post.excerpt}</p>
                <Link to={`/blog/${post.slug}`} className="blog-card__link">
                  Read article →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
