
import { LoaderCircle } from 'lucide-react'

const Loading = ({
  text = 'Memuat data...',
  fullScreen = false,
  size = 'md',
}) => {
  const sizes = {
    sm: 18,
    md: 32,
    lg: 48,
  }

  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      <LoaderCircle
        size={sizes[size] || sizes.md}
        className="animate-spin text-blue-600"
      />

      <p className="text-sm font-medium text-slate-500">
        {text}
      </p>
    </div>
  )

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        {content}
      </div>
    )
  }

  return (
    <div className="flex w-full items-center justify-center py-10">
      {content}
    </div>
  )
}

export default Loading
