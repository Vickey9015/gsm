import { Outlet } from 'react-router-dom'
import SiteChrome from './SiteChrome'

export default function Layout() {
  return (
    <SiteChrome>
      <Outlet />
    </SiteChrome>
  )
}
