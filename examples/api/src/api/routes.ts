import { route, text } from '@mapl/framework';

import { render_page } from '../layouts/render';
import home from '../ssg/home.marko';

export default route.group(
  route.get('/', (c) => text(c, 'Hi')),
  render_page('/home', home),
);
