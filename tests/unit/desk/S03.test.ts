import { units } from '@/desk/P09/S03';
import { deskSuite } from './desk.suite';
import { theorySuite } from './S01.kit';

deskSuite(units, { theory: units.map((u) => u.id) });
theorySuite(units.slice(0, 2), { scenes: 6, ends: 3 });
theorySuite(units.slice(2), { scenes: 6, ends: 4 });
