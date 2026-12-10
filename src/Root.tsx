import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { StickManTest } from "./character/StickManTest";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="StickManTest"
        component={StickManTest}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
