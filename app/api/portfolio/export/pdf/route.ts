import { NextResponse } from 'next/server'
import PDFDocument from 'pdfkit'
import { DEMO_TRADES, formatPairPrice } from '@/lib/demo-data'

export async function GET() {
  try {
    const trades = DEMO_TRADES.map((t, i) => ({
      mt5_ticket: 500001 + i,
      pair: t.pair,
      direction: t.direction,
      lots: t.lots,
      open_price: t.open_price,
      close_price: t.close_price ?? t.open_price,
      pnl_usd: t.pnl_usd ?? 0,
      pnl_r: t.pnl_r ?? 0,
      opened_at: t.opened_at,
    }))

    const totalTrades = trades.length
    const wins = trades.filter(t => (t.pnl_usd ?? 0) > 0)
    const winRate = totalTrades > 0 ? (wins.length / totalTrades) * 100 : 0
    const totalPnl = trades.reduce((s, t) => s + (t.pnl_usd ?? 0), 0)
    const avgRR = totalTrades > 0 ? trades.reduce((s, t) => s + (t.pnl_r ?? 0), 0) / totalTrades : 0

    const doc = new PDFDocument({ margin: 50 })
    
    // Gather chunks into a buffer array
    const chunks: Buffer[] = []
    doc.on('data', (chunk) => chunks.push(chunk))

    const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
      doc.on('end', () => {
        resolve(Buffer.concat(chunks))
      })
      doc.on('error', (err) => reject(err))

      // PDF Styling - Clean Vercel inspired print design
      doc.fillColor('#171717')
         .fontSize(24)
         .text('AURIC PRO', { continued: true })
         .fillColor('#888888')
         .fontSize(14)
         .text('  PORTFOLIO TRADE HISTORY', { align: 'right' })
      
      doc.strokeColor('#ebebeb')
         .lineWidth(1)
         .moveTo(50, 80)
         .lineTo(550, 80)
         .stroke()

      doc.moveDown(2)
      doc.fillColor('#171717')
         .fontSize(16)
         .text('Performance Summary')
      
      doc.moveDown(0.5)
      doc.fontSize(10)
         .fillColor('#4d4d4d')
         .text(`Report Generated: ${new Date().toLocaleString()}`)
         .text(`Total Closed Trades: ${totalTrades}`)
         .text(`Win Rate: ${winRate.toFixed(2)}%`)
         .text(`Average Risk-to-Reward: ${avgRR.toFixed(2)} R`)
         .text(`Total Net Profit/Loss: $${totalPnl.toFixed(2)} USD`)
      
      doc.moveDown(2)
      doc.fontSize(14)
         .fillColor('#171717')
         .text('Closed Trade Logs')
      doc.moveDown(0.5)

      // Simple Table layout
      const tableTop = 230
      const colWidths = {
        ticket: 80,
        pair: 70,
        dir: 50,
        lots: 50,
        open: 70,
        close: 70,
        pnl: 110
      }

      // Draw headers
      doc.fontSize(9).fillColor('#171717')
      let currentX = 50
      doc.text('Ticket', currentX, tableTop)
      currentX += colWidths.ticket
      doc.text('Pair', currentX, tableTop)
      currentX += colWidths.pair
      doc.text('Dir', currentX, tableTop)
      currentX += colWidths.dir
      doc.text('Lots', currentX, tableTop)
      currentX += colWidths.lots
      doc.text('Open', currentX, tableTop)
      currentX += colWidths.open
      doc.text('Close', currentX, tableTop)
      currentX += colWidths.close
      doc.text('Net Profit', currentX, tableTop)

      // Draw header line
      doc.strokeColor('#ebebeb')
         .moveTo(50, tableTop + 15)
         .lineTo(550, tableTop + 15)
         .stroke()

      doc.fillColor('#4d4d4d')
      // Slice top 20 trades to prevent overflow on simple 1-page layout
      trades.slice(0, 20).forEach((t, i) => {
        const y = tableTop + 25 + (i * 20)
        let cx = 50
        doc.text(String(t.mt5_ticket), cx, y)
        cx += colWidths.ticket
        doc.text(String(t.pair), cx, y)
        cx += colWidths.pair
        doc.text(String(t.direction), cx, y)
        cx += colWidths.dir
        doc.text(String(t.lots), cx, y)
        cx += colWidths.lots
        doc.text(formatPairPrice(t.open_price, t.pair), cx, y)
        cx += colWidths.open
        doc.text(formatPairPrice(t.close_price, t.pair), cx, y)
        cx += colWidths.close
        
        const pnl = Number(t.pnl_usd ?? 0)
        const isProfit = pnl >= 0
        const pnlText = `${isProfit ? '+' : '-'}$${Math.abs(pnl).toFixed(2)}`
        
        doc.fillColor(isProfit ? '#0070f3' : '#ee0000')
           .text(pnlText, cx, y)
           .fillColor('#4d4d4d')
      })

      // Add footer notes
      doc.fontSize(8)
         .fillColor('#888888')
         .text('AURIC PRO - Algorithmic Strategy Execution System Report.', 50, 700, { align: 'center' })

      doc.end()
    })

    return new Response(pdfBuffer as unknown as ArrayBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="auric_portfolio_report.pdf"'
      }
    })
  } catch (err: any) {
    return NextResponse.json({ error: `Failed to generate PDF document: ${err.message}` }, { status: 500 })
  }
}
