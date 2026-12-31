# Deploy Google Apps Script

1. Upload XLSX to Drive and open with Google Sheets.
2. Extensions → Apps Script. Paste `Code.gs`.
3. Run `setup()` and authorize.
4. Edit password contoh di `generatePasswordHashForSetup()`, jalankan fungsi tersebut, lalu salin hash `salt:hash` dari Execution log ke Users.password_hash.
5. Set username, hash, display name, role `admin`, active `TRUE` for the owner account.
6. Deploy as Web app, execute as you, access Anyone. Copy URL into frontend `.env` as `VITE_API_URL`.
7. Test with separate user accounts.

Spreadsheet sharing should remain Restricted. The public Web App URL only exposes actions protected by session tokens. For commercial production, add rate limiting and a stronger auth/database service.
