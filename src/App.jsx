import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Layout from './components/Layout'
import Home from './pages/Home'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import { AuthProvider } from './context/AuthContext'
import { BlogProvider } from './context/BlogContext'

const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const AdminLogin = lazy(() => import('./admin/AdminLogin'))
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'))
const AdminBlogList = lazy(() => import('./admin/AdminBlogList'))
const AdminBlogEditor = lazy(() => import('./admin/AdminBlogEditor'))

export default function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <BlogProvider>
          <BrowserRouter>
            <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route element={<Layout />}>
                <Route path="blog" element={<Blog />} />
                <Route path="blog/:slug" element={<BlogPost />} />
              </Route>
              <Route path="about" element={<Navigate to="/#why-gsm" replace />} />
              <Route path="services" element={<Navigate to="/#services" replace />} />
              <Route path="industries" element={<Navigate to="/#why-gsm" replace />} />
              <Route path="contact" element={<Navigate to="/#contact" replace />} />

              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="blogs" element={<AdminBlogList />} />
                <Route path="blogs/new" element={<AdminBlogEditor />} />
                <Route path="blogs/:id" element={<AdminBlogEditor />} />
              </Route>
            </Routes>
            </Suspense>
          </BrowserRouter>
        </BlogProvider>
      </AuthProvider>
    </HelmetProvider>
  )
}
