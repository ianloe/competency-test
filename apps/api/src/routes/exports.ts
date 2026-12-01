import fs from 'node:fs';
import path from 'node:path';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import PDFDocument from 'pdfkit';
import { NON_PUNITIVE_NOTICE } from '@competency/shared';
import { getPool } from '../db/pool.js';
import { requireAuth, requireAnyRole } from '../auth.js';
import { recordAudit } from '../audit.js';
import { buildIndividualReportData, redactSelfRatingsIfBlind } from './reports.js';
import { buildOrgDashboardData } from './dashboards.js';
import { csvCell } from '../utils/csv.js';

const ExportBodySchema = z.object({ format: z.enum(['pdf', 'csv']).default('pdf') }).strict();
const UuidParamSchema = z.string().uuid();

function getExportDir(): string {
  const dir = process.env.EXPORT_STORAGE_DIR || path.resolve(process.cwd(), 'data/exports');
  fs.mkdirSync(dir, { recursive: true });
  return path.resolve(dir);
}

function resolveContainedExportPath(filePath: string): string {
  const baseDir = getExportDir();
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new Error('EXPORT_PATH_OUTSIDE_BASE');
  }
  return resolved;
}

async function generatePdfBuffer(buildFn: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48, bufferPages: true });
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    buildFn(doc);
    doc.end();
  });
}

function ensureSpace(doc: PDFKit.PDFDocument, neededHeight: number): void {
  if (doc.y + neededHeight > doc.page.height - 55) {
    doc.addPage();
  }
}

function drawNoticeBanner(doc: PDFKit.PDFDocument, text: string): void {
  const startY = doc.y;
  const width = doc.page.width - 96;
  const textHeight = doc.fontSize(8.5).heightOfString(`Development Use Notice: ${text}`, {
    width: width - 20,
    lineGap: 3
  });
  const boxHeight = textHeight + 16;

  doc.save();
  doc.roundedRect(48, startY, width, boxHeight, 4).fillAndStroke('#e8f1fa', '#b6d4f0');
  doc
    .fillColor('#0c3b66')
    .font('Helvetica-Bold')
    .fontSize(8.5)
    .text('Development Use Notice: ', 58, startY + 8, { continued: true, width: width - 20, lineGap: 3 })
    .font('Helvetica')
    .text(text, { lineGap: 3 });
  doc.restore();
  doc.y = startY + boxHeight + 14;
}

