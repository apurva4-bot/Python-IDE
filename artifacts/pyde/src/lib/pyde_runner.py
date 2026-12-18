"""Runs the editor's code inside the browser and passes pictures and tables to the page."""
import ast, builtins, importlib.util, io, linecache, os, sys, traceback, warnings
import _pyde  # provided by the worker: image(name, bytes), html(text), file(name, bytes), note(kind, text)

MAX_PICTURES = 20
MAX_FILE_BYTES = 25 * 1024 * 1024
PICTURES = (".png", ".jpg", ".jpeg", ".gif", ".webp")
HOME = os.getcwd()
DOWNLOAD_CACHES = {"seaborn-data", "scikit_learn_data", "nltk_data", "__pycache__"}
_count = 0
_session = None
_sessions = {}


# Harmless notice from a library about the browser itself, not about the user's code.
warnings.filterwarnings("ignore", module="threadpoolctl")


def emit_image(data, name=None):
    global _count
    _count += 1
    if _count <= MAX_PICTURES:
        _pyde.image(name or f"plot {_count}", data)


def emit_figure(figure):
    buffer = io.BytesIO()
    figure.savefig(buffer, format="png", dpi=130, bbox_inches="tight")
    emit_image(buffer.getvalue())


def show_figures(close=True):
    from matplotlib import _pylab_helpers as helpers
    for manager in helpers.Gcf.get_all_fig_managers():
        if manager.canvas.figure.axes or manager.canvas.figure.texts or manager.canvas.figure.images:
            emit_figure(manager.canvas.figure)
    if close:
        helpers.Gcf.destroy_all()


def emit_picture(picture):
    buffer = io.BytesIO()
    picture.save(buffer, format="PNG")
    emit_image(buffer.getvalue())


def show_rich(value):
    """Show a chart, table or picture. Returns False when there is only plain text to show."""
    if hasattr(value, "to_plotly_json") and hasattr(value, "to_html"):
        _pyde.html(value.to_html(include_plotlyjs="cdn", full_html=False, default_height="440px"))
    elif hasattr(value, "savefig") and hasattr(value, "axes"):
        emit_figure(value)
        sys.modules["matplotlib.pyplot"].close(value) if "matplotlib.pyplot" in sys.modules else None
    elif type(value).__module__.startswith("PIL.") and hasattr(value, "save"):
        emit_picture(value)
    elif hasattr(value, "_repr_html_") and not isinstance(value, type):
        text = value._repr_html_()
        if not text:
            return False
        _pyde.html(text)
    else:
        return False
    return True


def display(*values):
    for value in values:
        if not show_rich(value):
            print(value)


def prepare(imports):
    """Point each library's own show() at the page."""
    if "matplotlib" in imports:
        import matplotlib
        matplotlib.use = lambda *args, **kwargs: None  # there are no desktop windows to switch to
    if "plotly" in imports:
        try:
            from plotly.basedatatypes import BaseFigure
            BaseFigure.show = lambda self, *args, **kwargs: show_rich(self) and None
        except ImportError:
            pass
    if "PIL" in imports:
        try:
            from PIL import Image
            Image.Image.show = lambda self, *args, **kwargs: emit_picture(self)
        except ImportError:
            pass
    if "cv2" in imports:
        try:
            import cv2
            def imshow(name, picture):
                emit_image(cv2.imencode(".png", picture)[1].tobytes(), str(name))
            cv2.imshow = imshow
            cv2.waitKey = lambda *args: -1
            cv2.destroyAllWindows = cv2.destroyWindow = cv2.namedWindow = lambda *args: None
        except ImportError:
            pass


def library_imports(cells):
    """The installed libraries that these cells import, as names for warm()."""
    names = []
    for code in cells:
        try:
            tree = ast.parse(code)
        except (SyntaxError, ValueError):
            continue
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                names += [alias.name for alias in node.names]
            elif isinstance(node, ast.ImportFrom) and node.module and not node.level:
                names.append(node.module)
    importlib.invalidate_caches()
    ready = []
    for name in dict.fromkeys(names):
        # Not the user's own files: importing those early would run their code.
        try:
            spec = importlib.util.find_spec(name.split(".")[0]) if name not in sys.modules else None
        except ValueError:
            continue
        if spec and "site-packages" in (spec.origin or ""):
            ready.append(name)
    return ready


def warm(name):
    try:
        importlib.import_module(name)
    except Exception:
        pass  # the real run shows what is wrong


