// The minimal host the browser specs drive: a fixture picker, a mount container, and the
// Check/Reset controls every real host provides. It exercises the package's whole public
// contract — `QuestionMount`, `SceneApi`, and `SceneState` — and nothing else.
import { setTheme, type SceneApi, type SceneState } from '../../src/index';
import { fixtures } from './fixtures';

const picker = document.querySelector<HTMLSelectElement>('[data-test="question-picker"]')!;
const host = document.querySelector<HTMLDivElement>('[data-test="host"]')!;
const check = document.querySelector<HTMLButtonElement>('[data-test="check"]')!;
const reset = document.querySelector<HTMLButtonElement>('[data-test="reset"]')!;
const verdict = document.querySelector<HTMLParagraphElement>('[data-test="verdict"]')!;

let api: SceneApi | null = null;
let unsubscribe: (() => void) | null = null;

const verdictText = (state: SceneState): string => {
  if (state.kind === 'not-ready') return 'Loading — check again in a moment.';
  if (state.kind !== 'graded') return '';
  return state.result.ok ? 'Correct!' : 'Not quite.';
};

const render = (state: SceneState): void => {
  verdict.textContent = verdictText(state);
  check.disabled = state.kind === 'graded';
};

const mountFixture = (id: string): void => {
  unsubscribe?.();
  api?.dispose();
  setTheme({}); // back to defaults; a themed fixture re-applies its own override
  api = fixtures[id](host);
  unsubscribe = api.onState(render);
  render(api.getState());
};

for (const id of Object.keys(fixtures)) {
  const option = document.createElement('option');
  option.value = id;
  option.textContent = id;
  picker.append(option);
}

picker.addEventListener('change', () => mountFixture(picker.value));
check.addEventListener('click', () => api?.checkAnswer());
reset.addEventListener('click', () => api?.reset());

mountFixture(picker.value);
