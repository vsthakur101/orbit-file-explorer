"use client";

import { useEffect, useRef } from "react";
import * as echarts from "echarts";
import type { EChartsOption, ECElementEvent } from "echarts";

export function EChart({
  option,
  height = 280,
  onElementClick,
}: {
  option: EChartsOption;
  height?: number | string;
  onElementClick?: (params: ECElementEvent) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const chart = echarts.init(containerRef.current, undefined, { renderer: "svg" });
    chartRef.current = chart;

    const resizeObserver = new ResizeObserver(() => chart.resize());
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    chartRef.current?.setOption(option, true);
  }, [option]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || !onElementClick) return;
    chart.on("click", onElementClick as never);
    return () => {
      chart.off("click", onElementClick as never);
    };
  }, [onElementClick]);

  return <div ref={containerRef} style={{ width: "100%", height }} />;
}