function drawSpiderChart(
  doc: PDFKit.PDFDocument,
  rows: {
    competencyName: string;
    targetLevel: number;
    effectiveAssessedLevel: number | null;
    managerRating: number | null;
  }[]
): void {
  if (rows.length < 3) return;

  const chartBlockHeight = 290;
  ensureSpace(doc, chartBlockHeight);

  const cx = doc.page.width / 2;
  const cy = doc.y + 132;
  const radius = 92;
  const n = rows.length;

  const pointAt = (idx: number, level: number) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    const r = (level / 4) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle)
    };
  };

  doc.save();

  // Concentric grid rings (levels 1 to 4)
  for (const lvl of [1, 2, 3, 4]) {
    doc.lineWidth(0.75).strokeColor('#d0d7de');
    rows.forEach((_, i) => {
      const p = pointAt(i, lvl);
      if (i === 0) doc.moveTo(p.x, p.y);
      else doc.lineTo(p.x, p.y);
    });
    doc.closePath().stroke();
    const topPt = pointAt(0, lvl);
    doc.font('Helvetica').fontSize(6.5).fillColor('#57606a').text(`L${lvl}`, topPt.x + 4, topPt.y - 4);
  }

  // Radial spokes + perimeter labels
  rows.forEach((r, i) => {
    const outer = pointAt(i, 4);
    doc.lineWidth(0.75).strokeColor('#d0d7de').moveTo(cx, cy).lineTo(outer.x, outer.y).stroke();

    const lblPt = pointAt(i, 4.95);
    const shortName = r.competencyName.length > 20 ? r.competencyName.slice(0, 18) + '...' : r.competencyName;
    const labelW = 76;
    doc
      .font('Helvetica')
      .fontSize(6.8)
      .fillColor('#333b44')
      .text(shortName, lblPt.x - labelW / 2, lblPt.y - 6, {
        width: labelW,
        align: 'center'
      });
  });

  // Target polygon (dashed amber + square markers)
  doc.lineWidth(1.5).strokeColor('#9a6700').dash(4, { space: 3 });
  rows.forEach((r, i) => {
    const p = pointAt(i, r.targetLevel);
    if (i === 0) doc.moveTo(p.x, p.y);
    else doc.lineTo(p.x, p.y);
  });
  doc.closePath().stroke();
  doc.undash();

  rows.forEach((r, i) => {
    const p = pointAt(i, r.targetLevel);
    doc.rect(p.x - 2.5, p.y - 2.5, 5, 5).fill('#9a6700');
  });

  // Assessed polygon (solid deep blue + translucent fill + circle markers)
  doc.lineWidth(2).strokeColor('#0f4c81').fillColor('#0f4c81').fillOpacity(0.14);
  rows.forEach((r, i) => {
    const p = pointAt(i, r.effectiveAssessedLevel ?? 0);
    if (i === 0) doc.moveTo(p.x, p.y);
    else doc.lineTo(p.x, p.y);
  });
  doc.closePath().fillAndStroke();

  doc.fillOpacity(1);
  rows.forEach((r, i) => {
    const p = pointAt(i, r.effectiveAssessedLevel ?? 0);
    doc.circle(p.x, p.y, 3).fill('#0f4c81');
  });

  // Manager Rating polygon (dotted green + diamond markers)
  const hasManagerRatings = rows.some((r) => r.managerRating !== null);
  if (hasManagerRatings) {
    doc.lineWidth(1.5).strokeColor('#1a7f37').dash(2, { space: 2 });
    rows.forEach((r, i) => {
      const p = pointAt(i, r.managerRating ?? 0);
      if (i === 0) doc.moveTo(p.x, p.y);
      else doc.lineTo(p.x, p.y);
    });
    doc.closePath().stroke();
    doc.undash();

    rows.forEach((r, i) => {
      const p = pointAt(i, r.managerRating ?? 0);
      doc
        .moveTo(p.x, p.y - 3.5)
        .lineTo(p.x + 3.5, p.y)
        .lineTo(p.x, p.y + 3.5)
        .lineTo(p.x - 3.5, p.y)
        .closePath()
        .fill('#1a7f37');
    });
  }

  doc.restore();

  // Legend
  const legendY = cy + radius + 34;
  const pageW = doc.page.width - 96;
  if (hasManagerRatings) {
    const colW = pageW / 3;
    doc.font('Helvetica-Bold').fontSize(8).fillColor('#0f4c81');
    doc.text('Solid + circles: Assessed', 48, legendY, { width: colW, align: 'center' });
    doc.fillColor('#1a7f37');
    doc.text('Dotted + diamonds: Manager', 48 + colW, legendY, { width: colW, align: 'center' });
    doc.fillColor('#9a6700');
    doc.text('Dashed + squares: Target', 48 + colW * 2, legendY, { width: colW, align: 'center' });
  } else {
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#0f4c81');
    doc.text('Solid line + circles: Assessed Level', 48, legendY, {
      width: pageW / 2,
      align: 'right'
    });
    doc.fillColor('#9a6700');
    doc.text('   |   Dashed line + squares: Target Level', 48 + pageW / 2, legendY, {
      width: pageW / 2,
      align: 'left'
    });
  }

  doc.y = legendY + 22;
}

