"use client";

import type { Installment } from "@/lib/finance";
import { money } from "@/lib/format";
import LineChart, { type LineAnnotation, type LineSeries } from "./LineChart";

const balances = (schedule: Installment[]): number[] => schedule.map((row) => row.balance);

/**
 * Saldo devedor ao longo do tempo.
 *
 * Duas séries quando há amortização extra: a linha cheia é o cenário com os
 * aportes, a tracejada é o contrato original. A distância entre elas é
 * exatamente o que o visitante ganha ao amortizar — por isso o gráfico existe.
 */
export default function BalanceChart({
  withExtra,
  baseline,
  label = "Saldo devedor",
}: {
  withExtra: Installment[];
  baseline: Installment[] | null;
  label?: string;
}) {
  const main: LineSeries = {
    label: baseline ? "Com amortização extra" : label,
    color: "var(--series-1)",
    points: balances(withExtra),
  };
  const series = [main];
  if (baseline) {
    series.push({
      label: "Sem amortização extra",
      color: "var(--series-3)",
      dashed: true,
      points: balances(baseline),
    });
  }

  const lastWithExtra = withExtra[withExtra.length - 1];
  const annotations: LineAnnotation[] = [
    {
      month: lastWithExtra.month,
      value: lastWithExtra.balance,
      text: `quitado em ${Math.ceil(lastWithExtra.month / 12)} anos`,
      color: "var(--series-1)",
      align: "end",
    },
  ];
  const lastBaseline = baseline?.[baseline.length - 1];
  if (lastBaseline && lastBaseline.month !== lastWithExtra.month) {
    annotations.push({
      month: lastBaseline.month,
      value: lastBaseline.balance,
      text: `sem extra: ${Math.ceil(lastBaseline.month / 12)} anos`,
      color: "var(--series-3)",
      align: "end",
    });
  }

  return (
    <LineChart
      series={series}
      annotations={annotations}
      ariaLabel={`Saldo devedor ao longo de ${Math.ceil(lastWithExtra.month / 12)} anos`}
      formatValue={money}
      tooltipTitle={(month) => `Mês ${month} · ano ${Math.ceil(Math.max(month, 1) / 12)}`}
    />
  );
}
