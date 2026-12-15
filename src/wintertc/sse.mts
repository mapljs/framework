/**
 * An event stream controller.
 */
export interface Controller<in R = any> {
  enqueue(c: R): void;
}

/**
 * A subscriber.
 */
export interface Subscriber<in out C extends Controller = Controller> {
  /**
   * @private
   */
  constructor: Channel<C>;
}

export class Subscriber<C> {
  /**
   * Current controller.
   */
  readonly c!: C;

  /**
   * Current subscriber position in subscriber array.
   */
  private i: number;

  constructor() {
    this.i = this.constructor.subscribers.push(this) - 1;
  }

  /**
   * Start the event stream.
   */
  start(c: C): void {
    // @ts-expect-error
    this.c = c;
  }

  /**
   * Cancel the event stream.
   */
  cancel(): void {
    // release controller reference
    // @ts-expect-error
    this.c = null!;

    // @ts-expect-error
    const last_i = --this.constructor.subscriber_count,
      subs = this.constructor.subscribers;

    if (this.i !== last_i) {
      // swap stream references
      (subs[this.i] = subs[last_i]).i = this.i;

      // the index is restored when the next
      // subscriber pick the current object
      subs[last_i] = this;
    }

    // shrink subscriber array if needed
    if (last_i * 2 <= subs.length) subs.length = last_i;
  }
}

/**
 * An event channel.
 */
export interface Channel<C extends Controller = Controller> {
  readonly subscriber_count: number;

  /**
   * @private
   */
  new (): Subscriber<C>;

  /**
   * @private
   */
  subscribers: Subscriber<C>[];
}

export const channel = <C extends Controller = Controller>(): Channel<C> =>
  class extends Subscriber<C> {
    static subscriber_count = 0;
    static subscribers = [];
  };

export const broadcast = <C extends Controller>(
  chan: Channel<C>,
  chunk: Parameters<C['enqueue']>[0],
): void => {
  for (let i = 0, { subscriber_count, subscribers } = chan; i < subscriber_count; i++)
    subscribers[i].c.enqueue(chunk);
};

export const subscribe = <C extends Controller>(chan: Channel<C>): Subscriber<C> => {
  if (chan.subscriber_count === chan.subscribers.length) {
    // @ts-expect-error
    chan.subscriber_count++;
    return new chan();
  }

  const sub = chan.subscribers[chan.subscriber_count];

  // restore the correct index
  // this is a little bit faster than restore directly on cancel() callback
  // @ts-expect-error
  sub.i = chan.subscriber_count++;

  return sub;
};
