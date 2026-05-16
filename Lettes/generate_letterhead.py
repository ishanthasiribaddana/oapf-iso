import os
from PIL import Image
from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn, nsdecls
from docx.oxml import parse_xml

BASE_DIR = r"F:\OAPF\Lettes"
OAPF_LOGO = r"F:\OAPF\oapf-logo-big.jpg"
LETTERHEAD_TEMPLATE = os.path.join(BASE_DIR, "Letter Head Template.jpg")
OUTPUT_FILE = os.path.join(BASE_DIR, "Letterhead_Preview.docx")

# Brand colors
MAROON = RGBColor(0x5C, 0x23, 0x50)
DARK_MAROON = RGBColor(0x4A, 0x1A, 0x40)
GOLD = RGBColor(0xB8, 0x97, 0x3B)
GREY = RGBColor(0x55, 0x55, 0x55)

# ── Step 1: Crop Ananda College logo from the letterhead template ──
def crop_ananda_logo():
    """Crop the Ananda College crest from the top-left of the letterhead."""
    img = Image.open(LETTERHEAD_TEMPLATE).convert("RGB")
    # Ananda College crest is roughly in the top-left corner
    # Approximate bounding box (pixels at 300 DPI): x=70..340, y=50..380
    ananda_crop = img.crop((45, 25, 480, 435))
    ananda_path = os.path.join(BASE_DIR, "ananda_crest_cropped.png")
    ananda_crop.save(ananda_path, "PNG", dpi=(300, 300))
    return ananda_path

# ── Step 2: Crop footer strip from the letterhead template ──
def crop_footer():
    """Crop the footer section from the letterhead template."""
    img = Image.open(LETTERHEAD_TEMPLATE).convert("RGB")
    w, h = img.size
    # Footer is at the very bottom ~last 150px
    footer_crop = img.crop((0, h - 170, w, h))
    footer_path = os.path.join(BASE_DIR, "footer_cropped.png")
    footer_crop.save(footer_path, "PNG", dpi=(300, 300))
    return footer_path

def set_cell_border(cell, **kwargs):
    """Set cell border properties."""
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcBorders = parse_xml(f'<w:tcBorders {nsdecls("w")}>'
                          f'<w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
                          f'<w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
                          f'<w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
                          f'<w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
                          f'</w:tcBorders>')
    tcPr.append(tcBorders)

def remove_table_borders(table):
    """Remove all borders from a table."""
    tbl = table._tbl
    tblPr = tbl.tblPr if tbl.tblPr is not None else parse_xml(f'<w:tblPr {nsdecls("w")}/>')
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'<w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'<w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'<w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'<w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'<w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'</w:tblBorders>'
    )
    tblPr.append(borders)
    for row in table.rows:
        for cell in row.cells:
            set_cell_border(cell)

def add_formatted_run(paragraph, text, font_name="Calibri", font_size=9, color=GREY, bold=False):
    """Add a formatted text run to a paragraph."""
    run = paragraph.add_run(text)
    run.font.name = font_name
    run.font.size = Pt(font_size)
    run.font.color.rgb = color
    run.font.bold = bold
    return run

