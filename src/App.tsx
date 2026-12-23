import { useEffect } from "react";
import { useGame } from "./store/game";
import Title from "./screens/Title";
import Select from "./screens/Select";
import Tower from "./screens/Tower";
import Boon from "./screens/Boon";
import Result from "./screens/Result";
import BattleScreen from "./screens/battle/BattleScreen";

export default function App() {
  const screen = useGame((s) => s.screen);
  const init = useGame((s) => s.init);
  const hasBattle = useGame((s) => s.battle !== null);
  const pickStep = useGame((s) => s.pickStep);
  useEffect(() => { init(); }, [init]);
  useEffect(() => { window.scrollTo(0, 0); }, [screen]);

  switch (screen) {
    case "title": return <Title />;
    case "select": return <Select key={pickStep} />;
    case "collection": return <Select view />;
    case "tower": return <Tower />;
    case "boon": return <Boon />;
    case "result": return <Result />;
    case "battle": return hasBattle ? <BattleScreen /> : <Title />;
  }
}
