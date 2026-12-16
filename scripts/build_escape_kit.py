"""Build the fictional escape-room workbook and ZIP using the standard library."""

import csv
import io
from pathlib import Path
from xml.sax.saxutils import escape
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
KIT = ROOT / "site" / "downloads" / "escape-room"


def archive(entries):
    output = io.BytesIO()
    with ZipFile(output, "w", compression=ZIP_DEFLATED) as package:
        for name, content in sorted(entries.items()):
            # Fixed ZIP metadata keeps rebuilds byte-for-byte reproducible.
            info = ZipInfo(name, date_time=(2026, 12, 16, 0, 0, 0))
            info.compress_type = ZIP_DEFLATED
            package.writestr(info, content)
    return output.getvalue()


def workbook():
    with (KIT / "seats.csv").open(newline="", encoding="utf-8") as source:
        rows = list(csv.reader(source))
    sheet_rows = []
    for row_index, row in enumerate(rows, 1):
        cells = []
        for column, value in zip("ABCD", row, strict=True):
            address = f"{column}{row_index}"
            if column == "D" and row_index > 1:
                cells.append(f'<c r="{address}"><v>{int(value)}</v></c>')
            else:
                cells.append(
                    f'<c r="{address}" t="inlineStr"><is><t>{escape(value)}</t></is></c>'
                )
        sheet_rows.append(f'<row r="{row_index}">{"".join(cells)}</row>')
    extent = f"A1:D{len(rows)}"
    return archive({
        "[Content_Types].xml": '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/tables/table1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"/></Types>',
        "_rels/.rels": '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
        "xl/workbook.xml": '<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Seats" sheetId="1" r:id="rId1"/></sheets></workbook>',
        "xl/_rels/workbook.xml.rels": '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
        "xl/worksheets/sheet1.xml": f'<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><dimension ref="{extent}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="1" width="10" customWidth="1"/><col min="2" max="3" width="20" customWidth="1"/><col min="4" max="4" width="12" customWidth="1"/></cols><sheetData>{"".join(sheet_rows)}</sheetData><tableParts count="1"><tablePart r:id="rId1"/></tableParts></worksheet>',
        "xl/worksheets/_rels/sheet1.xml.rels": '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/table" Target="../tables/table1.xml"/></Relationships>',
        "xl/tables/table1.xml": f'<?xml version="1.0"?><table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="1" name="ReleaseSeats" displayName="ReleaseSeats" ref="{extent}" totalsRowShown="0"><autoFilter ref="{extent}"/><tableColumns count="4"><tableColumn id="1" name="ID"/><tableColumn id="2" name="Zone"/><tableColumn id="3" name="Status"/><tableColumn id="4" name="Seats"/></tableColumns><tableStyleInfo name="TableStyleMedium2" showFirstColumn="0" showLastColumn="0" showRowStripes="1" showColumnStripes="0"/></table>',
    })


def build():
    book = workbook()
    (KIT / "seats.xlsx").write_bytes(book)
    names = [
        "README.txt", "inbox.txt", "seats.csv", "seats.xlsx",
        "publication-rules.txt", "plan-draft.txt", "plan-approved.txt",
        "creative-brief.txt",
    ]
    (KIT.parent / "escape-room-kit.zip").write_bytes(
        archive({name: (KIT / name).read_bytes() for name in names})
    )


if __name__ == "__main__":
    build()
