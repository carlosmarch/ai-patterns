import { Frame, Box, Button, Dot, Line, tone } from "@/components/thumbnail";

export default function TakeControlThumbnail() {
  return (
    <Frame>
      <Dot cx={34} cy={14} r={2.5} className={tone.faint} />
      <Dot cx={44} cy={14} r={2.5} className={tone.faint} />
      <Box x={54} y={8} w={122} h={12} r={6} />
      <Box x={24} y={26} w={152} h={66} r={8} />
      <Line x={36} y={38} w={70} className={tone.strong} />
      <Line x={36} y={48} w={96} />
      <Line x={36} y={56} w={80} />
      <Box x={36} y={66} w={40} h={14} r={4} className={tone.muted} />
      <Dot cx={70} cy={74} r={3.5} className={tone.strong} />
      <Dot cx={70} cy={74} r={7} className="fill-none stroke-foreground/40" />
      <Button x={24} y={98} w={152} h={14} />
    </Frame>
  );
}
