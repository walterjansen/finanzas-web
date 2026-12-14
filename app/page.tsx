import { seccionDolar, seccionAcciones, seccionCriptos, historicoOficial, type Seccion } from "../lib/datos";
import { minutosDeActualizacion, diasGraficoDolar } from "../lista";
import GraficoDolar from "../components/GraficoDolar";

export const revalidate = 300;

export default async function Inicio() {
  const [dolar, acciones, criptos, historico] = await Promise.all([
    seccionDolar(),
    seccionAcciones(),
    seccionCriptos(),
    historicoOficial(),
  ]);
  const ahora = new Date().toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <main>
      <header>
        <h1>Mercados - Info de interés para Walter</h1>
        <p className="sub">
          Actualizado {ahora} · se renueva cada {minutosDeActualizacion} minutos
        </p>
      </header>
      <Bloque seccion={dolar} />
      {diasGraficoDolar > 0 && (
        <section>
          <div className="titulo">
            <h2>Dólar oficial, últimos {diasGraficoDolar} días</h2>
            <span>Precio de venta · ArgentinaDatos</span>
          </div>
          {historico.error ? (
            <p className="error">No se pudieron cargar los datos ({historico.error}).</p>
          ) : (
            <GraficoDolar puntos={historico.puntos} />
          )}
        </section>
      )}
      <Bloque seccion={acciones} />
      <Bloque seccion={criptos} />
    </main>
  );
}

function Bloque({ seccion }: { seccion: Seccion }) {
  const etiquetas = seccion.filas[0]?.valores.map((v) => v.etiqueta) ?? [];
  const conVariacion = seccion.filas.some((f) => f.variacion !== undefined);
  return (
    <section>
      <div className="titulo">
        <h2>{seccion.titulo}</h2>
        <span>{seccion.nota}</span>
      </div>
      {seccion.error ? (
        <p className="error">No se pudieron cargar los datos ({seccion.error}).</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th></th>
              {etiquetas.map((e) => (
                <th key={e}>{e}</th>
              ))}
              {conVariacion && <th>Var. %</th>}
            </tr>
          </thead>
          <tbody>
            {seccion.filas.map((f) => (
              <tr key={f.nombre}>
                <td>
                  <strong>{f.nombre}</strong>
                  {f.detalle && <small>{f.detalle}</small>}
                </td>
                {f.valores.map((v) => (
                  <td key={v.etiqueta}>{dinero(v.valor, v.moneda)}</td>
                ))}
                {conVariacion && <td className={clase(f.variacion)}>{porcentaje(f.variacion)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function dinero(valor: number | null, moneda: "ARS" | "USD") {
  if (valor == null) return "—";
  const decimales = valor < 1 ? 4 : 2;
  const n = valor.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: decimales });
  return moneda === "USD" ? `US$ ${n}` : `$ ${n}`;
}

function porcentaje(v: number | null | undefined) {
  if (v == null) return "—";
  return `${v > 0 ? "+" : ""}${v.toLocaleString("es-AR", { maximumFractionDigits: 2 })}%`;
}

function clase(v: number | null | undefined) {
  if (v == null || v === 0) return "";
  return v > 0 ? "sube" : "baja";
}
