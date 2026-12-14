// =====================================================================
//  LISTA DE COSAS QUE MUESTRA LA WEB
//  Este es el único archivo que necesitas tocar para agregar o quitar
//  información. Cada línea entre comillas es un elemento.
//  Para quitar uno: borra su línea completa.
//  Para agregar uno: copia una línea parecida y cambia el texto.
//  Cuida que cada línea termine con una coma.
// =====================================================================

// --- DÓLAR -----------------------------------------------------------
// Opciones disponibles: "oficial", "blue", "bolsa" (MEP),
// "contadoconliqui" (CCL), "tarjeta", "mayorista", "cripto"
export const dolares = [
  "oficial",
  "bolsa",
  "contadoconliqui",
  "blue",
  "tarjeta",
];

// Días que muestra el gráfico del dólar oficial (pon 0 para ocultarlo).
export const diasGraficoDolar = 30;

// --- ACCIONES Y CEDEARS ----------------------------------------------
// Usa el código (ticker) con el que cotiza en BYMA, en mayúsculas.
// Sirve tanto para CEDEARs (ej. "AAPL") como para acciones argentinas
// (ej. "GGAL", "YPFD").
export const acciones = [
  "BABA",
  "BAK",
  "BBD",
  "BIDU",
  "BIOX",
  "ETHA",
  "EWZ",
  "GLOB",
  "NKE",
  "PAGS",
  "SID",
  "STNE",
  "NIO",
  "VALE",
  "XP",
  "XPEV",
];

// --- CRIPTOMONEDAS ---------------------------------------------------
// "simbolo" es lo que se ve en la web.
// "id" es el nombre que usa CoinGecko: lo encuentras en la dirección de
// la página de la moneda, por ejemplo coingecko.com/es/monedas/bitcoin
export const criptos = [
  { simbolo: "BTC", id: "bitcoin" },
  { simbolo: "ETH", id: "ethereum" },
  { simbolo: "SOL", id: "solana" },
  { simbolo: "DOGE", id: "dogecoin" },
  { simbolo: "XAUt", id: "tether-gold" },
  { simbolo: "XMR", id: "monero" },
  { simbolo: "ADA", id: "cardano" },
];

// Cada cuántos minutos se vuelven a pedir los precios.
export const minutosDeActualizacion = 5;
