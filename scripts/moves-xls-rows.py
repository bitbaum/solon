"""
The first sheet of every .xls in the given zips, as rows of cells (JSON on
stdout). The IRS published its state files before 2011-12 only as Excel 97,
which the loader (moves-us-states.ts) reads from this. Nothing is unpacked.

The zips are downloads, so untrusted: run with `python3 -I`, never from the
folder that holds them. Needs xlrd (`uv pip install xlrd` in a venv).
"""

import json
import sys
import zipfile

import xlrd

out = {}
for path in sys.argv[1:]:
    with zipfile.ZipFile(path) as archive:
        sheets = out[path.rsplit("/", 1)[-1]] = {}
        for member in archive.namelist():
            if not member.lower().endswith(".xls"):
                continue
            sheet = xlrd.open_workbook(file_contents=archive.read(member)).sheet_by_index(0)
            sheets[member] = [sheet.row_values(i) for i in range(sheet.nrows)]
json.dump(out, sys.stdout)
