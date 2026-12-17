import { Frame, Box, Button, Line, tone } from "@/components/thumbnail";

export default function FolderAccessThumbnail() {
  return (
    <Frame>
      <Box x={22} y={32} w={156} h={56} r={8} />
      <Box x={32} y={41} w={11} h={11} r={3} className={tone.muted} />
      <Line x={48} y={42} w={40} className={tone.strong} />
      <Box x={91} y={40.5} w={52} h={8} r={2} className={tone.muted} />
      <Line x={48} y={53} w={96} h={3} className={tone.text} />
      <Button x={32} y={70} w={30} h={10} outline />
      <Button x={122} y={70} w={46} h={10} />
    </Frame>
  );
}
