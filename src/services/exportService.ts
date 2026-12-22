import { formatGapForUnit } from '../lib/measurementUnits'
import { inspectionNarrative } from '../lib/inspectionNarrative'
import type { InspectionFeedback } from '../types/feedback'
import { db } from '../db'
import type {
  InspectionBlob,
  InspectionImage,
  InspectionResult,
  Manhole,
  Project,
  ProjectInspectionSummary,
} from '../types'
import { summaryService } from './summaryService'
import { getPipeSpec } from '../utils'

const DISCLAIMER = 'Guidance only – not a formal adoption assessment.'

interface ExportProjectData {
  optionalFeedback: InspectionFeedback[]
  feedbackInterpretations: Array<{feedbackId:string;result:unknown;createdAt:string}>
  project: Project
  manholes: Manhole[]
  inspectionImages: InspectionImage[]
  inspectionResults: InspectionResult[]
  inspectionBlobs: InspectionBlob[]
  summary: ProjectInspectionSummary
  exportedAt: string
  disclaimer: string
}

interface ExportResultRecord {
  unifiedEvidence?: InspectionResult['unifiedEvidence']
  projectName: string
  manholeId: string
  dateTime: string
  pipeType: string
  pipeDiameterMm: number | null
  numberOfJointsCaptured: number
  gapValueMm: number | null
  gapStatus: string
  userNotes?: string
}

async function loadProjectExportData(projectId: string): Promise<ExportProjectData> {
  const project = await db.projects.get(projectId)
  if (!project) {
    throw new Error(`Project not found: ${projectId}`)
  }

  const manholes = await db.manholes.where('projectId').equals(projectId).sortBy('createdAt')
  const inspectionImages = await db.inspectionImages.where('projectId').equals(projectId).sortBy('orderIndex')
  const inspectionResults = await db.inspectionResults.where('projectId').equals(projectId).toArray()
  const inspectionBlobs: InspectionBlob[] = []

  for (const image of inspectionImages) {
    const blobRecord = await db.inspectionBlobs.get(image.blobKey)
    if (blobRecord) {
      inspectionBlobs.push(blobRecord)
    }
  }

  const optionalFeedback=await db.inspectionFeedback.where('inspectionId').anyOf(inspectionResults.map(r=>r.id)).toArray()
  const feedbackInterpretations=await db.feedbackInterpretations.bulkGet(optionalFeedback.map(r=>r.id))
  return {
    optionalFeedback, feedbackInterpretations:feedbackInterpretations.filter((r):r is NonNullable<typeof r>=>Boolean(r)),
    project,
    manholes,
    inspectionImages,
    inspectionResults,
    inspectionBlobs,
    summary: await summaryService.getProjectSummary(projectId),
    exportedAt: new Date().toISOString(),
    disclaimer: DISCLAIMER,
  }
}

function buildExportResultRecords(data: ExportProjectData): ExportResultRecord[] {
  return data.inspectionResults.map((result) => {
    const manhole = data.manholes.find((item) => item.id === result.manholeId)
    const spec = manhole ? getPipeSpec(manhole.pipeType) : null
    const capturedCount = data.inspectionResults.filter((item) => item.manholeId === result.manholeId).length

    return {
      unifiedEvidence: result.unifiedEvidence,
      projectName: data.project.name,
      manholeId: manhole?.manholeId ?? 'N/A',
      dateTime: result.processedAt,
      pipeType: spec?.label ?? 'N/A',
      pipeDiameterMm: manhole?.pipeDiameterMm ?? null,
      numberOfJointsCaptured: capturedCount,
      gapValueMm: result.finalGapMm,
      gapStatus: result.status,
      userNotes: result.notes ?? '',
    }
  })
}

function createExportFileName(name: string, extension: string): string {
  const safeName =
    name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') ||
    'project'
  return `${safeName}.${extension}`
}

