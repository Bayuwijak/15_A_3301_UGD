class ServerTimeoutError extends Error {
  constructor(message) {
    super(message);
    this.name = "ServerTimeoutError";
  }
}

function kirimNilaiKePusat(npm, kelas, dataNilai, statusServer) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (statusServer === "OK") {
        resolve({ pesan: "Sinkronisasi nilai sukses", mahasiswa: npm, kelas: kelas, data: dataNilai });
      } else if (statusServer === "TIMEOUT") {
        reject(new ServerTimeoutError("Server pusat tidak merespons (Timeout)!"));
      } else {
        reject(new Error("Koneksi database pusat terputus!"));
      }
    }, 500);
  });
}

async function eksekusiSinkronisasi(npm, kelas, dataNilai, statusServer) {
  const tag = `[Kelas ${kelas} - ${npm}]`;
  try {
    const hasil = await kirimNilaiKePusat(npm, kelas, dataNilai, statusServer);
    console.log(`${tag} ` + JSON.stringify(hasil));
  } catch (error) {
    if (error instanceof ServerTimeoutError) {
      console.log(`${tag} [PERINGATAN LOKAL] ` + error.message + " (Silakan coba lagi nanti)");
    } else {
      console.log(`${tag} [CRITICAL LOG] Error diteruskan ke Global Handler...`);
      throw error; // re-throw: stack trace asli tetap utuh
    }
  } finally {
    console.log(`${tag} [FINALLY] Menutup sesi koneksi database & membersihkan cache...`);
  }
}

async function main() {
  const NPM = "251713301";
  const KELAS = "A";
  const tag = `[Kelas ${KELAS} - ${NPM}]`;

  await eksekusiSinkronisasi(NPM, KELAS, { matkul: "PBO", nilai: "A" }, "TIMEOUT");

  try {
    await eksekusiSinkronisasi(NPM, KELAS, { matkul: "PBO", nilai: "A" }, "DB_DOWN");
  } catch (err) {
    console.log(`${tag} [GLOBAL HANDLER] Menangkap fatal error: ` + err.message);
  }

  await eksekusiSinkronisasi(NPM, KELAS, { matkul: "PBO", nilai: "A" }, "OK");
}

main();