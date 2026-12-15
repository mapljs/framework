import { hook, route, compile, plain } from './index.mts';

const $org = hook.id<string>();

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
      route.get('/:id+', (org, c, params) => plain(`package: @${org}/${params.id}`, c), $org),
    ),
  },
  route.get('/:id', (c, params) => plain(params.id, c)),
  route.get('/*', (c) => plain(c.req.url, c)),
);

const build = compile(router);
const o = {
  fetch: build(router),
};
console.log(o.fetch.toString());

export default o;
