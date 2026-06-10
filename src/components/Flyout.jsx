import { useState } from 'react'

const isMobile = () => window.innerWidth < 640

const Flyout = ({ children, href, FlyoutContent, onClick }) => {
  const [open, setOpen] = useState(false)
  const showFlyout = open && FlyoutContent
  const close = () => setOpen(false)

  return (
    <div
      onMouseEnter={() => { if (!isMobile()) setOpen(true) }}
      onMouseLeave={() => { if (!isMobile()) setOpen(false) }}
      className="relative w-fit max-sm:w-full"
    >
      
       <a href={href}
        onClick={(e) => {
          if (FlyoutContent && isMobile()) {
            e.preventDefault()
            setOpen((prev) => !prev)
          } else {
            onClick?.()
          }
        }}
        className="relative inline-block py-2 max-sm:flex max-sm:items-center max-sm:justify-between max-sm:w-full"
      >
        {children}
        {FlyoutContent && (
          <span className={`hidden max-sm:inline-block ml-2 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>
            ▾
          </span>
        )}
        <span
          style={{ transform: showFlyout ? 'scaleX(1)' : 'scaleX(0)' }}
          className="absolute bottom-0 left-0 right-0 h-0.5 origin-left rounded-full bg-green-300 transition-transform duration-300 ease-out max-sm:hidden"
        />
      </a>

      {showFlyout && (
        <div className="absolute left-1/2 top-full -translate-x-1/2 pt-3 z-30 max-sm:hidden">
          <div className="bg-white dark:bg-gray-800 text-gray-700 dark:text-white rounded-lg shadow-xl p-5 min-w-[260px]">
            <FlyoutContent close={close} />
          </div>
        </div>
      )}

      {showFlyout && (
        <div className="hidden max-sm:block max-sm:pl-4 max-sm:pt-2 max-sm:pb-1 max-sm:w-full">
          <FlyoutContent close={close} />
        </div>
      )}
    </div>
  )
}

export default Flyout