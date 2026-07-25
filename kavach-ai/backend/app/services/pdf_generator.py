from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.pdfgen import canvas
import io
from datetime import datetime

class NumberedCanvas(canvas.Canvas):
    """
    Custom canvas to add page numbers and secure watermarks dynamically.
    """
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        
        # 1. Confidentiality Watermark
        self.setFont("Helvetica-Bold", 45)
        self.setFillColor(colors.HexColor("#f1f5f9"), alpha=0.4) # Very light gray for watermark
        self.translate(300, 400)
        self.rotate(45)
        self.drawCentredString(0, 0, "CONFIDENTIAL // KAVACH AI")
        self.restoreState()
        
        # 2. Header / Footer Border
        self.saveState()
        self.setStrokeColor(colors.HexColor("#cbd5e1"))
        self.setLineWidth(0.5)
        self.line(54, 750, 558, 750) # Top rule
        self.line(54, 50, 558, 50)   # Bottom rule
        
        # Top Header Text
        self.setFont("Helvetica-Bold", 8)
        self.setFillColor(colors.HexColor("#64748b"))
        self.drawString(54, 755, "KAVACH AI — SECURITY & CRIMINAL INTELLIGENCE")
        self.drawRightString(558, 755, "OFFICIAL REPORT")
        
        # Bottom Footer Text
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748b"))
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        self.drawString(54, 38, f"Generated: {timestamp}")
        self.drawRightString(558, 38, f"Page {self._pageNumber} of {page_count}")
        self.restoreState()

def generate_interrogation_pdf(
    suspect_name: str,
    officer_name: str,
    role: str,
    transcript: str,
    entities: list,
    fir_draft: str = None
) -> io.BytesIO:
    """
    Generates a secure, watermarked PDF report of the interrogation transcript and metadata.
    """
    buffer = io.BytesIO()
    
    # 0.75 in margin = 54 points
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=72,
        bottomMargin=72
    )
    
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor("#1e293b"),
        spaceAfter=15
    )
    
    section_heading = ParagraphStyle(
        'SectionHead',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#0f172a"),
        spaceBefore=12,
        spaceAfter=6,
        keepWithNext=True
    )
    
    body_style = ParagraphStyle(
        'DocBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#334155")
    )
    
    meta_label = ParagraphStyle(
        'MetaLabel',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#475569")
    )
    
    meta_val = ParagraphStyle(
        'MetaVal',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#334155")
    )
    
    story = []
    
    # Title
    story.append(Paragraph("INTERROGATION & RECORD STATEMENT", title_style))
    story.append(Spacer(1, 10))
    
    # Metadata Table
    meta_data = [
        [
            Paragraph("Suspect / Witness Name:", meta_label), Paragraph(suspect_name, meta_val),
            Paragraph("Officer-in-Charge:", meta_label), Paragraph(f"{officer_name} ({role.upper()})", meta_val)
        ],
        [
            Paragraph("Date of Record:", meta_label), Paragraph(datetime.now().strftime("%Y-%m-%d"), meta_val),
            Paragraph("Security Classification:", meta_label), Paragraph("RESTRICTED // LAW ENFORCEMENT ONLY", meta_val)
        ]
    ]
    
    t = Table(meta_data, colWidths=[120, 130, 110, 144])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f8fafc")),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t)
    story.append(Spacer(1, 15))
    
    # Transcript Section
    story.append(Paragraph("1. Verbal Transcript Record", section_heading))
    # Replace newlines with breaks for reportlab flowables
    formatted_transcript = transcript.replace("\n", "<br/>")
    story.append(Paragraph(formatted_transcript, body_style))
    story.append(Spacer(1, 15))
    
    # Entities Section
    story.append(Paragraph("2. Extracted Intelligent Entities", section_heading))
    entity_headers = [
        Paragraph("<b>Text</b>", meta_label),
        Paragraph("<b>Category</b>", meta_label),
        Paragraph("<b>Status</b>", meta_label),
        Paragraph("<b>Database Verification Details</b>", meta_label)
    ]
    
    entity_rows = [entity_headers]
    for ent in entities:
        # ent is dict or object
        text = ent.get("text", "") if isinstance(ent, dict) else ent.text
        cat = ent.get("category", "") if isinstance(ent, dict) else ent.category
        status = ent.get("status", "") if isinstance(ent, dict) else ent.status
        details = ent.get("details", "") if isinstance(ent, dict) else ent.details
        
        status_color = "#e11d48" if status == "matched" else ("#f59e0b" if status == "flagged" else "#475569")
        status_text = f"<font color='{status_color}'><b>{status.upper()}</b></font>"
        
        entity_rows.append([
            Paragraph(text, body_style),
            Paragraph(cat.capitalize(), body_style),
            Paragraph(status_text, body_style),
            Paragraph(details or "No records match", body_style)
        ])
        
    et = Table(entity_rows, colWidths=[110, 80, 80, 234])
    et.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#f1f5f9")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#e2e8f0")),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('TOPPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(et)
    story.append(Spacer(1, 15))
    
    # FIR Draft Section if exists
    if fir_draft:
        story.append(Paragraph("3. Automatically Generated FIR Draft Section", section_heading))
        formatted_fir = fir_draft.replace("\n", "<br/>")
        story.append(Paragraph(formatted_fir, body_style))
        story.append(Spacer(1, 20))
        
    # Signatures
    story.append(Spacer(1, 10))
    sig_data = [
        [Paragraph("___________________________________<br/>Signature of Officer-in-Charge", meta_label),
         Paragraph("___________________________________<br/>Signature of Suspect/Witness", meta_label)]
    ]
    st = Table(sig_data, colWidths=[252, 252])
    st.setStyle(TableStyle([
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(st)
    
    doc.build(story, canvasmaker=NumberedCanvas)
    buffer.seek(0)
    return buffer
