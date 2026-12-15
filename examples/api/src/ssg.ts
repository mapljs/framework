import { compile, route } from '@mapl/framework';
import ssg from './ssg/routes.ts';

const root = route.group(
  [
    // dependency injection here...
  ],
  { '/': ssg },
);

export default {
  fetch: compile(root)(root),
};
