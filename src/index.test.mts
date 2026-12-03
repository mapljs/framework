import { hook, route, compile, text } from './index.mts';

const $org = hook.id<string>();

hook.parse(hook.id(), () => 'Hi');

const router = route.group(
  {
    '/@:org': route.group(
      [
        hook.parse($org, (_, params) => {
          const org = params.org!;
          if (org !== 'mapl') throw new Error('invalid org');
          return org;
        }),
      ],
      route.get('/:id+', (org, c, params) => text(c, `package: @${org}/${params.id}`), $org),
    ),
  },
  route.get('/:id', (c, params) => text(c, params.id)),
  route.get('/*', (c) => text(c, c.req.url)),
);

const build = compile(router);
const o = {
  fetch: build(router),
};
console.log(o.fetch.toString());

export default o;
