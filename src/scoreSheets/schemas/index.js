import { catanSchema, CatanTable } from './catan.jsx';
import { sevenWondersSchema } from './sevenWonders';
import { azulSchema } from './azul';
import { cascadiaSchema } from './cascadia';
import { duelSchema, DuelTable } from './duel.jsx';
import { unoSchema, UnoTable } from './uno.jsx';
import { rummikubSchema, RummikubTable } from './rummikub.jsx';
import { splendorSchema } from './splendor';
import { skeweredMasterSchema } from './skeweredMaster';
import { takenovoSchema } from './takenoko';
import { littleTownsSchema } from './littleTowns';
import { diceThroneSchema, DiceThroneTable } from './dicethrone.jsx';
import { splendorDuelSchema, SplendorDuelTable } from './splendorduel.jsx';
import { unmatchedSchema, UnmatchedTable } from './unmatched/index.jsx';
import { saboteurSchema, SaboteurTable } from './saboteur.jsx';
import { radlandsSchema, RadlandsTable } from './radlands.jsx';
import { stellaSchema } from './stella';
import { dixitSchema } from './dixit';
import { yachtDiceSchema } from './yachtDice';
import { lasVegasSchema } from './lasVegas';
import { sixNimmtSchema } from './sixnimmt';
import SixNimmtTable from './SixNimmtTable';
import { lostCitiesSchema } from './lostCities';
import { castlesOfBurgundySchema } from './castlesOfBurgundy';
import { wingspanSchema } from './wingspan';
import { carcassonneSchema } from './carcassonne';
import { harmoniesSchema } from './harmonies';
import { coffeeRushSchema, coffeeRushWinterSchema } from './coffeeRush';
import { sevenWondersDuelSchema } from './sevenWondersDuel';
import SevenWondersDuelTable from './SevenWondersDuelTable';
import FlatTable from '../tables/FlatTable';
import SectionedTable from '../tables/SectionedTable';

export const SCORE_SCHEMAS = {
  1:  { ...catanSchema,          TableComponent: CatanTable },
  2:  { ...sevenWondersSchema,   TableComponent: FlatTable },
  3:  { ...cascadiaSchema,       TableComponent: SectionedTable },
  4:  { ...azulSchema,           TableComponent: FlatTable },
  6:  { ...duelSchema,           TableComponent: DuelTable },
  8:  { ...unoSchema,            TableComponent: UnoTable },
  9:  { ...rummikubSchema,       TableComponent: RummikubTable },
  10: { ...splendorSchema,        TableComponent: FlatTable },
  11: { ...skeweredMasterSchema,  TableComponent: FlatTable },
  12: { ...takenovoSchema,        TableComponent: FlatTable },
  13: { ...littleTownsSchema,     TableComponent: FlatTable },
  14: { ...diceThroneSchema,      TableComponent: DiceThroneTable },
  15: { ...splendorDuelSchema,    TableComponent: SplendorDuelTable },
  16: { ...unmatchedSchema,       TableComponent: UnmatchedTable },
  17: { ...saboteurSchema,       TableComponent: SaboteurTable },
  19: { ...radlandsSchema,       TableComponent: RadlandsTable },
  20: { ...stellaSchema,         TableComponent: FlatTable },
  21: { ...dixitSchema,          TableComponent: FlatTable },
  22: { ...yachtDiceSchema,          TableComponent: FlatTable },
  23: { ...lasVegasSchema,           TableComponent: FlatTable },
  24: { ...sixNimmtSchema,           TableComponent: SixNimmtTable },
  25: { ...lostCitiesSchema,         TableComponent: FlatTable },
  26: { ...castlesOfBurgundySchema,  TableComponent: FlatTable },
  27: { ...wingspanSchema,           TableComponent: FlatTable },
  28: { ...carcassonneSchema,        TableComponent: FlatTable },
  29: { ...harmoniesSchema,          TableComponent: FlatTable },
  30: { ...coffeeRushSchema,         TableComponent: FlatTable },
  31: { ...coffeeRushWinterSchema,   TableComponent: FlatTable },
  32: { ...sevenWondersDuelSchema,   TableComponent: SevenWondersDuelTable },
};
