export function buildFlourishRibbon(endX: number, x0 = 10, baseY = 122, heightScale = 1): string {
  const x1 = endX + 12;
  const span = x1 - x0;
  const midX = x0 + span * 0.48;
  const peakX = x0 + span * 0.78;
  const y = (dy: number) => +(baseY + dy * heightScale).toFixed(2);

  return (
    `M ${x0} ${y(0)} ` +
    `C ${x0 + span * 0.16} ${y(-9)}, ${x0 + span * 0.34} ${y(4)}, ${midX} ${y(-4)} ` +
    `C ${x0 + span * 0.64} ${y(-11)}, ${peakX} ${y(-1)}, ${x1} ${y(-8)} ` +
    `Q ${x1 + 10} ${y(-10)}, ${x1 + 4} ${y(-5)} ` +
    `C ${peakX} ${y(2.5)}, ${x0 + span * 0.64} ${y(-7.8)}, ${midX} ${y(-0.6)} ` +
    `C ${x0 + span * 0.34} ${y(7.6)}, ${x0 + span * 0.16} ${y(-6.8)}, ${x0} ${y(1.2)} Z`
  );
}

export function buildFlourishGuide(endX: number, x0 = 6, baseY = 122.5, heightScale = 1): string {
  const x1 = endX + 18;
  const span = x1 - x0;
  const y = (dy: number) => +(baseY + dy * heightScale).toFixed(2);

  return (
    `M ${x0} ${y(0)} ` +
    `C ${x0 + span * 0.16} ${y(-8.5)}, ${x0 + span * 0.34} ${y(5)}, ${x0 + span * 0.48} ${y(-3)} ` +
    `C ${x0 + span * 0.64} ${y(-10)}, ${x0 + span * 0.78} ${y(0)}, ${x1} ${y(-8)}`
  );
}
