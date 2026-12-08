class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

class PaymentRejectedError extends Error {
  constructor(message) {
    super(message);
    this.name = "PaymentRejectedError";
  }
}

function prosesPembayaran(npm, kelas, dataJSON, saldoDompet) {
  const tag = `[Kelas ${kelas} - ${npm}]`;
  try {
    const data = JSON.parse(dataJSON);

    if (!data || typeof data.nominal !== "number" || data.nominal <= 0) {
      throw new ValidationError("Nominal transaksi tidak valid!");
    }
    if (data.nominal > saldoDompet) {
      throw new PaymentRejectedError("Saldo dompet tidak mencukupi untuk pembayaran!");
    }

    console.log(
      `${tag} Pembayaran Rp ${data.nominal} untuk ${data.tujuan} BERHASIL! ` +
      `Sisa saldo: Rp ${saldoDompet - data.nominal}`
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.log(`${tag} [SYNTAX ERROR] Format JSON transaksi rusak!`);
    } else if (error instanceof ValidationError) {
      console.log(`${tag} [VALIDATION ERROR] ` + error.message);
    } else if (error instanceof PaymentRejectedError) {
      console.log(`${tag} [PAYMENT REJECTED] ` + error.message);
    } else {
      console.log(`${tag} [UNKNOWN ERROR] ` + error.message);
    }
  }
}

const NPM = "251713301";
const KELAS = "A";

prosesPembayaran(NPM, KELAS, '{ "tujuan": "Listrik", "nominal": ', 500000);
prosesPembayaran(NPM, KELAS, '{"tujuan": "Internet", "nominal": -50000}', 500000);
prosesPembayaran(NPM, KELAS, '{"tujuan": "Laptop", "nominal": 1500000}', 500000);
prosesPembayaran(NPM, KELAS, '{"tujuan": "Paket Data", "nominal": 100000}', 500000);