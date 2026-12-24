import { units } from '@/desk/P09/S08';
import { deskSuite } from './desk.suite';
import { theorySuite } from './S01.kit';

deskSuite(units, { theory: units.map((u) => u.id) });
theorySuite(units, { scenes: 5, ends: 3 });
