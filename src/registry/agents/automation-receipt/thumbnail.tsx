import { Frame, Box, Button, Dot, Line, tone } from "@/components/thumbnail";

export default function AutomationReceiptThumbnail() {
  return (
    <Frame>
      <Box x={36} y={8} w={128} h={22} />
      <Line x={44} y={13} w={34} className={tone.faint} />
      <Line x={44} y={21} w={82} />
      <rect x={45.6} y={30} width={0.8} height={50} className={tone.mid} />
      <Dot cx={46} cy={36} r={3.5} className={tone.card} />
      <Line x={54} y={34} w={40} className={tone.faint} />
      <Box x={36} y={42} w={128} h={22} />
      <Line x={44} y={47} w={30} className={tone.faint} />
      <Line x={44} y={55} w={58} className={tone.strong} />
      <Dot cx={46} cy={72} r={3.5} className={tone.card} />
      <Line x={54} y={70} w={52} className={tone.faint} />
      <Box x={36} y={80} w={128} h={32} className={tone.muted} />
      <Line x={44} y={86} w={88} />
      <Button x={44} y={97} w={26} h={9} />
      <Button x={73} y={97} w={22} h={9} outline />
      <Button x={98} y={97} w={22} h={9} outline />
    </Frame>
  );
}
