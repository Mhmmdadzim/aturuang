
import {
  Wallet,
  TrendingUp,
  Target,
  PieChart,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
} from 'lucide-react'

import { useState } from 'react'
import { Link } from 'react-router-dom'

const LandingPage = () => {
  const [menuOpen, setMenuOpen] = useState(false)

  const features = [
    {
      icon: Wallet,
      title: 'Kelola Transaksi',
      description:
        'Catat pemasukan dan pengeluaran dengan mudah dalam satu tempat.',
    },
    {
      icon: PieChart,
      title: 'Laporan Keuangan',
      description:
        'Pantau kondisi keuangan melalui grafik dan ringkasan transaksi.',
    },
    {
      icon: Target,
      title: 'Target Tabungan',
      description:
        'Buat target tabungan dan pantau perkembangan pencapaiannya.',
    },
    {
      icon: TrendingUp,
      title: 'Anggaran Bulanan',
      description:
        'Atur batas pengeluaran agar keuangan lebih terencana.',
    },
  ]

  const benefits = [
    'Pencatatan pemasukan dan pengeluaran',
    'Pengelolaan anggaran bulanan',
    'Pemantauan target tabungan',
    'Laporan keuangan berbentuk grafik',
    'Akun pribadi untuk setiap pengguna',
    'Pilihan bahasa Indonesia dan Inggris',
  ]

  return (
    <div className="min-h-screen overflow-hidden bg-white text-slate-900">

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-lg">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">

          <Link to="/" className="flex items-center gap-2">
            <div className="rounded-xl bg-blue-600 p-2 text-white">
              <Wallet size={23} />
            </div>

            <span className="text-xl font-extrabold tracking-tight">
              Atur<span className="text-blue-600">Uang</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#beranda" className="hover:text-blue-600">
              Beranda
            </a>

            <a href="#fitur" className="hover:text-blue-600">
              Fitur
            </a>

            <a href="#tentang" className="hover:text-blue-600">
              Tentang
            </a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Masuk
            </Link>

            <Link
              to="/register"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
            >
              Daftar Gratis
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
            aria-label="Buka menu"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </nav>

        {menuOpen && (
          <div className="space-y-3 border-t border-slate-100 bg-white p-5 md:hidden">
            <a
              href="#beranda"
              onClick={() => setMenuOpen(false)}
              className="block py-2 text-sm font-medium"
            >
              Beranda
            </a>

            <a
              href="#fitur"
              onClick={() => setMenuOpen(false)}
              className="block py-2 text-sm font-medium"
            >
              Fitur
            </a>

            <a
              href="#tentang"
              onClick={() => setMenuOpen(false)}
              className="block py-2 text-sm font-medium"
            >
              Tentang
            </a>

            <Link
              to="/login"
              className="block rounded-xl border border-slate-200 py-3 text-center text-sm font-semibold"
            >
              Masuk
            </Link>

            <Link
              to="/register"
              className="block rounded-xl bg-blue-600 py-3 text-center text-sm font-semibold text-white"
            >
              Daftar Gratis
            </Link>
          </div>
        )}
      </header>

      {/* HERO */}
      <section
        id="beranda"
        className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50"
      >
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">

          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-semibold text-blue-700 shadow-sm">
              <ShieldCheck size={15} />
              Kelola Keuangan Lebih Terencana
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Kendalikan Keuangan,
              <span className="block text-blue-600">
                Atur Masa Depan.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-500 sm:text-lg">
              AturUang membantu kamu mencatat transaksi, mengelola
              anggaran, memantau tabungan, dan memahami kondisi
              keuangan dalam satu aplikasi.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700"
              >
                Mulai Sekarang
                <ArrowRight size={18} />
              </Link>

              <a
                href="#fitur"
                className="rounded-xl border border-slate-200 bg-white px-7 py-4 text-center text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Pelajari Fitur
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5 text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-500" />
                Mudah digunakan
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-500" />
                Data akun pribadi
              </span>
            </div>
          </div>

          {/* DASHBOARD PREVIEW */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-5 rounded-[2rem] bg-blue-200/40 blur-2xl" />

            <div className="relative rounded-3xl border border-white bg-white p-5 shadow-2xl shadow-blue-200/50 sm:p-7">

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">
                    Ringkasan Keuangan
                  </p>

                  <h3 className="mt-1 text-lg font-bold text-slate-800">
                    Dashboard AturUang
                  </h3>
                </div>

                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Wallet size={22} />
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white">
                <p className="text-xs text-blue-100">
                  Total Saldo
                </p>

                <h2 className="mt-2 text-3xl font-extrabold">
                  Rp 8.500.000
                </h2>

                <p className="mt-3 text-xs text-blue-100">
                  Contoh tampilan ringkasan keuangan
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-100 p-4">
                  <div className="flex items-center gap-2 text-green-600">
                    <TrendingUp size={17} />
                    <span className="text-xs font-medium">
                      Pemasukan
                    </span>
                  </div>

                  <p className="mt-3 text-lg font-bold text-slate-800">
                    Rp 10 jt
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 p-4">
                  <div className="flex items-center gap-2 text-red-500">
                    <TrendingUp size={17} className="rotate-180" />
                    <span className="text-xs font-medium">
                      Pengeluaran
                    </span>
                  </div>

                  <p className="mt-3 text-lg font-bold text-slate-800">
                    Rp 1,5 jt
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-slate-100 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-700">
                    Target Tabungan
                  </p>

                  <span className="text-xs font-bold text-blue-600">
                    65%
                  </span>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[65%] rounded-full bg-blue-600" />
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Contoh progres target tabungan
                </p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="fitur" className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
            Fitur AturUang
          </span>

          <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Semua Kebutuhan Keuangan dalam Satu Tempat
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-500">
            Fitur yang dirancang untuk membantu mengatur pemasukan,
            pengeluaran, anggaran, dan tujuan finansial.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-100 hover:shadow-xl hover:shadow-blue-100/50"
              >
                <div className="inline-flex rounded-xl bg-blue-50 p-4 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <Icon size={25} />
                </div>

                <h3 className="mt-5 font-bold text-slate-800">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* ABOUT */}
      <section
        id="tentang"
        className="bg-slate-50 px-6 py-20 lg:px-8"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Tentang AturUang
            </span>

            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
              Kebiasaan Finansial yang Lebih Baik Dimulai dari
              Pencatatan.
            </h2>

            <p className="mt-5 text-sm leading-8 text-slate-500">
              AturUang merupakan aplikasi pengelolaan keuangan
              pribadi yang membantu pengguna memahami aliran
              uang, membuat perencanaan anggaran, dan memantau
              tujuan tabungan.
            </p>

            <p className="mt-4 text-sm leading-8 text-slate-500">
              Dengan informasi yang tersusun, pengguna dapat
              mengevaluasi kebiasaan pengeluaran dan membuat
              keputusan keuangan secara lebih terencana.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">
            <h3 className="text-xl font-bold text-slate-800">
              Yang bisa kamu lakukan
            </h3>

            <div className="mt-6 space-y-4">
              {benefits.map((benefit) => (
                <div
                  key={benefit}
                  className="flex items-center gap-3"
                >
                  <CheckCircle2
                    size={19}
                    className="shrink-0 text-green-500"
                  />

                  <span className="text-sm text-slate-600">
                    {benefit}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 px-7 py-14 text-center text-white shadow-2xl shadow-blue-200 sm:px-12">
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Mulai Atur Keuanganmu Hari Ini
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-blue-100">
            Bangun kebiasaan finansial yang lebih baik dengan
            mencatat, merencanakan, dan mengevaluasi keuangan.
          </p>

          <Link
            to="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-blue-700 transition hover:-translate-y-1 hover:bg-blue-50"
          >
            Buat Akun Gratis
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-100 bg-white px-6 py-8 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">

          <Link to="/" className="flex items-center gap-2">
            <div className="rounded-lg bg-blue-600 p-2 text-white">
              <Wallet size={18} />
            </div>

            <span className="font-extrabold text-slate-800">
              Atur<span className="text-blue-600">Uang</span>
            </span>
          </Link>

          <p className="text-center text-xs text-slate-400">
            © {new Date().getFullYear()} AturUang. All rights reserved.
          </p>

        </div>
      </footer>

    </div>
  )
}

export default LandingPage