def create_letterhead():
    ananda_logo_path = crop_ananda_logo()
    footer_img_path = crop_footer()

    doc = Document()

    # ── Page setup (A4) ──
    section = doc.sections[0]
    section.page_width = Cm(21.0)
    section.page_height = Cm(29.7)
    section.top_margin = Cm(4.5)
    section.bottom_margin = Cm(2.5)
    section.left_margin = Cm(2.54)
    section.right_margin = Cm(2.54)

    # Enable different first page header if needed
    section.header_distance = Cm(0.5)
    section.footer_distance = Cm(0.5)

    # ══════════════════════════════════════════════
    # ══  HEADER  ══
    # ══════════════════════════════════════════════
    header = section.header
    header.is_linked_to_previous = False

    # Clear default paragraph
    for p in header.paragraphs:
        p.clear()

    # Create a table for header layout: 1 row, 3 columns
    # Col 1: Ananda logo + OAPF logo | Col 2: Org name & address & phone | Col 3: web/email
    header_table = header.add_table(rows=1, cols=3, width=Inches(6.3))
    header_table.alignment = WD_TABLE_ALIGNMENT.LEFT
    remove_table_borders(header_table)

    # Set column widths
    header_table.columns[0].width = Inches(1.7)
    header_table.columns[1].width = Inches(2.8)
    header_table.columns[2].width = Inches(1.8)

    # ── Column 0: Two logos side by side ──
    cell0 = header_table.cell(0, 0)
    cell0.vertical_alignment = 1  # TOP
    p_logos = cell0.paragraphs[0]
    p_logos.alignment = WD_ALIGN_PARAGRAPH.LEFT

    # Add Ananda College logo
    run_ananda = p_logos.add_run()
    run_ananda.add_picture(ananda_logo_path, height=Inches(0.85))

    # Add space
    run_space = p_logos.add_run("  ")

    # Add OAPF logo
    run_oapf = p_logos.add_run()
    run_oapf.add_picture(OAPF_LOGO, height=Inches(0.85))

    # ── Column 1: Organization name, address, phone/fax ──
    cell1 = header_table.cell(0, 1)
    cell1.vertical_alignment = 1  # TOP

    # Organization name
    p_name = cell1.paragraphs[0]
    p_name.space_before = Pt(0)
    p_name.space_after = Pt(1)
    add_formatted_run(p_name, "OLD ANANDIANS'", font_size=11, color=DARK_MAROON, bold=True)

    p_name2 = cell1.add_paragraph()
    p_name2.space_before = Pt(0)
    p_name2.space_after = Pt(4)
    add_formatted_run(p_name2, "PROFESSIONAL FORUM", font_size=11, color=DARK_MAROON, bold=True)

    # Address
    p_addr1 = cell1.add_paragraph()
    p_addr1.space_before = Pt(0)
    p_addr1.space_after = Pt(0)
    add_formatted_run(p_addr1, "198/18, Siriwimal Uyana,", font_size=8.5, color=GREY)

    p_addr2 = cell1.add_paragraph()
    p_addr2.space_before = Pt(0)
    p_addr2.space_after = Pt(6)
    add_formatted_run(p_addr2, "Nawala, Sri Lanka.", font_size=8.5, color=GREY)

    # Phone & fax
    p_tel = cell1.add_paragraph()
    p_tel.space_before = Pt(0)
    p_tel.space_after = Pt(0)
    add_formatted_run(p_tel, "tel.  +94 11 2434567   +94 11 2343720", font_size=8, color=GREY)

    p_fax = cell1.add_paragraph()
    p_fax.space_before = Pt(0)
    p_fax.space_after = Pt(0)
    add_formatted_run(p_fax, "fax   +94 11 2434446", font_size=8, color=GREY)

    # ── Column 2: Website & email (with gold left border) ──
    cell2 = header_table.cell(0, 2)
    cell2.vertical_alignment = 1  # TOP

    # Add a gold left border to this cell
    tc = cell2._tc
    tcPr = tc.get_or_add_tcPr()
    tcBorders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'<w:left w:val="single" w:sz="6" w:space="0" w:color="B8973B"/>'
        f'<w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'<w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'</w:tcBorders>'
    )
    tcPr.append(tcBorders)

    # Add some top spacing to align with phone/fax
    for _ in range(3):
        p_spacer = cell2.paragraphs[0] if _ == 0 else cell2.add_paragraph()
        p_spacer.space_before = Pt(0)
        p_spacer.space_after = Pt(0)
        p_spacer.add_run(" ").font.size = Pt(7)

    p_web = cell2.add_paragraph()
    p_web.space_before = Pt(0)
    p_web.space_after = Pt(0)
    add_formatted_run(p_web, "www.oapf.org", font_size=8, color=GREY)

    p_email = cell2.add_paragraph()
    p_email.space_before = Pt(0)
    p_email.space_after = Pt(0)
    add_formatted_run(p_email, "contact@oapf.org", font_size=8, color=GREY)

    # Remove the default empty paragraph in header (before table)
    # Keep only the table
    if header.paragraphs and header.paragraphs[0].text == "":
        hp = header.paragraphs[0]
        hp.clear()
        hp_format = hp.paragraph_format
        hp_format.space_before = Pt(0)
        hp_format.space_after = Pt(0)
        for run in hp.runs:
            run.font.size = Pt(1)

    # ══════════════════════════════════════════════
    # ══  FOOTER  ══
    # ══════════════════════════════════════════════
    footer = section.footer
    footer.is_linked_to_previous = False

    for p in footer.paragraphs:
        p.clear()

    # Use the cropped footer image for exact reproduction
    footer_para = footer.paragraphs[0]
    footer_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    footer_para.space_before = Pt(0)
    footer_para.space_after = Pt(0)
    run_footer = footer_para.add_run()
    run_footer.add_picture(footer_img_path, width=Inches(6.3))

    # ══════════════════════════════════════════════
    # ══  BODY (empty for preview)  ══
    # ══════════════════════════════════════════════
    # Add an empty body paragraph
    body_para = doc.add_paragraph("")
    body_para.space_before = Pt(0)

    # Save
    doc.save(OUTPUT_FILE)
    print(f"Letterhead preview saved to: {OUTPUT_FILE}")

if __name__ == "__main__":
    create_letterhead()
