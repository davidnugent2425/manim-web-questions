// A tiny emission/subscription state holder.
//
// Framework-agnostic transport between a scene (publisher) and the shell (subscriber):
// the scene publishes state here; the shell renders from it instead of the scene
// poking at host DOM. Unit-testable in isolation.

export type StateListener<S> = (state: S) => void;

export interface StateMachine<S> {
  getState(): S;
  setState(state: S): void;
  /** Subscribe. Returns an unsubscribe function. */
  onState(listener: StateListener<S>): () => void;
}

export const createStateMachine = <S>(initial: S): StateMachine<S> => {
  let state = initial;
  const listeners = new Set<StateListener<S>>();

  return {
    getState: () => state,
    setState(next) {
      state = next;
      for (const listener of [...listeners]) listener(state);
    },
    onState(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};
