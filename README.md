# UPI Reconcile — Transaction Reconciliation Platform

**UPI Reconcile** is a high-performance transaction reconciliation platform designed to automatically compare bank settlement statements against internal business ledgers, identify matches, and flag financial discrepancies with precision.

---

## 📌 Problem Overview

In modern fintech and payment processing systems (especially UPI, IMPS, and card networks), businesses handle thousands of transactions every day. Discrepancies routinely arise due to:
- **Network drops & webhook failures** (payments succeed on the bank/UPI gateway but never trigger internal order creation → *Missing Internal*).
- **Unsettled or pending checkouts** (orders recorded in internal databases that never get captured in bank accounts → *Missing Bank*).
- **Gateway fee deductions or partial refunds** (causing recorded amounts to differ → *Amount Mismatch*).
- **Webhook retries or duplicate debit batches** (causing identical reference IDs to be logged multiple times → *Duplicate*).
- **Settlement delays** (transactions settling a day or two later → *Review Required*).

Manual reconciliation using spreadsheets is slow, error-prone, and unscalable. **UPI Reconcile** automates this entire audit pipeline with deterministic scoring, discrepancy classification, and an interactive auditor dashboard.

---

## ✨ Features

- **Automated In-Memory File Processing**: Fast parsing of multi-megabyte CSV statements without database overhead.
- **Robust Normalization Engine**:
  - Currency cleaning (handles `₹500`, `$1,250.50`, `Rs. 500.00`, commas, strings).
  - Multi-format date parsing (`YYYY-MM-DD`, `DD/MM/YYYY`, `MM/DD/YYYY`, `DD-MM-YYYY`).
  - Flexible column header aliases (`txn_id`, `rrn`, `ref_no`, `upi_ref`, `order_id`, etc.).
- **Deterministic Confidence Scoring Engine**:
  - Exact reference matching (+50 points)
  - Amount matching (+30 points)
  - Date proximity matching (+20 points)
  - Transaction ID matching (+40 points fallback)
- **Comprehensive Discrepancy Classification**:
  - `MATCHED` (Score 90–100%)
  - `REVIEW` (Score 60–89% / date shift / fuzzy match)
  - `AMOUNT_MISMATCH` (Identical reference, different amount)
  - `MISSING_INTERNAL` (Present in Bank statement, absent in Internal ledger)
  - `MISSING_BANK` (Present in Internal ledger, absent in Bank statement)
  - `DUPLICATE` (Duplicate transaction references detected)
- **Interactive Fintech Auditor Dashboard**:
  - Real-time search across Transaction ID, Reference, Date, Amount, Reason.
  - Multi-status filtering pills and sorting (by confidence, amount, date).
  - Summary metric cards with financial volume breakdown.
  - Detailed Side-by-Side Transaction Inspector modal.
  - CSV and JSON report export.
  - 1-Click Demo Sample Data Loader for instant end-to-end testing.

---

## 🏗️ Architecture

```text
React Frontend (Vite + TS + Tailwind CSS)
         │
         │  HTTP POST multipart/form-data (bankFile, internalFile)
         ▼
Express Backend API (Node.js + TypeScript)
         │
         ├──► 1. CSV Parser (PapaParse / Stream Buffer)
         │       └─ Validates columns & structure
         │
         ├──► 2. Normalization Service
         │       ├─ Currency clean & float conversion
         │       ├─ Date standardization to YYYY-MM-DD
         │       └─ Reference ID trimming & uppercase
         │
         ├──► 3. Duplicate Detection
         │       └─ Isolates intra-file duplicates
         │
         ├──► 4. Candidate Indexing & Hash Map Matching
         │       ├─ Reference index lookup
         │       ├─ Transaction ID index lookup
         │       └─ Amount + Date fuzzy candidate pairing
         │
         ├──► 5. Scoring & Discrepancy Classifier
         │       └─ Calculates 0-100 confidence score and assigns status
         │
         ▼
Structured JSON Response with Summary Metrics & Results
```

---

## 🧠 Matching Algorithm & Scoring System

The matching engine uses deterministic scoring across four dimensions:

| Component | Max Points | Evaluation Logic |
| :--- | :---: | :--- |
| **Reference Match** | **50** | Exact match on normalized UPI Reference / RRN / UTR. |
| **Amount Match** | **30** | Exact numeric match within 0.001 tolerance. If amounts differ on matched reference, flagged as `AMOUNT_MISMATCH`. |
| **Date Match** | **20** | Same calendar date (+20 pts). Date difference of 1 day (+10 pts). Date difference of 2-3 days (+5 pts). |
| **Tx ID Fallback** | **40** | Used when reference is absent or non-standard. |

### Classification Thresholds

