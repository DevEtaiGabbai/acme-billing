# Acme Billing

Invoices, customers and reports for a small services business. Next.js, React and Tailwind, with sample data generated in `src/data` (no database).

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests (Vitest)
npm run build
```

## Layout

- `src/app` pages: invoices, invoice detail, customers, reports, settings
- `src/lib` money, dates, invoice status and search helpers, each with tests
- `src/data` sample customers and invoices (dates are relative to today)
