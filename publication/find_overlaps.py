import fitz

doc = fitz.open(r'C:\Users\himaj\.gemini\antigravity\scratch\academic-document-verification\publication\IEEE_Conference_Paper_Final.pdf')

for pno, page in enumerate(doc):
    blocks = page.get_text('blocks')
    print(f"=== PAGE {pno+1} ===")
    for i in range(len(blocks)):
        for j in range(i+1, len(blocks)):
            b1, b2 = blocks[i], blocks[j]
            r1 = fitz.Rect(b1[:4])
            r2 = fitz.Rect(b2[:4])
            inter = r1.intersect(r2)
            if not inter.is_empty and inter.width > 15 and inter.height > 8:
                t1 = b1[4].replace('\n', ' ')[:45].encode('ascii', 'replace').decode('ascii')
                t2 = b2[4].replace('\n', ' ')[:45].encode('ascii', 'replace').decode('ascii')
                print(f"Overlap ({inter.width:.1f}x{inter.height:.1f} at x={inter.x0:.1f}, y={inter.y0:.1f}):\n   1: {t1}\n   2: {t2}")
