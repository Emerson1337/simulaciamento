"use client";

import type { Installment } from "@/lib/finance";
import { money2 } from "@/lib/format";
import LineChart, { type LineSeries } from "./LineChart";

/**
 * Parcela mês a mês.
 *
 * É o gráfico que separa SAC de Price na prática: em SAC a linha cai o contrato
 * inteiro, em Price ela fica reta e só os seguros a movem.
 */
export default function PaymentChart({
  schedule,
  extraMonthly,
}: {
  schedule: Installment[];
  extraMonthly: number;
}) {
  const payments = schedule.slice(1).map((row) => row.payment);
  if (payments.length === 0) return null;

  const series: LineSeries[] = [
    {
      label: "Parcela",
      color: "var(--series-2)",
      points: [payments[0], ...payments],
    },
  ];
  if (extraMonthly > 0) {
    series.push({
      label: "Parcela + aporte extra",
      color: "var(--series-3)",
      dashed: true,
      points: [payments[0] + extraMonthly, ...payments.map((value) => value + extraMonthly)],
    });
  }

  return (
    <LineChart
      series={series}
      height={240}
      area={false}
      ariaLabel="Valor da parcela mês a mês ao longo do contrato"
      formatValue={money2}
      tooltipTitle={(month) => `Mês ${Math.max(month, 1)}`}
    />
  );
}
