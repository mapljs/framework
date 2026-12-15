import { route } from '@mapl/framework';

import { render_page } from '../layouts/render';
import home from './home.marko';

export default route.group(render_page('/', home));
