import EmailForm from './EmailForm'

const ContactUs = () => {
  return (
    <section
      id="contact-us"
      className="dot-bg px-4 sm:px-12 lg:px-24 xl:px-40 py-20 bg-gray-50 dark:bg-gray-900 transition-colors"
    >
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl font-semibold text-gray-800 dark:text-white mb-3">
          Get in <span className="text-primary dark:text-green-400">Touch</span>
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-10">
          Have a question about matrix operations or want to collaborate? Drop a message below.
        </p>
        <EmailForm />
      </div>
    </section>
  )
}

export default ContactUs