import jsPDF from 'jspdf'
import { FormPVData } from '../types'

const COLORS = {
  navy: '#1B3A6B',
  blue: '#2D5FAA',
  orange: '#E8572A',
  lightGray: '#f9fafb',
  darkGray: '#4b5563',
}

const PAPER_WIDTH = 210 // mm (A4)
const PAPER_HEIGHT = 297 // mm

function addLafiaHeader(doc: jsPDF, y: number) {
  // Fond bleu marine
  doc.setFillColor(27, 58, 107)
  doc.rect(0, 0, PAPER_WIDTH, 30, 'F')

  // Texte
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('PV de Réception ECS', 15, 12)

  // Sous-titre
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Opération 0094 - Résidence Georges Dimitrov, Bobigny (93)', 15, 18)
  doc.text('LAFIA SASU | 97 rue des frères Lumières, 93330 Neuilly-sur-Marne', 15, 24)

  // Barre orange
  doc.setDrawColor(232, 87, 42)
  doc.setLineWidth(1)
  doc.line(0, 30, PAPER_WIDTH, 30)

  return y + 35
}

function addIdentification(doc: jsPDF, data: Partial<FormPVData>, y: number) {
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('1. IDENTIFICATION DU LOGEMENT', 15, y)

  y += 8
  const boxWidth = (PAPER_WIDTH - 30) / 2
  const boxHeight = 6

  // Boîte gauche
  doc.setFillColor(249, 250, 251)
  doc.rect(15, y, boxWidth, boxHeight * 6, 'F')

  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  let ty = y + 4
  doc.text('Lot:', 18, ty)
  doc.setFont('helvetica', 'normal')
  doc.text(data.lot || '', 40, ty)

  ty += boxHeight
  doc.setFont('helvetica', 'bold')
  doc.text('Porte:', 18, ty)
  doc.setFont('helvetica', 'normal')
  doc.text(data.porte || '', 40, ty)

  ty += boxHeight
  doc.setFont('helvetica', 'bold')
  doc.text('Étage:', 18, ty)
  doc.setFont('helvetica', 'normal')
  doc.text(data.etage || '', 40, ty)

  // Boîte droite
  const rightX = 15 + boxWidth + 5
  doc.setFillColor(249, 250, 251)
  doc.rect(rightX, y, boxWidth, boxHeight * 6, 'F')

  ty = y + 4
  doc.setFont('helvetica', 'bold')
  doc.text('Adresse:', rightX + 3, ty)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.text(data.adresse || '', rightX + 25, ty)

  ty += boxHeight
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text('Type/Capacité:', rightX + 3, ty)
  doc.setFont('helvetica', 'normal')
  doc.text(`${data.type} / ${data.capacite}L`, rightX + 25, ty)

  ty += boxHeight
  doc.setFont('helvetica', 'bold')
  doc.text('Locataire:', rightX + 3, ty)
  doc.setFont('helvetica', 'normal')
  doc.text(data.locataire || 'N/A', rightX + 25, ty)

  return y + 45
}

function addWorkCompleted(doc: jsPDF, data: Partial<FormPVData>, y: number) {
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('2. TRAVAUX RÉALISÉS', 15, y)

  y += 8
  doc.setFontSize(9)

  const fields = [
    [`Technicien:`, data.technicien || 'N/A'],
    [`N° série:`, data.n_serie || 'N/A'],
    [`Date intervention:`, data.date_intervention || 'N/A'],
    [`Matériel:`, `Thermor DURALIS / Atlantic Zénéo ${data.capacite}L`],
  ]

  fields.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold')
    doc.text(label, 18, y)
    doc.setFont('helvetica', 'normal')
    doc.text(value, 50, y)
    y += 6
  })

  return y + 4
}

function addServices(doc: jsPDF, y: number) {
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('3. PRESTATIONS EXÉCUTÉES', 15, y)

  y += 8
  doc.setFontSize(8)

  const services = [
    '✓ Dépose ancien chauffe-eau',
    '✓ Installation nouveau ballon',
    '✓ Raccordements eau chaude',
    '✓ Raccordements électriques',
    '✓ Tests et mise en service',
    '✓ Mise aux normes garanties',
  ]

  const colWidth = (PAPER_WIDTH - 30) / 2
  services.forEach((service, idx) => {
    const col = idx < 3 ? 0 : 1
    const row = idx % 3
    const x = 18 + col * colWidth
    const ty = y + row * 5
    doc.text(service, x, ty)
  })

  return y + 20
}

