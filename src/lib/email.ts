import nodemailer from 'nodemailer'

export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.pc-navigator.tech').replace(/\/$/, '')

const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))

/** Wraps a message in the same simple layout as the account emails. */
function layout(title: string, bodyHtml: string, button?: { label: string; href: string }) {
  return `<div style="background:#f3f4f6;padding:24px;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;padding:32px;border:1px solid #e5e7eb">
    <h1 style="margin:0 0 16px;font-size:22px;color:#111827">${escape(title)}</h1>
    <div style="font-size:15px;line-height:1.6;color:#374151">${bodyHtml}</div>
    ${button ? `<p style="margin:28px 0 0"><a href="${button.href}" style="background:#2563eb;color:#fff;text-decoration:none;padding:12px 22px;border-radius:12px;font-weight:bold;display:inline-block">${escape(button.label)}</a></p>` : ''}
    <p style="margin:28px 0 0;font-size:12px;color:#9ca3af">PC Navigator, ${SITE_URL.replace(/^https?:\/\//, '')}</p>
  </div></div>`
}

/** Sends an email through SMTP. Does nothing (and never throws) when SMTP is not configured. */
export async function sendEmail(to: string, subject: string, title: string, bodyHtml: string, button?: { label: string; href: string }) {
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  if (!user || !pass) return false
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      auth: { user, pass },
    })
    await transporter.sendMail({
      from: `"PC Navigator" <${process.env.SMTP_FROM || user}>`,
      to,
      subject,
      html: layout(title, bodyHtml, button),
    })
    return true
  } catch (error) {
    console.error('Email failed', error)
    return false
  }
}

export const text = escape

export function statusEmail(username: string, status: 'approved' | 'rejected' | 'suspended') {
  const home = `${SITE_URL}/${username}`
  if (status === 'approved') {
    return { subject: 'Your portfolio is approved', title: 'Your portfolio is live',
      body: `<p>Good news: your account was approved. Your portfolio is now public at <b>${escape(home.replace(/^https?:\/\//, ''))}</b>.</p><p>Sign in to add your content.</p>`,
      button: { label: 'Open my dashboard', href: `${home}/dashboard` } }
  }
  if (status === 'rejected') {
    return { subject: 'About your portfolio request', title: 'Your request was not approved',
      body: '<p>We could not approve your portfolio request this time. If you think this is a mistake, reply to this email and tell us about yourself.</p>', button: undefined }
  }
  return { subject: 'Your portfolio is suspended', title: 'Your portfolio is suspended',
    body: '<p>Your portfolio has been suspended and is not visible to visitors for now. Reply to this email if you have questions.</p>', button: undefined }
}
