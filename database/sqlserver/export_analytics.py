# -*- coding: utf-8 -*-
"""Xuất 2 bảng analytics từ Django SQLite ra TSV (tab-separated) để BULK INSERT.

- Chỉ đọc (mode=ro), không sửa db.sqlite3.
- NULL ghi thành ô rỗng. Cột NOT NULL bên SQL Server nhận '' thay vì NULL,
  nên '' (Django) và NULL được phân biệt đúng nhờ tính nullable của cột đích.
- Dữ liệu đã kiểm tra không chứa tab / xuống dòng; nếu bất ngờ có,
  csv.QUOTE_NONE sẽ báo lỗi thay vì âm thầm làm hỏng file.

Chạy: python database/sqlserver/export_analytics.py
"""
import csv, os, sqlite3, sys

SRC = 'file:D:/devops/backend/db.sqlite3?mode=ro'
OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data')

TABLES = {
    'analytics_productview': (
        'id\tsession_key\tsource\tdevice\treferrer\tuser_agent\tip_address\tcreated_at\tproduct_id\tuser_id',
        'SELECT id, session_key, source, device, referrer, user_agent, ip_address, '
        'created_at, product_id, user_id FROM analytics_productview ORDER BY id',
    ),
    'analytics_searchlog': (
        'id\tkeyword\tsession_key\tresult_count\tdevice\tcreated_at\tuser_id',
        'SELECT id, keyword, session_key, result_count, device, created_at, user_id '
        'FROM analytics_searchlog ORDER BY id',
    ),
}


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    con = sqlite3.connect(SRC, uri=True)
    cur = con.cursor()
    for table, (header, sql) in TABLES.items():
        path = os.path.join(OUT_DIR, table + '.tsv')
        n = 0
        with open(path, 'w', encoding='utf-8', newline='') as fh:
            w = csv.writer(fh, delimiter='\t', lineterminator='\n',
                           quoting=csv.QUOTE_NONE, escapechar=None)
            fh.write(header + '\n')
            for row in cur.execute(sql):
                w.writerow(['' if v is None else v for v in row])
                n += 1
        size = os.path.getsize(path)
        print('%-24s %9d rows  %8.1f MB  -> %s' % (table, n, size / 1048576.0, path))
    con.close()


if __name__ == '__main__':
    sys.exit(main())
