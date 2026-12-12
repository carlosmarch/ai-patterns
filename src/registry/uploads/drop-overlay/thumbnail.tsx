import { Frame, Box, Line, tone } from "@/components/thumbnail";

export default function DropOverlayThumbnail() {
  return (
    <Frame>
      <Line x={30} y={26} w={60} className={tone.faint} />
      <Line x={110} y={40} w={60} className={tone.faint} />
      <Line x={30} y={84} w={90} className={tone.faint} />
      <Box x={16} y={14} w={168} h={92} r={10} className="fill-none stroke-foreground" />
      <Box x={78} y={44} w={14} h={18} r={3} className={tone.card} />
      <Box x={93} y={40} w={14} h={18} r={3} className={tone.muted} />
      <Box x={108} y={44} w={14} h={18} r={3} className={tone.card} />
      <Line x={74} y={70} w={52} className={tone.strong} />
    </Frame>
  );
}
