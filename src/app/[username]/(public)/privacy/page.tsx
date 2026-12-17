import { pageMetadata, requirePortfolio } from '@/lib/portfolio/server'
import { getSettings } from '@/lib/actions/settings'

export function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  return pageMetadata(params, '/privacy', { title: 'Privacy Policy' })
}

export default async function PrivacyPage({ params }: { params: Promise<{ username: string }> }) {
  const { id } = await requirePortfolio(params)
  const settings = await getSettings(id)
  const siteName = settings.site_name || 'PC Navigator'
  const email = settings.contact_email || 'contact@example.com'

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
        <p className="text-gray-500 mb-10">Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>

        <div className="prose prose-lg max-w-none prose-headings:font-display prose-headings:text-gray-900 prose-p:text-gray-600 prose-li:text-gray-600">
          <p>Welcome to {siteName}. This Privacy Policy explains how we collect, use, and protect your personal information when you use our website.</p>

          <h2>Information We Collect</h2>
          <p>We collect information you provide directly to us, such as when you:</p>
          <ul>
            <li>Fill out the contact form (name, email, phone, message)</li>
            <li>Request a quote or service</li>
            <li>Subscribe to our newsletter</li>
          </ul>
          <p>We also automatically collect certain technical information such as your IP address, browser type, pages visited, and time spent on pages for analytics purposes.</p>

          <h2>How We Use Your Information</h2>
          <ul>
            <li>To respond to your inquiries and provide services</li>
            <li>To send you updates about our services (with your consent)</li>
            <li>To improve our website and services</li>
            <li>To analyze website traffic and usage patterns</li>
            <li>To comply with legal obligations</li>
          </ul>

          <h2>Information Sharing</h2>
          <p>We do not sell, trade, or rent your personal information to third parties. We may share information with trusted service providers who assist us in operating our website, conducting our business, or serving you, as long as those parties agree to keep this information confidential.</p>

          <h2>Data Security</h2>
          <p>We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. Your data is stored securely using industry-standard encryption.</p>

          <h2>Cookies</h2>
          <p>We use cookies and similar tracking technologies to enhance your browsing experience. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.</p>

          <h2>Your Rights</h2>
          <p>You have the right to:</p>
          <ul>
            <li>Access the personal information we hold about you</li>
            <li>Request correction of inaccurate information</li>
            <li>Request deletion of your personal information</li>
            <li>Opt-out of marketing communications</li>
          </ul>

          <h2>Contact Us</h2>
          <p>If you have any questions about this Privacy Policy or our data practices, please contact us at: <a href={`mailto:${email}`}>{email}</a></p>
        </div>
      </div>
    </div>
  )
}
