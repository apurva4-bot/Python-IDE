"""Runs the editor's code inside the browser and passes pictures and tables to the page."""
import ast, builtins, importlib.util, io, linecache, os, sys, traceback, warnings
import _pyde  # provided by the worker: image(name, bytes), html(text), file(name, bytes)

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


def execute(code, filename, session):
    scope = open_session(session)
    linecache.cache[filename] = (len(code), None, code.splitlines(True), filename)
    tree = ast.parse(code, filename)
    last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
    exec(compile(tree, filename, "exec"), scope)
    if last:
        # Like a notebook: the value on the last line is shown, unless the line ends with ";".
        value = eval(compile(ast.Expression(last.value), filename, "eval"), scope)
        if value is not None and not code.rstrip().endswith(";") and not show_rich(value):
            print(repr(value))


def run(code, filename, imports, session, script):
    global _count
    _count = 0
    os.chdir(HOME)
    sys.argv = [script]
    builtins.display = display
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