async function createPdfBlob(data: ExportProjectData): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const pdf = await PDFDocument.create()
  let page = pdf.addPage([595, 842])
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const boldFont = await pdf.embedFont(StandardFonts.HelveticaBold)

  let y = 800
  const left = 50

  page.drawText('Pipe Joint Inspection Evidence Report', {
    x: left,
    y,
    size: 18,
    font: boldFont,
    color: rgb(0.04, 0.09, 0.2),
  })

  y -= 32
  const lines = [
    `Project: ${data.project.name}`,
    `Site: ${data.project.siteName ?? 'N/A'}`,
    `Exported: ${data.exportedAt}`,
    `Manholes: ${data.manholes.length}`,
    `Inspections: ${data.inspectionResults.length}`,
    `PASS: ${data.summary.passCount}  REVIEW: ${data.summary.reviewCount}  FAIL: ${data.summary.failCount}`,
  ]

  for (const line of lines) {
    page.drawText(line, {
      x: left,
      y,
      size: 11,
      font,
      color: rgb(0.1, 0.1, 0.1),
    })
    y -= 18
  }

  y -= 12
  page.drawText('Inspection Results', {
    x: left,
    y,
    size: 13,
    font: boldFont,
    color: rgb(0.04, 0.09, 0.2),
  })
  y -= 20

  const paragraph=(value:string)=>{
    const words=value.replace(/[^\x20-\x7e]/g,'?').split(/\s+/);let line=''
    for(const word of [...words,'\n']){
      if(word==='\n'||font.widthOfTextAtSize(`${line} ${word}`,10)>485){
        if(y<65){page=pdf.addPage([595,842]);y=800}
        page.drawText(line,{x:left,y,size:10,font});y-=15;line=''
      }
      if(word!=='\n')line+=(line?' ':'')+word
    }
  }
  for (const result of buildExportResultRecords(data)) {
    const text = [
      `Project name: ${result.projectName}`,
      `Manhole ID: ${result.manholeId}`,
      `Date/time: ${result.dateTime}`,
      `Pipe type: ${result.pipeType}`,
      `Pipe diameter: ${result.pipeDiameterMm ?? 'N/A'} mm`,
      `Number of joints captured: ${result.numberOfJointsCaptured}`,
      `Gap value (mm): ${result.gapValueMm == null ? 'Unavailable' : result.gapValueMm.toFixed(1)}`,
      `Gap status: ${result.gapStatus}`,
      `User notes: ${result.userNotes || 'None'}`,
    ].join(' | ')
    paragraph(text)
    y -= 10

    if (y < 70) {
      page = pdf.addPage([595, 842])
      y = 800
      page.drawText('Inspection Results (continued)', {
        x: left,
        y,
        size: 13,
        font: boldFont,
        color: rgb(0.04, 0.09, 0.2),
      })
      y -= 20
    }
  }

  for (const result of data.inspectionResults) {
    const evidence = result.unifiedEvidence
    if (!evidence) continue
    page = pdf.addPage([595, 842]); y = 800
    const plain = (value: string) => value.replace(/[^\x20-\x7e]/g, '?')
    const paragraphs = [`Unified engineering preview - ${result.jointLabel}`, inspectionNarrative(evidence), evidence.summary,
      `Geometry: ${evidence.joint_measurement.status}. ${formatGapForUnit(result,'mm')}.`,
      `Gemini: ${evidence.gemini.model ?? 'unreported'} - ${evidence.gemini.status}`,
      ...evidence.preliminary_findings.map(f => `${f.label}: ${f.explanation ?? f.status}`),
      ...evidence.disagreements_and_limits]
    for (const paragraph of paragraphs) {
      const words = plain(paragraph).split(/\s+/); let line = ''
      for (const word of [...words, '\n']) {
        if (word === '\n' || font.widthOfTextAtSize(`${line} ${word}`, 10) > 485) {
          if (y < 60) { page = pdf.addPage([595, 842]); y = 800 }
          page.drawText(line, { x: left, y, size: 10, font }); y -= 15; line = ''
        }
        if (word !== '\n') line += (line ? ' ' : '')+word
      }
      y -= 8
    }
    if (evidence.overlay_png_base64) {
      const image = await pdf.embedPng(Uint8Array.from(atob(evidence.overlay_png_base64), c => c.charCodeAt(0)))
      const size = image.scaleToFit(480, 340)
      if (y-size.height < 60) { page = pdf.addPage([595, 842]); y = 800 }
      page.drawImage(image, { x: left, y: y-size.height, width: size.width, height: size.height })
    }
  }
  if(data.optionalFeedback.length){
    page=pdf.addPage([595,842]);y=800
    paragraph('Optional operator feedback - unverified reports, not model predictions or training approvals')
    for(const row of data.optionalFeedback){paragraph(`Inspection ${row.inspectionId}; revision ${row.revision}; ${row.defect||'condition not assessed'}; site measurement ${row.siteMeasuredGapMm==null?'not supplied':String(row.siteMeasuredGapMm)+' mm (operator reported)'}; method ${row.measurementMethod||'not supplied'}. ${row.notes}`);y-=10}
  }
  page.drawText(DISCLAIMER, {
    x: left,
    y: 40,
    size: 10,
    font,
    color: rgb(0.45, 0.1, 0.1),
  })

  const bytes = await pdf.save()
  const normalizedBytes = new Uint8Array(bytes.length)
  normalizedBytes.set(bytes)
  return new Blob([normalizedBytes], { type: 'application/pdf' })
}

export const exportService = {
  async exportJson(projectId: string): Promise<Blob> {
    const data = await loadProjectExportData(projectId)
    const serialized = JSON.stringify(
      {
        disclaimer: data.disclaimer,
        results: buildExportResultRecords(data),
        optionalFeedback:data.optionalFeedback,
        feedbackInterpretations:data.feedbackInterpretations,
      },
      null,
      2,
    )
    return new Blob([serialized], { type: 'application/json' })
  },

  async exportPdf(projectId: string): Promise<Blob> {
    const data = await loadProjectExportData(projectId)
    return createPdfBlob(data)
  },

  async exportEvidenceZip(projectId: string): Promise<Blob> {
    const data = await loadProjectExportData(projectId)
    const { default: JSZip } = await import('jszip')
    const zip = new JSZip()
    const baseName = data.project.name || 'project'

    const jsonBlob = await this.exportJson(projectId)
    const jsonText = await jsonBlob.text()
    zip.file(createExportFileName(baseName, 'json'), jsonText)

    const pdfBlob = await this.exportPdf(projectId)
    zip.file(createExportFileName(baseName, 'pdf'), pdfBlob)

    const imagesFolder = zip.folder('images')
    for (const result of data.inspectionResults) {
      const evidence = result.unifiedEvidence
      if (!evidence) continue
      const folder = zip.folder(`unified/${result.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`)
      folder?.file('report.json', JSON.stringify(evidence, null, 2))
      if (evidence.overlay_png_base64) folder?.file('overlay.png', evidence.overlay_png_base64, { base64: true })
      for (const region of evidence.regions) {
        if (region.mask_png_base64) folder?.file(`mask-${region.region_id}.png`, region.mask_png_base64, { base64: true })
      }
    }
    for (const blobRecord of data.inspectionBlobs) {
      imagesFolder?.file(blobRecord.fileName, blobRecord.blob)
    }

    zip.file('README.txt', `${DISCLAIMER}\n\nExported: ${data.exportedAt}`)

    return zip.generateAsync({ type: 'blob' })
  },
}