- **`MATCHED` (Score 90–100%)**: High-confidence exact match across reference, amount, and date.
- **`REVIEW` (Score 60–89%)**: Matched on reference/amount with date variances, or fuzzy candidates requiring auditor sign-off.
- **`AMOUNT_MISMATCH`**: Reference matched, but the financial amounts recorded differ between Bank and Internal systems.
- **`MISSING_INTERNAL`**: Bank debit/credit transaction that has no matching internal business ledger record.
- **`MISSING_BANK`**: Internal ledger transaction that never cleared on the banking network.
- **`DUPLICATE`**: Repeated entry with the same reference within the same statement.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React
- **Backend**: Node.js, Express, TypeScript, Multer (Memory Storage), PapaParse, CORS
- **Testing**: TSX automated runner, custom reconciliation test suite

---

## 🚀 Installation & Running

### Prerequisites
- Node.js (v18 or higher)
- npm

### 1. Start Backend Server

```bash
cd server
npm install
npm run dev
```

The backend server runs on `http://localhost:5000`.

### 2. Start Frontend Client

```bash
cd client
npm install
npm run dev
```

The frontend client runs on `http://localhost:5173`.

---

## 📡 API Documentation

### 1. Health Check

**Endpoint:** `GET /api/health`

**Response:**
```json
{
  "status": "ok",
  "message": "UPI Reconcile API is running",
  "version": "1.0.0",
  "timestamp": "2026-08-29T06:15:00.000Z"
}
```

---

### 2. Run Reconciliation

**Endpoint:** `POST /api/reconcile`  
**Content-Type:** `multipart/form-data`

**Form Fields:**
- `bankFile` (CSV file containing Bank / UPI transactions)
- `internalFile` (CSV file containing Internal ledger transactions)

**Success Response (200 OK):**
```json
{
  "summary": {
    "totalBankTransactions": 14,
    "totalInternalTransactions": 14,
    "totalProcessed": 18,
    "matched": 8,
    "review": 1,
    "missingInternal": 3,
    "missingBank": 3,
    "amountMismatch": 1,
    "duplicates": 2,
    "totalBankVolume": 21409.5,
    "totalInternalVolume": 20979.5,
    "matchedVolume": 11219.5,
    "discrepancyVolume": 17060
  },
  "results": [
    {
      "id": "match_ref_bank_1_internal_1",
      "status": "MATCHED",
      "confidenceScore": 100,
      "scoreBreakdown": {
        "referenceScore": 50,
        "amountScore": 30,
        "dateScore": 20,
        "txIdScore": 0,
        "totalScore": 100
      },
      "reason": "Exact Reference & Amount Match",
      "explanation": "Fully verified match with identical reference ID (UPI/6281920192/PAYTM), amount (₹500), and matching date.",
      "bankTransaction": { ... },
      "internalTransaction": { ... }
    }
  ],
  "meta": {
    "bankFilename": "bank_transactions_sample.csv",
    "internalFilename": "internal_transactions_sample.csv",
    "processedAt": "2026-08-29T06:15:30.000Z",
    "processingTimeMs": 14
  }
}
```

---

## 📁 Sample CSV Format

### Bank / UPI Statement CSV (`bank_transactions_sample.csv`)

```csv
transaction_id,date,amount,reference,status
TXN_BNK_1001,2026-08-15,500.00,UPI/6281920192/PAYTM,SUCCESS
TXN_BNK_1002,2026-08-15,1250.50,UPI/9981273612/GPAY,SUCCESS
TXN_BNK_1004,2026-08-16,1200.00,UPI/7762514390/BHIM,SUCCESS
TXN_BNK_1008,2026-08-18,750.00,UPI/3321908472/AMAZON,SUCCESS
TXN_BNK_1009,2026-08-19,1800.00,UPI/6654738291/PHONEPE,SUCCESS
TXN_BNK_1010,2026-08-19,1800.00,UPI/6654738291/PHONEPE,SUCCESS
```

### Internal Ledger CSV (`internal_transactions_sample.csv`)

```csv
transaction_id,date,amount,reference,status
ORD_INT_2001,2026-08-15,500.00,UPI/6281920192/PAYTM,COMPLETED
ORD_INT_2002,15/08/2026,"₹1,250.50",upi/9981273612/gpay,SUCCESS
ORD_INT_2004,2026-08-16,1000.00,UPI/7762514390/BHIM,SUCCESS
ORD_INT_9001,2026-08-22,670.00,UPI/1100223344/HDFC,PENDING
ORD_INT_9003,2026-08-24,1500.00,UPI/5566778899/GPAY,SUCCESS
ORD_INT_9004,2026-08-24,1500.00,UPI/5566778899/GPAY,SUCCESS
```

---

## 🧪 Quick Test Instructions

1. Open `http://localhost:5173`.
2. Click **"Load Demo Sample Data"** on the upload page (or drag & drop the sample files from the `samples/` directory).
3. Click **"Start Reconciliation"**.
4. The dashboard will analyze the datasets in milliseconds and render the summary cards, filters, and results table.
5. Click on any row to open the **Transaction Audit Inspector** and inspect confidence score breakdowns, dates, references, and discrepancy explanations.
6. Click **"Export Report"** to download the audited results as a CSV or JSON report.
