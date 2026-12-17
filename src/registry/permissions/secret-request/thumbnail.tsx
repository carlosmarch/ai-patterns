import { Frame, Box, Button, Line, tone } from "@/components/thumbnail";

export default function SecretRequestThumbnail() {
  return (
    <Frame>
      <Box x={22} y={22} w={156} h={76} r={8} />
      <Box x={32} y={31} w={11} h={11} r={3} className={tone.muted} />
      <Line x={48} y={32} w={78} className={tone.strong} />
      <Line x={48} y={40} w={110} h={3} className={tone.text} />
      <Line x={48} y={46} w={84} h={3} className={tone.text} />
      <Box x={32} y={56} w={136} h={14} r={4} className={tone.muted} />
      <Line x={38} y={61.5} w={40} h={3} className={tone.mid} />
      <Button x={32} y={80} w={26} h={10} outline />
      <Button x={134} y={80} w={34} h={10} />
    </Frame>
  );
}
