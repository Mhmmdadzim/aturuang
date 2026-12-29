
import { useState } from 'react'
import { Calculator, CalendarDays, Wallet, Target } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'

const getCurrency = () =>
  localStorage.getItem('aturuang-currency') || 'IDR'

const SavingsCalculator = () => {
  const { isEnglish } = useLanguage()

  const [target, setTarget] = useState('500000000')
  const [saved, setSaved] = useState('0')
  const [years, setYears] = useState('15')

  const currency = getCurrency()

  const money = (value) =>
    new Intl.NumberFormat(
      isEnglish ? 'en-US' : 'id-ID',
      {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }
    ).format(value || 0)

  const targetAmount = Math.max(0, Number(target) || 0)
  const savedAmount = Math.max(0, Number(saved) || 0)
  const yearAmount = Math.max(0, Number(years) || 0)

  const months = yearAmount * 12
  const remaining = Math.max(0, targetAmount - savedAmount)

  const monthly =
    remaining > 0 && months > 0
      ? Math.ceil(remaining / months)
      : 0

  const achieved =
    targetAmount > 0 && savedAmount >= targetAmount

  const valid =
    targetAmount > 0 &&
    yearAmount > 0 &&
    Number.isFinite(targetAmount) &&
    Number.isFinite(savedAmount) &&
    Number.isFinite(yearAmount)

  const text = {
    title: isEnglish
      ? 'Savings Calculator'
      : 'Kalkulator Tabungan',
    subtitle: isEnglish
      ? 'Calculate your monthly savings based on your financial target.'
      : 'Hitung kebutuhan tabungan bulanan berdasarkan target keuanganmu.',
    target: isEnglish ? 'Target Amount' : 'Target Dana',
    saved: isEnglish ? 'Already Saved' : 'Sudah Terkumpul',
    duration: isEnglish ? 'Saving Duration' : 'Jangka Waktu Menabung',
    years: isEnglish ? 'Years' : 'Tahun',
    months: isEnglish ? 'Months' : 'Bulan',
    remaining: isEnglish ? 'Remaining Target' : 'Sisa Target',
    recommendation: isEnglish
      ? 'You Need to Save Every Month'
      : 'Kamu Perlu Menabung Per Bulan',
    achieved: isEnglish
      ? 'Congratulations! Your target has been achieved.'
      : 'Selamat! Target tabunganmu sudah tercapai.',
    invalid: isEnglish
      ? 'Enter a target amount and a duration greater than zero.'
      : 'Masukkan target dana dan jangka waktu lebih dari nol.',
    note: isEnglish
      ? 'This calculation does not include interest or investment returns.'
      : 'Perhitungan ini belum memperhitungkan bunga atau keuntungan investasi.',
  }

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Calculator size={22} />
        </div>

        <div>
          <h2 className="font-bold text-slate-800">
            {text.title}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {text.subtitle}
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            <Target size={15} className="mr-1 inline text-blue-600" />
            {text.target} ({currency})
          </label>

          <input
            type="number"
            min="1"
            step="1"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="500000000"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            <Wallet size={15} className="mr-1 inline text-blue-600" />
            {text.saved} ({currency})
          </label>

          <input
            type="number"
            min="0"
            step="1"
            value={saved}
            onChange={(e) => setSaved(e.target.value)}
            placeholder="0"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      <div className="mt-5">
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          <CalendarDays size={16} className="mr-1 inline text-blue-600" />
          {text.duration}
        </label>

        <div className="flex items-center gap-3">
          <input
            type="number"
            min="1"
            step="1"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            placeholder="15"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <span className="shrink-0 text-sm font-medium text-slate-500">
            {text.years}
          </span>
        </div>

        <p className="mt-2 text-xs text-slate-400">
          {valid ? `${months.toLocaleString()} ${text.months}` : text.invalid}
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
        <p className="text-xs font-medium text-slate-500">
          {text.remaining}
        </p>

        <h3 className="mt-1 break-words text-2xl font-bold text-slate-900">
          {money(remaining)}
        </h3>

        <div className="mt-4 grid gap-4 border-t border-blue-100 pt-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">{text.saved}</p>
            <p className="mt-1 font-bold text-slate-800">
              {money(savedAmount)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">{text.duration}</p>
            <p className="mt-1 font-bold text-slate-800">
              {yearAmount || 0} {text.years}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-white p-4 shadow-sm">
          <p className="text-sm font-semibold text-blue-700">
            {text.recommendation}
          </p>

          <h3 className="mt-2 break-words text-2xl font-extrabold text-blue-700 sm:text-3xl">
            {valid ? money(monthly) : money(0)}
          </h3>

          <p className="mt-2 text-xs text-slate-500">
            {achieved ? text.achieved : text.note}
          </p>
        </div>
      </div>
    </section>
  )
}

export default SavingsCalculator
