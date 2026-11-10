import fitz

doc = fitz.open(r'C:\Users\himaj\.gemini\antigravity\scratch\academic-document-verification\publication\IEEE_Conference_Paper_Final.pdf')
for pno, page in enumerate(doc):
    blocks = page.get_text('blocks')
    for b in blocks:
        r = fitz.Rect(b[:4])
        # If a block starts in column 1 (x0 < 290) but extends into column 2 (x1 > 310) and is not a full-width header
        if 35 <= r.x0 < 290 and 310 < r.x1 < 480:
            txt = b[4].replace('\n', ' ')[:60].encode('ascii', 'replace').decode('ascii')
            print(f"Page {pno+1} Spill: x0={r.x0:.1f}, x1={r.x1:.1f}, w={r.width:.1f} | {txt}")
