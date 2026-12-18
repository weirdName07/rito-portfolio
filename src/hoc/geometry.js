export const sizes = {
  arcade: [400,510],
  world: [982, 700],
  slack: [953, 700],
  note: [392, 338], resume: [690, 810], finder: [810, 530], safari: [960, 670], terminal: [752, 445],
  txtfile: [570, 530], imgfile: [680, 530], photos: [840, 580],
  studio: [890, 640], journal: [745, 608], contact: [540, 620], about: [730, 585],
};

export function fit(rect, area) {
  const width = Math.min(area.width, Math.max(360, rect.width));
  const height = Math.min(area.height, Math.max(225, rect.height));
  const left = Math.min(Math.max(0, rect.left), area.width - width);
  const top = Math.min(Math.max(0, rect.top), area.height - height);
  return { left, top, width, height };
}

export function place(id, area, side) {
  const [width, height] = sizes[id];
  if (side) return { left: side === "left" ? 0 : area.width / 2, top: 0, width: area.width / 2, height: area.height };
  const offset = ["txtfile", "imgfile", "resume"].includes(id) ? 48 : 0;
  return fit({ width, height, left: (area.width - width) / 2 + offset,
    top: (area.height - height) * 0.42 + offset / 2 }, area);
}