def snapshot():
    found = {}
    for folder, children, names in os.walk(HOME):
        children[:] = [child for child in children if child not in DOWNLOAD_CACHES and not child.startswith(".")]
        for name in names:
            path = os.path.join(folder, name)
            info = os.stat(path)
            found[path] = (info.st_size, info.st_mtime_ns)
    return found


def open_session(session):
    """Every file keeps its own variables, and its cells share them. Swap them when another file runs."""
    global _session
    scope = sys.modules["__main__"].__dict__
    if session != _session:
        _sessions[_session] = {name: scope.pop(name) for name in list(scope) if not name.startswith("__")}
        scope.update(_sessions.pop(session, {}))
        _session = session
    scope["__name__"] = "__main__"
    return scope


# Builtins that read what they are given but never change it, so passing a loop's variable to them does not move the loop on.
READ_ONLY_CALLS = {
    "print", "len", "str", "int", "float", "abs", "repr", "format", "range", "min", "max", "sum", "sorted", "round", "type",
    "isinstance", "bool", "list", "tuple", "set", "dict", "chr", "ord", "divmod", "pow", "hex", "bin", "oct", "enumerate",
    "zip", "reversed", "any", "all", "id", "hash",
}
EXITS = {"input", "exit", "quit"}


def changed_in(body):
    """Names the statements may change: assigned, deleted, a for target, changed through a method, index or attribute, or given to a function."""
    names = set()
    for statement in body:
        for node in ast.walk(statement):
            if isinstance(node, ast.Name) and not isinstance(node.ctx, ast.Load):
                names.add(node.id)
            elif isinstance(node, (ast.Attribute, ast.Subscript)) and isinstance(node.value, ast.Name):
                names.add(node.value.id)
            elif isinstance(node, ast.Call) and not (isinstance(node.func, ast.Name) and node.func.id in READ_ONLY_CALLS):
                names.update(arg.id for arg in [*node.args, *(keyword.value for keyword in node.keywords)] if isinstance(arg, ast.Name))
    return names


def endless_loops(tree):
    """`while` loops that can never stop: nothing in the condition changes inside the loop and nothing leaves it.
    Careful on purpose: a loop is named only when the condition is plain names and the body clearly never touches them."""
    shared = {name for node in ast.walk(tree) if isinstance(node, (ast.Global, ast.Nonlocal)) for name in node.names}
    found = []
    for loop in ast.walk(tree):
        if not isinstance(loop, ast.While):
            continue
        inside = [node for statement in loop.body for node in ast.walk(statement)]
        if any(isinstance(node, (ast.Break, ast.Return, ast.Raise, ast.Yield, ast.YieldFrom, ast.Await)) for node in inside):
            continue
        if any(isinstance(node, ast.Call) and (isinstance(node.func, ast.Name) and node.func.id in EXITS or isinstance(node.func, ast.Attribute) and node.func.attr in {"exit", "_exit"}) for node in inside):
            continue
        test = list(ast.walk(loop.test))
        if any(isinstance(node, (ast.Call, ast.Attribute, ast.Subscript, ast.NamedExpr, ast.Await, ast.Lambda)) for node in test):
            continue
        names = sorted({node.id for node in test if isinstance(node, ast.Name)})
        if not names and not (isinstance(loop.test, ast.Constant) and loop.test.value):
            continue
        if set(names) & (shared | changed_in(loop.body)):
            continue
        found.append((loop.lineno, names))
    return found


def loop_hint(loops):
    """The warning a cell shows when it keeps running and one of its loops can never stop."""
    lines = []
    for line, names in loops:
        if not names:
            lines.append(f"Line {line}: this while loop has no break, so it never stops. Press Stop, then add a break for when it should end.")
        else:
            what = " and ".join(names)
            verb = "never changes" if len(names) == 1 else "never change"
            lines.append(f"Line {line}: {what} {verb} inside this while loop, so the loop never stops. Press Stop, then change {what} inside the loop.")
    return "\n".join(lines)


def never_called(tree):
    """Functions the code defines but never calls or passes on, like `def main():` with no `main()` after it."""
    defs = [node for node in tree.body if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) and not node.decorator_list]
    used = set()
    for node in tree.body:
        own = node.name if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) else None
        for inner in ast.walk(node):
            if isinstance(inner, ast.Name) and isinstance(inner.ctx, ast.Load) and inner.id != own:
                used.add(inner.id)
    return [node for node in defs if node.name not in used]


