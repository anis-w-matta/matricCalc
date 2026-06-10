import Flyout from './Flyout'
import ServicesContent from './ServicesContent'

const NavLinks = ({ closeSidebar }) => (
  <>
    <a onClick={closeSidebar} href="#" className="sm:hover:border-b">Home</a>
    <Flyout
      href="#service"
      onClick={closeSidebar}
      FlyoutContent={({ close }) => (
        <ServicesContent
          onItemClick={() => {
            close()
            closeSidebar()
          }}
        />
      )}
    >
      Services
    </Flyout>
    <a onClick={closeSidebar} href="#contact-us" className="sm:hover:border-b">Contact Us</a>
  </>
)

export default NavLinks