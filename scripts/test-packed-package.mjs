import { execFileSync } from 'node:child_process';
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const packageDir = resolve(repoRoot, 'packages/questions');
const fixtureDir = resolve(repoRoot, '.scratch/packed-package-consumer');
const tarballDir = resolve(fixtureDir, 'tarball');
const consumerDir = resolve(fixtureDir, 'consumer');

const run = (command, args, cwd = repoRoot) => {
  execFileSync(command, args, { cwd, stdio: 'inherit' });
};

await rm(fixtureDir, { recursive: true, force: true });
await mkdir(tarballDir, { recursive: true });
await mkdir(consumerDir, { recursive: true });

run('pnpm', ['pack', '--pack-destination', tarballDir], packageDir);

const tarballs = (await readdir(tarballDir)).filter((file) => file.endsWith('.tgz'));
if (tarballs.length !== 1) throw new Error(`Expected one tarball, found ${tarballs.length}`);

const tarball = resolve(tarballDir, tarballs[0]);
const packedFiles = execFileSync('tar', ['-tzf', tarball], { encoding: 'utf8' }).trim().split('\n');

const allowedFiles = packedFiles.every(
  (file) =>
    file.startsWith('package/dist/') ||
    file === 'package/' ||
    file === 'package/package.json' ||
    file === 'package/README.md',
);
if (!allowedFiles) throw new Error('Tarball contains files outside the public package boundary');

const requiredFiles = [
  'package/dist/index.js',
  'package/dist/linear-algebra/nonsquare-matrices.js',
  'package/dist/linear-algebra/vectors.js',
  'package/dist/types/packages/questions/src/index.d.ts',
  'package/dist/types/src/linear-algebra/lessons/nonsquare-matrices.d.ts',
];
for (const file of requiredFiles) {
  if (!packedFiles.includes(file)) throw new Error(`Tarball is missing ${file}`);
}

// Figure media ships as separate, cacheable files: never base64 inside the lesson modules,
// which would make every consumer download every figure to read one question.
const mediaFiles = packedFiles.filter((file) => /\.(webp|mp4)$/.test(file));
if (mediaFiles.length === 0) throw new Error('Tarball ships no figure media as files');

// The encodings a figure is committed in; a GIF costs several times the bytes of the same
// frames as H.264, and a lossless still several times its WebP.
const legacyMedia = packedFiles.filter((file) => /\.(gif|png|jpe?g)$/.test(file));
if (legacyMedia.length > 0) {
  throw new Error(`Tarball ships figure media as ${legacyMedia.join(', ')}`);
}

run('tar', ['-xzf', tarball, '-C', tarballDir]);
const moduleFiles = packedFiles
  .filter((file) => file.startsWith('package/dist/') && file.endsWith('.js'))
  .map((file) => resolve(tarballDir, file));

for (const file of moduleFiles) {
  const source = await readFile(file, 'utf8');
  if (source.includes('data:image/') || source.includes('data:video/')) {
    throw new Error(`Inlined figure media found in ${file}`);
  }
}

// Budgets sit just above what the package actually ships, so anything that costs a consumer
// materially more bytes fails here rather than passing quietly.
const assertUnderBudget = async (label, files, budget) => {
  const bytes = (await Promise.all(files.map(async (file) => (await stat(file)).size))).reduce(
    (total, size) => total + size,
    0,
  );
  if (bytes > budget) {
    throw new Error(`Packed ${label} total ${bytes} bytes, over the ${budget} budget`);
  }
};

// Lesson modules are question data plus scene code; media inlined back into them shows up
// here as megabytes.
await assertUnderBudget('modules', moduleFiles, 192 * 1024);
await assertUnderBudget(
  'figure media',
  mediaFiles.map((file) => resolve(tarballDir, file)),
  1600 * 1024,
);

