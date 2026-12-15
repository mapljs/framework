import { compile, route } from '@mapl/framework';
import evaluate from 'runtime-compiler';

import api from './api/routes.ts';

const root = route.group(
  [
    // dependency injection here...
  ],
  { '/api': api },
);

export default {
  fetch: evaluate(compile(root))(root),
};
