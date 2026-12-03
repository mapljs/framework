import { route, text } from '@mapl/framework';

export default route.group(route.get('/', (c) => text(c, 'Hi')));
