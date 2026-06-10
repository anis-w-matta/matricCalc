import React, { useState } from 'react'

const Flyout = ({ children, href, FlyoutContent }) => {
  const [open, setOpen] = useState(false)
  const showFlyout = open && FlyoutContent
  

  return (
    <div
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      className="relative h-fit w-fit"
    >
      <a href={href} className="relative text-white">
        {children}
        <span
          style={{
            transform: showFlyout ? 'scaleX(1)' : 'scaleX(0)',
          }}
          className="absolute -bottom-2 -left-2 -right-2 h-1 origin-left rounded-full bg-indigo-300 transition-transform duration-300 ease-out"
        />
      </a>
      {showFlyout && (
        <div className="absolute left-1/2 top-12 -translate-x-1/2 bg-white text-black rounded-lg shadow-lg p-4">
          <FlyoutContent />
        </div>
      )}
    </div>
  )
}

const DropDown = () => {
  return (
    <div className="bg-neutral-900 p-8">
      <Flyout
        href="#"
        FlyoutContent={() => <div>Menu content here</div>}
      >
        Hover me
      </Flyout>
    </div>
  )
}

export default DropDown