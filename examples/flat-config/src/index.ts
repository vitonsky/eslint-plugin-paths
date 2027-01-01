import { appConfig } from 'src/config/app';
import { formatTitle } from './utils';
import { greeting } from "./foo";
import { suffix } from './foo/bar/baz';

console.log(greeting() + suffix, formatTitle(appConfig.title));
