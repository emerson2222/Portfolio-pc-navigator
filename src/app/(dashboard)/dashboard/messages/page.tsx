import { getMessages } from '@/lib/actions/index'
import MessagesContent from '@/components/dashboard/MessagesContent'

export const metadata = { title: 'Messages - Admin' }

export default async function MessagesPage({ searchParams }: { searchParams: { status?: string; page?: string } }) {
  const status = searchParams.status
  const page = Number(searchParams.page) || 1
  const { data: messages, count } = await getMessages({ status, page })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Messages</h1>
        <p className="text-gray-500 text-sm mt-1">{count} total messages</p>
      </div>
      <MessagesContent messages={messages} total={count} page={page} />
    </div>
  )
}
