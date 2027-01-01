import { formatTitle } from '../utils/format';
import { getPrefix } from 'src/foo/x';

export const greeting = () => `${getPrefix()} ${formatTitle('world')}`;
