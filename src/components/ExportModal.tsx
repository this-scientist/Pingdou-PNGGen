import { X } from 'lucide-react'

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
  onExportPNG: () => void
  onExportPDF: () => void
}

export default function ExportModal({ isOpen, onClose, onExportPNG, onExportPDF }: ExportModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-80 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">导出</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => {
              onExportPNG()
              onClose()
            }}
            className="w-full py-3 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
          >
            <span>导出 PNG</span>
          </button>
          
          <button
            onClick={() => {
              onExportPDF()
              onClose()
            }}
            className="w-full py-3 px-4 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors flex items-center justify-center gap-2"
          >
            <span>导出 PDF</span>
          </button>
        </div>
      </div>
    </div>
  )
}
