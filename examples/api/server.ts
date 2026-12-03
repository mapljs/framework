import { compile, route } from '@mapl/framework';
import evaluate from 'runtime-compiler';

import routes from './src';

const root = route.group(
  [
    // dependency injection here...
  ],
  { '/': routes },
);

export default {
  fetch: evaluate(compile(root))(root),
};
