import { pageMetadata, requirePortfolio } from '@/lib/portfolio/server'
import { getSettings } from '@/lib/actions/settings'

export function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  return pageMetadata(params, '/terms', { title: 'Terms of Service' })
}

export default async function TermsPage({ params }: { params: Promise<{ username: string }> }) {
  const { id } = await requirePortfolio(params)
  const settings = await getSettings(id)
  const siteName = settings.site_name || 'PC Navigator'
  const email = settings.contact_email || 'contact@example.com'

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl font-bold text-gray-900 mb-2">Terms of Service</h1>
        <p className="text-gray-500 mb-10">Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>

        <div className="prose prose-lg max-w-none prose-headings:font-display prose-headings:text-gray-900 prose-p:text-gray-600 prose-li:text-gray-600">
          <p>By accessing and using {siteName}'s website and services, you agree to be bound by these Terms of Service. Please read them carefully before using our services.</p>

          <h2>Services</h2>
          <p>{siteName} provides technology and creative services including but not limited to website development, logo design, CCTV installation, networking, and computer services. The specific terms of each project are agreed upon separately in writing.</p>

          <h2>Payment Terms</h2>
          <ul>
            <li>A deposit (typically 50%) is required before work begins</li>
            <li>Remaining balance is due upon project completion</li>
            <li>Late payments may incur additional charges</li>
            <li>All prices are in USD unless otherwise agreed</li>
          </ul>

          <h2>Project Delivery</h2>
          <p>Timelines are estimated and may vary depending on project complexity, client responsiveness, and revision requests. We strive to deliver all projects on time and will communicate any delays promptly.</p>

          <h2>Revisions</h2>
          <p>Each project includes a reasonable number of revisions as agreed in the project proposal. Additional revisions beyond the agreed scope may be charged separately.</p>

          <h2>Intellectual Property</h2>
          <p>Upon full payment, you receive full ownership of the final deliverables. We retain the right to showcase completed work in our portfolio unless you request confidentiality in writing.</p>

          <h2>Confidentiality</h2>
          <p>We treat all client information as confidential and do not share it with third parties without your consent, except as required by law.</p>

          <h2>Limitation of Liability</h2>
          <p>{siteName} shall not be liable for any indirect, incidental, or consequential damages arising from the use of our services. Our liability is limited to the amount paid for the specific service in question.</p>

          <h2>Termination</h2>
          <p>Either party may terminate a project with written notice. In such cases, payment is due for work completed up to the termination date, and the deposit is non-refundable.</p>

          <h2>Governing Law</h2>
          <p>These terms are governed by the laws of Rwanda. Any disputes shall be resolved in the courts of Kigali, Rwanda.</p>

          <h2>Changes to Terms</h2>
          <p>We reserve the right to update these terms at any time. Continued use of our services after changes constitutes acceptance of the new terms.</p>

          <h2>Contact</h2>
          <p>Questions about these terms? Contact us at <a href={`mailto:${email}`}>{email}</a></p>
        </div>
      </div>
    </div>
  )
}
