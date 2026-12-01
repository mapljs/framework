export type Evaluate<T> = {
  [K in keyof T]: T[K];
} & {};

export const get_args = /*#__NO_SIDE_EFFECTS__*/ (...args: any[]): any => args;
export const get_args_with_tags =
  /*#__NO_SIDE_EFFECTS__*/
  (...tags: any[]) =>
    (...args: any[]): any =>
      tags.concat(args);