def call_hint(defs):
    """The tip under a cell whose functions never ran. The page shows it only when the cell printed nothing."""
    calls = [f"{node.name}({'...' if node.args.args or node.args.posonlyargs or node.args.kwonlyargs else ''})" for node in defs]
    if len(calls) == 1:
        return f"{calls[0]} is defined, but nothing calls it, so the code inside it did not run. To run it, call it here or in another cell: {calls[0]}"
    return f"{', '.join(calls[:-1])} and {calls[-1]} are defined, but nothing calls them, so the code inside them did not run. Call the one you want, here or in another cell."


def execute(code, filename, session):
    scope = open_session(session)
    linecache.cache[filename] = (len(code), None, code.splitlines(True), filename)
    tree = ast.parse(code, filename)
    try:
        loops, idle = endless_loops(tree), never_called(tree)
    except Exception:  # the tips are extras: they must never stop the code from running
        loops, idle = [], []
    if loops:
        _pyde.note("endless", loop_hint(loops))  # sent first: the page shows it if the run is still going a moment later
    last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
    exec(compile(tree, filename, "exec"), scope)
    if last:
        # Like a notebook: the value on the last line is shown, unless the line ends with ";".
        value = eval(compile(ast.Expression(last.value), filename, "eval"), scope)
        if value is not None and not code.rstrip().endswith(";") and not show_rich(value):
            print(repr(value))
    if idle:
        _pyde.note("uncalled", call_hint(idle))


def can_ask():
    """True when this run may pause for typed input: the Studio asked for it and the browser can pause Python."""
    try:
        from pyodide.ffi import can_run_sync
    except ImportError:
        return False
    return bool(_pyde.can_ask()) and can_run_sync()


class Keyboard(io.TextIOBase):
    """sys.stdin for a run, like a terminal. Answers typed in the Input tab come first. When they run out, the run
    pauses, the cell shows a box to type in, and Enter sends the line (Ctrl+D ends the input). What was read is
    echoed after the prompt, as a terminal shows it."""

    def __init__(self, real):
        self.real = real

    def readable(self):
        return True

    @property
    def encoding(self):
        return "utf-8"

    def isatty(self):
        return False

    def readline(self, size=-1):
        if _pyde.has_answer() or not can_ask():
            line = self.real.readline()
        else:
            from pyodide.ffi import run_sync
            sys.stdout.flush()
            sys.stderr.flush()
            answer = run_sync(_pyde.ask())
            line = "" if answer is None else str(answer) + "\n"
        if line:
            sys.stdout.write(line if line.endswith("\n") else line + "\n")
        return line

    def read(self, size=-1):
        if _pyde.has_answer() or not can_ask():
            return self.real.read(size)
        return "".join(iter(self.readline, ""))  # keeps asking until Ctrl+D

    def readlines(self, hint=-1):
        return list(iter(self.readline, ""))

    def __iter__(self):
        return self

    def __next__(self):
        line = self.readline()
        if not line:
            raise StopIteration
        return line


def run(code, filename, imports, session, script):
    global _count
    _count = 0
    os.chdir(HOME)
    sys.argv = [script]
    builtins.display = display
    sys.stdin = Keyboard(sys.stdin.real if isinstance(sys.stdin, Keyboard) else sys.stdin)
    before = snapshot()
    status = 0
    try:
        prepare(set(imports))
        execute(code, filename, session)
    except SystemExit as stop:
        if isinstance(stop.code, int):
            status = stop.code
        elif stop.code is not None:
            print(stop.code, file=sys.stderr)
            status = 1
    except BaseException as error:
        trace = error.__traceback__
        while trace and trace.tb_frame.f_code.co_filename != filename:  # start at the user's own code
            trace = trace.tb_next
        traceback.print_exception(type(error), error, trace)
        if isinstance(error, EOFError):
            if can_ask():
                print("\nThe input was ended (Ctrl+D) before your code had everything it asked for.", file=sys.stderr)
            else:
                print("\nYour code asks for input. Type it in the Input tab, one answer per line, then run again.", file=sys.stderr)
        status = 1
    try:
        if "matplotlib.pyplot" in sys.modules:
            show_figures()
        for path, signature in snapshot().items():
            if before.get(path) == signature or not 0 < signature[0] <= MAX_FILE_BYTES:
                continue
            name = os.path.relpath(path, HOME)
            with open(path, "rb") as saved:
                (emit_image if name.lower().endswith(PICTURES) else lambda data, name: _pyde.file(name, data))(saved.read(), name)
    except Exception as error:
        print(f"Could not show a result: {error}", file=sys.stderr)
        status = status or 1
    sys.stdout.flush()
    sys.stderr.flush()
    return status