await writeFile(
  resolve(consumerDir, 'package.json'),
  `${JSON.stringify(
    {
      name: 'community-3b1b-quizzes-packed-consumer',
      private: true,
      type: 'module',
      scripts: {
        build: 'vite build',
        typecheck: 'tsc --noEmit',
      },
      dependencies: {
        'community-3b1b-quizzes': `file:${tarball}`,
      },
      devDependencies: {
        typescript: '5.9.3',
        vite: '8.2.1',
      },
    },
    null,
    2,
  )}\n`,
);
await writeFile(
  resolve(consumerDir, 'tsconfig.json'),
  `${JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        module: 'NodeNext',
        moduleResolution: 'NodeNext',
        lib: ['ES2023', 'DOM'],
        strict: true,
        noEmit: true,
      },
      include: ['src.ts'],
    },
    null,
    2,
  )}\n`,
);
await writeFile(
  resolve(consumerDir, 'index.html'),
  '<!doctype html><html><body><script type="module" src="/src.ts"></script></body></html>\n',
);
await writeFile(
  resolve(consumerDir, 'src.ts'),
  `import { LESSONS, type QuestionDefinition } from 'community-3b1b-quizzes';
import { abstractVectorSpaces } from 'community-3b1b-quizzes/linear-algebra/abstract-vector-spaces';
import { changeOfBasisLesson } from 'community-3b1b-quizzes/linear-algebra/change-of-basis';
import { computingEigenvalues } from 'community-3b1b-quizzes/linear-algebra/computing-eigenvalues';
import { cramersRule } from 'community-3b1b-quizzes/linear-algebra/cramers-rule';
import { crossProductsIn3d } from 'community-3b1b-quizzes/linear-algebra/cross-products-in-3d';
import { crossProducts } from 'community-3b1b-quizzes/linear-algebra/cross-products';
import { determinant } from 'community-3b1b-quizzes/linear-algebra/determinant';
import { dotProductsAndDuality } from 'community-3b1b-quizzes/linear-algebra/dot-products-and-duality';
import { eigenvectorsAndEigenvalues } from 'community-3b1b-quizzes/linear-algebra/eigenvectors-and-eigenvalues';
import { inverseMatricesColumnSpaceAndNullSpace } from 'community-3b1b-quizzes/linear-algebra/inverse-matrices-column-space-and-null-space';
import { linearCombinationsSpanAndBasis } from 'community-3b1b-quizzes/linear-algebra/linear-combinations-span-and-basis';
import { linearTransformationsAndMatrices } from 'community-3b1b-quizzes/linear-algebra/linear-transformations-and-matrices';
import { matrixMultiplicationAsComposition } from 'community-3b1b-quizzes/linear-algebra/matrix-multiplication-as-composition';
import { nonsquareMatrices } from 'community-3b1b-quizzes/linear-algebra/nonsquare-matrices';
import { threeDimensionalLinearTransformations } from 'community-3b1b-quizzes/linear-algebra/three-dimensional-linear-transformations';
import { vectors } from 'community-3b1b-quizzes/linear-algebra/vectors';

const semanticLessons = [
  vectors,
  linearCombinationsSpanAndBasis,
  linearTransformationsAndMatrices,
  matrixMultiplicationAsComposition,
  threeDimensionalLinearTransformations,
  determinant,
  inverseMatricesColumnSpaceAndNullSpace,
  nonsquareMatrices,
  dotProductsAndDuality,
  crossProducts,
  crossProductsIn3d,
  cramersRule,
  changeOfBasisLesson,
  eigenvectorsAndEigenvalues,
  computingEigenvalues,
  abstractVectorSpaces,
];
const firstQuestion: QuestionDefinition | undefined = vectors.questions[0];
if (LESSONS.length !== 16) throw new Error('Expected the complete ordered catalogue');
if (semanticLessons.some((lesson, index) => lesson.slug !== LESSONS[index]?.slug)) {
  throw new Error('Expected every semantic lesson subpath in catalogue order');
}
if (nonsquareMatrices.chapter !== 8) throw new Error('Expected chapter ordering metadata');
if (firstQuestion?.type !== 'interactive') throw new Error('Expected an interactive renderer');

document.body.dataset.lesson = nonsquareMatrices.slug;
document.body.dataset.mount = typeof firstQuestion.mount;
`,
);

run('pnpm', ['install', '--ignore-workspace'], consumerDir);
run('pnpm', ['typecheck'], consumerDir);
run('pnpm', ['build'], consumerDir);
run(
  process.execPath,
  [
    '--input-type=module',
    '--eval',
    "const { nonsquareMatrices } = await import('community-3b1b-quizzes/linear-algebra/nonsquare-matrices'); if (nonsquareMatrices.slug !== 'nonsquare-matrices') process.exit(1);",
  ],
  consumerDir,
);