function addDecision(doc: jsPDF, data: Partial<FormPVData>, y: number) {
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('4. DÉCISION DE RÉCEPTION', 15, y)

  y += 8
  doc.setFontSize(9)

  const decision = data.decision_reception
  if (decision === 'ok') {
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(34, 197, 94)
    doc.text('✓ RÉCEPTION SANS RÉSERVES', 18, y)
  } else if (decision === 'avec_reserves') {
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(202, 138, 4)
    doc.text('⚠ RÉCEPTION AVEC RÉSERVES', 18, y)
    y += 6
    doc.setTextColor(0, 0, 0)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.text(`Réserves: ${data.reserves || 'N/A'}`, 18, y)
    y += 4
    doc.text(`Délai de levée: ${data.delai_reserves || 'N/A'}`, 18, y)
  } else {
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(239, 68, 68)
    doc.text('❌ RÉCEPTION REFUSÉE/DIFFÉRÉE', 18, y)
  }

  return y + 15
}

function addSignatures(doc: jsPDF, data: Partial<FormPVData>, y: number) {
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('5. SIGNATURES', 15, y)

  y += 8

  // Signature technicien
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text('Signature Technicien:', 18, y)

  if (data.signature_technicien) {
    const imgWidth = 40
    const imgHeight = 20
    doc.addImage(data.signature_technicien, 'PNG', 18, y + 4, imgWidth, imgHeight)
    y += imgHeight + 6
  } else {
    y += 10
  }

  // Signature locataire
  doc.text('Signature Locataire / MOA:', 18, y)

  if (data.signature_locataire) {
    const imgWidth = 40
    const imgHeight = 20
    doc.addImage(data.signature_locataire, 'PNG', 18, y + 4, imgWidth, imgHeight)
    y += imgHeight + 6
  }

  return y + 5
}

function addPhotos(doc: jsPDF, data: Partial<FormPVData>, y: number) {
  if (!data.photos || data.photos.length === 0) {
    return y
  }

  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('6. PHOTOGRAPHIES', 15, y)

  y += 8

  const photoWidth = (PAPER_WIDTH - 30) / 2 - 2
  const photoHeight = 50

  data.photos.forEach((photo, idx) => {
    const col = idx % 2
    const row = Math.floor(idx / 2)
    const x = 15 + col * (photoWidth + 4)
    const py = y + row * (photoHeight + 10)

    // Fond
    doc.setFillColor(249, 250, 251)
    doc.rect(x, py, photoWidth, photoHeight, 'F')

    // Image
    try {
      doc.addImage(photo.data, 'JPEG', x + 2, py + 2, photoWidth - 4, photoHeight - 12)
    } catch (e) {
      console.error('Photo add error:', e)
    }

    // Label
    doc.setFontSize(7)
    doc.setFont('helvetica', 'bold')
    const labelY = py + photoHeight - 3
    const labelText = photo.label === 'avant' ? 'AVANT' : 'APRÈS'
    doc.text(labelText, x + 2, labelY)
  })

  return y + Math.ceil(data.photos.length / 2) * 60 + 10
}

function addFooter(doc: jsPDF) {
  doc.setFontSize(7)
  doc.setTextColor(107, 114, 128)
  const pageCount = doc.internal.pages.length - 1

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    const pageHeight = doc.internal.pageSize.getHeight()
    doc.text(
      `Page ${i}/${pageCount} - Généré le ${new Date().toLocaleDateString('fr-FR')}`,
      15,
      pageHeight - 8
    )
  }

  // Mention légale dernière page
  doc.setPage(pageCount)
  doc.setFontSize(6)
  doc.setTextColor(27, 58, 107)
  const legalText =
    'Les garanties découlant des articles 1792, 1792-2 et 1792-3 du Code Civil courent à compter de la signature du présent PV.'
  doc.text(legalText, 15, doc.internal.pageSize.getHeight() - 15, {
    maxWidth: PAPER_WIDTH - 30,
    align: 'center',
  })
}

export const pdfGenerator = {
  generatePV: (data: Partial<FormPVData>): string => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    let y = 5

    y = addLafiaHeader(doc, y)
    y = addIdentification(doc, data, y)

    if (y > 200) {
      doc.addPage()
      y = 15
    }

    y = addWorkCompleted(doc, data, y)
    y = addServices(doc, y)
    y = addDecision(doc, data, y)

    if (y > 200) {
      doc.addPage()
      y = 15
    }

    y = addSignatures(doc, data, y)

    if (y > 200) {
      doc.addPage()
      y = 15
    }

    if (data.photos && data.photos.length > 0) {
      doc.addPage()
      addPhotos(doc, data, 15)
    }

    addFooter(doc)

    return doc.output('dataurlstring')
  },

  downloadPDF: (dataUrl: string, filename: string) => {
    const link = document.createElement('a')
    link.href = dataUrl
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  },

  getPDFBase64: (dataUrl: string): string => {
    return dataUrl.replace(/^data:application\/pdf;base64,/, '')
  },

  generateFilename: (data: Partial<FormPVData>): string => {
    const date = new Date().toISOString().split('T')[0]
    return `PV_ECS_${data.lot}_Porte${data.porte}_${date}.pdf`
  },
}
