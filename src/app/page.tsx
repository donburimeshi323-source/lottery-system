'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

const TERMS = [
  {
    title: '提供サービスについて',
    body: '本サービスは、18歳以上かつ高校生でない方のみを対象としております。トレーニングの効果には個人差があり、特定の効果を保証するものではありません。既往歴や持病をお持ちの方は、必ず事前に医師の許可を得た上でご参加ください。自己管理の範囲を超える健康上の問題が生じた場合、当社は責任を負いかねます。',
  },
  {
    title: 'ご予約・決済・返金について',
    body: '当選後は7日以内にご予約をお取りいただき、初回セッション時に決済をお願いいたします。本プランは6ヶ月契約・一括前払い制となっており、途中解約・返金には対応しておりません。体調不良やケガ等の理由による返金も対応いたしかねます。また、未消化セッション分の次月への繰越もご対応できません。',
  },
  {
    title: 'トレーナーのプライバシー等について',
    body: 'トレーナーへの過度な私的な接触、連絡先の交換、SNS上での過剰なやり取り等はご遠慮ください。上記のような不適切な行為が確認された場合、契約を解除し、返金なしで利用を中止させていただく場合がございます。',
  },
  {
    title: 'トレーニング中の撮影について',
    body: 'トレーニング中の撮影・録音は、必ず担当トレーナーまたは施設管理者の許可を得た上で行ってください。無許可での撮影が確認された場合、データの削除をお願いする場合がございます。削除要請に応じていただけない場合は、退去要請および返金なしでの利用中止の措置を取らせていただきます。',
  },
  {
    title: '連絡事項・その他の免責事項',
    body: '抽選結果はご登録のメールアドレスへ通知いたします。迷惑メールフォルダもご確認ください。当社は、本サービスの利用により生じた損害について、一切の責任を負いません。本規約に同意いただいた上でご応募ください。',
  },
]

const MAX_ENTRIES = 5

export default function LotteryPage() {
  const [agreed, setAgreed] = useState<boolean[]>(new Array(TERMS.length).fill(false))
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [entryCount, setEntryCount] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCount()
    const channel = supabase
      .channel('entries-count')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'entries' }, () => {
        fetchCount()
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  async function fetchCount() {
    const { count } = await supabase.from('entries').select('*', { count: 'exact', head: true })
    setEntryCount(count ?? 0)
  }

  const allAgreed = agreed.every(Boolean)

  function toggleAgree(i: number) {
    setAgreed(prev => prev.map((v, idx) => idx === i ? !v : v))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!allAgreed) return
    setLoading(true)
    setError('')
    const { error: err } = await supabase.from('entries').insert({ name, email })
    if (err) {
      if (err.code === '23505') setError('このメールアドレスはすでに応募済みです。')
      else setError('エラーが発生しました。もう一度お試しください。')
    } else {
      setSubmitted(true)
    }
    setLoading(false)
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
        <div className="text-center p-8">
          <div className="text-5xl mb-6">✅</div>
          <h2 className="text-2xl font-bold mb-3">応募が完了しました</h2>
          <p className="text-gray-400">抽選結果はメールにてお知らせいたします。</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-2xl mx-auto px-4 py-12">

        {/* ヘッダー */}
        <div className="text-center mb-10">
          <p className="text-sm text-gray-400 tracking-widest mb-1">ZENITH TOKYO</p>
          <h1 className="text-3xl font-bold mb-2">パーソナルトレーニング</h1>
          <h2 className="text-xl text-yellow-400 font-semibold">抽選システム</h2>
        </div>

        {/* プラン詳細 */}
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 mb-8">
          <h3 className="text-lg font-bold mb-4 text-yellow-400">■ 月4回プラン（3ヶ月契約）</h3>
          <div className="space-y-2 text-gray-200">
            <p>・月額 <span className="font-bold text-white">¥70,000</span>（税込）</p>
            <p>・総額 <span className="font-bold text-white">¥210,000</span>（税込）</p>
            <p>・月4回 マンツーマンセッション</p>
          </div>
          <p className="mt-4 text-sm text-yellow-300 font-semibold">※ 抽選で{MAX_ENTRIES}名様限定</p>

          {/* 応募状況 */}
          <div className="mt-4 pt-4 border-t border-gray-700">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-400">応募状況</span>
              <span className="text-sm font-bold">
                <span className="text-yellow-400 text-lg">{entryCount}</span>
                <span className="text-gray-400"> 名 / 募集枠: {MAX_ENTRIES}名</span>
              </span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-2">
              <div
                className="bg-yellow-400 h-2 rounded-full transition-all"
                style={{ width: `${Math.min((entryCount / MAX_ENTRIES) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* 同意項目 */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">同意事項</h3>
            <span className="text-sm text-gray-400">
              同意状況: <span className="text-yellow-400 font-bold">{agreed.filter(Boolean).length}</span> / {TERMS.length} 項目
            </span>
          </div>

          <div className="space-y-4">
            {TERMS.map((term, i) => (
              <div
                key={i}
                className={`border rounded-xl p-5 transition-all cursor-pointer ${
                  agreed[i] ? 'border-yellow-400 bg-yellow-400/5' : 'border-gray-700 bg-gray-900'
                }`}
                onClick={() => toggleAgree(i)}
              >
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 w-5 h-5 flex-shrink-0 rounded border-2 flex items-center justify-center transition-all ${
                    agreed[i] ? 'bg-yellow-400 border-yellow-400' : 'border-gray-500'
                  }`}>
                    {agreed[i] && <span className="text-black text-xs font-bold">✓</span>}
                  </div>
                  <div>
                    <p className="font-semibold mb-2">{i + 1}. {term.title}</p>
                    <p className="text-sm text-gray-400 leading-relaxed">{term.body}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 応募フォーム */}
        {!allAgreed ? (
          <div className="text-center text-gray-500 py-6 border border-gray-800 rounded-xl">
            全ての項目に同意してください（{agreed.filter(Boolean).length}/{TERMS.length}）
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-gray-900 border border-yellow-400/30 rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-yellow-400">応募フォーム</h3>
            <div>
              <label className="block text-sm text-gray-400 mb-1">お名前 <span className="text-red-400">*</span></label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                placeholder="山田 太郎"
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">メールアドレス <span className="text-red-400">*</span></label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="example@email.com"
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400"
              />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-400 text-black font-bold py-4 rounded-xl hover:bg-yellow-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '送信中...' : '抽選に応募する'}
            </button>
          </form>
        )}

        {/* フッター */}
        <div className="mt-12 text-center">
          <a href="/admin" className="text-xs text-gray-600 hover:text-gray-400 transition-colors">管理者ログイン</a>
        </div>
      </div>
    </div>
  )
}
