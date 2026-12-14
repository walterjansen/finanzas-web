import { dolares, acciones, criptos, minutosDeActualizacion, diasGraficoDolar } from "../lista";

const revalidate = minutosDeActualizacion * 60;

export type Fila = {
  nombre: string;
  detalle?: string;
  valores: { etiqueta: string; valor: number | null; moneda: "ARS" | "USD" }[];
  variacion?: number | null;
};

export type Seccion = { titulo: string; nota: string; filas: Fila[]; error?: string };

const nombresDolar: Record<string, string> = {
  oficial: "Oficial",
  blue: "Blue",
  bolsa: "MEP",
  contadoconliqui: "CCL",
  tarjeta: "Tarjeta",
  mayorista: "Mayorista",
  cripto: "Cripto",
};

async function pedir<T>(url: string): Promise<T> {
  const res = await fetch(url, { next: { revalidate } });
  if (!res.ok) throw new Error(`La fuente respondió ${res.status}`);
  return res.json() as Promise<T>;
}

export async function seccionDolar(): Promise<Seccion> {
  const base: Seccion = { titulo: "Dólar", nota: "Pesos por dólar · DolarApi", filas: [] };
  try {
    type D = { casa: string; compra: number | null; venta: number | null; fechaActualizacion: string };
    const datos = await pedir<D[]>("https://dolarapi.com/v1/dolares");
    base.filas = dolares.map((casa) => {
      const d = datos.find((x) => x.casa === casa);
      return {
        nombre: nombresDolar[casa] ?? casa,
        detalle: d ? fechaCorta(d.fechaActualizacion) : "Sin datos",
        valores: [
          { etiqueta: "Compra", valor: d?.compra ?? null, moneda: "ARS" },
          { etiqueta: "Venta", valor: d?.venta ?? null, moneda: "ARS" },
        ],
      };
    });
  } catch (e) {
    base.error = mensaje(e);
  }
  return base;
}

export async function seccionAcciones(): Promise<Seccion> {
  const base: Seccion = {
    titulo: "Acciones y CEDEARs",
    nota: "Último precio en pesos en BYMA · Data912",
    filas: [],
  };
  try {
    type A = { symbol: string; c: number | null; pct_change: number | null };
    const [cedears, locales] = await Promise.all([
      pedir<A[]>("https://data912.com/live/arg_cedears"),
      pedir<A[]>("https://data912.com/live/arg_stocks"),
    ]);
    const todos = [...cedears, ...locales];
    base.filas = acciones.map((ticker) => {
      const a = todos.find((x) => x.symbol === ticker.toUpperCase());
      return {
        nombre: ticker.toUpperCase(),
        detalle: a ? undefined : "No encontrado",
        valores: [{ etiqueta: "Precio", valor: a?.c ?? null, moneda: "ARS" }],
        variacion: a?.pct_change ?? null,
      };
    });
  } catch (e) {
    base.error = mensaje(e);
  }
  return base;
}

export async function seccionCriptos(): Promise<Seccion> {
  const base: Seccion = { titulo: "Cripto", nota: "Precio en dólares · CoinGecko", filas: [] };
  try {
    type C = Record<string, { usd?: number; usd_24h_change?: number }>;
    const ids = criptos.map((c) => c.id).join(",");
    const datos = await pedir<C>(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
    );
    base.filas = criptos.map(({ simbolo, id }) => {
      const c = datos[id];
      return {
        nombre: simbolo,
        detalle: c ? undefined : "No encontrado",
        valores: [{ etiqueta: "Precio", valor: c?.usd ?? null, moneda: "USD" }],
        variacion: c?.usd_24h_change ?? null,
      };
    });
  } catch (e) {
    base.error = mensaje(e);
  }
  return base;
}

export type Punto = { fecha: string; venta: number };

// Histórico diario del dólar oficial · ArgentinaDatos
export async function historicoOficial(): Promise<{ puntos: Punto[]; error?: string }> {
  if (diasGraficoDolar <= 0) return { puntos: [] };
  try {
    type H = { fecha: string; venta: number | null };
    const res = await fetch("https://api.argentinadatos.com/v1/cotizaciones/dolares/oficial", {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`La fuente respondió ${res.status}`);
    const datos = (await res.json()) as H[];
    const desde = new Date(Date.now() - diasGraficoDolar * 86400000).toISOString().slice(0, 10);
    const puntos = datos
      .filter((d) => d.fecha >= desde && d.venta != null)
      .map((d) => ({ fecha: d.fecha, venta: d.venta as number }));
    return { puntos };
  } catch (e) {
    return { puntos: [], error: mensaje(e) };
  }
}

function fechaCorta(iso: string) {
  return new Date(iso).toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mensaje(e: unknown) {
  return e instanceof Error ? e.message : "Error desconocido";
}
