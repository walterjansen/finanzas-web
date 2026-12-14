"use client";

import { useState } from "react";
import type { Punto } from "../lib/datos";

const ANCHO = 700;
const ALTO = 220;
const M = { arriba: 12, derecha: 12, abajo: 28, izquierda: 64 };

export default function GraficoDolar({ puntos }: { puntos: Punto[] }) {
  const [activo, setActivo] = useState<number | null>(null);
  if (puntos.length < 2) return <p className="error">No hay datos suficientes para el gráfico.</p>;

  const valores = puntos.map((p) => p.venta);
  const minimo = Math.min(...valores);
  const maximo = Math.max(...valores);
  const margen = (maximo - minimo || maximo * 0.01) * 0.15;
  const yMin = minimo - margen;
  const yMax = maximo + margen;

  const ancho = ANCHO - M.izquierda - M.derecha;
  const alto = ALTO - M.arriba - M.abajo;
  const x = (i: number) => M.izquierda + (i / (puntos.length - 1)) * ancho;
  const y = (v: number) => M.arriba + (1 - (v - yMin) / (yMax - yMin)) * alto;

  const linea = puntos.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.venta).toFixed(1)}`).join(" ");
  const marcas = [0, 1, 2, 3].map((k) => yMin + ((yMax - yMin) * k) / 3);
  const fechasEje = [0, Math.floor((puntos.length - 1) / 2), puntos.length - 1];

  function mover(e: React.PointerEvent<SVGSVGElement>) {
    const caja = e.currentTarget.getBoundingClientRect();
    const xSvg = ((e.clientX - caja.left) / caja.width) * ANCHO;
    const i = Math.round(((xSvg - M.izquierda) / ancho) * (puntos.length - 1));
    setActivo(Math.max(0, Math.min(puntos.length - 1, i)));
  }

  const punto = activo != null ? puntos[activo] : puntos[puntos.length - 1];
  const variacion = ((valores[valores.length - 1] - valores[0]) / valores[0]) * 100;

  return (
    <div className="grafico">
      <p className="lectura">
        <span>{fechaLarga(punto.fecha)}</span>
        <strong>$ {num(punto.venta)}</strong>
        {activo == null && (
          <span className={variacion > 0 ? "sube" : variacion < 0 ? "baja" : ""}>
            {variacion > 0 ? "+" : ""}
            {num(variacion)}% en el período
          </span>
        )}
      </p>
      <svg
        viewBox={`0 0 ${ANCHO} ${ALTO}`}
        role="img"
        aria-label={`Dólar oficial venta, de $ ${num(valores[0])} a $ ${num(valores[valores.length - 1])}`}
        onPointerMove={mover}
        onPointerLeave={() => setActivo(null)}
      >
        {marcas.map((v) => (
          <g key={v}>
            <line className="grilla" x1={M.izquierda} x2={ANCHO - M.derecha} y1={y(v)} y2={y(v)} />
            <text className="eje" x={M.izquierda - 8} y={y(v) + 4} textAnchor="end">
              {num(v, 0)}
            </text>
          </g>
        ))}
        {fechasEje.map((i, k) => (
          <text
            key={i}
            className="eje"
            x={x(i)}
            y={ALTO - 8}
            textAnchor={k === 0 ? "start" : k === 2 ? "end" : "middle"}
          >
            {fechaCorta(puntos[i].fecha)}
          </text>
        ))}
        <path className="serie" d={linea} />
        {activo != null && (
          <>
            <line className="cruz" x1={x(activo)} x2={x(activo)} y1={M.arriba} y2={ALTO - M.abajo} />
            <circle className="punto" cx={x(activo)} cy={y(puntos[activo].venta)} r={5} />
          </>
        )}
        <rect x={M.izquierda} y={M.arriba} width={ancho} height={alto} fill="transparent" />
      </svg>
    </div>
  );
}

function num(v: number, decimales = 2) {
  return v.toLocaleString("es-AR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
}

function fechaCorta(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

function fechaLarga(iso: string) {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}
