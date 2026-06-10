import { useState } from 'react'
import emailjs from '@emailjs/browser'

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

const EmailForm = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('idle')

  const resetStatus = () => { if (status === 'sent' || status === 'error') setStatus('idle') }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')

    const templateParams = {
      from_name: name,
      from_email: email,
      to_name: 'Web Wizard',
      message,
    }

    try {
      await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY)
      setStatus('sent')
      setName('')
      setEmail('')
      setMessage('')
    } catch (error) {
      console.error('EmailJS error:', error?.status, error?.text, error)
      setStatus('error')
    }
  }

  const inputClass =
    'w-full px-4 py-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all'

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 text-left bg-white/50 dark:bg-gray-800/40 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-md border border-white/20"
    >
      <div className="flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          placeholder="Your Name"
          value={name}
          onChange={(e) => { setName(e.target.value); resetStatus() }}
          required
          className={inputClass}
        />
        <input
          type="email"
          placeholder="Your Email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); resetStatus() }}
          required
          className={inputClass}
        />
      </div>

      <textarea
        rows="6"
        placeholder="Your Message"
        value={message}
        onChange={(e) => { setMessage(e.target.value); resetStatus() }}
        required
        className={`${inputClass} resize-none`}
      />

      <button
        type="submit"
        disabled={status === 'sending'}
        className="self-start bg-primary text-white px-8 py-3 rounded-full font-medium hover:scale-103 transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
      >
        {status === 'sending' ? 'Sending…' : 'Send Message'}
      </button>

      {status === 'sent' && (
        <p className="text-green-500 text-sm">✓ Message sent — thanks for reaching out!</p>
      )}
      {status === 'error' && (
        <p className="text-red-500 text-sm">Something went wrong. Please try again.</p>
      )}
    </form>
  )
}

export default EmailForm