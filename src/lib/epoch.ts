// An instance-scoped build-epoch token for async scene mounts.
//
// A question's build() is async: it must `await` rendered axis labels and MathTex
// before it can mutate the scene. If that build is interrupted by a newer reset(),
// dispose(), or a shell question-switch, the stale continuation must stop mutating
// instead of dereferencing a scene that teardown() just nulled. Shared by every
// question scene; each mount gets its own instance so two simultaneously-live mounts
// of the same question never spuriously supersede each other.

export interface BuildEpoch {
  /** Start a new build; returns the token the caller must re-check after each await. */
  begin(): number;
  /** Invalidate any currently in-flight build (call from teardown before nulling ctx). */
  supersede(): void;
  /** True while `token` is still current, i.e. the build still owns the scene. */
  isCurrent(token: number): boolean;
}

export const createBuildEpoch = (): BuildEpoch => {
  let epoch = 0;
  return {
    begin: () => ++epoch,
    supersede: () => {
      epoch += 1;
    },
    isCurrent: (token) => token === epoch,
  };
};
