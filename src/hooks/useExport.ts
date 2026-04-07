import { useCallback } from 'react'
import { jsPDF } from 'jspdf'
import { artkalColors } from '../data/artkalColors'

const CELL_SIZE = 10

export function useExport() {
  const exportPDF = useCallback((
    pixels: (number | null)[][],
    width: number,
    height: number
  ) => {
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const margin = 15
    const contentWidth = pageWidth - margin * 2
    const contentHeight = pageHeight - margin * 2 - 30 // 留出图例空间

    // 计算每页网格尺寸
    const cellsPerRow = Math.floor(contentWidth / CELL_SIZE)
    const cellsPerCol = Math.floor(contentHeight / CELL_SIZE)
    const pagesX = Math.ceil(width / cellsPerRow)
    const pagesY = Math.ceil(height / cellsPerCol)

    // 统计颜色
    const counts: Record<number, number> = {}
    let total = 0
    pixels.forEach(row => {
      row.forEach(colorIndex => {
        if (colorIndex !== null) {
          counts[colorIndex] = (counts[colorIndex] || 0) + 1
          total++
        }
      })
    })

    // 添加首页 - 统计信息
    pdf.setFontSize(20)
    pdf.text('Perler Studio - 拼豆图', pageWidth / 2, 25, { align: 'center' })
    
    pdf.setFontSize(12)
    pdf.text(`尺寸: ${width} × ${height}`, margin, 40)
    pdf.text(`总拼豆数: ${total.toLocaleString()}`, margin, 48)
    pdf.text(`使用颜色数: ${Object.keys(counts).length}`, margin, 56)

    // 添加图例页
    pdf.addPage()
    pdf.setFontSize(16)
    pdf.text('颜色对照表', margin, 20)

    let yPos = 30
    const colWidth = contentWidth / 2
    let col = 0

    const sortedColors = Object.entries(counts)
      .map(([index, count]) => ({
        color: artkalColors[parseInt(index)],
        count,
      }))
      .filter(item => item.color)
      .sort((a, b) => b.count - a.count)

    sortedColors.forEach(({ color, count }) => {
      if (yPos > pageHeight - 30) {
        yPos = 20
        col = 1
      }

      const xPos = margin + col * colWidth

      // 颜色方块
      pdf.setFillColor(color!.hex)
      pdf.rect(xPos, yPos, 5, 5, 'F')

      // 边框
      pdf.setDrawColor(0)
      pdf.rect(xPos, yPos, 5, 5, 'S')

      // 文字
      pdf.setFontSize(8)
      pdf.text(`${color!.name} (${color!.id}): ${count}`, xPos + 7, yPos + 4)

      yPos += 8
      if (yPos > 28 && col === 0) {
        yPos = 30
        col = 1
      }
    })

    // 添加网格图页面
    for (let py = 0; py < pagesY; py++) {
      for (let px = 0; px < pagesX; px++) {
        pdf.addPage()
        
        const startX = px * cellsPerRow
        const startY = py * cellsPerCol
        const endX = Math.min(startX + cellsPerRow, width)
        const endY = Math.min(startY + cellsPerCol, height)

        // 标题
        pdf.setFontSize(10)
        pdf.text(
          `网格图 (第 ${py * pagesX + px + 1}/${pagesX * pagesY} 页)`,
          pageWidth / 2, 12, { align: 'center' }
        )
        pdf.text(
          `行列: ${startX}-${endX - 1} × ${startY}-${endY - 1}`,
          pageWidth / 2, 18, { align: 'center' }
        )

        // 绘制网格
        const gridStartY = 25
        const gridStartX = margin

        for (let y = startY; y < endY; y++) {
          for (let x = startX; x < endX; x++) {
            const colorIndex = pixels[y]?.[x]
            const cellX = gridStartX + (x - startX) * CELL_SIZE
            const cellY = gridStartY + (y - startY) * CELL_SIZE

            if (colorIndex !== null && colorIndex !== undefined) {
              pdf.setFillColor(artkalColors[colorIndex]?.hex || '#ff00ff')
              pdf.rect(cellX, cellY, CELL_SIZE, CELL_SIZE, 'F')
            }

            pdf.setDrawColor(200)
            pdf.rect(cellX, cellY, CELL_SIZE, CELL_SIZE, 'S')
          }
        }

        // 行号
        pdf.setFontSize(6)
        for (let x = startX; x < endX; x++) {
          if (x % 5 === 0) {
            const cellX = gridStartX + (x - startX) * CELL_SIZE + CELL_SIZE / 2
            pdf.text(String(x), cellX, gridStartY - 2, { align: 'center' })
          }
        }

        // 列号
        for (let y = startY; y < endY; y++) {
          if (y % 5 === 0) {
            const cellY = gridStartY + (y - startY) * CELL_SIZE + CELL_SIZE / 2
            pdf.text(String(y), gridStartX - 2, cellY, { align: 'right' })
          }
        }
      }
    }

    pdf.save(`perler-${width}x${height}.pdf`)
  }, [])

  return { exportPDF }
}