function drawTableHeader(
  doc: PDFKit.PDFDocument,
  columns: { label: string; x: number; width: number; align?: 'left' | 'center' | 'right' }[]
): void {
  const y = doc.y;
  const totalW = doc.page.width - 96;
  doc.save();
  doc.rect(48, y, totalW, 22).fill('#0f4c81');
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(8.2);
  for (const col of columns) {
    doc.text(col.label, col.x + 4, y + 7, { width: col.width - 8, align: col.align || 'left' });
  }
  doc.restore();
  doc.y = y + 22;
}

export async function registerExportRoutes(app: FastifyInstance): Promise<void> {
  app.post('/api/exports/individual/:assignmentId', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { assignmentId } = request.params as { assignmentId: string };
    if (!UuidParamSchema.safeParse(assignmentId).success) {
      return reply.code(400).send({ error: 'Invalid assignmentId.' });
    }
    const parsedBody = ExportBodySchema.safeParse(request.body ?? {});
    if (!parsedBody.success) {
      return reply.code(400).send({ error: 'Invalid export format.' });
    }
    const { format } = parsedBody.data;

    const rawReport = await buildIndividualReportData(assignmentId);
    if (!rawReport) return reply.code(404).send({ error: 'Report not found.' });

    const user = request.currentUser!;
    const isSelf = rawReport.userId === user.id;
    const isDirectManager = user.accessRoles.includes('manager') && rawReport.managerId === user.id;
    const isAdmin = user.accessRoles.includes('admin');
    if (!isSelf && !isDirectManager && !isAdmin) {
      return reply.code(403).send({ error: 'Access denied.' });
    }
    const report = isDirectManager && !isSelf && !isAdmin ? redactSelfRatingsIfBlind(rawReport) : rawReport;

    const pool = getPool();
    const jobRes = await pool.query<{ id: string }>(
      `INSERT INTO export_jobs (requested_by, export_type, scope_json, status)
       VALUES ($1, $2, $3, 'pending') RETURNING id`,
      [user.id, `individual_${format}`, JSON.stringify({ assignmentId })]
    );
    const jobId = jobRes.rows[0].id;
    const filename = `individual-report-${jobId}.${format}`;
    const filePath = resolveContainedExportPath(path.join(getExportDir(), filename));

    if (format === 'csv') {
      const safeStaff = report.staffName.replace(/[\r\n]+/g, ' ').replace(/^[=+\-@]/, "'$&");
      const lines = [
        `# ${NON_PUNITIVE_NOTICE}`,
        `# Staff: ${safeStaff} | Cycle: ${report.cycleName} | Framework v${report.frameworkVersionNumber}`,
        'Tier,Competency,Target,TestLevel_Indicative,TestPct,SelfRating,ManagerRating,Gap,DivergenceFlag'
      ];
      for (const r of report.rows) {
        lines.push(
          [
            r.tier,
            r.competencyName,
            r.targetLevel,
            r.testLevel ?? '',
            r.testPercentage ?? '',
            r.selfRating ?? '',
            r.managerRating ?? '',
            r.gap ?? '',
            r.divergenceFlag ? 'YES' : 'NO'
          ]
            .map(csvCell)
            .join(',')
        );
      }
      fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
    } else {
      const pdfBuf = await generatePdfBuffer((doc) => {
        // Header
        doc.font('Helvetica-Bold').fontSize(18).fillColor('#0f4c81').text('Individual Competency Report');
        doc.moveDown(0.3);
        doc
          .font('Helvetica')
          .fontSize(9.5)
          .fillColor('#57606a')
          .text(`${report.cycleName}  |  Framework v${report.frameworkVersionNumber}  |  Generated ${new Date().toISOString().slice(0, 10)}`);
        doc.moveDown(0.8);

        drawNoticeBanner(doc, NON_PUNITIVE_NOTICE);

        // Profile summary card
        const metaY = doc.y;
        const pageW = doc.page.width - 96;
        doc.save();
        doc.roundedRect(48, metaY, pageW, 54, 4).fillAndStroke('#f6f8fa', '#d0d7de');
        doc.fillColor('#1f2328').font('Helvetica-Bold').fontSize(9.5).text(`Staff Member: `, 60, metaY + 11, { continued: true });
        doc.font('Helvetica').text(`${report.staffName} (${report.departmentFunction})`);
        doc.font('Helvetica-Bold').text(`Roles: `, 60, metaY + 29, { continued: true });
        doc
          .font('Helvetica')
          .text(
            `Primary: ${report.primaryRoleName || 'None'}${report.secondaryRoleName ? `  |  Secondary: ${report.secondaryRoleName}` : ''}`
          );
        doc.restore();
        doc.y = metaY + 70;

        // Spider / Radar Chart
        doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f4c81').text('Assessed vs Target Competency Profile');
        doc.moveDown(0.3);
        drawSpiderChart(doc, report.rows);

        // Three-signal table
        ensureSpace(doc, 90);
        doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f4c81').text('Three-Signal Gap Summary');
        doc.moveDown(0.2);
        doc
          .font('Helvetica')
          .fontSize(8.5)
          .fillColor('#57606a')
          .text(
            'Knowledge test, self-rating and manager rating are shown separately. Results from 5 questions per competency are indicative.',
            { lineGap: 3 }
          );
        doc.moveDown(0.6);

        const cols = [
          { label: 'Tier', x: 48, width: 52 },
          { label: 'Competency', x: 100, width: 175 },
          { label: 'Target', x: 275, width: 42, align: 'center' as const },
          { label: 'Test (Ind.)', x: 317, width: 56, align: 'center' as const },
          { label: 'Self', x: 373, width: 38, align: 'center' as const },
          { label: 'Mgr', x: 411, width: 38, align: 'center' as const },
          { label: 'Gap', x: 449, width: 42, align: 'center' as const },
          { label: 'Flags', x: 491, width: 56 }
        ];

        drawTableHeader(doc, cols);

        report.rows.forEach((r, idx) => {
          const compText = r.competencyName;
          const textH = doc.font('Helvetica').fontSize(8.2).heightOfString(compText, {
            width: cols[1].width - 8,
            lineGap: 2.5
          });
          const rowH = Math.max(22, textH + 10);

          if (doc.y + rowH > doc.page.height - 55) {
            doc.addPage();
            drawTableHeader(doc, cols);
          }

          const ry = doc.y;
          if (idx % 2 === 1) {
            doc.save();
            doc.rect(48, ry, pageW, rowH).fill('#f6f8fa');
            doc.restore();
          }

          doc.save();
          doc.strokeColor('#e5e9f0').lineWidth(0.5).moveTo(48, ry + rowH).lineTo(48 + pageW, ry + rowH).stroke();
          doc.restore();

          const flags: string[] = [];
          if (r.divergenceFlag) flags.push('Diff>=2');
          if (r.isLevel4Validated) flags.push('L4 Val.');

          doc.font('Helvetica').fontSize(8.2).fillColor('#1f2328');
          doc.text(r.tier === 'core' ? 'Core' : 'Vertical', cols[0].x + 4, ry + 5, { width: cols[0].width - 8 });
          doc.text(compText, cols[1].x + 4, ry + 5, { width: cols[1].width - 8, lineGap: 2.5 });
          doc.text(`L${r.targetLevel}`, cols[2].x + 4, ry + 5, { width: cols[2].width - 8, align: 'center' });
          doc.text(
            r.testLevel !== null ? `L${r.testLevel} (${r.testPercentage?.toFixed(0)}%)` : 'N/A',
            cols[3].x + 2,
            ry + 5,
            { width: cols[3].width - 4, align: 'center' }
          );
          doc.text(r.selfRating !== null ? `L${r.selfRating}` : '-', cols[4].x + 4, ry + 5, {
            width: cols[4].width - 8,
            align: 'center'
          });
          doc.text(r.managerRating !== null ? `L${r.managerRating}` : '-', cols[5].x + 4, ry + 5, {
            width: cols[5].width - 8,
            align: 'center'
          });

          const gapColor = r.gap !== null && r.gap > 0 ? '#a40e26' : '#116329';
          doc
            .font('Helvetica-Bold')
            .fillColor(gapColor)
            .text(r.gap !== null ? (r.gap > 0 ? `+${r.gap}` : String(r.gap)) : '-', cols[6].x + 4, ry + 5, {
              width: cols[6].width - 8,
              align: 'center'
            });

          doc
            .font('Helvetica')
            .fillColor('#735c0f')
            .text(flags.join(', ') || '-', cols[7].x + 4, ry + 5, { width: cols[7].width - 8 });

          doc.y = ry + rowH;
        });

        doc.x = 48;

        // Strengths
        if (report.strengths.length > 0) {
          doc.moveDown(1.2);
          ensureSpace(doc, 80);
          doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f4c81').text('Strengths', 48, doc.y, { width: pageW });
          doc.moveDown(0.4);
          doc.font('Helvetica').fontSize(9.5).fillColor('#1f2328');
          for (const s of report.strengths) {
            ensureSpace(doc, 24);
            doc.text(
              `- ${s.competencyName} (Assessed L${s.effectiveAssessedLevel} vs Target L${s.targetLevel})`,
              48,
              doc.y,
              { width: pageW, lineGap: 4 }
            );
            doc.moveDown(0.25);
          }
        }

        // Top 3 Priorities
        if (report.topPriorities.length > 0) {
          doc.moveDown(1);
          ensureSpace(doc, 90);
          doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f4c81').text('Top 3 Development Priorities', 48, doc.y, { width: pageW });
          doc.moveDown(0.4);
          report.topPriorities.forEach((p, idx) => {
            ensureSpace(doc, 40);
            doc
              .font('Helvetica-Bold')
              .fontSize(9.5)
              .fillColor('#1f2328')
              .text(`${idx + 1}. ${p.competencyName} (Gap: ${p.gap} level${p.gap > 1 ? 's' : ''})`, 48, doc.y, {
                width: pageW,
                lineGap: 3
              });
            doc
              .font('Helvetica')
              .fontSize(9)
              .fillColor('#57606a')
              .text(p.suggestedAction, 62, doc.y, { width: pageW - 14, lineGap: 3.5 });
            doc.moveDown(0.45);
          });
        }

        // Written Scenarios
        if (report.writtenScenarios.length > 0) {
          doc.moveDown(1);
          ensureSpace(doc, 90);
          doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f4c81').text('Written Work Scenarios (Reported Separately)', 48, doc.y, {
            width: pageW
          });
          doc.moveDown(0.4);
          for (const w of report.writtenScenarios) {
            ensureSpace(doc, 45);
            doc
              .font('Helvetica-Bold')
              .fontSize(9.5)
              .fillColor('#1f2328')
              .text(`${w.competencyName} (${w.status}) - Score: ${w.humanScore !== null ? `${w.humanScore} / 10` : 'Pending'}`, 48, doc.y, {
                width: pageW,
                lineGap: 3
              });
            if (w.humanComments) {
              doc.font('Helvetica').fontSize(9).fillColor('#57606a').text(`Reviewer comments: ${w.humanComments}`, 58, doc.y, {
                width: pageW - 10,
                lineGap: 3.5
              });
            }
            doc.moveDown(0.4);
          }
        }
      });
      fs.writeFileSync(filePath, pdfBuf);
    }

    await pool.query(`UPDATE export_jobs SET file_path = $1, status = 'completed' WHERE id = $2`, [
      filePath,
      jobId
    ]);
    await recordAudit(user.id, `export.individual_${format}`, 'export_job', jobId, null, { assignmentId });

    return { jobId, downloadUrl: `/api/exports/${jobId}/download`, filename };
  });

  app.post('/api/exports/org', async (request, reply) => {
    if (!requireAnyRole(['leadership', 'admin'], request, reply)) return;
    const parsedBody = ExportBodySchema.safeParse(request.body ?? {});
    if (!parsedBody.success) {
      return reply.code(400).send({ error: 'Invalid export format.' });
    }
    const { format } = parsedBody.data;
    const org = await buildOrgDashboardData();
    const user = request.currentUser!;
    const pool = getPool();

    const jobRes = await pool.query<{ id: string }>(
      `INSERT INTO export_jobs (requested_by, export_type, scope_json, status)
       VALUES ($1, $2, '{}'::jsonb, 'pending') RETURNING id`,
      [user.id, `org_${format}`]
    );
    const jobId = jobRes.rows[0].id;
    const filename = `org-competency-summary-${jobId}.${format}`;
    const filePath = resolveContainedExportPath(path.join(getExportDir(), filename));

    if (format === 'csv') {
      const lines = [
        `# ${NON_PUNITIVE_NOTICE}`,
        `# Small-group suppression active: groups with fewer than ${org.smallGroupThreshold} people are hidden.`,
        'GroupType,Name,Headcount,Suppressed,AvgAssessedLevel,AvgTargetLevel,AvgGap'
      ];
      for (const f of org.byFunction) {
        lines.push(
          [
            'Function',
            f.functionName,
            f.headcount,
            f.suppressed ? 'YES' : 'NO',
            f.suppressed ? 'SUPPRESSED' : f.metrics?.avgAssessedLevel ?? '',
            f.suppressed ? 'SUPPRESSED' : f.metrics?.avgTargetLevel ?? '',
            f.suppressed ? 'SUPPRESSED' : f.metrics?.avgGap ?? ''
          ]
            .map(csvCell)
            .join(',')
        );
      }
      for (const r of org.byRole) {
        lines.push(
          [
            'Role',
            r.roleName,
            r.headcount,
            r.suppressed ? 'YES' : 'NO',
            r.suppressed ? 'SUPPRESSED' : r.metrics?.avgAssessedLevel ?? '',
            r.suppressed ? 'SUPPRESSED' : r.metrics?.avgTargetLevel ?? '',
            r.suppressed ? 'SUPPRESSED' : r.metrics?.avgGap ?? ''
          ]
            .map(csvCell)
            .join(',')
        );
      }
      fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
    } else {
      const pdfBuf = await generatePdfBuffer((doc) => {
        doc.font('Helvetica-Bold').fontSize(18).fillColor('#0f4c81').text('Organisation Competency & AI Readiness Summary');
        doc.moveDown(0.3);
        doc
          .font('Helvetica')
          .fontSize(9.5)
          .fillColor('#57606a')
          .text(`Generated ${new Date().toISOString().slice(0, 10)}  |  Privacy rule: groups with n < ${org.smallGroupThreshold} suppressed`);
        doc.moveDown(0.8);

        drawNoticeBanner(doc, NON_PUNITIVE_NOTICE);

        doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f4c81').text('Gaps by Role');
        doc.moveDown(0.4);

        const roleCols = [
          { label: 'Role', x: 48, width: 210 },
          { label: 'Headcount', x: 258, width: 65, align: 'center' as const },
          { label: 'Avg Assessed', x: 323, width: 75, align: 'center' as const },
          { label: 'Avg Target', x: 398, width: 75, align: 'center' as const },
          { label: 'Avg Gap', x: 473, width: 74, align: 'center' as const }
        ];
        drawTableHeader(doc, roleCols);

        const pageW = doc.page.width - 96;
        org.byRole.forEach((r, idx) => {
          const ry = doc.y;
          const rowH = 24;
          if (ry + rowH > doc.page.height - 55) {
            doc.addPage();
            drawTableHeader(doc, roleCols);
          }
          if (idx % 2 === 1) {
            doc.save();
            doc.rect(48, ry, pageW, rowH).fill('#f6f8fa');
            doc.restore();
          }
          doc.font('Helvetica').fontSize(9).fillColor('#1f2328');
          doc.text(r.roleName, roleCols[0].x + 4, ry + 7, { width: roleCols[0].width - 8 });
          doc.text(String(r.headcount), roleCols[1].x + 4, ry + 7, { width: roleCols[1].width - 8, align: 'center' });
          if (r.suppressed) {
            doc.fillColor('#735c0f').text('Suppressed (<5)', roleCols[2].x + 4, ry + 7, { width: 220, align: 'center' });
          } else {
            doc.text(`L${r.metrics?.avgAssessedLevel ?? '-'}`, roleCols[2].x + 4, ry + 7, { width: roleCols[2].width - 8, align: 'center' });
            doc.text(`L${r.metrics?.avgTargetLevel ?? '-'}`, roleCols[3].x + 4, ry + 7, { width: roleCols[3].width - 8, align: 'center' });
            doc.text(String(r.metrics?.avgGap ?? '-'), roleCols[4].x + 4, ry + 7, { width: roleCols[4].width - 8, align: 'center' });
          }
          doc.y = ry + rowH;
        });

        doc.x = 48;

        if (org.singlePointsOfDependency.length > 0) {
          doc.moveDown(1.2);
          ensureSpace(doc, 80);
          doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f4c81').text('Single Points of Dependency', 48, doc.y, { width: pageW });
          doc.moveDown(0.4);
          doc.font('Helvetica').fontSize(9.5).fillColor('#1f2328');
          for (const s of org.singlePointsOfDependency) {
            ensureSpace(doc, 24);
            doc.text(`- ${s.roleName}: ${s.riskNote}`, 48, doc.y, { width: pageW, lineGap: 4 });
            doc.moveDown(0.25);
          }
        }
      });
      fs.writeFileSync(filePath, pdfBuf);
    }

    await pool.query(`UPDATE export_jobs SET file_path = $1, status = 'completed' WHERE id = $2`, [
      filePath,
      jobId
    ]);
    await recordAudit(user.id, `export.org_${format}`, 'export_job', jobId, null, {});
    return { jobId, downloadUrl: `/api/exports/${jobId}/download`, filename };
  });

  app.get('/api/exports/:id/download', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    const { id } = request.params as { id: string };
    if (!UuidParamSchema.safeParse(id).success) {
      return reply.code(400).send({ error: 'Invalid export job ID.' });
    }
    const pool = getPool();
    const res = await pool.query<{ requested_by: string; file_path: string | null; status: string }>(
      'SELECT requested_by, file_path, status FROM export_jobs WHERE id = $1',
      [id]
    );
    if (res.rows.length === 0) return reply.code(404).send({ error: 'Export job not found.' });
    const job = res.rows[0];
    const isAdmin = request.currentUser!.accessRoles.includes('admin');
    if (job.requested_by !== request.currentUser!.id && !isAdmin) {
      return reply.code(403).send({ error: 'Access denied.' });
    }
    if (!job.file_path) {
      return reply.code(404).send({ error: 'Export file unavailable.' });
    }
    let containedPath: string;
    try {
      containedPath = resolveContainedExportPath(job.file_path);
    } catch {
      return reply.code(403).send({ error: 'Access denied.' });
    }
    if (!fs.existsSync(containedPath)) {
      return reply.code(404).send({ error: 'Export file unavailable.' });
    }

    const ext = path.extname(containedPath).toLowerCase();
    reply.header('Content-Type', ext === '.pdf' ? 'application/pdf' : 'text/csv; charset=utf-8');
    reply.header('Content-Disposition', `attachment; filename="${path.basename(containedPath)}"`);
    return fs.createReadStream(containedPath);
  });
}
