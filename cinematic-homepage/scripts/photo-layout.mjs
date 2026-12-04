export function collageFrames(width, height, count, copyBottom = 0) {
  if (!count) return [];
  const mobile = width <= 820;
  const compact = height < 660;

  if (!mobile && count === 4) {
    const w = Math.min(width * .214, height * .34, 340);
    const h = Math.min(height * (compact ? .39 : .46), w * 1.26);
    const centerX = [.165, .385, .615, .825];
    const centerY = compact ? [.65, .72, .64, .70] : [.59, .67, .58, .65];
    return centerX.map((center, index) => ({
      x: width * center - w / 2, y: height * centerY[index] - h / 2, w, h,
      r: [-7, 5, -5, 6][index], pad: 10, foot: 37,
    }));
  }

  const columns = Math.min(count, mobile ? (count > 6 ? 3 : 2) : 4);
  const rows = Math.ceil(count / columns);
  const gap = mobile ? 12 : 24;
  const top = Math.max(height * (mobile ? (height < 690 ? .36 : .34) : .33), copyBottom + 16);
  const maxWidth = rows > 1 ? (mobile ? 205 : 275) : (mobile ? 260 : 340);
  const w = Math.min((width - (mobile ? 50 : width * .13) - gap * (columns - 1)) / columns, maxWidth);
  const h = Math.min((height * .91 - top - gap * (rows - 1)) / rows, w * 1.15,
    height * (mobile ? (rows === 1 ? .42 : .25) : .46));
  return Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / columns);
    const inRow = Math.min(columns, count - row * columns);
    const left = (width - inRow * w - (inRow - 1) * gap) / 2;
    const offset = index % columns;
    return {
      x: left + offset * (w + gap), y: top + row * (h + gap) + (offset % 2 ? 9 : 0), w, h,
      r: [-3, 3, -2, 3][index % 4], pad: mobile ? 6 : 9, foot: mobile ? 25 : 34,
    };
  });
}

export function reelFrames(width, height, count) {
  const mobile = width <= 820;
  const w = mobile ? width * .73 : Math.min(width * .36, 560);
  const h = mobile ? height * .41 : height * (height < 660 ? .39 : .45);
  const gap = mobile ? 14 : 24;
  const y = height * (mobile ? .38 : height < 660 ? .40 : .35);
  const start = count === 1 ? (width - w) / 2 : mobile ? 25 : width * .065;
  return Array.from({ length: count }, (_, index) => ({
    x: start + index * (w + gap), y, w, h, pad: mobile ? 6 : 9, foot: mobile ? 28 : 36,
  }));
}

export function selectReelFrame(frames, width, travel, pointer, focusedIndex = -1) {
  if (pointer && pointer.x >= 0 && pointer.x < width) {
    const hit = frames.findIndex(frame => {
      const left = frame.x - travel;
      return pointer.x >= left && pointer.x < left + frame.w && pointer.y >= frame.y && pointer.y < frame.y + frame.h;
    });
    if (hit !== -1) return hit;
  }

  const focused = frames[focusedIndex];
  if (focused && focused.x - travel < width && focused.x + focused.w - travel > 0) return focusedIndex;
  const distance = frame => Math.abs(frame.x - travel + frame.w / 2 - width / 2);
  return frames.reduce((closest, frame, index) => closest === -1 || distance(frame) < distance(frames[closest]) ? index : closest, -1);
}
