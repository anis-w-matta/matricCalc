import { useState } from 'react'
import DarkModeBtn from './DarkModeBtn'
import NavLinks from './NavLinks'
import assets from '../assets/assets'

const Navbar = ({ theme, setTheme }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const closeSidebar = () => setSidebarOpen(false)

  return (
    <div className="flex flex-nowrap justify-between items-center px-4 sm:px-12 lg:px-24 xl:px-40 py-4 sticky top-0 z-20 backdrop-blur-xl font-medium bg-white/80 dark:bg-gray-950/80 border-b border-white/20 shadow-sm">
      <img
        src={theme === 'dark' ? assets.logo_dark : assets.logo}
        className={`w-32 sm:w-40 transition-all duration-300 ease-in-out ${sidebarOpen ? 'max-sm:order-2 max-sm:ml-auto' : ''}`}
        alt="logo"
      />

      <div
        className={`
          text-gray-700 dark:text-white sm:text-sm
          ${!sidebarOpen ? 'max-sm:w-0 max-sm:overflow-hidden' : 'max-sm:w-60 max-sm:pl-10 max-sm:pr-4'}
          max-sm:fixed top-0 bottom-0 left-0
          max-sm:min-h-screen max-sm:h-full
          max-sm:flex-col max-sm:bg-primary
          max-sm:text-white max-sm:pt-20
          flex sm:items-center gap-5 max-sm:gap-3
          transition-all
        `}
      >
        <img
          src={assets.close_icon}
          alt=""
          className="w-5 absolute left-4 top-4 sm:hidden cursor-pointer"
          onClick={closeSidebar}
        />
        <NavLinks closeSidebar={closeSidebar} />
      </div>

      <div className={`flex items-center gap-3 ${sidebarOpen ? 'max-sm:hidden' : ''}`}>
        <DarkModeBtn theme={theme} setTheme={setTheme} />
        <img
          src={theme === 'dark' ? assets.menu_icon_dark : assets.menu_icon}
          alt=""
          className="w-8 sm:hidden cursor-pointer"
          onClick={() => setSidebarOpen(true)}
        />
        
        <a href="#contact-us"
          className="text-sm max-sm:hidden bg-primary text-white px-5 py-2 rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
        >
          Contact
        </a>
      </div>
    </div>
  )
}

export default Navbar