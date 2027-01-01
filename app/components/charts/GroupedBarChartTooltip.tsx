import { useLayoutEffect, useRef, useState, type Ref, type RefObject } from "react";
import {
  Tooltip,
  useActiveTooltipLabel,
  useXAxisScale,
  useYAxisScale,
  type TooltipContentProps,
} from "recharts";
import { ChartTooltip } from "./ChartTooltip.tsx";
import { groupedBarChartTooltipPosition } from "./groupedBarChartTooltipPosition.ts";
import type { ChartRow, ChartSeries } from "./types.ts";

interface TooltipDataProps {
  series: ChartSeries[];
  data: ChartRow[];
  unit: string;
}

interface Props extends TooltipDataProps {
  trigger: "hover" | "click";
  active: boolean | undefined;
  containerRef: RefObject<HTMLElement | null>;
  groupWidth: number;
}

type GroupedBarChartTooltipContentProps = Partial<TooltipContentProps> &
  TooltipDataProps & { ref?: Ref<HTMLDivElement> };

const TooltipContent = (props: GroupedBarChartTooltipContentProps) => {
  const { active, label: position, payload = [], series, data, unit, ref } = props;

  if (!active || payload.length === 0) {
    return undefined;
  }
  return (
    <ChartTooltip
      ref={ref}
      title={typeof position === "number" ? data[position]?.label : undefined}
      entries={series.map((item, index) => {
        const value = payload.find((entry) => entry.dataKey === `values[${index}]`)?.value;
        return {
          ...item,
          value:
            typeof value === "number" ? `${value.toLocaleString("ja-JP")} ${unit}` : "データなし",
        };
      })}
    />
  );
};

export const GroupedBarChartTooltip = (props: Props) => {
  const { data, series, unit, trigger, active, containerRef, groupWidth } = props;

  const contentRef = useRef<HTMLDivElement>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number }>();
  const position = useActiveTooltipLabel();
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  const values = typeof position === "number" ? data[position]?.values : undefined;
  const y = yScale?.(values?.length ? Math.max(...values) : 0);
  const start =
    typeof position === "number" ? xScale?.(position, { position: "start" }) : undefined;
  const end = typeof position === "number" ? xScale?.(position, { position: "end" }) : undefined;
  const left =
    start == undefined || end == undefined
      ? undefined
      : start + Math.round((end - start - groupWidth) / 2);
  useLayoutEffect(() => {
    if (trigger === "click" && !active) {
      return;
    }
    const updatePosition = () => {
      if (
        left == undefined ||
        y == undefined ||
        contentRef.current == null ||
        containerRef.current == null
      ) {
        return;
      }
      const next = groupedBarChartTooltipPosition({
        bar: { left, right: left + groupWidth, top: y },
        chart: containerRef.current.getBoundingClientRect(),
        tooltip: contentRef.current.getBoundingClientRect(),
        viewport: { width: window.innerWidth, height: window.innerHeight },
      });
      setTooltipPosition((previous) =>
        previous?.x === next.x && previous.y === next.y ? previous : next,
      );
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [left, y, containerRef, active, trigger, groupWidth]);

  return (
    <Tooltip
      position={tooltipPosition}
      allowEscapeViewBox={{ x: true, y: true }}
      trigger={trigger}
      active={active}
      filterNull={false}
      cursor={{ fill: "var(--color-zinc-100)" }}
      content={<TooltipContent ref={contentRef} series={series} data={data} unit={unit} />}
      wrapperStyle={{ translate: "0 -100%", zIndex: 10 }}
      isAnimationActive={false}
    />
  );
};
