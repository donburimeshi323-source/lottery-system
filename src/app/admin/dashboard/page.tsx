'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

type Entry = {
  id: string
  name: string
  email: string
  created_at: string
}

type Winner = {
  id: string
  entries: { name: string; email: string }
}

export default function AdminDashboard() {
  const router = useRouter()
  const [entries, setEntries] = useState<Entry[]>([])
  const [winners, setWinners] = useState<Winner[]>([])
  const [loading, setLoading] = useState(true)
  const [lotteryDone, setLotteryDone] = useState(false)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (sessionStorage.getItem('admin_auth') !== 'true') {
      router.push('/admin')
      return
    }
    fetchData()
  }, [router])

  async function fetchData() {
    setLoading(true)
    const { data: entriesData } = await supabase
      .from('entries')
      .select('*')
      .order('created_at', { ascending: true })
    setEntries(entriesData ?? [])

    const { data: winnersData } = await supabase
      .from('winners')
      .select('id, entries(name, email)')
    if (winnersData && winnersData.length > 0) {
      setWinners(winnersData as unknown as Winner[])
      setLotteryDone(true)
    }
    setLoading(false)
  }

  async function runLottery() {
    if (!confirm('抽選を実行しますか？この操作は取り消せません。')) return
    setRunning(true)

    const shuffled = [...entries].sort(() => Math.random() - 0.5)
    const picked = shuffled.slice(0, 5)

    const { data: lotteryResult } = await supabase
      .from('lottery_results')
      .insert({ drawn_at: new Date().toISOString() })
      .select()
      .single()

    if (!lotteryResult) { setRunning(false); return }

    await supabase.from('winners').insert(
      picked.map(e => ({ entry_id: e.id, lottery_id: lotteryResult.id }))
    )

    await fetchData()
    setRunning(false)
  }

  function logout() {
    sessionStorage.removeItem('admin_auth')
    router.push('/admin')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
        <p className="text-gray-400">読み込み中...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">管理者ダッシュボード</h1>
          <button onClick={logout} className="text-sm text-gray-400 hover:text-white transition-colors">
            ログアウト
          </button>
        </div>

        {/* 応募者一覧 */}
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold">応募者一覧</h2>
            <span className="text-yellow-400 font-bold">{entries.length} 名</span>
          </div>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">まだ応募者はいません</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-700">
                    <th className="text-left py-2 pr-4">#</th>
                    <th className="text-left py-2 pr-4">名前</th>
                    <th className="text-left py-2 pr-4">メールアドレス</th>
                    <th className="text-left py-2">応募日時</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((e, i) => (
                    <tr key={e.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                      <td className="py-3 pr-4 text-gray-500">{i + 1}</td>
                      <td className="py-3 pr-4 font-medium">{e.name}</td>
                      <td className="py-3 pr-4 text-gray-300">{e.email}</td>
                      <td className="py-3 text-gray-400">
                        {new Date(e.created_at).toLocaleString('ja-JP')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 抽選ボタン */}
        {!lotteryDone ? (
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-bold mb-2">抽選実行</h2>
            <p className="text-gray-400 text-sm mb-4">
              応募者 {entries.length} 名の中から5名を抽選します。
            </p>
            <button
              onClick={runLottery}
              disabled={running || entries.length === 0}
              className="bg-yellow-400 text-black font-bold px-8 py-3 rounded-xl hover:bg-yellow-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {running ? '抽選中...' : '🎯 抽選を実行する'}
            </button>
          </div>
        ) : (
          <div className="bg-gray-900 border border-yellow-400/50 rounded-xl p-6">
            <h2 className="text-lg font-bold text-yellow-400 mb-4">🎉 当選者（5名）</h2>
            <div className="space-y-3">
              {winners.map((w, i) => (
                <div key={w.id} className="flex items-center gap-4 bg-gray-800 rounded-lg px-4 py-3">
                  <span className="text-yellow-400 font-bold text-lg w-6">{i + 1}</span>
                  <div>
                    <p className="font-semibold">{w.entries?.name}</p>
                    <p className="text-sm text-gray-400">{w.entries?.email}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
