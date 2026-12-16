import { Frame, Box, Button, Dot, Line, tone } from "@/components/thumbnail";

export default function NextStepCardThumbnail() {
  return (
    <Frame>
      <Line x={30} y={14} w={110} className={tone.faint} />
      <Line x={30} y={22} w={80} className={tone.faint} />
      <Box x={24} y={34} w={152} h={74} r={8} />
      <Line x={36} y={46} w={106} />
      <Line x={36} y={54} w={84} />
      <Dot cx={165} cy={48} r={2.5} className={tone.faint} />
      <Line x={36} y={68} w={92} className={tone.strong} />
      <Button x={36} y={83} w={44} h={14} />
      <Button x={86} y={83} w={30} h={14} className={tone.muted} />
    </Frame>
  );
}
