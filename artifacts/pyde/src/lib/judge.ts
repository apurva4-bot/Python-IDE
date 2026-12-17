import { runInBrowser, stopInBrowser, STOPPED } from './python-runner';
import type { Problem } from './practice-problems';

export type TestResult = {
  hidden: boolean; ok: boolean; ms: number;
  args?: string; expected?: string; got?: string; error?: string; printed?: string;
};
export type Verdict = 'Accepted' | 'Wrong answer' | 'Runtime error' | 'Time limit exceeded' | 'Code does not run';
export type JudgeResult = { verdict: Verdict; passed: number; total: number; results: TestResult[]; ms: number; message: string };

const MARK = '\u0001PYDE_JUDGE\u0001';

// Runs the person's code in its own namespace, calls their function on each test and compares.
// print() inside their function is captured so it cannot fake or break the report.
const HARNESS = String.raw`
def __pyde_judge(src, spec):
    import json, time, io, copy, math, contextlib, sys
    out = {'results': [], 'compile': None}
    def short(value, limit=300):
        text = repr(value)
        return text if len(text) <= limit else text[:limit] + ' …'
    def norm(value):
        if isinstance(value, tuple): value = list(value)
        if isinstance(value, list): return [norm(item) for item in value]
        return value
    def same(got, want):
        if isinstance(want, bool) or isinstance(got, bool):
            return type(got) is type(want) and got == want
        if isinstance(want, float) or isinstance(got, float):
            return isinstance(got, (int, float)) and isinstance(want, (int, float)) and math.isclose(got, want, rel_tol=1e-6, abs_tol=1e-9)
        if isinstance(want, list):
            if not isinstance(got, list) or len(got) != len(want): return False
            if spec.get('unordered'):
                try: got, want = sorted(got), sorted(want)
                except TypeError: pass
            return all(same(a, b) for a, b in zip(got, want))
        return type(got) is type(want) and got == want
    space = {'__name__': '__solution__'}
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            exec(compile(src, 'solution.py', 'exec'), space)
    except SyntaxError as error:
        out['compile'] = 'Line %s: %s' % (error.lineno, error.msg)
    except BaseException as error:
        out['compile'] = '%s: %s' % (type(error).__name__, error)
    fn = space.get(spec['fn'])
    if out['compile'] is None and not callable(fn):
        out['compile'] = 'Define a function called %s(...). The checker calls it with the test values.' % spec['fn']
    if out['compile'] is None:
        old_limit = sys.getrecursionlimit()
        sys.setrecursionlimit(3000)
        spent = 0.0
        for test in spec['tests']:
            args = eval(test['make']) if 'make' in test else copy.deepcopy(test['args'])
            shown = test.get('show', False)
            row = {'ok': False, 'ms': 0}
            printed = io.StringIO()
            started = time.perf_counter()
            try:
                with contextlib.redirect_stdout(printed):
                    got = norm(fn(*args))
                row['ok'] = same(got, test['expected'])
                if shown or not row['ok']: row['got'] = short(got)
            except RecursionError:
                row['error'] = 'RecursionError: too many nested calls (an endless recursion?)'
            except BaseException as error:
                row['error'] = '%s: %s' % (type(error).__name__, error)
            row['ms'] = round((time.perf_counter() - started) * 1000, 2)
            spent += row['ms']
            if shown:
                row['args'] = ', '.join(short(arg, 120) for arg in args)
                row['expected'] = short(test['expected'])
                row['printed'] = printed.getvalue()[-500:]
            out['results'].append(row)
            if spent > spec['limit']:
                out['timeout'] = True
                break
        sys.setrecursionlimit(old_limit)
    print('\x01PYDE_JUDGE\x01' + json.dumps(out))
`;

/** Checks code against the examples ("run") or against every test ("submit"). Runs in the browser. */
export async function judge(problem: Problem, code: string, mode: 'run' | 'submit'): Promise<JudgeResult> {
  const tests = [
    ...problem.examples.map(example => ({ args: example.args, expected: example.expected, show: true })),
    ...(mode === 'submit' ? problem.hidden : []),
  ];
  const spec = { fn: problem.fn, unordered: problem.unordered ?? false, limit: problem.limitMs, tests };
  const program = `${HARNESS}\n__pyde_judge(__import__('json').loads(${JSON.stringify(JSON.stringify(code))}), __import__('json').loads(${JSON.stringify(JSON.stringify(spec))}))\ndel __pyde_judge\n`;
  // An endless loop never reaches the time check above, so stop Python from outside as well.
  let timer = 0;
  let killed = false;
  const run = runInBrowser({ code: program, stdin: '', label: 'checker', fileName: 'solution.py', session: 'pyde-practice', files: [], packages: [] }, (_partial, status) => {
    if (!timer && status === 'Running…') timer = window.setTimeout(() => { killed = true; stopInBrowser(); }, problem.limitMs + 4000);
  });
  const result = await run;
  window.clearTimeout(timer);
  const total = tests.length;
  const hiddenStart = problem.examples.length;
  const shape = (rows: TestResult[], verdict: Verdict, message: string): JudgeResult => ({
    verdict, message, total, results: rows, passed: rows.filter(row => row.ok).length,
    ms: Math.round(rows.reduce((sum, row) => sum + row.ms, 0)),
  });

  if (killed || result.exitCode === STOPPED) {
    return shape([], 'Time limit exceeded', `Your code ran for more than ${Math.round(problem.limitMs / 1000) + 4} seconds, so it was stopped. Look for a loop that never ends, or a faster way.`);
  }
  const line = result.stdout.split('\n').find(text => text.startsWith(MARK));
  if (!line) {
    return shape([], 'Code does not run', (result.stderr || 'The checker did not finish. Please try again.').trim().slice(-1200));
  }
  const report = JSON.parse(line.slice(MARK.length)) as { results: Omit<TestResult, 'hidden'>[]; compile: string | null; timeout?: boolean };
  if (report.compile) return shape([], 'Code does not run', report.compile);
  const rows: TestResult[] = report.results.map((row, index) => ({ ...row, hidden: index >= hiddenStart }));
  if (report.timeout) {
    return shape(rows, 'Time limit exceeded', `All tests together may take ${problem.limitMs / 1000} s, and yours took ${(rows.reduce((sum, row) => sum + row.ms, 0) / 1000).toFixed(1)} s. A faster method is needed for the big tests.`);
  }
  const passed = rows.filter(row => row.ok).length;
  if (passed === total) return shape(rows, 'Accepted', mode === 'submit' ? `All ${total} tests passed, hidden ones included.` : 'The examples pass. Submit to run the hidden tests too.');
  const firstBad = rows.find(row => !row.ok)!;
  if (firstBad.error) return shape(rows, 'Runtime error', firstBad.error);
  return shape(rows, 'Wrong answer', `${passed} of ${total} tests passed.`);
}
